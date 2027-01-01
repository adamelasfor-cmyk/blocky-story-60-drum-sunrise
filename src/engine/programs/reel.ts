// The reel program: renders a list of shots (shots.json) back to back. Each shot gets its own stage (scene, camera,
// post chain), built the first time one of its frames is requested. Everything is a pure function of the frame.
import * as THREE from "three";
import cast from "../../../data/cast.json";
import { castFile } from "../../schema/cast";
import { shotsFile, type ShotSpec } from "../../schema/shots";
import { evalClip, clips, type Pose } from "../anim/clips";
import { Avatar } from "../avatar/build";
import { EXPRESSIONS } from "../avatar/faces";
import { cameraSpeed, evalCamera } from "../camera/eval";
import { evalStep } from "../core/ease";
import { programs, type Engine, type Stage } from "../Engine";
import { applyLook, contactShadow, looks } from "../looks";
import { sets } from "../sets";
import { buildCrowd } from "../avatar/crowd";
import {
  buildBrassLanternMesh,
  buildBronzeHelmetMesh,
  buildKettleMesh,
  buildPhoneGpsMesh,
  buildPizzaBoxesMesh,
  buildPizzaSliceMesh,
  buildReceiptMesh,
} from "../vfx/props3d";
import { buildExtraSceneProp } from "../vfx/storyProps3d";
import { vfx } from "../vfx";
import { hash01 } from "../core/rng";

const STRIDE: Record<string, number> = { walk: 4.6, runLeaning: 6.5 }; // studs covered by one loop of the clip

const SAMPLES = 8; // the reference smears into about 8 discrete ghost copies
const BLUR_DEG = 0.45, BLUR_MOVE = 0.35; // per-frame camera turn (deg) / travel (studs) above which a frame is blurred

type PropRuntime = {
  kind: NonNullable<ShotSpec["actors"][number]["prop"]>;
  hand: THREE.Object3D;
  handSide: "L" | "R";
  mesh: THREE.Group;
  worldHolder: THREE.Group;
  pivotGroundOffset: number;
  dropOrigin: THREE.Vector3 | null;
  dropSpec: ShotSpec["actors"][number]["propDrop"];
};

/** Exact piecewise analytic ballistic bounce under gravity g (studs/s^2). Pure & frame-order independent. */
const solveBounce = (y0: number, vy0: number, g: number, groundY: number, t: number, maxBounces: number) => {
  let y = y0, vy = vy0, rem = Math.max(0, t), bCount = 0;
  while (rem > 0) {
    const disc = Math.max(0, vy * vy + 2 * g * (y - groundY));
    const tHit = (vy + Math.sqrt(disc)) / g;
    if (tHit <= 0.0001 || rem < tHit) {
      y = Math.max(groundY, y + vy * rem - 0.5 * g * rem * rem);
      vy = vy - g * rem;
      break;
    }
    rem -= tHit;
    const vImpact = Math.abs(vy - g * tHit);
    y = groundY;
    if (bCount >= maxBounces || vImpact < 1.8) {
      vy = 0;
      break;
    }
    vy = vImpact * (bCount === 0 ? 0.46 : 0.30);
    bCount++;
  }
  return { y, bCount, settled: vy === 0 && y <= groundY + 0.001 };
};

const buildActorProp = (kind: NonNullable<ShotSpec["actors"][number]["prop"]>, color?: string): { mesh: THREE.Group; pivotGroundOffset: number } => {
  const g = new THREE.Group();
  if (kind === "spear") {
    const wood = new THREE.MeshStandardMaterial({ color: "#6a4a32", roughness: 0.8 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 9, 8), wood);
    pole.position.y = 2.5;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 6), new THREE.MeshStandardMaterial({ color: "#2a2422", roughness: 0.5 }));
    tip.position.y = 7.45;
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.2, 0.05), new THREE.MeshStandardMaterial({ color: color ?? "#c8201c", roughness: 0.8 }));
    flag.position.set(-0.38, 5.4, 0);
    g.add(pole, tip, flag);
    g.position.set(-0.05, 0, 0.66);
    g.traverse((o) => { o.castShadow = true; });
    return { mesh: g, pivotGroundOffset: 2.0 };
  }
  if (kind === "lantern") {
    const l = buildBrassLanternMesh(0.95, 1.5, true);
    g.add(l);
    return { mesh: g, pivotGroundOffset: 1.26 }; // bottom base sits cleanly on y=0!
  }
  if (kind === "pizzaBoxes") {
    const b = buildPizzaBoxesMesh(2, false, 0.88);
    b.position.set(0, 0.05, 0.52);
    g.add(b);
    return { mesh: g, pivotGroundOffset: 0.05 };
  }
  if (kind === "pizzaSlice") {
    const s = buildPizzaSliceMesh(1.05);
    s.position.set(0, 0.02, 0.52);
    s.rotation.x = -0.18;
    g.add(s);
    return { mesh: g, pivotGroundOffset: 0.08 };
  }
  if (kind === "phoneGps") {
    const p = buildPhoneGpsMesh(1.38);
    p.position.set(0.08, 0.42, 0.62);
    p.rotation.set(-0.18, -0.25, 0);
    g.add(p);
    return { mesh: g, pivotGroundOffset: 0.55 };
  }
  if (kind === "helmet") {
    const h = buildBronzeHelmetMesh(0.85);
    h.position.set(0, -0.35, 0.42);
    g.add(h);
    return { mesh: g, pivotGroundOffset: 0.42 };
  }
  if (kind === "receipt") {
    const r = buildReceiptMesh(0.75);
    r.position.set(0, 0.08, 0.45);
    r.rotation.x = -0.5;
    g.add(r);
    return { mesh: g, pivotGroundOffset: 0.05 };
  }
  if (kind === "drumstick") {
    const wood = new THREE.MeshStandardMaterial({ color: "#a47444", roughness: 0.72 });
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.6, 8), wood);
    stick.position.set(0, -0.55, 0.35);
    stick.rotation.x = Math.PI * 0.38;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshStandardMaterial({ color: "#f0e4cc", roughness: 0.85 }));
    head.position.set(0, -0.82, 1.05);
    g.add(stick, head);
    g.traverse((o) => { o.castShadow = true; });
    return { mesh: g, pivotGroundOffset: 0.14 };
  }
  if (kind === "staff") {
    const wood = new THREE.MeshStandardMaterial({ color: "#5c3c22", roughness: 0.88 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 5.6, 8), wood);
    pole.position.set(0, 0.8, 0.45);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshStandardMaterial({ color: "#9c7442", roughness: 0.6 }));
    knob.position.set(0, 3.62, 0.45);
    g.add(pole, knob);
    g.traverse((o) => { o.castShadow = true; });
    return { mesh: g, pivotGroundOffset: 2.0 };
  }
  if (kind === "whistle") {
    const brass = new THREE.MeshStandardMaterial({ color: color ?? "#e2bc44", roughness: 0.32, metalness: 0.72 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.32, 12), brass);
    body.rotation.z = Math.PI / 2;
    body.position.set(0, -0.08, 0.42);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.32), brass);
    mouth.position.set(0, -0.02, 0.22);
    g.add(body, mouth);
    g.traverse((o) => { o.castShadow = true; });
    return { mesh: g, pivotGroundOffset: 0.16 };
  }
  if (kind === "kettle") {
    const k = buildKettleMesh(0.75);
    k.position.y = -0.82;
    g.add(k);
    return { mesh: g, pivotGroundOffset: 0.82 };
  }
  if (kind === "ironDrum") {
    const drumBody = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.9, 16), new THREE.MeshStandardMaterial({ color: "#363842", roughness: 0.55, metalness: 0.6 }));
    drumBody.position.set(0, -0.45, 0.65);
    const rimTop = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 8, 16), new THREE.MeshStandardMaterial({ color: "#c8a048", roughness: 0.45, metalness: 0.6 }));
    rimTop.rotation.x = Math.PI / 2; rimTop.position.set(0, 0.0, 0.65);
    g.add(drumBody, rimTop);
    g.traverse((o) => { o.castShadow = true; });
    return { mesh: g, pivotGroundOffset: 0.45 };
  }
  // All 32 extended story-specific handheld props from storyProps3d.ts!
  const scaleMap: Record<string, number> = {
    coffeeCup: 1.05, wifiRouter: 1.1, skateboard: 0.72, ledger: 1.0, ramenBowl: 1.05,
    stopSign: 0.95, toaster: 0.95, dodgeball: 1.05, alarmClock: 1.0, sketchbook: 0.95,
    karaokeMic: 1.05, pillow: 1.0, blender: 0.95, plunger: 0.95, popcornBucket: 1.05,
    sneaker: 1.05, magnet: 1.1, umbrella: 1.0, lunchbox: 0.95, megaphone: 1.05,
    popsicle: 1.15, bubbleRoll: 0.85, scooter: 0.72, rubberDuck: 1.15, glowKite: 0.95,
    domino: 0.85, paddle: 0.95, compass: 1.25, pie: 1.0, spiceJar: 1.15, iceCube: 1.0, goldCoins: 1.1,
  };
  const extra = buildExtraSceneProp({ shape: kind, size: [scaleMap[kind] ?? 1.0], color });
  if (extra) {
    extra.position.set(0, -0.05, 0.55);
    g.add(extra);
    return { mesh: g, pivotGroundOffset: 0.08 };
  }
  return { mesh: g, pivotGroundOffset: 0.2 };
};

type Built = { stage: Stage; spec: ShotSpec; start: number; update: (local: number) => void; seed: number };

const buildShot = (e: Engine, spec: ShotSpec, start: number, index: number, CAST: ReturnType<typeof castFile.parse>): Built => {
  const scene = new THREE.Scene();
  const camera = e.makeCamera(spec.camera.fov ?? 47);
  const look = { ...looks.get(spec.look), ...(spec.lookOverrides as object | undefined) } as ReturnType<typeof looks.get>;
  const focus = spec.actors[0] ? new THREE.Vector3(spec.actors[0].pos[0], 2, spec.actors[0].pos[1]) : new THREE.Vector3(0, 2, 0);
  applyLook(scene, look, spec.shadow ? new THREE.Vector3(...spec.shadow.focus) : focus, spec.shadow?.extent ?? 14);
  const setFx = sets.get(spec.set)(scene, spec.setParams ?? {}, index * 7919 + 13) ?? [];
  const actors = spec.actors.map((a) => {
    const def = CAST[a.character];
    if (!def) throw new Error(`shot ${spec.id}: unknown character "${a.character}". Known: ${Object.keys(CAST).join(", ")}`);
    for (const c of a.clips ?? []) clips.get(c.clip); // fail early on unknown clips
    for (const f of a.faces ?? []) if (!EXPRESSIONS[f.v]) throw new Error(`shot ${spec.id}: unknown expression "${f.v}"`);
    const av = new Avatar(def, a.faces?.[0]?.v ?? "alright");
    const baseY = a.standY ?? 0;
    av.root.position.set(a.pos[0], baseY, a.pos[1]);
    av.root.rotation.y = THREE.MathUtils.degToRad(a.yaw ?? 0);
    scene.add(av.root);
    let propRt: PropRuntime | null = null;
    if (a.prop) {
      const side = a.propHand ?? "R";
      const hand = av.handAnchor(side);
      const { mesh, pivotGroundOffset } = buildActorProp(a.prop, a.propColor);
      hand.add(mesh);
      const worldHolder = new THREE.Group();
      scene.add(worldHolder);
      propRt = { kind: a.prop, hand, handSide: side, mesh, worldHolder, pivotGroundOffset, dropOrigin: null, dropSpec: a.propDrop };
    }
    let propLRt: PropRuntime | null = null;
    if (a.propL) {
      const side: "L" | "R" = (a.propHand ?? "R") === "L" ? "R" : "L";
      const hand = av.handAnchor(side);
      const { mesh, pivotGroundOffset } = buildActorProp(a.propL, a.propColor);
      hand.add(mesh);
      const worldHolder = new THREE.Group();
      scene.add(worldHolder);
      propLRt = { kind: a.propL, hand, handSide: side, mesh, worldHolder, pivotGroundOffset, dropOrigin: null, dropSpec: undefined };
    }
    const blob = contactShadow(3.4, a.contactShadow ?? 0.7);
    blob.position.set(a.pos[0], baseY + 0.02, a.pos[1]);
    scene.add(blob);
    // where the actor is at local frame f, and how far they have travelled by then
    const path = a.path && a.path.length > 1 ? a.path : null;
    const at = (f: number): [number, number, number, number] => {   // x, z, distance so far, heading (radians)
      if (!path) return [a.pos[0], a.pos[1], 0, THREE.MathUtils.degToRad(a.yaw ?? 0)];
      let dist = 0, x = path[0].pos[0], z = path[0].pos[1], head = THREE.MathUtils.degToRad(a.yaw ?? 0);
      for (let i = 1; i < path.length; i++) {
        const p = path[i - 1], q = path[i], dx = q.pos[0] - p.pos[0], dz = q.pos[1] - p.pos[1], len = Math.hypot(dx, dz);
        const u = q.f === p.f ? 1 : Math.min(1, Math.max(0, (f - p.f) / (q.f - p.f)));
        if (len > 0.001 && (u > 0 || i === 1)) head = Math.atan2(dx, dz);
        x = p.pos[0] + dx * u; z = p.pos[1] + dz * u; dist += len * u;
        if (u < 1) break;
      }
      return [x, z, dist, a.yaw !== undefined ? THREE.MathUtils.degToRad(a.yaw) : head];
    };
    return { av, a, at, blob, path, baseY, propRt, propLRt };
  });
  const seed = index * 7919 + 13;
  const fx = (spec.vfx ?? []).map((v, k) => {
    const built = vfx.get(v.type)(v as Record<string, any>, seed + k * 101);
    scene.add(built.object);
    const q = v as Record<string, any>;
    return { ...built, follow: typeof q.follow === "number" ? (q.follow as number) : -1, lag: (q.lag as number) ?? 0 };
  });
  const crowds = (spec.crowds ?? []).map((c, k) => {
    const built = buildCrowd({ ...c, seed: c.seed ?? seed + k });
    scene.add(built.object);
    return built;
  });
  const evalActorPose = (a: ShotSpec["actors"][number], path: ShotSpec["actors"][number]["path"] | null, local: number, dist: number, ai: number): Pose => {
    const pose: Pose = {};
    for (const c of [...(a.clips ?? [])].sort((p, q) => p.at - q.at)) if (local >= c.at) {
      const t = path && STRIDE[c.clip] ? (dist / STRIDE[c.clip]) * (clips.get(c.clip).period ?? 20) : local - c.at;
      Object.assign(pose, evalClip(c.clip, t));
    }
    const ph = hash01(ai * 13 + 7, seed) * Math.PI * 2;
    const idle = Math.sin(local * 0.14 + ph);
    const idleSlow = Math.sin(local * 0.075 + ph * 1.7);
    pose.squash = (pose.squash ?? 0) + idle * 0.014;
    pose.headRoll = (pose.headRoll ?? 0) + idleSlow * 2.2;
    pose.headPitch = (pose.headPitch ?? 0) + idle * 1.3;
    pose.torsoRoll = (pose.torsoRoll ?? 0) + idleSlow * 1.1;
    if (!pose["L.shoulderRoll"]) pose["L.shoulderRoll"] = 2.5 + Math.abs(idle) * 2.0;
    if (!pose["R.shoulderRoll"]) pose["R.shoulderRoll"] = 2.5 + Math.abs(idle) * 2.0;
    return pose;
  };
  const tmpQuat = new THREE.Quaternion();
  const invQuat = new THREE.Quaternion();
  const update = (local: number) => {
    actors.forEach(({ av, a, at, blob, path, baseY, propRt, propLRt }, ai) => {
      const [x, z, dist, heading] = at(local);
      av.root.position.set(x, baseY, z); av.root.rotation.y = heading; blob.position.set(x, baseY + 0.02, z);
      const pose = evalActorPose(a, path, local, dist, ai);
      const k = Math.ceil(local);

      // Exact-face selection + crisp expression-change reaction pop
      const baseName = a.faces?.length ? evalStep(a.faces, k) : "alright";
      const lastSwap = a.faces?.reduce((acc, fe) => (fe.f > 0 && fe.f <= k ? Math.max(acc, fe.f) : acc), -999) ?? -999;
      const swapAge = k - lastSwap;
      if (swapAge >= 0 && swapAge < 5) {
        const pop = Math.sin(((swapAge + 0.5) / 5) * Math.PI);
        pose.squash = (pose.squash ?? 0) + pop * 0.055;
        pose.rootY = (pose.rootY ?? 0) + pop * 0.09;
        pose.headPitch = (pose.headPitch ?? 0) - pop * 4.5;
      }

      // Word-synced speaking nod/tilt only. The face stays the SAME exact sprite while talking
      // (user request: no face switching while talking) - no talk-pair alternation, no blink swaps.
      const word = (a.talk ?? []).find(([f0, f1]) => k >= f0 && k < f1);
      if (word) {
        const age = k - word[0];
        const nod = Math.sin(Math.min(1, age / 5) * Math.PI);
        pose.headPitch = (pose.headPitch ?? 0) + nod * 6.5;
        pose.squash = (pose.squash ?? 0) + nod * 0.025;
        pose.headRoll = (pose.headRoll ?? 0) + ((word[0] % 2 === 0 ? 1 : -1) * nod * 2.5);
      }

      av.setPose(pose);
      av.setExpression(baseName);

      for (const pRt of [propRt, propLRt]) {
        if (!pRt) continue;
        const ds = pRt.dropSpec;
        const dropped = ds !== undefined && local >= ds.dropAt && (ds.pickupAt === undefined || local < ds.pickupAt);
        if (!dropped) {
          if (pRt.mesh.parent !== pRt.hand) pRt.hand.add(pRt.mesh);
          pRt.mesh.position.set(0, 0, 0);
          if (pRt.kind === "lantern" || pRt.kind === "kettle" || pRt.kind === "pizzaBoxes") {
            // Keep lantern/kettle/pizzaBoxes upright/level under world gravity from the hand pivot!
            av.root.updateMatrixWorld(true);
            pRt.hand.getWorldQuaternion(tmpQuat);
            invQuat.copy(tmpQuat).invert();
            pRt.mesh.quaternion.copy(invQuat);
            const swing = pRt.kind === "pizzaBoxes" ? 0.025 : 0.08;
            pRt.mesh.rotateZ(Math.sin(local * 0.22 + ai) * swing);
            pRt.mesh.rotateX(Math.cos(local * 0.17 + ai) * (swing * 0.75));
          } else {
            pRt.mesh.rotation.set(0, 0, 0);
          }
        } else if (ds) {
          // Compute exact drop origin from handAnchor at frame dropAt (deterministic, stateless across chunks!)
          if (!pRt.dropOrigin) {
            const [dx0, dz0, dDist, dHead] = at(ds.dropAt);
            const saveP = av.root.position.clone(), saveR = av.root.rotation.y;
            av.root.position.set(dx0, baseY, dz0);
            av.root.rotation.y = dHead;
            av.setPose(evalActorPose(a, path, ds.dropAt, dDist, ai));
            av.root.updateMatrixWorld(true);
            pRt.dropOrigin = new THREE.Vector3();
            pRt.hand.getWorldPosition(pRt.dropOrigin);
            av.root.position.copy(saveP);
            av.root.rotation.y = saveR;
            av.setPose(pose);
            av.root.updateMatrixWorld(true);
          }
          if (pRt.mesh.parent !== pRt.worldHolder) pRt.worldHolder.add(pRt.mesh);
          const t = Math.max(0, (local - ds.dropAt) / 30);
          const g = 34;
          const groundPivotY = (ds.landY ?? 0) + pRt.pivotGroundOffset;
          const sol = solveBounce(pRt.dropOrigin.y, ds.vy ?? 2.8, g, groundPivotY, t, ds.bounces ?? 2);
          // Gravel friction decelerates lateral slide/roll cleanly to rest (optional wall clamp!)
          const mu = 1.6;
          const slide = (1 - Math.exp(-mu * t)) / mu;
          const lx = pRt.dropOrigin.x + (ds.vx ?? 1.8) * slide;
          let lz = pRt.dropOrigin.z + (ds.vz ?? 2.4) * slide;
          if (ds.wallZ !== undefined) lz = (ds.vz ?? 2.4) >= 0 ? Math.min(lz, ds.wallZ) : Math.max(lz, ds.wallZ);
          pRt.mesh.position.set(lx, sol.y, lz);
          // Tumble mid-air during bounces, then damp smoothly to upright (0, 0, 0) resting on the gravel!
          const damp = sol.settled ? Math.exp(-Math.max(0, t - 0.55) * 4.5) : 1;
          const spin = sol.settled ? Math.sin(t * 16) * 0.16 * damp : Math.sin(t * 11) * 0.75 + (sol.bCount * 0.45);
          pRt.mesh.rotation.set(spin * 0.85, t * (sol.settled ? 0.25 : 2.2) * damp, spin * 0.65);
        }
      }
    });
    evalCamera(camera, spec.camera, local, seed);
    for (const c of crowds) c.update(local);
    for (const v of fx) {
      if (v.follow >= 0 && actors[v.follow]) {
        const who = actors[v.follow], [x, z] = who.at(local - v.lag);
        v.object.position.set(x - who.a.pos[0], 0, z - who.a.pos[1]);
      }
      v.update(local, camera);
    }
    for (const v of setFx) v.update(local, camera);
  };
  return { stage: { scene, camera, post: look.post }, spec, start, update, seed };
};

programs.add("reel", (e, props) => {
  const file = shotsFile.parse(props);
  const CAST = castFile.parse(file.cast ?? cast); // a video brings its own characters; data/cast.json is only the fallback
  const starts: number[] = [];
  let total = 0;
  for (const s of file.shots) { starts.push(total); total += s.frames; }
  const built = new Map<number, Built>();
  // a time t in (n-1, n] belongs to whole frame n, so sub-frame samples never cross a cut
  const at = (t: number) => {
    const n = Math.min(total - 1, Math.max(0, Math.ceil(t)));
    let i = starts.length - 1;
    while (i > 0 && starts[i] > n) i--;
    let b = built.get(i);
    if (!b) {
      // keep at most two shots alive (the one being drawn and its neighbour); a 100-shot video would otherwise exhaust the GPU
      for (const [k, old] of built) if (built.size >= 2 && k !== i) { e.release(old.stage); built.delete(k); }
      built.set(i, (b = buildShot(e, file.shots[i], starts[i], i, CAST)));
    }
    return b;
  };
  return {
    update: (t) => {
      const b = at(t);
      b.update(t - b.start + (b.spec.startAt ?? 0));
      e.setStage(b.stage);
    },
    samples: (frame) => {
      const b = at(frame), mb = b.spec.motionBlur ?? "auto", local = frame - b.start + (b.spec.startAt ?? 0);
      if (mb === "off") return 1;
      if (Array.isArray(mb)) return mb.some(([a, z]) => local >= a && local <= z) ? SAMPLES : 1;
      const sp = cameraSpeed(b.stage.camera, b.spec.camera, local, b.seed);
      return sp.deg > BLUR_DEG || sp.move > BLUR_MOVE ? SAMPLES : 1;
    },
  };
});

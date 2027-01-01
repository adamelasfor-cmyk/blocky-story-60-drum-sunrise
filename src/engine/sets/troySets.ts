// Dedicated Ancient Troy sets:
//   - troyGate:   Massive limestone city walls, arched Trojan stone gate, fluttering crimson banners,
//                 burning bronze braziers, cobbled plaza, and optional animated Giant Wooden Trojan Horse!
//   - horseBelly: Dark enclosed timber-ribbed interior belly of the Wooden Trojan Horse with plank light slits,
//                 iron braces, floor slats, and warm flickering lantern illumination.
import * as THREE from "three";
import { makeCanvas, toTexture } from "../tex/textures";
import { rubbleMaterial } from "../tex/relief";
import { buildCypressMesh, buildTrojanHorseMesh } from "../vfx/props3d";
import { vfx, type Vfx } from "../vfx";

export type TroyGateParams = {
  /** Optional Giant Wooden Trojan Horse placed in the gateway/courtyard */
  horse?: {
    pos?: [number, number, number];
    yaw?: number;
    scale?: number;
    hatchOpen?: boolean;
    /** Amplitude of violent comedic rattle (when Hector sneezes!) */
    rattle?: number;
    /** Smooth rolling travel [dx, dz] over 140 frames as guards drag it through the gate */
    roll?: [number, number];
  } | null;
  /** Warm night torches boost for dusk/night shots */
  torches?: boolean;
};

const darkPlankCanvas = (): HTMLCanvasElement => {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = "#180e08";
  ctx.fillRect(0, 0, 512, 512);
  const cols = ["#4a2c17", "#3f2513", "#54331b", "#392010", "#472a15"];
  const ph = 64;
  for (let r = 0; r < 8; r++) {
    ctx.fillStyle = cols[r % cols.length];
    ctx.fillRect(0, r * ph + 4, 512, ph - 8);
    // Subtle wood grain lines
    ctx.fillStyle = "rgba(18,10,5,0.28)";
    ctx.fillRect(0, r * ph + 22, 512, 3);
    ctx.fillRect(0, r * ph + 42, 512, 2);
  }
  return canvas;
};

export const buildTroyGate = (scene: THREE.Scene, p: TroyGateParams, seed: number): Vfx[] => {
  const fx: Vfx[] = [];

  // 1. Warm Mediterranean sandstone cobbled plaza ground
  const cobble = rubbleMaterial({
    seed: 71,
    size: 512,
    courses: { rows: 10, width: [1.1, 2.2], rowVar: 0.25, joint: 0.14, round: 0.35, wobble: 0.12 },
    light: "#c4a882",
    dark: "#947856",
    mortar: "#52402e",
    repeat: [22, 22],
    strength: 2.2,
    variation: 0.9,
  }).material;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), cobble);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // 2. Massive Ancient Stone City Wall & Towering Arched Gate of Troy at z = -16
  const wallMat = rubbleMaterial({
    seed: 72,
    size: 512,
    courses: { rows: 8, width: [1.6, 3.2], rowVar: 0.2, joint: 0.16, round: 0.22, wobble: 0.08 },
    light: "#d4bc94",
    dark: "#a48a66",
    mortar: "#5a4a38",
    repeat: [6, 3],
    strength: 3.0,
    variation: 0.85,
  }).material;
  const trimStone = new THREE.MeshStandardMaterial({ color: "#b89f78", roughness: 0.88 });
  const darkGate = new THREE.MeshStandardMaterial({ color: "#1c130e", roughness: 0.95 });
  const oakDoor = new THREE.MeshStandardMaterial({ color: "#5c391e", roughness: 0.86 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: "#b88a3c", roughness: 0.38, metalness: 0.65 });
  const bannerRed = new THREE.MeshStandardMaterial({ color: "#a81d18", roughness: 0.78, side: THREE.DoubleSide });
  const bannerGold = new THREE.MeshStandardMaterial({ color: "#dfa832", roughness: 0.55, side: THREE.DoubleSide });

  const addBox = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    mesh.rotation.y = ry;
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };

  // Left & Right city wall wings leaving a giant 14-stud wide Trojan gateway in center!
  const GZ = -17;
  addBox(34, 18, 4.5, wallMat, -24, 9, GZ);
  addBox(34, 18, 4.5, wallMat, 24, 9, GZ);
  // Massive lintel bridge spanning above the stone gate opening
  addBox(16, 7.5, 4.8, wallMat, 0, 17.5, GZ);
  // Dark interior city passageway visible through open stone gate
  addBox(13.5, 14, 1.5, darkGate, 0, 7, GZ - 2.6);
  // Twin flanking Trojan Guard Towers
  for (const sx of [-9.5, 9.5]) {
    addBox(6.8, 25, 6.8, wallMat, sx, 12.5, GZ + 0.8);
    addBox(7.4, 1.2, 7.4, trimStone, sx, 25.4, GZ + 0.8);
    // Battlement crenels along tower top
    for (const cx of [-2.4, 0, 2.4]) {
      addBox(1.5, 1.8, 1.2, trimStone, sx + cx, 26.8, GZ + 3.8);
    }
    // Tall crimson-and-gold Trojan war banners hanging on the towers
    addBox(2.2, 7.5, 0.14, bannerRed, sx, 15.5, GZ + 4.35);
    addBox(2.3, 0.7, 0.18, bannerGold, sx, 18.8, GZ + 4.38);
    addBox(0.9, 0.9, 0.18, bannerGold, sx, 15.8, GZ + 4.38);
    // Swung-open massive bronze-studded oak gate doors
    const dir = sx < 0 ? 1 : -1;
    addBox(5.6, 13.0, 0.65, oakDoor, sx + dir * 3.1, 6.5, GZ - 0.6, dir * 1.18);
    addBox(5.6, 0.55, 0.78, bronzeMat, sx + dir * 3.1, 4.0, GZ - 0.6, dir * 1.18);
    addBox(5.6, 0.55, 0.78, bronzeMat, sx + dir * 3.1, 9.5, GZ - 0.6, dir * 1.18);
  }
  // Wall battlements along left & right wings
  for (let bx = -38; bx <= 38; bx += 3.6) {
    if (Math.abs(bx) < 13) continue;
    addBox(1.8, 2.0, 1.4, trimStone, bx, 19.0, GZ + 1.6);
  }
  // Side perimeter stone garden walls framing left & right flanks
  addBox(3.5, 11, 48, wallMat, -26, 5.5, 6);
  addBox(3.5, 11, 48, wallMat, 26, 5.5, 6);

  // Mediterranean cypress trees & ancient marble columns flanking the outer plaza
  for (const [cx, cz, h] of [[-17, -11, 13], [17, -11, 12], [-21, 2, 11], [21, 0, 12]] as const) {
    const cyp = buildCypressMesh(h, "#2b4d28");
    cyp.position.set(cx, 0, cz);
    scene.add(cyp);
  }
  const marble = new THREE.MeshStandardMaterial({ color: "#dfd3be", roughness: 0.72 });
  for (const [mx, mz] of [[-14.5, -6], [14.5, -6], [-14.5, 4], [14.5, 4]] as const) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 8.2, 14), marble);
    col.position.set(mx, 4.1, mz);
    col.castShadow = col.receiveShadow = true;
    scene.add(col);
    addBox(1.9, 0.65, 1.9, marble, mx, 8.45, mz);
    addBox(1.9, 0.6, 1.9, marble, mx, 0.3, mz);
  }

  // Burning bronze tripod braziers flanking the Trojan Gate
  const brazierSpots: [number, number, number][] = [
    [-7.6, 2.4, GZ + 5.6],
    [7.6, 2.4, GZ + 5.6],
    [-12.2, 2.4, -2.5],
    [12.2, 2.4, -2.5],
  ];
  for (let i = 0; i < brazierSpots.length; i++) {
    const [bx, by, bz] = brazierSpots[i];
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.55, 0.75, 12), bronzeMat);
    bowl.position.set(bx, by - 0.3, bz);
    bowl.castShadow = true;
    scene.add(bowl);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, by - 0.5, 10), bronzeMat);
    ped.position.set(bx, (by - 0.5) * 0.5, bz);
    ped.castShadow = true;
    scene.add(ped);
    if (p.torches !== false) {
      const fl = vfx.get("flame")({ pos: [bx, by + 0.1, bz], size: 1.65, light: i < 2 ? 12 : 7 }, seed + i * 31);
      scene.add(fl.object);
      fx.push(fl);
    }
  }

  // Distant sunlit Greek hillside ridge + terracotta Trojan citadel domes beyond the walls
  const hillMat = new THREE.MeshStandardMaterial({ color: "#9c8462", roughness: 0.96 });
  for (const [hx, hz, hr, hh] of [[-42, -55, 36, 22], [38, -58, 40, 26], [0, -72, 48, 30]] as const) {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(hr, hh, 10), hillMat);
    hill.position.set(hx, hh * 0.45, hz);
    scene.add(hill);
  }
  const terra = new THREE.MeshStandardMaterial({ color: "#b65a3a", roughness: 0.85 });
  for (const [tx, tz, th] of [[-12, -26, 24], [11, -28, 28], [0, -32, 22]] as const) {
    addBox(5.5, th, 5.5, wallMat, tx, th / 2, tz);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 3.6, 4), terra);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(tx, th + 1.8, tz);
    scene.add(roof);
  }

  // 3. Optional Animated Giant Wooden Trojan Horse!
  if (p.horse) {
    const hp = p.horse;
    const basePos = hp.pos ?? [0, 0, -7.5];
    const baseYaw = THREE.MathUtils.degToRad(hp.yaw ?? -12);
    const horseGroup = buildTrojanHorseMesh(hp.scale ?? 0.82, Boolean(hp.hatchOpen));
    horseGroup.position.set(basePos[0], basePos[1], basePos[2]);
    horseGroup.rotation.y = baseYaw;
    scene.add(horseGroup);

    const rattle = hp.rattle ?? 0;
    const roll = hp.roll ?? null;
    if (rattle > 0 || roll) {
      fx.push({
        object: new THREE.Group(),
        update: (f: number) => {
          let x = basePos[0];
          let y = basePos[1];
          let z = basePos[2];
          let rx = 0;
          let rz = 0;
          if (roll) {
            const u = Math.min(1, Math.max(0, f / 130));
            x += roll[0] * u;
            z += roll[1] * u;
            // Subtle creaking wheel bob as guards drag the massive wooden horse forward
            y += Math.abs(Math.sin(f * 0.28)) * 0.14;
            rz += Math.sin(f * 0.14) * 0.015;
          }
          if (rattle > 0) {
            // Violent comedic sneeze-rattle shaking on the cobblestones!
            const burst = 0.55 + 0.45 * Math.sin(f * 0.35);
            x += Math.sin(f * 1.9) * 0.52 * rattle * burst;
            z += Math.cos(f * 2.3) * 0.28 * rattle * burst;
            y += Math.abs(Math.sin(f * 1.6)) * 0.48 * rattle * burst;
            rz += Math.sin(f * 2.1) * 0.065 * rattle * burst;
            rx += Math.cos(f * 1.7) * 0.045 * rattle * burst;
          }
          horseGroup.position.set(x, y, z);
          horseGroup.rotation.set(rx, baseYaw, rz);
        },
      });
    }
  }

  return fx;
};

export type HorseBellyParams = {
  /** Intensity of warm brass lantern light inside the dark belly */
  lanternLight?: number;
  /** Optional fiery red flash (e.g. spicy pepper flake sneeze!) */
  spicyFlash?: boolean;
};

export const buildHorseBelly = (scene: THREE.Scene, p: HorseBellyParams, _seed: number): Vfx[] => {
  const fx: Vfx[] = [];
  const W = 20;
  const D = 20;
  const H = 11.5;

  const plankTex = toTexture(darkPlankCanvas(), [4, 2.5]);
  const wallMat = new THREE.MeshStandardMaterial({ map: plankTex, roughness: 0.92 });
  const floorTex = toTexture(darkPlankCanvas(), [5, 5]);
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.9 });
  const ribMat = new THREE.MeshStandardMaterial({ color: "#2c190c", roughness: 0.94 });
  const ironMat = new THREE.MeshStandardMaterial({ color: "#252428", roughness: 0.5, metalness: 0.65 });

  // Wooden plank floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.6, D * 1.6), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Wooden ceiling + angled dark oak rib hull walls (gives unmistakable curved horse-belly silhouette!)
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.5, D * 1.5), wallMat);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = H;
  scene.add(ceil);

  // Back wooden plank wall (-Z)
  const back = new THREE.Mesh(new THREE.BoxGeometry(W + 4, H + 1, 0.8), wallMat);
  back.position.set(0, H / 2, -D / 2);
  back.receiveShadow = true;
  scene.add(back);

  // Left & Right slightly angled timber hull walls
  for (const sx of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.8, H + 2, D + 6), wallMat);
    side.position.set(sx * (W / 2 - 0.8), H / 2, 0);
    side.rotation.z = sx * 0.14;
    side.receiveShadow = true;
    scene.add(side);
  }

  // Heavy dark timber rib arches & iron strap brackets framing the cavernous wooden belly!
  for (let z = -D / 2 + 1.5; z <= D / 2 - 2; z += 4.2) {
    // Ceiling crossbeam
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(W, 1.05, 0.85), ribMat);
    topBeam.position.set(0, H - 0.5, z);
    scene.add(topBeam);
    // Angled knee braces + vertical side ribs
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.9, H, 0.9), ribMat);
      post.position.set(sx * (W / 2 - 1.3), H / 2, z);
      post.rotation.z = sx * 0.14;
      scene.add(post);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.75, 4.2, 0.75), ribMat);
      brace.position.set(sx * (W / 2 - 3.1), H - 1.9, z);
      brace.rotation.z = sx * 0.78;
      scene.add(brace);
      // Iron bolt plate
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.4, 1.15), ironMat);
      plate.position.set(sx * (W / 2 - 1.9), H - 0.9, z);
      scene.add(plate);
    }
  }

  // Narrow glowing cracks of outside Troy daylight peeking between back wall oak slats!
  const slitMat = new THREE.MeshBasicMaterial({ color: "#ffe3a4" });
  for (const [sx, sy, sw, sh] of [
    [-6.2, 6.2, 0.16, 4.6],
    [-1.8, 7.1, 0.14, 3.8],
    [3.4, 6.5, 0.16, 4.4],
    [6.8, 5.8, 0.14, 3.6],
  ] as const) {
    const slit = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), slitMat);
    slit.position.set(sx, sy, -D / 2 + 0.45);
    scene.add(slit);
  }

  // Outlined floor hatch door trapdoor with iron hinges on the plank floor
  const hatchFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 2.8), ironMat);
  hatchFrame.position.set(0, 0.04, 2.8);
  scene.add(hatchFrame);
  const hatchWood = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.1, 2.4), ribMat);
  hatchWood.position.set(0, 0.05, 2.8);
  scene.add(hatchWood);

  // Warm flickering amber lantern light illuminating faces dramatically inside the dark wooden hull!
  const intensity = p.lanternLight ?? 16;
  const mainLight = new THREE.PointLight(p.spicyFlash ? "#ff6824" : "#ffaa44", intensity, 28, 1.4);
  mainLight.position.set(0.2, 4.2, 2.4);
  scene.add(mainLight);

  // Soft warm rim fill so Greek soldiers packed in the back rows remain clearly visible!
  const backLight = new THREE.PointLight("#e89a52", intensity * 0.55, 26, 1.5);
  backLight.position.set(-2.5, 5.5, -5.5);
  scene.add(backLight);

  fx.push({
    object: new THREE.Group(),
    update: (f: number) => {
      const flicker = 1.0 + Math.sin(f * 0.45) * 0.09 + Math.cos(f * 1.1) * 0.05;
      mainLight.intensity = intensity * flicker;
    },
  });

  return fx;
};

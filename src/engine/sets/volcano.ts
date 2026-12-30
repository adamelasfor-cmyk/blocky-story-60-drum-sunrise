// A volcano above a plain: a huge ridged cone with glowing cracks, a row of small houses at its foot for scale, and,
// optionally, an eruption (crater glow, a fire column, flying embers, a dark smoke plume).
// The camera stands near the origin looking toward -Z; the cone's base centre is at [0, 0, -distance].
import * as THREE from "three";
import { hash01, rng } from "../core/rng";
import { groundRelief } from "../tex/relief";
import { noiseCanvas } from "../tex/textures";
import { vfx, type Vfx } from "../vfx";

export type VolcanoParams = {
  distance: number; radius: number; height: number;
  rock: string; rockDark: string; lava: string; lavaGlow: number; cracks: number;
  ground: string; groundDark: string;
  houses: { count: number; wall: string; roof: string; lit: number } | null;
  erupt: boolean; smoke: boolean;
};
export const VOLCANO_DEFAULTS: VolcanoParams = {
  distance: 260, radius: 150, height: 170, rock: "#4a4046", rockDark: "#1c1618", lava: "#ff6a1c", lavaGlow: 1.6, cracks: 70,
  ground: "#8a8a6a", groundDark: "#5e6048", houses: { count: 26, wall: "#cfc8bc", roof: "#8a3a30", lit: 0.2 }, erupt: false, smoke: true,
};

export const buildVolcano = (scene: THREE.Scene, p: VolcanoParams, seed: number): Vfx[] => {
  const gc = noiseCanvas({ size: 512, seed: 33, dark: p.groundDark, light: p.ground, baseCells: 14, octaves: 5, contrast: 1.4, grain: 0.3 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), groundRelief(gc, 34, { repeat: [60, 60], strength: 1.5, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);

  // Iconic Vesuvius silhouette: gracefully concave flared flanks, deep radial gullies, ragged crater rim
  const SEG = 112, RINGS = 34, top = 0.145;
  const geo = new THREE.CylinderGeometry(p.radius * top, p.radius * 1.18, p.height, SEG, RINGS, true);
  const pos = geo.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), zz = pos.getZ(i);
    const ang = Math.atan2(zz, x);
    const t = (y + p.height / 2) / p.height; // 0 base .. 1 rim
    const flare = 0.84 + 0.34 * Math.pow(1 - t, 1.85);
    const gully = 0.08 * Math.sin(ang * 19 + Math.sin(ang * 4) * 1.8) + 0.055 * Math.sin(ang * 7 + 1.1) + 0.025 * Math.sin(ang * 41);
    const k = flare * (1 + gully * (0.35 + 0.65 * (1 - t)) + 0.1 * (1 - t) * Math.sin(ang * 3 + 0.7));
    pos.setX(i, x * k); pos.setZ(i, zz * k);
    pos.setY(i, y + (t > 0.96 ? (hash01(Math.round((ang + 4) * 16), seed) - 0.5) * p.height * 0.055 : 0));
  }
  geo.computeVertexNormals();

  // Layered basalt/ash strata + organic meandering lava rivers (bright yellow-white core + fiery orange edge!)
  const S = 1024;
  const rock = noiseCanvas({ size: S, seed: 35, dark: p.rockDark, light: p.rock, baseCells: 18, octaves: 5, contrast: 1.65, grain: 0.35 });
  const rctx = rock.getContext("2d")!;
  for (let y = 0; y < S; y += 6) {
    rctx.fillStyle = y % 18 === 0 ? "rgba(25,18,22,0.22)" : "rgba(130,115,105,0.08)";
    rctx.fillRect(0, y, S, 3);
  }
  const ec = document.createElement("canvas"); ec.width = ec.height = S;
  const eg = ec.getContext("2d")!, r = rng(seed + 6);
  eg.fillStyle = "#000"; eg.fillRect(0, 0, S, S);
  eg.lineCap = "round"; eg.lineJoin = "round";
  // Hot crater rim glow band
  const rimGrd = eg.createLinearGradient(0, 0, 0, S * 0.16);
  rimGrd.addColorStop(0, p.erupt ? "#fff298" : "#ff6818");
  rimGrd.addColorStop(0.35, p.erupt ? "#ff4e10" : "#5a1a08");
  rimGrd.addColorStop(1, "rgba(0,0,0,0)");
  eg.fillStyle = rimGrd; eg.fillRect(0, 0, S, S * 0.16);

  const rivers = p.erupt ? Math.round(p.cracks * 0.42) : Math.round(p.cracks * 0.34);
  for (let k = 0; k < rivers; k++) {
    let x = ((k + 0.5) / rivers) * S + (r() - 0.5) * 28;
    let y = r() * S * 0.08;
    const pts: [number, number][] = [[x, y]];
    const len = 12 + Math.floor(r() * 18);
    for (let s = 0; s < len; s++) {
      x += Math.sin(s * 0.65 + k * 1.7) * 18 + (r() - 0.5) * 10;
      y += 26 + r() * 32;
      pts.push([x, y]);
    }
    const drawPath = (color: string, width: number, alpha: number) => {
      eg.strokeStyle = color; eg.lineWidth = width; eg.globalAlpha = alpha;
      eg.beginPath(); eg.moveTo(pts[0][0], pts[0][1]);
      for (let s = 1; s < pts.length; s++) eg.lineTo(pts[s][0], pts[s][1]);
      eg.stroke();
    };
    const w0 = p.erupt ? 2.8 + r() * 4.5 : 1.8 + r() * 3.0;
    drawPath("#8f1c08", w0 * 2.0, p.erupt ? 0.58 : 0.28);
    drawPath(p.lava, w0 * 1.05, p.erupt ? 0.88 : 0.52);
    if (p.erupt) drawPath("#ffe278", w0 * 0.38, 0.85);
  }
  eg.globalAlpha = 1;
  const map = new THREE.CanvasTexture(rock), emap = new THREE.CanvasTexture(ec);
  for (const t of [map, emap]) { t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1; }
  const coneMat = new THREE.MeshStandardMaterial({
    map, bumpMap: map, bumpScale: 9, roughness: 0.94,
    emissive: new THREE.Color("#ffffff"), emissiveMap: emap, emissiveIntensity: p.lavaGlow, flatShading: false,
  });
  const cone = new THREE.Mesh(geo, coneMat);
  cone.position.set(0, p.height / 2 - 2, -p.distance);
  cone.castShadow = true; cone.receiveShadow = true;
  scene.add(cone);

  // Secondary Monte Somma caldera ridge behind-left for realistic iconic Pompeii silhouette!
  const ridgeGeo = new THREE.CylinderGeometry(p.radius * 0.32, p.radius * 0.92, p.height * 0.68, 48, 12, true);
  const rp = ridgeGeo.getAttribute("position");
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i), y = rp.getY(i), zz = rp.getZ(i), ang = Math.atan2(zz, x), t = (y + p.height * 0.34) / (p.height * 0.68);
    const k = 1 + 0.14 * Math.sin(ang * 9 + 0.8) * (1 - t * 0.5);
    rp.setX(i, x * k); rp.setZ(i, zz * k);
  }
  ridgeGeo.computeVertexNormals();
  const ridge = new THREE.Mesh(ridgeGeo, new THREE.MeshStandardMaterial({ color: p.rockDark, roughness: 0.97 }));
  ridge.position.set(-p.radius * 0.68, p.height * 0.31, -p.distance - p.radius * 0.15);
  scene.add(ridge);

  // Roman hillside villas + terracotta roofs + dark Mediterranean cypress groves at the foot for scale
  if (p.houses) {
    const h = p.houses, hr = rng(seed + 7);
    const wall = new THREE.MeshStandardMaterial({ color: "#d8c4a4", roughness: 0.88 });
    const wall2 = new THREE.MeshStandardMaterial({ color: "#c9a882", roughness: 0.9 });
    const roof = new THREE.MeshStandardMaterial({ color: "#9c4030", roughness: 0.82 });
    const lit = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffdc96").multiplyScalar(1.6) });
    const unlit = new THREE.MeshStandardMaterial({ color: "#282220" });
    const cypMat = new THREE.MeshStandardMaterial({ color: p.erupt ? "#261c18" : "#264628", roughness: 0.95 });
    const pyramid = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4);
    for (let i = 0; i < h.count; i++) {
      const w = 10 + hr() * 7, hh = 7 + hr() * 7, x = ((i + 0.5) / h.count - 0.5) * p.radius * 2.9 + (hr() - 0.5) * 9;
      const z = -p.distance + p.radius * 1.12 + hr() * 38;
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, hh, 10), i % 2 ? wall : wall2);
      body.position.set(x, hh / 2, z);
      const rf = new THREE.Mesh(pyramid, roof); rf.rotation.y = Math.PI / 4;
      const holder = new THREE.Group(); holder.add(rf); holder.scale.set(w * 1.14, hh * 0.45, 11.4); holder.position.set(x, hh * 1.22, z);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.1), hr() < h.lit ? lit : unlit); win.position.set(x, hh * 0.55, z + 5.06);
      body.castShadow = true;
      scene.add(body, holder, win);
      if (i % 2 === 0) {
        const cy = new THREE.Mesh(new THREE.ConeGeometry(2.2, 14 + hr() * 6, 7), cypMat);
        cy.position.set(x + w * 0.65, 7, z + 2);
        scene.add(cy);
      }
    }
  }

  const fx: Vfx[] = [];
  const add = (type: string, params: Record<string, unknown>, k: number) => { const v = vfx.get(type)(params, seed + k * 31); scene.add(v.object); fx.push(v); };
  const rim: [number, number, number] = [0, p.height - 4, -p.distance];
  if (p.smoke) {
    add("steam", { pos: [rim[0] + 6, rim[1], rim[2]], count: 20, spread: p.radius * 0.28, rise: p.height * 0.95, size: p.radius * 0.52, color: p.erupt ? "#3a221c" : "#6c6870", opacity: p.erupt ? 0.68 : 0.56, period: 240 }, 1);
    add("steam", { pos: [rim[0] - 8, rim[1] + 24, rim[2]], count: 14, spread: p.radius * 0.42, rise: p.height * 0.85, size: p.radius * 0.62, color: p.erupt ? "#7a301a" : "#98949c", opacity: p.erupt ? 0.36 : 0.4, period: 210 }, 5);
  }
  if (p.erupt) {
    // Huge zero-cost crater glow halo!
    const glow = vfx.get("props")({ items: [{ shape: "glow", pos: [rim[0], rim[1] + 18, rim[2] + 8], size: [p.radius * 1.4, p.radius * 0.9], inner: "#fff2a8", color: "#ff5a14", opacity: 0.68 }] }, seed + 99);
    scene.add(glow.object);
    add("flame", { pos: [rim[0], rim[1] - 6, rim[2]], size: p.radius * 0.24, gain: 2.4, light: 0 }, 2);
    add("embers", { count: 650, box: [p.radius * 1.9, p.height * 1.1, p.radius * 1.2], centre: [rim[0], rim[1] + p.height * 0.25, rim[2]], size: p.radius * 0.015, gain: 2.6, rise: p.height * 0.28, wind: [4.5, 0] }, 3);
    add("fireballs", { count: 7, from: [rim[0], rim[1], rim[2] + 12], velocity: [2.0, 1.25, 0.5], spread: [p.radius * 0.55, 6, 22], size: p.radius * 0.038, every: 9, life: 74 }, 4);

    // Jagged volcanic lightning bolts in the ash plume!
    const boltMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#d8eeff").multiplyScalar(2.4), fog: false });
    const bolts: THREE.Group[] = [];
    for (let b = 0; b < 2; b++) {
      const bg = new THREE.Group();
      const bx = (b === 0 ? -1 : 1) * p.radius * 0.22;
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 7; s++) {
        pts.push(new THREE.Vector3(bx + (hash01(s * 13 + b * 7, seed) - 0.5) * 28, rim[1] + 6 + s * 22, rim[2] + 16));
      }
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 1.15, 5, false), boltMat);
      bg.add(mesh);
      scene.add(bg);
      bolts.push(bg);
    }
    fx.push({
      object: new THREE.Group(),
      update: (f) => {
        bolts.forEach((bg, b) => {
          const cycle = (Math.floor(f) + b * 17) % 34;
          bg.visible = cycle >= 0 && cycle <= 2;
        });
      },
    });
  }
  return fx;
};

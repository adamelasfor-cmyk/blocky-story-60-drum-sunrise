// SET S — night battlefield: bare straw-littered soil, a row of dark houses with a few lit windows on the horizon,
// an optional canal strip. Dimensions and colours are parameters so the comparison loop can tune them.
import * as THREE from "three";
import { rng } from "../core/rng";
import { makeRng } from "../tex/pocRng";
import { noiseCanvas, scatterStrokes, toTexture } from "../tex/textures";
import { groundRelief } from "../tex/relief";

export type NightFieldParams = {
  ground: { dark: string; light: string; straw: string; strawCount: number; repeat: number };
  houses: { z: number; count: number; spanX: number; wall: string; roof: string; window: string; windowGain: number; lit: number; seed: number; height: [number, number] };
  canal?: { x: number; width: number };
};
export const NIGHT_FIELD_DEFAULTS: NightFieldParams = {
  ground: { dark: "#1c0c08", light: "#5a3020", straw: "#8a5a3a", strawCount: 900, repeat: 40 },
  houses: { z: -150, count: 22, spanX: 320, wall: "#3a2a24", roof: "#24382c", window: "#ffd9a0", windowGain: 2.2, lit: 0.35, seed: 5, height: [9, 16] },
};

export const buildNightField = (scene: THREE.Scene, p: NightFieldParams) => {
  const c = noiseCanvas({ size: 1024, seed: 21, dark: p.ground.dark, light: p.ground.light, baseCells: 24, octaves: 5, contrast: 1.5, grain: 0.35 });
  scatterStrokes(c, makeRng(9), p.ground.strawCount, p.ground.straw, [30, 110], [1, 2.4], [0.3, 0.8]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), groundRelief(c, 22, { repeat: [p.ground.repeat, p.ground.repeat], strength: 2.2, roughness: 0.95, cells: 64 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const h = p.houses, r = rng(h.seed);
  const wall = new THREE.MeshStandardMaterial({ color: h.wall, roughness: 0.95 }), roof = new THREE.MeshStandardMaterial({ color: h.roof, roughness: 0.85 });
  const lit = new THREE.MeshBasicMaterial({ color: new THREE.Color(h.window).multiplyScalar(h.windowGain) }), dark = new THREE.MeshStandardMaterial({ color: "#120a08" });
  const pyramid = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4);
  for (let i = 0; i < h.count; i++) {
    const w = 10 + r() * 8, d = 9 + r() * 5, hh = h.height[0] + r() * (h.height[1] - h.height[0]);
    const x = ((i + 0.5) / h.count - 0.5) * h.spanX + (r() - 0.5) * 6, z = h.z + (r() - 0.5) * 30;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), wall);
    body.position.set(x, hh / 2, z);
    const rf = new THREE.Mesh(pyramid, roof);
    rf.rotation.y = Math.PI / 4;
    const holder = new THREE.Group();
    holder.add(rf);
    holder.scale.set(w * 1.08, hh * 0.45, d * 1.08);
    holder.position.set(x, hh + hh * 0.225, z);
    scene.add(body, holder);
    const cols = Math.max(2, Math.round(w / 4)), rows = Math.max(1, Math.round(hh / 5));
    for (let a = 0; a < cols; a++)
      for (let b = 0; b < rows; b++) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.9), r() < h.lit ? lit : dark);
        win.position.set(x + ((a + 0.5) / cols - 0.5) * w * 0.8, ((b + 0.6) / rows) * hh * 0.85, z + d / 2 + 0.05);
        scene.add(win);
      }
  }
  // Distant erupting Mount Vesuvius silhouette glowing red-orange across the night valley!
  const cypMat = new THREE.MeshStandardMaterial({ color: "#1c1412", roughness: 0.96 });
  for (let i = 0; i < 12; i++) {
    const cy = new THREE.Mesh(new THREE.ConeGeometry(2.4, 15 + r() * 8, 7), cypMat);
    cy.position.set(-140 + i * 26 + (r() - 0.5) * 10, 7.5, h.z + 18 + (r() - 0.5) * 16);
    scene.add(cy);
  }
  const nvGeo = new THREE.CylinderGeometry(18, 134, 118, 44, 10, true);
  const nvp = nvGeo.getAttribute("position");
  for (let i = 0; i < nvp.count; i++) {
    const x = nvp.getX(i), y = nvp.getY(i), zz = nvp.getZ(i), ang = Math.atan2(zz, x), t = (y + 59) / 118;
    const k = (0.85 + 0.3 * Math.pow(1 - t, 1.7)) * (1 + 0.08 * Math.sin(ang * 13));
    nvp.setX(i, x * k); nvp.setZ(i, zz * k);
  }
  nvGeo.computeVertexNormals();
  const volc = new THREE.Mesh(
    nvGeo,
    new THREE.MeshStandardMaterial({ color: "#281414", roughness: 0.98, emissive: new THREE.Color("#6a1a0c"), emissiveIntensity: 0.4 }),
  );
  volc.position.set(28, 56, h.z - 165);
  scene.add(volc);
  const glowCanvas = document.createElement("canvas"); glowCanvas.width = glowCanvas.height = 128;
  const gg = glowCanvas.getContext("2d")!;
  const gr = gg.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,190,90,0.85)"); gr.addColorStop(0.45, "rgba(255,80,20,0.42)"); gr.addColorStop(1, "rgba(180,30,10,0)");
  gg.fillStyle = gr; gg.fillRect(0, 0, 128, 128);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(glowCanvas), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
  halo.position.set(28, 122, h.z - 165);
  halo.scale.set(170, 95, 1);
  scene.add(halo);
};

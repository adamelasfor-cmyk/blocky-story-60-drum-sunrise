// 11 Dedicated Custom 3D Themed World Sets covering all 60 Blocky 3D Stories (#02-#60).
// Every set builds authentic, unmistakable 3D architecture & landmarks fast on software WebGL.
import * as THREE from "three";
import { rubbleMaterial } from "../tex/relief";
import { makeCanvas, toTexture } from "../tex/textures";
import { buildBrassLanternMesh, buildCourtyardBellMesh, buildCrateMesh, buildCypressMesh } from "../vfx/props3d";
import { buildDominoMesh, buildDragonMesh, buildGoldCoinsMesh, buildIceCubeMesh, buildKayakMesh, buildPieMesh, buildSpiceJarMesh, buildUmbrellaMesh } from "../vfx/storyProps3d";
import { vfx, type Vfx } from "../vfx";

const addBox = (
  scene: THREE.Scene,
  w: number, h: number, d: number,
  mat: THREE.Material,
  x: number, y: number, z: number,
  rx = 0, ry = 0, rz = 0,
) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  return m;
};

const plankTexture = (baseCols: string[], grout = "#2c1b0e", rep: [number, number] = [6, 6]): THREE.CanvasTexture => {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = grout;
  ctx.fillRect(0, 0, 512, 512);
  const ph = 64;
  for (let r = 0; r < 8; r++) {
    ctx.fillStyle = baseCols[r % baseCols.length];
    ctx.fillRect(0, r * ph + 3, 512, ph - 6);
  }
  return toTexture(canvas, rep);
};

// ============================================================================
// 1. VIKING FJORD (#02 viking-espresso) — Wooden dock, icy sea, snowy fjords, Dragon Longship!
// ============================================================================
export const buildVikingFjord = (scene: THREE.Scene, _p: Record<string, unknown>, seed: number): Vfx[] => {
  const fx: Vfx[] = [];
  const woodTex = plankTexture(["#6e4d30", "#5e4128", "#785535", "#65472c"], "#2a1b10", [8, 8]);
  const dock = new THREE.Mesh(new THREE.BoxGeometry(36, 1.2, 26), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.88 }));
  dock.position.set(0, -0.6, 4);
  dock.receiveShadow = true;
  scene.add(dock);

  // Dark icy Nordic fjord sea surrounding dock
  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 260),
    new THREE.MeshStandardMaterial({ color: "#1d3b4d", roughness: 0.25, metalness: 0.2 }),
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -1.3;
  scene.add(sea);

  // Dock bollards & timber posts
  const postMat = new THREE.MeshStandardMaterial({ color: "#4a321e", roughness: 0.9 });
  for (const px of [-14, -7, 7, 14]) {
    addBox(scene, 0.9, 3.2, 0.9, postMat, px, 1.2, -8.5);
  }

  // GIANT 3D WOODEN VIKING DRAGON-PROW LONGSHIP right behind the dock!
  const ship = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: "#5c361a", roughness: 0.85 });
  const trimMat = new THREE.MeshStandardMaterial({ color: "#d6a438", roughness: 0.45, metalness: 0.55 });
  const sailTex = (() => {
    const { canvas, ctx } = makeCanvas(256, 256);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#b82018" : "#f6eed8";
      ctx.fillRect(i * 32, 0, 32, 256);
    }
    return toTexture(canvas, [1, 1]);
  })();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(24, 3.6, 6.2), hullMat);
  hull.position.set(0, 1.2, 0);
  ship.add(hull);
  // Sweeping dragon prow (+X) and stern (-X)
  const prow = new THREE.Mesh(new THREE.BoxGeometry(3.2, 6.5, 2.2), hullMat);
  prow.position.set(12.2, 4.6, 0); prow.rotation.z = -0.32;
  const dragonHead = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.0, 2.0), trimMat);
  dragonHead.position.set(14.0, 7.8, 0);
  const stern = new THREE.Mesh(new THREE.BoxGeometry(2.6, 5.2, 2.0), hullMat);
  stern.position.set(-12.0, 4.0, 0); stern.rotation.z = 0.28;
  // Tall mast + giant red-and-white striped square sail!
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 17, 10), postMat);
  mast.position.set(0, 9.5, 0);
  const sail = new THREE.Mesh(new THREE.BoxGeometry(11.5, 8.8, 0.28), new THREE.MeshStandardMaterial({ map: sailTex, roughness: 0.78 }));
  sail.position.set(0, 11.2, 0.5);
  ship.add(prow, dragonHead, stern, mast, sail);
  // Round painted Viking shields lining the gunwale!
  for (let i = -4; i <= 4; i++) {
    const sh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 0.2, 12),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? "#c8241c" : "#245494", roughness: 0.6 }),
    );
    sh.rotation.x = Math.PI / 2;
    sh.position.set(i * 2.2, 2.9, 3.2);
    ship.add(sh);
  }
  ship.position.set(-1, -0.8, -14.5);
  ship.rotation.y = 0.14;
  scene.add(ship);

  // Snowy Nordic fjord mountains in the background
  const rock = new THREE.MeshStandardMaterial({ color: "#4e5b68", roughness: 0.94 });
  const snow = new THREE.MeshStandardMaterial({ color: "#eef4fa", roughness: 0.85 });
  for (const [mx, mz, r, h] of [[-38, -52, 28, 36], [34, -55, 32, 42], [2, -68, 40, 38]] as const) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), rock);
    m.position.set(mx, h * 0.45, mz);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.46, h * 0.46, 7), snow);
    cap.position.set(mx, h * 0.72, mz);
    scene.add(m, cap);
  }

  // Warm harbor fire braziers
  for (const [bx, bz] of [[-9.5, -6.5], [9.5, -6.5]] as const) {
    addBox(scene, 1.4, 2.2, 1.4, postMat, bx, 1.1, bz);
    const fl = vfx.get("flame")({ pos: [bx, 2.4, bz], size: 1.5, light: 9 }, seed + Math.abs(bx) * 7);
    scene.add(fl.object);
    fx.push(fl);
  }
  return fx;
};

// ============================================================================
// 2. EGYPT / MAYAN PYRAMID DESERT (#03, #09, #17, #23)
// ============================================================================
export const buildEgyptDesert = (scene: THREE.Scene, p: Record<string, unknown>, seed: number): Vfx[] => {
  const fx: Vfx[] = [];
  const variant = String(p.variant ?? "egypt"); // "egypt" | "mayan" | "temple" | "quarry"
  const isJungle = variant === "mayan" || variant === "temple";

  const groundMat = new THREE.MeshStandardMaterial({
    color: isJungle ? "#787c54" : "#dec08a",
    roughness: 0.94,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Stone plaza pavement in foreground
  const plazaMat = rubbleMaterial({
    seed: 81, size: 512,
    courses: { rows: 8, width: [1.5, 3.0], rowVar: 0.2, joint: 0.14, round: 0.2, wobble: 0.08 },
    light: isJungle ? "#9c9e84" : "#e6cc9a",
    dark: isJungle ? "#6b6e56" : "#bfa06c",
    mortar: "#524634",
    repeat: [12, 12], strength: 2.0, variation: 0.8,
  }).material;
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(34, 0.3, 28), plazaMat);
  plaza.position.set(0, -0.1, 0);
  plaza.receiveShadow = true;
  scene.add(plaza);

  // TOWERING STEPPED PYRAMID CENTERPIECE!
  const pyrMat = new THREE.MeshStandardMaterial({ color: isJungle ? "#8a8c74" : "#d8b474", roughness: 0.88 });
  const trimGold = new THREE.MeshStandardMaterial({ color: "#e6b438", roughness: 0.35, metalness: 0.65 });
  const steps = isJungle ? 7 : 6;
  for (let i = 0; i < steps; i++) {
    const w = 34 - i * 4.5;
    addBox(scene, w, 3.6, w, pyrMat, 0, 1.8 + i * 3.5, -34);
  }
  if (!isJungle) {
    // Gleaming golden capstone on Great Pyramid!
    const cap = new THREE.Mesh(new THREE.ConeGeometry(4.5, 5.2, 4), trimGold);
    cap.rotation.y = Math.PI / 4;
    cap.position.set(0, 1.8 + steps * 3.5 + 1.5, -34);
    scene.add(cap);
  } else {
    // Temple summit shrine + mossy stair ramp
    addBox(scene, 7.5, 5.2, 7.5, pyrMat, 0, steps * 3.5 + 2.4, -34);
    addBox(scene, 3.4, 3.6, 1.0, new THREE.MeshStandardMaterial({ color: "#1c1814" }), 0, steps * 3.5 + 1.8, -30.1);
  }

  // Twin sandstone obelisks & temple columns framing the courtyard
  for (const sx of [-11.5, 11.5]) {
    addBox(scene, 2.2, 14, 2.2, pyrMat, sx, 7, -14);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(1.55, 2.4, 4), trimGold);
    tip.rotation.y = Math.PI / 4;
    tip.position.set(sx, 15.2, -14);
    scene.add(tip);
    if (isJungle) {
      const cyp = buildCypressMesh(13, "#255228");
      cyp.position.set(sx * 1.4, 0, -10);
      scene.add(cyp);
    } else {
      // Desert palm tree (brown trunk + green frond crown)
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 10, 8), new THREE.MeshStandardMaterial({ color: "#7a5430", roughness: 0.9 }));
      trunk.position.set(sx * 1.45, 5, -9);
      const fronds = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.8, 7), new THREE.MeshStandardMaterial({ color: "#3d7a32", roughness: 0.85 }));
      fronds.position.set(sx * 1.45, 10.6, -9);
      scene.add(trunk, fronds);
    }
  }

  if (variant === "mayan") {
    // Glowing stone courtyard fire pit for popcorn popping!
    const pit = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.45, 8, 16), pyrMat);
    pit.rotation.x = Math.PI / 2; pit.position.set(0, 0.35, -3.2);
    scene.add(pit);
    const fl = vfx.get("flame")({ pos: [0, 0.6, -3.2], size: 2.2, light: 12 }, seed + 9);
    scene.add(fl.object);
    fx.push(fl);
  } else if (variant === "temple") {
    // Stone Mesoamerican ball-court ring hoops on side walls!
    for (const sx of [-11, 11]) {
      addBox(scene, 2.5, 9, 18, pyrMat, sx * 1.15, 4.5, 0);
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.28, 8, 14), trimGold);
      hoop.rotation.y = Math.PI / 2;
      hoop.position.set(sx * 0.95, 6.2, -1);
      scene.add(hoop);
    }
  } else if (variant === "quarry") {
    // Stacked limestone quarry blocks + bright blue insulated popsicle cooler!
    addBox(scene, 4.5, 3.2, 4.5, pyrMat, -9.5, 1.6, -4);
    addBox(scene, 3.5, 2.6, 3.5, pyrMat, 9.8, 1.3, -5);
    addBox(scene, 2.8, 1.8, 1.8, new THREE.MeshStandardMaterial({ color: "#1c78d8", roughness: 0.4 }), -3.8, 0.9, 1.8);
    addBox(scene, 2.95, 0.35, 1.95, new THREE.MeshStandardMaterial({ color: "#f6f8fa", roughness: 0.4 }), -3.8, 1.9, 1.8);
  }
  return fx;
};

// ============================================================================
// 3. PIRATE HARBOR / GALLEON (#05, #27, #47, #54, #59)
// ============================================================================
export const buildPirateHarbor = (scene: THREE.Scene, p: Record<string, unknown>, seed: number): Vfx[] => {
  const fx: Vfx[] = [];
  const variant = String(p.variant ?? "pirate"); // "pirate" | "ideas" | "compass" | "bakery"
  const woodTex = plankTexture(["#68492e", "#5a3d24", "#725134", "#5f4228"], "#26180d", [8, 8]);

  const pier = new THREE.Mesh(new THREE.BoxGeometry(36, 1.2, 24), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.88 }));
  pier.position.set(0, -0.6, 4);
  pier.receiveShadow = true;
  scene.add(pier);

  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 260),
    new THREE.MeshStandardMaterial({ color: "#1a4c6e", roughness: 0.24, metalness: 0.2 }),
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -1.35;
  scene.add(ocean);

  const darkWood = new THREE.MeshStandardMaterial({ color: "#442a16", roughness: 0.9 });
  const sailBlack = new THREE.MeshStandardMaterial({ color: variant === "pirate" ? "#1c1c22" : "#f2e8d4", roughness: 0.8 });
  const brass = new THREE.MeshStandardMaterial({ color: "#d8a436", roughness: 0.35, metalness: 0.7 });

  // GIANT 3D WOODEN PIRATE GALLEON / HARBOR SHIP!
  const ship = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(26, 6.2, 7.6), darkWood);
  hull.position.set(0, 2.2, 0);
  const sternCastle = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.2, 7.8), darkWood);
  sternCastle.position.set(-9.4, 7.0, 0);
  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(26.4, 0.55, 7.9), brass);
  goldTrim.position.set(0, 4.8, 0);
  ship.add(hull, sternCastle, goldTrim);
  for (const mx of [-4.5, 4.5]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 20, 10), darkWood);
    mast.position.set(mx, 12.5, 0);
    const sail = new THREE.Mesh(new THREE.BoxGeometry(7.5, 9.2, 0.3), sailBlack);
    sail.position.set(mx, 14.0, 0.5);
    ship.add(mast, sail);
  }
  ship.position.set(-1.5, -1.0, -15.5);
  ship.rotation.y = -0.12;
  scene.add(ship);

  // Wooden crates, treasure gold, and storm lanterns along pier edge
  const c1 = buildCrateMesh(2.4, 1.9, 2.4); c1.position.set(-9.5, 0, -4.5); scene.add(c1);
  const c2 = buildCrateMesh(2.2, 1.7, 2.2); c2.position.set(9.5, 0, -4.2); scene.add(c2);
  if (variant === "pirate") {
    const gold = buildGoldCoinsMesh(2.2); gold.position.set(-9.5, 1.92, -4.5); scene.add(gold);
  } else if (variant === "ideas") {
    // Glowing amber floating idea orbs drifting over the harbor!
    const orbMat = new THREE.MeshStandardMaterial({ color: "#ffd84c", emissive: new THREE.Color("#ff9c18"), emissiveIntensity: 1.4, roughness: 0.2 });
    const orbs: THREE.Mesh[] = [];
    for (let i = 0; i < 12; i++) {
      const o = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 10), orbMat);
      o.position.set(-11 + i * 2.1, 4.5 + (i % 4) * 1.8, -6 - (i % 3) * 2.5);
      scene.add(o);
      orbs.push(o);
    }
    fx.push({
      object: new THREE.Group(),
      update: (f: number) => orbs.forEach((o, i) => { o.position.y += Math.sin(f * 0.1 + i) * 0.02; }),
    });
  } else if (variant === "bakery") {
    // Glowing brick harbor festival ovens + scorched balloon pies floating skyward!
    const brick = new THREE.MeshStandardMaterial({ color: "#9c4832", roughness: 0.88 });
    for (const ox of [-11, 11]) {
      addBox(scene, 4.2, 5.4, 4.0, brick, ox, 2.7, -5.5);
      const fl = vfx.get("flame")({ pos: [ox, 2.0, -3.4], size: 1.4, light: 8 }, seed + Math.abs(ox));
      scene.add(fl.object);
      fx.push(fl);
    }
    const pies: THREE.Group[] = [];
    for (let i = 0; i < 6; i++) {
      const pie = buildPieMesh(2.2, true);
      pie.position.set(-7.5 + i * 3.0, 5.5 + (i % 3) * 1.6, -7.5);
      scene.add(pie);
      pies.push(pie);
    }
    fx.push({
      object: new THREE.Group(),
      update: (f: number) => pies.forEach((pp, i) => { pp.position.y += Math.sin(f * 0.08 + i) * 0.03; }),
    });
  } else if (variant === "compass") {
    // Towering striped white-and-red cliff harbor lighthouse!
    const lh = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.4, 18, 12), new THREE.MeshStandardMaterial({ color: "#f4f2ec", roughness: 0.7 }));
    lh.position.set(14, 9, -18);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.5, 12, 10), new THREE.MeshStandardMaterial({ color: "#fff098", emissive: new THREE.Color("#ffd040"), emissiveIntensity: 1.8 }));
    beacon.position.set(14, 19, -18);
    scene.add(lh, beacon);
  }

  for (const lx of [-8.5, 8.5]) {
    const post = addBox(scene, 0.45, 5.8, 0.45, darkWood, lx, 2.9, -6.5);
    void post;
    const lan = buildBrassLanternMesh(1.1, 1.8, true);
    lan.position.set(lx, 5.8, -6.5);
    scene.add(lan);
  }
  return fx;
};

// ============================================================================
// 4. SAMURAI GARDEN / IMPERIAL PALACE (#06 samurai-ramen, #28 glow-kite)
// ============================================================================
export const buildSamuraiGarden = (scene: THREE.Scene, p: Record<string, unknown>, _seed: number): Vfx[] => {
  const variant = String(p.variant ?? "ramen");
  const stone = rubbleMaterial({
    seed: 85, size: 512,
    courses: { rows: 9, width: [1.3, 2.5], rowVar: 0.2, joint: 0.14, round: 0.25, wobble: 0.08 },
    light: "#a8aa9e", dark: "#7a7e72", mortar: "#4a4e46",
    repeat: [16, 16], strength: 2.0, variation: 0.8,
  }).material;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), stone);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // ICONIC VERMILION TORII GATE right behind center stage!
  const verm = new THREE.MeshStandardMaterial({ color: "#c8261c", roughness: 0.58 });
  const darkRoof = new THREE.MeshStandardMaterial({ color: "#282c36", roughness: 0.72 });
  const cream = new THREE.MeshStandardMaterial({ color: "#ece4d4", roughness: 0.82 });
  for (const sx of [-5.8, 5.8]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 13.5, 12), verm);
    col.position.set(sx, 6.75, -11); col.castShadow = true;
    scene.add(col);
  }
  addBox(scene, 17.5, 1.35, 1.6, verm, 0, 13.4, -11);
  addBox(scene, 18.6, 0.7, 1.9, darkRoof, 0, 14.3, -11);
  addBox(scene, 13.5, 0.9, 1.1, verm, 0, 10.6, -11);

  // Tiered Japanese Pagoda Palace behind the Torii gate
  addBox(scene, 18, 9, 10, cream, 0, 4.5, -24);
  addBox(scene, 22, 1.8, 13, darkRoof, 0, 9.8, -24);
  addBox(scene, 13, 6.5, 8, cream, 0, 13.8, -24);
  addBox(scene, 17, 1.6, 10.5, darkRoof, 0, 17.6, -24);

  // Soft pink cherry-blossom trees + bamboo groves flanking left & right
  const trunkMat = new THREE.MeshStandardMaterial({ color: "#4e3322", roughness: 0.9 });
  const blossomMat = new THREE.MeshStandardMaterial({ color: "#f6a8c2", roughness: 0.82 });
  for (const [bx, bz] of [[-12.5, -7], [12.5, -7], [-14, 3], [14, 3]] as const) {
    addBox(scene, 1.1, 6.5, 1.1, trunkMat, bx, 3.25, bz);
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(3.8, 12, 10), blossomMat);
    canopy.scale.set(1.2, 0.78, 1.1);
    canopy.position.set(bx, 7.6, bz);
    scene.add(canopy);
  }

  // Glowing crimson Japanese paper lanterns
  const paperLan = new THREE.MeshStandardMaterial({ color: "#ff4824", emissive: new THREE.Color("#ff3a14"), emissiveIntensity: 1.3 });
  for (const lx of [-5.8, 5.8]) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), paperLan);
    l.scale.set(0.85, 1.25, 0.85);
    l.position.set(lx, 9.2, -9.8);
    scene.add(l);
  }

  if (variant === "ramen") {
    // Cozy wooden ramen counter stall to the side
    const wood = new THREE.MeshStandardMaterial({ color: "#784c28", roughness: 0.85 });
    addBox(scene, 6.5, 2.4, 2.4, wood, -8.5, 1.2, -3.0);
    addBox(scene, 7.2, 0.5, 3.0, verm, -8.5, 6.2, -3.0);
  }
  return [];
};

// ============================================================================
// 5. ROMAN COLOSSEUM / SPARTA / STUDIO / OLYMPUS (#07, #11, #12, #14, #20)
// ============================================================================
export const buildRomanArena = (scene: THREE.Scene, p: Record<string, unknown>, _seed: number): Vfx[] => {
  const variant = String(p.variant ?? "arena"); // "traffic" | "sparta" | "arena" | "studio" | "olympus"
  const isOlympus = variant === "olympus";

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: isOlympus ? "#e6eef8" : (variant === "traffic" ? "#b6a288" : "#d8be8e"), roughness: 0.9 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const stoneMat = new THREE.MeshStandardMaterial({ color: isOlympus ? "#f4f2ec" : "#d8c29e", roughness: 0.82 });
  const redBanner = new THREE.MeshStandardMaterial({ color: "#aa1e18", roughness: 0.78 });
  const goldTrim = new THREE.MeshStandardMaterial({ color: "#dfa832", roughness: 0.4, metalness: 0.6 });

  // Grand curved arcade of Colosseum stone pillars & crimson banners!
  for (let i = -3; i <= 3; i++) {
    const x = i * 6.2;
    const z = -15.5 + Math.abs(i) * 1.4;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 13.5, 14), stoneMat);
    col.position.set(x, 6.75, z); col.castShadow = true;
    scene.add(col);
    addBox(scene, 2.6, 0.9, 2.6, goldTrim, x, 13.8, z);
    if (i < 3) {
      addBox(scene, 6.4, 3.0, 2.4, stoneMat, x + 3.1, 15.6, z);
    }
    if (Math.abs(i) % 2 === 1 && !isOlympus) {
      addBox(scene, 1.9, 6.5, 0.16, redBanner, x, 9.2, z + 1.25);
    }
  }

  if (variant === "traffic") {
    // Wooden Roman chariot parked in the market lane + painted road lines!
    const wood = new THREE.MeshStandardMaterial({ color: "#805028", roughness: 0.84 });
    addBox(scene, 3.4, 2.2, 4.2, wood, -8.2, 1.8, -5.5);
    for (const wx of [-10.0, -6.4]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.3, 14), wood);
      wh.rotation.z = Math.PI / 2; wh.position.set(wx, 1.15, -5.5);
      scene.add(wh);
    }
  } else if (variant === "studio") {
    // Giant ornate golden Renaissance painting easel right in the Florentine colonnade!
    const wood = new THREE.MeshStandardMaterial({ color: "#5e3a1c", roughness: 0.85 });
    addBox(scene, 0.45, 9.5, 0.45, wood, -5.2, 4.7, -6.0, -0.14, 0, 0);
    addBox(scene, 5.2, 6.4, 0.32, goldTrim, -5.2, 5.6, -5.5, -0.14, 0, 0);
    addBox(scene, 4.5, 5.7, 0.36, new THREE.MeshStandardMaterial({ color: "#f6efe0", roughness: 0.78 }), -5.2, 5.6, -5.42, -0.14, 0, 0);
  } else if (isOlympus) {
    // Fluffy white cloud banks surrounding Mount Olympus + dark silver storm clouds overhead!
    const cloudMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9 });
    const stormMat = new THREE.MeshStandardMaterial({ color: "#525e74", roughness: 0.9 });
    for (const [cx, cy, cz, r] of [[-14, 1.2, -8, 6.5], [14, 1.4, -7, 7.0], [-18, 1.8, 3, 5.5], [18, 1.6, 4, 6.0]] as const) {
      const cl = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
      cl.scale.set(1.4, 0.55, 1.2); cl.position.set(cx, cy, cz);
      scene.add(cl);
    }
    for (const [sx, sy, sz] of [[-7, 17, -10], [6, 18, -11], [0, 19, -8]] as const) {
      const st = new THREE.Mesh(new THREE.SphereGeometry(5.2, 12, 8), stormMat);
      st.scale.set(1.6, 0.55, 1.1); st.position.set(sx, sy, sz);
      scene.add(st);
    }
  }
  return [];
};

// ============================================================================
// 6. ICE CAVE / CAVEMAN / DRAGON LAIR / QUARRY (#08, #10, #13, #45, #53, #56)
// ============================================================================
export const buildIceCave = (scene: THREE.Scene, p: Record<string, unknown>, seed: number): Vfx[] => {
  const fx: Vfx[] = [];
  const variant = String(p.variant ?? "ice"); // "ice" | "cavern" | "dragon" | "quarry" | "snowBounce" | "frozenEcho"
  const isSnow = variant === "ice" || variant === "snowBounce" || variant === "frozenEcho";

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({
      color: isSnow ? "#e8f2fc" : (variant === "dragon" ? "#2e2420" : "#786452"),
      roughness: isSnow ? 0.72 : 0.94,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const rockMat = new THREE.MeshStandardMaterial({
    color: isSnow ? "#7892a8" : (variant === "dragon" ? "#3b2c28" : "#6c5848"),
    roughness: 0.92,
  });

  // Dramatic craggy rock walls & cave arch surrounding back & sides
  for (const [rx, ry, rz, w, h, d] of [
    [-16, 8, -12, 14, 18, 12],
    [16, 8, -12, 14, 18, 12],
    [0, 15.5, -15, 22, 9, 10],
    [-21, 6, 2, 10, 14, 24],
    [21, 6, 2, 10, 14, 24],
  ] as const) {
    addBox(scene, w, h, d, rockMat, rx, ry, rz);
  }
  // Dark rocky cavern recess in center back
  addBox(scene, 14, 12, 2, new THREE.MeshStandardMaterial({ color: "#141012", roughness: 0.96 }), 0, 6, -18);

  if (isSnow) {
    const iceMat = new THREE.MeshStandardMaterial({ color: "#7ce0ff", emissive: new THREE.Color("#2498c8"), emissiveIntensity: 0.3, roughness: 0.2 });
    for (const [ix, iz, h] of [[-10, -8, 9], [10.5, -7.5, 11], [-13, 1, 7], [13.5, 2, 8]] as const) {
      const crystal = new THREE.Mesh(new THREE.ConeGeometry(1.6, h, 6), iceMat);
      crystal.position.set(ix, h * 0.5, iz);
      scene.add(crystal);
    }
    if (variant === "snowBounce") {
      const snowBall = new THREE.MeshStandardMaterial({ color: "#f6fbff", roughness: 0.65 });
      for (const [sx, sz, r] of [[-7, -5, 2.2], [7.5, -4, 2.6], [-4, -9, 3.0]] as const) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), snowBall);
        b.position.set(sx, r * 0.85, sz);
        scene.add(b);
      }
    } else if (variant === "frozenEcho") {
      for (const [cx, cy, cz] of [[-6, 3.2, -5], [6.2, 4.0, -4.5], [-2, 5.2, -7], [3, 2.4, -6]] as const) {
        const ic = buildIceCubeMesh(1.6);
        ic.position.set(cx, cy, cz);
        scene.add(ic);
      }
    }
  } else if (variant === "dragon") {
    // MOUNTAIN OF SHINY GOLD COINS + GIANT BLOCKY 3D CRIMSON DRAGON!!
    const goldMat = new THREE.MeshStandardMaterial({ color: "#f4c228", roughness: 0.28, metalness: 0.82, emissive: new THREE.Color("#966808"), emissiveIntensity: 0.22 });
    for (const [gx, gz, r, h] of [[-7, -8, 5.5, 3.2], [7.5, -7.5, 6.0, 3.8], [0, -10, 7.5, 4.2]] as const) {
      const mound = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), goldMat);
      mound.position.set(gx, h * 0.5, gz);
      scene.add(mound);
    }
    const dragon = buildDragonMesh(0.95);
    dragon.position.set(0, 1.5, -10.5);
    scene.add(dragon);
    const fl = vfx.get("flame")({ pos: [-9, 1.0, -4], size: 2.0, light: 12 }, seed + 3);
    const fl2 = vfx.get("flame")({ pos: [9, 1.0, -4], size: 2.0, light: 12 }, seed + 7);
    scene.add(fl.object, fl2.object);
    fx.push(fl, fl2);
  } else if (variant === "cavern") {
    // Roaring Stone Age campfires + glowing neon blue karaoke speakers!
    for (const fxPos of [[-8.5, 0.5, -4.5], [8.5, 0.5, -4.5]] as const) {
      const fl = vfx.get("flame")({ pos: [fxPos[0], fxPos[1], fxPos[2]], size: 1.9, light: 10 }, seed + Math.abs(fxPos[0]));
      scene.add(fl.object);
      fx.push(fl);
    }
    const spkMat = new THREE.MeshStandardMaterial({ color: "#1a202c", roughness: 0.45 });
    const neonMat = new THREE.MeshStandardMaterial({ color: "#22ecff", emissive: new THREE.Color("#00d4ff"), emissiveIntensity: 1.5 });
    for (const sx of [-5.2, 5.2]) {
      addBox(scene, 2.2, 3.6, 1.8, spkMat, sx, 1.8, -6.5);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.1, 8, 16), neonMat);
      ring.position.set(sx, 2.4, -5.55);
      scene.add(ring);
    }
  } else if (variant === "quarry") {
    // Huge rolling stone quarry boulders!
    const bMat = new THREE.MeshStandardMaterial({ color: "#807a72", roughness: 0.92 });
    for (const [bx, bz, r] of [[-7.5, -6, 2.8], [7.8, -5.5, 3.2], [0, -9.5, 3.8], [-11, 2, 2.2]] as const) {
      const b = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), bMat);
      b.position.set(bx, r * 0.85, bz);
      b.castShadow = true;
      scene.add(b);
    }
  }
  return fx;
};

// ============================================================================
// 7. CASTLE TOURNAMENT / ROYAL HALL / STAIRS (#04, #15, #18, #24, #46, #51, #57)
// ============================================================================
export const buildCastleTournament = (scene: THREE.Scene, p: Record<string, unknown>, seed: number): Vfx[] => {
  const fx: Vfx[] = [];
  const variant = String(p.variant ?? "joust"); // "joust" | "alchemy" | "ballroom" | "bubblewrap" | "armor" | "stairs" | "rust"
  const cobble = rubbleMaterial({
    seed: 91, size: 512,
    courses: { rows: 10, width: [1.2, 2.4], rowVar: 0.2, joint: 0.14, round: 0.25, wobble: 0.08 },
    light: variant === "ballroom" ? "#d6c4a4" : "#b8b0a2",
    dark: variant === "ballroom" ? "#9e8864" : "#847c70",
    mortar: "#464038",
    repeat: [16, 16], strength: 2.0, variation: 0.8,
  }).material;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), cobble);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const wallMat = new THREE.MeshStandardMaterial({ color: variant === "rust" ? "#d8d4cc" : "#a49e94", roughness: 0.88 });
  const roofBlue = new THREE.MeshStandardMaterial({ color: "#284a8c", roughness: 0.72 });
  const bannerRed = new THREE.MeshStandardMaterial({ color: "#b8201c", roughness: 0.78 });
  const gold = new THREE.MeshStandardMaterial({ color: "#dfa834", roughness: 0.35, metalness: 0.65 });

  // Grand Stone Castle Keep Wall + Twin Turrets + Arched Drawbridge Gate
  addBox(scene, 48, 17, 4, wallMat, 0, 8.5, -18);
  addBox(scene, 9.5, 11.5, 2.5, new THREE.MeshStandardMaterial({ color: "#1c1614" }), 0, 5.75, -15.8);
  for (const sx of [-11, 11]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.0, 23, 12), wallMat);
    t.position.set(sx, 11.5, -16.5); t.castShadow = true;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(4.6, 8.5, 12), roofBlue);
    spire.position.set(sx, 27.2, -16.5);
    scene.add(t, spire);
    addBox(scene, 2.2, 7.5, 0.2, bannerRed, sx, 13.5, -12.4);
  }

  if (variant === "joust") {
    // Medieval Jousting wooden tilt barrier + royal striped tents!
    addBox(scene, 1.0, 2.4, 18, new THREE.MeshStandardMaterial({ color: "#8c582c", roughness: 0.85 }), 0, 1.2, -2);
    for (const tx of [-12, 12]) {
      const tent = new THREE.Mesh(new THREE.ConeGeometry(4.2, 6.8, 8), tx < 0 ? bannerRed : roofBlue);
      tent.position.set(tx, 3.4, -7);
      scene.add(tent);
    }
  } else if (variant === "alchemy") {
    // Bubbling glowing purple smoothie/potion cauldron on stone hearth!
    const pot = new THREE.Mesh(new THREE.SphereGeometry(2.2, 14, 10), new THREE.MeshStandardMaterial({ color: "#282a32", roughness: 0.5, metalness: 0.6 }));
    pot.position.set(-5.5, 1.8, -5.5);
    const brew = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.2, 14), new THREE.MeshStandardMaterial({ color: "#a824e0", emissive: new THREE.Color("#8818c8"), emissiveIntensity: 1.3 }));
    brew.position.set(-5.5, 3.4, -5.5);
    scene.add(pot, brew);
    const fl = vfx.get("flame")({ pos: [-5.5, 0.5, -5.5], size: 2.0, light: 10 }, seed + 4);
    scene.add(fl.object);
    fx.push(fl);
  } else if (variant === "ballroom") {
    // Crimson royal carpet + glowing hanging golden banquet chandelier!
    addBox(scene, 8.5, 0.08, 30, bannerRed, 0, 0.04, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.32, 8, 18), gold);
    ring.rotation.x = Math.PI / 2; ring.position.set(0, 12.5, -2);
    scene.add(ring);
    const light = new THREE.PointLight("#ffd688", 18, 32, 1.4);
    light.position.set(0, 11.5, -2);
    scene.add(light);
  } else if (variant === "bubblewrap") {
    // Castle walls & towers wrapped in shiny translucent sky-blue bubble wrap!
    const wrap = new THREE.MeshStandardMaterial({ color: "#9ee2ff", roughness: 0.22, transparent: true, opacity: 0.65 });
    for (const sx of [-11, 11]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.5, 14, 12), wrap);
      w.position.set(sx, 7.5, -16.5);
      scene.add(w);
    }
  } else if (variant === "stairs") {
    // Towering golden marble hill-citadel staircase rising dramatically behind!
    const stepMat = new THREE.MeshStandardMaterial({ color: "#ead49e", roughness: 0.65 });
    for (let i = 0; i < 12; i++) {
      addBox(scene, 14 - i * 0.45, 0.9, 1.6, stepMat, 0, 0.45 + i * 0.9, -4.0 - i * 1.15);
    }
  } else if (variant === "rust" || variant === "armor") {
    const col = variant === "rust" ? "#b85620" : "#cad4de";
    const armMat = new THREE.MeshStandardMaterial({ color: col, roughness: variant === "rust" ? 0.9 : 0.25, metalness: variant === "rust" ? 0.2 : 0.8 });
    for (const ax of [-8.5, 8.5]) {
      addBox(scene, 1.8, 4.8, 1.4, armMat, ax, 2.4, -7.5);
      addBox(scene, 2.4, 0.6, 2.4, wallMat, ax, 0.3, -7.5);
    }
  }
  return fx;
};

// ============================================================================
// 8. WILD WEST FRONTIER TOWN / GOLD MINE (#19 goldrush-magnet, #25 wildwest-scooter)
// ============================================================================
export const buildFrontierTown = (scene: THREE.Scene, p: Record<string, unknown>, _seed: number): Vfx[] => {
  const variant = String(p.variant ?? "town"); // "town" | "mine"
  const dirt = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: "#c99a66", roughness: 0.96 }),
  );
  dirt.rotation.x = -Math.PI / 2;
  dirt.receiveShadow = true;
  scene.add(dirt);

  const wood = new THREE.MeshStandardMaterial({ color: "#8c5c34", roughness: 0.9 });
  const darkWood = new THREE.MeshStandardMaterial({ color: "#58381e", roughness: 0.92 });
  const mesaMat = new THREE.MeshStandardMaterial({ color: "#b6643c", roughness: 0.95 });
  const cactusMat = new THREE.MeshStandardMaterial({ color: "#3d7a36", roughness: 0.85 });

  // Wooden Western Saloon storefronts lining left & right street!
  for (const sx of [-12.5, 12.5]) {
    addBox(scene, 9, 9.5, 16, wood, sx, 4.75, -5);
    addBox(scene, 9.4, 2.8, 16.4, darkWood, sx, 10.6, -5);
    addBox(scene, 11.5, 0.5, 16.4, darkWood, sx * 0.86, 4.5, -5);
  }
  // Distant red rock desert mesas & tall green cacti
  for (const [mx, mz, w, h] of [[-26, -48, 28, 22], [28, -54, 34, 26], [0, -64, 42, 20]] as const) {
    addBox(scene, w, h, 18, mesaMat, mx, h / 2, mz);
  }
  for (const [cx, cz] of [[-8.5, -18], [9.5, -20], [-16, 4]] as const) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 5.5, 8), cactusMat);
    c.position.set(cx, 2.75, cz);
    scene.add(c);
  }

  if (variant === "mine") {
    // Timbered canyon gold-mine tunnel arch + wooden sluice boxes & glittering nuggets!
    addBox(scene, 12, 10, 4, mesaMat, 0, 5, -16);
    addBox(scene, 6.2, 6.8, 2.0, new THREE.MeshStandardMaterial({ color: "#14100c" }), 0, 3.4, -13.8);
    addBox(scene, 7.6, 1.0, 1.2, darkWood, 0, 7.0, -13.2);
    const gold = buildGoldCoinsMesh(2.4); gold.position.set(-4.5, 0, -9.5); scene.add(gold);
  } else {
    // Wooden frontier stagecoach parked in the dusty street!
    addBox(scene, 5.2, 3.4, 3.2, new THREE.MeshStandardMaterial({ color: "#98281c", roughness: 0.72 }), -4.5, 2.8, -11.5);
    for (const wx of [-6.4, -2.6]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.25, 14), darkWood);
      wh.rotation.x = Math.PI / 2; wh.position.set(wx, 1.3, -9.8);
      scene.add(wh);
    }
  }
  return [];
};

// ============================================================================
// 9. MOON SURFACE BASE (#21 moon-sandwich) — Cratered lunar dust, Earth in black sky, Apollo Lander!
// ============================================================================
export const buildMoonBase = (scene: THREE.Scene, _p: Record<string, unknown>, _seed: number): Vfx[] => {
  const moonMat = new THREE.MeshStandardMaterial({ color: "#9ea4ac", roughness: 0.96 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), moonMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Lunar crater rims scattered across the grey dust
  for (const [cx, cz, r] of [[-12, -10, 4.5], [14, -8, 5.2], [-6, -24, 6.8], [10, -28, 5.5]] as const) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.65, 8, 18), moonMat);
    rim.rotation.x = Math.PI / 2; rim.position.set(cx, 0.15, cz);
    scene.add(rim);
  }

  // HUGE GLOWING BLUE-AND-GREEN PLANET EARTH hanging dramatically in the dark starry lunar sky!
  const earthTex = makeTexSimple(256, 256, (ctx) => {
    ctx.fillStyle = "#1864c8"; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#3ca84e";
    ctx.beginPath(); ctx.arc(92, 108, 48, 0, Math.PI * 2); ctx.arc(176, 148, 38, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.fillRect(20, 62, 160, 18); ctx.fillRect(70, 165, 140, 20);
  });
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(11.5, 20, 16),
    new THREE.MeshStandardMaterial({ map: earthTex, emissive: new THREE.Color("#2468c8"), emissiveIntensity: 0.55, roughness: 0.6 }),
  );
  earth.position.set(-14, 24, -52);
  scene.add(earth);

  // GOLD-FOIL APOLLO LUNAR LANDER + SILVER LADDER right behind our astronaut!
  const goldFoil = new THREE.MeshStandardMaterial({ color: "#e4b228", roughness: 0.3, metalness: 0.85 });
  const silver = new THREE.MeshStandardMaterial({ color: "#d6dde6", roughness: 0.35, metalness: 0.78 });
  addBox(scene, 7.6, 4.4, 7.6, goldFoil, 3.5, 4.6, -13);
  addBox(scene, 5.4, 4.8, 5.4, silver, 3.5, 9.2, -13);
  for (const [lx, lz] of [[-4.4, -4.4], [4.4, -4.4], [-4.4, 4.4], [4.4, 4.4]] as const) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.6, 8), silver);
    leg.position.set(3.5 + lx, 2.2, -13 + lz);
    leg.rotation.z = lx < 0 ? 0.38 : -0.38;
    scene.add(leg);
  }
  // Silver ladder descending to the moon dust!
  for (let y = 0.6; y <= 5.6; y += 0.9) {
    addBox(scene, 1.5, 0.14, 0.14, silver, 3.5, y, -8.8);
  }
  return [];
};

const makeTexSimple = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void): THREE.CanvasTexture => {
  const { canvas, ctx } = makeCanvas(w, h);
  draw(ctx);
  return toTexture(canvas, [1, 1]);
};

// ============================================================================
// 10. VENICE CANAL / ATLANTIS / WHISPER BRIDGE (#16, #30, #41)
// ============================================================================
export const buildVeniceCanal = (scene: THREE.Scene, p: Record<string, unknown>, _seed: number): Vfx[] => {
  const variant = String(p.variant ?? "venice"); // "venice" | "atlantis" | "bridge"
  const waterColor = variant === "atlantis" ? "#1ad4d8" : "#24869e";
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: waterColor, roughness: 0.18, metalness: 0.25, emissive: new THREE.Color(variant === "atlantis" ? "#0e6878" : "#0a2a36"), emissiveIntensity: 0.25 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.7;
  scene.add(water);

  // Foreground stone promenade quay so actors ALWAYS stand solidly on dry stone (NEVER floating on water!)
  const stoneMat = new THREE.MeshStandardMaterial({ color: variant === "atlantis" ? "#d8eef2" : "#dccab2", roughness: 0.78 });
  addBox(scene, 36, 1.2, 16, stoneMat, 0, -0.6, 5.5);

  // Arched Stone Bridge spanning the sparkling canal right behind the actors!
  addBox(scene, 24, 2.2, 5.5, stoneMat, 0, 3.8, -11);
  addBox(scene, 5.5, 5.5, 5.8, stoneMat, -12, 2.0, -11);
  addBox(scene, 5.5, 5.5, 5.8, stoneMat, 12, 2.0, -11);

  if (variant === "venice") {
    const pal1 = new THREE.MeshStandardMaterial({ color: "#e09a68", roughness: 0.85 });
    const pal2 = new THREE.MeshStandardMaterial({ color: "#d86452", roughness: 0.85 });
    addBox(scene, 12, 18, 28, pal1, -18, 9, -8);
    addBox(scene, 12, 16, 28, pal2, 18, 8, -8);
    const kayak = buildKayakMesh(1.1);
    kayak.position.set(-4.5, -0.5, -5.2);
    kayak.rotation.y = 0.3;
    scene.add(kayak);
  } else if (variant === "atlantis") {
    // Glowing Atlantis marble columns & giant bronze whirlpool drain ring!
    const aquaGlow = new THREE.MeshStandardMaterial({ color: "#48f4ff", emissive: new THREE.Color("#18d4ee"), emissiveIntensity: 1.1 });
    for (const sx of [-11, 11]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 16, 12), stoneMat);
      col.position.set(sx, 8, -12); scene.add(col);
      addBox(scene, 2.4, 0.7, 2.4, aquaGlow, sx, 16.2, -12);
    }
    const drain = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.55, 10, 20), new THREE.MeshStandardMaterial({ color: "#c89634", roughness: 0.35, metalness: 0.75 }));
    drain.rotation.x = Math.PI / 2; drain.position.set(0, -0.55, -5.2);
    scene.add(drain);
  } else if (variant === "bridge") {
    // Dramatic mountain cliff towers flanking the Whisper Bridge
    const cliff = new THREE.MeshStandardMaterial({ color: "#686e74", roughness: 0.92 });
    addBox(scene, 16, 22, 24, cliff, -20, 11, -12);
    addBox(scene, 16, 22, 24, cliff, 20, 11, -12);
  }
  return [];
};

// ============================================================================
// 11. MYSTIC STORY TOWN / FOREST / STONEHENGE / VOLCANO SPA (#22, #26, #29, #31-#60)
// ============================================================================
export const buildStoryTown = (scene: THREE.Scene, p: Record<string, unknown>, seed: number): Vfx[] => {
  const fx: Vfx[] = [];
  const theme = String(p.theme ?? "default");

  const isGrass = theme === "forest" || theme === "stonehenge" || theme === "volcanoSpa";
  const groundMat = isGrass
    ? new THREE.MeshStandardMaterial({ color: theme === "volcanoSpa" ? "#5c7a48" : "#4e743c", roughness: 0.92 })
    : theme === "butterCobbles"
      ? new THREE.MeshStandardMaterial({ color: "#f0c848", roughness: 0.16, metalness: 0.15 })
      : rubbleMaterial({
          seed: 95, size: 512,
          courses: { rows: 10, width: [1.2, 2.3], rowVar: 0.2, joint: 0.14, round: 0.28, wobble: 0.08 },
          light: theme === "colorThief" ? "#a6aab0" : "#bda890",
          dark: theme === "colorThief" ? "#7a7e84" : "#887662",
          mortar: "#3e362e",
          repeat: [18, 18], strength: 2.2, variation: 0.85,
        }).material;

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const wallLight = new THREE.MeshStandardMaterial({ color: theme === "colorThief" ? "#b4b8be" : "#dfd0b6", roughness: 0.86 });
  const roofTerra = new THREE.MeshStandardMaterial({ color: theme === "colorThief" ? "#84888e" : "#a84430", roughness: 0.82 });
  const roofVivid = new THREE.MeshStandardMaterial({ color: "#e63424", roughness: 0.72 });
  const darkWood = new THREE.MeshStandardMaterial({ color: "#4e341e", roughness: 0.9 });

  if (theme === "forest") {
    // Sherwood mossy forest road lined with towering cypress trees!
    addBox(scene, 9.5, 0.1, 60, new THREE.MeshStandardMaterial({ color: "#7c6444", roughness: 0.95 }), 0, 0.05, -8);
    for (const [tx, tz, h] of [[-9, -6, 15], [9, -6, 14], [-11, -16, 17], [11, -16, 16], [-13, 3, 13], [13, 3, 14], [0, -24, 18]] as const) {
      const c = buildCypressMesh(h, "#224a24");
      c.position.set(tx, 0, tz);
      scene.add(c);
    }
    return fx;
  }

  if (theme === "stonehenge") {
    // ICONIC RING OF TOWERING ANCIENT STONEHENGE TRILITHONS + GIANT DOMINOES!
    const monolith = new THREE.MeshStandardMaterial({ color: "#84888c", roughness: 0.92 });
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const rx = Math.sin(ang) * 14;
      const rz = -12 + Math.cos(ang) * 10;
      addBox(scene, 2.4, 11.5, 1.8, monolith, rx, 5.75, rz, 0, -ang, 0);
      if (i % 2 === 0) {
        addBox(scene, 6.2, 1.8, 2.2, monolith, rx, 12.0, rz, 0, -ang, 0);
      }
    }
    for (let d = 0; d < 5; d++) {
      const dom = buildDominoMesh(2.0);
      dom.position.set(-5.5 + d * 2.6, 0, -5.0);
      dom.rotation.z = d === 0 ? -0.22 : 0;
      scene.add(dom);
    }
    return fx;
  }

  if (theme === "volcanoSpa") {
    // Smoking volcano cone + steaming turquoise mineral hot springs + striped beach umbrellas!
    const vol = new THREE.Mesh(new THREE.ConeGeometry(28, 34, 10), new THREE.MeshStandardMaterial({ color: "#4e423c", roughness: 0.94 }));
    vol.position.set(0, 16, -42);
    const lava = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.0, 1.2, 10), new THREE.MeshStandardMaterial({ color: "#ff5a14", emissive: new THREE.Color("#ff3a08"), emissiveIntensity: 1.5 }));
    lava.position.set(0, 32.5, -42);
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 6.8, 0.2, 18), new THREE.MeshStandardMaterial({ color: "#32e2e8", emissive: new THREE.Color("#1498a8"), emissiveIntensity: 0.4, roughness: 0.2 }));
    pool.position.set(0, 0.12, -7.5);
    scene.add(vol, lava, pool);
    for (const [ux, uz, col] of [[-7.2, -5, "#ff3858"], [7.2, -5, "#ffd024"]] as const) {
      const u = buildUmbrellaMesh(2.2, col);
      u.position.set(ux, 0, uz);
      scene.add(u);
    }
    const st = vfx.get("steam")({ pos: [0, 0.4, -7.5], rate: 10 }, seed + 5);
    scene.add(st.object);
    fx.push(st);
    return fx;
  }

  // Standard storybook town perimeter cottages (left & right rows framing the hero centerpiece!)
  for (const [hx, hz, w, h, vivid] of [
    [-16, -12, 9, 10, true],
    [16, -12, 9, 11, false],
    [-18, 0, 8, 9, true],
    [18, 0, 8, 9, false],
  ] as const) {
    addBox(scene, w, h, 9, wallLight, hx, h / 2, hz);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 4.6, 4), (theme === "colorThief" && vivid) ? roofVivid : roofTerra);
    rf.rotation.y = Math.PI / 4; rf.position.set(hx, h + 2.3, hz);
    scene.add(rf);
  }

  // STORY-SPECIFIC HERO CENTERPIECE RIGHT AT (0, y, -13)!
  if (theme === "clockFreeze" || theme === "lyingHat") {
    // GIANT ORNATE BRASS CLOCKTOWER!
    addBox(scene, 7.2, 22, 7.2, wallLight, 0, 11, -15);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(5.6, 6.5, 4), roofTerra);
    rf.rotation.y = Math.PI / 4; rf.position.set(0, 25.2, -15);
    const dialTex = makeTexSimple(192, 192, (ctx) => {
      ctx.fillStyle = "#fff8e4"; ctx.fillRect(0, 0, 192, 192);
      ctx.strokeStyle = "#24201c"; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(96, 96, 82, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(96, 96); ctx.lineTo(96, 26); ctx.moveTo(96, 96); ctx.lineTo(96, 44); ctx.stroke();
    });
    const face = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.3, 18), [darkWood, new THREE.MeshStandardMaterial({ map: dialTex, emissive: new THREE.Color("#ffe8a4"), emissiveIntensity: 0.3 }), darkWood]);
    face.rotation.x = Math.PI / 2; face.position.set(0, 16.5, -11.3);
    scene.add(rf, face);
    if (theme === "clockFreeze") {
      const qMat = new THREE.MeshStandardMaterial({ color: "#42e4ff", emissive: new THREE.Color("#18c0f0"), emissiveIntensity: 0.9 });
      for (const qx of [-5.2, 5.2]) {
        const q = new THREE.Mesh(new THREE.ConeGeometry(1.1, 4.6, 6), qMat);
        q.position.set(qx, 2.3, -10.5); scene.add(q);
      }
    }
  } else if (theme === "moonCurfew") {
    // GIANT LOW-HANGING LUMINOUS SILVER MOON right over the town rooftops!
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(9.5, 22, 16),
      new THREE.MeshStandardMaterial({ color: "#eef4ff", emissive: new THREE.Color("#c8dcff"), emissiveIntensity: 1.15, roughness: 0.7 }),
    );
    moon.position.set(0, 16.5, -24);
    scene.add(moon);
    addBox(scene, 18, 8.5, 5, wallLight, 0, 4.25, -17);
  } else if (theme === "sleepyVolcano") {
    // Towering smoking volcano right behind cozy town square + reading lectern!
    const vol = new THREE.Mesh(new THREE.ConeGeometry(26, 32, 10), new THREE.MeshStandardMaterial({ color: "#4c3c36", roughness: 0.94 }));
    vol.position.set(0, 15, -38);
    const crater = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 5.5, 1.2, 10), new THREE.MeshStandardMaterial({ color: "#ff5c14", emissive: new THREE.Color("#ff3a08"), emissiveIntensity: 1.6 }));
    crater.position.set(0, 30.8, -38);
    scene.add(vol, crater);
    addBox(scene, 1.8, 3.0, 1.4, darkWood, -4.2, 1.5, -4.5);
  } else if (theme === "gravityBell") {
    // Towering central bronze bell + floating wooden crates hovering mid-air!
    const bell = buildCourtyardBellMesh(1.5); bell.position.set(0, 0, -10.5); scene.add(bell);
    const floaters: THREE.Group[] = [];
    for (const [fxp, fyp, fzp] of [[-7.2, 4.8, -6.5], [7.0, 5.8, -6.0], [-4.5, 7.6, -9.0], [5.2, 7.2, -8.5]] as const) {
      const cr = buildCrateMesh(1.9, 1.6, 1.9); cr.position.set(fxp, fyp, fzp);
      scene.add(cr); floaters.push(cr);
    }
    fx.push({ object: new THREE.Group(), update: (f: number) => floaters.forEach((c, i) => { c.position.y += Math.sin(f * 0.09 + i) * 0.025; c.rotation.y += 0.01; }) });
  } else if (theme === "quietOven") {
    // Giant brick bakery ovens + plush red wool rugs + huge puffy sky-wheat bread loaves!
    const brick = new THREE.MeshStandardMaterial({ color: "#9c4630", roughness: 0.88 });
    addBox(scene, 12, 8.5, 6, brick, 0, 4.25, -13.5);
    addBox(scene, 10, 0.12, 14, new THREE.MeshStandardMaterial({ color: "#9c1e24", roughness: 0.96 }), 0, 0.06, -2);
    const fl = vfx.get("flame")({ pos: [0, 2.2, -10.2], size: 2.0, light: 10 }, seed + 12);
    scene.add(fl.object); fx.push(fl);
  } else if (theme === "honestSoup") {
    // Giant steaming glowing golden mood-herb soup cauldron in the plaza!
    const pot = new THREE.Mesh(new THREE.SphereGeometry(2.6, 14, 10), new THREE.MeshStandardMaterial({ color: "#2c2e36", roughness: 0.45, metalness: 0.65 }));
    pot.position.set(0, 2.0, -7.5);
    const soup = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.2, 14), new THREE.MeshStandardMaterial({ color: "#ffb824", emissive: new THREE.Color("#f08a10"), emissiveIntensity: 0.9 }));
    soup.position.set(0, 3.8, -7.5);
    scene.add(pot, soup);
    const st = vfx.get("steam")({ pos: [0, 4.0, -7.5], rate: 10 }, seed + 6);
    scene.add(st.object); fx.push(st);
  } else if (theme === "glowingSteps") {
    // BLAZING NEON BLUE & GOLDEN GLOWING FOOTSTEP RUNWAY across dark foggy cobblestones!
    const neonGold = new THREE.MeshStandardMaterial({ color: "#ffe244", emissive: new THREE.Color("#ffaa10"), emissiveIntensity: 1.6 });
    const neonCyan = new THREE.MeshStandardMaterial({ color: "#34f0ff", emissive: new THREE.Color("#00c8ff"), emissiveIntensity: 1.4 });
    for (let i = 0; i < 18; i++) {
      const z = 7.0 - i * 1.3;
      const x = Math.sin(i * 0.6) * 2.2 + (i % 2 === 0 ? -0.45 : 0.45);
      addBox(scene, 0.55, 0.08, 0.95, i % 3 === 0 ? neonCyan : neonGold, x, 0.05, z);
    }
    const lan = buildBrassLanternMesh(1.3, 2.0, true); lan.position.set(0, 5.2, -10); scene.add(lan);
  } else if (theme === "drumSunrise") {
    // CLIFF-BOWL AMPHITHEATER + 24 BRONZE SUNRISE DRUMS + GRAND BELL + BLAZING RISING SUN!
    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(10.5, 20, 16),
      new THREE.MeshStandardMaterial({ color: "#ffd844", emissive: new THREE.Color("#ff8810"), emissiveIntensity: 1.8 }),
    );
    sun.position.set(0, 13.5, -32);
    scene.add(sun);
    const bell = buildCourtyardBellMesh(1.6); bell.position.set(0, 0, -11.5); scene.add(bell);
    const drumMat = new THREE.MeshStandardMaterial({ color: "#b67c2c", roughness: 0.4, metalness: 0.65 });
    for (let i = -5; i <= 5; i++) {
      if (Math.abs(i) < 2) continue;
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.85, 1.5, 12), drumMat);
      d.position.set(i * 2.2, 0.75, -7.5 - Math.abs(i) * 0.4);
      scene.add(d);
    }
  } else if (theme === "spiceWeather") {
    const cols = ["#e03818", "#f4b224", "#98361c", "#42a844"];
    for (let i = 0; i < 6; i++) {
      const j = buildSpiceJarMesh(2.4, cols[i % cols.length]);
      j.position.set(-7.5 + i * 3.0, 0, -8.5);
      scene.add(j);
    }
  } else if (theme === "magnetCoins" || theme === "echoCoins") {
    for (const gx of [-6.5, 0, 6.5]) {
      const g = buildGoldCoinsMesh(2.8); g.position.set(gx, 0, -8.5); scene.add(g);
    }
  } else if (theme === "wanderingLamps") {
    for (let i = -3; i <= 3; i++) {
      const lan = buildBrassLanternMesh(1.3, 2.0, i % 2 === 0);
      lan.position.set(i * 3.2, 2.4 + Math.abs(i) * 0.25, -7.5 + (i % 2) * 1.5);
      scene.add(lan);
    }
  } else if (theme === "tinyThunder" || theme === "sneezeWeather") {
    const cloudMat = new THREE.MeshStandardMaterial({ color: "#4e586e", roughness: 0.9 });
    const boltMat = new THREE.MeshStandardMaterial({ color: "#72f4ff", emissive: new THREE.Color("#24e0ff"), emissiveIntensity: 1.8 });
    for (const cx of [-6, 0, 6]) {
      const c = new THREE.Mesh(new THREE.SphereGeometry(4.6, 10, 8), cloudMat);
      c.scale.set(1.5, 0.55, 1.1); c.position.set(cx, 15.5, -12); scene.add(c);
    }
    addBox(scene, 0.55, 8.5, 0.55, boltMat, 0, 10.5, -11.5, 0, 0, 0.22);
  } else if (theme === "singingBricks") {
    addBox(scene, 18, 10, 2.5, new THREE.MeshStandardMaterial({ color: "#a45c3c", roughness: 0.88 }), 0, 5, -13);
    const glowBrick = new THREE.MeshStandardMaterial({ color: "#ffd84c", emissive: new THREE.Color("#ffaa14"), emissiveIntensity: 1.4 });
    for (const [bx, by] of [[-4, 4], [0, 6.5], [4.5, 3.8], [-2, 7.8]] as const) {
      addBox(scene, 1.8, 0.9, 2.7, glowBrick, bx, by, -13);
    }
  } else if (theme === "backwardsShoes") {
    const rune = new THREE.MeshStandardMaterial({ color: "#c25eff", emissive: new THREE.Color("#9e24ff"), emissiveIntensity: 1.3 });
    for (let z = -10; z <= 4; z += 2.6) {
      addBox(scene, 5.2, 0.08, 0.55, rune, 0, 0.05, z);
    }
  } else if (theme === "shadowTax") {
    // Heavy dark iron shadow slabs + twin suns!
    const ironSh = new THREE.MeshStandardMaterial({ color: "#14161c", roughness: 0.35, metalness: 0.7 });
    for (const sx of [-6, 0, 6]) {
      addBox(scene, 2.6, 0.25, 10.5, ironSh, sx, 0.14, -6.5);
    }
  } else {
    const bell = buildCourtyardBellMesh(1.3); bell.position.set(0, 0, -11.5); scene.add(bell);
  }
  return fx;
};

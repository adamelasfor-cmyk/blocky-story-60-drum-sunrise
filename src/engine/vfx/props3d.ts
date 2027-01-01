// Sculpted 3D props & cached procedural canvases for story-grade detail on software WebGL.
// Important: Engine.release() disposes geometries and textures per shot, so we cache source
// HTMLCanvasElements (never live GPU Texture/Geometry objects) and wrap fresh instances per build.
import * as THREE from "three";
import { rng } from "../core/rng";
import { buildExtraSceneProp } from "./storyProps3d";

const canvasCache = new Map<string, HTMLCanvasElement>();
const getCanvas = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
  let c = canvasCache.get(key);
  if (!c) {
    c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d")!, w, h);
    canvasCache.set(key, c);
  }
  return c;
};
const texFrom = (c: HTMLCanvasElement, repeat?: [number, number], srgb = true) => {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 1;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
};

/** Baked corn & fiery chili-dusted tortilla chip texture (front & back). */
const chipCanvas = (variant = 0) =>
  getCanvas(`chip_${variant}`, 256, 256, (g, S) => {
    const r = rng(401 + variant * 17);
    const grd = g.createRadialGradient(S * 0.5, S * 0.5, S * 0.1, S * 0.5, S * 0.5, S * 0.62);
    if (variant % 2 === 0) {
      grd.addColorStop(0, "#ff5b1a");
      grd.addColorStop(0.55, "#e02b14");
      grd.addColorStop(0.92, "#a8180e");
      grd.addColorStop(1, "#6b1108");
    } else {
      grd.addColorStop(0, "#ff8c24");
      grd.addColorStop(0.55, "#f04416");
      grd.addColorStop(0.92, "#c0240e");
      grd.addColorStop(1, "#7a1408");
    }
    g.fillStyle = grd;
    g.fillRect(0, 0, S, S);
    // Golden corn under-grain peeking through seasoning
    for (let i = 0; i < 420; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(255, 198, 72, 0.28)" : "rgba(255, 118, 28, 0.32)";
      g.beginPath();
      g.arc(r() * S, r() * S, 1.5 + r() * 4.5, 0, Math.PI * 2);
      g.fill();
    }
    // Blister bubbles & toasted spots
    for (let i = 0; i < 28; i++) {
      const bx = r() * S, by = r() * S, br = 4 + r() * 10;
      g.fillStyle = "rgba(82, 16, 6, 0.38)";
      g.beginPath();
      g.ellipse(bx, by, br, br * (0.65 + r() * 0.4), r() * Math.PI, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "rgba(255, 152, 60, 0.25)";
      g.beginPath();
      g.ellipse(bx - br * 0.2, by - br * 0.2, br * 0.45, br * 0.3, 0, 0, Math.PI * 2);
      g.fill();
    }
    // Fiery cayenne / chili powder speckles
    for (let i = 0; i < 520; i++) {
      g.fillStyle = r() < 0.65 ? "rgba(130, 8, 4, 0.6)" : "rgba(255, 224, 96, 0.45)";
      g.fillRect(r() * S, r() * S, 2 + r() * 2.5, 2 + r() * 2.5);
    }
  });

/** Crisp printed metallic foil "VOLCANO CHILI CHIPS" bag label. */
const chipBagCanvas = () =>
  getCanvas("chip_bag_label", 512, 640, (g, W, H) => {
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#7a0c0c");
    bg.addColorStop(0.28, "#d41e18");
    bg.addColorStop(0.62, "#b51212");
    bg.addColorStop(1, "#5c0808");
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    // Diagonal glossy foil sheen bands
    g.save();
    g.globalAlpha = 0.2;
    g.fillStyle = "#ff9a58";
    g.beginPath();
    g.moveTo(0, 90); g.lineTo(W, 0); g.lineTo(W, 130); g.lineTo(0, 240); g.closePath(); g.fill();
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.moveTo(0, 280); g.lineTo(W, 150); g.lineTo(W, 195); g.lineTo(0, 325); g.closePath(); g.fill();
    g.restore();
    // Yellow sunburst rays
    g.save();
    g.translate(W / 2, H * 0.47);
    for (let i = 0; i < 16; i++) {
      g.fillStyle = i % 2 === 0 ? "rgba(255, 200, 42, 0.34)" : "rgba(255, 110, 20, 0.14)";
      g.beginPath();
      g.moveTo(0, 0);
      const a0 = (i / 16) * Math.PI * 2, a1 = ((i + 0.55) / 16) * Math.PI * 2;
      g.arc(0, 0, 250, a0, a1);
      g.closePath();
      g.fill();
    }
    g.restore();
    // Top & bottom metallic gold seal crimps
    g.fillStyle = "#f2b82a";
    g.fillRect(0, 0, W, 42);
    g.fillRect(0, H - 42, W, 42);
    g.fillStyle = "#8a2210";
    for (let x = 0; x < W; x += 14) {
      g.fillRect(x, 0, 4, 42);
      g.fillRect(x, H - 42, 4, 42);
    }
    // Stylized flames rising behind emblem
    const flame = (cx: number, by: number, w: number, h: number, col: string) => {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(cx - w, by);
      g.quadraticCurveTo(cx - w * 1.1, by - h * 0.55, cx, by - h);
      g.quadraticCurveTo(cx + w * 1.1, by - h * 0.55, cx + w, by);
      g.closePath();
      g.fill();
    };
    flame(W * 0.5, H * 0.48, 175, 210, "#ff7a18");
    flame(W * 0.5, H * 0.48, 132, 165, "#ffd028");
    flame(W * 0.33, H * 0.48, 65, 130, "#ff5010");
    flame(W * 0.67, H * 0.48, 65, 130, "#ff5010");
    // Banner ribbon
    g.fillStyle = "#1c0808";
    g.beginPath();
    g.roundRect(38, 118, W - 76, 136, 22);
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = "#ffcc28";
    g.stroke();
    // Bold comic title text
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "900 72px sans-serif";
    g.fillStyle = "#ffe85a";
    g.fillText("FIERY", W / 2, 162);
    g.font = "900 58px sans-serif";
    g.fillStyle = "#ff5a22";
    g.fillText("CHIPS!", W / 2, 222);
    // Illustrated golden-red curved chips on the lower half
    const drawChip = (cx: number, cy: number, rad: number, ang: number) => {
      g.save();
      g.translate(cx, cy);
      g.rotate(ang);
      g.beginPath();
      g.moveTo(0, -rad);
      g.quadraticCurveTo(rad * 1.05, rad * 0.15, rad * 0.85, rad * 0.72);
      g.quadraticCurveTo(0, rad * 0.96, -rad * 0.85, rad * 0.72);
      g.quadraticCurveTo(-rad * 1.05, rad * 0.15, 0, -rad);
      g.closePath();
      const cg = g.createLinearGradient(0, -rad, 0, rad);
      cg.addColorStop(0, "#ffaa22");
      cg.addColorStop(0.55, "#ff4a14");
      cg.addColorStop(1, "#a81408");
      g.fillStyle = cg;
      g.fill();
      g.lineWidth = 6;
      g.strokeStyle = "#6e0c06";
      g.stroke();
      g.restore();
    };
    drawChip(W * 0.34, H * 0.67, 78, -0.35);
    drawChip(W * 0.65, H * 0.65, 84, 0.42);
    drawChip(W * 0.5, H * 0.74, 88, 0.06);
    // "EXTRA HOT" spice badge
    g.fillStyle = "#ffcc20";
    g.beginPath();
    g.roundRect(108, H - 134, W - 216, 60, 30);
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = "#5c0808";
    g.stroke();
    g.font = "900 32px sans-serif";
    g.fillStyle = "#7a0c0c";
    g.fillText("EXTRA HOT", W / 2, H - 103);
  });

/** Painted Roman red-figure terracotta bowl texture. */
const terracottaBowlCanvas = () =>
  getCanvas("roman_bowl", 512, 256, (g, W, H) => {
    const grd = g.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, "#8f442a");
    grd.addColorStop(0.2, "#c2633e");
    grd.addColorStop(0.75, "#9c492c");
    grd.addColorStop(1, "#5c2818");
    g.fillStyle = grd;
    g.fillRect(0, 0, W, H);
    // Decorative black & ochre Roman key border band
    g.fillStyle = "#26120c";
    g.fillRect(0, H * 0.24, W, H * 0.16);
    g.fillStyle = "#e6a45c";
    g.fillRect(0, H * 0.24, W, 6);
    g.fillRect(0, H * 0.4 - 6, W, 6);
    g.strokeStyle = "#e6a45c";
    g.lineWidth = 5;
    for (let x = 0; x < W; x += 32) {
      g.beginPath();
      g.moveTo(x + 4, H * 0.36);
      g.lineTo(x + 4, H * 0.28);
      g.lineTo(x + 24, H * 0.28);
      g.lineTo(x + 24, H * 0.34);
      g.lineTo(x + 12, H * 0.34);
      g.stroke();
    }
    const r = rng(88);
    for (let i = 0; i < 600; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(60, 22, 10, 0.18)" : "rgba(255, 200, 150, 0.1)";
      g.fillRect(r() * W, r() * H, 4 + r() * 8, 2 + r() * 3);
    }
  });

/** Burlap woven sack texture with dusty white flour patches. */
const burlapCanvas = () =>
  getCanvas("burlap_flour", 256, 256, (g, S) => {
    g.fillStyle = "#c8b08a";
    g.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 6) {
      g.fillStyle = y % 12 === 0 ? "rgba(96, 72, 46, 0.22)" : "rgba(240, 226, 198, 0.18)";
      g.fillRect(0, y, S, 3);
    }
    for (let x = 0; x < S; x += 6) {
      g.fillStyle = x % 12 === 0 ? "rgba(96, 72, 46, 0.20)" : "rgba(240, 226, 198, 0.15)";
      g.fillRect(x, 0, 3, S);
    }
    // Dusty flour smudge around top & middle
    const r = rng(731);
    for (let i = 0; i < 18; i++) {
      const gr = g.createRadialGradient(r() * S, r() * S * 0.8, 4, r() * S, r() * S * 0.8, 36 + r() * 44);
      gr.addColorStop(0, "rgba(248, 244, 235, 0.58)");
      gr.addColorStop(1, "rgba(248, 244, 235, 0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, S, S);
    }
  });

/** Artisan golden bread crust texture with flour dusting. */
const breadCanvas = () =>
  getCanvas("bread_loaf", 256, 256, (g, S) => {
    const gr = g.createRadialGradient(S / 2, S * 0.35, 16, S / 2, S / 2, S * 0.65);
    gr.addColorStop(0, "#e8a84e");
    gr.addColorStop(0.65, "#b86826");
    gr.addColorStop(1, "#703414");
    g.fillStyle = gr;
    g.fillRect(0, 0, S, S);
    // Scored bread slashes
    g.strokeStyle = "#f2dfb8";
    g.lineWidth = 10;
    g.lineCap = "round";
    for (const [x0, y0, x1, y1] of [[70, 80, 186, 176], [186, 80, 70, 176]]) {
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    }
    const r = rng(912);
    for (let i = 0; i < 240; i++) {
      g.fillStyle = r() < 0.6 ? "rgba(255, 246, 224, 0.25)" : "rgba(92, 34, 8, 0.22)";
      g.beginPath(); g.arc(r() * S, r() * S, 2 + r() * 5, 0, Math.PI * 2); g.fill();
    }
  });

/** Soft radial glow sprite canvas (cheap zero-cost fake bloom!). */
export const glowCanvas = (inner = "#fff6cc", mid = "#ff9628") =>
  getCanvas(`glow_${inner}_${mid}`, 128, 128, (g, S) => {
    const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    gr.addColorStop(0, inner);
    gr.addColorStop(0.28, mid);
    gr.addColorStop(0.65, "rgba(255, 90, 20, 0.16)");
    gr.addColorStop(1, "rgba(255, 60, 0, 0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, S, S);
  });

/** Builds a curved saddle-shaped tortilla chip BufferGeometry (with subtle scalloped rounded triangle edge). */
export const buildChipGeometry = (scale = 1): THREE.BufferGeometry => {
  const seg = 6;
  const geo = new THREE.PlaneGeometry(1.0 * scale, 1.0 * scale, seg, seg);
  const pos = geo.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i);
    // Taper top corners inward into a slightly rounded tortilla-chip triangle!
    const vNorm = y / (0.5 * scale); // -1 bottom .. +1 top
    const taper = THREE.MathUtils.lerp(1.08, 0.32, (vNorm + 1) * 0.5);
    x *= taper;
    // Slight scallop wave on perimeter
    const r = Math.hypot(x, y) / (0.5 * scale);
    const wave = 0.035 * scale * Math.sin(Math.atan2(y, x) * 5);
    // Hyperbolic paraboloid saddle curl (iconic curved chip silhouette!)
    const uN = x / (0.5 * scale);
    const z = (0.24 * (uN * uN - 0.8 * vNorm * vNorm) + 0.05 * Math.sin(uN * 4) * Math.cos(vNorm * 3)) * scale + wave * r * 0.5;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
};

/** Builds a puffed pillow foil chip bag with crimped serrated top & bottom seals. */
export const buildChipBagMesh = (scale = 1): THREE.Group => {
  const grp = new THREE.Group();
  const geo = new THREE.BoxGeometry(0.84 * scale, 1.18 * scale, 0.36 * scale, 6, 10, 4);
  const pos = geo.getAttribute("position");
  const hw = 0.42 * scale, hh = 0.59 * scale;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const yn = y / hh; // -1..1
    const xn = x / hw; // -1..1
    // Pinch top and bottom edges flat into crimped foil fins!
    const seal = Math.abs(yn) > 0.78 ? 0.14 : Math.cos(yn * Math.PI * 0.55);
    // Puff center outward like a pillow filled with chips & air
    const puff = Math.max(0, 1 - xn * xn * 0.55) * Math.max(0.12, seal);
    const crinkle = 0.022 * scale * Math.sin(yn * 18 + xn * 7) * Math.cos(xn * 11);
    z *= 0.22 + 0.96 * puff;
    z += Math.sign(z) * crinkle;
    // Slight waist pinch right below the crimp
    x *= Math.abs(yn) > 0.82 ? 1.04 : 0.96 + 0.05 * (1 - Math.abs(yn));
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  const labelTex = texFrom(chipBagCanvas());
  const foilMat = new THREE.MeshStandardMaterial({ color: "#b61816", roughness: 0.36, metalness: 0.42 });
  const frontMat = new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.34, metalness: 0.3 });
  const body = new THREE.Mesh(geo, [foilMat, foilMat, foilMat, foilMat, frontMat, frontMat]);
  body.castShadow = body.receiveShadow = true;
  grp.add(body);
  return grp;
};

/** Builds a turned Roman terracotta bowl with foot ring, curved flare wall, and rolled rim. */
export const buildBowlMesh = (r = 1.05, h = 0.54): THREE.Mesh => {
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(r * 0.52, 0),
    new THREE.Vector2(r * 0.58, h * 0.14),
    new THREE.Vector2(r * 0.86, h * 0.48),
    new THREE.Vector2(r * 1.04, h * 0.88),
    new THREE.Vector2(r * 1.08, h * 0.96),
    new THREE.Vector2(r * 1.02, h * 1.0),
    new THREE.Vector2(r * 0.91, h * 0.93),
    new THREE.Vector2(r * 0.72, h * 0.36),
    new THREE.Vector2(0, h * 0.2),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  const mat = new THREE.MeshStandardMaterial({ map: texFrom(terracottaBowlCanvas()), roughness: 0.76, metalness: 0.04 });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
};

/** Builds a pillowy sculpted dough mound with kneaded dimples and flour dust. */
export const buildDoughMesh = (r = 0.9, h = 0.34): THREE.Mesh => {
  const geo = new THREE.SphereGeometry(1, 20, 14);
  const pos = geo.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const lump = 1 + 0.08 * Math.sin(x * 4.5 + z * 2.2) * Math.cos(z * 3.8);
    pos.setXYZ(i, x * r * lump, (y < 0 ? y * 0.35 : y * 0.9) * h * lump, z * r * lump);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: "#f6ecd8", roughness: 0.95, metalness: 0 });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
};

/** Builds a cinched burlap flour sack with twine collar and ruffled top. */
export const buildFlourSackMesh = (r = 0.85, h = 1.9): THREE.Group => {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(r * 0.78, 0),
    new THREE.Vector2(r * 1.04, h * 0.25),
    new THREE.Vector2(r * 1.0, h * 0.56),
    new THREE.Vector2(r * 0.68, h * 0.76),
    new THREE.Vector2(r * 0.36, h * 0.84), // cinched neck
    new THREE.Vector2(r * 0.56, h * 0.96),
    new THREE.Vector2(r * 0.42, h * 1.0),
    new THREE.Vector2(0, h * 0.92),
  ];
  const geo = new THREE.LatheGeometry(pts, 20);
  const mat = new THREE.MeshStandardMaterial({ map: texFrom(burlapCanvas()), roughness: 0.96 });
  const body = new THREE.Mesh(geo, mat);
  body.castShadow = body.receiveShadow = true;
  const rope = new THREE.Mesh(
    new THREE.TorusGeometry(r * 0.39, r * 0.065, 8, 16),
    new THREE.MeshStandardMaterial({ color: "#6e4e2e", roughness: 0.9 }),
  );
  rope.rotation.x = Math.PI / 2;
  rope.position.y = h * 0.835;
  g.add(body, rope);
  return g;
};

/** Builds a Roman terracotta amphora with tapered base and dual curved handles. */
export const buildAmphoraMesh = (r = 0.45, h = 2.0): THREE.Group => {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(r * 0.36, 0),
    new THREE.Vector2(r * 0.52, h * 0.14),
    new THREE.Vector2(r * 1.0, h * 0.46),
    new THREE.Vector2(r * 0.88, h * 0.68),
    new THREE.Vector2(r * 0.36, h * 0.78),
    new THREE.Vector2(r * 0.34, h * 0.92),
    new THREE.Vector2(r * 0.52, h * 0.99),
    new THREE.Vector2(r * 0.4, h * 1.0),
    new THREE.Vector2(r * 0.22, h * 0.88),
  ];
  const mat = new THREE.MeshStandardMaterial({ map: texFrom(terracottaBowlCanvas()), roughness: 0.78 });
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), mat);
  body.castShadow = body.receiveShadow = true;
  g.add(body);
  for (const sx of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * r * 0.36, h * 0.9, 0),
      new THREE.Vector3(sx * r * 0.92, h * 0.86, 0),
      new THREE.Vector3(sx * r * 0.96, h * 0.64, 0),
      new THREE.Vector3(sx * r * 0.76, h * 0.58, 0),
    ]);
    const hMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, r * 0.085, 6, false), mat);
    hMesh.castShadow = true;
    g.add(hMesh);
  }
  return g;
};

/** Builds a Mediterranean cypress tree — iconic Pompeii vertical silhouette. */
export const buildCypressMesh = (h = 11, col = "#2a4a2a"): THREE.Group => {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(h * 0.025, h * 0.04, h * 0.28, 7),
    new THREE.MeshStandardMaterial({ color: "#4a3220", roughness: 0.95 }),
  );
  trunk.position.y = h * 0.14;
  g.add(trunk);
  const fMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.92 });
  const fDark = new THREE.MeshStandardMaterial({ color: new THREE.Color(col).multiplyScalar(0.76), roughness: 0.95 });
  const layers: [number, number, number][] = [
    [0.24, 0.11, 0.2], [0.38, 0.125, 0.22], [0.54, 0.11, 0.21], [0.7, 0.09, 0.19], [0.84, 0.062, 0.16], [0.95, 0.032, 0.12],
  ];
  layers.forEach(([yf, rf, hf], i) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(h * rf, 1), i % 2 === 0 ? fMat : fDark);
    m.scale.set(1, (hf / rf) * 0.85, 1);
    m.position.set(0, h * yf, 0);
    m.rotation.y = i * 1.1;
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  });
  return g;
};

/** Builds a scored crusty Roman bread loaf. */
export const buildLoafMesh = (w = 1.2, h = 0.55, d = 0.9): THREE.Mesh => {
  const geo = new THREE.SphereGeometry(0.5, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62);
  geo.scale(w, h * 1.45, d);
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ map: texFrom(breadCanvas()), roughness: 0.86 });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
};

/** Builds a bronze hanging oil lantern with warm glowing core + zero-cost fake bloom sprite. */
export const buildLanternMesh = (scale = 1, glowIntensity = 1.3): THREE.Group => {
  const g = new THREE.Group();
  const iron = new THREE.MeshStandardMaterial({ color: "#2c221c", roughness: 0.45, metalness: 0.7 });
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * scale, 0.04 * scale, 2.2 * scale, 6), iron);
  chain.position.y = 1.4 * scale;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.62 * scale, 0.42 * scale, 6), iron);
  cap.position.y = 0.38 * scale;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * scale, 0.28 * scale, 0.2 * scale, 6), iron);
  base.position.y = -0.38 * scale;
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32 * scale, 0.28 * scale, 0.62 * scale, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffdf94").multiplyScalar(glowIntensity) }),
  );
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texFrom(glowCanvas("#fff8d4", "#ff9e32")),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
      fog: false,
    }),
  );
  halo.scale.setScalar(3.4 * scale);
  g.add(chain, cap, glass, base, halo);
  return g;
};

/** Builds a dented handheld brass lantern with bail handle, bars, warm amber glass, and soft glow halo (pivot at handle grip y=0!). */
export const buildBrassLanternMesh = (scale = 1, glowIntensity = 1.45, withLight = true): THREE.Group => {
  const g = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({ color: "#b68c3a", roughness: 0.42, metalness: 0.65 });
  const darkBrass = new THREE.MeshStandardMaterial({ color: "#684a1c", roughness: 0.52, metalness: 0.6 });
  // Pivot is at y=0 (the top wire handle inside the character's hand grip!)
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.28 * scale, 0.032 * scale, 6, 14, Math.PI), darkBrass);
  bail.position.y = -0.22 * scale;
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * scale, 0.14 * scale, 0.12 * scale, 8), darkBrass);
  ring.position.y = -0.28 * scale;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.46 * scale, 0.32 * scale, 6), brass);
  cap.position.y = -0.46 * scale;
  cap.rotation.z = 0.09; // charming subtle dent tilt!
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27 * scale, 0.24 * scale, 0.58 * scale, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe6a0").multiplyScalar(glowIntensity) }),
  );
  glass.position.y = -0.88 * scale;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.4 * scale, 0.44 * scale, 0.18 * scale, 6), darkBrass);
  base.position.y = -1.24 * scale;
  base.rotation.x = -0.06; // subtle dent!
  g.add(bail, ring, cap, glass, base);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.028 * scale, 0.028 * scale, 0.62 * scale, 6), darkBrass);
    bar.position.set(Math.cos(a) * 0.31 * scale, -0.88 * scale, Math.sin(a) * 0.31 * scale);
    g.add(bar);
  }
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texFrom(glowCanvas("#fff8d4", "#ffaa36")),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
      fog: false,
    }),
  );
  halo.scale.setScalar(3.6 * scale);
  halo.position.y = -0.88 * scale;
  g.add(halo);
  if (withLight) {
    const pt = new THREE.PointLight("#ffbe5c", 6.5, 16, 2);
    pt.position.y = -0.88 * scale;
    g.add(pt);
  }
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; } });
  return g;
};

/** Builds a massive bronze Roman courtyard bell on heavy oak crossbeams. */
export const buildCourtyardBellMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const oak = new THREE.MeshStandardMaterial({ color: "#4e321c", roughness: 0.88 });
  const bronze = new THREE.MeshStandardMaterial({ color: "#9c7838", roughness: 0.38, metalness: 0.68 });
  const iron = new THREE.MeshStandardMaterial({ color: "#282220", roughness: 0.55, metalness: 0.65 });
  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.65 * scale, 7.6 * scale, 0.65 * scale), oak);
    post.position.set(sx * 2.4 * scale, 3.8 * scale, 0);
    g.add(post);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(6.0 * scale, 0.72 * scale, 0.78 * scale), oak);
  beam.position.set(0, 7.4 * scale, 0);
  const bellPts = [
    new THREE.Vector2(0, 3.2 * scale),
    new THREE.Vector2(0.45 * scale, 3.1 * scale),
    new THREE.Vector2(0.85 * scale, 2.7 * scale),
    new THREE.Vector2(1.05 * scale, 1.5 * scale),
    new THREE.Vector2(1.38 * scale, 0.55 * scale),
    new THREE.Vector2(1.85 * scale, 0.08 * scale),
    new THREE.Vector2(1.7 * scale, 0),
    new THREE.Vector2(1.22 * scale, 0.45 * scale),
    new THREE.Vector2(0.68 * scale, 2.5 * scale),
    new THREE.Vector2(0, 2.8 * scale),
  ];
  const bell = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 28), bronze);
  bell.position.y = 3.8 * scale;
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.32 * scale, 12, 10), iron);
  clapper.position.y = 3.9 * scale;
  g.add(beam, bell, clapper);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = o.receiveShadow = true; } });
  return g;
};

/** Builds a slatted wooden crate with diagonal cross-braces (Milo stands cleanly on top!). */
export const buildCrateMesh = (w = 2.6, h = 2.0, d = 2.6): THREE.Group => {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#8a5c32", roughness: 0.88 });
  const trim = new THREE.MeshStandardMaterial({ color: "#5e3c1e", roughness: 0.9 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood);
  box.position.y = h / 2;
  g.add(box);
  for (const [y] of [[0.14], [h - 0.14]]) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.22, d + 0.08), trim);
    rim.position.y = y;
    g.add(rim);
  }
  const diag = new THREE.Mesh(new THREE.BoxGeometry(w * 1.15, 0.18, 0.12), trim);
  diag.position.set(0, h / 2, d / 2 + 0.04);
  diag.rotation.z = Math.atan2(h, w);
  g.add(diag);
  g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  return g;
};

/** Builds a vintage copper/iron whistling teapot kettle for Grandpa's kitchen coda! */
export const buildKettleMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const copper = new THREE.MeshStandardMaterial({ color: "#b86234", roughness: 0.35, metalness: 0.65 });
  const dark = new THREE.MeshStandardMaterial({ color: "#281e1a", roughness: 0.6, metalness: 0.4 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.65 * scale, 18, 12), copper);
  body.scale.set(1.05, 0.78, 1.05);
  body.position.y = 0.52 * scale;
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.38 * scale, 0.16 * scale, 14), copper);
  lid.position.y = 0.98 * scale;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.1 * scale, 10, 8), dark);
  knob.position.y = 1.14 * scale;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.5 * scale, 0.06 * scale, 8, 16, Math.PI), dark);
  handle.position.y = 0.92 * scale;
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.18 * scale, 0.68 * scale, 10), copper);
  spout.position.set(0.64 * scale, 0.68 * scale, 0);
  spout.rotation.z = -0.82;
  g.add(body, lid, knob, handle, spout);
  g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  return g;
};

/** Procedural canvas for red delivery pizza box top lid ("HOT PIZZA"). */
const pizzaBoxTopCanvas = (): HTMLCanvasElement => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#c9241c";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "#f8f0dc";
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, 220, 220);
  // Checkered white corner accents
  ctx.fillStyle = "#f8f0dc";
  ctx.beginPath();
  ctx.arc(128, 128, 72, 0, Math.PI * 2);
  ctx.fill();
  // Pizza emblem inside circle
  ctx.fillStyle = "#f4b938";
  ctx.beginPath();
  ctx.arc(128, 128, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#c87828";
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.fillStyle = "#b82018";
  for (const [px, py] of [[108, 108], [148, 112], [128, 146], [104, 142], [150, 144]]) {
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#8a1410";
  ctx.font = "900 26px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("HOT PIZZA", 128, 48);
  return c;
};

/** Procedural canvas for an open full pepperoni pizza with melted cheese, basil, and chili flakes. */
const fullPizzaCanvas = (): HTMLCanvasElement => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#e8d2a8";
  ctx.fillRect(0, 0, 256, 256);
  // Golden crust
  ctx.fillStyle = "#c98234";
  ctx.beginPath();
  ctx.arc(128, 128, 114, 0, Math.PI * 2);
  ctx.fill();
  // Tomato sauce ring
  ctx.fillStyle = "#ba2416";
  ctx.beginPath();
  ctx.arc(128, 128, 98, 0, Math.PI * 2);
  ctx.fill();
  // Melted cheese
  ctx.fillStyle = "#f6c648";
  ctx.beginPath();
  ctx.arc(128, 128, 92, 0, Math.PI * 2);
  ctx.fill();
  // Pepperoni rounds
  const peps = [
    [95, 88], [145, 82], [178, 122], [158, 168], [112, 178], [76, 138], [126, 126], [114, 108], [150, 134],
  ];
  for (const [px, py] of peps) {
    ctx.fillStyle = "#9c1810";
    ctx.beginPath();
    ctx.arc(px, py, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c82c1e";
    ctx.beginPath();
    ctx.arc(px - 2, py - 2, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  // Green basil leaves + spicy chili flakes
  ctx.fillStyle = "#2d7c2e";
  for (const [bx, by] of [[126, 94], [94, 148], [156, 112], [134, 158]]) {
    ctx.beginPath();
    ctx.ellipse(bx, by, 9, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#e01a08";
  for (let i = 0; i < 26; i++) {
    const a = i * 2.399;
    const rad = 18 + (i * 2.7) % 70;
    ctx.fillRect(128 + Math.cos(a) * rad, 128 + Math.sin(a) * rad, 4, 4);
  }
  return c;
};

/** Builds stacked bright-red pepperoni pizza delivery boxes (optionally with top lid propped open showing pizza!). */
export const buildPizzaBoxesMesh = (count = 2, openTop = false, scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const redSide = new THREE.MeshStandardMaterial({ color: "#c9241c", roughness: 0.62 });
  const whiteRim = new THREE.MeshStandardMaterial({ color: "#f6ecd8", roughness: 0.72 });
  const topTex = texFrom(pizzaBoxTopCanvas());
  const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.58 });
  const mats = [redSide, redSide, topMat, whiteRim, redSide, redSide];

  const w = 1.65 * scale;
  const h = 0.24 * scale;
  const d = 1.65 * scale;
  const n = Math.max(1, count);

  for (let i = 0; i < n; i++) {
    const isTop = i === n - 1;
    const y0 = i * (h + 0.025 * scale);
    if (isTop && openTop) {
      // Bottom tray with full delicious pepperoni pizza inside
      const tray = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.65, d), redSide);
      tray.position.y = y0 + h * 0.32;
      g.add(tray);
      const pie = new THREE.Mesh(
        new THREE.CylinderGeometry(w * 0.44, w * 0.45, 0.09 * scale, 22),
        new THREE.MeshStandardMaterial({ map: texFrom(fullPizzaCanvas()), roughness: 0.42 }),
      );
      pie.position.y = y0 + h * 0.68;
      g.add(pie);
      // Hinged red lid propped open toward -Z
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, y0 + h * 0.68, -d * 0.48);
      lidPivot.rotation.x = -1.18;
      const lid = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06 * scale, d), mats);
      lid.position.set(0, 0, d * 0.48);
      lidPivot.add(lid);
      g.add(lidPivot);
    } else {
      const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
      box.position.y = y0 + h * 0.5;
      box.rotation.y = i * 0.09;
      g.add(box);
      // White grease-proof band stripe around box side
      const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02 * scale, h * 0.28, d + 0.02 * scale), whiteRim);
      band.position.y = y0 + h * 0.5;
      band.rotation.y = i * 0.09;
      g.add(band);
    }
  }
  g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  return g;
};

/** Builds a bold, steaming triangular pepperoni pizza slice with golden crust and spicy red pepper flakes. */
export const buildPizzaSliceMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.55 * scale);
  shape.lineTo(-0.46 * scale, -0.48 * scale);
  shape.lineTo(0.46 * scale, -0.48 * scale);
  shape.closePath();

  const cheese = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.09 * scale, bevelEnabled: false }),
    new THREE.MeshStandardMaterial({ color: "#f6c23e", roughness: 0.42 }),
  );
  cheese.rotation.x = Math.PI / 2;
  cheese.position.y = 0.05 * scale;
  g.add(cheese);

  const crust = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11 * scale, 0.11 * scale, 0.96 * scale, 10),
    new THREE.MeshStandardMaterial({ color: "#c4792c", roughness: 0.72 }),
  );
  crust.rotation.z = Math.PI / 2;
  crust.position.set(0, 0.04 * scale, -0.48 * scale);
  g.add(crust);

  const pepMat = new THREE.MeshStandardMaterial({ color: "#b81c12", roughness: 0.48 });
  for (const [px, pz, r] of [[0, 0.18, 0.11], [-0.16, -0.18, 0.12], [0.17, -0.15, 0.11]] as const) {
    const pep = new THREE.Mesh(new THREE.CylinderGeometry(r * scale, r * scale, 0.03 * scale, 12), pepMat);
    pep.position.set(px * scale, 0.07 * scale, pz * scale);
    g.add(pep);
  }
  // Spicy red chili flakes (glowing slightly so viewer sees the spice!)
  const flakeMat = new THREE.MeshStandardMaterial({
    color: "#ff2608",
    emissive: new THREE.Color("#ff2400"),
    emissiveIntensity: 0.45,
    roughness: 0.5,
  });
  for (const [fx, fz] of [[-0.08, 0.02], [0.10, 0.05], [-0.04, -0.26], [0.09, -0.30], [0.02, 0.30]] as const) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.055 * scale, 0.03 * scale, 0.055 * scale), flakeMat);
    f.position.set(fx * scale, 0.08 * scale, fz * scale);
    g.add(f);
  }
  g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  return g;
};

/** Builds a glowing blocky smartphone showing a red glitching "GPS ?" screen. */
export const buildPhoneGpsMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.54 * scale, 0.96 * scale, 0.09 * scale),
    new THREE.MeshStandardMaterial({ color: "#1c2028", roughness: 0.35, metalness: 0.45 }),
  );
  g.add(body);

  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 220;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#d4eefc";
  ctx.fillRect(0, 0, 128, 220);
  // Map roads
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, 70); ctx.lineTo(128, 95);
  ctx.moveTo(64, 0); ctx.lineTo(48, 220);
  ctx.stroke();
  // Wild confused red GPS route loop
  ctx.strokeStyle = "#e6241c";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(22, 185); ctx.lineTo(100, 145); ctx.lineTo(28, 108); ctx.lineTo(96, 65);
  ctx.stroke();
  // Red header banner "GPS ?"
  ctx.fillStyle = "#cc1e18";
  ctx.fillRect(0, 0, 128, 44);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 26px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("GPS ?", 64, 31);

  const scrTex = texFrom(c);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46 * scale, 0.84 * scale),
    new THREE.MeshStandardMaterial({
      map: scrTex,
      emissive: new THREE.Color("#ffffff"),
      emissiveMap: scrTex,
      emissiveIntensity: 0.72,
      roughness: 0.2,
    }),
  );
  screen.position.z = 0.05 * scale;
  g.add(screen);
  return g;
};

/** Builds a gleaming Greek Corinthian bronze helmet with crimson horsehair plume crest. */
export const buildBronzeHelmetMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const bronze = new THREE.MeshStandardMaterial({ color: "#c28e3c", roughness: 0.32, metalness: 0.72 });
  const darkIn = new THREE.MeshStandardMaterial({ color: "#1c1410", roughness: 0.9 });
  const plume = new THREE.MeshStandardMaterial({ color: "#c81e18", roughness: 0.78 });

  const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.48 * scale, 0.56 * scale, 0.82 * scale, 12), bronze);
  dome.position.y = 0.42 * scale;
  g.add(dome);
  const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.48 * scale, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), bronze);
  topCap.position.y = 0.80 * scale;
  g.add(topCap);
  // Dark T-shaped visor opening
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.68 * scale, 0.24 * scale, 0.22 * scale), darkIn);
  visor.position.set(0, 0.52 * scale, 0.44 * scale);
  g.add(visor);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.11 * scale, 0.34 * scale, 0.26 * scale), bronze);
  nose.position.set(0, 0.46 * scale, 0.48 * scale);
  g.add(nose);
  // Tall crimson horsehair crest
  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.18 * scale, 0.56 * scale, 1.25 * scale), plume);
  crest.position.set(0, 1.22 * scale, -0.06 * scale);
  g.add(crest);
  const crestTail = new THREE.Mesh(new THREE.BoxGeometry(0.16 * scale, 0.58 * scale, 0.24 * scale), plume);
  crestTail.position.set(0, 0.76 * scale, -0.66 * scale);
  g.add(crestTail);
  g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  return g;
};

/** Builds a white paper pizza delivery receipt with a bright gooey melted cheese blob stuck on it. */
export const buildReceiptMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const c = document.createElement("canvas");
  c.width = 160;
  c.height = 220;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#faf6ea";
  ctx.fillRect(0, 0, 160, 220);
  ctx.fillStyle = "#242220";
  ctx.font = "900 18px monospace";
  ctx.textAlign = "center";
  ctx.fillText("TROY PIZZA", 80, 30);
  ctx.fillStyle = "#524e48";
  for (let y = 52; y <= 178; y += 22) {
    ctx.fillRect(18, y, 124, 5);
  }
  ctx.fillStyle = "#c82218";
  ctx.font = "900 18px sans-serif";
  ctx.fillText("2x PEPPERONI", 80, 204);

  const paper = new THREE.Mesh(
    new THREE.BoxGeometry(1.1 * scale, 0.03 * scale, 1.5 * scale),
    new THREE.MeshStandardMaterial({
      map: texFrom(c),
      roughness: 0.75,
      emissive: new THREE.Color("#fff0cc"),
      emissiveIntensity: 0.22,
    }),
  );
  paper.position.y = 0.02 * scale;
  g.add(paper);

  // Gooey melted cheese splat stuck right onto the receipt!
  const cheeseMat = new THREE.MeshStandardMaterial({
    color: "#f8bd2c",
    roughness: 0.28,
    emissive: new THREE.Color("#e89a14"),
    emissiveIntensity: 0.25,
  });
  const splat = new THREE.Mesh(new THREE.CylinderGeometry(0.36 * scale, 0.42 * scale, 0.06 * scale, 14), cheeseMat);
  splat.scale.set(1.2, 1, 0.85);
  splat.position.set(0.08 * scale, 0.055 * scale, 0.12 * scale);
  g.add(splat);
  const drip = new THREE.Mesh(new THREE.SphereGeometry(0.16 * scale, 10, 8), cheeseMat);
  drip.scale.set(1.2, 0.35, 1.2);
  drip.position.set(-0.24 * scale, 0.05 * scale, -0.18 * scale);
  g.add(drip);
  g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  return g;
};

/** Procedural oak plank canvas for the Giant Wooden Trojan Horse. */
const oakPlankCanvas = (): HTMLCanvasElement => {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#4d311a";
  ctx.fillRect(0, 0, 512, 512);
  const cols = ["#8c5b32", "#7c4e28", "#976438", "#6f4422", "#85552e"];
  const ph = 64;
  for (let row = 0; row < 8; row++) {
    ctx.fillStyle = cols[row % cols.length];
    ctx.fillRect(0, row * ph + 3, 512, ph - 6);
    // Plank vertical seam + iron bolt dots
    const sx = ((row * 173 + 90) % 420) + 40;
    ctx.fillStyle = "#3a2210";
    ctx.fillRect(sx, row * ph, 5, ph);
    ctx.fillStyle = "#2b2826";
    for (const bx of [sx - 14, sx + 18]) {
      ctx.beginPath(); ctx.arc(bx, row * ph + 18, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(bx, row * ph + ph - 18, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  return c;
};

/**
 * Builds a MONUMENTAL blocky 3D Wooden Trojan Horse (~22 studs tall at scale=1) on a wheeled timber platform,
 * complete with oak planks, iron bands, 4 huge wooden wheels, pulling ropes, blocky neck/head/mane/tail,
 * and a hinged side/belly hatch door (optionally open with warm lantern glow leaking out!).
 */
export const buildTrojanHorseMesh = (scale = 1, hatchOpen = false): THREE.Group => {
  const g = new THREE.Group();
  const plankTex = texFrom(oakPlankCanvas());
  plankTex.wrapS = plankTex.wrapT = THREE.RepeatWrapping;
  plankTex.repeat.set(2, 2);
  const wood = new THREE.MeshStandardMaterial({ map: plankTex, roughness: 0.86 });
  const darkWood = new THREE.MeshStandardMaterial({ color: "#4e3018", roughness: 0.9 });
  const maneWood = new THREE.MeshStandardMaterial({ color: "#3d2412", roughness: 0.92 });
  const iron = new THREE.MeshStandardMaterial({ color: "#2c2b2e", roughness: 0.48, metalness: 0.65 });
  const rope = new THREE.MeshStandardMaterial({ color: "#bda06e", roughness: 0.92 });

  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    g.add(mesh);
    return mesh;
  };

  // 1. Wheeled rolling timber platform (y = 0 .. 2.3)
  box(15.6, 0.9, 8.8, darkWood, 0, 1.85, 0);
  box(16.0, 0.35, 9.2, iron, 0, 1.85, 0);
  for (const wx of [-5.2, 5.2]) {
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 9.8, 10), iron);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(wx, 1.45, 0);
    g.add(axle);
    for (const wz of [-4.65, 4.65]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.62, 16), darkWood);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 1.45, wz);
      g.add(wheel);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.14, 8, 18), iron);
      rim.position.set(wx, 1.45, wz);
      g.add(rim);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.78, 10), iron);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(wx, 1.45, wz);
      g.add(hub);
    }
  }

  // 2. Four huge sturdy blocky wooden legs (y = 2.3 .. 8.8)
  for (const lx of [-4.4, 4.4]) {
    for (const lz of [-2.4, 2.4]) {
      box(2.1, 6.6, 2.1, wood, lx, 5.6, lz);
      box(2.3, 0.45, 2.3, iron, lx, 3.2, lz);
      box(2.3, 0.45, 2.3, iron, lx, 7.6, lz);
    }
  }

  // 3. Massive hollow wooden horse barrel belly (y = 8.4 .. 15.0, x = -6.8 .. +6.8)
  box(13.6, 6.4, 6.8, wood, 0, 11.7, 0);
  // Iron reinforcement bands wrapping belly
  for (const bx of [-4.2, 0.0, 4.2]) {
    box(0.55, 6.65, 7.05, iron, bx, 11.7, 0);
  }
  // Recessed dark side hatch doorway on +Z flank (where hero gets shoved in & lantern drops out!)
  const voidMat = new THREE.MeshStandardMaterial({
    color: "#090604",
    emissive: new THREE.Color(hatchOpen ? "#c87822" : "#120a04"),
    emissiveIntensity: hatchOpen ? 0.85 : 0.1,
    roughness: 0.95,
  });
  box(2.8, 3.4, 0.25, voidMat, 0.4, 10.6, 3.36);
  // Hatch wooden frame
  box(3.2, 0.35, 0.35, iron, 0.4, 12.35, 3.48);
  box(3.2, 0.35, 0.35, iron, 0.4, 8.85, 3.48);
  box(0.35, 3.6, 0.35, iron, -1.05, 10.6, 3.48);
  box(0.35, 3.6, 0.35, iron, 1.85, 10.6, 3.48);
  if (hatchOpen) {
    // Hinged door swung wide open!
    box(2.7, 3.2, 0.26, darkWood, 2.95, 10.6, 4.25, 0, -0.78, 0);
  } else {
    box(2.6, 3.1, 0.24, darkWood, 0.4, 10.6, 3.50);
  }

  // 4. Tall angled wooden neck (+X front!)
  box(4.2, 7.6, 4.0, wood, 6.8, 17.2, 0, 0, 0, -0.34);
  box(4.4, 0.45, 4.2, iron, 6.4, 15.8, 0, 0, 0, -0.34);

  // 5. Sculpted blocky wooden horse head, snout, ears, eyes, and carved mane
  box(5.6, 3.4, 3.4, wood, 9.6, 20.6, 0, 0, 0, -0.18);
  // Snout/muzzle tapering slightly forward
  box(3.4, 2.3, 2.7, darkWood, 12.6, 19.6, 0, 0, 0, -0.25);
  // Ears
  for (const ez of [-1.05, 1.05]) {
    box(0.85, 2.0, 0.65, darkWood, 7.8, 23.0, ez, 0, 0, 0.12);
    // Carved iron-stud horse eyes
    box(0.65, 0.65, 0.24, iron, 10.4, 21.1, ez * 1.62);
  }
  // Stepped blocky wooden mane blocks along back of neck
  for (let i = 0; i < 6; i++) {
    box(1.3, 1.4, 1.1, maneWood, 4.3 + i * 0.68, 15.4 + i * 1.38, 0, 0, 0, -0.28);
  }

  // 6. Blocky wooden tail hanging off rear (-X)
  box(1.8, 5.8, 1.6, maneWood, -7.4, 11.2, 0, 0, 0, 0.24);

  // 7. Heavy braided pulling ropes trailing from front of rolling platform (+X)
  for (const rz of [-2.4, 2.4]) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 11.5, 8), rope);
    r.rotation.z = Math.PI / 2 - 0.1;
    r.position.set(13.2, 1.65, rz);
    g.add(r);
  }

  g.scale.setScalar(scale);
  g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  return g;
};

/** Builds a single sculpted prop item from the story JSON. */
export const buildCustomProp = (it: Record<string, any>): THREE.Object3D => {
  const s = it.size ?? [1, 1, 1];
  let obj: THREE.Object3D;
  switch (it.shape) {
    case "chip": {
      const geo = buildChipGeometry(s[0] ?? 0.36);
      const mat = new THREE.MeshStandardMaterial({
        map: texFrom(chipCanvas(it.variant ?? 0)),
        roughness: 0.68,
        metalness: 0.04,
        side: THREE.DoubleSide,
        emissive: new THREE.Color("#ff3a0c"),
        emissiveIntensity: it.glow ?? 0.16,
      });
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = m.receiveShadow = true;
      obj = m;
      break;
    }
    case "chipBag":
      obj = buildChipBagMesh(s[0] ?? 1.0);
      break;
    case "bowl":
      obj = buildBowlMesh(s[0] ?? 1.05, s[1] ?? 0.54);
      break;
    case "dough":
      obj = buildDoughMesh(s[0] ?? 0.9, s[1] ?? 0.34);
      break;
    case "loaf":
      obj = buildLoafMesh(s[0] ?? 1.2, s[1] ?? 0.55, s[2] ?? 0.9);
      break;
    case "flourSack":
      obj = buildFlourSackMesh(s[0] ?? 0.85, s[1] ?? 1.9);
      break;
    case "amphora":
      obj = buildAmphoraMesh(s[0] ?? 0.45, s[1] ?? 2.0);
      break;
    case "cypress":
      obj = buildCypressMesh(s[0] ?? 11, it.color ?? "#2c4c2a");
      break;
    case "lantern":
      obj = buildLanternMesh(s[0] ?? 1, it.glow ?? 1.3);
      break;
    case "brassLantern":
      obj = buildBrassLanternMesh(s[0] ?? 1, it.glow ?? 1.45, it.light !== false);
      break;
    case "bell":
      obj = buildCourtyardBellMesh(s[0] ?? 1);
      break;
    case "crate":
      obj = buildCrateMesh(s[0] ?? 2.6, s[1] ?? 2.0, s[2] ?? 2.6);
      break;
    case "kettle":
      obj = buildKettleMesh(s[0] ?? 1);
      break;
    case "pizzaBoxes":
      obj = buildPizzaBoxesMesh(it.count ?? 2, Boolean(it.openTop), s[0] ?? 1);
      break;
    case "pizzaSlice":
      obj = buildPizzaSliceMesh(s[0] ?? 1);
      break;
    case "phoneGps":
      obj = buildPhoneGpsMesh(s[0] ?? 1);
      break;
    case "bronzeHelmet":
      obj = buildBronzeHelmetMesh(s[0] ?? 1);
      break;
    case "receipt":
      obj = buildReceiptMesh(s[0] ?? 1);
      break;
    case "trojanHorse":
      obj = buildTrojanHorseMesh(s[0] ?? 1, Boolean(it.hatchOpen));
      break;
    case "glow": {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: texFrom(glowCanvas(it.inner ?? "#fff8c8", it.color ?? "#ff7a1c")),
          blending: THREE.AdditiveBlending,
          transparent: true,
          depthWrite: false,
          opacity: it.opacity ?? 0.85,
          fog: false,
        }),
      );
      sp.scale.set(s[0] ?? 2.2, s[1] ?? s[0] ?? 2.2, 1);
      obj = sp;
      break;
    }
    case "sphere": {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(s[0] ?? 0.5, 16, 12),
        new THREE.MeshStandardMaterial({
          color: it.color ?? "#8a7a6a",
          roughness: it.rough ?? 0.82,
          emissive: it.glow ? new THREE.Color(it.color ?? "#ff5a18") : new THREE.Color(0),
          emissiveIntensity: it.glow ?? 0,
        }),
      );
      m.castShadow = m.receiveShadow = true;
      obj = m;
      break;
    }
    case "torus": {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(s[0] ?? 0.6, s[1] ?? 0.12, 10, 20),
        new THREE.MeshStandardMaterial({ color: it.color ?? "#8a7a6a", roughness: 0.8 }),
      );
      m.castShadow = m.receiveShadow = true;
      obj = m;
      break;
    }
    default: {
      const extra = buildExtraSceneProp(it);
      if (extra) {
        obj = extra;
      } else {
        const geo = it.shape === "cyl"
          ? new THREE.CylinderGeometry(s[0], s[2] ?? s[0], s[1], 20)
          : new THREE.BoxGeometry(s[0], s[1], s[2]);
        const mat = new THREE.MeshStandardMaterial({
          color: it.color ?? "#8a7a6a",
          roughness: it.rough ?? 0.9,
          emissive: it.glow ? new THREE.Color(it.color ?? "#ffffff") : new THREE.Color(0),
          emissiveIntensity: it.glow ?? 0,
        });
        const m = new THREE.Mesh(geo, mat);
        m.castShadow = m.receiveShadow = true;
        obj = m;
      }
    }
  }
  obj.position.set(...((it.pos ?? [0, 0, 0]) as [number, number, number]));
  obj.rotation.set(
    THREE.MathUtils.degToRad(it.rotX ?? 0),
    THREE.MathUtils.degToRad(it.rotY ?? 0),
    THREE.MathUtils.degToRad(it.rotZ ?? 0),
  );
  return obj;
};

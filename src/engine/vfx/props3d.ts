// Sculpted 3D props & cached procedural canvases for story-grade detail on software WebGL.
// Important: Engine.release() disposes geometries and textures per shot, so we cache source
// HTMLCanvasElements (never live GPU Texture/Geometry objects) and wrap fresh instances per build.
import * as THREE from "three";
import { rng } from "../core/rng";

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
  obj.position.set(...((it.pos ?? [0, 0, 0]) as [number, number, number]));
  obj.rotation.set(
    THREE.MathUtils.degToRad(it.rotX ?? 0),
    THREE.MathUtils.degToRad(it.rotY ?? 0),
    THREE.MathUtils.degToRad(it.rotZ ?? 0),
  );
  return obj;
};

// Comprehensive procedural 3D handheld & scene props covering all 60 Blocky 3D Stories.
// All meshes are pure Three.js primitives + lightweight procedural CanvasTextures (zero external assets).
import * as THREE from "three";

const makeTex = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const shadowAll = (g: THREE.Group): THREE.Group => {
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return g;
};

export const buildCoffeeCupMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32 * scale, 0.24 * scale, 0.68 * scale, 14),
    new THREE.MeshStandardMaterial({ color: "#f6efe2", roughness: 0.5 }),
  );
  cup.position.y = 0.34 * scale;
  const sleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31 * scale, 0.28 * scale, 0.28 * scale, 14),
    new THREE.MeshStandardMaterial({ color: "#7a4420", roughness: 0.8 }),
  );
  sleeve.position.y = 0.34 * scale;
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35 * scale, 0.35 * scale, 0.1 * scale, 14),
    new THREE.MeshStandardMaterial({ color: "#221e1c", roughness: 0.4 }),
  );
  lid.position.y = 0.72 * scale;
  g.add(cup, sleeve, lid);
  return shadowAll(g);
};

export const buildWifiRouterMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.1 * scale, 0.24 * scale, 0.68 * scale),
    new THREE.MeshStandardMaterial({ color: "#242a34", roughness: 0.42, metalness: 0.35 }),
  );
  body.position.y = 0.12 * scale;
  g.add(body);
  const antMat = new THREE.MeshStandardMaterial({ color: "#141820", roughness: 0.5 });
  for (const ax of [-0.42, 0.42]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * scale, 0.045 * scale, 0.95 * scale, 8), antMat);
    ant.position.set(ax * scale, 0.65 * scale, -0.22 * scale);
    ant.rotation.z = ax < 0 ? 0.18 : -0.18;
    g.add(ant);
  }
  const ledMat = new THREE.MeshStandardMaterial({ color: "#24e8ff", emissive: new THREE.Color("#00d8ff"), emissiveIntensity: 1.5 });
  for (const lx of [-0.32, -0.12, 0.08, 0.28]) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.09 * scale, 0.07 * scale, 0.04 * scale), ledMat);
    led.position.set(lx * scale, 0.14 * scale, 0.35 * scale);
    g.add(led);
  }
  return shadowAll(g);
};

export const buildSkateboardMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(0.82 * scale, 0.1 * scale, 2.35 * scale),
    new THREE.MeshStandardMaterial({ color: "#e85424", roughness: 0.55 }),
  );
  deck.position.y = 0.28 * scale;
  const grip = new THREE.Mesh(
    new THREE.BoxGeometry(0.76 * scale, 0.03 * scale, 2.25 * scale),
    new THREE.MeshStandardMaterial({ color: "#1e2026", roughness: 0.95 }),
  );
  grip.position.y = 0.34 * scale;
  g.add(deck, grip);
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#f6d438", roughness: 0.4 });
  const truckMat = new THREE.MeshStandardMaterial({ color: "#aeb6c0", roughness: 0.35, metalness: 0.7 });
  for (const wz of [-0.75, 0.75]) {
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * scale, 0.05 * scale, 0.85 * scale, 8), truckMat);
    axle.rotation.z = Math.PI / 2;
    axle.position.set(0, 0.16 * scale, wz * scale);
    g.add(axle);
    for (const wx of [-0.42, 0.42]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * scale, 0.15 * scale, 0.14 * scale, 12), wheelMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx * scale, 0.15 * scale, wz * scale);
      g.add(w);
    }
  }
  return shadowAll(g);
};

export const buildLedgerMesh = (scale = 1, label = "TAX AUDIT"): THREE.Group => {
  const g = new THREE.Group();
  const coverTex = makeTex(160, 220, (ctx) => {
    ctx.fillStyle = "#5a2418";
    ctx.fillRect(0, 0, 160, 220);
    ctx.strokeStyle = "#e0b444";
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 136, 196);
    ctx.fillStyle = "#f8e8b8";
    ctx.font = "900 22px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, 80, 96);
    ctx.fillRect(30, 122, 100, 6);
    ctx.fillRect(38, 144, 84, 6);
  });
  const cover = new THREE.Mesh(
    new THREE.BoxGeometry(0.9 * scale, 0.24 * scale, 1.2 * scale),
    new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.72 }),
  );
  cover.position.y = 0.12 * scale;
  const pages = new THREE.Mesh(
    new THREE.BoxGeometry(0.84 * scale, 0.19 * scale, 1.14 * scale),
    new THREE.MeshStandardMaterial({ color: "#f6eed8", roughness: 0.85 }),
  );
  pages.position.set(0.05 * scale, 0.12 * scale, 0);
  g.add(cover, pages);
  return shadowAll(g);
};

export const buildRamenBowlMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65 * scale, 0.36 * scale, 0.48 * scale, 16),
    new THREE.MeshStandardMaterial({ color: "#b81d18", roughness: 0.38 }),
  );
  bowl.position.y = 0.24 * scale;
  const broth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58 * scale, 0.58 * scale, 0.06 * scale, 16),
    new THREE.MeshStandardMaterial({ color: "#e8a832", roughness: 0.3, emissive: new THREE.Color("#b46410"), emissiveIntensity: 0.2 }),
  );
  broth.position.y = 0.46 * scale;
  const egg = new THREE.Mesh(
    new THREE.SphereGeometry(0.16 * scale, 10, 8),
    new THREE.MeshStandardMaterial({ color: "#fff8e8", roughness: 0.5 }),
  );
  egg.scale.set(1.1, 0.45, 0.9);
  egg.position.set(0.22 * scale, 0.50 * scale, 0.1 * scale);
  const yolk = new THREE.Mesh(
    new THREE.SphereGeometry(0.09 * scale, 8, 6),
    new THREE.MeshStandardMaterial({ color: "#ff9a14", roughness: 0.4 }),
  );
  yolk.position.set(0.22 * scale, 0.53 * scale, 0.1 * scale);
  const chopMat = new THREE.MeshStandardMaterial({ color: "#784824", roughness: 0.7 });
  for (const dz of [-0.06, 0.06]) {
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * scale, 0.03 * scale, 1.3 * scale, 6), chopMat);
    ch.rotation.z = Math.PI / 2 - 0.15;
    ch.position.set(0.15 * scale, 0.56 * scale, dz * scale);
    g.add(ch);
  }
  g.add(bowl, broth, egg, yolk);
  return shadowAll(g);
};

export const buildStopSignMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06 * scale, 0.06 * scale, 2.2 * scale, 8),
    new THREE.MeshStandardMaterial({ color: "#a4acb4", roughness: 0.4, metalness: 0.6 }),
  );
  pole.position.y = 0.6 * scale;
  const tex = makeTex(192, 192, (ctx) => {
    ctx.fillStyle = "#d81e18";
    ctx.fillRect(0, 0, 192, 192);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 168, 168);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 48px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("STOP", 96, 114);
  });
  const sign = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68 * scale, 0.68 * scale, 0.08 * scale, 8),
    [
      new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 }),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 }),
    ],
  );
  sign.rotation.x = Math.PI / 2;
  sign.position.y = 1.9 * scale;
  g.add(pole, sign);
  return shadowAll(g);
};

export const buildToasterMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const chrome = new THREE.MeshStandardMaterial({ color: "#d8e0e8", roughness: 0.22, metalness: 0.85 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.05 * scale, 0.72 * scale, 0.68 * scale), chrome);
  body.position.y = 0.36 * scale;
  const toastMat = new THREE.MeshStandardMaterial({ color: "#d8923c", roughness: 0.82 });
  for (const tz of [-0.14, 0.14]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.76 * scale, 0.48 * scale, 0.11 * scale), toastMat);
    t.position.set(0, 0.78 * scale, tz * scale);
    g.add(t);
  }
  const knob = new THREE.Mesh(new THREE.BoxGeometry(0.14 * scale, 0.12 * scale, 0.18 * scale), new THREE.MeshStandardMaterial({ color: "#1c1e22" }));
  knob.position.set(0.56 * scale, 0.38 * scale, 0);
  g.add(body, knob);
  return shadowAll(g);
};

export const buildDodgeballMesh = (scale = 1, color = "#e0241c"): THREE.Group => {
  const g = new THREE.Group();
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.56 * scale, 16, 12),
    new THREE.MeshStandardMaterial({ color, roughness: 0.38 }),
  );
  ball.position.y = 0.56 * scale;
  const stripe = new THREE.Mesh(
    new THREE.TorusGeometry(0.56 * scale, 0.04 * scale, 8, 20),
    new THREE.MeshStandardMaterial({ color: "#f8f4e8", roughness: 0.5 }),
  );
  stripe.position.y = 0.56 * scale;
  g.add(ball, stripe);
  return shadowAll(g);
};

export const buildAlarmClockMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({ color: "#dfad34", roughness: 0.28, metalness: 0.78 });
  const faceTex = makeTex(160, 160, (ctx) => {
    ctx.fillStyle = "#fff8e8";
    ctx.fillRect(0, 0, 160, 160);
    ctx.strokeStyle = "#181818";
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(80, 80, 68, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(80, 80); ctx.lineTo(80, 32); ctx.moveTo(80, 80); ctx.lineTo(118, 92); ctx.stroke();
  });
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52 * scale, 0.52 * scale, 0.34 * scale, 18),
    [brass, new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.35 }), brass],
  );
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.56 * scale;
  g.add(body);
  for (const bx of [-0.42, 0.42]) {
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.24 * scale, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), brass);
    bell.position.set(bx * scale, 1.02 * scale, 0);
    bell.rotation.z = bx < 0 ? 0.55 : -0.55;
    g.add(bell);
  }
  return shadowAll(g);
};

export const buildSketchbookMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const tex = makeTex(192, 224, (ctx) => {
    ctx.fillStyle = "#faf6ea";
    ctx.fillRect(0, 0, 192, 224);
    ctx.strokeStyle = "#242428";
    ctx.lineWidth = 7;
    // Funny stick-figure doodle!
    ctx.beginPath(); ctx.arc(96, 70, 32, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(96, 102); ctx.lineTo(96, 168); ctx.moveTo(54, 124); ctx.lineTo(138, 124); ctx.moveTo(96, 168); ctx.lineTo(66, 206); ctx.moveTo(96, 168); ctx.lineTo(126, 206); ctx.stroke();
    ctx.fillStyle = "#e03424";
    ctx.beginPath(); ctx.arc(84, 64, 5, 0, Math.PI * 2); ctx.arc(108, 64, 5, 0, Math.PI * 2); ctx.fill();
  });
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(1.05 * scale, 1.25 * scale, 0.1 * scale),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78 }),
  );
  pad.position.y = 0.62 * scale;
  g.add(pad);
  return shadowAll(g);
};

export const buildKaraokeMicMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11 * scale, 0.09 * scale, 0.85 * scale, 10),
    new THREE.MeshStandardMaterial({ color: "#1c2230", roughness: 0.4 }),
  );
  handle.position.y = 0.35 * scale;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.13 * scale, 0.03 * scale, 8, 14),
    new THREE.MeshStandardMaterial({ color: "#22e6ff", emissive: new THREE.Color("#00d4ff"), emissiveIntensity: 1.5 }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.72 * scale;
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.24 * scale, 12, 10),
    new THREE.MeshStandardMaterial({ color: "#cfd8e2", roughness: 0.35, metalness: 0.75 }),
  );
  head.position.y = 0.92 * scale;
  g.add(handle, ring, head);
  return shadowAll(g);
};

export const buildPillowMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const p = new THREE.Mesh(
    new THREE.SphereGeometry(0.75 * scale, 14, 10),
    new THREE.MeshStandardMaterial({ color: "#f6f8fc", roughness: 0.88 }),
  );
  p.scale.set(1.35, 0.55, 0.95);
  p.position.y = 0.45 * scale;
  g.add(p);
  return shadowAll(g);
};

export const buildBlenderMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32 * scale, 0.36 * scale, 0.32 * scale, 14),
    new THREE.MeshStandardMaterial({ color: "#e8ecee", roughness: 0.35 }),
  );
  base.position.y = 0.16 * scale;
  const jar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34 * scale, 0.28 * scale, 0.72 * scale, 14),
    new THREE.MeshStandardMaterial({ color: "#9c28c8", emissive: new THREE.Color("#6e1498"), emissiveIntensity: 0.35, roughness: 0.25 }),
  );
  jar.position.y = 0.68 * scale;
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36 * scale, 0.36 * scale, 0.1 * scale, 14),
    new THREE.MeshStandardMaterial({ color: "#282c34", roughness: 0.4 }),
  );
  lid.position.y = 1.08 * scale;
  g.add(base, jar, lid);
  return shadowAll(g);
};

export const buildPlungerMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06 * scale, 0.06 * scale, 2.2 * scale, 8),
    new THREE.MeshStandardMaterial({ color: "#b68048", roughness: 0.78 }),
  );
  stick.position.y = 1.2 * scale;
  const cup = new THREE.Mesh(
    new THREE.SphereGeometry(0.38 * scale, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
    new THREE.MeshStandardMaterial({ color: "#d6261c", roughness: 0.48 }),
  );
  cup.position.y = 0.12 * scale;
  g.add(stick, cup);
  return shadowAll(g);
};

export const buildPopcornBucketMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const tex = makeTex(128, 128, (ctx) => {
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#d82218" : "#fffaf0";
      ctx.fillRect(i * 16, 0, 16, 128);
    }
  });
  const tub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52 * scale, 0.38 * scale, 0.88 * scale, 16),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }),
  );
  tub.position.y = 0.44 * scale;
  g.add(tub);
  const popMat = new THREE.MeshStandardMaterial({ color: "#ffe98c", roughness: 0.82 });
  for (const [px, py, pz] of [[0, 0.96, 0], [-0.22, 0.90, 0.16], [0.22, 0.92, -0.14], [0.16, 0.88, 0.22], [-0.18, 0.92, -0.20]] as const) {
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.20 * scale, 8, 6), popMat);
    k.position.set(px * scale, py * scale, pz * scale);
    g.add(k);
  }
  return shadowAll(g);
};

export const buildSneakerMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const upper = new THREE.Mesh(
    new THREE.BoxGeometry(0.46 * scale, 0.36 * scale, 0.98 * scale),
    new THREE.MeshStandardMaterial({ color: "#f6f8fa", roughness: 0.55 }),
  );
  upper.position.y = 0.28 * scale;
  const sole = new THREE.Mesh(
    new THREE.BoxGeometry(0.5 * scale, 0.14 * scale, 1.04 * scale),
    new THREE.MeshStandardMaterial({ color: "#28ff88", emissive: new THREE.Color("#18f0c8"), emissiveIntensity: 1.2 }),
  );
  sole.position.y = 0.07 * scale;
  g.add(upper, sole);
  return shadowAll(g);
};

export const buildMagnetMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: "#d81e18", roughness: 0.38, metalness: 0.35 });
  const silver = new THREE.MeshStandardMaterial({ color: "#dce4ec", roughness: 0.25, metalness: 0.85 });
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.45 * scale, 0.14 * scale, 10, 18, Math.PI), red);
  arc.position.y = 0.62 * scale;
  g.add(arc);
  for (const sx of [-0.45, 0.45]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.28 * scale, 0.46 * scale, 0.28 * scale), red);
    leg.position.set(sx * scale, 0.38 * scale, 0);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.29 * scale, 0.22 * scale, 0.29 * scale), silver);
    tip.position.set(sx * scale, 0.11 * scale, 0);
    g.add(leg, tip);
  }
  return shadowAll(g);
};

export const buildUmbrellaMesh = (scale = 1, color = "#f4c824"): THREE.Group => {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05 * scale, 0.05 * scale, 2.8 * scale, 8),
    new THREE.MeshStandardMaterial({ color: "#2c2824", roughness: 0.5 }),
  );
  pole.position.y = 1.4 * scale;
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(1.55 * scale, 0.65 * scale, 12),
    new THREE.MeshStandardMaterial({ color, roughness: 0.55, side: THREE.DoubleSide }),
  );
  canopy.position.y = 2.65 * scale;
  g.add(pole, canopy);
  return shadowAll(g);
};

export const buildLunchboxMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const tin = new THREE.MeshStandardMaterial({ color: "#d4dce4", roughness: 0.28, metalness: 0.78 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.0 * scale, 0.72 * scale, 0.48 * scale), tin);
  box.position.y = 0.36 * scale;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.24 * scale, 0.045 * scale, 8, 12, Math.PI), new THREE.MeshStandardMaterial({ color: "#c82418" }));
  handle.position.y = 0.74 * scale;
  g.add(box, handle);
  return shadowAll(g);
};

export const buildMegaphoneMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const cone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46 * scale, 0.14 * scale, 1.05 * scale, 16),
    new THREE.MeshStandardMaterial({ color: "#e02418", roughness: 0.42 }),
  );
  cone.rotation.x = Math.PI / 2;
  cone.position.set(0, 0.36 * scale, 0.52 * scale);
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.46 * scale, 0.05 * scale, 8, 16),
    new THREE.MeshStandardMaterial({ color: "#f8f8f8", roughness: 0.4 }),
  );
  rim.position.set(0, 0.36 * scale, 1.04 * scale);
  const grip = new THREE.Mesh(
    new THREE.BoxGeometry(0.14 * scale, 0.36 * scale, 0.16 * scale),
    new THREE.MeshStandardMaterial({ color: "#22242a" }),
  );
  grip.position.set(0, 0.14 * scale, 0.22 * scale);
  g.add(cone, rim, grip);
  return shadowAll(g);
};

export const buildPopsicleMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(
    new THREE.BoxGeometry(0.12 * scale, 0.48 * scale, 0.04 * scale),
    new THREE.MeshStandardMaterial({ color: "#cfa266", roughness: 0.85 }),
  );
  stick.position.y = 0.24 * scale;
  const pop = new THREE.Mesh(
    new THREE.BoxGeometry(0.44 * scale, 0.78 * scale, 0.18 * scale),
    new THREE.MeshStandardMaterial({ color: "#e81e44", emissive: new THREE.Color("#a80c2c"), emissiveIntensity: 0.22, roughness: 0.28 }),
  );
  pop.position.y = 0.82 * scale;
  g.add(stick, pop);
  return shadowAll(g);
};

export const buildBubbleRollMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const roll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42 * scale, 0.42 * scale, 1.65 * scale, 16),
    new THREE.MeshStandardMaterial({ color: "#b6e6ff", roughness: 0.25, metalness: 0.15, transparent: true, opacity: 0.82 }),
  );
  roll.position.y = 0.82 * scale;
  g.add(roll);
  return shadowAll(g);
};

export const buildScooterMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: "#cfd8e2", roughness: 0.3, metalness: 0.75 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.48 * scale, 0.09 * scale, 1.75 * scale), metal);
  deck.position.set(0, 0.22 * scale, 0);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.06 * scale, 2.2 * scale, 8), metal);
  stem.position.set(0, 1.3 * scale, 0.78 * scale);
  stem.rotation.x = -0.14;
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * scale, 0.055 * scale, 1.15 * scale, 8), new THREE.MeshStandardMaterial({ color: "#e0241c" }));
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 2.35 * scale, 0.65 * scale);
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#222428", roughness: 0.7 });
  for (const wz of [-0.75, 0.82]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.18 * scale, 0.12 * scale, 12), wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(0, 0.18 * scale, wz * scale);
    g.add(w);
  }
  g.add(deck, stem, bar);
  return shadowAll(g);
};

export const buildRubberDuckMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const yel = new THREE.MeshStandardMaterial({ color: "#ffd824", roughness: 0.35 });
  const orange = new THREE.MeshStandardMaterial({ color: "#ff7214", roughness: 0.4 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42 * scale, 12, 10), yel);
  body.scale.set(1.0, 0.82, 1.25);
  body.position.y = 0.34 * scale;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28 * scale, 12, 10), yel);
  head.position.set(0, 0.72 * scale, 0.28 * scale);
  const beak = new THREE.Mesh(new THREE.BoxGeometry(0.18 * scale, 0.09 * scale, 0.24 * scale), orange);
  beak.position.set(0, 0.68 * scale, 0.56 * scale);
  g.add(body, head, beak);
  return shadowAll(g);
};

export const buildGlowKiteMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.1 * scale, 1.1 * scale, 0.06 * scale),
    new THREE.MeshStandardMaterial({ color: "#28f0ff", emissive: new THREE.Color("#ff24d4"), emissiveIntensity: 0.9, roughness: 0.3 }),
  );
  body.rotation.z = Math.PI / 4;
  body.position.y = 1.0 * scale;
  const tail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03 * scale, 0.03 * scale, 1.2 * scale, 6),
    new THREE.MeshStandardMaterial({ color: "#ffe038", emissive: new THREE.Color("#ffaa00"), emissiveIntensity: 0.8 }),
  );
  tail.position.y = -0.2 * scale;
  g.add(body, tail);
  return shadowAll(g);
};

export const buildDominoMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const tex = makeTex(128, 256, (ctx) => {
    ctx.fillStyle = "#faf6ee";
    ctx.fillRect(0, 0, 128, 256);
    ctx.strokeStyle = "#18181c";
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 118, 246);
    ctx.fillStyle = "#18181c";
    ctx.fillRect(16, 124, 96, 8);
    for (const [dx, dy] of [[42, 46], [86, 86], [42, 166], [86, 166], [42, 212], [86, 212]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 12, 0, Math.PI * 2); ctx.fill();
    }
  });
  const block = new THREE.Mesh(
    new THREE.BoxGeometry(0.85 * scale, 1.7 * scale, 0.24 * scale),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 }),
  );
  block.position.y = 0.85 * scale;
  g.add(block);
  return shadowAll(g);
};

export const buildPaddleMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#b67e44", roughness: 0.72 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.06 * scale, 3.8 * scale, 8), wood);
  shaft.position.y = 1.1 * scale;
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.46 * scale, 1.05 * scale, 0.09 * scale),
    new THREE.MeshStandardMaterial({ color: "#ff6e1c", roughness: 0.5 }),
  );
  blade.position.y = 3.1 * scale;
  g.add(shaft, blade);
  return shadowAll(g);
};

export const buildCompassMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({ color: "#dfa834", roughness: 0.28, metalness: 0.8 });
  const face = makeTex(160, 160, (ctx) => {
    ctx.fillStyle = "#f8eed4";
    ctx.fillRect(0, 0, 160, 160);
    ctx.strokeStyle = "#5c4218";
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(80, 80, 68, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#d81e18";
    ctx.beginPath(); ctx.moveTo(80, 22); ctx.lineTo(94, 80); ctx.lineTo(66, 80); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#222834";
    ctx.beginPath(); ctx.moveTo(80, 138); ctx.lineTo(94, 80); ctx.lineTo(66, 80); ctx.closePath(); ctx.fill();
  });
  const dial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48 * scale, 0.48 * scale, 0.16 * scale, 18),
    [brass, new THREE.MeshStandardMaterial({ map: face, roughness: 0.35 }), brass],
  );
  dial.position.y = 0.08 * scale;
  g.add(dial);
  return shadowAll(g);
};

export const buildPieMesh = (scale = 1, burnt = false): THREE.Group => {
  const g = new THREE.Group();
  const tin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62 * scale, 0.48 * scale, 0.22 * scale, 16),
    new THREE.MeshStandardMaterial({ color: "#c2cad4", roughness: 0.35, metalness: 0.7 }),
  );
  tin.position.y = 0.11 * scale;
  const top = new THREE.Mesh(
    new THREE.SphereGeometry(0.58 * scale, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: burnt ? "#2b211c" : "#d48c38", roughness: 0.85 }),
  );
  top.scale.set(1, burnt ? 0.85 : 0.48, 1);
  top.position.y = 0.20 * scale;
  g.add(tin, top);
  return shadowAll(g);
};

export const buildSpiceJarMesh = (scale = 1, color = "#e04818"): THREE.Group => {
  const g = new THREE.Group();
  const jar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28 * scale, 0.30 * scale, 0.68 * scale, 12),
    new THREE.MeshStandardMaterial({ color, emissive: new THREE.Color(color), emissiveIntensity: 0.25, roughness: 0.35 }),
  );
  jar.position.y = 0.34 * scale;
  const cork = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20 * scale, 0.18 * scale, 0.2 * scale, 10),
    new THREE.MeshStandardMaterial({ color: "#b68652", roughness: 0.9 }),
  );
  cork.position.y = 0.76 * scale;
  g.add(jar, cork);
  return shadowAll(g);
};

export const buildIceCubeMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(0.75 * scale, 0.75 * scale, 0.75 * scale),
    new THREE.MeshStandardMaterial({
      color: "#8ce8ff",
      emissive: new THREE.Color("#22b8e8"),
      emissiveIntensity: 0.45,
      roughness: 0.16,
      transparent: true,
      opacity: 0.84,
    }),
  );
  cube.position.y = 0.38 * scale;
  g.add(cube);
  return shadowAll(g);
};

export const buildGoldCoinsMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: "#f6c62c", roughness: 0.25, metalness: 0.85, emissive: new THREE.Color("#a87808"), emissiveIntensity: 0.18 });
  for (const [cx, cz, h] of [[0, 0, 0.48], [-0.34, 0.18, 0.32], [0.32, 0.16, 0.38], [0.05, -0.32, 0.26]] as const) {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.22 * scale, h * scale, 12), gold);
    stack.position.set(cx * scale, (h * 0.5) * scale, cz * scale);
    g.add(stack);
  }
  return shadowAll(g);
};

/** Large 3D blocky Sleeping/Awakening Dragon centerpiece for #10 dragon-alarm! */
export const buildDragonMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: "#9c1e18", roughness: 0.65 });
  const belly = new THREE.MeshStandardMaterial({ color: "#dfb044", roughness: 0.7 });
  const horn = new THREE.MeshStandardMaterial({ color: "#e8dcc2", roughness: 0.6 });
  const eye = new THREE.MeshStandardMaterial({ color: "#ffdd22", emissive: new THREE.Color("#ff8800"), emissiveIntensity: 1.5 });
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    g.add(mesh);
  };
  box(6.5, 4.2, 9.5, red, 0, 3.0, 0);
  box(5.0, 1.2, 8.6, belly, 0, 1.1, 0.3);
  // Neck & big snout head
  box(3.0, 4.5, 3.2, red, 0, 6.2, 4.8, 0.35, 0, 0);
  box(3.8, 2.8, 5.2, red, 0, 8.2, 7.6);
  for (const sx of [-1.2, 1.2]) {
    box(0.7, 2.4, 0.7, horn, sx, 10.2, 6.2, -0.35, 0, sx < 0 ? 0.25 : -0.25);
    box(0.65, 0.55, 0.3, eye, sx * 1.4, 8.7, 8.8);
    // Huge folded blocky bat wings
    box(7.5, 0.5, 5.5, red, sx * 5.2, 6.2, -0.5, 0.15, 0, sx < 0 ? 0.45 : -0.45);
  }
  box(2.0, 1.8, 7.5, red, 0, 2.2, -7.8, -0.1, 0.2, 0);
  g.scale.setScalar(scale);
  return shadowAll(g);
};

/** Large 3D Kayak centerpiece for #30 venice-kayak! */
export const buildKayakMesh = (scale = 1): THREE.Group => {
  const g = new THREE.Group();
  const orange = new THREE.MeshStandardMaterial({ color: "#ff6618", roughness: 0.4 });
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.1 * scale, 0.9 * scale, 6.2 * scale, 12), orange);
  hull.rotation.x = Math.PI / 2;
  hull.scale.set(1.0, 0.48, 1.0);
  hull.position.y = 0.45 * scale;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.1 * scale, 0.25 * scale, 2.0 * scale), new THREE.MeshStandardMaterial({ color: "#1e222a" }));
  seat.position.y = 0.52 * scale;
  g.add(hull, seat);
  return shadowAll(g);
};

/** Dispatcher for custom scene props added by storyProps3d. */
export const buildExtraSceneProp = (it: Record<string, any>): THREE.Object3D | null => {
  const s = it.size ?? [1, 1, 1];
  const sc = s[0] ?? 1;
  switch (it.shape) {
    case "coffeeCup": return buildCoffeeCupMesh(sc);
    case "wifiRouter": return buildWifiRouterMesh(sc);
    case "skateboard": return buildSkateboardMesh(sc);
    case "ledger": return buildLedgerMesh(sc, it.label ?? "LEDGER");
    case "ramenBowl": return buildRamenBowlMesh(sc);
    case "stopSign": return buildStopSignMesh(sc);
    case "toaster": return buildToasterMesh(sc);
    case "dodgeball": return buildDodgeballMesh(sc, it.color ?? "#e0241c");
    case "alarmClock": return buildAlarmClockMesh(sc);
    case "sketchbook": return buildSketchbookMesh(sc);
    case "karaokeMic": return buildKaraokeMicMesh(sc);
    case "pillow": return buildPillowMesh(sc);
    case "blender": return buildBlenderMesh(sc);
    case "plunger": return buildPlungerMesh(sc);
    case "popcornBucket": return buildPopcornBucketMesh(sc);
    case "sneaker": return buildSneakerMesh(sc);
    case "magnet": return buildMagnetMesh(sc);
    case "umbrella": return buildUmbrellaMesh(sc, it.color ?? "#f4c824");
    case "lunchbox": return buildLunchboxMesh(sc);
    case "megaphone": return buildMegaphoneMesh(sc);
    case "popsicle": return buildPopsicleMesh(sc);
    case "bubbleRoll": return buildBubbleRollMesh(sc);
    case "scooter": return buildScooterMesh(sc);
    case "rubberDuck": return buildRubberDuckMesh(sc);
    case "glowKite": return buildGlowKiteMesh(sc);
    case "domino": return buildDominoMesh(sc);
    case "paddle": return buildPaddleMesh(sc);
    case "compass": return buildCompassMesh(sc);
    case "pie": return buildPieMesh(sc, Boolean(it.burnt));
    case "spiceJar": return buildSpiceJarMesh(sc, it.color ?? "#e04818");
    case "iceCube": return buildIceCubeMesh(sc);
    case "goldCoins": return buildGoldCoinsMesh(sc);
    case "dragon": return buildDragonMesh(sc);
    case "kayak": return buildKayakMesh(sc);
    default: return null;
  }
};

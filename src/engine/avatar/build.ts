// The blocky avatar: six rigid parts, measured on the reference (reconstruction report B, section 1).
// Units are studs. Feet at y = 0, facing +Z. "L" = the left of the character = +X.
//   legs 1x2x1 (y 0..2), torso 2x2x1 (y 2..4), arms 1x2x1 hanging from the torso top corners,
//   head = rounded cylinder r 0.6, 1.2 tall, sitting on the torso with no neck. Box edges are hard (no bevel).
import * as THREE from "three";
import type { CharacterDef } from "../../schema/cast";
import type { Pose } from "../anim/clips";
import { faceKey, type FaceOpts } from "./faces";
import { buildHair } from "./hair";
import { armSide, headTexture, legSide, torsoFront, torsoSide } from "./outfits";

const HEAD_PROFILE: [number, number][] = [[0, 0], [0.36, 0], [0.52, 0.06], [0.59, 0.18], [0.6, 0.3], [0.6, 0.92], [0.57, 1.06], [0.48, 1.16], [0.32, 1.2], [0, 1.2]];
let HEAD: THREE.BufferGeometry | null = null;
export const headGeometry = () => {
  if (HEAD) return HEAD;
  // phiStart = -PI puts u = 0.5 at the front (+Z); v is remapped to be linear in height
  HEAD = new THREE.LatheGeometry(HEAD_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 40, -Math.PI, Math.PI * 2);
  const pos = HEAD.getAttribute("position"), uv = HEAD.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setY(i, pos.getY(i) / 1.2);
  HEAD.computeVertexNormals();
  return HEAD;
};
const LIMB = new THREE.BoxGeometry(1, 2, 1);
const LEG = new THREE.BoxGeometry(0.975, 2, 1); // the two legs touch; a hairline gap reads as the seam
const TORSO = new THREE.BoxGeometry(2, 2, 1);
const ROUGH = 0.85; // avatars are matte: no visible specular in the reference
const mat = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: ROUGH, metalness: 0, ...o });
const d2r = Math.PI / 180;

export class Avatar {
  readonly root = new THREE.Group(); // place and yaw this
  private lean = new THREE.Group(); // torsoPitch + rootY
  private head = new THREE.Group();
  private shoulder: Record<"L" | "R", THREE.Group> = { L: new THREE.Group(), R: new THREE.Group() };
  private hip: Record<"L" | "R", THREE.Group> = { L: new THREE.Group(), R: new THREE.Group() };
  private headMat: THREE.MeshStandardMaterial;
  private expression = "";

  constructor(readonly def: CharacterDef, expression = "neutralTalk") {
    const { skin, outfit } = def;
    this.root.add(this.lean);
    const shadow = (m: THREE.Mesh) => { m.castShadow = true; m.receiveShadow = true; return m; };

    // torso material order: +x, -x, +y, -y, +z (front), -z
    const side = mat({ map: torsoSide(outfit.torso) }), top = mat({ color: outfit.torso.color });
    const torso = shadow(new THREE.Mesh(TORSO, [side, side, top, top, mat({ map: torsoFront(outfit.torso) }), side]));
    torso.position.y = 3;
    this.lean.add(torso);

    const armM = mat({ map: armSide(outfit, skin) }), armTop = mat({ color: outfit.sleeves?.color ?? outfit.torso.color }), hand = mat({ color: skin });
    const legM = mat({ map: legSide(outfit, skin) }), legTop = mat({ color: outfit.legs.color }), sole = mat({ color: outfit.legs.shoes ?? "#0c0a0e" });
    for (const s of ["L", "R"] as const) {
      const sx = s === "L" ? 1 : -1;
      // shoulder pivot at the top corner of the torso; the arm box hangs outside it
      this.shoulder[s].position.set(sx * 1, 4, 0);
      this.shoulder[s].rotation.order = "ZXY";
      const arm = shadow(new THREE.Mesh(LIMB, [armM, armM, armTop, hand, armM, armM]));
      arm.position.set(sx * 0.5, -1, 0);
      this.shoulder[s].add(arm);
      this.lean.add(this.shoulder[s]);
      this.hip[s].position.set(sx * 0.5, 2, 0);
      const leg = shadow(new THREE.Mesh(LEG, [legM, legM, legTop, sole, legM, legM]));
      leg.position.y = -1;
      this.hip[s].add(leg);
      if (outfit.legs.shoes?.toLowerCase() === "#e8629a") {
        // Chunky plush pink fuzzy bunny slippers! Unmistakable in wide shots, close-ups, and sprints.
        const pink = new THREE.MeshStandardMaterial({ color: "#f06aa2", roughness: 1.0, metalness: 0 });
        const trim = new THREE.MeshStandardMaterial({ color: "#ffd8ea", roughness: 1.0, metalness: 0 });
        const earIn = new THREE.MeshStandardMaterial({ color: "#ff9cc4", roughness: 1.0, metalness: 0 });
        const slSole = new THREE.MeshStandardMaterial({ color: "#78304c", roughness: 0.92 });
        const sl = new THREE.Group();
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.14, 1.56), slSole);
        base.position.set(0, -1.94, 0.24);
        const vamp = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), pink);
        vamp.scale.set(1.02, 0.58, 1.38);
        vamp.position.set(0, -1.72, 0.26);
        const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.16, 10, 18), trim);
        cuff.rotation.x = Math.PI / 2;
        cuff.scale.set(1.05, 1.12, 1);
        cuff.position.set(0, -1.66, -0.02);
        const pom = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), trim);
        pom.position.set(0, -1.74, -0.58);
        // Cute floppy bunny ears + inner pink pads right on top of each slipper!
        for (const ex of [-0.22, 0.22]) {
          const ear = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), pink);
          ear.scale.set(0.62, 1.5, 0.35);
          ear.position.set(ex, -1.36, 0.54);
          ear.rotation.set(0.55, ex * -0.4, ex * 0.65);
          const pad = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), earIn);
          pad.scale.set(0.55, 1.25, 0.2);
          pad.position.set(ex, -1.36, 0.58);
          pad.rotation.copy(ear.rotation);
          sl.add(ear, pad);
        }
        // Subtle fluffy nose pom-pom
        const nose = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), trim);
        nose.position.set(0, -1.68, 1.02);
        sl.add(base, vamp, cuff, pom, nose);
        sl.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
        this.hip[s].add(sl);
      }
      this.lean.add(this.hip[s]);
    }

    this.head.position.set(0, 3.96, 0);
    this.headMat = mat({ roughness: 0.7 });
    this.head.add(shadow(new THREE.Mesh(headGeometry(), this.headMat)));
    this.head.add(buildHair(def.hair.style, def.hair.color));
    this.lean.add(this.head);

    if (def.scarf) {
      // Milo's oversized knit scarf: thick neck wrap + fluttering front tail!
      const sMat = mat({ color: def.scarf, roughness: 0.98 });
      const sStripe = mat({ color: "#f6ecd4", roughness: 0.98 });
      const collar = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.24, 10, 22), sMat));
      collar.rotation.x = Math.PI / 2;
      collar.scale.set(1.12, 1.04, 1.15);
      collar.position.set(0, 3.95, 0.04);
      const tail = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.55, 0.18), sMat));
      tail.position.set(0.45, 3.22, 0.62);
      tail.rotation.set(-0.08, 0, -0.14);
      const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.2), sStripe);
      stripe1.position.set(0.48, 2.75, 0.66);
      stripe1.rotation.copy(tail.rotation);
      const stripe2 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.2), sStripe);
      stripe2.position.set(0.5, 2.52, 0.68);
      stripe2.rotation.copy(tail.rotation);
      this.lean.add(collar, tail, stripe1, stripe2);
    }

    this.setExpression(expression);
  }

  /** hide everything but the head (used by the expression sheet) */
  showOnlyHead() {
    for (const c of this.lean.children) c.visible = c === this.head;
  }

  /** swap the whole face decal (instant, as in the reference) */
  setExpression(name: string, opts?: FaceOpts) {
    const key = faceKey(name, opts);
    if (key === this.expression) return;
    this.expression = key;
    this.headMat.map = headTexture(this.def.skin, name, opts);
    this.headMat.needsUpdate = true;
  }

  /** apply a pose (degrees). Missing channels are 0 = rest. */
  setPose(p: Pose) {
    const v = (k: string) => p[k] ?? 0;
    for (const s of ["L", "R"] as const) {
      const sx = s === "L" ? 1 : -1;
      const pitch = v(`${s}.shoulderPitch`), roll = v(`${s}.shoulderRoll`);
      // roll always opens the arm outward, whether it hangs down or points up
      this.shoulder[s].rotation.set(-pitch * d2r, v(`${s}.shoulderYaw`) * d2r, sx * roll * d2r * (Math.cos(pitch * d2r) >= 0 ? 1 : -1));
      this.hip[s].rotation.set(-v(`${s}.hipPitch`) * d2r, 0, sx * v(`${s}.hipRoll`) * d2r);
    }
    this.head.rotation.set(v("headPitch") * d2r, v("headYaw") * d2r, v("headRoll") * d2r, "YXZ");
    this.lean.rotation.set(v("torsoPitch") * d2r, v("torsoYaw") * d2r, v("torsoRoll") * d2r, "YXZ");
    const sy = 1 + v("squash");
    const sxz = 1 / Math.sqrt(Math.max(0.75, sy));
    this.lean.scale.set(sxz, sy, sxz);
    this.lean.position.set(v("rootX"), v("rootY"), v("rootZ"));
  }

  /** attachment point at the end of an arm (for held props and hand VFX) */
  handAnchor(s: "L" | "R") {
    const a = new THREE.Object3D();
    a.position.set((s === "L" ? 1 : -1) * 0.5, -2, 0);
    this.shoulder[s].add(a);
    return a;
  }
}

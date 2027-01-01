// Upgraded expressive animation clips with anticipation, overshoot, follow-through, torso twist/tilt,
// bouncy footfalls, and subtle squash-and-stretch. Every clip is pure and seekable as a function of local frame f.
import { evalTrack, Key } from "../core/ease";
import { Registry } from "../core/registry";

export type Pose = Record<string, number>;
export type Clip = { loop?: boolean; period?: number; tracks: Record<string, Key[]> };

export const clips = new Registry<Clip>("clip");
const both = (name: string, keys: Key[]) => ({ ["L." + name]: keys, ["R." + name]: keys });

clips.add("rest", { tracks: {} });

clips.add("shrugOut", {
  tracks: {
    ...both("shoulderRoll", [
      { f: 0, v: 0 }, { f: 2, v: 6, ease: "sine" }, { f: 5, v: 52, ease: "backOut" },
      { f: 10, v: 40, ease: "smooth" }, { f: 22, v: 44, ease: "sine" }, { f: 34, v: 36, ease: "settle" },
    ]),
    ...both("shoulderPitch", [
      { f: 0, v: 0 }, { f: 5, v: 24, ease: "backOut" }, { f: 14, v: 18, ease: "smooth" },
    ]),
    rootY: [{ f: 0, v: 0 }, { f: 2, v: -0.14, ease: "sine" }, { f: 5, v: 0.22, ease: "backOut" }, { f: 11, v: 0, ease: "smooth" }],
    squash: [{ f: 0, v: 0 }, { f: 2, v: -0.06, ease: "sine" }, { f: 5, v: 0.06, ease: "backOut" }, { f: 10, v: 0, ease: "smooth" }],
    torsoPitch: [{ f: 0, v: 0 }, { f: 2, v: 5, ease: "sine" }, { f: 5, v: -8, ease: "backOut" }, { f: 18, v: -4, ease: "smooth" }],
    headRoll: [{ f: 0, v: 0 }, { f: 5, v: 11, ease: "backOut" }, { f: 16, v: -6, ease: "smooth" }, { f: 28, v: 4, ease: "sine" }],
    headPitch: [{ f: 0, v: 0 }, { f: 5, v: -6, ease: "backOut" }, { f: 15, v: 2, ease: "smooth" }],
  },
});

clips.add("wave", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: -12, ease: "sine" }, { f: 5, v: 168, ease: "backOut" }, { f: 28, v: 162, ease: "sine" }, { f: 34, v: 0, ease: "smooth" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 5, v: 76, ease: "backOut" }, { f: 10, v: 20, ease: "sine" }, { f: 15, v: 76, ease: "sine" }, { f: 20, v: 20, ease: "sine" }, { f: 25, v: 76, ease: "sine" }, { f: 30, v: 26, ease: "sine" }, { f: 34, v: 0, ease: "smooth" }],
    "L.shoulderRoll": [{ f: 0, v: 0 }, { f: 5, v: 14, ease: "smooth" }, { f: 28, v: 14 }, { f: 34, v: 0, ease: "smooth" }],
    torsoRoll: [{ f: 0, v: 0 }, { f: 5, v: -7, ease: "backOut" }, { f: 12, v: 4, ease: "sine" }, { f: 20, v: -6, ease: "sine" }, { f: 28, v: 3, ease: "sine" }, { f: 34, v: 0, ease: "smooth" }],
    headRoll: [{ f: 0, v: 0 }, { f: 5, v: -10, ease: "backOut" }, { f: 15, v: 6, ease: "sine" }, { f: 25, v: -8, ease: "sine" }, { f: 34, v: 0, ease: "smooth" }],
    rootY: [{ f: 0, v: 0 }, { f: 4, v: 0.16, ease: "backOut" }, { f: 10, v: 0, ease: "sine" }, { f: 16, v: 0.12, ease: "sine" }, { f: 22, v: 0, ease: "sine" }],
    squash: [{ f: 0, v: 0 }, { f: 2, v: -0.05, ease: "sine" }, { f: 5, v: 0.05, ease: "backOut" }, { f: 11, v: 0, ease: "smooth" }],
  },
});

clips.add("handUpQuick", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: -10, ease: "sine" }, { f: 4, v: 128, ease: "backOut" }, { f: 10, v: 116, ease: "smooth" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 4, v: 20, ease: "backOut" }, { f: 12, v: 15, ease: "smooth" }],
    torsoYaw: [{ f: 0, v: 0 }, { f: 4, v: -10, ease: "backOut" }, { f: 14, v: -6, ease: "smooth" }],
    headPitch: [{ f: 0, v: 0 }, { f: 4, v: -8, ease: "backOut" }, { f: 14, v: -2, ease: "smooth" }],
    squash: [{ f: 0, v: 0 }, { f: 2, v: -0.04, ease: "sine" }, { f: 4, v: 0.05, ease: "backOut" }, { f: 9, v: 0, ease: "smooth" }],
  },
});

clips.add("pointUp", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: -14, ease: "sine" }, { f: 5, v: 152, ease: "backOut" }, { f: 9, v: 140, ease: "smooth" }, { f: 22, v: 142, ease: "sine" }, { f: 28, v: 0, ease: "smooth" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 5, v: 22, ease: "backOut" }, { f: 22, v: 18, ease: "smooth" }, { f: 28, v: 0, ease: "smooth" }],
    "L.shoulderRoll": [{ f: 0, v: 0 }, { f: 5, v: 12, ease: "smooth" }, { f: 22, v: 12 }, { f: 28, v: 0, ease: "smooth" }],
    torsoPitch: [{ f: 0, v: 0 }, { f: 2, v: 7, ease: "sine" }, { f: 5, v: -10, ease: "backOut" }, { f: 20, v: -6, ease: "smooth" }, { f: 28, v: 0, ease: "smooth" }],
    torsoYaw: [{ f: 0, v: 0 }, { f: 5, v: -14, ease: "backOut" }, { f: 22, v: -10, ease: "smooth" }, { f: 28, v: 0, ease: "smooth" }],
    headPitch: [{ f: 0, v: 0 }, { f: 5, v: -14, ease: "backOut" }, { f: 22, v: -10, ease: "smooth" }, { f: 28, v: 0, ease: "smooth" }],
    rootY: [{ f: 0, v: 0 }, { f: 2, v: -0.14, ease: "sine" }, { f: 5, v: 0.28, ease: "backOut" }, { f: 11, v: 0, ease: "smooth" }],
    squash: [{ f: 0, v: 0 }, { f: 2, v: -0.06, ease: "sine" }, { f: 5, v: 0.08, ease: "backOut" }, { f: 10, v: 0, ease: "smooth" }],
  },
});

clips.add("armsUp", {
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 2, v: -16, ease: "sine" }, { f: 4, v: 170, ease: "backOut" }, { f: 9, v: 158, ease: "smooth" }, { f: 14, v: 165, ease: "sine" }, { f: 19, v: 157, ease: "sine" }, { f: 25, v: 163, ease: "sine" }]),
    ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 4, v: 26, ease: "backOut" }, { f: 10, v: 20, ease: "smooth" }]),
    torsoPitch: [{ f: 0, v: 0 }, { f: 2, v: 8, ease: "sine" }, { f: 4, v: -12, ease: "backOut" }, { f: 10, v: -6, ease: "smooth" }],
    torsoRoll: [{ f: 0, v: 0 }, { f: 6, v: 4, ease: "sine" }, { f: 12, v: -4, ease: "sine" }, { f: 18, v: 3, ease: "sine" }, { f: 24, v: 0, ease: "sine" }],
    headPitch: [{ f: 0, v: 0 }, { f: 4, v: -12, ease: "backOut" }, { f: 10, v: -4, ease: "smooth" }],
    rootY: [{ f: 0, v: 0 }, { f: 2, v: -0.18, ease: "sine" }, { f: 5, v: 0.52, ease: "backOut" }, { f: 11, v: 0, ease: "smooth" }],
    squash: [{ f: 0, v: 0 }, { f: 2, v: -0.09, ease: "sine" }, { f: 5, v: 0.11, ease: "backOut" }, { f: 10, v: -0.05, ease: "sine" }, { f: 14, v: 0, ease: "smooth" }],
  },
});

clips.add("castForward", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 3, v: -38, ease: "sine" }, { f: 7, v: 106, ease: "backOut" }, { f: 12, v: 92, ease: "smooth" }],
    "L.shoulderPitch": [{ f: 0, v: 0 }, { f: 7, v: -28, ease: "smooth" }],
    torsoYaw: [{ f: 0, v: 0 }, { f: 3, v: 22, ease: "sine" }, { f: 7, v: -18, ease: "backOut" }, { f: 13, v: -10, ease: "smooth" }],
    torsoPitch: [{ f: 0, v: 0 }, { f: 3, v: -8, ease: "sine" }, { f: 7, v: 14, ease: "backOut" }, { f: 13, v: 6, ease: "smooth" }],
    rootY: [{ f: 0, v: 0 }, { f: 3, v: -0.12, ease: "sine" }, { f: 7, v: 0.14, ease: "backOut" }, { f: 12, v: 0, ease: "smooth" }],
  },
});

clips.add("castUpBoth", {
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 3, v: -16, ease: "sine" }, { f: 7, v: 162, ease: "backOut" }, { f: 14, v: 152, ease: "smooth" }]),
    ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 7, v: 30, ease: "backOut" }, { f: 15, v: 24, ease: "smooth" }]),
    torsoPitch: [{ f: 0, v: 0 }, { f: 3, v: 10, ease: "sine" }, { f: 7, v: -14, ease: "backOut" }, { f: 18, v: -8, ease: "smooth" }],
    headPitch: [{ f: 0, v: 0 }, { f: 7, v: -16, ease: "backOut" }, { f: 18, v: -8, ease: "smooth" }],
    rootY: [{ f: 0, v: 0 }, { f: 3, v: -0.18, ease: "sine" }, { f: 7, v: 0.36, ease: "backOut" }, { f: 14, v: 0, ease: "smooth" }],
    squash: [{ f: 0, v: 0 }, { f: 3, v: -0.07, ease: "sine" }, { f: 7, v: 0.08, ease: "backOut" }, { f: 14, v: 0, ease: "smooth" }],
  },
});

clips.add("reachForward", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: -12, ease: "sine" }, { f: 5, v: 76, ease: "backOut" }, { f: 12, v: 64, ease: "smooth" }],
    "L.shoulderPitch": [{ f: 0, v: 0 }, { f: 5, v: -16, ease: "smooth" }],
    torsoPitch: [{ f: 0, v: 0 }, { f: 5, v: 12, ease: "backOut" }, { f: 14, v: 8, ease: "smooth" }],
    torsoYaw: [{ f: 0, v: 0 }, { f: 5, v: -14, ease: "backOut" }, { f: 14, v: -8, ease: "smooth" }],
    headPitch: [{ f: 0, v: 0 }, { f: 5, v: 8, ease: "smooth" }],
  },
});

clips.add("presentPlate", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 3, v: -10, ease: "sine" }, { f: 9, v: 92, ease: "backOut" }, { f: 16, v: 82, ease: "smooth" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 9, v: 14, ease: "backOut" }],
    torsoYaw: [{ f: 0, v: 0 }, { f: 9, v: -12, ease: "smooth" }],
    headRoll: [{ f: 0, v: 0 }, { f: 9, v: -6, ease: "smooth" }],
    headPitch: [{ f: 0, v: 0 }, { f: 9, v: 6, ease: "smooth" }],
  },
});

clips.add("cheerLoop", {
  loop: true, period: 14,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: 146 }, { f: 7, v: 180, ease: "sine" }, { f: 14, v: 146, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 180 }, { f: 7, v: 146, ease: "sine" }, { f: 14, v: 180, ease: "sine" }],
    "L.shoulderRoll": [{ f: 0, v: 18 }, { f: 7, v: 32, ease: "sine" }, { f: 14, v: 18, ease: "sine" }],
    "R.shoulderRoll": [{ f: 0, v: 32 }, { f: 7, v: 18, ease: "sine" }, { f: 14, v: 32, ease: "sine" }],
    torsoRoll: [{ f: 0, v: -6 }, { f: 7, v: 6, ease: "sine" }, { f: 14, v: -6, ease: "sine" }],
    headRoll: [{ f: 0, v: 8 }, { f: 7, v: -8, ease: "sine" }, { f: 14, v: 8, ease: "sine" }],
    headPitch: [{ f: 0, v: -6 }, { f: 3.5, v: -12, ease: "sine" }, { f: 7, v: -6, ease: "sine" }, { f: 10.5, v: -12, ease: "sine" }, { f: 14, v: -6, ease: "sine" }],
    rootY: [{ f: 0, v: 0 }, { f: 3.5, v: 0.42, ease: "easeOutQuad" }, { f: 7, v: 0, ease: "easeInQuad" }, { f: 10.5, v: 0.42, ease: "easeOutQuad" }, { f: 14, v: 0, ease: "easeInQuad" }],
    squash: [{ f: 0, v: -0.05 }, { f: 3.5, v: 0.06, ease: "sine" }, { f: 7, v: -0.05, ease: "sine" }, { f: 10.5, v: 0.06, ease: "sine" }, { f: 14, v: -0.05, ease: "sine" }],
  },
});

clips.add("walk", {
  loop: true, period: 18,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: -38 }, { f: 9, v: 38, ease: "sine" }, { f: 18, v: -38, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 38 }, { f: 9, v: -38, ease: "sine" }, { f: 18, v: 38, ease: "sine" }],
    ...both("shoulderRoll", [{ f: 0, v: 6 }]),
    "L.hipPitch": [{ f: 0, v: 40 }, { f: 9, v: -40, ease: "sine" }, { f: 18, v: 40, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -40 }, { f: 9, v: 40, ease: "sine" }, { f: 18, v: -40, ease: "sine" }],
    torsoPitch: [{ f: 0, v: 5 }, { f: 4.5, v: 8, ease: "sine" }, { f: 9, v: 5, ease: "sine" }, { f: 13.5, v: 8, ease: "sine" }, { f: 18, v: 5, ease: "sine" }],
    torsoYaw: [{ f: 0, v: 8 }, { f: 9, v: -8, ease: "sine" }, { f: 18, v: 8, ease: "sine" }],
    torsoRoll: [{ f: 0, v: -3 }, { f: 9, v: 3, ease: "sine" }, { f: 18, v: -3, ease: "sine" }],
    headYaw: [{ f: 0, v: -6 }, { f: 9, v: 6, ease: "sine" }, { f: 18, v: -6, ease: "sine" }],
    rootY: [{ f: 0, v: 0 }, { f: 4.5, v: 0.16, ease: "sine" }, { f: 9, v: 0, ease: "sine" }, { f: 13.5, v: 0.16, ease: "sine" }, { f: 18, v: 0, ease: "sine" }],
  },
});

clips.add("runLeaning", {
  loop: true, period: 10,
  tracks: {
    torsoPitch: [{ f: 0, v: 18 }, { f: 2.5, v: 26, ease: "sine" }, { f: 5, v: 18, ease: "sine" }, { f: 7.5, v: 26, ease: "sine" }, { f: 10, v: 18, ease: "sine" }],
    torsoYaw: [{ f: 0, v: 15 }, { f: 5, v: -15, ease: "sine" }, { f: 10, v: 15, ease: "sine" }],
    torsoRoll: [{ f: 0, v: -6 }, { f: 5, v: 6, ease: "sine" }, { f: 10, v: -6, ease: "sine" }],
    headPitch: [{ f: 0, v: -16 }, { f: 2.5, v: -22, ease: "sine" }, { f: 5, v: -16, ease: "sine" }, { f: 7.5, v: -22, ease: "sine" }, { f: 10, v: -16, ease: "sine" }],
    headYaw: [{ f: 0, v: -11 }, { f: 5, v: 11, ease: "sine" }, { f: 10, v: -11, ease: "sine" }],
    "L.shoulderPitch": [{ f: 0, v: -76 }, { f: 5, v: 62, ease: "sine" }, { f: 10, v: -76, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 62 }, { f: 5, v: -76, ease: "sine" }, { f: 10, v: 62, ease: "sine" }],
    ...both("shoulderRoll", [{ f: 0, v: 16 }]),
    "L.hipPitch": [{ f: 0, v: 70 }, { f: 5, v: -66, ease: "sine" }, { f: 10, v: 70, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -66 }, { f: 5, v: 70, ease: "sine" }, { f: 10, v: -66, ease: "sine" }],
    rootY: [{ f: 0, v: 0 }, { f: 2.5, v: 0.44, ease: "easeOutQuad" }, { f: 5, v: 0, ease: "easeInQuad" }, { f: 7.5, v: 0.44, ease: "easeOutQuad" }, { f: 10, v: 0, ease: "easeInQuad" }],
    squash: [{ f: 0, v: -0.07 }, { f: 2.5, v: 0.08, ease: "sine" }, { f: 5, v: -0.07, ease: "sine" }, { f: 7.5, v: 0.08, ease: "sine" }, { f: 10, v: -0.07, ease: "sine" }],
  },
});

// ---- Expressive custom acting clips ----

clips.add("panicFlail", {
  loop: true, period: 10,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: 138 }, { f: 5, v: 185, ease: "sine" }, { f: 10, v: 138, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 185 }, { f: 5, v: 138, ease: "sine" }, { f: 10, v: 185, ease: "sine" }],
    "L.shoulderRoll": [{ f: 0, v: 24 }, { f: 5, v: 68, ease: "sine" }, { f: 10, v: 24, ease: "sine" }],
    "R.shoulderRoll": [{ f: 0, v: 68 }, { f: 5, v: 24, ease: "sine" }, { f: 10, v: 68, ease: "sine" }],
    torsoRoll: [{ f: 0, v: -9 }, { f: 5, v: 9, ease: "sine" }, { f: 10, v: -9, ease: "sine" }],
    headRoll: [{ f: 0, v: 11 }, { f: 5, v: -11, ease: "sine" }, { f: 10, v: 11, ease: "sine" }],
    headYaw: [{ f: 0, v: -10 }, { f: 5, v: 10, ease: "sine" }, { f: 10, v: -10, ease: "sine" }],
    rootY: [{ f: 0, v: 0 }, { f: 2.5, v: 0.28, ease: "sine" }, { f: 5, v: 0, ease: "sine" }, { f: 7.5, v: 0.28, ease: "sine" }, { f: 10, v: 0, ease: "sine" }],
  },
});

clips.add("laughBounce", {
  loop: true, period: 10,
  tracks: {
    torsoPitch: [{ f: 0, v: -14 }, { f: 5, v: -4, ease: "sine" }, { f: 10, v: -14, ease: "sine" }],
    headPitch: [{ f: 0, v: -18 }, { f: 5, v: -6, ease: "sine" }, { f: 10, v: -18, ease: "sine" }],
    "L.shoulderRoll": [{ f: 0, v: 22 }, { f: 5, v: 36, ease: "sine" }, { f: 10, v: 22, ease: "sine" }],
    "R.shoulderRoll": [{ f: 0, v: 22 }, { f: 5, v: 36, ease: "sine" }, { f: 10, v: 22, ease: "sine" }],
    "L.shoulderPitch": [{ f: 0, v: 18 }, { f: 5, v: 42, ease: "sine" }, { f: 10, v: 18, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 42 }, { f: 5, v: 18, ease: "sine" }, { f: 10, v: 42, ease: "sine" }],
    rootY: [{ f: 0, v: 0 }, { f: 5, v: 0.24, ease: "sine" }, { f: 10, v: 0, ease: "sine" }],
    squash: [{ f: 0, v: -0.04 }, { f: 5, v: 0.05, ease: "sine" }, { f: 10, v: -0.04, ease: "sine" }],
  },
});

clips.add("tripFall", {
  tracks: {
    torsoPitch: [{ f: 0, v: 0 }, { f: 4, v: -10, ease: "sine" }, { f: 9, v: 36, ease: "backOut" }, { f: 18, v: 18, ease: "smooth" }, { f: 28, v: 6, ease: "smooth" }],
    "L.shoulderPitch": [{ f: 0, v: 0 }, { f: 4, v: 90, ease: "snap" }, { f: 9, v: 165, ease: "backOut" }, { f: 20, v: 110, ease: "smooth" }],
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 4, v: 120, ease: "snap" }, { f: 9, v: 155, ease: "backOut" }, { f: 20, v: 120, ease: "smooth" }],
    ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 9, v: 44, ease: "backOut" }, { f: 22, v: 26, ease: "smooth" }]),
    "L.hipPitch": [{ f: 0, v: 0 }, { f: 6, v: 58, ease: "backOut" }, { f: 16, v: -20, ease: "smooth" }],
    "R.hipPitch": [{ f: 0, v: 0 }, { f: 6, v: -44, ease: "backOut" }, { f: 16, v: 14, ease: "smooth" }],
    rootY: [{ f: 0, v: 0 }, { f: 5, v: 0.56, ease: "backOut" }, { f: 10, v: -0.25, ease: "easeInQuad" }, { f: 16, v: 0.14, ease: "backOut" }, { f: 24, v: 0, ease: "smooth" }],
    squash: [{ f: 0, v: 0 }, { f: 5, v: 0.08, ease: "sine" }, { f: 10, v: -0.10, ease: "snap" }, { f: 16, v: 0, ease: "smooth" }],
    torsoRoll: [{ f: 0, v: 0 }, { f: 9, v: 16, ease: "backOut" }, { f: 22, v: -4, ease: "smooth" }],
  },
});

clips.add("dragonCough", {
  tracks: {
    torsoPitch: [{ f: 0, v: 0 }, { f: 5, v: -18, ease: "sine" }, { f: 8, v: 26, ease: "backOut" }, { f: 15, v: 10, ease: "smooth" }, { f: 20, v: 22, ease: "backOut" }, { f: 28, v: 6, ease: "smooth" }],
    headPitch: [{ f: 0, v: 0 }, { f: 5, v: -18, ease: "sine" }, { f: 8, v: 16, ease: "backOut" }, { f: 15, v: 4, ease: "smooth" }, { f: 20, v: 14, ease: "backOut" }],
    ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 5, v: 28, ease: "sine" }, { f: 8, v: 152, ease: "backOut" }, { f: 16, v: 120, ease: "smooth" }, { f: 22, v: 148, ease: "backOut" }]),
    ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 8, v: 36, ease: "backOut" }, { f: 18, v: 22, ease: "smooth" }]),
    rootY: [{ f: 0, v: 0 }, { f: 5, v: 0.14, ease: "sine" }, { f: 8, v: -0.22, ease: "snap" }, { f: 13, v: 0.24, ease: "backOut" }, { f: 20, v: -0.1, ease: "sine" }, { f: 26, v: 0, ease: "smooth" }],
    squash: [{ f: 0, v: 0 }, { f: 5, v: 0.06, ease: "sine" }, { f: 8, v: -0.10, ease: "snap" }, { f: 14, v: 0.05, ease: "smooth" }, { f: 22, v: 0, ease: "smooth" }],
  },
});

clips.add("pointDown", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 4, v: 48, ease: "backOut" }, { f: 14, v: 42, ease: "smooth" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 4, v: 16, ease: "backOut" }],
    torsoPitch: [{ f: 0, v: 0 }, { f: 4, v: 16, ease: "backOut" }, { f: 16, v: 12, ease: "smooth" }],
    headPitch: [{ f: 0, v: 0 }, { f: 4, v: 18, ease: "backOut" }, { f: 16, v: 14, ease: "smooth" }],
    torsoYaw: [{ f: 0, v: 0 }, { f: 4, v: -12, ease: "backOut" }],
  },
});

clips.add("wishShiver", {
  loop: true, period: 6,
  tracks: {
    ...both("shoulderPitch", [{ f: 0, v: 64 }, { f: 3, v: 70, ease: "sine" }, { f: 6, v: 64, ease: "sine" }]),
    ...both("shoulderRoll", [{ f: 0, v: -8 }, { f: 3, v: -2, ease: "sine" }, { f: 6, v: -8, ease: "sine" }]),
    headYaw: [{ f: 0, v: -4 }, { f: 1.5, v: 4, ease: "sine" }, { f: 3, v: -4, ease: "sine" }, { f: 4.5, v: 4, ease: "sine" }, { f: 6, v: -4, ease: "sine" }],
    torsoRoll: [{ f: 0, v: -2.5 }, { f: 3, v: 2.5, ease: "sine" }, { f: 6, v: -2.5, ease: "sine" }],
    rootX: [{ f: 0, v: -0.05 }, { f: 1.5, v: 0.05 }, { f: 3, v: -0.05 }, { f: 4.5, v: 0.05 }, { f: 6, v: -0.05 }],
    squash: [{ f: 0, v: -0.03 }, { f: 3, v: 0.03, ease: "sine" }, { f: 6, v: -0.03, ease: "sine" }],
  },
});

/** pose of a clip at local frame f (frames since the clip started). Pure and seekable. */
export const evalClip = (id: string, f: number): Pose => {
  const c = clips.get(id);
  const lf = c.loop && c.period ? ((f % c.period) + c.period) % c.period : f;
  const pose: Pose = {};
  for (const [name, keys] of Object.entries(c.tracks)) pose[name] = evalTrack(keys, lf);
  return pose;
};

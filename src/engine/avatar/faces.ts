// Exact classic Roblox faces from the user's attached sheet (all 22 verbatim sprites).
// Zero synthetic eyes, mouths, blush, or nose overlays are drawn over these textures.
import { getExactFaceImage, isExactFace } from "./exactFaces";

export type Mouth = "smallD" | "bigD" | "frown" | "dash" | "smirk" | "grit" | "teethGrid" | "zigzag" | "smileU" | "wideU" | "o" | "scream" | "wavy";
export type FaceOpts = { mouth?: Mouth; blink?: boolean; look?: [number, number]; talkFace?: string; noBlink?: boolean };

export const faceKey = (name: string, o?: FaceOpts) =>
  name + (o?.talkFace ? "_t:" + o.talkFace : "") + (o?.blink ? "_b" : "");

/** Map every legacy expression name AND every exact sheet name directly to one of the 22 exact sprites. */
export const EXACT_FACE_ALIAS: Record<string, string> = {
  // All 22 exact names (verbatim sheet order)
  absolutely_shocked: "absolutely_shocked",
  alright: "alright",
  bored: "bored",
  chill: "chill",
  furious_george: "furious_george",
  gigglypuff: "gigglypuff",
  glee: "glee",
  grr: "grr",
  happy_d: "happy_d",
  hilarious: "hilarious",
  i_am_not_amused: "i_am_not_amused",
  laughing_fun: "laughing_fun",
  not_amused_2: "not_amused_2",
  prankster: "prankster",
  shocked: "shocked",
  silly_fun: "silly_fun",
  singing: "singing",
  skeptic: "skeptic",
  smile: "smile",
  smug: "smug",
  stare: "stare",
  xd: "xd",

  // Legacy aliases mapped strictly onto the 22 exact sprites (so crowds/existing code use them verbatim)
  neutralTalk: "alright",
  laugh: "laughing_fun",
  bigHappy: "happy_d",
  angryTalk: "furious_george",
  angryFrown: "i_am_not_amused",
  hollowShock: "shocked",
  deadpan: "bored",
  blank: "stare",
  worried: "absolutely_shocked",
  disgust: "not_amused_2",
  scream: "shocked",
  nervous: "skeptic",
  grittedAngry: "grr",
  happyArcs: "glee",
  dotSmile: "smile",
  eyesClosedTalk: "singing",
  mouthSmall: "chill",
};

/** Validated expression registry containing all 22 exact faces plus legacy aliases. */
export const EXPRESSIONS: Record<string, string> = { ...EXACT_FACE_ALIAS };

/** Sheet display list in exact 1..22 order for FaceSheet. */
export const EXACT_SHEET_FACES: string[] = [
  "absolutely_shocked", "alright", "bored", "chill", "furious_george",
  "gigglypuff", "glee", "grr", "happy_d", "hilarious",
  "i_am_not_amused", "laughing_fun", "not_amused_2", "prankster", "shocked",
  "silly_fun", "singing", "skeptic", "smile", "smug",
  "stare", "xd",
];

/** Exact-sprite blink swap (uses ONLY the user's closed-eye sprites). */
export const BLINK_SWAP: Record<string, string> = {
  alright: "singing",
  smile: "glee",
  chill: "singing",
  stare: "singing",
  happy_d: "glee",
  silly_fun: "glee",
  skeptic: "singing",
  absolutely_shocked: "singing",
  shocked: "singing",
};

/** Exact-sprite talking pairs (alternates strictly between exact user sprites while speaking). */
export const TALK_PAIRS: Record<string, string[]> = {
  alright: ["alright", "happy_d"],
  smile: ["smile", "happy_d"],
  chill: ["chill", "silly_fun"],
  happy_d: ["happy_d", "laughing_fun"],
  gigglypuff: ["gigglypuff", "silly_fun"],
  silly_fun: ["silly_fun", "prankster"],
  glee: ["glee", "hilarious"],
  hilarious: ["hilarious", "laughing_fun"],
  laughing_fun: ["laughing_fun", "hilarious"],
  prankster: ["prankster", "xd"],
  xd: ["xd", "happy_d"],
  smug: ["smug", "skeptic"],
  skeptic: ["skeptic", "alright"],
  bored: ["bored", "not_amused_2"],
  not_amused_2: ["not_amused_2", "bored"],
  i_am_not_amused: ["i_am_not_amused", "furious_george"],
  furious_george: ["furious_george", "grr"],
  grr: ["grr", "furious_george"],
  shocked: ["shocked", "absolutely_shocked"],
  absolutely_shocked: ["absolutely_shocked", "shocked"],
  singing: ["singing", "absolutely_shocked"],
  stare: ["stare", "not_amused_2"],
};

export const resolveExactFace = (name: string, opts?: FaceOpts): string => {
  if (opts?.talkFace && isExactFace(opts.talkFace)) return opts.talkFace;
  const base = EXACT_FACE_ALIAS[name];
  if (!base) throw new Error(`unknown expression "${name}". Known: ${Object.keys(EXACT_FACE_ALIAS).join(", ")}`);
  if (opts?.blink && !opts.noBlink && BLINK_SWAP[base]) return BLINK_SWAP[base];
  return base;
};

/** Draw the exact extracted face PNG verbatim onto a square canvas of side S (transparent background). */
export const drawFace = (g: CanvasRenderingContext2D, S: number, expressionName: string, opts: FaceOpts = {}) => {
  const exactName = resolveExactFace(expressionName, opts);
  const img = getExactFaceImage(exactName);
  if (!img) {
    throw new Error(`exact face image "${exactName}" not preloaded yet`);
  }
  // Uniform aspect-preserving scale so the exact classic Roblox decal sits prominently below hats/hair
  // and centered cleanly on the rounded head cylinder. Zero stretching or redrawing!
  const scale = 0.88;
  const dw = S * scale;
  const dh = S * scale;
  const dx = (S - dw) / 2;
  const dy = (S - dh) / 2 + S * 0.12;
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.drawImage(img, dx, dy, dw, dh);
};

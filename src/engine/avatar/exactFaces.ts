// Loader and exact-pixel registry for the 22 user-provided classic Roblox face sprites.
// Every face is rendered verbatim from EXACT_FACE_DATA with zero synthetic redrawing, blush, or nose overlays.
import { EXACT_FACE_DATA } from "./exactFacesData";

export const EXACT_FACE_NAMES = Object.keys(EXACT_FACE_DATA);

const images = new Map<string, HTMLImageElement>();
let loadPromise: Promise<void> | null = null;

/** Decode all 22 exact face PNG data URIs once before rendering any frame. */
export const preloadExactFaces = (): Promise<void> => {
  if (loadPromise) return loadPromise;
  loadPromise = Promise.all(
    EXACT_FACE_NAMES.map(
      (name) =>
        new Promise<void>((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            images.set(name, img);
            resolve();
          };
          img.onerror = (err) => reject(new Error(`failed to load exact face "${name}": ${err}`));
          img.src = EXACT_FACE_DATA[name];
        }),
    ),
  ).then(() => undefined);
  return loadPromise;
};

export const getExactFaceImage = (name: string): HTMLImageElement | null => images.get(name) ?? null;

export const isExactFace = (name: string): boolean => Object.prototype.hasOwnProperty.call(EXACT_FACE_DATA, name);

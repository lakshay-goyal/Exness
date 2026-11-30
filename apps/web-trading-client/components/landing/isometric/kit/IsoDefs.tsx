import type { ReactElement } from 'react';

/* ------------------------------------------------------------------
 * Lighting model (keep every illustration consistent):
 *  - Key light from the upper-left/back, so the top face is brightest,
 *    the front-left face is mid and the front-right face is darkest.
 *  - Shadows are cast toward the front-right (+x, slightly +y) and every
 *    object resting on the floor gets a tight ambient-occlusion contact.
 *  - Edges are never outlined uniformly: only the bevelled front edges of a
 *    top face catch a specular highlight, back edges get a faint rim light.
 * ------------------------------------------------------------------ */

/** Shadow offset (world units) per unit of object height. */
export const SHADOW_DIR: readonly [number, number] = [0.62, 0.22];

/** Gradients + filters every illustration relies on. */
export function IsoDefs({ u }: { u: string }): ReactElement {
  return (
    <defs>
      {/* top faces: brighter toward the back corner (closest to the light) */}
      <linearGradient id={`${u}-top`} x1="0.15" y1="0" x2="0.85" y2="1">
        <stop offset="0" stopColor="#4a4a55" />
        <stop offset="0.55" stopColor="#363640" />
        <stop offset="1" stopColor="#2a2a32" />
      </linearGradient>
      <linearGradient id={`${u}-top-lit`} x1="0.15" y1="0" x2="0.85" y2="1">
        <stop offset="0" stopColor="#62626f" />
        <stop offset="0.5" stopColor="#474753" />
        <stop offset="1" stopColor="#34343d" />
      </linearGradient>
      {/* front-left faces: light falls off downward, AO pools at the base */}
      <linearGradient id={`${u}-left`} x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0" stopColor="#2f2f37" />
        <stop offset="0.65" stopColor="#212127" />
        <stop offset="1" stopColor="#141418" />
      </linearGradient>
      {/* front-right faces: in shade, faint bounce light near the top edge */}
      <linearGradient id={`${u}-right`} x1="0" y1="0" x2="-0.15" y2="1">
        <stop offset="0" stopColor="#1f1f25" />
        <stop offset="0.25" stopColor="#18181d" />
        <stop offset="1" stopColor="#0c0c0f" />
      </linearGradient>
      {/* cylinder wall: key light on the left, specular band, dark core, rim bounce */}
      <linearGradient id={`${u}-cyl`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#26262d" />
        <stop offset="0.16" stopColor="#3b3b45" />
        <stop offset="0.3" stopColor="#2b2b33" />
        <stop offset="0.7" stopColor="#141418" />
        <stop offset="0.93" stopColor="#0e0e11" />
        <stop offset="1" stopColor="#1b1b21" />
      </linearGradient>
      <linearGradient id={`${u}-cyl-ao`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.55" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.45" />
      </linearGradient>
      <radialGradient id={`${u}-disc`} cx="0.38" cy="0.3" r="0.85">
        <stop offset="0" stopColor="#4d4d58" />
        <stop offset="0.6" stopColor="#34343d" />
        <stop offset="1" stopColor="#26262d" />
      </radialGradient>
      <linearGradient id={`${u}-floor`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#1c1c22" />
        <stop offset="1" stopColor="#0f0f13" />
      </linearGradient>
      <radialGradient id={`${u}-floor-fade`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.045" />
        <stop offset="0.6" stopColor="#ffffff" stopOpacity="0.018" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-floor-fade-mask`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0.2" stopColor="#fff" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-glow`}>
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.14" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-violet`}>
        <stop offset="0" stopColor="#8b5cf6" stopOpacity="0.22" />
        <stop offset="0.5" stopColor="#8b5cf6" stopOpacity="0.07" />
        <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-emerald`}>
        <stop offset="0" stopColor="#34d399" stopOpacity="0.24" />
        <stop offset="0.5" stopColor="#34d399" stopOpacity="0.07" />
        <stop offset="1" stopColor="#34d399" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-rose`}>
        <stop offset="0" stopColor="#f43f5e" stopOpacity="0.22" />
        <stop offset="0.5" stopColor="#f43f5e" stopOpacity="0.06" />
        <stop offset="1" stopColor="#f43f5e" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-shadow`}>
        <stop offset="0" stopColor="#000" stopOpacity="0.7" />
        <stop offset="0.55" stopColor="#000" stopOpacity="0.3" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-ao`}>
        <stop offset="0.6" stopColor="#000" stopOpacity="0.85" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${u}-chip`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#25252c" stopOpacity="0.96" />
        <stop offset="1" stopColor="#141418" stopOpacity="0.96" />
      </linearGradient>
      <filter id={`${u}-blur`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
      <filter id={`${u}-soft`} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="4" />
      </filter>
      <filter id={`${u}-tight`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="1.4" />
      </filter>
      <filter id={`${u}-bloom`} x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="1.6" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

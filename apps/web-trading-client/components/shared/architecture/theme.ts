/* ------------------------------------------------------------------
 * System topology, redrawn from the project's architecture sketch
 * (public/ExnessArchitecture.png). Coordinates live in a 1240×800
 * viewBox and keep the sketch's layout: FrontEnd top-left, the
 * BidAsk WS cluster top-centre, the market-data pipeline on the right,
 * Backend in the middle and the Engine / persistence path below it.
 * ------------------------------------------------------------------ */

export const MONO = 'var(--font-mono-face), ui-monospace, monospace';

export const TONE = {
  service: { stroke: 'rgb(255 255 255 / 0.16)', fill: 'url(#arch-node)', text: '#fafafa' },
  hot: { stroke: 'rgb(255 255 255 / 0.36)', fill: 'url(#arch-node-hot)', text: '#ffffff' },
  queue: { stroke: 'rgb(255 255 255 / 0.14)', fill: '#0f0f13', text: '#c4c4cc' },
  warm: { stroke: 'rgb(251 191 36 / 0.38)', fill: 'rgb(251 191 36 / 0.07)', text: '#fcd34d' },
  store: { stroke: 'rgb(52 211 153 / 0.45)', fill: 'rgb(52 211 153 / 0.07)', text: '#a7f3d0' },
  worker: { stroke: 'rgb(251 191 36 / 0.34)', fill: 'rgb(251 191 36 / 0.05)', text: '#fde68a' },
  snapshot: { stroke: 'rgb(251 113 133 / 0.5)', fill: 'rgb(251 113 133 / 0.09)', text: '#fecdd3' },
  external: { stroke: 'rgb(255 255 255 / 0.3)', fill: '#0c0c10', text: '#e4e4e7' },
} as const;

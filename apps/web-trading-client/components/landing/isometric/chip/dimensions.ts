/* ------------------------------------------------------------------
 * Secure auth: a QFP security chip soldered to a PCB section, with an
 * integrated heat spreader (IHS) and a machined padlock hovering over it.
 * Colour is only used where something is emissive: signal pulses on the
 * traces, the status LED and the lock's armed indicator.
 * ------------------------------------------------------------------ */

export const BOARD = 62;

// PCB half-size
export const BOARD_H = 5;

export const PKG = 34;

// package substrate half-size

export const PKG_H = 3;

export const IHS = 26;

// heat-spreader half-size
export const IHS_Z = BOARD_H + PKG_H;

export const IHS_H = 5;

export const IHS_TOP = IHS_Z + IHS_H;

export const LEAD_LEN = 6;

export const PINS = [-24, -16, -8, 0, 8, 16, 24];

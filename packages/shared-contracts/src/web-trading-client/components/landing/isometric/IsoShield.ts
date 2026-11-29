export type V3 = readonly [number, number, number];

export type P2 = readonly [number, number];

export type RGB = readonly [number, number, number];

export interface Mat {
  c: RGB;
  amb?: number;
  kd?: number;
  ks?: number;
  shin?: number;
}

export interface Face {
  p: V3[];
  fill: string;
  d: number;
}

export interface Extruded {
  sides: Face[];
  cap: V3[];
  near: string;
  far: string;
}

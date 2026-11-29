export type LonLat = readonly [lon: number, lat: number];

export interface Dot {
  x: number;
  y: number;
  r: number;
  o: number;
}

export type Layout = 'tall' | 'wide';

export type Vec3 = readonly [x: number, y: number, z: number];

export type Vec2 = readonly [x: number, y: number];

export interface PrismSpec {
  x: number;
  y: number;
  z?: number;
  /** extent along +x */
  w: number;
  /** extent along +y */
  d: number;
  /** extent along +z */
  h: number;
}

export interface PrismFaces {
  top: string;
  left: string;
  right: string;
  /** Silhouette (useful for shadows / clip paths). */
  outline: string;
}

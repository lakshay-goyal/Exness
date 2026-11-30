import type {
  CSSVars,
  Tone,
} from '@repo/shared-contracts/web-trading-client/components/landing/isometric/IsoKit';
import type { ReactElement, ReactNode } from 'react';

import { iso, prism, type PrismSpec, pts } from '../isometric';
import { CastShadow } from './CastShadow';

/** Shaded axis-aligned box with bevelled, light-catching front edges. */
export function Prism({
  u,
  tone = 'default',
  topFill,
  edge,
  shadow,
  className,
  style,
  children,
  ...spec
}: PrismSpec & {
  u: string;
  tone?: Tone;
  topFill?: string;
  /** Rim-light colour for the back edges of the top face. */
  edge?: string;
  /** Cast + contact shadow. Defaults to true for boxes resting on z = 0. */
  shadow?: boolean;
  className?: string;
  style?: CSSVars;
  /** Extra decoration drawn after the faces (labels, LEDs…). */
  children?: ReactNode;
}): ReactElement {
  const f = prism(spec);
  const { x, y, z = 0, w, d, h } = spec;
  const x2 = x + w;
  const y2 = y + d;
  const z2 = z + h;
  const top = topFill ?? (tone === 'lit' ? `url(#${u}-top-lit)` : `url(#${u}-top)`);
  const withShadow = shadow ?? z === 0;
  const spec2 = tone === 'lit' ? 0.42 : 0.3;
  const [cx1, cy1] = iso(x2, y2, z2);
  const [cx2, cy2] = iso(x2, y2, z);
  return (
    <g className={className} style={style}>
      {withShadow ? <CastShadow u={u} x={x} y={y} z={z} w={w} d={d} h={h} /> : null}
      <polygon points={f.left} fill={`url(#${u}-left)`} />
      <polygon points={f.right} fill={`url(#${u}-right)`} opacity={tone === 'dark' ? 0.85 : 1} />
      <polygon points={f.top} fill={top} />
      {/* faint rim light on the far edges */}
      <polyline
        points={pts([x, y2, z2], [x, y, z2], [x2, y, z2])}
        stroke={edge ?? 'rgba(255,255,255,0.07)'}
        strokeWidth={0.6}
        strokeLinejoin="round"
        fill="none"
      />
      {h > 2 ? (
        <>
          {/* bevelled vertical corner: catches a little light near the top */}
          <line
            x1={cx1}
            y1={cy1}
            x2={cx2}
            y2={cy2}
            stroke="rgba(255,255,255,0.07)"
            strokeWidth={0.6}
          />
          {/* hairline seam where the two shaded faces meet the floor */}
          <polyline
            points={pts([x, y2, z], [x2, y2, z], [x2, y, z])}
            stroke="rgba(0,0,0,0.5)"
            strokeWidth={0.8}
            fill="none"
          />
        </>
      ) : null}
      {/* specular bevel along the two near edges of the top face */}
      <polyline
        points={pts([x, y2, z2], [x2, y2, z2], [x2, y, z2])}
        stroke={`rgba(255,255,255,${spec2})`}
        strokeWidth={0.8}
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
      {children}
    </g>
  );
}

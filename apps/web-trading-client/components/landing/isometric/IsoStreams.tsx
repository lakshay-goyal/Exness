import { type ReactElement, type ReactNode, useId } from 'react';

import { Chip, type CSSVars, Cylinder, IsoSvg, Packet, Prism, PROFIT, VIOLET } from './IsoKit';
import { cleanId, iso, pathOf, planeMatrix, pts, type Vec3 } from './isometric';

function Face({
  plane,
  at,
  children,
}: {
  plane: 'top' | 'left' | 'right';
  at: Vec3;
  children: ReactNode;
}): ReactElement {
  return <g transform={planeMatrix(plane, at)}>{children}</g>;
}

/** Engraved panel seam: dark groove plus a lit lower lip. */
function Seam({ x, y, w, h }: { x: number; y: number; w: number; h: number }): ReactElement {
  return (
    <g fill="none">
      <rect x={x} y={y} width={w} height={h} rx={1} stroke="rgba(0,0,0,0.55)" strokeWidth={0.8} />
      <path
        d={`M${x + 1} ${y + h + 0.7} H${x + w - 0.5}`}
        stroke="rgba(255,255,255,0.07)"
        strokeWidth={0.6}
      />
    </g>
  );
}

function Led({
  u,
  x,
  y,
  color,
  delay = 0,
  dur = 2.6,
}: {
  u: string;
  x: number;
  y: number;
  color: string;
  delay?: number;
  dur?: number;
}): ReactElement {
  return (
    <g>
      <circle cx={x} cy={y} r={4.5} fill={color} opacity={0.12} filter={`url(#${u}-tight)`} />
      <circle
        cx={x}
        cy={y}
        r={1.1}
        fill={color}
        filter={`url(#${u}-bloom)`}
        className="iso-blink"
        style={{ '--delay': `${delay}s`, '--dur': `${dur}s` } as CSSVars}
      />
    </g>
  );
}

function Port({
  x,
  y,
  w = 5,
  h = 3,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
}): ReactElement {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={0.5} fill="#060608" />
      <path
        d={`M${x + 0.4} ${y + h + 0.5} H${x + w - 0.4}`}
        stroke="rgba(255,255,255,0.09)"
        strokeWidth={0.5}
      />
    </g>
  );
}

/** Recessed floor channel with a faint lit conductor. */
function Rail({ seg }: { seg: [Vec3, Vec3] }): ReactElement {
  const d = pathOf(seg);
  return (
    <g strokeLinecap="round">
      <path d={d} stroke="rgba(0,0,0,0.55)" strokeWidth={5} />
      <path d={d} stroke="rgba(255,255,255,0.05)" strokeWidth={3} transform="translate(0 0.8)" />
      <path d={d} stroke="rgba(255,255,255,0.18)" strokeWidth={0.7} />
    </g>
  );
}

// stream tray + entry geometry (world units)
const TX = 92; // tray half length along x
const TY = 17; // tray half depth along y
const TH = 6; // tray height
const SLOT = 22;
const EW = 8; // entry half width along x
const ED = 12; // entry half depth along y
const EH = 11;
const SLOTS = [-77, -55, -33, -11, 11, 33, 55, 77];
const CYCLE = 2.6; // seconds per append

const N = 18; // node half size
const PRODUCER: [number, number] = [-70, 82];
const WN = 13; // DBstorage worker half size
const WORKER: [number, number] = [62, -68];
const PG: [number, number] = [62, -108];
const PG_R = 13;

/**
 * Redis Streams (Upstash): the engine XADDs closed orders + user upserts onto
 * the tail of `stream:dbStorage`; entries advance one slot per append, and the
 * DBstorage worker XREADGROUPs them off the head, writes them to Postgres and
 * only then acks.
 */
export function IsoStreams({ className }: { className?: string }): ReactElement {
  const u = cleanId(useId());
  const [sdx, sdy] = iso(SLOT, 0, 0);
  const css = `
@keyframes ${u}-conv{0%,45%{transform:translate(0,0)}100%{transform:translate(${sdx}px,${sdy}px)}}
@keyframes ${u}-in{0%,45%{opacity:0;transform:translateY(-6px)}100%{opacity:1;transform:translateY(0)}}
@keyframes ${u}-out{0%,45%{opacity:1}100%{opacity:0}}
.${u}-conv{animation:${u}-conv ${CYCLE}s cubic-bezier(.6,0,.25,1) infinite}
.${u}-in{animation:${u}-in ${CYCLE}s cubic-bezier(.6,0,.25,1) infinite}
.${u}-out{animation:${u}-out ${CYCLE}s cubic-bezier(.6,0,.25,1) infinite}`;

  const inRail: [Vec3, Vec3] = [
    [PRODUCER[0], PRODUCER[1] - N - 2, 0],
    [PRODUCER[0], TY + 2, 0],
  ];
  const outRail: [Vec3, Vec3] = [
    [WORKER[0], -TY - 2, 0],
    [WORKER[0], WORKER[1] + WN + 2, 0],
  ];
  const pgRail: [Vec3, Vec3] = [
    [WORKER[0], WORKER[1] - WN - 1, 0],
    [PG[0], PG[1] + PG_R + 1, 0],
  ];

  return (
    <IsoSvg
      u={u}
      viewBox="0 0 380 178"
      className={className}
      extraDefs={
        <>
          <style>{css}</style>
          <linearGradient id={`${u}-glass`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1d1b26" />
            <stop offset="1" stopColor="#0b0b0f" />
          </linearGradient>
        </>
      }
    >
      <g transform="translate(190 100)">
        {/* soft ground sheen */}
        <ellipse cx={0} cy={6} rx={180} ry={60} fill={`url(#${u}-floor-fade)`} />

        <Rail seg={inRail} />
        <Rail seg={outRail} />
        <Rail seg={pgRail} />

        {/* consumer side, behind the tray head: Postgres + the DBstorage worker */}
        <PgNode u={u} c={PG} />
        <WorkerNode u={u} c={WORKER} />

        {/* ---------- stream tray ---------- */}
        <Prism u={u} x={-TX} y={-TY} w={TX * 2} d={TY * 2} h={TH}>
          {/* recessed channel floor + inner back walls */}
          <polygon
            points={pts(
              [-TX + 3, -TY + 3, TH],
              [TX - 3, -TY + 3, TH],
              [TX - 3, TY - 3, TH],
              [-TX + 3, TY - 3, TH],
            )}
            fill="#101014"
          />
          <polygon
            points={pts(
              [-TX + 3, -TY + 3, TH],
              [TX - 3, -TY + 3, TH],
              [TX - 3, -TY + 3, TH - 2],
              [-TX + 3, -TY + 3, TH - 2],
            )}
            fill="#1c1c22"
          />
          <polygon
            points={pts(
              [-TX + 3, -TY + 3, TH],
              [-TX + 3, TY - 3, TH],
              [-TX + 3, TY - 3, TH - 2],
              [-TX + 3, -TY + 3, TH - 2],
            )}
            fill="#17171c"
          />
          {/* slot markings */}
          {SLOTS.map((sx) => (
            <path
              key={sx}
              d={pathOf([
                [sx - SLOT / 2, -TY + 4, TH - 1.9],
                [sx - SLOT / 2, TY - 4, TH - 1.9],
              ])}
              stroke="rgba(255,255,255,0.05)"
              strokeWidth={0.6}
            />
          ))}
          {/* write head (tail) + read head (head) light strips on the front-left face */}
          <path
            d={pathOf([
              [-TX + 4, TY, TH / 2],
              [-TX + 22, TY, TH / 2],
            ])}
            stroke={VIOLET}
            strokeWidth={1.1}
            strokeLinecap="round"
            filter={`url(#${u}-bloom)`}
          />
          <path
            d={pathOf([
              [TX - 22, TY, TH / 2],
              [TX - 4, TY, TH / 2],
            ])}
            stroke={PROFIT}
            strokeWidth={1.1}
            strokeLinecap="round"
            filter={`url(#${u}-bloom)`}
          />
          <path
            d={pathOf([
              [TX, TY - 4, TH / 2],
              [TX, -TY + 4, TH / 2],
            ])}
            stroke="rgba(0,0,0,0.5)"
            strokeWidth={1.2}
          />
        </Prism>
        {/* light spill of the strips onto the floor */}
        <polygon
          points={pts(
            [-TX + 2, TY + 1, 0],
            [-TX + 26, TY + 1, 0],
            [-TX + 26, TY + 12, 0],
            [-TX + 2, TY + 12, 0],
          )}
          fill={VIOLET}
          opacity={0.18}
          filter={`url(#${u}-soft)`}
        />
        <polygon
          points={pts(
            [TX - 26, TY + 1, 0],
            [TX - 2, TY + 1, 0],
            [TX - 2, TY + 12, 0],
            [TX - 26, TY + 12, 0],
          )}
          fill={PROFIT}
          opacity={0.14}
          filter={`url(#${u}-soft)`}
        />

        {/* entries, painted back (tail) to front (head) so they occlude correctly */}
        <g className={`${u}-conv`}>
          {[-SLOT + (SLOTS[0] ?? 0), ...SLOTS].map((sx, i) => {
            const cls = i === 0 ? `${u}-in` : i === SLOTS.length ? `${u}-out` : undefined;
            return (
              <g key={sx} className={cls}>
                <Entry u={u} cx={sx} seq={i} />
              </g>
            );
          })}
        </g>

        {/* producer (matching engine) sits in front of the tray tail */}
        <EngineNode u={u} c={PRODUCER} />

        {/* traffic */}
        <Packet
          u={u}
          r={1.6}
          from={iso(...inRail[0])}
          to={iso(...inRail[1])}
          dur={CYCLE}
          delay={-0.4}
          color={VIOLET}
        />
        <Packet
          u={u}
          r={1.6}
          from={iso(...outRail[0])}
          to={iso(...outRail[1])}
          dur={CYCLE}
          delay={0.9}
        />
        <Packet
          u={u}
          r={1.4}
          from={iso(...pgRail[0])}
          to={iso(...pgRail[1])}
          dur={CYCLE}
          delay={1.6}
          color={PROFIT}
        />

        <Chip
          u={u}
          at={[-104, -80]}
          accent={VIOLET}
          className="iso-float"
          style={{ '--lift': '-3px' }}
        >
          engine · XADD
        </Chip>
        <Chip
          u={u}
          at={[32, -50]}
          accent="#e4e4e7"
          className="iso-float"
          style={{ '--delay': '1.2s', '--lift': '-3px' }}
        >
          stream:dbStorage
        </Chip>
        <Chip
          u={u}
          at={[110, -82]}
          accent={PROFIT}
          className="iso-float"
          style={{ '--delay': '2.1s', '--lift': '-3px' }}
        >
          XREADGROUP · ack
        </Chip>
      </g>
    </IsoSvg>
  );
}

/** One stream entry: a small cartridge with an id stripe. */
function Entry({ u, cx, seq }: { u: string; cx: number; seq: number }): ReactElement {
  const x = cx - EW;
  const z = TH - 2;
  return (
    <Prism u={u} x={x} y={-ED} z={z} w={EW * 2} d={ED * 2} h={EH} tone="lit" shadow>
      <Face plane="left" at={[x, ED, z + EH]}>
        <Seam x={2} y={2} w={EW * 2 - 4} h={EH - 4} />
      </Face>
      <Face plane="right" at={[x + EW * 2, ED, z + EH]}>
        <path
          d={`M3 ${EH / 2} H${7 + ((seq * 5) % 11)}`}
          stroke="rgba(255,255,255,0.28)"
          strokeWidth={1}
          strokeLinecap="round"
        />
        <path
          d={`M3 ${EH / 2 + 2.6} H${6 + ((seq * 3) % 7)}`}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={0.8}
          strokeLinecap="round"
        />
      </Face>
      <Face plane="top" at={[x, -ED, z + EH]}>
        <rect
          x={3}
          y={3}
          width={EW * 2 - 6}
          height={ED * 2 - 6}
          rx={1.2}
          stroke="rgba(0,0,0,0.35)"
          strokeWidth={0.6}
          fill="none"
        />
      </Face>
    </Prism>
  );
}

/** DBstorage worker (consumer group member). */
function WorkerNode({ u, c }: { u: string; c: [number, number] }): ReactElement {
  const [cx, cy] = c;
  const h = 20;
  const x = cx - WN;
  const y = cy - WN;
  return (
    <g>
      <Prism u={u} x={x} y={y} w={WN * 2} d={WN * 2} h={h}>
        <Face plane="left" at={[x, cy + WN, h]}>
          <Seam x={2} y={2} w={WN * 2 - 4} h={h - 4} />
          {[0, 1, 2].map((k) => (
            <Port key={k} x={5 + k * 6.5} y={5} />
          ))}
          <g stroke="rgba(0,0,0,0.55)" strokeWidth={1}>
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <path key={k} d={`M${5.5 + k * 3.3} 11 V16`} />
            ))}
          </g>
        </Face>
        <Face plane="right" at={[x + WN * 2, cy + WN, h]}>
          <Seam x={2} y={2} w={WN * 2 - 4} h={h - 4} />
          <Led u={u} x={6} y={7} color={PROFIT} dur={1.9} />
          <Led u={u} x={10.5} y={7} color="#ffffff" delay={0.6} dur={2.7} />
        </Face>
      </Prism>
      <Prism u={u} x={x + 3} y={y + 3} z={h} w={WN * 2 - 6} d={WN * 2 - 6} h={2} tone="lit" />
    </g>
  );
}

/** PostgreSQL: a two-platter database cylinder. */
function PgNode({ u, c }: { u: string; c: [number, number] }): ReactElement {
  const [cx, cy] = c;
  return (
    <g>
      {[0, 1, 2].map((k) => {
        const z = k * 9;
        const [lx, ly] = iso(cx + PG_R * 0.62, cy + PG_R * 0.62, z + 4);
        return (
          <Cylinder key={k} u={u} x={cx} y={cy} z={z} r={PG_R} h={7.5} shadow={k === 0}>
            <circle
              cx={lx}
              cy={ly}
              r={3.2}
              fill={k === 2 ? PROFIT : '#ffffff'}
              opacity={0.1}
              filter={`url(#${u}-tight)`}
            />
            <circle
              cx={lx}
              cy={ly}
              r={0.9}
              fill={k === 2 ? PROFIT : '#ffffff'}
              filter={`url(#${u}-bloom)`}
              className="iso-blink"
              style={{ '--delay': `${k * 0.9}s`, '--dur': '3.2s' } as CSSVars}
            />
          </Cylinder>
        );
      })}
    </g>
  );
}

/** Matching engine (producer): two blades and a glass top with its core light. */
function EngineNode({ u, c }: { u: string; c: [number, number] }): ReactElement {
  const [cx, cy] = c;
  const x = cx - N;
  const y = cy - N;
  const tiers = [0, 1];
  const topZ = 4 + 2 * 14 + 2;
  return (
    <g>
      <Prism u={u} x={x - 3} y={y - 3} w={N * 2 + 6} d={N * 2 + 6} h={4} />
      {tiers.map((k) => {
        const z = 4 + 2 + k * 14;
        return (
          <g key={k}>
            <Prism
              u={u}
              x={x + 2}
              y={y + 2}
              z={z - 2}
              w={N * 2 - 4}
              d={N * 2 - 4}
              h={2}
              tone="dark"
            />
            <Prism
              u={u}
              x={x}
              y={y}
              z={z}
              w={N * 2}
              d={N * 2}
              h={12}
              tone={k === 1 ? 'lit' : 'default'}
            >
              <Face plane="left" at={[x, cy + N, z + 12]}>
                <Seam x={2} y={2} w={N * 2 - 4} h={8} />
                <g stroke="rgba(0,0,0,0.6)" strokeWidth={1}>
                  {[0, 1, 2, 3, 4].map((v) => (
                    <path key={v} d={`M${6 + v * 3.2} 4.5 V8`} />
                  ))}
                </g>
              </Face>
              <Face plane="right" at={[x + N * 2, cy + N, z + 12]}>
                <Led
                  u={u}
                  x={6}
                  y={6}
                  color={k === 0 ? PROFIT : '#ffffff'}
                  delay={k * 0.8}
                  dur={2.2 + k * 0.5}
                />
                <Port x={14} y={4.5} />
                <Port x={21} y={4.5} />
              </Face>
            </Prism>
          </g>
        );
      })}
      <Face plane="top" at={[x, y, topZ]}>
        <rect
          x={4}
          y={4}
          width={N * 2 - 8}
          height={N * 2 - 8}
          rx={2}
          fill={`url(#${u}-glass)`}
          stroke="rgba(0,0,0,0.7)"
          strokeWidth={0.8}
        />
        <circle cx={N} cy={N} r={13} fill={`url(#${u}-violet)`} />
        <circle
          cx={N}
          cy={N}
          r={9}
          stroke="#c4b5fd"
          strokeOpacity={0.5}
          strokeWidth={0.8}
          strokeDasharray="6 3 1.5 3"
        />
        <circle cx={N} cy={N} r={2.6} fill="#ede9fe" filter={`url(#${u}-bloom)`} />
      </Face>
    </g>
  );
}

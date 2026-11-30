import { type ReactElement, useId } from 'react';

import { Chip, IsoSvg, Packet, Prism, PROFIT, VIOLET } from './IsoKit';
import { cleanId, iso, pathOf, pts, type Vec3 } from './isometric';
import { EngineNode } from './streams/EngineNode';
import { Entry } from './streams/Entry';
import { Rail } from './streams/hardware';
import {
  CYCLE,
  N,
  PG,
  PG_R,
  PRODUCER,
  SLOT,
  SLOTS,
  TH,
  TX,
  TY,
  WN,
  WORKER,
} from './streams/layout';
import { PgNode } from './streams/PgNode';
import { WorkerNode } from './streams/WorkerNode';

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

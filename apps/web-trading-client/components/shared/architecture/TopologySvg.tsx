import type { ReactElement } from 'react';

import { Box } from './Box';
import { Circle } from './Circle';
import { Cylinder } from './Cylinder';
import { Edge } from './Edge';
import { Label } from './Label';
import { Queue } from './Queue';
import { MONO, TONE } from './theme';

/* ------------------------------ diagram ------------------------------ */

export function TopologySvg(): ReactElement {
  return (
    <svg
      viewBox="0 0 1240 800"
      className="h-auto w-full"
      role="img"
      aria-label="FrontEnd calls the Backend. Binance ticks reach the Price Poller, which publishes bid/ask through Pub/Sub to a cluster of WS servers streaming to the FrontEnd, feeds the engine queue, and batches candles into TimescaleDB. The Backend sends /trade, /balance and /open through a queue to the in-memory Engine and gets results back on another queue. The Engine sends users and closed orders through a queue to DB storage, which writes the DB that serves /close data. Engine state is snapshotted. Signup and trade events go through a queue to Email and SMS workers, and transactions go through a queue to a transaction creator."
    >
      <defs>
        <linearGradient id="arch-node" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.012" />
        </linearGradient>
        <linearGradient id="arch-node-hot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.025" />
        </linearGradient>
        <radialGradient id="arch-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <marker
          id="arch-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path
            d="M1,1.5 L9,5 L1,8.5"
            fill="none"
            stroke="rgb(255 255 255 / 0.7)"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </marker>
      </defs>

      {/* soft light behind the core services */}
      <circle cx="470" cy="378" r="150" fill="url(#arch-glow)" />
      <circle cx="440" cy="635" r="130" fill="url(#arch-glow)" />

      {/* ---------- groups ---------- */}
      <g>
        <rect
          x="320.5"
          y="40.5"
          width="360"
          height="232"
          rx="20"
          fill="rgb(255 255 255 / 0.015)"
          stroke="rgb(255 255 255 / 0.1)"
          strokeDasharray="4 5"
        />
        <Label x={340} y={30}>
          BidAsk value · WS cluster
        </Label>
        <rect
          x="900.5"
          y="300.5"
          width="250"
          height="320"
          rx="20"
          fill="rgb(255 255 255 / 0.015)"
          stroke="rgb(255 255 255 / 0.1)"
          strokeDasharray="4 5"
        />
        <Label x={920} y={290}>
          DB · market data
        </Label>
      </g>

      {/* ---------- edges (drawn under nodes) ---------- */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* price fan-out */}
        <Edge d="M1170,364 L1059,364" dur="1.4s" />
        <Edge d="M925,350 L638,210" dur="2.4s" delay="0.3s" />
        <Edge d="M566,208 L484,208" dur="1.2s" delay="0.9s" />
        <Edge d="M350,200 L234,122" dur="1.6s" delay="1.3s" />
        {/* candles pipeline */}
        <Edge d="M990,388 L990,410" dur="0.9s" />
        <Edge d="M990,438 L990,460" dur="0.9s" delay="0.45s" />
        <Edge d="M1040,510 C1040,532 1070,530 1070,548" dur="1.1s" delay="0.6s" />
        <Edge d="M1070,598 L1070,656" dur="1.2s" delay="0.2s" />
        <Edge d="M958,684 L574,408" dur="3s" delay="0.5s" dim />
        {/* prices into the engine queue */}
        <Edge d="M925,384 C880,560 700,560 574,503" dur="2.6s" delay="0.8s" dim />
        {/* client */}
        <Edge d="M200,150 L396,338" dur="2s" />
        {/* notifications + transactions */}
        <Edge d="M570,392 L616,392" dur="1s" />
        <Edge d="M750,384 L783,359" dur="1s" delay="0.5s" />
        <Edge d="M750,400 L783,426" dur="1s" delay="0.7s" />
        <Edge d="M370,402 L314,434" dur="1.2s" delay="0.2s" />
        <Edge d="M190,446 L142,446" dur="0.9s" delay="0.6s" />
        {/* order path */}
        <Edge d="M500,416 L508,482" dur="1.1s" />
        <Edge d="M505,518 L476,586" dur="1.1s" delay="0.55s" />
        <Edge d="M400,590 L372,522" dur="1.1s" delay="1.1s" />
        <Edge d="M372,486 L414,420" dur="1.1s" delay="1.6s" />
        {/* snapshots */}
        <Edge d="M545,518 L664,656" dur="1.8s" delay="0.4s" dim />
        <Edge d="M540,640 L634,684" dur="1.4s" delay="0.9s" dim />
        <Edge d="M380,754 L652,708" dur="2s" delay="1.2s" dim />
        {/* persistence */}
        <Edge d="M390,680 L344,736" dur="1.2s" delay="0.3s" />
        <Edge d="M250,752 L204,722" dur="1s" delay="0.9s" />
        <Edge d="M130,680 L130,638" dur="0.9s" delay="1.3s" />
        <Edge d="M152,570 L376,418" dur="2s" delay="0.2s" />
      </g>

      {/* ---------- edge labels ---------- */}
      <Label x={1114} y={354} anchor="middle">
        ticks
      </Label>
      <Label x={712} y={270} anchor="middle">
        bid / ask
      </Label>
      <Label x={300} y={292} anchor="end">
        REST
      </Label>
      <Label x={685} y={366} anchor="middle">
        signup · trade exec
      </Label>
      <Label x={522} y={448}>
        /trade
      </Label>
      <Label x={522} y={460}>
        /balance
      </Label>
      <Label x={522} y={472}>
        /open
      </Label>
      <Label x={690} y={554} anchor="middle">
        prices
      </Label>
      <Label x={870} y={604}>
        candles
      </Label>
      <Label x={372} y={712}>
        users · close orders
      </Label>
      <Label x={262} y={484} anchor="end">
        /close data
      </Label>

      {/* ---------- nodes ---------- */}
      <Box x={40} y={40} w={194} h={110} title="FrontEnd" sub="web · mobile" hot size={17} />

      {/* WS cluster */}
      <Box x={350} y={84} w={134} h={40} title="WS" size={12.5} />
      <Box x={350} y={136} w={134} h={40} title="WS" size={12.5} />
      <Box x={350} y={188} w={134} h={40} title="WS" size={12.5} hot dot />
      <g>
        <path d="M600,174 L634,208 L600,242 L566,208 Z" fill="#0c0c10" />
        <path
          d="M600,174.5 L633.5,208 L600,241.5 L566.5,208 Z"
          fill="url(#arch-node)"
          stroke="rgb(255 255 255 / 0.28)"
        />
        <text x="600" y="205" textAnchor="middle" fill="#e4e4e7" fontSize="10" fontFamily={MONO}>
          Pub
          <tspan x="600" dy="12">
            Sub
          </tspan>
        </text>
      </g>

      {/* market data */}
      <Circle cx={1200} cy={364} r={30} title="Binance" kind="external" />
      <Box x={925} y={340} w={130} h={48} title="Price Poller" size={12.5} />
      <Queue x={940} y={412} w={100} h={26} />
      <Box x={925} y={462} w={130} h={48} title="Batch Uploader" size={12.5} />
      <Cylinder x={1005} y={550} w={130} h={48} title="TimescaleDB" />
      <g>
        <rect
          x="960.5"
          y="658.5"
          width="190"
          height="52"
          rx="14"
          fill="#0c0c10"
          stroke="rgb(255 255 255 / 0.16)"
        />
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={976 + i * 42}
            y={670}
            width="32"
            height="28"
            rx="7"
            fill="rgb(255 255 255 / 0.03)"
            stroke="rgb(255 255 255 / 0.18)"
          />
        ))}
        {[0, 1, 2, 3].map((i) => {
          const hi = [8, 4, 10, 6][i] ?? 6;
          const up = i % 2 === 0;
          return (
            <g key={`c${i}`}>
              <line
                x1={992 + i * 42}
                x2={992 + i * 42}
                y1={684 - hi}
                y2={684 + hi}
                stroke={up ? '#34d399' : '#fb7185'}
                strokeOpacity="0.7"
              />
              <rect
                x={989 + i * 42}
                y={684 - hi / 2}
                width="6"
                height={hi}
                rx="1"
                fill={up ? '#34d399' : '#fb7185'}
                fillOpacity="0.75"
              />
            </g>
          );
        })}
        <Label x={1055} y={732} anchor="middle">
          candles
        </Label>
      </g>

      {/* backend + side effects */}
      <Box x={370} y={340} w={200} h={76} title="Backend" sub="REST API · auth" hot dot size={17} />
      <Queue x={620} y={376} w={130} />
      <Circle cx={815} cy={345} r={34} title="Email" sub="worker" kind="worker" />
      <Circle cx={815} cy={440} r={34} title="SMS" sub="worker" kind="worker" />
      <Queue x={190} y={430} w={120} warm />
      <g>
        <ellipse cx="82" cy="446" rx="58" ry="36" fill="#0c0c10" />
        <ellipse
          cx="82"
          cy="446"
          rx="57.5"
          ry="35.5"
          fill="rgb(251 191 36 / 0.12)"
          stroke="rgb(251 191 36 / 0.42)"
        />
        <text x="82" y="443" textAnchor="middle" fill="#fde68a" fontSize="11.5" fontWeight="500">
          Create
          <tspan x="82" dy="14">
            Transactions
          </tspan>
        </text>
      </g>

      {/* engine path */}
      <Queue x={300} y={486} w={120} />
      <Queue x={450} y={486} w={120} />
      <Box
        x={340}
        y={590}
        w={200}
        h={90}
        title="Engine"
        sub="userData · openOrders"
        sub2="in-memory"
        hot
        dot
        size={17}
      />
      <g>
        <path d="M700,628 L762,690 L700,752 L638,690 Z" fill="#0c0c10" />
        <path
          d="M700,628.7 L761.3,690 L700,751.3 L638.7,690 Z"
          fill={TONE.snapshot.fill}
          stroke={TONE.snapshot.stroke}
        />
        <text
          x="700"
          y="694"
          textAnchor="middle"
          fill={TONE.snapshot.text}
          fontSize="12.5"
          fontWeight="500"
        >
          Snapshots
        </text>
      </g>

      {/* persistence */}
      <Queue x={250} y={738} w={130} />
      <Box x={60} y={680} w={140} h={56} title="DB storage" sub="writer" size={13} />
      <Cylinder x={95} y={570} w={70} h={66} title="DB" />
    </svg>
  );
}

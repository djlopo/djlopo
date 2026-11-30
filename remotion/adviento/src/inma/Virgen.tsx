import React from "react";
import { Easing, interpolate } from "remotion";

/* Hero de la Inmaculada: figura mariana estilizada (manto azul, manos orantes,
   nimbo, corona de 12 estrellas, rayos/mandorla, luna a los pies y serpiente). */

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const back = (p: number) => Easing.out(Easing.back(1.7))(Math.min(1, Math.max(0, p)));

export type EstadoVirgen = { rayos: number; figura: number; luna: number; estrellas: number; serpiente: number; gloria: number };

const AZUL = "#3a62c2", AZUL2 = "#2b4a97", CREMA = "#f3ead7", PIEL = "#e6c6a2";

export const VirgenDefs: React.FC = () => (
  <defs>
    <radialGradient id="vGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.85" />
      <stop offset="0.45" stopColor="#f4c46a" stopOpacity="0.3" />
      <stop offset="1" stopColor="#f4c46a" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="vManto" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stopColor={AZUL} /><stop offset="1" stopColor={AZUL2} />
    </linearGradient>
  </defs>
);

const Estrella: React.FC<{ x: number; y: number; r: number; p: number }> = ({ x, y, r, p }) => {
  if (p <= 0) return null;
  const pts = Array.from({ length: 10 }, (_, k) => { const rr = k % 2 ? r * 0.4 : r; const a = (k * Math.PI) / 5 - Math.PI / 2; return `${x + rr * Math.cos(a)},${y + rr * Math.sin(a)}`; }).join(" ");
  return <polygon points={pts} fill="#f4c46a" opacity={Math.min(1, p * 2)} transform={`scale(${back(p)})`} style={{ transformOrigin: `${x}px ${y}px` }} />;
};

export const Virgen: React.FC<{ cx: number; cy: number; escala?: number; e: EstadoVirgen; f: number }> = ({ cx, cy, escala = 1, e, f }) => {
  const fg = back(e.figura);
  const tw = 0.82 + 0.18 * Math.sin(f * 0.08);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${escala})`}>
      {/* mandorla / rayos */}
      {e.rayos > 0 && (
        <g opacity={e.rayos}>
          <ellipse cx={0} cy={-210} rx={260 * tw} ry={360 * tw} fill="url(#vGlow)" />
          {Array.from({ length: 24 }, (_, k) => { const a = (k * Math.PI) / 12; const r0 = 150, r1 = 330 + 40 * Math.sin(f * 0.08 + k) + 120 * e.gloria; return <line key={k} x1={Math.cos(a) * r0} y1={-210 + Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={-210 + Math.sin(a) * r1} stroke="#f4c46a" strokeWidth={3} opacity={(0.25 + 0.3 * e.gloria) * e.rayos} />; })}
        </g>
      )}
      {/* luna a los pies */}
      {e.luna > 0 && (
        <g transform={`scale(${back(e.luna)})`} style={{ transformOrigin: "0px 60px" }} opacity={Math.min(1, e.luna * 2)}>
          <path d="M-95,60 a95,42 0 1 0 190,0 a70,34 0 1 1 -190,0 Z" fill="#dfe6f2" />
          <path d="M-95,60 a95,42 0 1 0 190,0 a70,34 0 1 1 -190,0 Z" fill="#9fb0d8" opacity={0.4} />
        </g>
      )}
      {/* serpiente vencida bajo la luna */}
      {e.serpiente > 0 && (
        <g opacity={Math.min(1, e.serpiente)} transform={`scale(${back(e.serpiente)})`} style={{ transformOrigin: "0px 92px" }}>
          <path d="M-120,96 q30,-20 60,0 q30,20 60,0 q30,-20 60,0" fill="none" stroke="#5a7a3a" strokeWidth={9} strokeLinecap="round" />
          <circle cx={122} cy={92} r={9} fill="#5a7a3a" /><circle cx={125} cy={90} r={2} fill="#1a1a1a" />
        </g>
      )}
      {/* figura */}
      {e.figura > 0 && (
        <g transform={`translate(0 ${(1 - fg) * 40}) scale(${fg})`} style={{ transformOrigin: "0px 60px" }} opacity={Math.min(1, e.figura * 2)}>
          {/* túnica blanca */}
          <path d={`M-108,60 Q-120,-180 -60,-300 Q0,-360 60,-300 Q120,-180 108,60 Q0,88 -108,60 Z`} fill={CREMA} />
          {/* cíngulo azul */}
          <path d="M-96,20 Q0,46 96,20" fill="none" stroke={AZUL} strokeWidth={10} opacity={0.6} />
          {/* manto azul sobre hombros y cabeza */}
          <path d={`M-118,40 Q-150,-150 -80,-320 Q-40,-372 0,-380 Q40,-372 80,-320 Q150,-150 118,40 Q96,10 70,-150 Q60,-280 0,-320 Q-60,-280 -70,-150 Q-96,10 -118,40 Z`} fill="url(#vManto)" />
          {/* cabeza + velo */}
          <circle cx={0} cy={-330} r={48} fill={PIEL} />
          <path d="M-62,-330 Q0,-410 62,-330 Q40,-360 0,-362 Q-40,-360 -62,-330 Z" fill={CREMA} />
          {/* nimbo */}
          <circle cx={0} cy={-330} r={66} fill="none" stroke="#f4c46a" strokeWidth={5} opacity={0.9} />
          {/* manos orantes */}
          <path d="M0,-250 Q-26,-200 0,-150 Q26,-200 0,-250 Z" fill={PIEL} />
          <line x1={0} y1={-250} x2={0} y2={-160} stroke="#caa" strokeWidth={0} />
        </g>
      )}
      {/* corona de 12 estrellas */}
      {e.estrellas > 0 && Array.from({ length: 12 }, (_, k) => {
        const a = Math.PI + (k / 11) * Math.PI; // arco superior
        const x = 120 * Math.cos(a), y = -330 + 150 * Math.sin(a);
        return <Estrella key={k} x={x} y={y} r={13} p={interpolate(e.estrellas, [k * 0.05, k * 0.05 + 0.4], [0, 1], CL)} />;
      })}
    </g>
  );
};

import React from "react";
import { Easing, interpolate } from "remotion";

/* Hero de San Andrés: la cruz en aspa (Saltire) que se dibuja y se vuelve oro,
   sobre el mar de Galilea (barca, red, peces). Centrado en (0,0). */

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const back = (p: number) => Easing.out(Easing.back(1.8))(Math.min(1, Math.max(0, p)));

export type EstadoAspa = { mar: number; red: number; aspa: number; brillo: number };

const P = 300;  // media diagonal (x e y)
const L = Math.round(2 * P * Math.SQRT2); // longitud real de cada viga (de esquina a esquina)

export const AspaDefs: React.FC = () => (
  <defs>
    <radialGradient id="aspaGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.9" />
      <stop offset="0.45" stopColor="#f4c46a" stopOpacity="0.35" />
      <stop offset="1" stopColor="#f4c46a" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="viga" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stopColor="#4a2f17" />
      <stop offset="0.5" stopColor="#7a4f28" />
      <stop offset="1" stopColor="#4a2f17" />
    </linearGradient>
  </defs>
);

const Mar: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  return (
    <g opacity={p} transform="translate(0 300)">
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M-520 ${i * 34} q130 ${14 + 6 * Math.sin(f * 0.1 + i)} 260 0 t260 0 t260 0`} fill="none" stroke="#3b5d8a" strokeWidth={5} opacity={0.5 - i * 0.12} />
      ))}
      {/* barca */}
      <g transform={`translate(${-150 + Math.sin(f * 0.05) * 10} -6) rotate(${Math.sin(f * 0.08) * 2})`}>
        <path d="M-70 0 q70 40 140 0 q-70 16 -140 0 Z" fill="#5b3f24" />
        <rect x={-3} y={-70} width={6} height={70} fill="#5b3f24" />
        <path d="M3 -66 q46 18 0 44 Z" fill="#e7dcc3" opacity={0.85} />
      </g>
    </g>
  );
};

const Peces: React.FC<{ p: number }> = ({ p }) => {
  if (p <= 0) return null;
  return (
    <g opacity={p}>
      {[[-330, 180, 1], [330, 110, -1], [300, 250, -1]].map(([x, y, d], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${(d as number) * back(interpolate(p, [i * 0.2, i * 0.2 + 0.5], [0, 1], CL))} ${back(interpolate(p, [i * 0.2, i * 0.2 + 0.5], [0, 1], CL))})`}>
          <path d="M0 0 q24 -16 48 0 q-24 16 -48 0 Z" fill="#c9a24a" />
          <path d="M48 0 l16 -10 v20 Z" fill="#c9a24a" />
          <circle cx={10} cy={-1} r={2.4} fill="#2a1d14" />
        </g>
      ))}
    </g>
  );
};

const Red: React.FC<{ p: number }> = ({ p }) => {
  if (p <= 0) return null;
  const n = 6, s = 56;
  return (
    <g opacity={0.5 * p} transform="translate(0 150) rotate(45)">
      {Array.from({ length: n * 2 + 1 }, (_, i) => {
        const o = (i - n) * s;
        return <g key={i}><line x1={o} y1={-n * s} x2={o} y2={n * s} stroke="#cdbb92" strokeWidth={1.6} /><line x1={-n * s} y1={o} x2={n * s} y2={o} stroke="#cdbb92" strokeWidth={1.6} /></g>;
      })}
    </g>
  );
};

export const Aspa: React.FC<{ cx: number; cy: number; escala?: number; e: EstadoAspa; f: number }> = ({ cx, cy, escala = 1, e, f }) => {
  const dash = (delay: number) => {
    const p = interpolate(e.aspa, [delay, delay + 0.6], [0, 1], CL);
    return { strokeDasharray: L, strokeDashoffset: L * (1 - p), vis: p > 0 };
  };
  const a1 = dash(0), a2 = dash(0.4);
  const tw = 0.82 + 0.18 * Math.sin(f * 0.1);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${escala})`}>
      <Mar p={e.mar} f={f} />
      <Red p={e.red} />
      {/* resplandor de gloria */}
      {e.brillo > 0 && <circle r={360} fill="url(#aspaGlow)" opacity={e.brillo * tw} />}
      {/* rayos */}
      {e.brillo > 0.3 && Array.from({ length: 12 }, (_, k) => {
        const a = (k * Math.PI) / 6;
        return <line key={k} x1={Math.cos(a) * 120} y1={Math.sin(a) * 120} x2={Math.cos(a) * (300 + 40 * Math.sin(f * 0.1 + k))} y2={Math.sin(a) * (300 + 40 * Math.sin(f * 0.1 + k))} stroke="#f4c46a" strokeWidth={3} opacity={0.4 * e.brillo} />;
      })}
      {/* dos vigas en aspa */}
      {[a1, a2].map((a, i) => a.vis && (
        <g key={i}>
          <line x1={i ? P : -P} y1={-P} x2={i ? -P : P} y2={P} stroke="url(#viga)" strokeWidth={46} strokeLinecap="round" strokeDasharray={a.strokeDasharray} strokeDashoffset={a.strokeDashoffset} />
          <line x1={i ? P : -P} y1={-P} x2={i ? -P : P} y2={P} stroke="#f4c46a" strokeWidth={10} strokeLinecap="round" opacity={e.brillo} strokeDasharray={a.strokeDasharray} strokeDashoffset={a.strokeDashoffset} />
        </g>
      ))}
      <Peces p={e.mar} />
    </g>
  );
};

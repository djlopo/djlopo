import React from "react";
import { Easing, interpolate } from "remotion";

/* Sagrada Familia — figuras y motivos iconográficos, con ternura.
   Estilo del canal (noche ciruela + oro). Centrado en (0,0); suelo en y≈150. */

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const back = (p: number) => Easing.out(Easing.back(1.7))(Math.min(1, Math.max(0, p)));
const ap = (v: number, o = 0, d = 1) => back(interpolate(v, [o, o + d], [0, 1], CL));
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export const SagradaDefs: React.FC = () => (
  <defs>
    <radialGradient id="sfGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#ffe9b0" stopOpacity="0.9" />
      <stop offset="0.45" stopColor="#f4c46a" stopOpacity="0.32" />
      <stop offset="1" stopColor="#f4c46a" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="sfNino" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#fff6da" stopOpacity="0.98" />
      <stop offset="0.5" stopColor="#ffd56a" stopOpacity="0.45" />
      <stop offset="1" stopColor="#ffd56a" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="sfHogar" cx="0.5" cy="0.4" r="0.6">
      <stop offset="0" stopColor="#ffcf7e" stopOpacity="0.9" />
      <stop offset="1" stopColor="#ffcf7e" stopOpacity="0" />
    </radialGradient>
  </defs>
);

// --- Figura: túnica (bell) + manto + cuello + cabeza + nimbo + velo/pelo/barba + rostro sereno ---
const Figura: React.FC<{ x: number; y: number; h?: number; w?: number; robe: string; robe2?: string; veil?: string; hair?: string; beard?: string; halo?: boolean; face?: boolean; lean?: number; p: number }> =
({ x, y, h = 130, w = 46, robe, robe2, veil, hair, beard, halo = false, face = false, lean = 0, p }) => {
  if (p <= 0) return null;
  const s = back(p);
  const hr = w * 0.44;
  const hcy = -h - hr * 0.5; // centro de la cabeza
  const piel = "#e9c6a0", pielS = "#d9b088";
  return (
    <g transform={`translate(${x} ${y + (1 - s) * 40}) scale(${s}) rotate(${lean})`} style={{ transformOrigin: `0px ${y}px` }} opacity={Math.min(1, p * 2)}>
      <ellipse cx={0} cy={2} rx={w * 0.98} ry={11} fill="#000" opacity={0.22} />
      {/* cuerpo (túnica) */}
      <path d={`M ${-w},0 Q ${-w},${-h * 0.72} ${-w * 0.44},${-h * 0.92} Q 0,${-h} ${w * 0.44},${-h * 0.92} Q ${w},${-h * 0.72} ${w},0 Z`} fill={robe} />
      {/* pliegue central suave */}
      <path d={`M 0,${-h * 0.9} Q ${w * 0.06},${-h * 0.45} 0,0`} stroke="#000" strokeWidth={2} opacity={0.08} fill="none" />
      {/* cuello */}
      <rect x={-w * 0.17} y={hcy + hr * 0.45} width={w * 0.34} height={hr * 0.95} rx={w * 0.1} fill={pielS} />
      {/* manto sobre los hombros */}
      {robe2 && <path d={`M ${-w * 0.86},${-h * 0.72} Q 0,${-h * 0.99} ${w * 0.86},${-h * 0.72} L ${w * 0.62},${-h * 0.42} Q 0,${-h * 0.58} ${-w * 0.62},${-h * 0.42} Z`} fill={robe2} opacity={0.92} />}
      {halo && <circle cx={0} cy={hcy} r={hr * 1.5} fill="none" stroke="#f4c46a" strokeWidth={5} opacity={0.9} />}
      {/* pelo detrás (asoma por los lados) */}
      {hair && <ellipse cx={0} cy={hcy + hr * 0.12} rx={hr * 1.12} ry={hr * 1.15} fill={hair} />}
      {/* cabeza */}
      <circle cx={0} cy={hcy} r={hr} fill={piel} />
      {/* barba */}
      {beard && <path d={`M ${-hr * 0.82},${hcy + hr * 0.05} Q ${-hr * 0.5},${hcy + hr * 1.6} 0,${hcy + hr * 1.62} Q ${hr * 0.5},${hcy + hr * 1.6} ${hr * 0.82},${hcy + hr * 0.05} Q 0,${hcy + hr * 0.7} ${-hr * 0.82},${hcy + hr * 0.05} Z`} fill={beard} />}
      {/* rostro sereno: ojos bajos mirando al Niño */}
      {face && (
        <g stroke="#5b4636" strokeWidth={2.4} strokeLinecap="round" fill="none">
          <path d={`M ${-hr * 0.42},${hcy + hr * 0.12} Q ${-hr * 0.26},${hcy + hr * 0.28} ${-hr * 0.1},${hcy + hr * 0.12}`} />
          <path d={`M ${hr * 0.1},${hcy + hr * 0.12} Q ${hr * 0.26},${hcy + hr * 0.28} ${hr * 0.42},${hcy + hr * 0.12}`} />
        </g>
      )}
      {/* velo (María) por encima */}
      {veil && <path d={`M ${-hr * 1.3},${hcy + hr * 0.2} Q 0,${hcy - hr * 1.7} ${hr * 1.3},${hcy + hr * 0.2} Q ${hr * 1.02},${hcy - hr * 0.2} ${hr * 0.62},${hcy - hr * 0.55} Q 0,${hcy - hr * 0.8} ${-hr * 0.62},${hcy - hr * 0.55} Q ${-hr * 1.02},${hcy - hr * 0.2} ${-hr * 1.3},${hcy + hr * 0.2} Z`} fill={veil} />}
    </g>
  );
};

/* Grupo de la Sagrada Familia: María (con el Niño en brazos) y José, muy juntos,
   inclinados hacia el Niño. 'p' monta el grupo; 'f' da respiración; 'nino' el brillo. */
export const Familia: React.FC<{ cx: number; cy: number; escala?: number; p: number; nino?: number; f: number; op?: number }> =
({ cx, cy, escala = 1, p, nino = 1, f, op = 1 }) => {
  if (p <= 0) return null;
  const resp = 1 + 0.012 * Math.sin(f * 0.05);
  const nv = clamp01(nino);
  const pm = ap(p, 0, 0.6);     // María
  const pj = ap(p, 0.18, 0.6);  // José
  const pn = ap(p, 0.42, 0.6);  // Niño
  const halo = 0.7 + 0.3 * Math.sin(f * 0.06);
  const MROBE = "#5b3f7a", MROBE2 = "#7a5aa0", MCUFF = "#6a4f8c";
  const JROBE = "#9a6a34";
  return (
    <g transform={`translate(${cx} ${cy}) scale(${escala * resp})`} opacity={op} style={{ transformOrigin: `${cx}px ${cy}px` }}>
      {/* aura familiar cálida (contenida) */}
      <circle cx={-6} cy={-36} r={248} fill="url(#sfGlow)" opacity={0.42 + 0.3 * nv} />
      {/* suelo */}
      <ellipse cx={-6} cy={152} rx={300 * Math.min(1, p * 1.6)} ry={32} fill="#000" opacity={0.28} />
      {/* cayado de José (detrás) */}
      {pj > 0.3 && <path d="M 168,150 L 168,-150 Q 168,-176 146,-176" stroke="#6b4a24" strokeWidth={8} fill="none" strokeLinecap="round" opacity={Math.min(1, (pj - 0.3) * 3)} />}
      {/* José, de pie detrás-derecha, barba y manto */}
      <Figura x={78} y={150} h={206} w={60} robe={JROBE} robe2="#b88a4a" hair="#3a2a1a" beard="#5b4327" halo face lean={-2} p={pj} />
      {/* brazo trasero de María (sostiene por detrás) */}
      {pm > 0.3 && <path d="M -118,2 Q -78,46 -24,52" stroke={MROBE} strokeWidth={30} strokeLinecap="round" fill="none" opacity={Math.min(1, (pm - 0.3) * 3)} />}
      {/* María, delante-izquierda, con velo */}
      <Figura x={-82} y={150} h={176} w={62} robe={MROBE} robe2={MROBE2} veil="#dcb6e6" halo face lean={2} p={pm} />
      {/* Niño acunado en el regazo, al frente */}
      {pn > 0 && (() => {
        const s = back(pn);
        return (
          <g transform={`translate(-14 46) scale(${s})`} opacity={Math.min(1, pn * 2)} style={{ transformOrigin: "0px 0px" }}>
            <circle cx={6} cy={-6} r={82} fill="url(#sfNino)" opacity={0.45 + 0.55 * nv} />
            <g transform="rotate(-12)">
              {/* fajas */}
              <ellipse cx={4} cy={0} rx={52} ry={34} fill="#f7f0de" />
              <ellipse cx={4} cy={0} rx={52} ry={34} fill="none" stroke="#e7d4ad" strokeWidth={3.5} />
              <path d="M -32,-4 Q 12,-18 48,0" stroke="#e7d4ad" strokeWidth={3} fill="none" opacity={0.6} />
              {/* cabecita con nimbo */}
              <circle cx={-42} cy={-3} r={21} fill="#f0d3b2" />
              <circle cx={-42} cy={-3} r={31} fill="none" stroke="#f4c46a" strokeWidth={3.5} opacity={halo} />
            </g>
          </g>
        );
      })()}
      {/* antebrazo delantero de María, cruzando bajo el Niño + mano */}
      {pn > 0.2 && (
        <g opacity={Math.min(1, (pn - 0.2) * 3)}>
          <path d="M -120,36 Q -54,96 36,70" stroke={MCUFF} strokeWidth={30} strokeLinecap="round" fill="none" />
          <ellipse cx={40} cy={66} rx={16} ry={13} fill="#e9c6a0" />
        </g>
      )}
    </g>
  );
};

/* Casa de Nazaret — hogar cálido con ventana encendida. Centrada, suelo en y≈150. */
export const Casa: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const luz = 0.75 + 0.25 * Math.sin(f * 0.08);
  return (
    <g transform={`translate(0 20) scale(${s})`} opacity={Math.min(1, p * 2)} style={{ transformOrigin: "0px 150px" }}>
      <circle cx={0} cy={0} r={300} fill="url(#sfHogar)" opacity={0.25 * luz} />
      <ellipse cx={0} cy={158} rx={260} ry={30} fill="#000" opacity={0.28} />
      {/* cuerpo */}
      <rect x={-150} y={-40} width={300} height={200} rx={8} fill="#2a1f47" stroke="#f4c46a" strokeWidth={3} />
      {/* tejado */}
      <path d="M -176,-36 L 0,-150 L 176,-36 Z" fill="#3a2b5e" stroke="#f4c46a" strokeWidth={3} strokeLinejoin="round" />
      {/* puerta */}
      <rect x={-42} y={40} width={84} height={120} rx={42} fill="#1a1330" stroke="#caa258" strokeWidth={2.5} />
      <circle cx={28} cy={102} r={5} fill="#f4c46a" />
      {/* ventana encendida */}
      <g>
        <rect x={60} y={-6} width={70} height={70} rx={8} fill="#ffcf7e" opacity={0.25 + 0.6 * luz} />
        <rect x={60} y={-6} width={70} height={70} rx={8} fill="none" stroke="#f4c46a" strokeWidth={2.5} />
        <line x1={95} y1={-6} x2={95} y2={64} stroke="#caa258" strokeWidth={2} />
        <line x1={60} y1={29} x2={130} y2={29} stroke="#caa258" strokeWidth={2} />
      </g>
      {/* corazón sobre el dintel */}
      <path d="M 0,8 C -10,-6 -32,0 -32,16 C -32,30 -12,40 0,52 C 12,40 32,30 32,16 C 32,0 10,-6 0,8 Z" transform="translate(-85 -2) scale(0.6)" fill="#e9748a" opacity={0.9} />
    </g>
  );
};

/* Dos manos entrelazadas (que no se sueltan). Estilizadas, en oro. */
// Una mano abierta (palma al frente) con palma + 4 dedos + pulgar.
const Mano: React.FC<{ color: string; borde?: string }> = ({ color, borde }) => (
  <g>
    {/* muñeca */}
    <rect x={-30} y={34} width={60} height={46} rx={20} fill={color} />
    {/* palma */}
    <ellipse cx={0} cy={28} rx={56} ry={52} fill={color} />
    {/* 4 dedos */}
    {[[-39, -70], [-14, -84], [13, -80], [38, -62]].map(([x, top], i) => (
      <g key={i}>
        <rect x={x - 11} y={top} width={22} height={Math.abs(top) + 34} rx={11} fill={color} />
        <circle cx={x} cy={top} r={11} fill={color} />
      </g>
    ))}
    {/* pulgar */}
    <g transform="rotate(-42 -48 20)">
      <rect x={-70} y={4} width={20} height={56} rx={10} fill={color} />
      <circle cx={-60} cy={4} r={10} fill={color} />
    </g>
    {borde && <ellipse cx={0} cy={10} rx={66} ry={78} fill="none" stroke={borde} strokeWidth={2} opacity={0.25} />}
  </g>
);

export const Manos: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const resp = 1 + 0.015 * Math.sin(f * 0.07);
  const ADULTO = "#d7a85c", BEBE = "#f6ddab";
  return (
    <g transform={`translate(0 20) scale(${s * resp})`} opacity={Math.min(1, p * 2)} style={{ transformOrigin: "0px 0px" }}>
      <circle cx={0} cy={0} r={230} fill="url(#sfGlow)" opacity={0.34} />
      {/* mano grande (adulto), abierta hacia arriba, sosteniendo */}
      <g transform="translate(-6 70) scale(1.15)"><Mano color={ADULTO} /></g>
      {/* mano pequeña (bebé) apoyada en la palma */}
      <g transform="translate(6 -14) scale(0.52)"><Mano color={BEBE} /></g>
    </g>
  );
};

/* Mesa familiar con sillas; una silla vacía y luminosa (los que ya nos faltan). */
export const Mesa: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const vela = 0.7 + 0.3 * Math.sin(f * 0.13 + 1);
  const silla = (x: number, y: number, vacia = false, pp = 1) => (
    <g opacity={Math.min(1, pp * 2)} transform={`translate(${x} ${y}) scale(${back(pp)})`} style={{ transformOrigin: `${x}px ${y}px` }}>
      <rect x={-26} y={-96} width={52} height={70} rx={10} fill="none" stroke={vacia ? "#f4c46a" : "#6a5a86"} strokeWidth={vacia ? 5 : 4} opacity={vacia ? 0.95 : 0.8} />
      <rect x={-26} y={-26} width={52} height={14} rx={5} fill={vacia ? "#f4c46a" : "#6a5a86"} opacity={vacia ? 0.5 : 0.7} />
      {vacia && <circle cx={0} cy={-62} r={64} fill="url(#sfNino)" opacity={0.35 * vela} />}
    </g>
  );
  return (
    <g transform={`translate(0 30) scale(${s})`} opacity={Math.min(1, p * 2)} style={{ transformOrigin: "0px 80px" }}>
      <ellipse cx={0} cy={150} rx={300} ry={30} fill="#000" opacity={0.26} />
      {/* sillas traseras */}
      {silla(-150, 70, false, ap(p, 0.05, 0.5))}
      {silla(150, 70, true, ap(p, 0.35, 0.6))}
      {/* tablero */}
      <ellipse cx={0} cy={70} rx={250} ry={66} fill="#3a2b5e" />
      <ellipse cx={0} cy={60} rx={250} ry={66} fill="#4a3870" stroke="#f4c46a" strokeWidth={3} />
      {/* vela/pan en el centro */}
      <g>
        <ellipse cx={0} cy={60} rx={70} ry={18} fill="#5a4682" />
        <rect x={-7} y={6} width={14} height={48} rx={5} fill="#f6efdd" />
        <ellipse cx={0} cy={6} rx={30} ry={10} fill="url(#sfNino)" opacity={0.5 * vela} />
        <path d="M 0,-16 C 7,-6 7,2 0,6 C -7,2 -7,-6 0,-16 Z" fill="#ffd56a" opacity={vela} />
      </g>
      {/* sillas delanteras (ocupadas, cálidas) */}
      {silla(-150, 120, false, ap(p, 0.15, 0.5))}
      {silla(150, 120, false, ap(p, 0.25, 0.5))}
    </g>
  );
};

/* Estrella guía (para la escena del camino/huida). */
export const Estrella: React.FC<{ x: number; y: number; p: number; f: number }> = ({ x, y, p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const pts = Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 11 : 30; const a = (k * Math.PI) / 5 - Math.PI / 2; return `${r * Math.cos(a)},${r * Math.sin(a)}`; }).join(" ");
  const tw = 0.8 + 0.2 * Math.sin(f * 0.14);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, p * 2)}>
      <circle r={95} fill="url(#sfGlow)" opacity={tw} />
      <polygon points={pts} fill="#f7d98b" />
      <polygon points={pts} fill="#fff6dc" transform="scale(0.5)" />
    </g>
  );
};

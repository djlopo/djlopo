import React from "react";
import { Easing, interpolate, random } from "remotion";

/* Santos Inocentes — figuras y motivos, con respeto (nada de violencia explícita).
   Estilo del canal (noche ciruela + oro) + blanco de los mártires. Centrado en (0,0); suelo y≈150. */

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const back = (p: number) => Easing.out(Easing.back(1.7))(Math.min(1, Math.max(0, p)));
const ap = (v: number, o = 0, d = 1) => back(interpolate(v, [o, o + d], [0, 1], CL));
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export const InoDefs: React.FC = () => (
  <defs>
    <radialGradient id="inGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#ffe9b0" stopOpacity="0.9" />
      <stop offset="0.45" stopColor="#f4c46a" stopOpacity="0.3" />
      <stop offset="1" stopColor="#f4c46a" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="inWhite" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#ffffff" stopOpacity="0.98" />
      <stop offset="0.5" stopColor="#eaf0ff" stopOpacity="0.4" />
      <stop offset="1" stopColor="#eaf0ff" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="inCold" cx="0.5" cy="0.4" r="0.6">
      <stop offset="0" stopColor="#6a7fc0" stopOpacity="0.5" />
      <stop offset="1" stopColor="#3a4a7a" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="inRed" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#e65a6b" stopOpacity="0.5" />
      <stop offset="1" stopColor="#e65a6b" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="inDawn" cx="0.5" cy="0.7" r="0.7">
      <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.55" />
      <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
    </radialGradient>
  </defs>
);

// --- Figura genérica (túnica + manto + cabeza + nimbo + velo/pelo/barba + rostro) ---
const Figura: React.FC<{ x: number; y: number; h?: number; w?: number; robe: string; robe2?: string; veil?: string; hair?: string; beard?: string; halo?: boolean; face?: boolean; faceDown?: boolean; lean?: number; p: number }> =
({ x, y, h = 130, w = 46, robe, robe2, veil, hair, beard, halo = false, face = false, faceDown = false, lean = 0, p }) => {
  if (p <= 0) return null;
  const s = back(p);
  const hr = w * 0.44;
  const hcy = -h - hr * 0.5;
  const piel = "#e9c6a0", pielS = "#d9b088";
  return (
    <g transform={`translate(${x} ${y + (1 - s) * 40}) scale(${s}) rotate(${lean})`} style={{ transformOrigin: `0px ${y}px` }} opacity={Math.min(1, p * 2)}>
      <ellipse cx={0} cy={2} rx={w * 0.98} ry={11} fill="#000" opacity={0.22} />
      <path d={`M ${-w},0 Q ${-w},${-h * 0.72} ${-w * 0.44},${-h * 0.92} Q 0,${-h} ${w * 0.44},${-h * 0.92} Q ${w},${-h * 0.72} ${w},0 Z`} fill={robe} />
      <path d={`M 0,${-h * 0.9} Q ${w * 0.06},${-h * 0.45} 0,0`} stroke="#000" strokeWidth={2} opacity={0.08} fill="none" />
      <rect x={-w * 0.17} y={hcy + hr * 0.45} width={w * 0.34} height={hr * 0.95} rx={w * 0.1} fill={pielS} />
      {robe2 && <path d={`M ${-w * 0.86},${-h * 0.72} Q 0,${-h * 0.99} ${w * 0.86},${-h * 0.72} L ${w * 0.62},${-h * 0.42} Q 0,${-h * 0.58} ${-w * 0.62},${-h * 0.42} Z`} fill={robe2} opacity={0.92} />}
      {halo && <circle cx={0} cy={hcy} r={hr * 1.5} fill="none" stroke="#f4c46a" strokeWidth={5} opacity={0.9} />}
      {hair && <ellipse cx={0} cy={hcy + hr * 0.12} rx={hr * 1.12} ry={hr * 1.15} fill={hair} />}
      <circle cx={0} cy={hcy} r={hr} fill={piel} />
      {beard && <path d={`M ${-hr * 0.82},${hcy + hr * 0.05} Q ${-hr * 0.5},${hcy + hr * 1.6} 0,${hcy + hr * 1.62} Q ${hr * 0.5},${hcy + hr * 1.6} ${hr * 0.82},${hcy + hr * 0.05} Q 0,${hcy + hr * 0.7} ${-hr * 0.82},${hcy + hr * 0.05} Z`} fill={beard} />}
      {face && (
        <g stroke="#5b4636" strokeWidth={2.4} strokeLinecap="round" fill="none">
          {faceDown ? (<>
            <path d={`M ${-hr * 0.42},${hcy + hr * 0.18} Q ${-hr * 0.26},${hcy + hr * 0.3} ${-hr * 0.1},${hcy + hr * 0.18}`} />
            <path d={`M ${hr * 0.1},${hcy + hr * 0.18} Q ${hr * 0.26},${hcy + hr * 0.3} ${hr * 0.42},${hcy + hr * 0.18}`} />
          </>) : (<>
            <circle cx={-hr * 0.28} cy={hcy + hr * 0.1} r={2.6} fill="#5b4636" stroke="none" />
            <circle cx={hr * 0.28} cy={hcy + hr * 0.1} r={2.6} fill="#5b4636" stroke="none" />
          </>)}
        </g>
      )}
      {veil && <path d={`M ${-hr * 1.3},${hcy + hr * 0.2} Q 0,${hcy - hr * 1.7} ${hr * 1.3},${hcy + hr * 0.2} Q ${hr * 1.02},${hcy - hr * 0.2} ${hr * 0.62},${hcy - hr * 0.55} Q 0,${hcy - hr * 0.8} ${-hr * 0.62},${hcy - hr * 0.55} Q ${-hr * 1.02},${hcy - hr * 0.2} ${-hr * 1.3},${hcy + hr * 0.2} Z`} fill={veil} />}
    </g>
  );
};

/* Herodes: trono en sombra + figura oscura con corona y cetro. Amenaza sobria (sin violencia). */
export const Herodes: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const pulso = 0.5 + 0.5 * Math.sin(f * 0.07);
  return (
    <g transform={`translate(0 20) scale(${s})`} opacity={Math.min(1, p * 2)} style={{ transformOrigin: "0px 150px" }}>
      <ellipse cx={0} cy={300} rx={260} ry={200} fill="url(#inRed)" opacity={0.3 + 0.3 * pulso} />
      <ellipse cx={0} cy={158} rx={190} ry={26} fill="#000" opacity={0.3} />
      {/* trono */}
      <rect x={-96} y={-150} width={192} height={320} rx={14} fill="#180f26" stroke="#5a2130" strokeWidth={3} />
      <rect x={-120} y={-150} width={34} height={320} rx={10} fill="#140b20" />
      <rect x={86} y={-150} width={34} height={320} rx={10} fill="#140b20" />
      {/* figura oscura sentada */}
      <path d="M -70,150 Q -78,-40 0,-56 Q 78,-40 70,150 Z" fill="#241634" />
      <path d="M -70,150 Q -78,-40 0,-56 Q 78,-40 70,150 Z" fill="none" stroke="#4a2a44" strokeWidth={2} />
      {/* cabeza en sombra */}
      <circle cx={0} cy={-96} r={38} fill="#2a1b3e" />
      {/* corona dentada (oro apagado) */}
      <path d="M -40,-120 L -40,-138 L -26,-126 L -13,-146 L 0,-126 L 13,-146 L 26,-126 L 40,-138 L 40,-120 Z" fill="#9c7a35" stroke="#caa258" strokeWidth={2} />
      {/* cetro */}
      <line x1={64} y1={-30} x2={64} y2={150} stroke="#5a4326" strokeWidth={7} strokeLinecap="round" />
      <circle cx={64} cy={-40} r={12} fill="#9c7a35" />
      {/* ojos fríos */}
      <circle cx={-12} cy={-98} r={3.2} fill="#e65a6b" opacity={0.8 * pulso + 0.2} />
      <circle cx={12} cy={-98} r={3.2} fill="#e65a6b" opacity={0.8 * pulso + 0.2} />
    </g>
  );
};

/* Borrico (silueta cálida) para la huida. Mirando a la derecha. */
const Borrico: React.FC = () => (
  <g>
    <ellipse cx={0} cy={150} rx={160} ry={22} fill="#000" opacity={0.26} />
    {/* patas */}
    {[-78, -40, 40, 78].map((x, i) => <rect key={i} x={x - 9} y={60} width={18} height={92} rx={8} fill="#5a4a3a" />)}
    {/* cuerpo */}
    <ellipse cx={0} cy={44} rx={132} ry={64} fill="#6b5744" />
    <ellipse cx={0} cy={44} rx={132} ry={64} fill="none" stroke="#4a3b2c" strokeWidth={3} opacity={0.5} />
    {/* grupa + cola */}
    <path d="M -128,20 Q -168,30 -150,86" stroke="#4a3b2c" strokeWidth={8} fill="none" strokeLinecap="round" />
    {/* cuello + cabeza (derecha) */}
    <path d="M 108,10 Q 168,-30 176,24 L 150,70 Q 120,60 112,36 Z" fill="#6b5744" />
    <ellipse cx={176} cy={18} rx={34} ry={26} fill="#6b5744" />
    <ellipse cx={196} cy={20} rx={14} ry={10} fill="#5a4a3a" />
    {/* orejas */}
    <path d="M 160,-10 L 150,-50 L 172,-18 Z" fill="#5a4a3a" />
    <path d="M 176,-8 L 178,-52 L 192,-16 Z" fill="#5a4a3a" />
    <circle cx={186} cy={12} r={3.2} fill="#2a2016" />
  </g>
);

/* Huida a Egipto: José guía (izq) con cayado, María sobre el borrico con el Niño (glow),
   estrella guía arriba-derecha. El grupo "avanza" (respiración). */
export const Huida: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const paso = Math.sin(f * 0.12) * 4;
  const halo = 0.7 + 0.3 * Math.sin(f * 0.06);
  const pj = ap(p, 0, 0.6), pb = ap(p, 0.2, 0.6), pm = ap(p, 0.4, 0.6);
  return (
    <g transform={`translate(0 40) scale(${s})`} opacity={Math.min(1, p * 2)} style={{ transformOrigin: "0px 150px" }}>
      <ellipse cx={0} cy={-30} rx={300} ry={230} fill="url(#inGlow)" opacity={0.3} />
      {/* José delante-izquierda, caminando, con cayado */}
      <g transform={`translate(${-210 + paso} 0)`} opacity={Math.min(1, pj * 2)}>
        {pj > 0.3 && <path d="M 56,150 L 70,-120 Q 70,-150 44,-150" stroke="#6b4a24" strokeWidth={8} fill="none" strokeLinecap="round" />}
        <Figura x={0} y={150} h={196} w={56} robe="#8a5e2e" robe2="#a87c40" hair="#3a2a1a" beard="#5b4327" face lean={-3} p={pj} />
      </g>
      {/* borrico al centro con paso */}
      <g transform={`translate(${44 - paso} 0)`} opacity={Math.min(1, pb * 2)}>
        <Borrico />
        {/* María sentada sobre el borrico, con el Niño */}
        {pm > 0.1 && (
          <g transform="translate(-6 -70)" opacity={Math.min(1, pm * 2)}>
            {/* medio cuerpo de María (velo + nimbo) */}
            <path d="M -58,40 Q -64,-80 0,-96 Q 64,-80 58,40 Z" fill="#5b3f7a" />
            <path d="M -58,40 Q -64,-80 0,-96 Q 64,-80 58,40 Z" fill="none" stroke="#7a5aa0" strokeWidth={3} opacity={0.6} />
            <circle cx={0} cy={-120} r={30} fill="#e9c6a0" />
            <circle cx={0} cy={-120} r={44} fill="none" stroke="#f4c46a" strokeWidth={4} opacity={halo} />
            <path d="M -40,-110 Q 0,-168 40,-110 Q 30,-134 18,-146 Q 0,-156 -18,-146 Q -30,-134 -40,-110 Z" fill="#dcb6e6" />
            {/* el Niño (glow) en el regazo */}
            <circle cx={30} cy={2} r={46} fill="url(#inWhite)" opacity={0.5 + 0.5 * halo} />
            <ellipse cx={30} cy={2} rx={30} ry={20} fill="#f7f0de" transform="rotate(-14 30 2)" />
            <circle cx={10} cy={-4} r={13} fill="#f0d3b2" />
            <circle cx={10} cy={-4} r={19} fill="none" stroke="#f4c46a" strokeWidth={3} opacity={halo} />
          </g>
        )}
      </g>
    </g>
  );
};

/* Raquel: mujer con velo, inclinada, llorando; cunas vacías; penumbra fría. */
export const Raquel: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const lagrima = (interpolate((f % 90) / 90, [0, 1], [0, 60]));
  const lop = Math.sin((f % 90) / 90 * Math.PI);
  const cuna = (x: number, pp: number) => (
    <g transform={`translate(${x} 150)`} opacity={Math.min(1, pp * 2)}>
      <path d="M -48,0 Q 0,30 48,0 L 40,-6 Q 0,20 -40,-6 Z" fill="#2a2440" stroke="#5a6aa0" strokeWidth={2.5} />
      <line x1={-30} y1={-4} x2={-24} y2={-30} stroke="#5a6aa0" strokeWidth={2.5} />
      <line x1={30} y1={-4} x2={24} y2={-30} stroke="#5a6aa0" strokeWidth={2.5} />
    </g>
  );
  return (
    <g transform={`translate(0 20) scale(${s})`} opacity={Math.min(1, p * 2)} style={{ transformOrigin: "0px 150px" }}>
      <ellipse cx={0} cy={60} rx={320} ry={260} fill="url(#inCold)" opacity={0.5} />
      {cuna(-200, ap(p, 0.2, 0.5))}
      {cuna(210, ap(p, 0.35, 0.5))}
      {/* Raquel, inclinada hacia delante, con velo (duelo) */}
      <g transform="rotate(5)">
        <Figura x={0} y={150} h={190} w={66} robe="#45406a" robe2="#5a5488" veil="#aab4de" face faceDown lean={0} p={p} />
      </g>
      {/* lágrima que resbala por la mejilla */}
      <circle cx={18} cy={-190 + lagrima} r={4.5} fill="#cfe0ff" opacity={0.75 * lop} />
    </g>
  );
};

/* Lucecitas (almas) que ascienden; de frías a blancas. */
export const Luces: React.FC<{ p: number; f: number; n?: number }> = ({ p, f, n = 16 }) => {
  if (p <= 0) return null;
  const arr = Array.from({ length: n }, (_, i) => ({
    x: (random("lx" + i) - 0.5) * 620,
    base: 180 + random("lb" + i) * 120,
    v: 0.6 + random("lv" + i) * 0.9,
    r: 4 + random("lr" + i) * 7,
    ph: random("lp" + i) * 6,
  }));
  return (
    <g opacity={Math.min(1, p * 2)}>
      {arr.map((m, i) => {
        const t = ((f * m.v + m.ph * 30) % 300) / 300;      // 0..1 ciclo de subida
        const y = m.base - t * 560;
        const op = Math.sin(t * Math.PI) * clamp01(p * 1.4);
        const r = m.r * (0.7 + 0.3 * Math.sin(f * 0.1 + m.ph));
        return (
          <g key={i} opacity={op}>
            <circle cx={m.x} cy={y} r={r * 3} fill="url(#inWhite)" opacity={0.5} />
            <circle cx={m.x} cy={y} r={r} fill="#ffffff" />
          </g>
        );
      })}
    </g>
  );
};

/* Flores de los mártires: capullos/rosas blancas con brillo de amanecer. */
export const Flores: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const flor = (x: number, y: number, sc: number, pp: number, bud = false) => {
    const o = Math.min(1, pp * 2);
    const sw = 0.9 + 0.1 * Math.sin(f * 0.08 + x);
    return (
      <g key={`${x},${y}`} transform={`translate(${x} ${y}) scale(${back(pp) * sc * sw})`} opacity={o} style={{ transformOrigin: `${x}px ${y}px` }}>
        <circle r={60} fill="url(#inWhite)" opacity={0.4} />
        {/* tallo */}
        <path d={`M 0,0 Q 6,60 0,120`} stroke="#6f8a5a" strokeWidth={6} fill="none" strokeLinecap="round" />
        {bud ? (
          <g><ellipse cy={-6} rx={16} ry={26} fill="#f3f0ff" /><path d="M -16,2 Q 0,-10 16,2" stroke="#6f8a5a" strokeWidth={4} fill="none" /></g>
        ) : (
          <g>
            {Array.from({ length: 6 }, (_, k) => {
              const a = (k * Math.PI) / 3;
              return <ellipse key={k} cx={Math.cos(a) * 20} cy={Math.sin(a) * 20 - 6} rx={14} ry={24} fill="#f6f4ff" transform={`rotate(${(a * 180) / Math.PI + 90} ${Math.cos(a) * 20} ${Math.sin(a) * 20 - 6})`} />;
            })}
            <circle cy={-6} r={12} fill="#f4c46a" />
          </g>
        )}
      </g>
    );
  };
  return (
    <g transform={`translate(0 30) scale(${s})`} opacity={Math.min(1, p * 2)} style={{ transformOrigin: "0px 150px" }}>
      <ellipse cx={0} cy={168} rx={330} ry={34} fill="url(#inDawn)" opacity={0.7} />
      {flor(-230, 150, 1.0, ap(p, 0.0, 0.5), true)}
      {flor(-120, 150, 1.25, ap(p, 0.15, 0.5))}
      {flor(0, 150, 1.5, ap(p, 0.3, 0.5))}
      {flor(130, 150, 1.25, ap(p, 0.2, 0.5))}
      {flor(240, 150, 1.0, ap(p, 0.35, 0.5), true)}
    </g>
  );
};

/* Cordero con estandarte (vexillum, cruz roja) y nimbo. Blanco luminoso. */
export const Cordero: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const g = 0.7 + 0.3 * Math.sin(f * 0.07);
  return (
    <g transform={`translate(0 10) scale(${s})`} opacity={Math.min(1, p * 2)} style={{ transformOrigin: "0px 150px" }}>
      <circle cx={0} cy={30} r={210} fill="url(#inWhite)" opacity={0.4 * g + 0.2} />
      <ellipse cx={0} cy={158} rx={150} ry={22} fill="#000" opacity={0.22} />
      {/* estandarte */}
      <line x1={92} y1={-120} x2={92} y2={120} stroke="#e8e4f2" strokeWidth={7} strokeLinecap="round" />
      <path d="M 92,-116 L 168,-100 L 92,-84 Z" fill="#f6f4ff" stroke="#e65a6b" strokeWidth={0} />
      <path d="M 120,-108 l 0,16 M 112,-100 l 16,0" stroke="#e65a6b" strokeWidth={5} />
      {/* patas */}
      {[-52, -20, 20, 52].map((x, i) => <rect key={i} x={x - 7} y={70} width={14} height={80} rx={7} fill="#e9e6f2" />)}
      {/* cuerpo lanudo */}
      <ellipse cx={0} cy={42} rx={92} ry={66} fill="#f7f6ff" />
      {Array.from({ length: 9 }, (_, k) => <circle key={k} cx={-70 + k * 18} cy={6 + (k % 2) * 10} r={16} fill="#ffffff" />)}
      {/* cabeza */}
      <ellipse cx={-78} cy={6} rx={30} ry={34} fill="#f2f0fb" />
      <circle cx={-88} cy={0} r={3.4} fill="#4a4660" />
      <circle cx={-98} cy={-28} r={34} fill="none" stroke="#f4c46a" strokeWidth={5} opacity={0.9 * g + 0.1} />
      <path d="M -104,-30 l 0,-14 M -108,-26 l -12,0" stroke="#f4c46a" strokeWidth={4} opacity={0.9} />
    </g>
  );
};

/* Niños de blanco con palmas, siguiendo al Cordero. El blanco ejército. */
export const NinosBlancos: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const nino = (x: number, sc: number, pp: number, k: number) => {
    const o = Math.min(1, pp * 2);
    const bob = Math.sin(f * 0.09 + k) * 3;
    const halo = 0.7 + 0.3 * Math.sin(f * 0.08 + k);
    return (
      <g key={x} transform={`translate(${x} ${bob}) scale(${back(pp) * sc})`} opacity={o} style={{ transformOrigin: `${x}px 150px` }}>
        {/* palma */}
        <path d="M 44,150 L 40,30" stroke="#caa258" strokeWidth={5} strokeLinecap="round" />
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M 40,34 Q ${54 + i * 6},${18 - i * 8} ${40 + (i - 2) * 16},${6 - Math.abs(i - 2) * 6}`} stroke="#7fae63" strokeWidth={4} fill="none" strokeLinecap="round" />)}
        {/* cuerpo blanco */}
        <path d="M -34,150 Q -40,30 0,20 Q 40,30 34,150 Z" fill="#f6f6ff" />
        <path d="M -34,150 Q -40,30 0,20 Q 40,30 34,150 Z" fill="none" stroke="#d8d8ee" strokeWidth={2} />
        {/* cabeza + nimbo */}
        <circle cx={0} cy={-8} r={26} fill="#f0d8c0" />
        <circle cx={0} cy={-8} r={37} fill="none" stroke="#f4c46a" strokeWidth={4} opacity={halo} />
        <circle cx={-9} cy={-10} r={2.6} fill="#5b4636" />
        <circle cx={9} cy={-10} r={2.6} fill="#5b4636" />
        <path d="M -8,2 Q 0,8 8,2" stroke="#5b4636" strokeWidth={2.2} fill="none" strokeLinecap="round" />
      </g>
    );
  };
  return (
    <g transform={`translate(0 40) scale(${s})`} opacity={Math.min(1, p * 2)} style={{ transformOrigin: "0px 150px" }}>
      {nino(-250, 0.72, ap(p, 0.0, 0.5), 1)}
      {nino(-140, 0.86, ap(p, 0.12, 0.5), 2)}
      {nino(140, 0.86, ap(p, 0.18, 0.5), 3)}
      {nino(250, 0.72, ap(p, 0.28, 0.5), 4)}
    </g>
  );
};

/* Cruz de luz suave (enlace salvación). */
export const CruzLuz: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const g = 0.7 + 0.3 * Math.sin(f * 0.06);
  return (
    <g transform={`translate(0 10) scale(${s})`} opacity={Math.min(1, p * 2)}>
      <circle cx={0} cy={0} r={240} fill="url(#inWhite)" opacity={0.3 * g} />
      <g stroke="#fff6dc" strokeWidth={22} strokeLinecap="round" opacity={0.95}>
        <line x1={0} y1={-150} x2={0} y2={150} />
        <line x1={-86} y1={-56} x2={86} y2={-56} />
      </g>
      <g stroke="#f4c46a" strokeWidth={7} strokeLinecap="round" opacity={0.6 * g + 0.3}>
        <line x1={0} y1={-150} x2={0} y2={150} />
        <line x1={-86} y1={-56} x2={86} y2={-56} />
      </g>
    </g>
  );
};

/* Estrella guía. */
export const Estrella: React.FC<{ x: number; y: number; p: number; f: number }> = ({ x, y, p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const pts = Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 11 : 30; const a = (k * Math.PI) / 5 - Math.PI / 2; return `${r * Math.cos(a)},${r * Math.sin(a)}`; }).join(" ");
  const tw = 0.8 + 0.2 * Math.sin(f * 0.14);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, p * 2)}>
      <circle r={90} fill="url(#inGlow)" opacity={tw} />
      <polygon points={pts} fill="#f7d98b" />
      <polygon points={pts} fill="#fff6dc" transform="scale(0.5)" />
    </g>
  );
};

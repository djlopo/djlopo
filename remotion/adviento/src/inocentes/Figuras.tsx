import React from "react";
import { Easing, interpolate, random } from "remotion";

/* Santos Inocentes — figuras con acabado "casi real": luz direccional (clave arriba-izq),
   sombreado de material (PBR 2D con degradados), luz de contorno (rim), oclusión de
   contacto y reflejos de suelo. Respeto total (sin violencia). Centrado en (0,0); suelo y≈150. */

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const back = (p: number) => Easing.out(Easing.back(1.7))(Math.min(1, Math.max(0, p)));
const ap = (v: number, o = 0, d = 1) => back(interpolate(v, [o, o + d], [0, 1], CL));
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// --- helpers de color para iluminación/material ---
const _h = (c: string) => { const s = c.replace("#", ""); return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]; };
const _x = (r: number, g: number, b: number) => "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const lighten = (c: string, f: number) => { const [r, g, b] = _h(c); return _x(r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f); };
const darken = (c: string, f: number) => { const [r, g, b] = _h(c); return _x(r * (1 - f), g * (1 - f), b * (1 - f)); };

let _gid = 0;
const useGid = () => React.useMemo(() => `g${(_gid++).toString(36)}`, []);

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
    {/* oro metálico con especular */}
    <linearGradient id="inGold" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stopColor="#ffe6a6" />
      <stop offset="0.45" stopColor="#f4c46a" />
      <stop offset="1" stopColor="#9c7a35" />
    </linearGradient>
    {/* difuminado para reflejos/sombras */}
    <filter id="inBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4" /></filter>
    <filter id="inSoft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9" /></filter>
  </defs>
);

/* Reflejo planar: copia espejada, difuminada y tenue bajo el suelo (groundY). */
const Reflejo: React.FC<{ groundY: number; op?: number; children: React.ReactNode }> = ({ groundY, op = 0.16, children }) => (
  <g transform={`matrix(1 0 0 -1 0 ${2 * groundY})`} opacity={op} style={{ filter: "url(#inBlur)" }}>{children}</g>
);

// --- Figura genérica con luz direccional (clave arriba-izq) + rim + material ---
const Figura: React.FC<{ x: number; y: number; h?: number; w?: number; robe: string; robe2?: string; veil?: string; hair?: string; beard?: string; halo?: boolean; face?: boolean; faceDown?: boolean; lean?: number; p: number }> =
({ x, y, h = 130, w = 46, robe, robe2, veil, hair, beard, halo = false, face = false, faceDown = false, lean = 0, p }) => {
  if (p <= 0) return null;
  const s = back(p);
  const hr = w * 0.44;
  const hcy = -h - hr * 0.5;
  const g = useGid();
  const piel = "#e3bd93";
  const bodyPath = `M ${-w},0 Q ${-w},${-h * 0.72} ${-w * 0.44},${-h * 0.92} Q 0,${-h} ${w * 0.44},${-h * 0.92} Q ${w},${-h * 0.72} ${w},0 Z`;
  const rimPath = `M ${-w},0 Q ${-w},${-h * 0.72} ${-w * 0.44},${-h * 0.92} Q 0,${-h} ${w * 0.44},${-h * 0.92}`;
  return (
    <g transform={`translate(${x} ${y + (1 - s) * 40}) scale(${s}) rotate(${lean})`} style={{ transformOrigin: `0px ${y}px` }} opacity={Math.min(1, p * 2)}>
      <defs>
        {/* túnica: luz clave arriba-izq, sombra abajo-der */}
        <linearGradient id={`rb${g}`} x1="0" y1="0.05" x2="1" y2="1">
          <stop offset="0" stopColor={lighten(robe, 0.3)} />
          <stop offset="0.5" stopColor={robe} />
          <stop offset="1" stopColor={darken(robe, 0.38)} />
        </linearGradient>
        {/* piel esférica */}
        <radialGradient id={`sk${g}`} cx="0.38" cy="0.32" r="0.72">
          <stop offset="0" stopColor={lighten(piel, 0.22)} />
          <stop offset="0.6" stopColor={piel} />
          <stop offset="1" stopColor={darken(piel, 0.34)} />
        </radialGradient>
        {robe2 && (
          <linearGradient id={`mt${g}`} x1="0" y1="0" x2="0.9" y2="1">
            <stop offset="0" stopColor={lighten(robe2, 0.26)} />
            <stop offset="1" stopColor={darken(robe2, 0.3)} />
          </linearGradient>
        )}
      </defs>
      {/* oclusión de contacto */}
      <ellipse cx={2} cy={4} rx={w * 1.0} ry={13} fill="#000" opacity={0.3} style={{ filter: "url(#inBlur)" }} />
      {/* cuerpo */}
      <path d={bodyPath} fill={`url(#rb${g})`} />
      {/* sombra interior inferior (AO de pliegues) */}
      <path d={`M ${-w},0 Q 0,${-h * 0.2} ${w},0 L ${w * 0.9},${-h * 0.02} Q 0,${-h * 0.12} ${-w * 0.9},${-h * 0.02} Z`} fill="#000" opacity={0.18} />
      {/* rim light (contorno iluminado arriba-izq) */}
      <path d={rimPath} stroke={lighten(robe, 0.7)} strokeWidth={3.2} fill="none" opacity={0.5} strokeLinecap="round" />
      {/* cuello */}
      <rect x={-w * 0.17} y={hcy + hr * 0.45} width={w * 0.34} height={hr * 0.95} rx={w * 0.1} fill={darken(piel, 0.14)} />
      {/* manto */}
      {robe2 && <path d={`M ${-w * 0.86},${-h * 0.72} Q 0,${-h * 0.99} ${w * 0.86},${-h * 0.72} L ${w * 0.62},${-h * 0.42} Q 0,${-h * 0.58} ${-w * 0.62},${-h * 0.42} Z`} fill={`url(#mt${g})`} opacity={0.95} />}
      {halo && <circle cx={0} cy={hcy} r={hr * 1.5} fill="none" stroke="url(#inGold)" strokeWidth={5} opacity={0.92} />}
      {hair && <ellipse cx={0} cy={hcy + hr * 0.12} rx={hr * 1.12} ry={hr * 1.15} fill={hair} />}
      {/* cabeza */}
      <circle cx={0} cy={hcy} r={hr} fill={`url(#sk${g})`} />
      {/* rim en la cabeza (arriba-izq) */}
      <path d={`M ${-hr * 0.92},${hcy - hr * 0.1} A ${hr} ${hr} 0 0 1 ${hr * 0.1},${hcy - hr * 0.98}`} stroke={lighten(piel, 0.5)} strokeWidth={2.4} fill="none" opacity={0.6} strokeLinecap="round" />
      {beard && <path d={`M ${-hr * 0.82},${hcy + hr * 0.05} Q ${-hr * 0.5},${hcy + hr * 1.6} 0,${hcy + hr * 1.62} Q ${hr * 0.5},${hcy + hr * 1.6} ${hr * 0.82},${hcy + hr * 0.05} Q 0,${hcy + hr * 0.7} ${-hr * 0.82},${hcy + hr * 0.05} Z`} fill={darken(hair || "#3a2a1a", 0.1)} />}
      {face && (
        <g stroke="#4a3526" strokeWidth={2.4} strokeLinecap="round" fill="none">
          {faceDown ? (<>
            <path d={`M ${-hr * 0.42},${hcy + hr * 0.18} Q ${-hr * 0.26},${hcy + hr * 0.3} ${-hr * 0.1},${hcy + hr * 0.18}`} />
            <path d={`M ${hr * 0.1},${hcy + hr * 0.18} Q ${hr * 0.26},${hcy + hr * 0.3} ${hr * 0.42},${hcy + hr * 0.18}`} />
          </>) : (<>
            <circle cx={-hr * 0.28} cy={hcy + hr * 0.08} r={2.8} fill="#4a3526" stroke="none" />
            <circle cx={hr * 0.28} cy={hcy + hr * 0.08} r={2.8} fill="#4a3526" stroke="none" />
          </>)}
        </g>
      )}
      {veil && (<>
        <defs><linearGradient id={`vl${g}`} x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stopColor={lighten(veil, 0.22)} /><stop offset="1" stopColor={darken(veil, 0.26)} /></linearGradient></defs>
        <path d={`M ${-hr * 1.3},${hcy + hr * 0.2} Q 0,${hcy - hr * 1.7} ${hr * 1.3},${hcy + hr * 0.2} Q ${hr * 1.02},${hcy - hr * 0.2} ${hr * 0.62},${hcy - hr * 0.55} Q 0,${hcy - hr * 0.8} ${-hr * 0.62},${hcy - hr * 0.55} Q ${-hr * 1.02},${hcy - hr * 0.2} ${-hr * 1.3},${hcy + hr * 0.2} Z`} fill={`url(#vl${g})`} />
      </>)}
    </g>
  );
};

/* Herodes: trono en sombra + figura oscura con corona y cetro. Amenaza sobria. */
export const Herodes: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const pulso = 0.5 + 0.5 * Math.sin(f * 0.07);
  const g = useGid();
  return (
    <g transform={`translate(0 20) scale(${s})`} opacity={Math.min(1, p * 2)} style={{ transformOrigin: "0px 150px" }}>
      <defs>
        <linearGradient id={`tr${g}`} x1="0" y1="0" x2="0.7" y2="1"><stop offset="0" stopColor="#241634" /><stop offset="1" stopColor="#0d0718" /></linearGradient>
        <linearGradient id={`rob${g}`} x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stopColor="#30204a" /><stop offset="1" stopColor="#130b22" /></linearGradient>
      </defs>
      <ellipse cx={0} cy={300} rx={260} ry={200} fill="url(#inRed)" opacity={0.3 + 0.3 * pulso} />
      <ellipse cx={0} cy={158} rx={190} ry={26} fill="#000" opacity={0.34} style={{ filter: "url(#inBlur)" }} />
      <rect x={-96} y={-150} width={192} height={320} rx={14} fill={`url(#tr${g})`} stroke="#5a2130" strokeWidth={3} />
      <rect x={-120} y={-150} width={34} height={320} rx={10} fill="#140b20" />
      <rect x={86} y={-150} width={34} height={320} rx={10} fill="#140b20" />
      <path d="M -70,150 Q -78,-40 0,-56 Q 78,-40 70,150 Z" fill={`url(#rob${g})`} />
      <path d="M -70,150 Q -78,-40 0,-56 Q 78,-40 70,150 Z" fill="none" stroke="#4a2a44" strokeWidth={2} />
      {/* rim frío del manto */}
      <path d="M -70,150 Q -78,-40 0,-56" stroke="#5a4a7a" strokeWidth={2.4} fill="none" opacity={0.5} />
      <circle cx={0} cy={-96} r={38} fill="#241530" />
      <path d="M -40,-120 L -40,-138 L -26,-126 L -13,-146 L 0,-126 L 13,-146 L 26,-126 L 40,-138 L 40,-120 Z" fill="url(#inGold)" stroke="#caa258" strokeWidth={1.5} />
      <line x1={64} y1={-30} x2={64} y2={150} stroke="#5a4326" strokeWidth={7} strokeLinecap="round" />
      <circle cx={64} cy={-40} r={12} fill="url(#inGold)" />
      <circle cx={-12} cy={-98} r={3.2} fill="#e65a6b" opacity={0.8 * pulso + 0.2} />
      <circle cx={12} cy={-98} r={3.2} fill="#e65a6b" opacity={0.8 * pulso + 0.2} />
    </g>
  );
};

/* Borrico con sombreado de volumen (luz arriba-izq). Mirando a la derecha. */
const Borrico: React.FC = () => {
  const g = useGid();
  return (
    <g>
      <defs>
        <linearGradient id={`bd${g}`} x1="0" y1="0" x2="0.5" y2="1"><stop offset="0" stopColor="#8a7258" /><stop offset="0.5" stopColor="#6b5744" /><stop offset="1" stopColor="#44372a" /></linearGradient>
      </defs>
      <ellipse cx={0} cy={150} rx={160} ry={22} fill="#000" opacity={0.3} style={{ filter: "url(#inBlur)" }} />
      {[-78, -40, 40, 78].map((x, i) => <rect key={i} x={x - 9} y={60} width={18} height={92} rx={8} fill={i < 2 ? "#4a3b2c" : "#5a4a3a"} />)}
      <ellipse cx={0} cy={44} rx={132} ry={64} fill={`url(#bd${g})`} />
      <path d="M -120,8 Q 0,-28 120,8" stroke={lighten("#6b5744", 0.5)} strokeWidth={3} fill="none" opacity={0.4} />
      <path d="M -128,20 Q -168,30 -150,86" stroke="#4a3b2c" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M 108,10 Q 168,-30 176,24 L 150,70 Q 120,60 112,36 Z" fill={`url(#bd${g})`} />
      <ellipse cx={176} cy={18} rx={34} ry={26} fill={`url(#bd${g})`} />
      <ellipse cx={196} cy={20} rx={14} ry={10} fill="#5a4a3a" />
      <path d="M 160,-10 L 150,-50 L 172,-18 Z" fill="#5a4a3a" />
      <path d="M 176,-8 L 178,-52 L 192,-16 Z" fill="#5a4a3a" />
      <circle cx={186} cy={12} r={3.2} fill="#2a2016" />
    </g>
  );
};

/* Maria con el Nino sobre el borrico (medio cuerpo, con volumen). */
const MariaNino: React.FC<{ halo: number }> = ({ halo }) => {
  const g = useGid();
  return (
    <g transform="translate(-6 -70)">
      <defs>
        <linearGradient id={`mr${g}`} x1="0" y1="0" x2="0.9" y2="1"><stop offset="0" stopColor={lighten("#5b3f7a", 0.3)} /><stop offset="0.5" stopColor="#5b3f7a" /><stop offset="1" stopColor={darken("#5b3f7a", 0.36)} /></linearGradient>
        <linearGradient id={`vm${g}`} x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stopColor={lighten("#dcb6e6", 0.2)} /><stop offset="1" stopColor={darken("#dcb6e6", 0.24)} /></linearGradient>
        <radialGradient id={`sm${g}`} cx="0.38" cy="0.3" r="0.72"><stop offset="0" stopColor={lighten("#e3bd93", 0.22)} /><stop offset="0.6" stopColor="#e3bd93" /><stop offset="1" stopColor={darken("#e3bd93", 0.32)} /></radialGradient>
      </defs>
      <path d="M -58,40 Q -64,-80 0,-96 Q 64,-80 58,40 Z" fill={`url(#mr${g})`} />
      <path d="M -58,40 Q -64,-80 0,-96" stroke={lighten("#5b3f7a", 0.6)} strokeWidth={2.6} fill="none" opacity={0.45} />
      <circle cx={0} cy={-120} r={30} fill={`url(#sm${g})`} />
      <circle cx={0} cy={-120} r={44} fill="none" stroke="url(#inGold)" strokeWidth={4} opacity={halo} />
      <path d="M -40,-110 Q 0,-168 40,-110 Q 30,-134 18,-146 Q 0,-156 -18,-146 Q -30,-134 -40,-110 Z" fill={`url(#vm${g})`} />
      {/* el Nino (glow emisivo) */}
      <circle cx={30} cy={2} r={46} fill="url(#inWhite)" opacity={0.5 + 0.5 * halo} />
      <ellipse cx={30} cy={2} rx={30} ry={20} fill="#f7f0de" transform="rotate(-14 30 2)" />
      <circle cx={10} cy={-4} r={13} fill="#f0d3b2" />
      <circle cx={10} cy={-4} r={19} fill="none" stroke="url(#inGold)" strokeWidth={3} opacity={halo} />
    </g>
  );
};

/* Huida a Egipto: Jose guia (izq), Maria sobre el borrico con el Nino, estrella guia. */
export const Huida: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const paso = Math.sin(f * 0.12) * 4;
  const halo = 0.7 + 0.3 * Math.sin(f * 0.06);
  const pj = ap(p, 0, 0.6), pb = ap(p, 0.2, 0.6), pm = ap(p, 0.4, 0.6);
  return (
    <g transform={`translate(0 40) scale(${s})`} opacity={Math.min(1, p * 2)} style={{ transformOrigin: "0px 150px" }}>
      <ellipse cx={0} cy={-30} rx={300} ry={230} fill="url(#inGlow)" opacity={0.3} />
      <g transform={`translate(${-210 + paso} 0)`} opacity={Math.min(1, pj * 2)}>
        {pj > 0.3 && <path d="M 56,150 L 70,-120 Q 70,-150 44,-150" stroke="#6b4a24" strokeWidth={8} fill="none" strokeLinecap="round" />}
        <Figura x={0} y={150} h={196} w={56} robe="#8a5e2e" robe2="#a87c40" hair="#3a2a1a" beard="#3a2a1a" face lean={-3} p={pj} />
      </g>
      <g transform={`translate(${44 - paso} 0)`} opacity={Math.min(1, pb * 2)}>
        <Borrico />
        {pm > 0.1 && <g opacity={Math.min(1, pm * 2)}><MariaNino halo={halo} /></g>}
      </g>
    </g>
  );
};

/* Raquel: mujer con velo, inclinada, llorando; cunas vacias; penumbra fria. */
export const Raquel: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const lagrima = interpolate((f % 90) / 90, [0, 1], [0, 60]);
  const lop = Math.sin((f % 90) / 90 * Math.PI);
  const cuna = (x: number, pp: number) => (
    <g transform={`translate(${x} 150)`} opacity={Math.min(1, pp * 2)} key={x}>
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
      <g transform="rotate(5)">
        <Figura x={0} y={150} h={190} w={66} robe="#45406a" robe2="#5a5488" veil="#aab4de" face faceDown lean={0} p={p} />
      </g>
      <circle cx={18} cy={-190 + lagrima} r={4.5} fill="#cfe0ff" opacity={0.75 * lop} />
    </g>
  );
};

/* Lucecitas (almas) que ascienden. */
export const Luces: React.FC<{ p: number; f: number; n?: number }> = ({ p, f, n = 16 }) => {
  if (p <= 0) return null;
  const arr = Array.from({ length: n }, (_, i) => ({
    x: (random("lx" + i) - 0.5) * 620, base: 180 + random("lb" + i) * 120,
    v: 0.6 + random("lv" + i) * 0.9, r: 4 + random("lr" + i) * 7, ph: random("lp" + i) * 6,
  }));
  return (
    <g opacity={Math.min(1, p * 2)}>
      {arr.map((m, i) => {
        const t = ((f * m.v + m.ph * 30) % 300) / 300;
        const y = m.base - t * 560;
        const op = Math.sin(t * Math.PI) * clamp01(p * 1.4);
        const r = m.r * (0.7 + 0.3 * Math.sin(f * 0.1 + m.ph));
        return (<g key={i} opacity={op}><circle cx={m.x} cy={y} r={r * 3} fill="url(#inWhite)" opacity={0.5} /><circle cx={m.x} cy={y} r={r} fill="#ffffff" /></g>);
      })}
    </g>
  );
};

/* Flores de los mártires con volumen y suelo reflectante. */
export const Flores: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const g = useGid();
  const flor = (x: number, y: number, sc: number, pp: number, bud = false) => {
    const o = Math.min(1, pp * 2);
    const sw = 0.9 + 0.1 * Math.sin(f * 0.08 + x);
    return (
      <g key={`${x},${y}`} transform={`translate(${x} ${y}) scale(${back(pp) * sc * sw})`} opacity={o} style={{ transformOrigin: `${x}px ${y}px` }}>
        <circle r={60} fill="url(#inWhite)" opacity={0.4} />
        <path d={`M 0,0 Q 6,60 0,120`} stroke="#6f8a5a" strokeWidth={6} fill="none" strokeLinecap="round" />
        {bud ? (
          <g><ellipse cy={-6} rx={16} ry={26} fill={`url(#pt${g})`} /><path d="M -16,2 Q 0,-10 16,2" stroke="#6f8a5a" strokeWidth={4} fill="none" /></g>
        ) : (
          <g>
            {Array.from({ length: 6 }, (_, k) => { const a = (k * Math.PI) / 3; return <ellipse key={k} cx={Math.cos(a) * 20} cy={Math.sin(a) * 20 - 6} rx={14} ry={24} fill={`url(#pt${g})`} transform={`rotate(${(a * 180) / Math.PI + 90} ${Math.cos(a) * 20} ${Math.sin(a) * 20 - 6})`} />; })}
            <circle cy={-6} r={12} fill="url(#inGold)" />
          </g>
        )}
      </g>
    );
  };
  return (
    <g transform={`translate(0 30) scale(${s})`} opacity={Math.min(1, p * 2)} style={{ transformOrigin: "0px 150px" }}>
      <defs><radialGradient id={`pt${g}`} cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffffff" /><stop offset="0.7" stopColor="#f0eeff" /><stop offset="1" stopColor="#c9c6e0" /></radialGradient></defs>
      {/* suelo reflectante */}
      <ellipse cx={0} cy={172} rx={340} ry={40} fill="url(#inDawn)" opacity={0.7} />
      <ellipse cx={0} cy={176} rx={300} ry={26} fill="#ffffff" opacity={0.05} />
      {flor(-230, 150, 1.0, ap(p, 0.0, 0.5), true)}
      {flor(-120, 150, 1.25, ap(p, 0.15, 0.5))}
      {flor(0, 150, 1.5, ap(p, 0.3, 0.5))}
      {flor(130, 150, 1.25, ap(p, 0.2, 0.5))}
      {flor(240, 150, 1.0, ap(p, 0.35, 0.5), true)}
    </g>
  );
};

/* Cordero con estandarte, lana con volumen, nimbo metalico y reflejo de suelo. */
export const Cordero: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const g = 0.7 + 0.3 * Math.sin(f * 0.07);
  const gid = useGid();
  const cuerpo = (
    <g>
      <line x1={92} y1={-120} x2={92} y2={120} stroke="#e8e4f2" strokeWidth={7} strokeLinecap="round" />
      <path d="M 92,-116 L 168,-100 L 92,-84 Z" fill="#f6f4ff" />
      <path d="M 120,-108 l 0,16 M 112,-100 l 16,0" stroke="#e65a6b" strokeWidth={5} />
      {[-52, -20, 20, 52].map((x, i) => <rect key={i} x={x - 7} y={70} width={14} height={80} rx={7} fill={i < 2 ? "#dcd8ea" : "#eceaf6"} />)}
      <ellipse cx={0} cy={42} rx={92} ry={66} fill={`url(#wl${gid})`} />
      {Array.from({ length: 9 }, (_, k) => <circle key={k} cx={-70 + k * 18} cy={6 + (k % 2) * 10} r={17} fill={k % 2 ? "#ffffff" : "#f0eefb"} />)}
      <ellipse cx={-78} cy={6} rx={30} ry={34} fill={`url(#lh${gid})`} />
      <circle cx={-88} cy={0} r={3.4} fill="#4a4660" />
      <circle cx={-98} cy={-28} r={34} fill="none" stroke="url(#inGold)" strokeWidth={5} opacity={0.9 * g + 0.1} />
      <path d="M -104,-30 l 0,-14 M -108,-26 l -12,0" stroke="url(#inGold)" strokeWidth={4} opacity={0.9} />
    </g>
  );
  return (
    <g transform={`translate(0 10) scale(${s})`} opacity={Math.min(1, p * 2)} style={{ transformOrigin: "0px 150px" }}>
      <defs>
        <radialGradient id={`wl${gid}`} cx="0.4" cy="0.28" r="0.85"><stop offset="0" stopColor="#ffffff" /><stop offset="0.6" stopColor="#f3f1fc" /><stop offset="1" stopColor="#cfcbe2" /></radialGradient>
        <radialGradient id={`lh${gid}`} cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#ddd9ec" /></radialGradient>
      </defs>
      <circle cx={0} cy={30} r={210} fill="url(#inWhite)" opacity={0.4 * g + 0.2} />
      <ellipse cx={0} cy={158} rx={150} ry={22} fill="#000" opacity={0.26} style={{ filter: "url(#inBlur)" }} />
      <Reflejo groundY={150} op={0.16}>{cuerpo}</Reflejo>
      {cuerpo}
    </g>
  );
};

/* Ninos de blanco con palmas (tela con volumen + reflejo). El blanco ejercito. */
export const NinosBlancos: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const gid = useGid();
  const nino = (x: number, sc: number, pp: number, k: number) => {
    const o = Math.min(1, pp * 2);
    const bob = Math.sin(f * 0.09 + k) * 3;
    const halo = 0.7 + 0.3 * Math.sin(f * 0.08 + k);
    const cuerpo = (
      <g>
        <path d="M 44,150 L 40,30" stroke="#caa258" strokeWidth={5} strokeLinecap="round" />
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M 40,34 Q ${54 + i * 6},${18 - i * 8} ${40 + (i - 2) * 16},${6 - Math.abs(i - 2) * 6}`} stroke="#7fae63" strokeWidth={4} fill="none" strokeLinecap="round" />)}
        <path d="M -34,150 Q -40,30 0,20 Q 40,30 34,150 Z" fill={`url(#rb${gid})`} />
        <path d="M -34,150 Q -40,30 0,20" stroke="#ffffff" strokeWidth={2.4} fill="none" opacity={0.6} />
        <circle cx={0} cy={-8} r={26} fill={`url(#sk${gid})`} />
        <circle cx={0} cy={-8} r={37} fill="none" stroke="url(#inGold)" strokeWidth={4} opacity={halo} />
        <circle cx={-9} cy={-10} r={2.6} fill="#5b4636" />
        <circle cx={9} cy={-10} r={2.6} fill="#5b4636" />
        <path d="M -8,2 Q 0,8 8,2" stroke="#5b4636" strokeWidth={2.2} fill="none" strokeLinecap="round" />
      </g>
    );
    return (
      <g key={x} transform={`translate(${x} ${bob}) scale(${back(pp) * sc})`} opacity={o} style={{ transformOrigin: `${x}px 150px` }}>
        <Reflejo groundY={150} op={0.14}>{cuerpo}</Reflejo>
        {cuerpo}
      </g>
    );
  };
  return (
    <g transform={`translate(0 40) scale(${s})`} opacity={Math.min(1, p * 2)} style={{ transformOrigin: "0px 150px" }}>
      <defs>
        <linearGradient id={`rb${gid}`} x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="0.5" stopColor="#f2f2fb" /><stop offset="1" stopColor="#cfcfe4" /></linearGradient>
        <radialGradient id={`sk${gid}`} cx="0.38" cy="0.3" r="0.75"><stop offset="0" stopColor={lighten("#f0d8c0", 0.18)} /><stop offset="0.6" stopColor="#f0d8c0" /><stop offset="1" stopColor={darken("#f0d8c0", 0.28)} /></radialGradient>
      </defs>
      {nino(-250, 0.72, ap(p, 0.0, 0.5), 1)}
      {nino(-140, 0.86, ap(p, 0.12, 0.5), 2)}
      {nino(140, 0.86, ap(p, 0.18, 0.5), 3)}
      {nino(250, 0.72, ap(p, 0.28, 0.5), 4)}
    </g>
  );
};

/* Cruz de luz suave. */
export const CruzLuz: React.FC<{ p: number; f: number }> = ({ p, f }) => {
  if (p <= 0) return null;
  const s = back(p);
  const g = 0.7 + 0.3 * Math.sin(f * 0.06);
  return (
    <g transform={`translate(0 10) scale(${s})`} opacity={Math.min(1, p * 2)}>
      <circle cx={0} cy={0} r={240} fill="url(#inWhite)" opacity={0.3 * g} />
      <g stroke="#fff6dc" strokeWidth={22} strokeLinecap="round" opacity={0.95}><line x1={0} y1={-150} x2={0} y2={150} /><line x1={-86} y1={-56} x2={86} y2={-56} /></g>
      <g stroke="url(#inGold)" strokeWidth={7} strokeLinecap="round" opacity={0.6 * g + 0.3}><line x1={0} y1={-150} x2={0} y2={150} /><line x1={-86} y1={-56} x2={86} y2={-56} /></g>
    </g>
  );
};

/* Estrella guia. */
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

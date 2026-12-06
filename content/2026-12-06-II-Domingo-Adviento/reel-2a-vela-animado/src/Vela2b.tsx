import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import SUBS from "../vela2/subs.json";
import DATOS from "../vela2/datos.json";
import { cargarFuentes, TIT, TXT } from "../corona/fonts";
import { Corona, Defs, type EstadoCorona } from "../corona/Corona";

/* «2ª vela · la Paz» · reel explicado con escenas animadas · 1080×1920. */
cargarFuentes();
const K = { noche: "#160f2b", ciruela: "#2c1c4d", marfil: "#f8eedd", oro: "#f4c46a", verde: "#6fc28a", azul: "#8fb3e6", tenue: "rgba(248,238,221,0.6)" };
const V = DATOS.V;
const SC = (DATOS.scenes as { a: number; b: number }[]).map((x) => ({ a: V + x.a, b: V + x.b }));
export const FIN_V2B = DATOS.fin;
type P = { t: string; a: number; b: number };
const TROZOS = (SUBS as P[][]).map((tr) => tr.map((p) => ({ ...p, a: p.a + V, b: p.b + V })));
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SAL = Easing.bezier(0.16, 1, 0.3, 1);
const e = (s: number, a: number, d = 0.6) => interpolate(s, [a, a + d], [0, 1], { ...CL, easing: SAL });
const ventana = (s: number, a: number, b: number, f = 0.4) => Math.min(interpolate(s, [a, a + f], [0, 1], CL), interpolate(s, [b - f, b], [1, 0], CL));
const lit = (s: number, a: number) => interpolate(s, [a, a + 0.5], [0, 1], CL);
const back = (p: number) => Easing.out(Easing.back(1.7))(Math.min(1, Math.max(0, p)));

/* ---------- texto ---------- */
const Frase: React.FC<{ s: number; a: number; texto: string; top: number; size?: number; color?: string; oro?: string[] }> =
({ s, a, texto, top, size = 78, color = K.marfil, oro = [] }) => (
  <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", fontFamily: TIT, fontWeight: 700, fontSize: size, lineHeight: 1.08, color, textShadow: "0 6px 32px rgba(0,0,0,0.62)" }}>
    {texto.split(" ").map((w, i) => { const p = e(s, a + i * 0.07, 0.55); const l = w.replace(/[.,:;¿?¡!«»]/g, "");
      return <span key={i} style={{ display: "inline-block", marginRight: "0.24em", opacity: p, transform: `translateY(${(1 - p) * 36}px)`, filter: `blur(${(1 - p) * 7}px)`, color: oro.includes(l) ? K.oro : undefined }}>{w}</span>; })}
  </div>
);
const Chip: React.FC<{ s: number; a: number; children: React.ReactNode; top: number }> = ({ s, a, children, top }) => {
  const p = e(s, a, 0.5); const pop = Easing.out(Easing.back(2.4))(Math.min(1, interpolate(s, [a, a + 0.4], [0, 1], CL)));
  return <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
    <div style={{ transform: `scale(${0.6 + 0.4 * pop})`, border: `3px solid ${K.oro}`, color: K.oro, background: "rgba(22,15,43,0.55)", borderRadius: 999, padding: "12px 32px", fontFamily: TXT, fontWeight: 900, fontSize: 34, letterSpacing: "0.05em" }}>{children}</div></div>;
};

/* ---------- fondo ---------- */
const MOTAS = Array.from({ length: 24 }, (_, i) => ({ x: random("mx" + i) * 1080, y: random("my" + i) * 1920, r: 2 + random("mr" + i) * 6, v: 6 + random("mv" + i) * 16, fase: random("mf" + i) * 6 }));
const Fondo: React.FC<{ s: number; calor: number }> = ({ s, calor }) => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 58%, ${K.ciruela} 0%, ${K.noche} 72%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(48% 28% at 50% 60%, rgba(255,170,80,${0.04 + 0.2 * calor}) 0%, rgba(255,140,60,0) 100%)` }} />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {MOTAS.map((m, i) => { const y = (((m.y - s * m.v) % 1920) + 1920) % 1920; return <circle key={i} cx={m.x + Math.sin(s * 0.5 + m.fase) * 12} cy={y} r={m.r} fill="#ffd9a0" opacity={0.1 + 0.16 * Math.sin(s * 1.3 + m.fase)} />; })}
    </svg>
  </AbsoluteFill>
);

/* ---------- paloma de la paz ---------- */
const Paloma: React.FC<{ s: number; a: number; cx: number; cy: number; esc?: number }> = ({ s, a, cx, cy, esc = 1 }) => {
  const p = e(s, a, 0.7); if (p <= 0) return null;
  const t = s - a; const bob = Math.sin(t * 2.2) * 14; const flap = Math.sin(t * 9) * 26;
  const entra = (1 - p) * -260;
  return (
    <g transform={`translate(${cx + entra} ${cy + bob}) scale(${esc * (0.7 + 0.3 * back(p))})`} opacity={Math.min(1, p * 1.5)}>
      <ellipse cx={0} cy={60} rx={70} ry={16} fill="#000" opacity={0.18} />
      {/* cola */}
      <path d="M-40,-6 L-96,-26 L-92,10 Z" fill="#e7ddc8" />
      {/* cuerpo */}
      <ellipse cx={0} cy={0} rx={56} ry={34} fill="#f6eedd" />
      {/* pecho */}
      <ellipse cx={22} cy={6} rx={34} ry={26} fill="#fffaf0" />
      {/* cabeza */}
      <circle cx={52} cy={-20} r={20} fill="#f8f2e4" />
      {/* pico + rama de olivo */}
      <path d="M70,-20 l20,-3 l-18,10 Z" fill="#e2ab45" />
      <path d="M90,-24 q26,-6 46,2" stroke="#6fae5f" strokeWidth={3} fill="none" />
      <ellipse cx={118} cy={-26} rx={7} ry={3} fill="#6fae5f" transform="rotate(-25 118 -26)" />
      <ellipse cx={132} cy={-22} rx={7} ry={3} fill="#6fae5f" transform="rotate(10 132 -22)" />
      {/* ala que aletea */}
      <g transform={`rotate(${flap} -6 -10)`}>
        <path d="M-6,-10 q50,-60 108,-30 q-40,26 -104,34 Z" fill="#efe6d2" stroke="#d9cdb0" strokeWidth={2} />
      </g>
      <circle cx={58} cy={-24} r={3} fill="#2a2140" />
    </g>
  );
};

/* ---------- burbuja que se rompe (paz del mundo) ---------- */
const Burbuja: React.FC<{ s: number; a: number; cx: number; cy: number }> = ({ s, a, cx, cy }) => {
  const grow = e(s, a, 0.45); const pop = interpolate(s, [a + 1.9, a + 2.4], [0, 1], CL);
  const wob = 1 + 0.03 * Math.sin((s - a) * 5);
  const r = 185 * grow * wob * (1 + 0.5 * pop); const op = grow * (1 - pop);
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="url(#burbuja)" opacity={op * 0.75} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(190,208,255,0.85)" strokeWidth={4} opacity={op} />
      <ellipse cx={cx - r * 0.34} cy={cy - r * 0.38} rx={r * 0.2} ry={r * 0.12} fill="#ffffff" opacity={op * 0.85} transform={`rotate(-30 ${cx - r * 0.34} ${cy - r * 0.38})`} />
      {pop > 0 && Array.from({ length: 10 }, (_, i) => { const an = (i / 10) * Math.PI * 2; const d = 210 * pop; return <circle key={i} cx={cx + Math.cos(an) * d} cy={cy + Math.sin(an) * d} r={10 * (1 - pop)} fill="rgba(200,215,255,0.9)" opacity={1 - pop} />; })}
    </g>
  );
};

/* ---------- camino que se allana + Juan Bautista ---------- */
const Camino: React.FC<{ s: number; a: number }> = ({ s, a }) => {
  const ap = e(s, a, 0.6);            // aparición
  const all = e(s, a + 1.2, 1.6);     // allanamiento (0 torcido -> 1 recto)
  if (ap <= 0) return null;
  const cy = 1200;
  // montañas que bajan
  const h = (base: number) => base * (1 - 0.72 * all);
  const sol = e(s, a + 1.6, 1.2);
  // camino: control points interpolan de serpenteante a recto
  const wob = (1 - all) * 150;
  const d = `M540,${cy + 300} C${540 - wob},${cy + 150} ${540 + wob},${cy + 30} 540,${cy - 120}`;
  return (
    <g opacity={ap}>
      {/* sol / luz al fondo */}
      <circle cx={540} cy={cy - 120} r={40 + 120 * sol} fill="url(#solCam)" opacity={0.5 + 0.5 * sol} />
      {/* montañas */}
      <path d={`M0,${cy + 60} L${300},${cy + 60 - h(220)} L600,${cy + 60} Z`} fill="#241a3e" opacity={0.9} />
      <path d={`M520,${cy + 60} L${800},${cy + 60 - h(260)} L1080,${cy + 60} Z`} fill="#2c1c4d" opacity={0.9} />
      {/* suelo */}
      <path d={`M0,${cy + 60} L1080,${cy + 60} L1080,${cy + 360} L0,${cy + 360} Z`} fill="#1c1430" />
      {/* camino */}
      <path d={d} fill="none" stroke="#5a4a7a" strokeWidth={90} strokeLinecap="round" opacity={0.5} />
      <path d={d} fill="none" stroke={K.oro} strokeWidth={10} strokeLinecap="round" strokeDasharray="2 34" opacity={0.7 + 0.3 * all} />
      {/* Juan Bautista (silueta con brazo alzado) */}
      <g transform={`translate(540 ${cy + 230}) scale(${0.9 * ap})`} opacity={ap}>
        <ellipse cx={0} cy={6} rx={42} ry={10} fill="#000" opacity={0.25} />
        <path d="M-30,0 Q-40,-120 0,-150 Q40,-120 30,0 Q0,16 -30,0 Z" fill="#6b4a2a" />
        <path d="M-6,-120 L-2,-150 L2,-150 L6,-120 Z" fill="#5a3f24" />
        <circle cx={0} cy={-162} r={20} fill="#caa178" />
        {/* brazo alzado señalando */}
        <path d="M18,-120 Q60,-150 58,-205" stroke="#6b4a2a" strokeWidth={16} fill="none" strokeLinecap="round" />
        <circle cx={58} cy={-212} r={9} fill="#caa178" />
      </g>
    </g>
  );
};

/* ---------- 3 iconos de los pasos ---------- */
const IconoPaso: React.FC<{ s: number; a: number; cx: number; tipo: "corazon" | "casa" | "cruz"; label: string }> = ({ s, a, cx, tipo, label }) => {
  const p = e(s, a, 0.5); if (p <= 0) return null; const cy = 1080;
  return (
    <g opacity={Math.min(1, p * 1.4)} transform={`translate(${cx} ${cy}) scale(${back(p)})`} style={{ transformOrigin: `${cx}px ${cy}px` }}>
      <circle cx={0} cy={0} r={92} fill="rgba(22,15,43,0.6)" stroke={K.oro} strokeWidth={4} />
      {tipo === "corazon" && <path d="M0,36 C-54,0 -44,-44 -14,-32 C-4,-28 0,-18 0,-18 C0,-18 4,-28 14,-32 C44,-44 54,0 0,36 Z" fill="none" stroke={K.oro} strokeWidth={6} />}
      {tipo === "casa" && <g stroke={K.oro} strokeWidth={6} fill="none"><path d="M-40,0 L0,-40 L40,0" /><rect x={-30} y={0} width={60} height={42} /><rect x={-8} y={16} width={16} height={26} /></g>}
      {tipo === "cruz" && <g stroke={K.oro} strokeWidth={8} strokeLinecap="round"><line x1={0} y1={-40} x2={0} y2={40} /><line x1={-26} y1={-10} x2={26} y2={-10} /></g>}
      <text x={0} y={150} textAnchor="middle" fontFamily={TXT} fontWeight={800} fontSize={34} fill={K.marfil}>{label}</text>
    </g>
  );
};

/* ---------- Cristo con los brazos abiertos (kerigma) ---------- */
const Brazos: React.FC<{ s: number; a: number }> = ({ s, a }) => {
  const p = e(s, a, 0.7); if (p <= 0) return null; const cx = 540, cy = 1080;
  const abre = e(s, a + 0.3, 0.9);
  return (
    <g opacity={p}>
      {Array.from({ length: 22 }, (_, k) => { const an = (k * Math.PI) / 11; const r0 = 150, r1 = 330 + 120 * abre; return <line key={k} x1={cx + Math.cos(an) * r0} y1={cy - 60 + Math.sin(an) * r0} x2={cx + Math.cos(an) * r1} y2={cy - 60 + Math.sin(an) * r1} stroke="#f4c46a" strokeWidth={3} opacity={0.22 * abre} />; })}
      <circle cx={cx} cy={cy - 40} r={300} fill="url(#gloriaB)" opacity={0.6 * abre} />
      <g transform={`translate(${cx} ${cy})`}>
        <ellipse cx={0} cy={210} rx={120} ry={20} fill="#000" opacity={0.2} />
        {/* túnica */}
        <path d="M-84,210 Q-100,-40 -40,-150 Q0,-196 40,-150 Q100,-40 84,210 Q0,236 -84,210 Z" fill="#f3ead7" />
        <path d="M-70,40 Q0,64 70,40" stroke="#c9b68e" strokeWidth={8} fill="none" opacity={0.6} />
        {/* brazos que se abren */}
        <path d={`M-30,-70 Q${-120 - 90 * abre},${-40 - 30 * abre} ${-150 - 110 * abre},${40 + 10 * abre}`} stroke="#f3ead7" strokeWidth={34} fill="none" strokeLinecap="round" />
        <path d={`M30,-70 Q${120 + 90 * abre},${-40 - 30 * abre} ${150 + 110 * abre},${40 + 10 * abre}`} stroke="#f3ead7" strokeWidth={34} fill="none" strokeLinecap="round" />
        <circle cx={-150 - 110 * abre} cy={44 + 10 * abre} r={16} fill="#e6c6a2" />
        <circle cx={150 + 110 * abre} cy={44 + 10 * abre} r={16} fill="#e6c6a2" />
        {/* cabeza + nimbo */}
        <circle cx={0} cy={-178} r={44} fill="#e6c6a2" />
        <circle cx={0} cy={-178} r={60} fill="none" stroke="#f4c46a" strokeWidth={5} opacity={0.9} />
        <path d="M-56,-178 Q0,-250 56,-178 Q30,-210 0,-212 Q-30,-210 -56,-178 Z" fill="#8a6b4a" />
      </g>
    </g>
  );
};

const DefsB: React.FC = () => (
  <defs>
    <radialGradient id="burbuja" cx="0.4" cy="0.35" r="0.6"><stop offset="0" stopColor="#dfe8ff" stopOpacity="0.5" /><stop offset="1" stopColor="#8fa8e0" stopOpacity="0" /></radialGradient>
    <radialGradient id="solCam" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe6a8" /><stop offset="0.5" stopColor="#f4c46a" stopOpacity="0.5" /><stop offset="1" stopColor="#f4c46a" stopOpacity="0" /></radialGradient>
    <radialGradient id="gloriaB" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe9a8" stopOpacity="0.8" /><stop offset="0.5" stopColor="#f4c46a" stopOpacity="0.25" /><stop offset="1" stopColor="#f4c46a" stopOpacity="0" /></radialGradient>
  </defs>
);

function corona(s: number): EstadoCorona {
  return { crece: e(s, SC[0].a - 0.2, 0.8), aparece: [1, 1, 1, 1], luz: [lit(s, SC[0].a + 0.6), lit(s, SC[1].a + 0.3), 0, 0], cerilla: null };
}

/* ---------- hero por escena ---------- */
const Hero: React.FC<{ s: number; f: number; ki: number }> = ({ s, f, ki }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Defs /><DefsB />
    {(ki === 0 || ki === 1) && <Corona cx={540} cy={1120} escala={0.8} e={corona(s)} f={f} opacidad={1} />}
    {ki === 1 && <Paloma s={s} a={SC[1].a + 0.2} cx={760} cy={720} esc={0.9} />}
    {ki === 2 && <Burbuja s={s} a={SC[2].a} cx={540} cy={1080} />}
    {(ki === 3 || ki === 4) && <Camino s={s} a={SC[3].a} />}
    {ki === 5 && (<>
      <IconoPaso s={s} a={SC[5].a + 0.1} cx={300} tipo="corazon" label="Perdona" />
      <IconoPaso s={s} a={SC[5].a + 0.7} cx={540} tipo="casa" label="Haz sitio" />
      <IconoPaso s={s} a={SC[5].a + 1.3} cx={780} tipo="cruz" label="Vuelve" />
    </>)}
    {ki === 6 && <Brazos s={s} a={SC[6].a} />}
    {ki === 7 && (<><Brazos s={s} a={SC[6].a} /><Paloma s={s} a={SC[7].a} cx={540} cy={640} esc={0.8} /></>)}
  </svg>
);

const SC_FR = [
  { txt: "Hoy encendemos la segunda vela", oro: ["segunda"], chip: "II DOMINGO · LA PAZ", top: 300 },
  { txt: "La vela de la Paz", oro: ["Paz"], size: 100, top: 300 },
  { txt: "No la paz que promete el mundo", oro: ["mundo"], top: 300 },
  { txt: "La paz nace cuando preparas el camino", oro: ["camino"], size: 66, top: 300 },
  { txt: "«Preparad el camino del Señor»", oro: ["camino"], size: 70, top: 300 },
  { txt: "Endereza lo torcido de tu vida", oro: ["torcido"], size: 66, top: 300 },
  { txt: "Dios no viene a condenarte: viene a salvarte", oro: ["salvarte"], size: 66, top: 300 },
  { txt: "Déjale nacer en ti: ya está en camino", oro: ["nacer"], size: 70, top: 300 },
];
const Cierre: React.FC<{ s: number }> = ({ s }) => {
  const a = SC[8].a; const p = e(s, a + 0.1, 0.5);
  const pop = (d: number) => Easing.out(Easing.back(2))(Math.min(1, interpolate(s, [a + d, a + d + 0.45], [0, 1], CL)));
  return <AbsoluteFill style={{ opacity: p }}>
    <Frase s={s} a={a + 0.2} top={300} texto="Enciende la Paz en tu casa" oro={["Paz"]} size={76} />
    <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: pop(0.5) }}>
      <div style={{ transform: `scale(${0.8 + 0.2 * pop(0.5)})`, display: "flex", alignItems: "center", gap: 16, background: K.oro, color: K.noche, borderRadius: 999, padding: "20px 44px", fontFamily: TXT, fontWeight: 900, fontSize: 48 }}>
        <svg width={44} height={44} viewBox="0 0 46 46"><path d="M8 6h22a6 6 0 0 1 6 6v28l-10-6-10 6V6z" fill="none" stroke={K.noche} strokeWidth={3.4} /><line x1="14" y1="16" x2="28" y2="16" stroke={K.noche} strokeWidth={3} /><line x1="14" y1="24" x2="28" y2="24" stroke={K.noche} strokeWidth={3} /></svg>
        Comenta «PAZ»
      </div>
    </div>
    <div style={{ position: "absolute", top: 1430, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <Img src={staticFile("adviento/logo.png")} style={{ width: 92, height: 92 }} />
      <div style={{ fontFamily: TIT, fontWeight: 700, fontSize: 44, color: K.marfil }}>Tu Oración <span style={{ color: K.oro }}>Diaria</span></div>
      <div style={{ fontFamily: TXT, fontWeight: 900, fontSize: 32, color: K.tenue }}>@tuoraciondiariatv</div>
    </div>
  </AbsoluteFill>;
};
const Subtitulos: React.FC<{ s: number }> = ({ s }) => {
  if (s >= SC[8].a - 0.1) return null;
  const i = TROZOS.findIndex((tr, k) => { const fin = k + 1 < TROZOS.length ? Math.min(TROZOS[k + 1][0].a, tr[tr.length - 1].b + 0.6) : tr[tr.length - 1].b + 0.6; return s >= tr[0].a - 0.05 && s < fin; });
  if (i < 0) return null;
  return <div style={{ position: "absolute", top: 1520, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
    <div style={{ background: "rgba(16,10,32,0.82)", border: "2px solid rgba(244,196,106,0.4)", borderRadius: 24, padding: "14px 28px", fontFamily: TXT, fontWeight: 900, fontSize: 46, lineHeight: 1.12, textAlign: "center", color: K.marfil }}>
      {TROZOS[i].filter((p) => p.t).map((p, k) => (<span key={k} style={{ color: s >= p.a && s < p.b + 0.08 ? K.oro : K.marfil }}>{k ? " " : ""}{p.t}</span>))}
    </div></div>;
};
const Musica: React.FC = () => { const { fps } = useVideoConfig(); const tr = TROZOS.map((t) => [t[0].a, t[t.length - 1].b] as const);
  return <Audio src={staticFile("vela2/musica.mp3")} volume={(fr) => { const s = fr / fps; const lej = Math.min(...tr.map(([a, b]) => (s < a ? a - s : s > b ? s - b : 0) / 0.35), 1); return (0.13 + 0.1 * lej) * interpolate(s, [0, 0.5], [0, 1], CL) * interpolate(s, [FIN_V2B - 1.6, FIN_V2B], [1, 0], CL); }} />; };
const Sfx: React.FC<{ en: number }> = ({ en }) => { const { fps } = useVideoConfig(); return <Sequence from={Math.max(0, Math.round(en * fps))} durationInFrames={90} layout="none"><Audio src={staticFile("adviento/cerilla.mp3")} volume={0.5} /></Sequence>; };

export const Vela2b: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = f / fps;
  const ki = SC.reduce((acc, sc, k) => (s >= sc.a - 0.1 ? k : acc), 0);
  const calor = (lit(s, SC[0].a + 0.6) + lit(s, SC[1].a + 0.3)) / 2;
  return (
    <AbsoluteFill style={{ background: K.noche }}>
      <Fondo s={s} calor={calor} />
      <Hero s={s} f={f} ki={ki} />
      {ki < 8 && <AbsoluteFill style={{ opacity: ventana(s, SC[ki].a, SC[ki].b) }}>
        {ki === 0 && <Chip s={s} a={SC[0].a + 0.05} top={236}>{SC_FR[0].chip}</Chip>}
        <Frase s={s} a={SC[ki].a + (ki === 0 ? 0.4 : 0.15)} top={ki === 0 ? 352 : SC_FR[ki].top} texto={SC_FR[ki].txt} oro={SC_FR[ki].oro} size={SC_FR[ki].size ?? 78} />
      </AbsoluteFill>}
      {s >= SC[8].a - 0.1 && <Cierre s={s} />}
      <Subtitulos s={s} />
      <Sequence from={Math.round(V * fps)} layout="none"><Audio src={staticFile("voz-vela2.mp3")} /></Sequence>
      <Musica />
      <Sfx en={SC[1].a + 0.1} />
    </AbsoluteFill>
  );
};

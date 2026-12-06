import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import SUBS from "./subs.json";
import DATOS from "./datos.json";
import { cargarFuentes, TIT, TXT } from "../corona/fonts";
import { Corona, Defs, type EstadoCorona } from "../corona/Corona";

/* «Encendido de la 2ª vela · la Paz» · II Domingo de Adviento · vertical 1080×1920. */
cargarFuentes();
const K = { noche: "#160f2b", ciruela: "#2c1c4d", marfil: "#f8eedd", oro: "#f4c46a", verde: "#6fc28a", tenue: "rgba(248,238,221,0.6)" };
const V = DATOS.V;
const SC = (DATOS.scenes as { a: number; b: number }[]).map((x) => ({ a: V + x.a, b: V + x.b }));
export const FIN_V2 = DATOS.fin;
type P = { t: string; a: number; b: number };
const TROZOS = (SUBS as P[][]).map((tr) => tr.map((p) => ({ ...p, a: p.a + V, b: p.b + V })));
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SAL = Easing.bezier(0.16, 1, 0.3, 1);
const e = (s: number, a: number, d = 0.6) => interpolate(s, [a, a + d], [0, 1], { ...CL, easing: SAL });
const ventana = (s: number, a: number, b: number, f = 0.4) => Math.min(interpolate(s, [a, a + f], [0, 1], CL), interpolate(s, [b - f, b], [1, 0], CL));
const lit = (s: number, a: number) => interpolate(s, [a, a + 0.5], [0, 1], CL);

const Frase: React.FC<{ s: number; a: number; texto: string; top: number; size?: number; color?: string; oro?: string[]; fuente?: string }> =
({ s, a, texto, top, size = 80, color = K.marfil, oro = [], fuente = TIT }) => (
  <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", fontFamily: fuente, fontWeight: 700, fontSize: size, lineHeight: 1.08, color, textShadow: "0 6px 32px rgba(0,0,0,0.6)" }}>
    {texto.split(" ").map((w, i) => { const p = e(s, a + i * 0.07, 0.55); const l = w.replace(/[.,:;¿?¡!«»]/g, "");
      return <span key={i} style={{ display: "inline-block", marginRight: "0.24em", opacity: p, transform: `translateY(${(1 - p) * 38}px)`, filter: `blur(${(1 - p) * 8}px)`, color: oro.includes(l) ? K.oro : undefined }}>{w}</span>; })}
  </div>
);
const Chip: React.FC<{ s: number; a: number; children: React.ReactNode; top: number }> = ({ s, a, children, top }) => {
  const p = e(s, a, 0.5); const pop = Easing.out(Easing.back(2.4))(Math.min(1, interpolate(s, [a, a + 0.4], [0, 1], CL)));
  return <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
    <div style={{ transform: `scale(${0.6 + 0.4 * pop})`, border: `3px solid ${K.oro}`, color: K.oro, background: "rgba(22,15,43,0.55)", borderRadius: 999, padding: "12px 32px", fontFamily: TXT, fontWeight: 900, fontSize: 36, letterSpacing: "0.05em" }}>{children}</div></div>;
};
const MOTAS = Array.from({ length: 26 }, (_, i) => ({ x: random("mx" + i) * 1080, y: random("my" + i) * 1920, r: 2 + random("mr" + i) * 6, v: 6 + random("mv" + i) * 16, fase: random("mf" + i) * 6 }));
const Fondo: React.FC<{ s: number; calor: number }> = ({ s, calor }) => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 60%, ${K.ciruela} 0%, ${K.noche} 72%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(46% 26% at 50% 62%, rgba(255,170,80,${0.05 + 0.22 * calor}) 0%, rgba(255,140,60,0) 100%)` }} />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {MOTAS.map((m, i) => { const y = (((m.y - s * m.v) % 1920) + 1920) % 1920; return <circle key={i} cx={m.x + Math.sin(s * 0.5 + m.fase) * 12} cy={y} r={m.r} fill="#ffd9a0" opacity={0.12 + 0.18 * Math.sin(s * 1.3 + m.fase)} />; })}
    </svg>
  </AbsoluteFill>
);
function corona(s: number): EstadoCorona {
  return { crece: e(s, SC[0].a - 0.2, 0.8), aparece: [1, 1, 1, 1],
    luz: [lit(s, SC[0].a + 0.6), lit(s, SC[1].a + 0.3), 0, 0], cerilla: null };
}
const SC_FR: { a: number; txt: string; oro: string[]; size?: number; chip?: string }[] = [
  { a: 0, txt: "Hoy encendemos la segunda vela", oro: ["segunda"], chip: "II DOMINGO · LA PAZ" },
  { a: 1, txt: "La vela de la Paz", oro: ["Paz"], size: 104 },
  { a: 2, txt: "No la paz que promete el mundo", oro: ["mundo"] },
  { a: 3, txt: "La paz nace cuando preparas el camino al Señor", oro: ["camino"], size: 68 },
  { a: 4, txt: "«Preparad el camino del Señor»", oro: ["camino"], size: 72 },
  { a: 5, txt: "Endereza lo torcido: perdona y vuelve a casa", oro: ["vuelve"], size: 66 },
  { a: 6, txt: "Dios no viene a condenarte: viene a salvarte", oro: ["salvarte"], size: 72 },
  { a: 7, txt: "Déjale nacer en ti: ya está en camino", oro: ["nacer"], size: 74 },
];
const Escena: React.FC<{ s: number; i: number }> = ({ s, i }) => {
  const f = SC_FR[i]; const a = SC[i].a;
  return <AbsoluteFill style={{ opacity: ventana(s, SC[i].a, SC[i].b) }}>
    {f.chip && <Chip s={s} a={a + 0.05} top={236}>{f.chip}</Chip>}
    <Frase s={s} a={a + (f.chip ? 0.4 : 0.15)} top={f.chip ? 352 : 320} texto={f.txt} oro={f.oro} size={f.size ?? 80} />
  </AbsoluteFill>;
};
const Cierre: React.FC<{ s: number }> = ({ s }) => {
  const a = SC[8].a; const p = e(s, a + 0.1, 0.5);
  const pop = (d: number) => Easing.out(Easing.back(2))(Math.min(1, interpolate(s, [a + d, a + d + 0.45], [0, 1], CL)));
  const late = 1 + 0.05 * Math.sin(Math.max(0, s - (a + 1.4)) * 6) * Math.exp(-Math.max(0, s - (a + 1.4)) * 0.6);
  return <AbsoluteFill style={{ opacity: p }}>
    <Frase s={s} a={a + 0.2} top={300} texto="Enciende la Paz en tu casa" oro={["Paz"]} size={78} />
    <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: pop(0.5) }}>
      <div style={{ transform: `scale(${(0.8 + 0.2 * pop(0.5)) * late})`, display: "flex", alignItems: "center", gap: 16, background: K.oro, color: K.noche, borderRadius: 999, padding: "20px 44px", fontFamily: TXT, fontWeight: 900, fontSize: 48 }}>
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
  return <div style={{ position: "absolute", top: 1500, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
    <div style={{ background: "rgba(16,10,32,0.82)", border: "2px solid rgba(244,196,106,0.4)", borderRadius: 24, padding: "16px 30px", fontFamily: TXT, fontWeight: 900, fontSize: 48, lineHeight: 1.12, textAlign: "center", color: K.marfil, boxShadow: "0 12px 40px rgba(0,0,0,0.45)" }}>
      {TROZOS[i].filter((p) => p.t).map((p, k) => (<span key={k} style={{ color: s >= p.a && s < p.b + 0.08 ? K.oro : K.marfil }}>{k ? " " : ""}{p.t}</span>))}
    </div></div>;
};
const Musica: React.FC = () => { const { fps } = useVideoConfig(); const tr = TROZOS.map((t) => [t[0].a, t[t.length - 1].b] as const);
  return <Audio src={staticFile("vela2/musica.mp3")} volume={(fr) => { const s = fr / fps; const lej = Math.min(...tr.map(([a, b]) => (s < a ? a - s : s > b ? s - b : 0) / 0.35), 1); return (0.14 + 0.1 * lej) * interpolate(s, [0, 0.5], [0, 1], CL) * interpolate(s, [FIN_V2 - 1.6, FIN_V2], [1, 0], CL); }} />; };
const Sfx: React.FC<{ en: number }> = ({ en }) => { const { fps } = useVideoConfig(); return <Sequence from={Math.max(0, Math.round(en * fps))} durationInFrames={90} layout="none"><Audio src={staticFile("adviento/cerilla.mp3")} volume={0.5} /></Sequence>; };

export const Vela2: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = f / fps;
  const ki = SC.reduce((acc, sc, k) => (s >= sc.a - 0.1 ? k : acc), 0);
  const calor = (lit(s, SC[0].a + 0.6) + lit(s, SC[1].a + 0.3)) / 2;
  const dim = ki === 8 ? 0.4 : 1;
  return (
    <AbsoluteFill style={{ background: K.noche }}>
      <Fondo s={s} calor={calor} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <Defs />
        <Corona cx={540} cy={1180} escala={0.82} e={corona(s)} f={f} opacidad={dim} />
      </svg>
      {ki < 8 && <Escena s={s} i={ki} />}
      {s >= SC[8].a - 0.1 && <Cierre s={s} />}
      <Subtitulos s={s} />
      <Sequence from={Math.round(V * fps)} layout="none"><Audio src={staticFile("voz-vela2.mp3")} /></Sequence>
      <Musica />
      <Sfx en={SC[1].a + 0.1} />
    </AbsoluteFill>
  );
};

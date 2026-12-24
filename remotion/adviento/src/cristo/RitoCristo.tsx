import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import SUBS from "./subs.json";
import DATOS from "./datos.json";
import { cargarFuentes, TIT, TXT } from "../corona/fonts";
import { Corona, Defs, type EstadoCorona } from "../corona/Corona";

/* «Encender la 5.ª vela: la vela blanca de Cristo (centro) · Nochebuena en familia». */
cargarFuentes();
const K = { noche: "#160f2b", ciruela: "#2c1c4d", marfil: "#f8eedd", oro: "#f4c46a", blanca: "#fffaf1", tenue: "rgba(248,238,221,0.62)" };
const V = DATOS.V;
const SC = (DATOS.scenes as { a: number; b: number }[]).map((x) => ({ a: V + x.a, b: V + x.b }));
export const FIN_CRISTO = DATOS.fin;
const CIE = SC.length - 1;
const BLANCA_SC = 7; // «ahora encendéis la vela blanca, la del centro»
type P = { t: string; a: number; b: number };
const TROZOS = (SUBS as P[][]).map((tr) => tr.map((p) => ({ ...p, a: p.a + V, b: p.b + V })));
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SAL = Easing.bezier(0.16, 1, 0.3, 1);
const e = (s: number, a: number, d = 0.6) => interpolate(s, [a, a + d], [0, 1], { ...CL, easing: SAL });
const ventana = (s: number, a: number, b: number, f = 0.4) => Math.min(interpolate(s, [a, a + f], [0, 1], CL), interpolate(s, [b - f, b], [1, 0], CL));
const lit = (s: number, a: number) => interpolate(s, [a, a + 0.5], [0, 1], CL);

const Frase: React.FC<{ s: number; a: number; texto: string; top: number; size?: number; oro?: string[]; color?: string }> =
({ s, a, texto, top, size = 72, oro = [], color = K.marfil }) => (
  <div style={{ position: "absolute", top, left: 58, right: 58, textAlign: "center", fontFamily: TIT, fontWeight: 700, fontSize: size, lineHeight: 1.1, color, textShadow: "0 6px 32px rgba(0,0,0,0.6)" }}>
    {texto.split(" ").map((w, i) => { const p = e(s, a + i * 0.06, 0.5); const l = w.replace(/[.,:;¿?¡!«»]/g, "");
      return <span key={i} style={{ display: "inline-block", marginRight: "0.24em", opacity: p, transform: `translateY(${(1 - p) * 34}px)`, filter: `blur(${(1 - p) * 7}px)`, color: oro.includes(l) ? K.oro : undefined }}>{w}</span>; })}
  </div>
);
const Chip: React.FC<{ s: number; a: number; children: React.ReactNode; top: number; col?: string }> = ({ s, a, children, top, col = K.oro }) => {
  const p = e(s, a, 0.5); const pop = Easing.out(Easing.back(2.4))(Math.min(1, interpolate(s, [a, a + 0.4], [0, 1], CL)));
  return <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
    <div style={{ transform: `scale(${0.6 + 0.4 * pop})`, border: `3px solid ${col}`, color: col, background: "rgba(22,15,43,0.6)", borderRadius: 999, padding: "12px 30px", fontFamily: TXT, fontWeight: 900, fontSize: 34, letterSpacing: "0.04em" }}>{children}</div></div>;
};
const MOTAS = Array.from({ length: 30 }, (_, i) => ({ x: random("mx" + i) * 1080, y: random("my" + i) * 1920, r: 2 + random("mr" + i) * 6, v: 6 + random("mv" + i) * 16, fase: random("mf" + i) * 6 }));
const Fondo: React.FC<{ s: number; calor: number }> = ({ s, calor }) => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 58%, ${K.ciruela} 0%, ${K.noche} 72%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(44% 26% at 50% 60%, rgba(255,210,140,${0.05 + 0.26 * calor}) 0%, rgba(255,170,90,0) 100%)` }} />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {MOTAS.map((m, i) => { const y = (((m.y - s * m.v) % 1920) + 1920) % 1920; return <circle key={i} cx={m.x + Math.sin(s * 0.5 + m.fase) * 12} cy={y} r={m.r} fill="#ffe9c0" opacity={0.12 + 0.18 * Math.sin(s * 1.3 + m.fase)} />; })}
    </svg>
  </AbsoluteFill>
);
function corona(s: number): EstadoCorona {
  return {
    crece: e(s, SC[0].a - 0.2, 0.9),
    aparece: [1, 1, 1, 1],
    luz: [lit(s, SC[0].a + 0.5), lit(s, SC[0].a + 0.8), lit(s, SC[0].a + 1.1), lit(s, SC[0].a + 1.4)],
    blanca: { aparece: e(s, SC[0].a + 0.2, 0.7), luz: lit(s, SC[BLANCA_SC].a + 0.5) },
    cerilla: null,
  };
}
const SC_FR: { chip?: string; txt: string; oro: string[]; size?: number }[] = [
  { chip: "NOCHEBUENA · LA VELA DE CRISTO", txt: "Encendemos la vela blanca del centro", oro: ["blanca"], size: 54 },
  { txt: "Ya arden las cuatro: esperanza, paz, alegría y amor", oro: ["esperanza", "amor"], size: 50 },
  { chip: "1 · La señal de la cruz", txt: "Reuníos y persignaos juntos", oro: [], size: 60 },
  { chip: "2 · El Evangelio · san Juan", txt: "Escuchamos al Señor", oro: [], size: 66 },
  { txt: "«Yo soy la luz del mundo»", oro: ["luz"], size: 66 },
  { chip: "3 · Qué decir a los peques", txt: "Por qué es blanca y va en el centro", oro: [], size: 56 },
  { txt: "«Es la vela de Jesús: la Luz que lo llena todo»", oro: ["Jesús", "Luz"], size: 52 },
  { chip: "4 · Encended la vela de Cristo", txt: "La blanca, la del centro", oro: ["Cristo"], size: 60 },
  { txt: "«Ven, Señor Jesús, sé nuestra luz»", oro: ["luz"], size: 60 },
  { chip: "5 · Que no se apague", txt: "Dejad su luz en la mesa de Nochebuena", oro: [], size: 52 },
  { chip: "6 · Para hablar en familia", txt: "¿Dónde necesito hoy la luz de Jesús?", oro: [], size: 54 },
  { chip: "7 · El Padrenuestro", txt: "Terminad rezando juntos", oro: [], size: 62 },
];
const Escena: React.FC<{ s: number; i: number }> = ({ s, i }) => {
  const f = SC_FR[i]; const a = SC[i].a;
  return <AbsoluteFill style={{ opacity: ventana(s, SC[i].a, SC[i].b) }}>
    {f.chip && <Chip s={s} a={a + 0.05} top={224}>{f.chip}</Chip>}
    <Frase s={s} a={a + (f.chip ? 0.4 : 0.12)} top={f.chip ? 344 : 300} texto={f.txt} oro={f.oro} size={f.size ?? 72} />
  </AbsoluteFill>;
};
const Cierre: React.FC<{ s: number }> = ({ s }) => {
  const a = SC[CIE].a; const p = e(s, a + 0.1, 0.5);
  const pop = (d: number) => Easing.out(Easing.back(2))(Math.min(1, interpolate(s, [a + d, a + d + 0.45], [0, 1], CL)));
  const late = 1 + 0.05 * Math.sin(Math.max(0, s - (a + 1.3)) * 6) * Math.exp(-Math.max(0, s - (a + 1.3)) * 0.6);
  return <AbsoluteFill style={{ opacity: p }}>
    <Frase s={s} a={a + 0.2} top={286} texto="¡Feliz y santa Navidad!" oro={["Navidad!"]} size={70} />
    <div style={{ position: "absolute", top: 452, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: pop(0.5) }}>
      <div style={{ transform: `scale(${(0.8 + 0.2 * pop(0.5)) * late})`, display: "flex", alignItems: "center", gap: 16, background: K.oro, color: K.noche, borderRadius: 999, padding: "18px 40px", fontFamily: TXT, fontWeight: 900, fontSize: 42 }}>
        <svg width={38} height={38} viewBox="0 0 40 40"><path d="M11 5h18a2 2 0 0 1 2 2v28l-11-7-11 7V7a2 2 0 0 1 2-2z" fill="none" stroke={K.noche} strokeWidth={3.2} strokeLinejoin="round" /></svg>
        Enciende la Luz en tu casa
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
  if (s >= SC[CIE].a - 0.1) return null;
  const i = TROZOS.findIndex((tr, k) => { const fin = k + 1 < TROZOS.length ? Math.min(TROZOS[k + 1][0].a, tr[tr.length - 1].b + 0.6) : tr[tr.length - 1].b + 0.6; return s >= tr[0].a - 0.05 && s < fin; });
  if (i < 0) return null;
  return <div style={{ position: "absolute", top: 1486, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
    <div style={{ background: "rgba(16,10,32,0.82)", border: "2px solid rgba(244,196,106,0.4)", borderRadius: 24, padding: "16px 30px", fontFamily: TXT, fontWeight: 900, fontSize: 46, lineHeight: 1.12, textAlign: "center", color: K.marfil, boxShadow: "0 12px 40px rgba(0,0,0,0.45)" }}>
      {TROZOS[i].filter((p) => p.t).map((p, k) => (<span key={k} style={{ color: s >= p.a && s < p.b + 0.08 ? K.oro : K.marfil }}>{k ? " " : ""}{p.t}</span>))}
    </div></div>;
};
const Musica: React.FC = () => { const { fps } = useVideoConfig(); const tr = TROZOS.map((t) => [t[0].a, t[t.length - 1].b] as const);
  return <Audio src={staticFile("cristo/musica.mp3")} volume={(fr) => { const s = fr / fps; const lej = Math.min(...tr.map(([a, b]) => (s < a ? a - s : s > b ? s - b : 0) / 0.35), 1); return (0.12 + 0.09 * lej) * interpolate(s, [0, 0.5], [0, 1], CL) * interpolate(s, [FIN_CRISTO - 1.6, FIN_CRISTO], [1, 0], CL); }} />; };
const Sfx: React.FC<{ n: string; en: number; g: number }> = ({ n, en, g }) => { const { fps } = useVideoConfig(); return <Sequence from={Math.max(0, Math.round(en * fps))} durationInFrames={90} layout="none"><Audio src={staticFile(`adviento/${n}.mp3`)} volume={g} /></Sequence>; };

export const RitoCristo: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = f / fps;
  const ki = SC.reduce((acc, sc, k) => (s >= sc.a - 0.1 ? k : acc), 0);
  const cor = corona(s);
  const calor = Math.max((cor.blanca?.luz ?? 0) * 0.7, 0.25);
  const dim = ki === CIE ? 0.42 : 1;
  return (
    <AbsoluteFill style={{ background: K.noche }}>
      <Fondo s={s} calor={calor} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <Defs />
        <Corona cx={540} cy={1200} escala={0.82} e={cor} f={f} opacidad={dim} />
      </svg>
      {ki < CIE && <Escena s={s} i={ki} />}
      {s >= SC[CIE].a - 0.1 && <Cierre s={s} />}
      <Subtitulos s={s} />
      <Sequence from={Math.round(V * fps)} layout="none"><Audio src={staticFile("voz-cristo.mp3")} /></Sequence>
      <Musica />
      <Sfx n="cerilla" en={SC[BLANCA_SC].a + 0.1} g={0.5} />
      <Sfx n="campana" en={SC[BLANCA_SC].a + 0.6} g={0.5} />
    </AbsoluteFill>
  );
};

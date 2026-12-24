import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import SUBS from "./subs.json";
import DATOS from "./datos.json";
import { cargarFuentes, TIT, TXT } from "../corona/fonts";
import { Nacimiento, BelenDefs, type EstadoBelen } from "../belen/Nacimiento";

/* «Poner al Niño Jesús en el Belén · Nochebuena en familia» · vertical 1080×1920. */
cargarFuentes();
const K = { noche: "#160f2b", ciruela: "#2c1c4d", marfil: "#f8eedd", oro: "#f4c46a", rosa: "#f2a5c6", tenue: "rgba(248,238,221,0.62)" };
const V = DATOS.V;
const SC = (DATOS.scenes as { a: number; b: number }[]).map((x) => ({ a: V + x.a, b: V + x.b }));
export const FIN_NINO = DATOS.fin;
const CIE = SC.length - 1;
const NINO_SC = 7; // «colocad al Niño en el pesebre»
type P = { t: string; a: number; b: number };
const TROZOS = (SUBS as P[][]).map((tr) => tr.map((p) => ({ ...p, a: p.a + V, b: p.b + V })));
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SAL = Easing.bezier(0.16, 1, 0.3, 1);
const e = (s: number, a: number, d = 0.6) => interpolate(s, [a, a + d], [0, 1], { ...CL, easing: SAL });
const ventana = (s: number, a: number, b: number, f = 0.4) => Math.min(interpolate(s, [a, a + f], [0, 1], CL), interpolate(s, [b - f, b], [1, 0], CL));
const I = (s: number, a: number, b: number) => interpolate(s, [a, b], [0, 1], CL);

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
  <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 56%, ${K.ciruela} 0%, ${K.noche} 72%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(48% 28% at 50% 62%, rgba(255,170,80,${0.05 + 0.24 * calor}) 0%, rgba(255,140,60,0) 100%)` }} />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {MOTAS.map((m, i) => { const y = (((m.y - s * m.v) % 1920) + 1920) % 1920; return <circle key={i} cx={m.x + Math.sin(s * 0.5 + m.fase) * 12} cy={y} r={m.r} fill="#ffd9a0" opacity={0.12 + 0.18 * Math.sin(s * 1.3 + m.fase)} />; })}
    </svg>
  </AbsoluteFill>
);
function belen(s: number): EstadoBelen {
  return {
    portal: I(s, SC[0].a, SC[0].a + 2.0),
    entorno: I(s, SC[0].a + 1.0, SC[0].a + 2.6),
    sagrada: I(s, SC[1].a, SC[1].a + 1.8),
    pesebre: I(s, SC[1].a + 0.6, SC[1].a + 2.1),
    animales: I(s, SC[2].a, SC[2].a + 1.8),
    estrella: I(s, SC[4].a, SC[4].a + 1.9),
    angel: I(s, SC[4].a + 0.5, SC[4].a + 2.2),
    pastores: I(s, SC[5].a, SC[5].a + 2.3),
    nino: I(s, SC[NINO_SC].a + 0.35, SC[NINO_SC].a + 2.1),
    reyes: 0.55 * I(s, SC[10].a, SC[10].a + 2.4), // lejanos, aún no llegan
  };
}
const SC_FR: { chip?: string; txt: string; oro: string[]; size?: number }[] = [
  { chip: "NOCHEBUENA EN FAMILIA", txt: "Esta noche llega el Niño al Belén", oro: ["Niño", "Belén"], size: 60 },
  { chip: "1 · La luz del belén", txt: "Apagad las luces y persignaos", oro: [], size: 60 },
  { txt: "«En el nombre del Padre, del Hijo y del Espíritu Santo»", oro: [], size: 50 },
  { chip: "2 · El más pequeño lo lleva", txt: "Que sostenga al Niño Jesús", oro: ["Niño"], size: 62 },
  { chip: "3 · El Evangelio · san Lucas", txt: "Escuchamos cómo nació", oro: [], size: 66 },
  { txt: "«Hoy os ha nacido un Salvador»", oro: ["Salvador"], size: 62 },
  { chip: "4 · Bendecid el belén", txt: "«Bendice, Señor, este nacimiento»", oro: [], size: 54 },
  { chip: "5 · Colocad al Niño", txt: "Despacio, al pesebre", oro: ["Niño"], size: 64 },
  { txt: "«Bienvenido, Jesús, a nuestra casa»", oro: ["Jesús"], size: 58 },
  { chip: "6 · Un villancico", txt: "Cantad juntos: la alegría es de todos", oro: ["alegría"], size: 54 },
  { chip: "7 · Los Reyes, aún no", txt: "Van llegando hasta el 6 de enero", oro: [], size: 58 },
  { chip: "8 · El Padrenuestro", txt: "Terminad rezando juntos", oro: [], size: 62 },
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
      <div style={{ transform: `scale(${(0.8 + 0.2 * pop(0.5)) * late})`, display: "flex", alignItems: "center", gap: 16, background: K.oro, color: K.noche, borderRadius: 999, padding: "18px 40px", fontFamily: TXT, fontWeight: 900, fontSize: 40 }}>
        <svg width={38} height={38} viewBox="0 0 40 40"><path d="M11 5h18a2 2 0 0 1 2 2v28l-11-7-11 7V7a2 2 0 0 1 2-2z" fill="none" stroke={K.noche} strokeWidth={3.2} strokeLinejoin="round" /></svg>
        Guárdalo y vívelo en familia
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
  return <Audio src={staticFile("nino/musica.mp3")} volume={(fr) => { const s = fr / fps; const lej = Math.min(...tr.map(([a, b]) => (s < a ? a - s : s > b ? s - b : 0) / 0.35), 1); return (0.12 + 0.09 * lej) * interpolate(s, [0, 0.5], [0, 1], CL) * interpolate(s, [FIN_NINO - 1.6, FIN_NINO], [1, 0], CL); }} />; };
const Sfx: React.FC<{ n: string; en: number; g: number }> = ({ n, en, g }) => { const { fps } = useVideoConfig(); return <Sequence from={Math.max(0, Math.round(en * fps))} durationInFrames={90} layout="none"><Audio src={staticFile(`adviento/${n}.mp3`)} volume={g} /></Sequence>; };

export const RitoNino: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = f / fps;
  const ki = SC.reduce((acc, sc, k) => (s >= sc.a - 0.1 ? k : acc), 0);
  const be = belen(s);
  const calor = Math.max((be.nino ?? 0) * 0.7, be.estrella * 0.45, be.pesebre * 0.2);
  const dim = ki === CIE ? 0.35 : 1;
  const zoom = 0.86 + 0.05 * e(s, SC[NINO_SC].a, 3.5);
  return (
    <AbsoluteFill style={{ background: K.noche }}>
      <Fondo s={s} calor={calor} />
      {be.portal > 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <BelenDefs />
          <g opacity={e(s, SC[0].a - 0.1, 0.5) * dim}><Nacimiento cx={540} cy={1180} escala={zoom} e={be} f={f} /></g>
        </svg>
      )}
      {ki < CIE && <Escena s={s} i={ki} />}
      {s >= SC[CIE].a - 0.1 && <Cierre s={s} />}
      <Subtitulos s={s} />
      <Sequence from={Math.round(V * fps)} layout="none"><Audio src={staticFile("voz-nino.mp3")} /></Sequence>
      <Musica />
      <Sfx n="pop" en={SC[NINO_SC].a + 1.7} g={0.3} />
      <Sfx n="campana" en={SC[NINO_SC].a + 1.75} g={0.6} />
    </AbsoluteFill>
  );
};

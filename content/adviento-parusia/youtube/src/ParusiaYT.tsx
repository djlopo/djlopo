import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import SUBS from "./subs.json";
import DATOS from "./datos.json";
import { cargarFuentes, TIT, TXT } from "../corona/fonts";
import { Defs } from "./Defs";
import { Hero } from "./Heroes";

/* «La 2ª venida de Cristo» · YouTube ampliado · 1920×1080 · fondo 3D con texturas. */
cargarFuentes();
const K = { noche: "#160f2b", ciruela: "#2c1c4d", marfil: "#f8eedd", oro: "#f4c46a", tenue: "rgba(248,238,221,0.62)" };
const V = DATOS.V;
type Sc = { key: string; a: number; b: number };
const SC: Sc[] = (DATOS.scenes as Sc[]).map((x) => ({ ...x, a: V + x.a, b: V + x.b }));
export const FIN_YT = DATOS.fin;
type P = { t: string; a: number; b: number };
const TROZOS = (SUBS as P[][]).map((tr) => tr.map((p) => ({ ...p, a: p.a + V, b: p.b + V })));
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SAL = Easing.bezier(0.16, 1, 0.3, 1);
const e = (s: number, a: number, d = 0.7) => interpolate(s, [a, a + d], [0, 1], { ...CL, easing: SAL });
const ventana = (s: number, a: number, b: number, f = 0.6) => Math.min(interpolate(s, [a, a + f], [0, 1], CL), interpolate(s, [b - f, b], [1, 0], CL));
const tex = (n: string) => staticFile(`parusiayt/tex/${n}`);

const META: Record<string, { rotulo: string; quote: string; ref: string }> = {
  dos: { rotulo: "Las dos venidas", quote: "De nuevo vendrá con gloria para juzgar a vivos y muertos", ref: "Credo" },
  cuando: { rotulo: "¿Cuándo será?", quote: "El día y la hora nadie los conoce, sólo el Padre", ref: "Mateo 24, 36" },
  senales: { rotulo: "Las señales", quote: "Eso es sólo el comienzo de los dolores", ref: "Mateo 24, 8" },
  reconocer: { rotulo: "¿Cómo lo reconoceremos?", quote: "Como el relámpago de oriente a occidente, así será su venida", ref: "Mateo 24, 27" },
  resurrec: { rotulo: "La resurrección", quote: "Resucitarán al toque de la última trompeta", ref: "1 Corintios 15, 52" },
  juicio: { rotulo: "El juicio en el amor", quote: "Lo que hicisteis a uno de estos, a mí me lo hicisteis", ref: "Mateo 25, 40" },
  mundonuevo: { rotulo: "Un mundo nuevo", quote: "Enjugará las lágrimas de sus ojos; ya no habrá muerte", ref: "Apocalipsis 21, 4" },
  cierre: { rotulo: "", quote: "¡Ven, Señor Jesús!", ref: "Apocalipsis 22, 20" },
};

const Capa: React.FC<{ s: number; src: string; par: number; baseScale?: number; opacity?: number; blend?: string }> =
({ s, src, par, baseScale = 1, opacity = 1, blend }) => {
  const cx = Math.sin(s * 0.05) * 26 * par, cy = Math.cos(s * 0.042) * 15 * par;
  const z = 1 + 0.03 * Math.sin(s * 0.02);
  return <Img src={src} style={{ position: "absolute", left: "-9%", top: "-9%", width: "118%", height: "118%", objectFit: "cover",
    opacity, mixBlendMode: blend as any, transform: `translate(${cx}px, ${cy}px) scale(${baseScale * z})` }} />;
};

const Fondo: React.FC<{ s: number }> = ({ s }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: `radial-gradient(130% 90% at 50% 42%, ${K.ciruela} 0%, ${K.noche} 70%)` }} />
    <Capa s={s} src={tex("clouds_back.png")} par={0.12} baseScale={1.12} opacity={0.8} />
    <Capa s={s} src={tex("stars_far.png")} par={0.2} baseScale={1.06} opacity={0.85} />
    <Capa s={s} src={tex("clouds_glow.png")} par={0.28} baseScale={1.1} opacity={0.5} blend="screen" />
    <Capa s={s} src={tex("clouds_front.png")} par={0.42} baseScale={1.14} opacity={0.72} />
    <Capa s={s} src={tex("stars_near.png")} par={0.62} baseScale={1.08} opacity={0.9} />
    <Capa s={s} src={tex("bokeh.png")} par={0.85} baseScale={1.12} opacity={0.6} blend="screen" />
  </AbsoluteFill>
);
const Encima: React.FC<{ s: number; rayOp: number }> = ({ s, rayOp }) => {
  const gx = Math.sin(s * 0.08) * 30;
  return <AbsoluteFill style={{ pointerEvents: "none" }}>
    <Img src={tex("godray.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: rayOp, mixBlendMode: "screen", transform: `translateX(${gx}px)` }} />
    <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${tex("grain.png")})`, backgroundSize: "512px 512px", backgroundRepeat: "repeat", opacity: 0.5, mixBlendMode: "overlay", transform: `translate(${(s * 13) % 512}px, ${(s * 7) % 512}px)` }} />
    <Img src={tex("vignette.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.9 }} />
  </AbsoluteFill>;
};

const Rotulo: React.FC<{ s: number; a: number; texto: string }> = ({ s, a, texto }) => {
  if (!texto) return null;
  const p = e(s, a + 0.2, 0.7); const w = interpolate(p, [0, 1], [0, 1]);
  return <div style={{ position: "absolute", top: 54, left: 0, right: 0, textAlign: "center", opacity: p }}>
    <div style={{ fontFamily: TXT, fontWeight: 900, letterSpacing: "0.22em", textTransform: "uppercase", color: K.oro, fontSize: 24, marginBottom: 10 }}>La 2.ª venida de Cristo</div>
    <div style={{ fontFamily: TIT, fontWeight: 700, color: K.marfil, fontSize: 58, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>{texto}</div>
    <div style={{ width: 120 * w, height: 3, background: K.oro, margin: "14px auto 0", opacity: 0.85 }} />
  </div>;
};

const Cita: React.FC<{ s: number; a: number; quote: string; refs: string }> = ({ s, a, quote, refs }) => {
  const p = e(s, a + 0.6, 0.7);
  return <div style={{ position: "absolute", top: 772, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
    <div style={{ position: "relative", maxWidth: 1180, padding: "22px 54px", borderRadius: 16, overflow: "hidden",
      border: "2px solid rgba(244,196,106,0.55)", boxShadow: "0 18px 50px rgba(0,0,0,0.45)" }}>
      <Img src={tex("parchment.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.96 }} />
      <div style={{ position: "relative", textAlign: "center" }}>
        <div style={{ fontFamily: TIT, fontStyle: "italic", fontWeight: 600, color: "#3a2b12", fontSize: 38, lineHeight: 1.22 }}>«{quote}»</div>
        <div style={{ fontFamily: TXT, fontWeight: 900, letterSpacing: "0.16em", textTransform: "uppercase", color: "#8a5a1a", fontSize: 21, marginTop: 10 }}>{refs}</div>
      </div>
    </div>
  </div>;
};

const Subs: React.FC<{ s: number }> = ({ s }) => {
  const i = TROZOS.findIndex((tr, k) => { const fin = k + 1 < TROZOS.length ? Math.min(TROZOS[k + 1][0].a, tr[tr.length - 1].b + 0.5) : tr[tr.length - 1].b + 0.5; return s >= tr[0].a - 0.05 && s < fin; });
  if (i < 0) return null;
  return <div style={{ position: "absolute", top: 966, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ background: "rgba(16,10,32,0.8)", border: "2px solid rgba(244,196,106,0.35)", borderRadius: 16, padding: "12px 30px", maxWidth: 1360,
      fontFamily: TXT, fontWeight: 800, fontSize: 40, lineHeight: 1.12, textAlign: "center", color: K.marfil, boxShadow: "0 10px 34px rgba(0,0,0,0.5)" }}>
      {TROZOS[i].filter((p) => p.t).map((p, k) => <span key={k} style={{ color: s >= p.a && s < p.b + 0.08 ? K.oro : K.marfil }}>{k ? " " : ""}{p.t}</span>)}
    </div>
  </div>;
};

const Intro: React.FC<{ s: number; a: number; b: number }> = ({ s, a, b }) => {
  const op = ventana(s, a, b, 0.8); const p = e(s, a + 0.3, 0.9);
  return <AbsoluteFill style={{ opacity: op }}>
    <svg width={1920} height={1080} style={{ position: "absolute" }}><Defs /><Hero k="intro" t={s - a} ent={p} /></svg>
    <div style={{ position: "absolute", top: 118, left: 0, right: 0, textAlign: "center", opacity: p }}>
      <div style={{ fontFamily: TXT, fontWeight: 900, letterSpacing: "0.24em", textTransform: "uppercase", color: K.oro, fontSize: 26 }}>Tu Oración Diaria</div>
    </div>
    <div style={{ position: "absolute", top: 760, left: 0, right: 0, textAlign: "center", opacity: e(s, a + 0.8, 0.9) }}>
      <div style={{ fontFamily: TIT, fontWeight: 700, color: K.marfil, fontSize: 88, textShadow: "0 8px 36px rgba(0,0,0,0.6)" }}>La 2.ª venida de Cristo</div>
      <div style={{ fontFamily: TIT, fontStyle: "italic", color: K.oro, fontSize: 44, marginTop: 14 }}>¿Qué dice de verdad la Palabra de Dios?</div>
    </div>
  </AbsoluteFill>;
};
const Despedida: React.FC<{ s: number; a: number; b: number }> = ({ s, a, b }) => {
  const op = ventana(s, a, b, 0.8); const p = e(s, a + 0.3, 0.9);
  return <AbsoluteFill style={{ opacity: op }}>
    <svg width={1920} height={1080} style={{ position: "absolute" }}><Defs /><Hero k="cross" t={s - a} ent={p} /></svg>
    <div style={{ position: "absolute", top: 726, left: 0, right: 0, textAlign: "center", opacity: p, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <Img src={staticFile("adviento/logo.png")} style={{ width: 96, height: 96 }} />
      <div style={{ fontFamily: TIT, fontWeight: 700, fontSize: 60, color: K.marfil }}>Tu Oración <span style={{ color: K.oro }}>Diaria</span></div>
      <div style={{ fontFamily: TIT, fontStyle: "italic", color: K.oro, fontSize: 40 }}>«Ven, Señor Jesús»</div>
      <div style={{ fontFamily: TXT, fontWeight: 900, fontSize: 30, color: K.tenue, letterSpacing: "0.08em" }}>@tuoraciondiariatv · Reza con nosotros cada día</div>
    </div>
  </AbsoluteFill>;
};

const Escena: React.FC<{ s: number; sc: Sc }> = ({ s, sc }) => {
  const op = ventana(s, sc.a, sc.b, 0.6); const ent = e(s, sc.a + 0.2, 0.8);
  const m = META[sc.key];
  return <AbsoluteFill style={{ opacity: op }}>
    <svg width={1920} height={1080} style={{ position: "absolute" }}><Defs /><Hero k={sc.key} t={s - sc.a} ent={ent} /></svg>
    {m && <Rotulo s={s} a={sc.a} texto={m.rotulo} />}
    {m && <Cita s={s} a={sc.a} quote={m.quote} refs={m.ref} />}
  </AbsoluteFill>;
};

const Musica: React.FC = () => { const { fps } = useVideoConfig();
  return <Audio src={staticFile("parusiayt-musica.mp3")} volume={(fr) => { const s = fr / fps; return 0.085 * interpolate(s, [0, 1.2], [0, 1], CL) * interpolate(s, [FIN_YT - 2, FIN_YT], [1, 0], CL); }} />; };

export const ParusiaYT: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = f / fps;
  const idx = SC.reduce((acc, sc, k) => (s >= sc.a - 0.3 ? k : acc), 0);
  const cur = SC[idx];
  const rayOp = cur.key === "reconocer" || cur.key === "cierre" || cur.key === "intro" ? 0.5 : cur.key === "senales" ? 0.42 : 0.26;
  const isIntro = cur.key === "intro", isDesp = cur.key === "despedida";
  return <AbsoluteFill style={{ background: K.noche }}>
    <Fondo s={s} />
    {isIntro ? <Intro s={s} a={cur.a} b={cur.b} /> : isDesp ? <Despedida s={s} a={cur.a} b={cur.b} /> : <Escena s={s} sc={cur} />}
    <Encima s={s} rayOp={rayOp} />
    {!isDesp && <Subs s={s} />}
    <Sequence from={Math.round(V * fps)} layout="none"><Audio src={staticFile("voz-parusiayt.mp3")} /></Sequence>
    <Musica />
  </AbsoluteFill>;
};

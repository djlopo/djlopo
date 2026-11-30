import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import SUBS from "./subs.json";
import DATOS from "./datos.json";
import { cargarFuentes, TIT, TXT } from "../corona/fonts";

/* Evangelio + Reflexión (Lc 10,21-24) · horizontal 1920×1080 · lectura serena. */
cargarFuentes();

const K = { noche: "#160f2b", ciruela: "#2c1c4d", marfil: "#f8eedd", oro: "#f4c46a", tenue: "rgba(248,238,221,0.62)" };
const V = DATOS.V;
const SC = (DATOS.scenes as { a: number; b: number }[]).map((x) => ({ a: V + x.a, b: V + x.b }));
export const FIN_EL = DATOS.fin;
type Palabra = { t: string; a: number; b: number };
const TROZOS = (SUBS as Palabra[][]).map((tr) => tr.map((p) => ({ ...p, a: p.a + V, b: p.b + V })));
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SAL = Easing.bezier(0.16, 1, 0.3, 1);
const e = (s: number, a: number, d = 0.6) => interpolate(s, [a, a + d], [0, 1], { ...CL, easing: SAL });
const REFLEX = SC[5].a;      // empieza la reflexión (línea 6)
const CIERRE = SC[10].a;     // cierre (línea 11)

const MOTAS = Array.from({ length: 22 }, (_, i) => ({ x: random("mx" + i) * 1920, y: random("my" + i) * 1080, r: 2 + random("mr" + i) * 5, v: 5 + random("mv" + i) * 12, fase: random("mf" + i) * 6 }));

const Fondo: React.FC<{ s: number }> = ({ s }) => {
  const z = interpolate(s, [0, FIN_EL], [1.05, 1.14], CL);
  // Isaías (lobo y cordero) durante R3-R4 (escenas 8-9); Jesús el resto
  const isa = Math.min(e(s, SC[7].a - 0.5, 0.9), 1 - e(s, SC[9].b - 0.6, 0.9));
  const dim = e(s, CIERRE - 0.3, 0.6);
  return (
    <AbsoluteFill style={{ background: K.noche }}>
      <Img src={staticFile("evlg/jesus.jpg")} style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", transform: `scale(${z})` }} />
      <Img src={staticFile("evlg/isaias.jpg")} style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", transform: `scale(${z})`, opacity: isa }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(16,10,43,0.62) 0%, rgba(16,10,43,0.08) 22%, rgba(16,10,43,0) 44%, rgba(16,10,43,0.5) 74%, rgba(16,10,43,0.92) 100%)" }} />
      <AbsoluteFill style={{ background: `rgba(16,10,43,${0.6 * dim})` }} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {MOTAS.map((m, i) => { const y = (((m.y - s * m.v) % 1080) + 1080) % 1080; return <circle key={i} cx={m.x + Math.sin(s * 0.5 + m.fase) * 10} cy={y} r={m.r} fill="#ffd9a0" opacity={0.1 + 0.14 * Math.sin(s * 1.2 + m.fase)} />; })}
      </svg>
    </AbsoluteFill>
  );
};

const Rotulo: React.FC<{ s: number }> = ({ s }) => {
  if (s >= CIERRE - 0.2) return null;
  const refl = s >= REFLEX - 0.2;
  const op = refl ? e(s, REFLEX - 0.2, 0.6) : e(s, -0.5, 0.8) * (1 - e(s, REFLEX - 0.6, 0.5));
  return (
    <div style={{ position: "absolute", top: 64, left: 0, right: 0, textAlign: "center", opacity: op }}>
      <div style={{ fontFamily: TXT, fontWeight: 800, letterSpacing: "0.32em", fontSize: 30, color: K.oro, textTransform: "uppercase" }}>{refl ? "Reflexión" : "Evangelio de hoy"}</div>
      {!refl && <div style={{ fontFamily: TIT, fontWeight: 700, fontSize: 40, color: K.marfil, marginTop: 8, textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>San Lucas 10, 21-24</div>}
    </div>
  );
};

const Subtitulos: React.FC<{ s: number }> = ({ s }) => {
  if (s >= CIERRE - 0.1) return null;
  const i = TROZOS.findIndex((tr, k) => { const fin = k + 1 < TROZOS.length ? Math.min(TROZOS[k + 1][0].a, tr[tr.length - 1].b + 0.5) : tr[tr.length - 1].b + 0.5; return s >= tr[0].a - 0.05 && s < fin; });
  if (i < 0) return null;
  const op = Math.min(e(s, TROZOS[i][0].a - 0.1, 0.25), 1);
  return (
    <div style={{ position: "absolute", top: 862, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: op }}>
      <div style={{ maxWidth: 1400, background: "rgba(16,10,32,0.78)", border: "2px solid rgba(244,196,106,0.38)", borderRadius: 22, padding: "20px 42px", fontFamily: TXT, fontWeight: 800, fontSize: 46, lineHeight: 1.18, textAlign: "center", color: K.marfil, boxShadow: "0 14px 44px rgba(0,0,0,0.45)" }}>
        {TROZOS[i].filter((p) => p.t).map((p, k) => (<span key={k} style={{ color: s >= p.a && s < p.b + 0.08 ? K.oro : K.marfil }}>{k ? " " : ""}{p.t}</span>))}
      </div>
    </div>
  );
};

const Cierre: React.FC<{ s: number }> = ({ s }) => {
  const p = e(s, CIERRE + 0.1, 0.6);
  const pop = (d: number) => Easing.out(Easing.back(2))(Math.min(1, interpolate(s, [CIERRE + d, CIERRE + d + 0.5], [0, 1], CL)));
  return (
    <AbsoluteFill style={{ opacity: p, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile("adviento/logo.png")} style={{ width: 170, height: 170, filter: "drop-shadow(0 10px 40px rgba(244,196,106,0.45))", transform: `scale(${0.7 + 0.3 * pop(0)})` }} />
      <div style={{ fontFamily: TIT, fontWeight: 700, fontSize: 78, color: K.marfil, marginTop: 26 }}>Tu Oración <span style={{ color: K.oro }}>Diaria</span></div>
      <div style={{ fontFamily: TXT, fontWeight: 900, fontSize: 34, color: K.tenue, marginTop: 10 }}>@tuoraciondiariatv</div>
      <div style={{ marginTop: 40, display: "flex", alignItems: "center", gap: 16, background: K.oro, color: K.noche, borderRadius: 999, padding: "20px 46px", fontFamily: TXT, fontWeight: 900, fontSize: 42, transform: `scale(${0.85 + 0.15 * pop(0.6)})` }}>
        <svg width={40} height={40} viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill={K.noche} /><path d="M15 12 L29 20 L15 28 Z" fill={K.oro} /></svg>
        Suscríbete y reza con nosotros
      </div>
    </AbsoluteFill>
  );
};

const Musica: React.FC = () => {
  const { fps } = useVideoConfig();
  const tramos = TROZOS.map((t) => [t[0].a, t[t.length - 1].b] as const);
  return (<Audio src={staticFile("evlg/musica.mp3")} volume={(fr) => { const s = fr / fps; const lejos = Math.min(...tramos.map(([a, b]) => (s < a ? a - s : s > b ? s - b : 0) / 0.4), 1); return (0.1 + 0.1 * lejos) * interpolate(s, [0, 0.8], [0, 1], CL) * interpolate(s, [FIN_EL - 2, FIN_EL], [1, 0], CL); }} />);
};

export const EvangelioLargo: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = f / fps;
  return (
    <AbsoluteFill style={{ background: K.noche }}>
      <Fondo s={s} />
      <Rotulo s={s} />
      <Subtitulos s={s} />
      {s >= CIERRE - 0.1 && <Cierre s={s} />}
      <Sequence from={Math.round(V * fps)} layout="none"><Audio src={staticFile("voz-evlg.mp3")} /></Sequence>
      <Musica />
    </AbsoluteFill>
  );
};

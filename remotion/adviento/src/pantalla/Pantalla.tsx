import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import DATOS from "./datos.json";
import { cargarFuentes, TIT, TXT } from "../corona/fonts";
import { Corona, Defs, type EstadoCorona } from "../corona/Corona";

/* «Este Adviento, apaga la pantalla» · promo del cuadernillo · 1080×1920. */
cargarFuentes();

const K = { noche: "#160f2b", ciruela: "#2c1c4d", marfil: "#f8eedd", oro: "#f4c46a", tenue: "rgba(248,238,221,0.62)" };
const V = DATOS.V;
const SC = (DATOS.scenes as { a: number; b: number }[]).map((x) => ({ a: V + x.a, b: V + x.b }));
export const FIN_PA = DATOS.fin;
const LINEAS = [
  "Este Adviento, apaga la pantalla.",
  "Reúne a los tuyos alrededor de la corona.",
  "Cada domingo, encended una vela y leed juntos la Palabra.",
  "Sin prisas y sin móviles. Solo vuestra familia y la espera.",
  "La mejor pantalla, esta semana, es la llama de una vela.",
  "Esperad a Jesús, juntos, como lo que sois: una familia.",
  "",
];
const OROS = [["pantalla."], ["corona."], ["vela", "Palabra."], ["móviles."], ["llama", "vela."], ["juntos,"], []];
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SAL = Easing.bezier(0.16, 1, 0.3, 1);
const e = (s: number, a: number, d = 0.6) => interpolate(s, [a, a + d], [0, 1], { ...CL, easing: SAL });

const MOTAS = Array.from({ length: 26 }, (_, i) => ({ x: random("mx" + i) * 1080, y: random("my" + i) * 1920, r: 2 + random("mr" + i) * 6, v: 6 + random("mv" + i) * 16, fase: random("mf" + i) * 6 }));
const Fondo: React.FC<{ s: number }> = ({ s }) => (
  <AbsoluteFill style={{ background: `radial-gradient(110% 80% at 50% 68%, ${K.ciruela} 0%, ${K.noche} 72%)` }}>
    <AbsoluteFill style={{ background: "radial-gradient(42% 26% at 50% 72%, rgba(255,170,80,0.22) 0%, rgba(255,140,60,0) 100%)" }} />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {MOTAS.map((m, i) => { const y = (((m.y - s * m.v) % 1920) + 1920) % 1920; return <circle key={i} cx={m.x + Math.sin(s * 0.5 + m.fase) * 12} cy={y} r={m.r} fill="#ffd9a0" opacity={0.14 + 0.18 * Math.sin(s * 1.3 + m.fase)} />; })}
    </svg>
  </AbsoluteFill>
);

const Mensaje: React.FC<{ s: number; texto: string; a: number; oro: string[] }> = ({ s, texto, a, oro }) => (
  <div style={{ position: "absolute", top: 520, left: 70, right: 70, textAlign: "center", fontFamily: TIT, fontWeight: 700, fontSize: 92, lineHeight: 1.1, color: K.marfil, textShadow: "0 6px 34px rgba(0,0,0,0.5)" }}>
    {texto.split(" ").map((w, i) => {
      const p = e(s, a + i * 0.08, 0.5); const l = w.replace(/[.,:;¿?¡!«»]/g, "");
      return <span key={i} style={{ display: "inline-block", marginRight: "0.22em", opacity: p, transform: `translateY(${(1 - p) * 36}px)`, filter: `blur(${(1 - p) * 8}px)`, color: oro.includes(l) ? K.oro : undefined }}>{w}</span>;
    })}
  </div>
);

const Cierre: React.FC<{ s: number }> = ({ s }) => {
  const a = SC[6].a;
  const p = e(s, a + 0.1, 0.5);
  const late = 1 + 0.06 * Math.sin(Math.max(0, s - (a + 1.2)) * 6) * Math.exp(-Math.max(0, s - (a + 1.2)) * 0.5);
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <div style={{ position: "absolute", top: 470, left: 70, right: 70, textAlign: "center", fontFamily: TIT, fontWeight: 700, fontSize: 80, color: K.marfil, lineHeight: 1.1 }}>
        Reza el Adviento <span style={{ color: K.oro }}>en familia</span>
      </div>
      <div style={{ position: "absolute", top: 720, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: `scale(${late})`, display: "flex", alignItems: "center", gap: 16, background: K.oro, color: K.noche, borderRadius: 999, padding: "22px 44px", fontFamily: TXT, fontWeight: 900, fontSize: 48 }}>
          <svg width={46} height={46} viewBox="0 0 46 46"><path d="M8 6h22a6 6 0 0 1 6 6v28l-10-6-10 6V6z" fill="none" stroke={K.noche} strokeWidth={3.4} /><line x1="14" y1="16" x2="28" y2="16" stroke={K.noche} strokeWidth={3} /><line x1="14" y1="24" x2="28" y2="24" stroke={K.noche} strokeWidth={3} /></svg>
          Comenta «ADVIENTO»
        </div>
      </div>
      <div style={{ position: "absolute", top: 860, left: 0, right: 0, textAlign: "center", fontFamily: TXT, fontWeight: 800, fontSize: 40, color: K.tenue }}>y te enviamos el cuadernillo gratis</div>
      <div style={{ position: "absolute", top: 1150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <Img src={staticFile("adviento/logo.png")} style={{ width: 90, height: 90 }} />
        <div style={{ fontFamily: TIT, fontWeight: 700, fontSize: 40, color: K.marfil }}>Tu Oración <span style={{ color: K.oro }}>Diaria</span></div>
        <div style={{ fontFamily: TXT, fontWeight: 900, fontSize: 32, color: K.tenue }}>@tuoraciondiariatv</div>
      </div>
    </AbsoluteFill>
  );
};

const corona = (s: number): EstadoCorona => ({ crece: 1, aparece: [1, 1, 1, 1], luz: [s >= SC[0].a + 0.4 ? 1 : 0, 0, 0, 0], cerilla: null });

export const Pantalla: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = f / fps;
  const ki = SC.reduce((acc, sc, k) => (s >= sc.a - 0.1 ? k : acc), 0);
  const dim = ki === 6 ? 0.32 : 0.6; // corona más tenue bajo el cierre
  return (
    <AbsoluteFill style={{ background: K.noche }}>
      <Fondo s={s} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <Defs />
        <Corona cx={540} cy={1330} escala={0.62} e={corona(s)} f={f} opacidad={dim} />
      </svg>
      {ki < 6 && <Mensaje s={s} texto={LINEAS[ki]} a={SC[ki].a + 0.15} oro={OROS[ki]} />}
      {s >= SC[6].a - 0.1 && <Cierre s={s} />}
      <Sequence from={Math.round(V * fps)} layout="none"><Audio src={staticFile("voz-pantalla.mp3")} /></Sequence>
      <Audio src={staticFile("pantalla/musica.mp3")} volume={(fr) => 0.12 * interpolate(fr / fps, [0, 0.5], [0, 1], CL) * interpolate(fr / fps, [FIN_PA - 1.5, FIN_PA], [1, 0], CL)} />
      <Sequence from={Math.max(0, Math.round((SC[0].a + 0.3) * fps))} durationInFrames={90} layout="none"><Audio src={staticFile("adviento/cerilla.mp3")} volume={0.5} /></Sequence>
    </AbsoluteFill>
  );
};

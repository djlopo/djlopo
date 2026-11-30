import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import SUBS from "./subs.json";
import DATOS from "./datos.json";
import { cargarFuentes, TIT, TXT } from "../corona/fonts";
import { Aspa, AspaDefs, type EstadoAspa } from "./Aspa";

/* «San Andrés, el Protóclito» · vertical 1080×1920 · formato Adviento. */
cargarFuentes();

const K = { noche: "#160f2b", ciruela: "#2c1c4d", marfil: "#f8eedd", oro: "#f4c46a", rosa: "#f2a5c6", rojo: "#e65a6b", tenue: "rgba(248,238,221,0.6)" };
const V = DATOS.V;
const SC = (DATOS.scenes as { a: number; b: number }[]).map((x) => ({ a: V + x.a, b: V + x.b }));
export const FIN_SA = DATOS.fin;
type Palabra = { t: string; a: number; b: number };
const TROZOS = (SUBS as Palabra[][]).map((tr) => tr.map((p) => ({ ...p, a: p.a + V, b: p.b + V })));
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SAL = Easing.bezier(0.16, 1, 0.3, 1);
const e = (s: number, a: number, d = 0.6) => interpolate(s, [a, a + d], [0, 1], { ...CL, easing: SAL });
const ventana = (s: number, a: number, b: number, f = 0.4) => Math.min(interpolate(s, [a, a + f], [0, 1], CL), interpolate(s, [b - f, b], [1, 0], CL));

const Frase: React.FC<{ s: number; a: number; texto: string; top: number; size?: number; color?: string; oro?: string[]; rojo?: string[]; fuente?: string; peso?: number }> =
({ s, a, texto, top, size = 82, color = K.marfil, oro = [], rojo = [], fuente = TIT, peso = 600 }) => (
  <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", fontFamily: fuente, fontWeight: peso, fontSize: size, lineHeight: 1.08, color, textShadow: "0 6px 30px rgba(0,0,0,0.5)" }}>
    {texto.split(" ").map((w, i) => {
      const p = e(s, a + i * 0.07, 0.55);
      const limpio = w.replace(/[.,:;¿?¡!«»]/g, "");
      const col = oro.includes(limpio) ? K.oro : rojo.includes(limpio) ? K.rojo : undefined;
      return <span key={i} style={{ display: "inline-block", marginRight: "0.24em", opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: `blur(${(1 - p) * 8}px)`, color: col }}>{w}</span>;
    })}
  </div>
);
const Chip: React.FC<{ s: number; a: number; children: React.ReactNode; top: number; color?: string }> = ({ s, a, children, top, color = K.oro }) => {
  const p = e(s, a, 0.5);
  const pop = Easing.out(Easing.back(2.4))(Math.min(1, interpolate(s, [a, a + 0.4], [0, 1], CL)));
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ transform: `scale(${0.6 + 0.4 * pop})`, border: `3px solid ${color}`, color, background: "rgba(22,15,43,0.55)", borderRadius: 999, padding: "12px 30px", fontFamily: TXT, fontWeight: 900, fontSize: 38, letterSpacing: "0.04em" }}>{children}</div>
    </div>
  );
};

const MOTAS = Array.from({ length: 30 }, (_, i) => ({ x: random("mx" + i) * 1080, y: random("my" + i) * 1920, r: 2 + random("mr" + i) * 6, v: 7 + random("mv" + i) * 20, fase: random("mf" + i) * 6 }));
const Fondo: React.FC<{ s: number; calor: number }> = ({ s, calor }) => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 52%, ${K.ciruela} 0%, ${K.noche} 70%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(55% 34% at 50% 58%, rgba(255,170,80,${0.04 + 0.2 * calor}) 0%, rgba(255,140,60,0) 100%)` }} />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {MOTAS.map((m, i) => { const y = (((m.y - s * m.v) % 1920) + 1920) % 1920; return <circle key={i} cx={m.x + Math.sin(s * 0.5 + m.fase) * 14} cy={y} r={m.r} fill="#ffd9a0" opacity={0.16 + 0.2 * Math.sin(s * 1.4 + m.fase)} />; })}
    </svg>
  </AbsoluteFill>
);

function aspa(s: number): EstadoAspa {
  const mar = Math.min(e(s, -1, 1), 1 - 0.78 * e(s, SC[3].a, 1.2));
  const red = ventana(s, SC[1].a, SC[3].b, 0.6);
  const asp = interpolate(s, [SC[3].a + 0.3, SC[6].a + 2.2], [0, 1], CL);
  const brillo = interpolate(s, [SC[6].a + 2.4, SC[7].a + 1.4], [0, 1], CL);
  return { mar: Math.max(mar, 0.22), red, aspa: asp, brillo };
}

const Gancho: React.FC<{ s: number }> = ({ s }) => { const a = SC[0].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, -1, SC[0].b) }}>
    <Chip s={s} a={a + 0.1} top={240}>SAN ANDRÉS · 30 NOV</Chip>
    <Frase s={s} a={a + 0.5} top={380} texto="¿El primer apóstol en seguir a Jesús?" oro={["primer", "apóstol"]} size={78} />
  </AbsoluteFill>
); };
const Quien: React.FC<{ s: number }> = ({ s }) => { const a = SC[1].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[1].a, SC[1].b) }}>
    <Frase s={s} a={a + 0.2} top={250} texto="Pescador de Betsaida" oro={["Betsaida"]} size={80} />
    <Frase s={s} a={a + 2.2} top={430} texto="hermano de Simón Pedro" size={54} color={K.tenue} />
  </AbsoluteFill>
); };
const Encuentro: React.FC<{ s: number }> = ({ s }) => { const a = SC[2].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[2].a, SC[2].b) }}>
    <Chip s={s} a={a + 0.1} top={250} color={K.marfil}>DISCÍPULO DEL BAUTISTA</Chip>
    <Frase s={s} a={a + 1.0} top={360} texto="Siguió a Jesús y se quedó con Él" oro={["Jesús"]} size={70} />
  </AbsoluteFill>
); };
const Protoclito: React.FC<{ s: number }> = ({ s }) => { const a = SC[3].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[3].a, SC[3].b) }}>
    <Frase s={s} a={a + 0.2} top={240} texto="El «Protóclito»" oro={["«Protóclito»"]} size={92} />
    <Frase s={s} a={a + 2.2} top={420} texto="el primer llamado" size={52} color={K.tenue} />
    <Frase s={s} a={a + 5.0} top={1230} texto="«Venid y seguidme»" oro={["seguidme»"]} size={64} />
  </AbsoluteFill>
); };
const Pedro: React.FC<{ s: number }> = ({ s }) => { const a = SC[4].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[4].a, SC[4].b) }}>
    <Frase s={s} a={a + 0.2} top={250} texto="«Hemos encontrado al Mesías»" oro={["Mesías»"]} size={66} />
    <Frase s={s} a={a + 3.4} top={1230} texto="y llevó a Pedro hasta Jesús" oro={["Pedro"]} size={60} color={K.tenue} />
  </AbsoluteFill>
); };
const Panes: React.FC<{ s: number }> = ({ s }) => { const a = SC[5].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[5].a, SC[5].b) }}>
    <Frase s={s} a={a + 0.2} top={250} texto="Siempre acerca a Cristo" oro={["Cristo"]} size={74} />
    <Frase s={s} a={a + 2.8} top={1230} texto="los cinco panes y los dos peces" oro={["panes", "peces"]} size={56} color={K.tenue} />
  </AbsoluteFill>
); };
const Martirio: React.FC<{ s: number }> = ({ s }) => { const a = SC[6].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[6].a, SC[6].b) }}>
    <Chip s={s} a={a + 0.1} top={240} color={K.marfil}>PATRAS · GRECIA</Chip>
    <Frase s={s} a={a + 1.0} top={350} texto="Una cruz en aspa, en forma de equis" oro={["aspa,"]} size={64} />
  </AbsoluteFill>
); };
const Humildad: React.FC<{ s: number }> = ({ s }) => { const a = SC[7].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[7].a, SC[7].b) }}>
    <Frase s={s} a={a + 0.2} top={250} texto="La pidió por humildad" oro={["humildad"]} size={80} />
    <Frase s={s} a={a + 3.0} top={1230} texto="no se creía digno de morir como su Señor" size={52} color={K.tenue} />
  </AbsoluteFill>
); };
const Cierre: React.FC<{ s: number }> = ({ s }) => {
  const a = SC[8].a;
  const guarda = e(s, a + 5.5, 0.5);
  const late = 1 + 0.06 * Math.sin(Math.max(0, s - (a + 6)) * 6) * Math.exp(-Math.max(0, s - (a + 6)) * 0.5);
  const marca = e(s, FIN_SA - 2.3, 0.5);
  return (
    <AbsoluteFill style={{ opacity: e(s, SC[8].a, 0.4) }}>
      <AbsoluteFill style={{ opacity: 1 - marca }}>
        <Frase s={s} a={a + 0.4} top={250} texto="San Andrés, ruega por nosotros" oro={["Andrés,"]} size={74} />
        <div style={{ position: "absolute", top: 1250, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: guarda }}>
          <div style={{ transform: `scale(${(0.7 + 0.3 * Easing.out(Easing.back(2))(guarda)) * late})`, display: "flex", alignItems: "center", gap: 16, background: K.oro, color: K.noche, borderRadius: 999, padding: "18px 40px", fontFamily: TXT, fontWeight: 900, fontSize: 46 }}>
            <svg width={34} height={42} viewBox="0 0 34 42"><path d="M3 3h28v36L17 29 3 39z" fill={K.noche} /></svg>
            Guárdalo
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: marca }}>
        <div style={{ position: "absolute", top: 430, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Img src={staticFile("adviento/logo.png")} style={{ width: 220, height: 220, filter: "drop-shadow(0 10px 40px rgba(244,196,106,0.45))" }} />
        </div>
        <div style={{ position: "absolute", top: 700, left: 40, right: 40, textAlign: "center", fontFamily: TIT, fontWeight: 700, fontSize: 86, color: K.marfil, lineHeight: 1.05 }}>Tu Oración <span style={{ color: K.oro }}>Diaria</span></div>
        <div style={{ position: "absolute", top: 900, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, background: K.oro, color: K.noche, borderRadius: 999, padding: "16px 34px", fontFamily: TXT, fontWeight: 900, fontSize: 42 }}>
            <svg width={44} height={32} viewBox="0 0 44 32"><rect width={44} height={32} rx={9} fill={K.noche} /><path d="M18 9l12 7-12 7z" fill={K.oro} /></svg>
            @tuoraciondiariatv
          </div>
        </div>
        <div style={{ position: "absolute", top: 1008, left: 0, right: 0, textAlign: "center", fontFamily: TXT, fontWeight: 800, fontSize: 32, color: K.tenue }}>reza con nosotros cada día</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Subtitulos: React.FC<{ s: number }> = ({ s }) => {
  const i = TROZOS.findIndex((tr, k) => { const fin = k + 1 < TROZOS.length ? Math.min(TROZOS[k + 1][0].a, tr[tr.length - 1].b + 0.6) : tr[tr.length - 1].b + 0.6; return s >= tr[0].a - 0.05 && s < fin; });
  if (i < 0) return null;
  return (
    <div style={{ position: "absolute", top: 1480, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(16,10,32,0.82)", border: "2px solid rgba(244,196,106,0.4)", borderRadius: 24, padding: "16px 30px", fontFamily: TXT, fontWeight: 900, fontSize: 50, lineHeight: 1.12, textAlign: "center", color: K.marfil, boxShadow: "0 12px 40px rgba(0,0,0,0.4)" }}>
        {TROZOS[i].filter((p) => p.t).map((p, k) => (<span key={k} style={{ color: s >= p.a && s < p.b + 0.08 ? K.oro : K.marfil }}>{k ? " " : ""}{p.t}</span>))}
      </div>
    </div>
  );
};

const Sfx: React.FC<{ n: string; en: number; g: number }> = ({ n, en, g }) => { const { fps } = useVideoConfig(); return (<Sequence from={Math.max(0, Math.round(en * fps))} durationInFrames={3 * fps} layout="none"><Audio src={staticFile(`adviento/${n}.mp3`)} volume={g} /></Sequence>); };
const EFECTOS: [string, number, number][] = [
  ...SC.map((sc) => ["whoosh", sc.a - 0.25, 0.5] as [string, number, number]),
  ["campana", SC[6].a + 2.6, 0.8], ["campana", SC[7].a + 1.0, 0.6],
];
const Musica: React.FC = () => {
  const { fps } = useVideoConfig();
  const tramos = TROZOS.map((t) => [t[0].a, t[t.length - 1].b] as const);
  return (<Audio src={staticFile("sanrand/musica.mp3")} volume={(fr) => { const s = fr / fps; const lejos = Math.min(...tramos.map(([a, b]) => (s < a ? a - s : s > b ? s - b : 0) / 0.35), 1); return (0.15 + 0.12 * lejos) * interpolate(s, [0, 0.5], [0, 1], CL) * interpolate(s, [FIN_SA - 1.8, FIN_SA], [1, 0], CL); }} />);
};

export const SanAndres: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = f / fps;
  const a = aspa(s);
  const calor = a.brillo * 0.8;
  const fade = 1 - 0.55 * e(s, FIN_SA - 2.3, 0.5);
  const zoom = 0.92 + 0.07 * e(s, SC[6].a, 4);
  return (
    <AbsoluteFill style={{ background: K.noche }}>
      <Fondo s={s} calor={calor} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <AspaDefs />
        <g opacity={fade}><Aspa cx={540} cy={1120} escala={0.92 * zoom} e={a} f={f} /></g>
      </svg>
      {s < SC[0].b + 0.1 && <Gancho s={s} />}
      {s >= SC[1].a - 0.1 && s < SC[1].b + 0.1 && <Quien s={s} />}
      {s >= SC[2].a - 0.1 && s < SC[2].b + 0.1 && <Encuentro s={s} />}
      {s >= SC[3].a - 0.1 && s < SC[3].b + 0.1 && <Protoclito s={s} />}
      {s >= SC[4].a - 0.1 && s < SC[4].b + 0.1 && <Pedro s={s} />}
      {s >= SC[5].a - 0.1 && s < SC[5].b + 0.1 && <Panes s={s} />}
      {s >= SC[6].a - 0.1 && s < SC[6].b + 0.1 && <Martirio s={s} />}
      {s >= SC[7].a - 0.1 && s < SC[7].b + 0.1 && <Humildad s={s} />}
      {s >= SC[8].a - 0.1 && <Cierre s={s} />}
      <Subtitulos s={s} />
      <Sequence from={Math.round(V * fps)} layout="none"><Audio src={staticFile("voz-sanrand.mp3")} /></Sequence>
      <Musica />
      {EFECTOS.map(([n, t, g], i) => (<Sfx key={i} n={n} en={t} g={g} />))}
    </AbsoluteFill>
  );
};

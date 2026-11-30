import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import SUBS from "./subs.json";
import DATOS from "./datos.json";
import { cargarFuentes, TIT, TXT } from "../corona/fonts";
import { Virgen, VirgenDefs, type EstadoVirgen } from "./Virgen";

/* «La Inmaculada Concepción» · vertical 1080×1920 · formato Adviento. */
cargarFuentes();

const K = { noche: "#160f2b", ciruela: "#2c1c4d", marfil: "#f8eedd", oro: "#f4c46a", azul: "#8fb0ff", tenue: "rgba(248,238,221,0.6)" };
const V = DATOS.V;
const SC = (DATOS.scenes as { a: number; b: number }[]).map((x) => ({ a: V + x.a, b: V + x.b }));
export const FIN_INMA = DATOS.fin;
type Palabra = { t: string; a: number; b: number };
const TROZOS = (SUBS as Palabra[][]).map((tr) => tr.map((p) => ({ ...p, a: p.a + V, b: p.b + V })));
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SAL = Easing.bezier(0.16, 1, 0.3, 1);
const e = (s: number, a: number, d = 0.6) => interpolate(s, [a, a + d], [0, 1], { ...CL, easing: SAL });
const ventana = (s: number, a: number, b: number, f = 0.4) => Math.min(interpolate(s, [a, a + f], [0, 1], CL), interpolate(s, [b - f, b], [1, 0], CL));

const Frase: React.FC<{ s: number; a: number; texto: string; top: number; size?: number; color?: string; oro?: string[]; azul?: string[]; fuente?: string; peso?: number }> =
({ s, a, texto, top, size = 82, color = K.marfil, oro = [], azul = [], fuente = TIT, peso = 600 }) => (
  <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", fontFamily: fuente, fontWeight: peso, fontSize: size, lineHeight: 1.08, color, textShadow: "0 6px 30px rgba(0,0,0,0.5)" }}>
    {texto.split(" ").map((w, i) => {
      const p = e(s, a + i * 0.07, 0.55);
      const l = w.replace(/[.,:;¿?¡!«»]/g, "");
      const col = oro.includes(l) ? K.oro : azul.includes(l) ? K.azul : undefined;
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
  <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 50%, ${K.ciruela} 0%, ${K.noche} 70%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(50% 32% at 50% 56%, rgba(255,215,130,${0.04 + 0.22 * calor}) 0%, rgba(255,200,90,0) 100%)` }} />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {MOTAS.map((m, i) => { const y = (((m.y - s * m.v) % 1920) + 1920) % 1920; return <circle key={i} cx={m.x + Math.sin(s * 0.5 + m.fase) * 14} cy={y} r={m.r} fill="#ffe6b0" opacity={0.16 + 0.2 * Math.sin(s * 1.4 + m.fase)} />; })}
    </svg>
  </AbsoluteFill>
);

function virgen(s: number): EstadoVirgen {
  return {
    figura: e(s, SC[1].a, 1.0),
    rayos: e(s, SC[1].a + 0.3, 1.2),
    luna: e(s, SC[5].a + 0.3, 1.0),
    estrellas: e(s, SC[5].a + 1.0, 1.6),
    serpiente: e(s, SC[6].a + 0.5, 1.0),
    gloria: e(s, SC[7].a, 1.6),
  };
}

const Gancho: React.FC<{ s: number }> = ({ s }) => { const a = SC[0].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, -1, SC[0].b) }}>
    <Chip s={s} a={a + 0.1} top={240}>8 DE DICIEMBRE</Chip>
    <Frase s={s} a={a + 0.5} top={380} texto="No es la concepción de Jesús" oro={["Jesús"]} size={76} />
  </AbsoluteFill>
); };
const Que: React.FC<{ s: number }> = ({ s }) => { const a = SC[1].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[1].a, SC[1].b) }}>
    <Frase s={s} a={a + 0.2} top={250} texto="La Inmaculada Concepción" oro={["Inmaculada"]} size={76} />
    <Frase s={s} a={a + 2.4} top={450} texto="concebida sin pecado original" azul={["sin"]} size={54} color={K.tenue} />
  </AbsoluteFill>
); };
const Gracia: React.FC<{ s: number }> = ({ s }) => { const a = SC[2].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[2].a, SC[2].b) }}>
    <Frase s={s} a={a + 0.2} top={250} texto="«Llena eres de gracia»" oro={["gracia»"]} size={82} />
    <Frase s={s} a={a + 2.6} top={450} texto="desde el primer instante de su vida" size={50} color={K.tenue} />
  </AbsoluteFill>
); };
const PorQue: React.FC<{ s: number }> = ({ s }) => { const a = SC[3].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[3].a, SC[3].b) }}>
    <Frase s={s} a={a + 0.2} top={250} texto="¿Por qué Ella?" oro={["Ella?"]} size={88} />
    <Frase s={s} a={a + 2.0} top={450} texto="para ser la Madre de su Hijo" oro={["Madre"]} size={56} color={K.tenue} />
  </AbsoluteFill>
); };
const Dogma: React.FC<{ s: number }> = ({ s }) => { const a = SC[4].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[4].a, SC[4].b) }}>
    <Frase s={s} a={a + 0.2} top={250} texto="Es un dogma de fe" oro={["dogma"]} size={80} />
    <Chip s={s} a={a + 2.2} top={440} color={K.marfil}>PÍO IX · 1854</Chip>
  </AbsoluteFill>
); };
const Icono: React.FC<{ s: number }> = ({ s }) => { const a = SC[5].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[5].a, SC[5].b) }}>
    <Frase s={s} a={a + 0.2} top={250} texto="Vestida de sol" oro={["sol"]} size={84} />
    <Frase s={s} a={a + 2.4} top={450} texto="la luna a sus pies y doce estrellas" oro={["doce", "estrellas"]} size={52} color={K.tenue} />
  </AbsoluteFill>
); };
const Serpiente: React.FC<{ s: number }> = ({ s }) => { const a = SC[6].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[6].a, SC[6].b) }}>
    <Frase s={s} a={a + 0.2} top={250} texto="Vence al pecado" oro={["pecado"]} size={86} />
    <Frase s={s} a={a + 2.2} top={450} texto="aplasta la cabeza de la serpiente" size={50} color={K.tenue} />
  </AbsoluteFill>
); };
const Lourdes: React.FC<{ s: number }> = ({ s }) => { const a = SC[7].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[7].a, SC[7].b) }}>
    <Chip s={s} a={a + 0.1} top={240} color={K.marfil}>LOURDES</Chip>
    <Frase s={s} a={a + 1.0} top={350} texto="«Yo soy la Inmaculada Concepción»" oro={["Inmaculada"]} size={58} />
  </AbsoluteFill>
); };
const Cierre: React.FC<{ s: number }> = ({ s }) => {
  const a = SC[8].a;
  const guarda = e(s, a + 4.5, 0.5);
  const late = 1 + 0.06 * Math.sin(Math.max(0, s - (a + 5)) * 6) * Math.exp(-Math.max(0, s - (a + 5)) * 0.5);
  const marca = e(s, FIN_INMA - 2.3, 0.5);
  return (
    <AbsoluteFill style={{ opacity: e(s, SC[8].a, 0.4) }}>
      <AbsoluteFill style={{ opacity: 1 - marca }}>
        <Frase s={s} a={a + 0.4} top={250} texto="Inmaculada, ruega por nosotros" oro={["Inmaculada,"]} size={70} />
        <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: guarda }}>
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
  ["campana", SC[5].a + 1.2, 0.7], ["campana", SC[7].a + 1.0, 0.7],
];
const Musica: React.FC = () => {
  const { fps } = useVideoConfig();
  const tramos = TROZOS.map((t) => [t[0].a, t[t.length - 1].b] as const);
  return (<Audio src={staticFile("inma/musica.mp3")} volume={(fr) => { const s = fr / fps; const lejos = Math.min(...tramos.map(([a, b]) => (s < a ? a - s : s > b ? s - b : 0) / 0.35), 1); return (0.15 + 0.12 * lejos) * interpolate(s, [0, 0.5], [0, 1], CL) * interpolate(s, [FIN_INMA - 1.8, FIN_INMA], [1, 0], CL); }} />);
};

export const Inmaculada: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = f / fps;
  const v = virgen(s);
  const calor = v.gloria * 0.8;
  const fade = 1 - 0.55 * e(s, FIN_INMA - 2.3, 0.5);
  const zoom = 0.92 + 0.06 * e(s, SC[5].a, 5);
  return (
    <AbsoluteFill style={{ background: K.noche }}>
      <Fondo s={s} calor={calor} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <VirgenDefs />
        <g opacity={fade}><Virgen cx={540} cy={1160} escala={0.92 * zoom} e={v} f={f} /></g>
      </svg>
      {s < SC[0].b + 0.1 && <Gancho s={s} />}
      {s >= SC[1].a - 0.1 && s < SC[1].b + 0.1 && <Que s={s} />}
      {s >= SC[2].a - 0.1 && s < SC[2].b + 0.1 && <Gracia s={s} />}
      {s >= SC[3].a - 0.1 && s < SC[3].b + 0.1 && <PorQue s={s} />}
      {s >= SC[4].a - 0.1 && s < SC[4].b + 0.1 && <Dogma s={s} />}
      {s >= SC[5].a - 0.1 && s < SC[5].b + 0.1 && <Icono s={s} />}
      {s >= SC[6].a - 0.1 && s < SC[6].b + 0.1 && <Serpiente s={s} />}
      {s >= SC[7].a - 0.1 && s < SC[7].b + 0.1 && <Lourdes s={s} />}
      {s >= SC[8].a - 0.1 && <Cierre s={s} />}
      <Subtitulos s={s} />
      <Sequence from={Math.round(V * fps)} layout="none"><Audio src={staticFile("voz-inma.mp3")} /></Sequence>
      <Musica />
      {EFECTOS.map(([n, t, g], i) => (<Sfx key={i} n={n} en={t} g={g} />))}
    </AbsoluteFill>
  );
};

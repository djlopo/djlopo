import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import SUBS from "./subs.json";
import DATOS from "./datos.json";
import { cargarFuentes, TIT, TXT } from "../corona/fonts";
import { SagradaDefs, Familia, Casa, Manos, Mesa, Estrella } from "./Familia";

/* «Sagrada Familia» · Fiesta (domingo en la octava de Navidad) · vertical 1080×1920.
   Con especial cariño a la familia: María, José y el Niño, y nuestras casas. */
cargarFuentes();

const K = { noche: "#160f2b", ciruela: "#2c1c4d", marfil: "#f8eedd", oro: "#f4c46a", rosa: "#f2a5c6", rojo: "#e65a6b", tenue: "rgba(248,238,221,0.64)" };
const V = DATOS.V;
const SC = (DATOS.scenes as { a: number; b: number }[]).map((x) => ({ a: V + x.a, b: V + x.b }));
export const FIN_SAG = DATOS.fin;
const CXY = { cx: 540, cy: 1070 };

type Palabra = { t: string; a: number; b: number };
const TROZOS = (SUBS as Palabra[][]).map((tr) => tr.map((p) => ({ ...p, a: p.a + V, b: p.b + V })));
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SAL = Easing.bezier(0.16, 1, 0.3, 1);
const e = (s: number, a: number, d = 0.6) => interpolate(s, [a, a + d], [0, 1], { ...CL, easing: SAL });
const ventana = (s: number, a: number, b: number, f = 0.4) => Math.min(interpolate(s, [a, a + f], [0, 1], CL), interpolate(s, [b - f, b], [1, 0], CL));

const Frase: React.FC<{ s: number; a: number; texto: string; top: number; size?: number; color?: string; oro?: string[]; rosa?: string[]; fuente?: string; peso?: number }> =
({ s, a, texto, top, size = 80, color = K.marfil, oro = [], rosa = [], fuente = TIT, peso = 600 }) => (
  <div style={{ position: "absolute", top, left: 58, right: 58, textAlign: "center", fontFamily: fuente, fontWeight: peso, fontSize: size, lineHeight: 1.1, color, textShadow: "0 6px 30px rgba(0,0,0,0.5)" }}>
    {texto.split(" ").map((w, i) => {
      const p = e(s, a + i * 0.06, 0.55);
      const limpio = w.replace(/[.,:;¿?¡!«»…]/g, "");
      const col = oro.includes(limpio) ? K.oro : rosa.includes(limpio) ? K.rosa : undefined;
      return <span key={i} style={{ display: "inline-block", marginRight: "0.24em", opacity: p, transform: `translateY(${(1 - p) * 38}px)`, filter: `blur(${(1 - p) * 7}px)`, color: col }}>{w}</span>;
    })}
  </div>
);
const Chip: React.FC<{ s: number; a: number; children: React.ReactNode; top: number; color?: string }> = ({ s, a, children, top, color = K.oro }) => {
  const p = e(s, a, 0.5);
  const pop = Easing.out(Easing.back(2.4))(Math.min(1, interpolate(s, [a, a + 0.4], [0, 1], CL)));
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ transform: `scale(${0.6 + 0.4 * pop})`, border: `3px solid ${color}`, color, background: "rgba(22,15,43,0.6)", borderRadius: 999, padding: "12px 32px", fontFamily: TXT, fontWeight: 900, fontSize: 38, letterSpacing: "0.05em" }}>{children}</div>
    </div>
  );
};

const MOTAS = Array.from({ length: 34 }, (_, i) => ({ x: random("mx" + i) * 1080, y: random("my" + i) * 1920, r: 2 + random("mr" + i) * 6, v: 6 + random("mv" + i) * 18, fase: random("mf" + i) * 6 }));
const Fondo: React.FC<{ s: number; calor: number }> = ({ s, calor }) => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 82% at 50% 44%, ${K.ciruela} 0%, ${K.noche} 72%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(52% 34% at 50% 56%, rgba(255,175,85,${0.05 + 0.22 * calor}) 0%, rgba(255,140,60,0) 100%)` }} />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {MOTAS.map((m, i) => { const y = (((m.y - s * m.v) % 1920) + 1920) % 1920; return <circle key={i} cx={m.x + Math.sin(s * 0.5 + m.fase) * 14} cy={y} r={m.r} fill="#ffd9a0" opacity={0.14 + 0.2 * Math.sin(s * 1.4 + m.fase)} />; })}
    </svg>
  </AbsoluteFill>
);

// ---- visual central: familia (esc 0-4 y 8), casa (5), manos (6), mesa (7) ----
const Central: React.FC<{ s: number; f: number }> = ({ s, f }) => {
  const famP = e(s, SC[0].a + 0.3, 1.0);
  const famOut = 1 - e(s, SC[4].b - 0.3, 0.5);           // se va antes del hogar
  const famIn8 = e(s, SC[8].a + 0.2, 0.6);                // vuelve en el cierre
  const famFadeMarca = 1 - e(s, FIN_SAG - 2.6, 0.55);
  const famOp = Math.max(ventana(s, -1, SC[4].b) * famOut, famIn8 * famFadeMarca);
  const nino = 0.5 + 0.5 * e(s, SC[3].a + 0.4, 1.6);     // el Niño brilla más al "crecer"
  const zoom = 1.42 + 0.07 * e(s, SC[2].a, 16);

  const casaOp = ventana(s, SC[5].a, SC[5].b + 0.2, 0.5);
  const manosOp = ventana(s, SC[6].a, SC[6].b + 0.2, 0.5);
  const mesaOp = ventana(s, SC[7].a, SC[7].b + 0.2, 0.5);
  const estrella = e(s, SC[2].a + 0.5, 1.2) * (1 - e(s, SC[4].b - 0.3, 0.5));

  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <SagradaDefs />
      {famOp > 0.01 && <Estrella x={790} y={430} p={estrella} f={f} />}
      {famOp > 0.01 && <Familia cx={CXY.cx} cy={CXY.cy} escala={zoom} p={famP} nino={nino} f={f} op={famOp} />}
      {casaOp > 0.01 && <g transform={`translate(${CXY.cx} ${CXY.cy}) scale(1.35)`} opacity={casaOp}><Casa p={e(s, SC[5].a + 0.2, 0.8)} f={f} /></g>}
      {manosOp > 0.01 && <g transform={`translate(${CXY.cx} ${CXY.cy}) scale(1.3)`} opacity={manosOp}><Manos p={e(s, SC[6].a + 0.2, 0.8)} f={f} /></g>}
      {mesaOp > 0.01 && <g transform={`translate(${CXY.cx} ${CXY.cy}) scale(1.3)`} opacity={mesaOp}><Mesa p={e(s, SC[7].a + 0.2, 0.8)} f={f} /></g>}
    </svg>
  );
};

// ---- escenas (texto) ----
const S0: React.FC<{ s: number }> = ({ s }) => { const a = SC[0].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, -1, SC[0].b) }}>
    <Chip s={s} a={a + 0.1} top={250}>SAGRADA FAMILIA</Chip>
    <Frase s={s} a={a + 0.5} top={370} texto="La familia más pobre del mundo…" size={70} />
    <Frase s={s} a={a + 2.6} top={560} texto="y la más santa" oro={["santa"]} size={82} />
  </AbsoluteFill>
); };
const S1: React.FC<{ s: number }> = ({ s }) => { const a = SC[1].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[1].a, SC[1].b) }}>
    <Frase s={s} a={a + 0.2} top={280} texto="Jesús, María y José" oro={["Jesús,", "María", "José"]} size={84} />
    <Frase s={s} a={a + 3.0} top={470} texto="Dios no quiso un palacio, sino un hogar" oro={["hogar"]} size={54} color={K.tenue} />
  </AbsoluteFill>
); };
const S2: React.FC<{ s: number }> = ({ s }) => { const a = SC[2].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[2].a, SC[2].b) }}>
    <Frase s={s} a={a + 0.2} top={270} texto="Huyeron de noche. Refugiados." oro={["Refugiados."]} size={66} />
    <Frase s={s} a={a + 4.2} top={1360} texto="Tu familia también conoce el miedo… y sigue caminando" oro={["caminando"]} size={52} color={K.tenue} />
  </AbsoluteFill>
); };
const S3: React.FC<{ s: number }> = ({ s }) => { const a = SC[3].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[3].a, SC[3].b) }}>
    <Frase s={s} a={a + 0.2} top={270} texto="José le enseñó el oficio" oro={["oficio"]} size={72} />
    <Frase s={s} a={a + 3.2} top={1360} texto="y María lo guardaba todo en su corazón" rosa={["corazón"]} size={54} color={K.tenue} />
  </AbsoluteFill>
); };
const S4: React.FC<{ s: number }> = ({ s }) => { const a = SC[4].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[4].a, SC[4].b) }}>
    <Frase s={s} a={a + 0.2} top={270} texto="Y el Niño crecía" oro={["crecía"]} size={78} />
    <Frase s={s} a={a + 2.4} top={1340} texto="en sabiduría, en estatura y en gracia" oro={["gracia"]} size={54} color={K.tenue} />
  </AbsoluteFill>
); };
const S5: React.FC<{ s: number }> = ({ s }) => { const a = SC[5].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[5].a, SC[5].b) }}>
    <Frase s={s} a={a + 0.2} top={250} texto="Tu casa es tierra sagrada" oro={["sagrada"]} size={72} />
    <Frase s={s} a={a + 3.0} top={1360} texto="donde se perdona, se espera y se reza" oro={["perdona,"]} size={52} color={K.tenue} />
  </AbsoluteFill>
); };
const S6: React.FC<{ s: number }> = ({ s }) => { const a = SC[6].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[6].a, SC[6].b) }}>
    <Frase s={s} a={a + 0.2} top={250} texto="No una familia perfecta" oro={["perfecta"]} size={74} />
    <Frase s={s} a={a + 2.8} top={1340} texto="una familia que no se suelta de la mano" oro={["mano"]} size={54} color={K.tenue} />
  </AbsoluteFill>
); };
const S7: React.FC<{ s: number }> = ({ s }) => { const a = SC[7].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[7].a, SC[7].b) }}>
    <Frase s={s} a={a + 0.2} top={250} texto="Reza hoy por los tuyos" oro={["tuyos"]} size={76} />
    <Frase s={s} a={a + 2.6} top={1340} texto="por los que están… y por los que ya nos faltan" oro={["faltan"]} size={52} color={K.tenue} />
  </AbsoluteFill>
); };
const Cierre: React.FC<{ s: number }> = ({ s }) => {
  const a = SC[8].a;
  const marca = e(s, FIN_SAG - 2.4, 0.5);
  return (
    <AbsoluteFill style={{ opacity: e(s, SC[8].a, 0.4) }}>
      <AbsoluteFill style={{ opacity: 1 - marca }}>
        <Frase s={s} a={a + 0.3} top={250} texto="Sagrada Familia," rosa={["Familia,"]} size={78} />
        <Frase s={s} a={a + 1.3} top={360} texto="cuida nuestras casas" oro={["casas"]} size={78} />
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
        <div style={{ position: "absolute", top: 1008, left: 0, right: 0, textAlign: "center", fontFamily: TXT, fontWeight: 800, fontSize: 32, color: K.tenue }}>reza con nosotros esta Navidad</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Subtitulos: React.FC<{ s: number }> = ({ s }) => {
  const i = TROZOS.findIndex((tr, k) => { const fin = k + 1 < TROZOS.length ? Math.min(TROZOS[k + 1][0].a, tr[tr.length - 1].b + 0.6) : tr[tr.length - 1].b + 0.6; return s >= tr[0].a - 0.05 && s < fin; });
  if (i < 0) return null;
  return (
    <div style={{ position: "absolute", top: 1560, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(16,10,32,0.82)", border: "2px solid rgba(244,196,106,0.4)", borderRadius: 24, padding: "16px 30px", fontFamily: TXT, fontWeight: 900, fontSize: 50, lineHeight: 1.12, textAlign: "center", color: K.marfil, boxShadow: "0 12px 40px rgba(0,0,0,0.4)" }}>
        {TROZOS[i].filter((p) => p.t).map((p, k) => (<span key={k} style={{ color: s >= p.a && s < p.b + 0.08 ? K.oro : K.marfil }}>{k ? " " : ""}{p.t}</span>))}
      </div>
    </div>
  );
};

const Sfx: React.FC<{ n: string; en: number; g: number }> = ({ n, en, g }) => { const { fps } = useVideoConfig(); return (<Sequence from={Math.max(0, Math.round(en * fps))} durationInFrames={3 * fps} layout="none"><Audio src={staticFile(`adviento/${n}.mp3`)} volume={g} /></Sequence>); };
const EFECTOS: [string, number, number][] = [
  ...SC.map((sc) => ["whoosh", sc.a - 0.25, 0.5] as [string, number, number]),
  ["pop", SC[0].a + 1.2, 0.2], ["campana", SC[8].a + 0.2, 0.6],
];
const Musica: React.FC = () => {
  const { fps } = useVideoConfig();
  const tramos = TROZOS.map((t) => [t[0].a, t[t.length - 1].b] as const);
  return (<Audio src={staticFile("sagrada/musica.mp3")} volume={(fr) => { const s = fr / fps; const lejos = Math.min(...tramos.map(([a, b]) => (s < a ? a - s : s > b ? s - b : 0) / 0.35), 1); return (0.15 + 0.12 * lejos) * interpolate(s, [0, 0.5], [0, 1], CL) * interpolate(s, [FIN_SAG - 1.8, FIN_SAG], [1, 0], CL); }} />);
};

export const Sagrada: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = f / fps;
  const calor = Math.max(0.12, 0.5 * e(s, SC[3].a + 0.4, 1.6) * (1 - e(s, SC[4].b, 0.6)), 0.4 * ventana(s, SC[5].a, SC[5].b));
  return (
    <AbsoluteFill style={{ background: K.noche }}>
      <Fondo s={s} calor={calor} />
      <Central s={s} f={f} />
      {s < SC[0].b + 0.1 && <S0 s={s} />}
      {s >= SC[1].a - 0.1 && s < SC[1].b + 0.1 && <S1 s={s} />}
      {s >= SC[2].a - 0.1 && s < SC[2].b + 0.1 && <S2 s={s} />}
      {s >= SC[3].a - 0.1 && s < SC[3].b + 0.1 && <S3 s={s} />}
      {s >= SC[4].a - 0.1 && s < SC[4].b + 0.1 && <S4 s={s} />}
      {s >= SC[5].a - 0.1 && s < SC[5].b + 0.1 && <S5 s={s} />}
      {s >= SC[6].a - 0.1 && s < SC[6].b + 0.1 && <S6 s={s} />}
      {s >= SC[7].a - 0.1 && s < SC[7].b + 0.1 && <S7 s={s} />}
      {s >= SC[8].a - 0.1 && <Cierre s={s} />}
      <Subtitulos s={s} />
      <Sequence from={Math.round(V * fps)} layout="none"><Audio src={staticFile("voz-sagrada.mp3")} /></Sequence>
      <Musica />
      {EFECTOS.map(([n, t, g], i) => (<Sfx key={i} n={n} en={t} g={g} />))}
    </AbsoluteFill>
  );
};

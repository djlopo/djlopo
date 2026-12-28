import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import SUBS from "./subs.json";
import DATOS from "./datos.json";
import { cargarFuentes, TIT, TXT } from "../corona/fonts";
import { InoDefs, Herodes, Huida, Raquel, Luces, Flores, Cordero, NinosBlancos, CruzLuz, Estrella } from "./Figuras";

/* «Santos Inocentes» · 28 dic · vertical 1080×1920. Con respeto: nada de violencia
   explícita; el martirio se sugiere (lucecitas que ascienden, flores, blanco ejército). */
cargarFuentes();

const K = { noche: "#120d24", ciruela: "#241a40", marfil: "#f6f1e6", oro: "#f4c46a", blanco: "#eaf0ff", rojo: "#e65a6b", tenue: "rgba(246,241,230,0.66)" };
const V = DATOS.V;
const SC = (DATOS.scenes as { a: number; b: number }[]).map((x) => ({ a: V + x.a, b: V + x.b }));
export const FIN_INO = DATOS.fin;
const CXY = { cx: 540, cy: 1105 };

type Palabra = { t: string; a: number; b: number };
const TROZOS = (SUBS as Palabra[][]).map((tr) => tr.map((p) => ({ ...p, a: p.a + V, b: p.b + V })));
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SAL = Easing.bezier(0.16, 1, 0.3, 1);
const e = (s: number, a: number, d = 0.6) => interpolate(s, [a, a + d], [0, 1], { ...CL, easing: SAL });
const ventana = (s: number, a: number, b: number, f = 0.4) => Math.min(interpolate(s, [a, a + f], [0, 1], CL), interpolate(s, [b - f, b], [1, 0], CL));

const Frase: React.FC<{ s: number; a: number; texto: string; top: number; size?: number; color?: string; oro?: string[]; blanco?: string[]; fuente?: string; peso?: number }> =
({ s, a, texto, top, size = 80, color = K.marfil, oro = [], blanco = [], fuente = TIT, peso = 600 }) => (
  <div style={{ position: "absolute", top, left: 58, right: 58, textAlign: "center", fontFamily: fuente, fontWeight: peso, fontSize: size, lineHeight: 1.1, color, textShadow: "0 6px 30px rgba(0,0,0,0.55)" }}>
    {texto.split(" ").map((w, i) => {
      const p = e(s, a + i * 0.06, 0.55);
      const limpio = w.replace(/[.,:;¿?¡!«»…]/g, "");
      const col = oro.includes(limpio) ? K.oro : blanco.includes(limpio) ? K.blanco : undefined;
      return <span key={i} style={{ display: "inline-block", marginRight: "0.24em", opacity: p, transform: `translateY(${(1 - p) * 38}px)`, filter: `blur(${(1 - p) * 7}px)`, color: col }}>{w}</span>;
    })}
  </div>
);
const Chip: React.FC<{ s: number; a: number; children: React.ReactNode; top: number; color?: string }> = ({ s, a, children, top, color = K.oro }) => {
  const p = e(s, a, 0.5);
  const pop = Easing.out(Easing.back(2.4))(Math.min(1, interpolate(s, [a, a + 0.4], [0, 1], CL)));
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ transform: `scale(${0.6 + 0.4 * pop})`, border: `3px solid ${color}`, color, background: "rgba(18,13,36,0.6)", borderRadius: 999, padding: "12px 32px", fontFamily: TXT, fontWeight: 900, fontSize: 38, letterSpacing: "0.05em" }}>{children}</div>
    </div>
  );
};

const MOTAS = Array.from({ length: 46 }, (_, i) => ({ x: random("mx" + i) * 1080, y: random("my" + i) * 1920, r: 1.4 + random("mr" + i) * 4.4, v: 3 + random("mv" + i) * 12, fase: random("mf" + i) * 6 }));
const Fondo: React.FC<{ s: number; calor: number; frio: number }> = ({ s, calor, frio }) => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 82% at 50% 40%, ${K.ciruela} 0%, ${K.noche} 74%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(60% 40% at 50% 60%, rgba(255,175,85,${0.04 + 0.2 * calor}) 0%, rgba(255,140,60,0) 100%)` }} />
    <AbsoluteFill style={{ background: `radial-gradient(70% 46% at 50% 40%, rgba(120,150,230,${0.05 + 0.2 * frio}) 0%, rgba(120,150,230,0) 100%)` }} />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {MOTAS.map((m, i) => { const y = (((m.y - s * m.v) % 1920) + 1920) % 1920; return <circle key={i} cx={m.x + Math.sin(s * 0.4 + m.fase) * 10} cy={y} r={m.r} fill="#e8eeff" opacity={0.1 + 0.18 * Math.sin(s * 1.2 + m.fase)} />; })}
    </svg>
  </AbsoluteFill>
);

const Central: React.FC<{ s: number; f: number }> = ({ s, f }) => {
  const sc = (i: number, extra = 0.2) => ventana(s, SC[i].a, SC[i].b + extra, 0.5);
  const esc = (i: number, d = 0.8) => e(s, SC[i].a + 0.2, d);
  const g = (op: number, scl: number, node: React.ReactNode) => op > 0.01 ? <g transform={`translate(${CXY.cx} ${CXY.cy}) scale(${scl})`} opacity={op}>{node}</g> : null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <InoDefs />
      {/* SC0 lucecitas suaves */}
      {sc(0) > 0.01 && <g transform={`translate(${CXY.cx} ${CXY.cy + 40}) scale(1.1)`} opacity={sc(0) * 0.8}><Luces p={esc(0)} f={f} n={12} /></g>}
      {/* SC1 Herodes */}
      {g(sc(1), 1.15, <Herodes p={esc(1)} f={f} />)}
      {/* SC2 huida + estrella */}
      {sc(2) > 0.01 && <Estrella x={852} y={592} p={esc(2, 1.2)} f={f} />}
      {g(sc(2), 1.08, <Huida p={esc(2)} f={f} />)}
      {/* SC3 Raquel */}
      {g(sc(3), 1.12, <Raquel p={esc(3)} f={f} />)}
      {/* SC4 almas que ascienden */}
      {sc(4) > 0.01 && <g transform={`translate(${CXY.cx} ${CXY.cy}) scale(1.15)`} opacity={sc(4)}><Luces p={esc(4)} f={f} n={20} /></g>}
      {/* SC5 flores */}
      {g(sc(5), 1.2, <Flores p={esc(5)} f={f} />)}
      {/* SC6 Cordero + niños blancos */}
      {g(sc(6), 1.0, <><NinosBlancos p={esc(6)} f={f} /><g transform="translate(0 -210) scale(0.9)"><Cordero p={e(s, SC[6].a + 0.5, 0.9)} f={f} /></g></>)}
      {/* SC7 cruz de luz (enlace) */}
      {g(sc(7), 1.15, <g transform="translate(0 -40)"><CruzLuz p={esc(7)} f={f} /></g>)}
      {/* SC8 cierre: cruz muy tenue de fondo */}
      {s >= SC[8].a - 0.1 && s < FIN_INO - 2.2 && <g transform={`translate(${CXY.cx} ${CXY.cy}) scale(1.0)`} opacity={e(s, SC[8].a, 0.6) * (1 - e(s, FIN_INO - 2.8, 0.5)) * 0.5}><g transform="translate(0 -40)"><CruzLuz p={1} f={f} /></g></g>}
    </svg>
  );
};

const S0: React.FC<{ s: number }> = ({ s }) => { const a = SC[0].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, -1, SC[0].b) }}>
    <Chip s={s} a={a + 0.1} top={240}>SANTOS INOCENTES</Chip>
    <Frase s={s} a={a + 0.6} top={360} texto="Los primeros en morir por Cristo" size={58} oro={["Cristo"]} />
    <Frase s={s} a={a + 3.2} top={560} texto="sin siquiera saberlo" size={66} blanco={["saberlo"]} />
  </AbsoluteFill>
); };
const S1: React.FC<{ s: number }> = ({ s }) => { const a = SC[1].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[1].a, SC[1].b) }}>
    <Frase s={s} a={a + 0.2} top={255} texto="Herodes tuvo miedo" size={70} oro={["miedo"]} />
    <Frase s={s} a={a + 2.4} top={470} texto="de un Rey recién nacido" size={52} oro={["Rey"]} color={K.tenue} />
  </AbsoluteFill>
); };
const S2: React.FC<{ s: number }> = ({ s }) => { const a = SC[2].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[2].a, SC[2].b) }}>
    <Frase s={s} a={a + 0.2} top={250} texto="«Toma al Niño y huye»" size={62} oro={["Niño"]} />
    <Frase s={s} a={a + 4.6} top={470} texto="Un ángel salvó a Jesús" size={52} oro={["ángel", "Jesús"]} color={K.tenue} />
  </AbsoluteFill>
); };
const S3: React.FC<{ s: number }> = ({ s }) => { const a = SC[3].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[3].a, SC[3].b) }}>
    <Frase s={s} a={a + 0.2} top={255} texto="Belén se llenó de llanto" size={64} />
    <Frase s={s} a={a + 3.0} top={470} texto="Raquel llora por sus hijos" size={52} color={K.tenue} />
  </AbsoluteFill>
); };
const S4: React.FC<{ s: number }> = ({ s }) => { const a = SC[4].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[4].a, SC[4].b) }}>
    <Frase s={s} a={a + 0.2} top={255} texto="Su sangre no fue en balde" size={62} oro={["balde"]} />
    <Frase s={s} a={a + 3.4} top={470} texto="mártires antes de hablar" size={54} blanco={["mártires"]} color={K.tenue} />
  </AbsoluteFill>
); };
const S5: React.FC<{ s: number }> = ({ s }) => { const a = SC[5].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[5].a, SC[5].b) }}>
    <Frase s={s} a={a + 0.2} top={250} texto="Las flores de los mártires" size={60} blanco={["flores"]} />
    <Frase s={s} a={a + 3.2} top={470} texto="capullos segados al amanecer" size={50} color={K.tenue} />
  </AbsoluteFill>
); };
const S6: React.FC<{ s: number }> = ({ s }) => { const a = SC[6].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[6].a, SC[6].b) }}>
    <Frase s={s} a={a + 0.2} top={250} texto="Hoy visten de blanco" size={66} blanco={["blanco"]} />
    <Frase s={s} a={a + 2.6} top={470} texto="el blanco ejército que sigue al Cordero" size={50} blanco={["blanco", "Cordero"]} color={K.tenue} />
  </AbsoluteFill>
); };
const S7: React.FC<{ s: number }> = ({ s }) => { const a = SC[7].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[7].a, SC[7].b) }}>
    <Frase s={s} a={a + 0.2} top={255} texto="Murieron para que Él viviera" size={58} oro={["Él"]} />
    <Frase s={s} a={a + 3.2} top={470} texto="y Él morirá para que vivamos" size={54} oro={["vivamos"]} color={K.tenue} />
  </AbsoluteFill>
); };
const Cierre: React.FC<{ s: number }> = ({ s }) => {
  const a = SC[8].a;
  const marca = e(s, FIN_INO - 2.4, 0.5);
  return (
    <AbsoluteFill style={{ opacity: e(s, SC[8].a, 0.4) }}>
      <AbsoluteFill style={{ opacity: 1 - marca }}>
        <Frase s={s} a={a + 0.3} top={250} texto="Santos Inocentes," size={70} blanco={["Inocentes,"]} />
        <Frase s={s} a={a + 1.4} top={360} texto="rezad por nuestros niños" size={64} oro={["niños"]} />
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
        <div style={{ position: "absolute", top: 1008, left: 0, right: 0, textAlign: "center", fontFamily: TXT, fontWeight: 800, fontSize: 32, color: K.tenue }}>ninguna vida inocente se pierde en Dios</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Subtitulos: React.FC<{ s: number }> = ({ s }) => {
  const i = TROZOS.findIndex((tr, k) => { const fin = k + 1 < TROZOS.length ? Math.min(TROZOS[k + 1][0].a, tr[tr.length - 1].b + 0.6) : tr[tr.length - 1].b + 0.6; return s >= tr[0].a - 0.05 && s < fin; });
  if (i < 0) return null;
  return (
    <div style={{ position: "absolute", top: 1560, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(14,10,28,0.82)", border: "2px solid rgba(244,196,106,0.4)", borderRadius: 24, padding: "16px 30px", fontFamily: TXT, fontWeight: 900, fontSize: 50, lineHeight: 1.12, textAlign: "center", color: K.marfil, boxShadow: "0 12px 40px rgba(0,0,0,0.4)" }}>
        {TROZOS[i].filter((p) => p.t).map((p, k) => (<span key={k} style={{ color: s >= p.a && s < p.b + 0.08 ? K.oro : K.marfil }}>{k ? " " : ""}{p.t}</span>))}
      </div>
    </div>
  );
};

const Sfx: React.FC<{ n: string; en: number; g: number }> = ({ n, en, g }) => { const { fps } = useVideoConfig(); return (<Sequence from={Math.max(0, Math.round(en * fps))} durationInFrames={3 * fps} layout="none"><Audio src={staticFile(`adviento/${n}.mp3`)} volume={g} /></Sequence>); };
const EFECTOS: [string, number, number][] = [
  ...SC.map((sc) => ["whoosh", sc.a - 0.25, 0.4] as [string, number, number]),
  ["campana", SC[6].a + 0.2, 0.5], ["campana", SC[8].a + 0.2, 0.5],
];
const Musica: React.FC = () => {
  const { fps } = useVideoConfig();
  const tramos = TROZOS.map((t) => [t[0].a, t[t.length - 1].b] as const);
  return (<Audio src={staticFile("inocentes/musica.mp3")} volume={(fr) => { const s = fr / fps; const lejos = Math.min(...tramos.map(([a, b]) => (s < a ? a - s : s > b ? s - b : 0) / 0.35), 1); return (0.14 + 0.1 * lejos) * interpolate(s, [0, 0.5], [0, 1], CL) * interpolate(s, [FIN_INO - 1.8, FIN_INO], [1, 0], CL); }} />);
};

export const Inocentes: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = f / fps;
  const calor = Math.max(0.1, 0.5 * ventana(s, SC[5].a, SC[5].b), 0.45 * ventana(s, SC[6].a, SC[7].b));
  const frio = Math.max(0.0, 0.6 * ventana(s, SC[3].a, SC[4].b));
  return (
    <AbsoluteFill style={{ background: K.noche }}>
      <Fondo s={s} calor={calor} frio={frio} />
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
      <Sequence from={Math.round(V * fps)} layout="none"><Audio src={staticFile("voz-inocentes.mp3")} /></Sequence>
      <Musica />
      {EFECTOS.map(([n, t, g], i) => (<Sfx key={i} n={n} en={t} g={g} />))}
    </AbsoluteFill>
  );
};

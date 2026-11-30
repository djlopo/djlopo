import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import SUBS from "./subs.json";
import DATOS from "./datos.json";
import { cargarFuentes, TIT, TXT } from "../corona/fonts";

/* «Dichosos los ojos» · Short del Evangelio (Lc 10,21-24) · vertical 1080×1920.
   Fondo de imagen (Jesús) + Ken Burns + subtítulos quemados + cierre de marca. */
cargarFuentes();

const K = { noche: "#160f2b", ciruela: "#2c1c4d", marfil: "#f8eedd", oro: "#f4c46a", tenue: "rgba(248,238,221,0.6)" };
const V = DATOS.V;
const SC = (DATOS.scenes as { a: number; b: number }[]).map((x) => ({ a: V + x.a, b: V + x.b }));
export const FIN_EV = DATOS.fin;
type Palabra = { t: string; a: number; b: number };
const TROZOS = (SUBS as Palabra[][]).map((tr) => tr.map((p) => ({ ...p, a: p.a + V, b: p.b + V })));
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SAL = Easing.bezier(0.16, 1, 0.3, 1);
const e = (s: number, a: number, d = 0.6) => interpolate(s, [a, a + d], [0, 1], { ...CL, easing: SAL });
const ventana = (s: number, a: number, b: number, f = 0.4) => Math.min(interpolate(s, [a, a + f], [0, 1], CL), interpolate(s, [b - f, b], [1, 0], CL));

const Frase: React.FC<{ s: number; a: number; texto: string; top: number; size?: number; color?: string; oro?: string[]; fuente?: string; peso?: number }> =
({ s, a, texto, top, size = 82, color = K.marfil, oro = [], fuente = TIT, peso = 700 }) => (
  <div style={{ position: "absolute", top, left: 58, right: 58, textAlign: "center", fontFamily: fuente, fontWeight: peso, fontSize: size, lineHeight: 1.08, color, textShadow: "0 6px 34px rgba(0,0,0,0.62)" }}>
    {texto.split(" ").map((w, i) => {
      const p = e(s, a + i * 0.07, 0.55);
      const limpio = w.replace(/[.,:;¿?¡!«»]/g, "");
      return <span key={i} style={{ display: "inline-block", marginRight: "0.24em", opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: `blur(${(1 - p) * 8}px)`, color: oro.includes(limpio) ? K.oro : undefined }}>{w}</span>;
    })}
  </div>
);
const Chip: React.FC<{ s: number; a: number; children: React.ReactNode; top: number; color?: string }> = ({ s, a, children, top, color = K.oro }) => {
  const p = e(s, a, 0.5);
  const pop = Easing.out(Easing.back(2.4))(Math.min(1, interpolate(s, [a, a + 0.4], [0, 1], CL)));
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ transform: `scale(${0.6 + 0.4 * pop})`, border: `3px solid ${color}`, color, background: "rgba(22,15,43,0.55)", borderRadius: 999, padding: "12px 30px", fontFamily: TXT, fontWeight: 900, fontSize: 36, letterSpacing: "0.04em" }}>{children}</div>
    </div>
  );
};

const MOTAS = Array.from({ length: 26 }, (_, i) => ({ x: random("mx" + i) * 1080, y: random("my" + i) * 1920, r: 2 + random("mr" + i) * 5, v: 6 + random("mv" + i) * 16, fase: random("mf" + i) * 6 }));
const Fondo: React.FC<{ s: number; dim: number }> = ({ s, dim }) => {
  const z = interpolate(s, [0, FIN_EV], [1.06, 1.16], CL);
  const pan = interpolate(s, [0, FIN_EV], [0, -46], CL);
  return (
    <AbsoluteFill style={{ background: K.noche }}>
      <Img src={staticFile("evsh/jesus.jpg")} style={{ position: "absolute", width: 1080, height: 1920, objectFit: "cover", transform: `scale(${z}) translateY(${pan}px)` }} />
      {/* scrims para legibilidad: arriba (frases) y abajo (subtítulos) */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(16,10,43,0.78) 0%, rgba(16,10,43,0.12) 34%, rgba(16,10,43,0) 52%, rgba(16,10,43,0.35) 72%, rgba(16,10,43,0.9) 100%)" }} />
      <AbsoluteFill style={{ background: `rgba(16,10,43,${0.62 * dim})` }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {MOTAS.map((m, i) => { const y = (((m.y - s * m.v) % 1920) + 1920) % 1920; return <circle key={i} cx={m.x + Math.sin(s * 0.5 + m.fase) * 12} cy={y} r={m.r} fill="#ffd9a0" opacity={0.12 + 0.16 * Math.sin(s * 1.3 + m.fase)} />; })}
      </svg>
    </AbsoluteFill>
  );
};

const Hook: React.FC<{ s: number }> = ({ s }) => { const a = SC[0].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, -1, SC[0].b) }}>
    <Chip s={s} a={a + 0.05} top={236}>EVANGELIO DE HOY · Lc 10</Chip>
    <Frase s={s} a={a + 0.4} top={352} texto="¿A quién le revela Dios sus secretos?" oro={["secretos?"]} size={76} />
  </AbsoluteFill>
); };
const S1: React.FC<{ s: number }> = ({ s }) => { const a = SC[1].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[1].a, SC[1].b) }}>
    <Frase s={s} a={a + 0.2} top={300} texto="No a los sabios, ni a los importantes" oro={["sabios,"]} size={74} />
  </AbsoluteFill>
); };
const S2: React.FC<{ s: number }> = ({ s }) => { const a = SC[2].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[2].a, SC[2].b) }}>
    <Frase s={s} a={a + 0.2} top={262} texto="sino a los pequeños" oro={["pequeños"]} size={90} />
    <Frase s={s} a={a + 1.8} top={430} texto="a los que tienen corazón de niño" size={50} color={K.tenue} />
  </AbsoluteFill>
); };
const S3: React.FC<{ s: number }> = ({ s }) => { const a = SC[3].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[3].a, SC[3].b) }}>
    <Chip s={s} a={a + 0.1} top={236} color={K.marfil}>JESÚS SE LLENÓ DE ALEGRÍA</Chip>
    <Frase s={s} a={a + 1.0} top={338} texto="«Dichosos los ojos que ven lo que vosotros veis»" oro={["«Dichosos", "ojos"]} size={72} />
  </AbsoluteFill>
); };
const S4: React.FC<{ s: number }> = ({ s }) => { const a = SC[4].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[4].a, SC[4].b) }}>
    <Frase s={s} a={a + 0.2} top={286} texto="Pídele ojos sencillos" oro={["sencillos"]} size={86} />
    <Frase s={s} a={a + 2.0} top={452} texto="para reconocerlo este Adviento" size={50} color={K.tenue} />
  </AbsoluteFill>
); };
const S5: React.FC<{ s: number }> = ({ s }) => { const a = SC[5].a; return (
  <AbsoluteFill style={{ opacity: ventana(s, SC[5].a, SC[5].b) }}>
    <Frase s={s} a={a + 0.2} top={286} texto="Dios no se esconde" oro={["esconde"]} size={86} />
    <Frase s={s} a={a + 1.8} top={452} texto="se revela a quien se hace pequeño" size={50} color={K.tenue} />
  </AbsoluteFill>
); };

const Cierre: React.FC<{ s: number }> = ({ s }) => {
  const a = SC[6].a;
  const p = e(s, a + 0.2, 0.5);
  const pop = (d: number) => Easing.out(Easing.back(2))(Math.min(1, interpolate(s, [a + d, a + d + 0.45], [0, 1], CL)));
  const late = 1 + 0.05 * Math.sin(Math.max(0, s - (a + 2.2)) * 6) * Math.exp(-Math.max(0, s - (a + 2.2)) * 0.6);
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <div style={{ position: "absolute", top: 360, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Img src={staticFile("adviento/logo.png")} style={{ width: 196, height: 196, filter: "drop-shadow(0 10px 40px rgba(244,196,106,0.45))", transform: `scale(${0.7 + 0.3 * pop(0)})` }} />
      </div>
      <div style={{ position: "absolute", top: 600, left: 40, right: 40, textAlign: "center", fontFamily: TIT, fontWeight: 700, fontSize: 82, color: K.marfil, lineHeight: 1.05 }}>Tu Oración <span style={{ color: K.oro }}>Diaria</span></div>
      <div style={{ position: "absolute", top: 744, left: 0, right: 0, textAlign: "center", fontFamily: TXT, fontWeight: 900, fontSize: 38, color: K.tenue }}>@tuoraciondiariatv</div>
      {/* botón neutro (sirve en YouTube y en IG; en IG colocas encima el sticker de enlace) */}
      <div style={{ position: "absolute", top: 892, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: pop(0.6) }}>
        <div style={{ transform: `scale(${(0.8 + 0.2 * pop(0.6)) * late})`, display: "flex", alignItems: "center", gap: 18, background: K.oro, color: K.noche, borderRadius: 999, padding: "22px 48px", fontFamily: TXT, fontWeight: 900, fontSize: 46 }}>
          <svg width={40} height={40} viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill={K.noche} /><path d="M15 12 L29 20 L15 28 Z" fill={K.oro} /></svg>
          Evangelio completo
        </div>
      </div>
      {/* zona inferior libre (barra de "Enviar mensaje" en IG / UI de Shorts) */}
    </AbsoluteFill>
  );
};

const Subtitulos: React.FC<{ s: number }> = ({ s }) => {
  if (s >= SC[6].a - 0.1) return null; // en el cierre no hay subtítulos
  const i = TROZOS.findIndex((tr, k) => { const fin = k + 1 < TROZOS.length ? Math.min(TROZOS[k + 1][0].a, tr[tr.length - 1].b + 0.6) : tr[tr.length - 1].b + 0.6; return s >= tr[0].a - 0.05 && s < fin; });
  if (i < 0) return null;
  return (
    <div style={{ position: "absolute", top: 1500, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(16,10,32,0.82)", border: "2px solid rgba(244,196,106,0.4)", borderRadius: 24, padding: "16px 30px", fontFamily: TXT, fontWeight: 900, fontSize: 48, lineHeight: 1.12, textAlign: "center", color: K.marfil, boxShadow: "0 12px 40px rgba(0,0,0,0.45)" }}>
        {TROZOS[i].filter((p) => p.t).map((p, k) => (<span key={k} style={{ color: s >= p.a && s < p.b + 0.08 ? K.oro : K.marfil }}>{k ? " " : ""}{p.t}</span>))}
      </div>
    </div>
  );
};

const Musica: React.FC = () => {
  const { fps } = useVideoConfig();
  const tramos = TROZOS.map((t) => [t[0].a, t[t.length - 1].b] as const);
  return (<Audio src={staticFile("evsh/musica.mp3")} volume={(fr) => { const s = fr / fps; const lejos = Math.min(...tramos.map(([a, b]) => (s < a ? a - s : s > b ? s - b : 0) / 0.35), 1); return (0.14 + 0.12 * lejos) * interpolate(s, [0, 0.5], [0, 1], CL) * interpolate(s, [FIN_EV - 1.8, FIN_EV], [1, 0], CL); }} />);
};

export const EvangelioShort: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = f / fps;
  const dim = e(s, SC[6].a - 0.3, 0.6); // oscurece el fondo bajo el cierre
  return (
    <AbsoluteFill style={{ background: K.noche }}>
      <Fondo s={s} dim={dim} />
      {s < SC[0].b + 0.1 && <Hook s={s} />}
      {s >= SC[1].a - 0.1 && s < SC[1].b + 0.1 && <S1 s={s} />}
      {s >= SC[2].a - 0.1 && s < SC[2].b + 0.1 && <S2 s={s} />}
      {s >= SC[3].a - 0.1 && s < SC[3].b + 0.1 && <S3 s={s} />}
      {s >= SC[4].a - 0.1 && s < SC[4].b + 0.1 && <S4 s={s} />}
      {s >= SC[5].a - 0.1 && s < SC[5].b + 0.1 && <S5 s={s} />}
      {s >= SC[6].a - 0.1 && <Cierre s={s} />}
      <Subtitulos s={s} />
      <Sequence from={Math.round(V * fps)} layout="none"><Audio src={staticFile("voz-evsh.mp3")} /></Sequence>
      <Musica />
    </AbsoluteFill>
  );
};

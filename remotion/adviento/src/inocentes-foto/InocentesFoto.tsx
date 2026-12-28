import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import SUBS from "../inocentes/subs.json";
import DATOS from "../inocentes/datos.json";
import { cargarFuentes, TIT, TXT } from "../corona/fonts";
import { Cine } from "../cine/Cine";

/* «Santos Inocentes» · modo FOTO: pinturas realistas con movimiento de cámara 3D
   (push-in + parallax + tilt), crossfades, voces, subtítulos y capa cine. Vertical 1080×1920. */
cargarFuentes();

const K = { marfil: "#f6f1e6", oro: "#f4c46a", blanco: "#eaf0ff", noche: "#0e0a1c", tenue: "rgba(246,241,230,0.72)" };
const V = DATOS.V;
const SC = (DATOS.scenes as { a: number; b: number }[]).map((x) => ({ a: V + x.a, b: V + x.b }));
export const FIN_FOTO = DATOS.fin;

type Palabra = { t: string; a: number; b: number };
const TROZOS = (SUBS as Palabra[][]).map((tr) => tr.map((p) => ({ ...p, a: p.a + V, b: p.b + V })));
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SAL = Easing.bezier(0.16, 1, 0.3, 1);
const e = (s: number, a: number, d = 0.6) => interpolate(s, [a, a + d], [0, 1], { ...CL, easing: SAL });
const ventana = (s: number, a: number, b: number, f = 0.45) => Math.min(interpolate(s, [a, a + f], [0, 1], CL), interpolate(s, [b - f, b], [1, 0], CL));

// movimiento de cámara por escena (dirección determinista) — efecto 3D/parallax
const CAM = [
  { sx: -1, sy: -1, rot: -1 }, { sx: 1, sy: -1, rot: 1 }, { sx: -1, sy: 1, rot: -1 }, { sx: 1, sy: 1, rot: 1.2 },
  { sx: -1, sy: -1, rot: -1.2 }, { sx: 1, sy: 1, rot: 1 }, { sx: 1, sy: -1, rot: -1 }, { sx: -1, sy: 1, rot: 1 }, { sx: 0, sy: -1, rot: 0.6 },
];

const Escena: React.FC<{ s: number; i: number }> = ({ s, i }) => {
  const a = SC[i].a, b = SC[i].b;
  const op = ventana(s, i === 0 ? -1 : a - 0.5, i === SC.length - 1 ? FIN_FOTO + 1 : b + 0.15, 0.55);
  if (op <= 0.001) return null;
  const dur = b - a;
  const t = interpolate(s, [a - 0.5, b + 0.3], [0, 1], CL); // progreso de cámara
  const cam = CAM[i] || CAM[0];
  const scale = 1.08 + 0.2 * t;                         // push-in
  const px = cam.sx * 42 * (t - 0.5);                   // paneo parallax
  const py = cam.sy * 30 * (t - 0.5);
  const ry = cam.rot * (t - 0.5) * 2.2;                 // tilt 3D sutil
  return (
    <AbsoluteFill style={{ opacity: op, perspective: 1400 }}>
      <Img src={staticFile(`inocentes-img/s${i}.jpg`)} style={{
        position: "absolute", width: "100%", height: "100%", objectFit: "cover",
        transform: `scale(${scale}) translate(${px}px, ${py}px) rotateY(${ry}deg) rotateX(${ry * 0.3}deg)`,
        transformOrigin: "50% 45%",
      }} />
    </AbsoluteFill>
  );
};

const Frase: React.FC<{ s: number; a: number; texto: string; top: number; size?: number; color?: string; oro?: string[]; blanco?: string[]; fuente?: string; peso?: number }> =
({ s, a, texto, top, size = 72, color = K.marfil, oro = [], blanco = [], fuente = TIT, peso = 700 }) => (
  <div style={{ position: "absolute", top, left: 58, right: 58, textAlign: "center", fontFamily: fuente, fontWeight: peso, fontSize: size, lineHeight: 1.1, color, textShadow: "0 4px 24px rgba(0,0,0,0.85), 0 2px 6px rgba(0,0,0,0.9)" }}>
    {texto.split(" ").map((w, i) => {
      const p = e(s, a + i * 0.06, 0.55);
      const limpio = w.replace(/[.,:;¿?¡!«»…]/g, "");
      const col = oro.includes(limpio) ? K.oro : blanco.includes(limpio) ? K.blanco : undefined;
      return <span key={i} style={{ display: "inline-block", marginRight: "0.24em", opacity: p, transform: `translateY(${(1 - p) * 34}px)`, filter: `blur(${(1 - p) * 6}px)`, color: col }}>{w}</span>;
    })}
  </div>
);
const Chip: React.FC<{ s: number; a: number; children: React.ReactNode; top: number }> = ({ s, a, children, top }) => {
  const p = e(s, a, 0.5);
  const pop = Easing.out(Easing.back(2.4))(Math.min(1, interpolate(s, [a, a + 0.4], [0, 1], CL)));
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ transform: `scale(${0.6 + 0.4 * pop})`, border: `3px solid ${K.oro}`, color: K.oro, background: "rgba(14,10,28,0.5)", borderRadius: 999, padding: "12px 32px", fontFamily: TXT, fontWeight: 900, fontSize: 38, letterSpacing: "0.05em" }}>{children}</div>
    </div>
  );
};

const TXTS: { chip?: string; l1: [string, number, string[], string[]]; l2: [string, number, string[], string[]] }[] = [
  { chip: "SANTOS INOCENTES", l1: ["Los primeros en morir por Cristo", 50, ["Cristo"], []], l2: ["sin siquiera saberlo", 58, [], ["saberlo"]] },
  { l1: ["Herodes tuvo miedo", 70, ["miedo"], []], l2: ["de un Rey recién nacido", 50, ["Rey"], []] },
  { l1: ["«Toma al Niño y huye»", 60, ["Niño"], []], l2: ["Un ángel salvó a Jesús", 50, ["ángel", "Jesús"], []] },
  { l1: ["Belén se llenó de llanto", 62, [], []], l2: ["Raquel llora por sus hijos", 50, [], []] },
  { l1: ["Su sangre no fue en balde", 60, ["balde"], []], l2: ["mártires antes de hablar", 52, [], ["mártires"]] },
  { l1: ["Las flores de los mártires", 58, [], ["flores"]], l2: ["capullos segados al amanecer", 48, [], []] },
  { l1: ["Hoy visten de blanco", 64, [], ["blanco"]], l2: ["y siguen al Cordero", 56, [], ["Cordero"]] },
  { l1: ["Murieron para que Él viviera", 54, ["Él"], []], l2: ["y Él morirá para que vivamos", 50, ["vivamos"], []] },
  { l1: ["Santos Inocentes,", 64, [], ["Inocentes,"]], l2: ["rezad por nuestros niños", 58, ["niños"], []] },
];

const Textos: React.FC<{ s: number }> = ({ s }) => {
  const i = SC.findIndex((sc, k) => s >= sc.a - 0.1 && s < (k === SC.length - 1 ? FIN_FOTO + 1 : sc.b + 0.1));
  if (i < 0) return null;
  const a = SC[i].a; const t = TXTS[i];
  const marca = i === SC.length - 1 ? e(s, FIN_FOTO - 2.4, 0.5) : 0;
  return (
    <AbsoluteFill style={{ opacity: ventana(s, i === 0 ? -1 : SC[i].a, i === SC.length - 1 ? FIN_FOTO + 1 : SC[i].b, 0.35) }}>
      <AbsoluteFill style={{ opacity: 1 - marca }}>
        {t.chip && <Chip s={s} a={a + 0.1} top={210}>{t.chip}</Chip>}
        <Frase s={s} a={a + 0.5} top={t.chip ? 330 : 250} texto={t.l1[0]} size={t.l1[1]} oro={t.l1[2]} blanco={t.l1[3]} />
        <Frase s={s} a={a + 2.2} top={t.chip ? 520 : 440} texto={t.l2[0]} size={t.l2[1]} oro={t.l2[2]} blanco={t.l2[3]} color={K.tenue} />
      </AbsoluteFill>
      {i === SC.length - 1 && (
        <AbsoluteFill style={{ opacity: marca }}>
          <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <Img src={staticFile("adviento/logo.png")} style={{ width: 200, height: 200, filter: "drop-shadow(0 10px 40px rgba(244,196,106,0.5))" }} />
          </div>
          <div style={{ position: "absolute", top: 800, left: 40, right: 40, textAlign: "center", fontFamily: TIT, fontWeight: 700, fontSize: 82, color: K.marfil, textShadow: "0 4px 20px rgba(0,0,0,0.8)" }}>Tu Oración <span style={{ color: K.oro }}>Diaria</span></div>
          <div style={{ position: "absolute", top: 1000, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, background: K.oro, color: K.noche, borderRadius: 999, padding: "15px 32px", fontFamily: TXT, fontWeight: 900, fontSize: 40 }}>
              <svg width={42} height={30} viewBox="0 0 44 32"><rect width={44} height={32} rx={9} fill={K.noche} /><path d="M18 9l12 7-12 7z" fill={K.oro} /></svg>
              @tuoraciondiariatv
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const Subtitulos: React.FC<{ s: number }> = ({ s }) => {
  const i = TROZOS.findIndex((tr, k) => { const fin = k + 1 < TROZOS.length ? Math.min(TROZOS[k + 1][0].a, tr[tr.length - 1].b + 0.6) : tr[tr.length - 1].b + 0.6; return s >= tr[0].a - 0.05 && s < fin; });
  if (i < 0) return null;
  return (
    <div style={{ position: "absolute", top: 1560, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(10,7,20,0.74)", border: "2px solid rgba(244,196,106,0.4)", borderRadius: 24, padding: "16px 30px", fontFamily: TXT, fontWeight: 900, fontSize: 50, lineHeight: 1.12, textAlign: "center", color: K.marfil, boxShadow: "0 12px 40px rgba(0,0,0,0.5)" }}>
        {TROZOS[i].filter((p) => p.t).map((p, k) => (<span key={k} style={{ color: s >= p.a && s < p.b + 0.08 ? K.oro : K.marfil }}>{k ? " " : ""}{p.t}</span>))}
      </div>
    </div>
  );
};

const Musica: React.FC = () => {
  const { fps } = useVideoConfig();
  const tramos = TROZOS.map((t) => [t[0].a, t[t.length - 1].b] as const);
  return (<Audio src={staticFile("inocentes/musica.mp3")} volume={(fr) => { const s = fr / fps; const lejos = Math.min(...tramos.map(([a, b]) => (s < a ? a - s : s > b ? s - b : 0) / 0.35), 1); return (0.14 + 0.1 * lejos) * interpolate(s, [0, 0.5], [0, 1], CL) * interpolate(s, [FIN_FOTO - 1.8, FIN_FOTO], [1, 0], CL); }} />);
};

export const InocentesFoto: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = f / fps;
  return (
    <AbsoluteFill style={{ background: K.noche }}>
      {SC.map((_, i) => <Escena key={i} s={s} i={i} />)}
      {/* scrims para legibilidad */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,7,20,0.62) 0%, rgba(10,7,20,0) 34%, rgba(10,7,20,0) 62%, rgba(10,7,20,0.72) 100%)" }} />
      {/* capa cine: grano, viñeteado, grading y niebla (sin duplicar rayos) */}
      <Cine intensidad={0.55} grain={0.05} vignette={0.42} rays={false} grade="neutro" />
      <Textos s={s} />
      <Subtitulos s={s} />
      <Sequence from={Math.round(V * fps)} layout="none"><Audio src={staticFile("voz-inocentes.mp3")} /></Sequence>
      <Musica />
    </AbsoluteFill>
  );
};

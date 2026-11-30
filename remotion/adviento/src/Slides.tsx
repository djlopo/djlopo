import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { cargarFuentes, TIT, TXT } from "../corona/fonts";

cargarFuentes();

export const K = {
  noche: "#160f2b", ciruela: "#2c1c4d", marfil: "#f8eedd", oro: "#f4c46a",
  rosa: "#f2a5c6", morado: "#a77be0", verde: "#6fc28a", tenue: "rgba(248,238,221,0.62)",
};

const Motas: React.FC = () => (
  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }} viewBox="0 0 1080 1350" preserveAspectRatio="none">
    {Array.from({ length: 26 }, (_, i) => (
      <circle key={i} cx={random("x" + i) * 1080} cy={random("y" + i) * 1350}
        r={1.5 + random("r" + i) * 5} fill="#ffd9a0" opacity={0.1 + random("o" + i) * 0.22} />
    ))}
  </svg>
);

export const Fondo: React.FC<{ plain?: boolean; children?: React.ReactNode }> = ({ plain, children }) => (
  <AbsoluteFill style={{
    background: plain ? "transparent" : `radial-gradient(125% 85% at 50% 40%, ${K.ciruela} 0%, ${K.noche} 72%)`,
    fontFamily: TXT, color: K.marfil,
  }}>
    {!plain && <Motas />}
    {children}
  </AbsoluteFill>
);

// ---------- Iconos (oro, trazo) ----------
const G = K.oro;
const Sunrise: React.FC = () => (
  <svg width={190} height={190} viewBox="-100 -100 200 200" fill="none" stroke={G} strokeWidth={9} strokeLinecap="round">
    <line x1={-92} y1={55} x2={92} y2={55} /><path d="M-55 55 a55 55 0 0 1 110 0" fill={G} stroke="none" />
    {[-90, -55, 0, 55, 90].map((a, i) => { const r = (a * Math.PI) / 180; return <line key={i} x1={75 * Math.cos(r)} y1={-75 * Math.sin(r) + 55 - 110} x2={95 * Math.cos(r)} y2={-95 * Math.sin(r) + 55 - 110} transform="translate(0 110)" />; })}
  </svg>
);
const Book: React.FC = () => (
  <svg width={190} height={190} viewBox="-100 -100 200 200" fill="none" stroke={G} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
    <path d="M0 -58 C-28 -72 -70 -70 -86 -62 L-86 60 C-70 52 -28 54 0 66 C28 54 70 52 86 60 L86 -62 C70 -70 28 -72 0 -58 Z" />
    <line x1={0} y1={-58} x2={0} y2={66} />
    {[-30, -6, 18].map((y) => (<React.Fragment key={y}><line x1={-70} y1={y} x2={-18} y2={y + 4} strokeWidth={5} /><line x1={18} y1={y + 4} x2={70} y2={y} strokeWidth={5} /></React.Fragment>))}
  </svg>
);
const Rosary: React.FC = () => (
  <svg width={190} height={190} viewBox="-100 -100 200 200" fill={G} stroke="none">
    {Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * Math.PI * 2; const x = 66 * Math.cos(a), y = 66 * Math.sin(a) - 16; return <circle key={k} cx={x} cy={y} r={k % 4 ? 7 : 11} />; })}
    <rect x={-6} y={54} width={12} height={46} rx={4} /><rect x={-24} y={70} width={48} height={12} rx={4} />
  </svg>
);
const Candle: React.FC = () => (
  <svg width={190} height={190} viewBox="-100 -100 200 200" fill={G} stroke="none">
    <rect x={-26} y={-26} width={52} height={110} rx={10} />
    <rect x={-3} y={-44} width={6} height={20} rx={3} />
    <path d="M0 -92 C24 -58 24 -44 0 -34 C-24 -44 -24 -58 0 -92 Z" />
  </svg>
);
const Halo: React.FC = () => (
  <svg width={190} height={190} viewBox="-100 -100 200 200" fill="none" stroke={G} strokeWidth={9} strokeLinecap="round">
    <ellipse cx={0} cy={-58} rx={62} ry={22} /><circle cx={0} cy={2} r={34} /><path d="M-66 92 a66 72 0 0 1 132 0" />
  </svg>
);
const Bell: React.FC<{ s?: number }> = ({ s = 38 }) => (
  <svg width={s} height={s} viewBox="-50 -50 100 100" fill={K.noche} stroke="none" style={{ marginRight: 6 }}>
    <path d="M0 -42 C26 -42 34 -20 34 4 C34 22 44 30 44 30 L-44 30 C-44 30 -34 22 -34 4 C-34 -20 -26 -42 0 -42 Z" />
    <circle cx={0} cy={42} r={9} />
  </svg>
);
const ICONS: Record<string, React.FC> = { sunrise: Sunrise, book: Book, rosary: Rosary, candle: Candle, halo: Halo };

// ---------- Logo ----------
export const Logo: React.FC<{ plain?: boolean }> = ({ plain }) => (
  <Fondo plain={plain}>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center" }}>
        <Img src={staticFile("adviento/logo.png")} style={{ width: 300, height: 300, filter: "drop-shadow(0 12px 46px rgba(244,196,106,0.4))" }} />
        <div style={{ fontFamily: TIT, fontWeight: 700, fontSize: 118, color: K.marfil, lineHeight: 1.0, marginTop: 10 }}>Tu Oración</div>
        <div style={{ fontFamily: TIT, fontWeight: 700, fontSize: 118, color: K.oro, lineHeight: 1.05 }}>Diaria</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, marginTop: 26 }}>
          <span style={{ width: 70, height: 2, background: K.tenue }} />
          <span style={{ fontFamily: TXT, fontWeight: 800, fontSize: 30, letterSpacing: "0.18em", color: K.tenue }}>CADA DÍA</span>
          <span style={{ width: 70, height: 2, background: K.tenue }} />
        </div>
      </div>
    </AbsoluteFill>
  </Fondo>
);

export const LogoHoriz: React.FC = () => (
  <Fondo plain>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 40 }}>
      <Img src={staticFile("adviento/logo.png")} style={{ width: 260, height: 260 }} />
      <div>
        <div style={{ fontFamily: TIT, fontWeight: 700, fontSize: 104, color: K.marfil, lineHeight: 1.0 }}>Tu Oración</div>
        <div style={{ fontFamily: TIT, fontWeight: 700, fontSize: 104, color: K.oro, lineHeight: 1.05 }}>Diaria</div>
        <div style={{ fontFamily: TXT, fontWeight: 800, fontSize: 28, letterSpacing: "0.16em", color: K.tenue, marginTop: 14 }}>EVANGELIO · ROSARIO · ORACIÓN</div>
      </div>
    </AbsoluteFill>
  </Fondo>
);

// ---------- Slides de carrusel ----------
type Slide = {
  kicker?: string; icon?: string; step?: number; title: string; titleOro?: string;
  body?: string; foot?: boolean; big?: boolean; date?: string;
};

const Pill: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 10, border: `3px solid ${K.oro}`, color: K.oro, borderRadius: 999, padding: "10px 26px", fontFamily: TXT, fontWeight: 900, fontSize: 32, letterSpacing: "0.05em", background: "rgba(22,15,43,0.4)" }}>{children}</div>
);

const SlideView: React.FC<{ s: Slide }> = ({ s }) => {
  const Icon = s.icon ? ICONS[s.icon] : null;
  return (
    <Fondo>
      <AbsoluteFill style={{ padding: 96, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        {s.kicker && <div style={{ marginBottom: 34 }}><Pill>{s.kicker}</Pill></div>}
        {s.step != null && (
          <div style={{ width: 128, height: 128, borderRadius: 999, border: `4px solid ${K.oro}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TIT, fontWeight: 700, fontSize: 78, color: K.oro, marginBottom: 30 }}>{s.step}</div>
        )}
        {Icon && <div style={{ marginBottom: 30 }}><Icon /></div>}
        <div style={{ fontFamily: TIT, fontWeight: 700, fontSize: s.big ? 104 : 86, color: K.marfil, lineHeight: 1.08 }}>
          {s.title} {s.titleOro && <span style={{ color: K.oro }}>{s.titleOro}</span>}
        </div>
        {s.date && <div style={{ fontFamily: TXT, fontWeight: 900, fontSize: 46, color: K.oro, marginTop: 24 }}>{s.date}</div>}
        {s.body && <div style={{ fontFamily: TXT, fontWeight: 700, fontSize: 44, color: K.tenue, lineHeight: 1.35, marginTop: 28, maxWidth: 820 }}>{s.body}</div>}
        {s.foot && (
          <div style={{ position: "absolute", bottom: 90, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            <Img src={staticFile("adviento/logo.png")} style={{ width: 92, height: 92 }} />
            <div style={{ display: "flex", alignItems: "center", background: K.oro, color: K.noche, borderRadius: 999, padding: "14px 32px", fontFamily: TXT, fontWeight: 900, fontSize: 40 }}>
              <Bell /> @tuoraciondiariatv
            </div>
            <div style={{ fontFamily: TXT, fontWeight: 800, fontSize: 30, color: K.tenue }}>vídeos completos en YouTube</div>
          </div>
        )}
      </AbsoluteFill>
    </Fondo>
  );
};

export const POST_A: Slide[] = [
  { kicker: "BIENVENIDA", title: "Reza con nosotros,", titleOro: "cada día", body: "Tu día con Dios, en tres momentos →", big: true },
  { icon: "sunrise", title: "Laudes", body: "La oración de la mañana de la Iglesia, en vídeo." },
  { icon: "book", title: "Evangelio", titleOro: "del día", body: "Las lecturas de la Misa y una breve reflexión." },
  { icon: "rosary", title: "Santo Rosario", body: "Cada noche, con la Palabra en cada misterio." },
  { icon: "halo", title: "Santos y", titleOro: "Adviento", body: "Vidas de santos y especiales del tiempo litúrgico." },
  { title: "Empezamos", titleOro: "este domingo", date: "I Domingo de Adviento · 29 nov", foot: true, big: true },
];

export const POST_B: Slide[] = [
  { kicker: "GUÁRDALO", title: "Cómo rezar", titleOro: "cada día", body: "Tu rutina con nosotros, en 3 pasos →", big: true },
  { step: 1, icon: "sunrise", title: "Mañana", body: "Laudes — la oración con la que amanece la Iglesia." },
  { step: 2, icon: "book", title: "Mediodía", body: "Evangelio del día y una breve reflexión." },
  { step: 3, icon: "rosary", title: "Noche", body: "Santo Rosario para cerrar el día." },
  { icon: "candle", title: "Y este domingo,", titleOro: "el Adviento", body: "Un rito de encendido cada domingo hasta Navidad." },
  { title: "Reza con", titleOro: "nosotros", body: "1 · Laudes   2 · Evangelio   3 · Rosario", foot: true, big: true },
];

export const PostA: React.FC = () => <SlideView s={POST_A[useCurrentFrame()]} />;
export const PostB: React.FC = () => <SlideView s={POST_B[useCurrentFrame()]} />;

// ---------- Lectio Divina (post de feed, reutilizable por props) ----------
export type LectioProps = { fecha: string; cita: string; verso: string; oro: string[]; preguntas: string[]; foto?: string };
export const Lectio: React.FC<LectioProps> = ({ fecha, cita, verso, oro, preguntas, foto }) => (
  <Fondo>
    {/* foto opcional de fondo con velo oscuro para legibilidad */}
    {foto ? (
      <AbsoluteFill>
        <Img src={staticFile(foto)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(22,15,43,0.72) 0%, rgba(22,15,43,0.86) 55%, rgba(22,15,43,0.95) 100%)" }} />
      </AbsoluteFill>
    ) : null}
    <AbsoluteFill style={{ padding: "90px 80px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
      <Pill>LECTIO DIVINA</Pill>
      <div style={{ fontFamily: TXT, fontWeight: 800, fontSize: 34, color: K.tenue, marginTop: 20, letterSpacing: "0.03em" }}>{fecha}</div>
      <div style={{ fontFamily: TXT, fontWeight: 900, fontSize: 36, color: K.oro, marginTop: 8 }}>{cita}</div>
      <div style={{ fontFamily: TIT, fontWeight: 600, fontSize: 68, color: K.marfil, lineHeight: 1.18, marginTop: 34, maxWidth: 880 }}>
        «{verso.split(" ").map((w, i) => {
          const limpio = w.replace(/[.,:;¿?¡!«»]/g, "");
          return <span key={i} style={{ color: oro.includes(limpio) ? K.oro : undefined }}>{i ? " " : ""}{w}</span>;
        })}»
      </div>
      <div style={{ width: 120, height: 2, background: "rgba(248,238,221,0.3)", margin: "42px 0 32px" }} />
      <div style={{ fontFamily: TXT, fontWeight: 900, fontSize: 32, color: K.tenue, letterSpacing: "0.08em", marginBottom: 24 }}>TRES PREGUNTAS PARA ORAR</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, alignSelf: "stretch" }}>
        {preguntas.map((q, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, textAlign: "left", background: "rgba(16,10,32,0.55)", border: "1px solid rgba(248,238,221,0.16)", borderRadius: 24, padding: "22px 28px" }}>
            <div style={{ flexShrink: 0, width: 64, height: 64, borderRadius: 999, border: `3px solid ${K.oro}`, color: K.oro, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TIT, fontWeight: 700, fontSize: 38 }}>{i + 1}</div>
            <div style={{ fontFamily: TXT, fontWeight: 700, fontSize: 39, color: K.marfil, lineHeight: 1.22 }}>{q}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: "auto", paddingTop: 34, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <Img src={staticFile("adviento/logo.png")} style={{ width: 70, height: 70 }} />
        <div style={{ fontFamily: TXT, fontWeight: 900, fontSize: 32, color: K.marfil }}>@tuoraciondiariatv</div>
      </div>
    </AbsoluteFill>
  </Fondo>
);

// ---------- Tarjeta de versículo (post de feed) ----------
export const Verso: React.FC = () => (
  <Fondo>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 90, textAlign: "center" }}>
      <div style={{ position: "absolute", top: 150 }}><Pill>I DOMINGO DE ADVIENTO</Pill></div>
      <div style={{ fontFamily: TIT, fontWeight: 700, fontSize: 210, color: K.oro, lineHeight: 1, textShadow: "0 8px 40px rgba(0,0,0,0.5)" }}>«Velad»</div>
      <div style={{ fontFamily: TIT, fontWeight: 600, fontSize: 60, color: K.marfil, lineHeight: 1.25, marginTop: 36, maxWidth: 860 }}>
        porque no sabéis qué día vendrá vuestro Señor
      </div>
      <div style={{ fontFamily: TXT, fontWeight: 800, fontSize: 40, color: K.tenue, letterSpacing: "0.06em", marginTop: 40 }}>MATEO 24, 42</div>
      <div style={{ position: "absolute", bottom: 110, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <Img src={staticFile("adviento/logo.png")} style={{ width: 78, height: 78 }} />
        <div style={{ fontFamily: TXT, fontWeight: 900, fontSize: 34, color: K.marfil }}>@tuoraciondiariatv</div>
      </div>
    </AbsoluteFill>
  </Fondo>
);

// ---------- Carrusel «Santo de verdad» ----------
const AspaMini: React.FC<{ size?: number }> = ({ size = 120 }) => (
  <svg width={size} height={size} viewBox="-60 -60 120 120">
    <line x1={-42} y1={-42} x2={42} y2={42} stroke={K.oro} strokeWidth={13} strokeLinecap="round" />
    <line x1={42} y1={-42} x2={-42} y2={42} stroke={K.oro} strokeWidth={13} strokeLinecap="round" />
  </svg>
);
type SantoSlide = { kicker?: string; title: string; oro?: string[]; body?: string; aspa?: boolean; big?: boolean; foot?: string };
const SantoView: React.FC<{ s: SantoSlide }> = ({ s }) => (
  <Fondo>
    <AbsoluteFill style={{ padding: "96px 86px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      {s.kicker && <div style={{ marginBottom: 30 }}><Pill>{s.kicker}</Pill></div>}
      {s.aspa && <div style={{ marginBottom: 30 }}><AspaMini /></div>}
      {(s as any).estrellas && <div style={{ marginBottom: 30 }}><EstrellasMini /></div>}
      <div style={{ fontFamily: TIT, fontWeight: 700, fontSize: s.big ? 98 : 78, color: K.marfil, lineHeight: 1.08 }}>
        {s.title.split(" ").map((w, i) => { const l = w.replace(/[.,:;¿?¡!«»]/g, ""); return <span key={i} style={{ color: (s.oro || []).includes(l) ? K.oro : undefined }}>{i ? " " : ""}{w}</span>; })}
      </div>
      {s.body && <div style={{ fontFamily: TXT, fontWeight: 700, fontSize: 46, color: K.tenue, lineHeight: 1.32, marginTop: 30, maxWidth: 850 }}>{s.body}</div>}
      {s.foot && (
        <div style={{ position: "absolute", bottom: 90, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <div style={{ background: K.oro, color: K.noche, borderRadius: 999, padding: "16px 36px", fontFamily: TXT, fontWeight: 900, fontSize: 40 }}>{s.foot}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 6 }}>
            <Img src={staticFile("adviento/logo.png")} style={{ width: 60, height: 60 }} />
            <div style={{ fontFamily: TXT, fontWeight: 900, fontSize: 34, color: K.marfil }}>@tuoraciondiariatv</div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  </Fondo>
);
export const SANTO_ANDRES: SantoSlide[] = [
  { kicker: "SANTO DE VERDAD", title: "San Andrés también tuvo miedo", oro: ["miedo"], body: "Y aun así, lo dejó todo al instante.", aspa: true, big: true },
  { title: "Un pescador normal", oro: ["normal"], body: "De Betsaida. Sin estudios, sin títulos, sin nada especial." },
  { title: "Pero buscaba a Dios", oro: ["Dios"], body: "Dejó su red en cuanto Jesús dijo: «Venid y seguidme»." },
  { title: "Corrió a por su hermano", oro: ["hermano"], body: "«Hemos encontrado al Mesías», le dijo a Pedro, y lo llevó hasta Jesús." },
  { title: "Sin grandes discursos", oro: ["discursos"], body: "Su fuerza fue acercar a la gente a Cristo, de uno en uno." },
  { title: "Murió en una cruz en aspa", oro: ["aspa"], body: "La pidió por humildad: no se creía digno de morir como su Señor.", aspa: true },
  { title: "Sé tú «el primero» hoy", oro: ["«el", "primero»"], body: "Acerca a alguien a Dios esta semana.", big: true, foot: "Comenta ANDRÉS y te enviamos su oración" },
];
export const SantoAndres: React.FC = () => <SantoView s={SANTO_ANDRES[useCurrentFrame()]} />;

// ---------- Icono mariano (corona de 12 estrellas) ----------
const EstrellasMini: React.FC = () => (
  <svg width={150} height={150} viewBox="-75 -75 150 150">
    <circle r={30} fill="none" stroke={K.oro} strokeWidth={3} opacity={0.5} />
    {Array.from({ length: 12 }, (_, k) => {
      const a = (k / 12) * Math.PI * 2 - Math.PI / 2;
      const x = 56 * Math.cos(a), y = 56 * Math.sin(a);
      const pts = Array.from({ length: 10 }, (_, j) => { const r = j % 2 ? 2.4 : 6; const aa = (j * Math.PI) / 5 - Math.PI / 2; return `${x + r * Math.cos(aa)},${y + r * Math.sin(aa)}`; }).join(" ");
      return <polygon key={k} points={pts} fill={K.oro} />;
    })}
  </svg>
);
export const INMACULADA: SantoSlide[] = [
  { kicker: "8 DE DICIEMBRE", title: "No es la concepción de Jesús", oro: ["Jesús"], body: "¿Sabes qué celebramos de verdad el día de la Inmaculada?", estrellas: true, big: true } as any,
  { title: "La Inmaculada Concepción", oro: ["Inmaculada"], body: "Celebramos que MARÍA fue concebida sin pecado original." } as any,
  { title: "Llena de gracia", oro: ["gracia"], body: "Desde el primer instante de su vida. «Dios te salve, llena eres de gracia»." } as any,
  { title: "¿Por qué Ella?", oro: ["Ella?"], body: "Dios la preparó así, pura desde el principio, para ser la Madre de su Hijo." } as any,
  { title: "Es un dogma de fe", oro: ["dogma"], body: "Lo definió el Papa Pío IX en 1854. Y es la patrona de España." } as any,
  { title: "Vestida de sol", oro: ["sol"], body: "Por eso se la pinta con la luna a sus pies y una corona de doce estrellas.", estrellas: true } as any,
  { title: "«Yo soy la Inmaculada Concepción»", oro: ["Inmaculada"], body: "Ella misma lo dijo en Lourdes.", big: true, foot: "Comenta MARÍA y te enviamos una oración" } as any,
];
export const SantoInmaculada: React.FC = () => <SantoView s={INMACULADA[useCurrentFrame()]} />;

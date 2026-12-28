import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

/* Capa cinematográfica reutilizable: aplica por encima de cualquier composición
   las técnicas visuales clásicas (bloom, color grading, god rays, vignette, grano,
   light-leak). Pensada para ir de ÚLTIMO, con pointerEvents ninguno. Parámetros
   suaves por defecto (contenido devocional). */

export type CineProps = {
  intensidad?: number;     // 0..1 global
  grain?: number;          // opacidad del grano
  vignette?: number;       // fuerza del viñeteado
  rays?: boolean;          // rayos de luz desde arriba
  rayX?: number;           // origen X de los rayos (0..1)
  grade?: "calido" | "frio" | "neutro";
};

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Cine: React.FC<CineProps> = ({ intensidad = 1, grain = 0.07, vignette = 0.55, rays = true, rayX = 0.5, grade = "calido" }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const s = f / fps;
  const I = intensidad;

  // grade: sombras frías + altas cálidas (look cine)
  const gradeBg =
    grade === "frio"
      ? "linear-gradient(180deg, rgba(30,40,80,0.30) 0%, rgba(120,160,230,0.10) 100%)"
      : grade === "neutro"
      ? "linear-gradient(180deg, rgba(20,20,30,0.18) 0%, rgba(240,240,255,0.06) 100%)"
      : "linear-gradient(180deg, rgba(40,22,70,0.28) 0%, rgba(255,186,96,0.12) 100%)";

  // god rays: haces suaves que oscilan muy despacio
  const rx = rayX * width;
  const rayNodes = rays
    ? Array.from({ length: 7 }, (_, i) => {
        const ang = -30 + i * 10 + Math.sin(s * 0.15 + i) * 2.2;
        const w = 60 + (i % 3) * 34;
        const op = (0.05 + 0.05 * Math.sin(s * 0.3 + i * 1.3)) * I;
        return (
          <div
            key={i}
            style={{
              position: "absolute", top: -200, left: rx, width: w, height: height * 1.5,
              background: "linear-gradient(180deg, rgba(255,240,205,0.9) 0%, rgba(255,240,205,0) 72%)",
              transformOrigin: "top center", transform: `rotate(${ang}deg)`,
              filter: "blur(22px)", opacity: op, mixBlendMode: "screen",
            }}
          />
        );
      })
    : null;

  const grainSeed = Math.floor(s * 8) % 24; // ~8 Hz, evita parpadeo excesivo

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* God rays */}
      {rays && <AbsoluteFill style={{ overflow: "hidden" }}>{rayNodes}</AbsoluteFill>}

      {/* Niebla volumétrica: bancos de bruma que derivan muy despacio */}
      {Array.from({ length: 3 }, (_, i) => {
        const y = 0.52 + i * 0.16;
        const drift = Math.sin(s * 0.08 + i * 2) * 40;
        return (
          <div key={i} style={{
            position: "absolute", left: -120 + drift, right: -120 - drift, top: `${y * 100}%`, height: 260,
            background: `radial-gradient(60% 100% at 50% 50%, rgba(220,210,235,${(0.05 + 0.03 * i) * I}) 0%, rgba(220,210,235,0) 72%)`,
            filter: "blur(26px)", mixBlendMode: "screen",
          }} />
        );
      })}

      {/* Bloom suave en el centro-alto (donde vive la figura/el texto) */}
      <AbsoluteFill style={{ background: `radial-gradient(58% 40% at 50% 44%, rgba(255,232,186,${0.11 * I}) 0%, rgba(255,232,186,0) 70%)`, mixBlendMode: "screen" }} />

      {/* Color grading */}
      <AbsoluteFill style={{ background: gradeBg, mixBlendMode: "soft-light", opacity: I }} />
      {/* Realce de contraste sutil */}
      <AbsoluteFill style={{ background: "radial-gradient(120% 100% at 50% 45%, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0.12) 100%)", mixBlendMode: "overlay", opacity: 0.7 * I }} />

      {/* Light leak cálido arriba (muy tenue) */}
      <AbsoluteFill style={{ background: `radial-gradient(40% 22% at 72% 8%, rgba(255,170,120,${0.08 * I}) 0%, rgba(255,170,120,0) 100%)`, mixBlendMode: "screen" }} />

      {/* Vignette */}
      <AbsoluteFill style={{ background: `radial-gradient(118% 86% at 50% 46%, rgba(0,0,0,0) 52%, rgba(0,0,0,${vignette}) 100%)` }} />
      {/* esquinas inferiores algo más cerradas (cine) */}
      <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 118%, rgba(0,0,0,${0.5 * vignette}) 0%, rgba(0,0,0,0) 60%)` }} />

      {/* Film grain animado */}
      <svg width={width} height={height} style={{ position: "absolute", top: 0, left: 0, opacity: grain * I, mixBlendMode: "overlay" }}>
        <filter id="cineGrain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={grainSeed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={width} height={height} filter="url(#cineGrain)" />
      </svg>
    </AbsoluteFill>
  );
};

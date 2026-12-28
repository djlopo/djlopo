import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig, staticFile} from 'remotion';
import {cargarFuentes, TXT, TIT} from '../corona/fonts';

const NEON = '#19E3FF';
const WHITE = '#F2F6FF';
const DARK = '#08080d';
const FG = (p: string) => staticFile('djlopo/' + p);

type Linea = {t: string; a?: boolean};
type Esc = {img: string; grey?: boolean; kicker?: string; lineas: Linea[]};

const SCENE = 72;   // frames por escena
const BRAND = 76;   // tarjeta final

// ---- marca de agua (logo blanco) presente siempre ----
const Marca: React.FC = () => (
  <Img src={FG('logo-blanco.png')} style={{position: 'absolute', top: 44, right: 10, width: 300, opacity: 0.9,
    filter: 'drop-shadow(0 2px 10px rgba(0,0,0,0.6))'}} />
);

// ---- una escena: foto Ken Burns + overlay + texto cinético ----
const Escena: React.FC<{e: Esc}> = ({e}) => {
  const f = useCurrentFrame();
  const sc = interpolate(f, [0, SCENE], [1.12, 1.24], {extrapolateRight: 'clamp'});
  const tx = interpolate(f, [0, SCENE], [0, -26]);
  const filt = e.grey
    ? 'grayscale(0.4) brightness(0.5) contrast(1.16)'
    : 'brightness(0.7) contrast(1.07) saturate(1.06)';
  const outro = interpolate(f, [SCENE - 10, SCENE], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: DARK}}>
      <AbsoluteFill style={{transform: `scale(${sc}) translateX(${tx}px)`}}>
        <Img src={FG(e.img)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: filt}} />
      </AbsoluteFill>
      {/* gradientes para legibilidad */}
      <AbsoluteFill style={{background:
        'linear-gradient(180deg, rgba(8,8,13,0.55) 0%, rgba(8,8,13,0.05) 26%, rgba(8,8,13,0.12) 54%, rgba(8,8,13,0.86) 100%)'}} />
      {/* bloque de texto */}
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'flex-start', padding: '0 86px 320px'}}>
        <div style={{opacity: outro}}>
          {e.kicker && <Kicker f={f} txt={e.kicker} />}
          {e.lineas.map((l, i) => <Linea key={i} f={f} i={i} l={l} />)}
        </div>
      </AbsoluteFill>
      <Marca />
    </AbsoluteFill>
  );
};

const Kicker: React.FC<{f: number; txt: string}> = ({f, txt}) => {
  const o = interpolate(f, [2, 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const w = interpolate(f, [2, 20], [0, 54], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18, opacity: o}}>
      <div style={{height: 3, width: w, background: NEON, boxShadow: `0 0 12px ${NEON}`}} />
      <span style={{fontFamily: TXT, fontWeight: 800, letterSpacing: '0.24em', fontSize: 30, color: NEON,
        textTransform: 'uppercase', textShadow: '0 2px 10px rgba(0,0,0,0.6)'}}>{txt}</span>
    </div>
  );
};

const Linea: React.FC<{f: number; i: number; l: Linea}> = ({f, i, l}) => {
  const {fps} = useVideoConfig();
  const start = 8 + i * 7;
  const s = spring({frame: f - start, fps, config: {damping: 200, mass: 0.7}});
  const y = interpolate(s, [0, 1], [46, 0]);
  const o = interpolate(s, [0, 1], [0, 1]);
  return (
    <div style={{transform: `translateY(${y}px)`, opacity: o, lineHeight: 0.98}}>
      <span style={{fontFamily: TXT, fontWeight: 900, fontSize: 118, letterSpacing: '-0.01em',
        color: l.a ? NEON : WHITE, textTransform: 'uppercase', display: 'block',
        textShadow: l.a ? `0 0 26px rgba(25,227,255,0.55), 0 3px 16px rgba(0,0,0,0.7)` : '0 3px 16px rgba(0,0,0,0.75)'}}>{l.t}</span>
    </div>
  );
};

// ---- tarjeta de cierre: logo grande + subtítulo ----
const Cierre: React.FC<{sub: string}> = ({sub}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - 4, fps, config: {damping: 180, mass: 0.9}});
  const sc = interpolate(s, [0, 1], [0.8, 1]);
  const o = interpolate(f, [2, 16], [0, 1], {extrapolateRight: 'clamp'});
  const lw = interpolate(f, [16, 34], [0, 460], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const subO = interpolate(f, [26, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: DARK, justifyContent: 'center', alignItems: 'center'}}>
      <AbsoluteFill style={{background: `radial-gradient(60% 40% at 50% 46%, rgba(25,227,255,0.14) 0%, rgba(8,8,13,0) 62%)`}} />
      <div style={{transform: `scale(${sc})`, opacity: o}}>
        <Img src={FG('logo-blanco.png')} style={{width: 760, filter: `drop-shadow(0 0 30px rgba(25,227,255,0.35))`}} />
      </div>
      <div style={{height: 3, width: lw, background: NEON, boxShadow: `0 0 14px ${NEON}`, marginTop: 6}} />
      <span style={{marginTop: 26, fontFamily: TXT, fontWeight: 800, letterSpacing: '0.2em', fontSize: 30,
        color: WHITE, textTransform: 'uppercase', opacity: subO, textAlign: 'center'}}>{sub}</span>
    </AbsoluteFill>
  );
};

// ---- armador de reel ----
const Reel: React.FC<{escenas: Esc[]; sub: string}> = ({escenas, sub}) => {
  cargarFuentes();
  return (
    <AbsoluteFill style={{backgroundColor: DARK}}>
      {escenas.map((e, i) => (
        <Sequence key={i} from={i * SCENE} durationInFrames={SCENE}><Escena e={e} /></Sequence>
      ))}
      <Sequence from={escenas.length * SCENE} durationInFrames={BRAND}><Cierre sub={sub} /></Sequence>
    </AbsoluteFill>
  );
};

export const dur = (nEsc: number) => nEsc * SCENE + BRAND;

// ================== REELS ==================
export const reelAEsc: Esc[] = [
  {img: 'p3.webp', grey: true, kicker: 'DJ LOPO', lineas: [{t: 'He estado'}, {t: 'en silencio'}]},
  {img: 'p1.jpg', lineas: [{t: 'Preparando'}, {t: 'algo más', a: true}, {t: 'grande', a: true}]},
  {img: 'p4.jpg', lineas: [{t: 'Y ahora'}, {t: 'vuelvo', a: true}]},
];
export const ReelA: React.FC = () => <Reel escenas={reelAEsc} sub={'Open format · Club & Festival'} />;

export const reelBEsc: Esc[] = [
  {img: 'p1.jpg', kicker: 'DJ', lineas: [{t: 'Open'}, {t: 'format', a: true}]},
  {img: 'p4.jpg', lineas: [{t: 'Club'}, {t: '& festival', a: true}]},
  {img: 'p5.jpg', lineas: [{t: 'De Elche'}, {t: 'a toda', a: false}, {t: 'España', a: true}]},
];
export const ReelB: React.FC = () => <Reel escenas={reelBEsc} sub={'Bookings en la bio'} />;

export const reelCEsc: Esc[] = [
  {img: 'p5.jpg', kicker: 'Desde Elche', lineas: [{t: '20 años', a: true}, {t: 'detrás de'}, {t: 'los platos'}]},
  {img: 'p1.jpg', lineas: [{t: 'El mejor'}, {t: 'de mi', a: false}, {t: 'ciudad', a: true}]},
  {img: 'p4.jpg', lineas: [{t: 'Y esto'}, {t: 'solo'}, {t: 'empieza', a: true}]},
];
export const ReelC: React.FC = () => <Reel escenas={reelCEsc} sub={'Open format · Club & Festival'} />;

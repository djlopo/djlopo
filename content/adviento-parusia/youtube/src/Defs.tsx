import React from "react";
// Gradientes/filtros reutilizables para dar volumen 3D a las figuras.
export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="gGold" cx="50%" cy="38%" r="70%">
      <stop offset="0%" stopColor="#fff3cf" /><stop offset="42%" stopColor="#f4c46a" />
      <stop offset="100%" stopColor="#b9822f" />
    </radialGradient>
    <radialGradient id="gHalo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#fff6e0" stopOpacity="0.95" /><stop offset="55%" stopColor="#f4c46a" stopOpacity="0.5" />
      <stop offset="100%" stopColor="#f4c46a" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="gRobe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#fdf6e6" /><stop offset="60%" stopColor="#efe2c4" /><stop offset="100%" stopColor="#c9b68e" />
    </linearGradient>
    <linearGradient id="gRobeBlue" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#6f7fb8" /><stop offset="100%" stopColor="#3a4780" />
    </linearGradient>
    <radialGradient id="gFlame" cx="50%" cy="65%" r="60%">
      <stop offset="0%" stopColor="#fff3cf" /><stop offset="45%" stopColor="#f2b04a" /><stop offset="100%" stopColor="#e2795f" stopOpacity="0.9" />
    </radialGradient>
    <radialGradient id="gEarth" cx="42%" cy="38%" r="75%">
      <stop offset="0%" stopColor="#4f9fb0" /><stop offset="55%" stopColor="#2f6e72" /><stop offset="100%" stopColor="#17343f" />
    </radialGradient>
    <linearGradient id="gBeam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#fff2c8" stopOpacity="0.9" /><stop offset="100%" stopColor="#f4c46a" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="gStone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#5a4a6e" /><stop offset="100%" stopColor="#2c2140" />
    </linearGradient>
    <radialGradient id="gWarm" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#ffd9a0" stopOpacity="0.9" /><stop offset="100%" stopColor="#ffb060" stopOpacity="0" />
    </radialGradient>
    <filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5" /></filter>
    <filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="12" /></filter>
  </defs>
);

import React from "react";
// Figuras ilustradas con gradientes (volumen). Dibujadas en viewBox 0 0 1920 1080, centro ~ (960,430).
const CX = 960, CY = 430;
const K = { oro: "#f4c46a", marfil: "#f8eedd", claro: "#fff6e0", verde: "#6fc28a" };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const rays = (n: number, r0: number, r1: number, w: number, op: number, rot: number, cx = CX, cy = CY) =>
  Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + rot; const c = Math.cos(a), s = Math.sin(a);
    return <line key={i} x1={cx + c * r0} y1={cy + s * r0} x2={cx + c * r1} y2={cy + s * r1} stroke={K.oro} strokeWidth={w} opacity={op} strokeLinecap="round" />; });

// —— figura luminosa de Cristo en gloria (reverente, llena de luz) ——
const figuraGloria = (t: number, scale = 1) => (
  <g transform={`translate(${CX} ${CY}) scale(${scale})`}>
    <circle r={300} fill="url(#gHalo)" opacity={0.9} />
    <g opacity={0.5}>{rays(28, 150, 330 + 16 * Math.sin(t * 1.2), 4, 0.5, t * 0.07, 0, 0)}</g>
    {/* mandorla */}
    <ellipse cx={0} cy={-10} rx={130} ry={210} fill="url(#gGold)" opacity={0.22} />
    {/* cuerpo: túnica */}
    <path d="M0,-150 C70,-150 92,-96 92,-30 C110,70 70,150 0,150 C-70,150 -110,70 -92,-30 C-92,-96 -70,-150 0,-150 Z" fill="url(#gRobe)" />
    {/* manto */}
    <path d="M-92,-30 C-80,60 -40,150 0,150 C-30,70 -40,10 -46,-30 Z" fill="url(#gRobeBlue)" opacity={0.55} />
    <path d="M92,-30 C80,60 40,150 0,150 C30,70 40,10 46,-30 Z" fill="url(#gRobeBlue)" opacity={0.4} />
    {/* brazos abiertos */}
    <path d="M-70,-40 C-130,-60 -180,-54 -214,-34 C-182,-24 -140,-16 -78,-6 Z" fill="url(#gRobe)" />
    <path d="M70,-40 C130,-60 180,-54 214,-34 C182,-24 140,-16 78,-6 Z" fill="url(#gRobe)" />
    {/* cabeza + halo */}
    <circle cx={0} cy={-186} r={40} fill="url(#gHalo)" />
    <circle cx={0} cy={-186} r={30} fill="#fdf0d2" />
    <circle cx={0} cy={-186} r={54} fill="none" stroke={K.oro} strokeWidth={4} opacity={0.8} />
  </g>
);

export const Hero: React.FC<{ k: string; t: number; ent: number }> = ({ k, t, ent }) => {
  const sc = 0.80 + 0.06 * ent;
  const wrap = (node: React.ReactNode) => <g style={{ opacity: ent } as any} transform={`translate(${CX} ${CY - 44}) scale(${sc}) translate(${-CX} ${-CY})`}>{node}</g>;

  if (k === "intro" || k === "cross") return wrap(<>
    <g opacity={0.55}>{rays(22, 90, 300 + 20 * Math.sin(t), 5, 0.5, t * 0.08)}</g>
    <circle cx={CX} cy={CY} r={70} fill="url(#gGold)" />
    <path d={`M${CX} ${CY - 150} L${CX} ${CY + 150} M${CX - 120} ${CY - 40} L${CX + 120} ${CY - 40}`} stroke={K.claro} strokeWidth={16} strokeLinecap="round" />
    <circle cx={CX} cy={CY} r={70} fill="none" stroke={K.oro} strokeWidth={3} opacity={0.7} />
  </>);

  if (k === "dos") return wrap(<>
    {/* divisor luminoso */}
    <line x1={CX} y1={CY - 230} x2={CX} y2={CY + 230} stroke="rgba(244,196,106,0.35)" strokeWidth={2} />
    {/* izquierda: Belén humilde */}
    <g>
      <circle cx={CX - 300} cy={CY} r={200} fill="url(#gWarm)" opacity={0.7} />
      <path d={`M${CX - 420} ${CY + 120} L${CX - 300} ${CY - 20} L${CX - 180} ${CY + 120} Z`} fill="url(#gStone)" />
      <rect x={CX - 360} y={CY + 40} width={120} height={82} fill="#3a2b22" />
      <rect x={CX - 332} y={CY + 64} width={64} height={58} fill="url(#gWarm)" />
      <path d={`M${CX - 300} ${CY - 120} l10 34 l34 6 l-26 24 l8 36 l-26 -20 l-26 20 l8 -36 l-26 -24 l34 -6 Z`} fill="url(#gGold)" />
    </g>
    {/* derecha: gloria que desciende */}
    <g>
      <g opacity={0.5}>{rays(14, 70, 220, 4, 0.5, t * 0.1, CX + 300, CY - 30)}</g>
      <circle cx={CX + 300} cy={CY - 30} r={74} fill="url(#gHalo)" />
      <path d={`M${CX + 300} ${CY - 70} L${CX + 300} ${CY + 40} M${CX + 258} ${CY - 34} L${CX + 342} ${CY - 34}`} stroke={K.claro} strokeWidth={9} strokeLinecap="round" />
      <ellipse cx={CX + 300} cy={CY + 150} rx={150} ry={34} fill="rgba(248,238,221,0.2)" />
    </g>
  </>);

  if (k === "cuando") return wrap(<>
    <ellipse cx={CX} cy={CY + 150} rx={360} ry={70} fill="rgba(120,92,150,0.25)" filter="url(#glow)" />
    {/* reloj */}
    <circle cx={CX - 150} cy={CY} r={150} fill="url(#gStone)" stroke={K.oro} strokeWidth={7} />
    <circle cx={CX - 150} cy={CY} r={150} fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth={14} opacity={0.3} />
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={CX - 150 + Math.cos(a) * 124} y1={CY + Math.sin(a) * 124} x2={CX - 150 + Math.cos(a) * 140} y2={CY + Math.sin(a) * 140} stroke={K.marfil} strokeWidth={4} opacity={0.8} />; })}
    <line x1={CX - 150} y1={CY} x2={CX - 150 + Math.cos(t * 2.2 - 1.57) * 74} y2={CY + Math.sin(t * 2.2 - 1.57) * 74} stroke={K.marfil} strokeWidth={9} strokeLinecap="round" />
    <line x1={CX - 150} y1={CY} x2={CX - 150 + Math.cos(t * 9 - 1.57) * 112} y2={CY + Math.sin(t * 9 - 1.57) * 112} stroke={K.oro} strokeWidth={6} strokeLinecap="round" />
    <circle cx={CX - 150} cy={CY} r={12} fill={K.oro} />
    {/* calendario */}
    <g transform={`rotate(6 ${CX + 180} ${CY})`}>
      <rect x={CX + 70} y={CY - 120} width={230} height={230} rx={18} fill="url(#gStone)" stroke={K.oro} strokeWidth={6} />
      <rect x={CX + 70} y={CY - 120} width={230} height={54} rx={18} fill={K.oro} opacity={0.9} />
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={CX + 110 + (i % 3) * 75} cy={CY - 30 + Math.floor(i / 3) * 56} r={11} fill="rgba(248,238,221,0.5)" />)}
      <text x={CX + 185} y={CY + 150} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={120} fill={K.oro}>?</text>
    </g>
  </>);

  if (k === "senales") return wrap(<>
    {/* colinas oscuras */}
    <path d={`M${CX - 520} ${CY + 230} Q${CX - 250} ${CY + 90} ${CX} ${CY + 170} T${CX + 520} ${CY + 200} L${CX + 520} ${CY + 300} L${CX - 520} ${CY + 300} Z`} fill="url(#gStone)" />
    {/* haz de luz dorada rompiendo */}
    <path d={`M${CX - 90} ${CY - 260} L${CX + 90} ${CY - 260} L${CX + 230} ${CY + 180} L${CX - 230} ${CY + 180} Z`} fill="url(#gBeam)" opacity={0.7} filter="url(#soft)" />
    <circle cx={CX} cy={CY - 250} r={60 + 10 * Math.sin(t * 2)} fill="url(#gHalo)" />
    {/* nubes de tormenta */}
    {[-1, 1].map((d) => <ellipse key={d} cx={CX + d * 300} cy={CY - 150} rx={170} ry={54} fill="#241836" opacity={0.8} />)}
  </>);

  if (k === "reconocer") return wrap(<>
    {figuraGloria(t, 0.92)}
    {/* relámpago oriente -> occidente */}
    <polyline points={`${CX - 440},${CY + 170} ${CX - 180},${CY + 150} ${CX - 230},${CY + 210} ${CX + 60},${CY + 180} ${CX + 10},${CY + 250} ${CX + 440},${CY + 200}`}
      fill="none" stroke={K.claro} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} style={{ filter: `drop-shadow(0 0 14px ${K.oro})` }} />
  </>);

  if (k === "resurrec") return wrap(<>
    <g opacity={0.4}>{rays(10, 60, 180, 4, 0.5, t * 0.1, CX - 250, CY - 40)}</g>
    {/* trompeta */}
    <g transform={`translate(${CX - 250} ${CY - 40}) rotate(-12)`}>
      <path d="M-170,0 L120,-50 L120,50 Z" fill="url(#gGold)" />
      <path d="M120,-72 a72 72 0 0 1 72 72 a72 72 0 0 1 -72 72 Z" fill="none" stroke={K.oro} strokeWidth={12} />
    </g>
    {/* almas que se elevan (figuras luminosas) */}
    {[0, 1, 2, 3].map((i) => { const y = CY + 170 - ((t * 60 + i * 70) % 360); const op = clamp01((CY + 170 - y) / 300) * 0.85;
      return <g key={i} opacity={op} transform={`translate(${CX + 120 + i * 90} ${y})`}>
        <circle cx={0} cy={-26} r={14} fill={K.claro} />
        <path d="M-20,46 C-20,0 20,0 20,46 Z" fill="url(#gRobe)" />
      </g>; })}
  </>);

  if (k === "juicio") return wrap(<>
    {/* trono radiante */}
    <g opacity={0.45}>{rays(18, 120, 280, 4, 0.5, t * 0.05, CX, CY - 40)}</g>
    <rect x={CX - 120} y={CY - 150} width={240} height={250} rx={16} fill="url(#gStone)" stroke={K.oro} strokeWidth={6} />
    <rect x={CX - 150} y={CY - 190} width={300} height={60} rx={16} fill="url(#gGold)" opacity={0.85} />
    <circle cx={CX} cy={CY - 60} r={40} fill="url(#gHalo)" />
    {/* manos con pan en primer plano */}
    <g transform={`translate(0 170)`}>
      <circle cx={CX} cy={CY} r={64} fill="url(#gGold)" />
      <path d={`M${CX - 28} ${CY - 18} q28 20 56 0 M${CX} ${CY - 40} l0 40`} stroke="#9a6f2f" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M${CX - 150} ${CY + 40} C${CX - 120} ${CY + 150} ${CX + 120} ${CY + 150} ${CX + 150} ${CY + 40} C${CX + 96} ${CY + 90} ${CX - 96} ${CY + 90} ${CX - 150} ${CY + 40} Z`} fill="url(#gRobe)" />
    </g>
  </>);

  if (k === "mundonuevo") return wrap(<>
    <g opacity={0.4}>{rays(16, 230, 300, 4, 0.4, t * 0.05, CX, CY + 40)}</g>
    <path d={`M${CX - 260} ${CY + 140} A260 260 0 0 1 ${CX + 260} ${CY + 140}`} fill="none" stroke={K.oro} strokeWidth={6} opacity={0.6} />
    <circle cx={CX} cy={CY + 40} r={180} fill="url(#gEarth)" />
    <path d={`M${CX - 120} ${CY - 10} q50 -40 120 -8 q40 20 90 2 M${CX - 90} ${CY + 80} q70 30 160 4`} stroke={K.verde} strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.8} />
    <circle cx={CX + 150} cy={CY - 90} r={12 + 6 * Math.sin(t * 3)} fill={K.claro} />
    {/* lágrima -> luz */}
    <path d={`M${CX - 250} ${CY - 120} q-16 26 0 40 q16 -14 0 -40 Z`} fill="#bfe0ff" opacity={0.85} />
  </>);

  if (k === "cierre") return wrap(<>
    <g opacity={0.5}>{rays(20, 70, 240, 4, 0.5, t * 0.08)}</g>
    <path d={`M${CX} ${CY + 60} C${CX + 70} ${CY - 40} ${CX + 52} ${CY - 130} ${CX} ${CY - 190} C${CX - 52} ${CY - 130} ${CX - 70} ${CY - 40} ${CX} ${CY + 60} Z`} fill="url(#gFlame)" />
    <path d={`M${CX} ${CY + 24} C${CX + 34} ${CY - 34} ${CX + 26} ${CY - 100} ${CX} ${CY - 140} C${CX - 26} ${CY - 100} ${CX - 34} ${CY - 34} ${CX} ${CY + 24} Z`} fill="#fff3cf" />
    {[-1, 1].map((d) => <path key={d} d={`M${CX + d * 50} ${CY + 150} q${d * 54} -90 ${d * 180} -120 q${-d * 36} 52 ${-d * 150} 136 Z`} fill="rgba(240,217,160,0.8)" />)}
  </>);

  return null;
};

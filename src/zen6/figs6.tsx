import React from "react";
import { C, clamp } from "../zen/art";

// Llama: life 0..1 (altura), f = frame para el parpadeo
export const Flame: React.FC<{ x: number; y: number; s?: number; f: number; life?: number; hue?: string }> = ({ x, y, s = 1, f, life = 1, hue = "#ffe9a8" }) => {
  if (life <= 0.01) return null;
  const fl = 1 + 0.06 * Math.sin(f * 0.37) + 0.04 * Math.sin(f * 0.91 + 1), sw = 6 * Math.sin(f * 0.21) * life;
  const h = 150 * life * fl, w = 46 * (0.55 + 0.45 * life);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={clamp(life * 3)}>
      <circle cx={0} cy={-h * 0.45} r={h * 1.1} fill="url(#glowGold)" opacity={0.55 * life} />
      <path d={`M0,0 C${-w},${-h * 0.25} ${-w * 0.7},${-h * 0.7} ${sw},${-h} C${w * 0.7},${-h * 0.7} ${w},${-h * 0.25} 0,0 Z`} fill="#e8a63a" />
      <path d={`M0,-4 C${-w * 0.6},${-h * 0.25} ${-w * 0.4},${-h * 0.6} ${sw * 0.8},${-h * 0.82} C${w * 0.4},${-h * 0.6} ${w * 0.6},${-h * 0.25} 0,-4 Z`} fill={hue} />
      <path d={`M0,-6 C${-w * 0.28},${-h * 0.18} ${-w * 0.2},${-h * 0.4} 0,${-h * 0.5} C${w * 0.2},${-h * 0.4} ${w * 0.28},${-h * 0.18} 0,-6 Z`} fill="#ffffff" opacity={0.9} />
    </g>
  );
};
export const Smoke: React.FC<{ x: number; y: number; f: number; amount: number; s?: number }> = ({ x, y, f, amount, s = 1 }) => {
  if (amount <= 0.01) return null;
  const pts = Array.from({ length: 9 }, (_, i) => `${(i === 0 ? "M" : "L")}${x + Math.sin(f * 0.05 + i * 0.9) * (6 + i * 5) * s},${y - i * 36 * s}`).join(" ");
  return <path d={pts} fill="none" stroke="#cfe0f5" strokeWidth={9 * s} strokeLinecap="round" strokeLinejoin="round" opacity={0.45 * amount * (0.6 + 0.4 * Math.sin(f * 0.07))} />;
};
export const Candle: React.FC<{ x: number; y: number; s?: number; melt?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={96} ry={16} fill="#0b1c46" opacity={0.6} />
    <rect x={-50} y={-210} width={100} height={216} rx={10} fill="#f3ead2" />
    <rect x={-50} y={-210} width={34} height={216} rx={10} fill="#ffffff" opacity={0.35} />
    <ellipse cx={0} cy={-210} rx={50} ry={11} fill="#e2d6b4" />
    <rect x={-3} y={-232} width={6} height={26} rx={3} fill="#1a1a2a" />
  </g>
);
// nube grande de "cielo" con palacio dorado
export const SkyPalace: React.FC<{ x: number; y: number; s?: number; opacity?: number }> = ({ x, y, s = 1, opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <ellipse cx={0} cy={60} rx={230} ry={50} fill="#ffffff" opacity={0.9} />
    <ellipse cx={-140} cy={40} rx={110} ry={46} fill="#ffffff" opacity={0.95} />
    <ellipse cx={150} cy={36} rx={120} ry={52} fill="#ffffff" opacity={0.95} />
    <rect x={-110} y={-70} width={220} height={110} fill={C.gold} />
    <rect x={-110} y={-70} width={220} height={14} fill={C.lgold} />
    {[-70, 0, 70].map((dx) => <rect key={dx} x={dx - 14} y={-30} width={28} height={70} rx={14} fill="#16306b" />)}
    <path d="M-120,-70 L0,-150 L120,-70 Z" fill="#b48a2c" />
    <rect x={-5} y={-190} width={10} height={44} fill={C.gold} />
    <circle cx={0} cy={-196} r={9} fill={C.lgold} />
  </g>
);
export const Hourglass: React.FC<{ x: number; y: number; s?: number; p: number }> = ({ x, y, s = 1, p }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-70} y={-120} width={140} height={14} rx={6} fill={C.gold} /><rect x={-70} y={106} width={140} height={14} rx={6} fill={C.gold} />
    <path d="M-56,-106 H56 L8,0 L56,106 H-56 L-8,0 Z" fill="#d7e6f8" opacity={0.28} stroke={C.lgold} strokeWidth={5} />
    <path d={`M-${50 * (1 - p)},-100 H${50 * (1 - p)} L0,-${10 + 0 * p} Z`} fill={C.lgold} />
    <path d={`M-${10 + 40 * p},100 H${10 + 40 * p} L0,${100 - 80 * p} Z`} fill={C.lgold} />
    <rect x={-2} y={-8} width={4} height={(1 - p) * 90} fill={C.lgold} opacity={0.9} />
  </g>
);

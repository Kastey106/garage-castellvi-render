import React from "react";
import { C } from "../zen/art";
const st = { stroke: C.ink, strokeWidth: 3.2, strokeLinejoin: "round" as const };

export const Ground: React.FC<{ y: number; color?: string; top?: string }> = ({ y, color = "#16306b", top = "#2a509a" }) => (
  <g><rect x={-400} y={y} width={1520} height={1000} fill={color} /><rect x={-400} y={y} width={1520} height={8} fill={top} /></g>
);
export const Crown: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-30,0 L-34,-30 L-16,-14 L0,-38 L16,-14 L34,-30 L30,0 Z" fill={C.gold} {...st} strokeWidth={2.6} />
    <circle cx={0} cy={-38} r={5} fill={C.lgold} /><circle cx={-34} cy={-30} r={4} fill={C.lgold} /><circle cx={34} cy={-30} r={4} fill={C.lgold} />
  </g>
);
export const Palace: React.FC<{ x: number; y: number; s?: number; f?: number; lit?: number }> = ({ x, y, s = 1, f = 0, lit = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={330} ry={22} fill={C.ink} opacity={0.4} />
    {[-1, 1].map((d) => (
      <g key={d} transform={`translate(${d * 230} 0)`}>
        <rect x={-46} y={-250} width={92} height={250} fill="#1b3a7a" {...st} />
        <path d="M-58,-250 Q0,-340 58,-250 Z" fill={C.gold} {...st} /><rect x={-3} y={-380} width={6} height={50} fill={C.gold} />
        <rect x={-14} y={-200} width={28} height={50} rx={14} fill={C.lgold} opacity={0.5 + 0.5 * lit} />
        <rect x={-14} y={-110} width={28} height={50} rx={14} fill={C.lgold} opacity={0.4 + 0.5 * lit} />
      </g>
    ))}
    <rect x={-200} y={-190} width={400} height={190} fill="#2a509a" {...st} />
    <rect x={-200} y={-200} width={400} height={16} fill={C.gold} {...st} strokeWidth={2.4} />
    <path d="M-120,-200 Q0,-380 120,-200 Z" fill={C.gold} {...st} />
    <path d="M-60,-300 Q0,-340 60,-300" fill="none" stroke={C.lgold} strokeWidth={4} />
    <rect x={-4} y={-410} width={8} height={70} fill={C.gold} />
    {[-150, -100, -50, 50, 100, 150].map((wx, i) => <rect key={i} x={wx - 12} y={-140} width={24} height={46} rx={12} fill={C.lgold} opacity={(0.55 + 0.4 * Math.sin(f * 0.05 + i)) * lit} />)}
    <path d="M-36,0 V-80 Q0,-120 36,-80 V0 Z" fill="#0f2350" {...st} />
    <circle cx={0} cy={-105} r={90} fill="url(#glowGold)" opacity={0.35 * lit} />
    {[-110, 110].map((cx, i) => <g key={i}><rect x={cx - 8} y={-70} width={16} height={70} fill={C.gold} {...st} strokeWidth={2} /></g>)}
    <path d="M-250,0 h500 v10 h-500 Z" fill="#12285a" />
  </g>
);
export const Elder: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={60} ry={9} fill={C.ink} opacity={0.4} />
    <path d="M-52,0 Q-56,-80 -30,-132 L20,-132 Q50,-80 40,0 Z" fill="#5d86c4" {...st} />
    <circle cx={-14} cy={-160} r={30} fill={C.skin} {...st} />
    <path d="M-40,-150 Q-16,-196 14,-170" fill="none" stroke="#eaf2ff" strokeWidth={9} strokeLinecap="round" />
    <path d="M-26,-150 q8,6 16,0" fill="none" stroke={C.ink} strokeWidth={2.4} />
    <path d="M30,-110 L66,0 M30,-112 q14,-14 30,0" fill="none" stroke="#5b3a1e" strokeWidth={6} strokeLinecap="round" />
  </g>
);
export const Sick: React.FC<{ x: number; y: number; s?: number; f?: number }> = ({ x, y, s = 1, f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-120} y={-30} width={240} height={26} rx={10} fill="#12285a" {...st} />
    <path d="M-80,-30 Q-80,-86 -20,-84 L96,-84 Q112,-84 112,-30 Z" fill="#8fb6e6" {...st} />
    <circle cx={-96} cy={-70} r={30} fill={C.skin} {...st} />
    <path d="M-116,-84 q20,-18 40,0" fill="none" stroke={C.ink} strokeWidth={4} />
    <path d="M-112,-70 q8,-4 14,0 M-96,-68 q8,-4 14,0" fill="none" stroke={C.ink} strokeWidth={2.4} />
    <path d="M-104,-54 q8,-6 16,0" fill="none" stroke={C.ink} strokeWidth={2.4} />
    <circle cx={-70} cy={-100 + 4 * Math.sin(f * 0.2)} r={5} fill="#eaf2ff" /><circle cx={-122} cy={-96} r={4} fill="#eaf2ff" />
  </g>
);
export const Bier: React.FC<{ x: number; y: number; s?: number; f?: number }> = ({ x, y, s = 1, f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-140} y={-44} width={280} height={14} rx={5} fill="#12285a" {...st} />
    <path d="M-120,-44 Q-120,-96 -76,-94 L100,-94 Q124,-94 124,-44 Z" fill="#eaf2ff" {...st} />
    <path d="M-76,-94 Q-76,-122 -46,-120 Q-16,-122 -16,-94" fill="#d7e6f8" {...st} />
    <path d="M-120,-60 H124" stroke={C.gold} strokeWidth={5} />
    <rect x={-150} y={-52} width={300} height={7} rx={3} fill="#0f2350" />
    <rect x={150} y={-110} width={7} height={80} fill="#12285a" /><path d="M153,-150 q-10,16 0,26 q10,-10 0,-26" fill={C.lgold} opacity={0.6 + 0.3 * Math.sin(f * 0.3)} />
  </g>
);
export const Ascetic: React.FC<{ x: number; y: number; s?: number; f?: number; calm?: boolean }> = ({ x, y, s = 1, f = 0, calm = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={90} ry={12} fill={C.ink} opacity={0.4} />
    <path d="M-70,0 Q-60,-34 0,-36 Q60,-34 70,0 Z" fill="#d7e6f8" {...st} />
    <path d="M-34,-36 Q-36,-110 -14,-140 L14,-140 Q36,-110 34,-36 Z" fill="#eaf2ff" {...st} />
    <circle cx={0} cy={-170} r={32} fill={C.skin} {...st} />
    <path d="M-18,-176 q8,6 16,0 M4,-176 q8,6 16,0" fill="none" stroke={C.ink} strokeWidth={2.8} strokeLinecap="round" />
    <path d="M-6,-156 q6,5 12,0" fill="none" stroke={C.ink} strokeWidth={2.4} />
    {calm && <circle cx={0} cy={-120} r={110 + 4 * Math.sin(f * 0.08)} fill="url(#glowGold)" opacity={0.45} />}
  </g>
);
export const Gaunt: React.FC<{ x: number; y: number; s?: number; f?: number }> = ({ x, y, s = 1, f = 0 }) => {
  const br = 1 + 0.01 * Math.sin(f * 0.05);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={26} rx={150} ry={22} fill={C.ink} opacity={0.5} />
      <path d="M-130,22 Q-110,-30 0,-34 Q110,-30 130,22 Z" fill="#8fb6e6" {...st} />
      <path d="M-26,-34 Q-46,-90 -34,-190 L34,-190 Q46,-90 26,-34 Z" fill={C.skin} {...st} transform={`scale(${br} 1)`} />
      {[-150, -130, -110, -90, -70].map((ry, i) => <path key={i} d={`M-30,${ry} q30,${i % 2 ? 8 : -8} 60,0`} fill="none" stroke="#a97d5c" strokeWidth={3} />)}
      <path d="M-34,-176 Q-96,-120 -60,-48 M34,-176 Q96,-120 60,-48" fill="none" stroke={C.skin} strokeWidth={12} strokeLinecap="round" />
      <path d="M-34,-176 Q-96,-120 -60,-48 M34,-176 Q96,-120 60,-48" fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" opacity={0.45} />
      <rect x={-12} y={-210} width={24} height={26} fill={C.skin} {...st} />
      <circle cx={0} cy={-240} r={36} fill={C.skin} {...st} />
      <path d="M-24,-240 l14,3 M24,-240 l-14,3" stroke={C.ink} strokeWidth={3} strokeLinecap="round" /><circle cx={-13} cy={-236} r={3.4} fill={C.ink} /><circle cx={13} cy={-236} r={3.4} fill={C.ink} />
      <path d="M-26,-226 q6,16 4,24 M26,-226 q-6,16 -4,24" fill="none" stroke="#a97d5c" strokeWidth={2.4} />
      <path d="M-12,-218 q12,-6 24,0" fill="none" stroke={C.ink} strokeWidth={2.6} strokeLinecap="round" />
    </g>
  );
};
export const Wheel: React.FC<{ x: number; y: number; r: number; rot: number; opacity?: number }> = ({ x, y, r, rot, opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={opacity}>
    <circle r={r * 1.5} fill="url(#glowGold)" opacity={0.5} />
    <circle r={r} fill="none" stroke={C.gold} strokeWidth={r * 0.1} /><circle r={r * 0.82} fill="none" stroke={C.lgold} strokeWidth={r * 0.03} />
    {Array.from({ length: 8 }, (_, i) => <g key={i} transform={`rotate(${i * 45})`}><path d={`M0,0 L0,${-r * 0.82}`} stroke={C.gold} strokeWidth={r * 0.06} /><circle cx={0} cy={-r} r={r * 0.07} fill={C.lgold} /></g>)}
    <circle r={r * 0.16} fill={C.gold} stroke={C.lgold} strokeWidth={3} />
  </g>
);
export const Deer: React.FC<{ x: number; y: number; s?: number; flip?: boolean; f?: number }> = ({ x, y, s = 1, flip, f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={4} rx={70} ry={8} fill={C.ink} opacity={0.35} />
    {[-40, -24, 30, 46].map((lx, i) => <rect key={i} x={lx} y={-62} width={7} height={62} rx={3} fill="#2a6b8a" {...st} strokeWidth={2} />)}
    <ellipse cx={0} cy={-72} rx={58} ry={28} fill="#3d86a8" {...st} />
    <path d="M44,-84 Q70,-110 74,-130" fill="none" stroke="#3d86a8" strokeWidth={22} strokeLinecap="round" />
    <ellipse cx={80} cy={-134 + 2 * Math.sin(f * 0.07)} rx={18} ry={12} fill="#3d86a8" {...st} strokeWidth={2.6} />
    <circle cx={86} cy={-136 + 2 * Math.sin(f * 0.07)} r={2.6} fill={C.ink} />
    <path d="M74,-146 l-6,-26 m6,26 l12,-24 m-12,24 l-18,-14" stroke={C.lgold} strokeWidth={3} fill="none" strokeLinecap="round" />
    {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-30 + i * 16} cy={-78 + (i % 2) * 8} r={3} fill={C.pale} opacity={0.7} />)}
  </g>
);
export const Bowl: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30,0 Q-30,30 0,30 Q30,30 30,0 Z" fill="#eaf2ff" {...st} strokeWidth={2.6} /><path d="M-30,0 Q0,-14 30,0 Q0,8 -30,0" fill="#fff6d0" {...st} strokeWidth={2.2} />
  </g>
);

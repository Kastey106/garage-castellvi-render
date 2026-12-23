import React from "react";
import { C, rnd } from "../zen/art";
const st = { stroke: C.ink, strokeWidth: 3, strokeLinejoin: "round" as const };

export const Heart: React.FC<{ x: number; y: number; s?: number; o?: number; fill?: string }> = ({ x, y, s = 1, o = 1, fill = C.lgold }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0,12 C-34,-12 -20,-38 0,-20 C20,-38 34,-12 0,12 Z" fill={fill} opacity={o} {...st} strokeWidth={2.4} />
);
export const Box: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-46} y={-70} width={92} height={70} fill="#3f6fb8" {...st} />
    <path d="M-46,-70 L-26,-92 L66,-92 L46,-70 Z" fill="#5d86c4" {...st} />
    <path d="M46,-70 L66,-92 L66,-22 L46,0 Z" fill="#2a509a" {...st} />
    <rect x={-8} y={-70} width={16} height={70} fill={C.gold} /><path d="M-8,-70 L12,-92 L28,-92 L8,-70 Z" fill={C.lgold} />
  </g>
);
export const Bag: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-28,-86 Q-28,-124 0,-124 Q28,-124 28,-86" fill="none" stroke={C.gold} strokeWidth={6} strokeLinecap="round" />
    <path d="M-42,-90 H42 L52,0 H-52 Z" fill="#5d86c4" {...st} />
    <rect x={-52} y={-30} width={104} height={8} fill={C.gold} opacity={0.9} />
    <circle cx={0} cy={-58} r={9} fill={C.lgold} {...st} strokeWidth={2} />
  </g>
);
export const Phone: React.FC<{ x: number; y: number; s?: number; rot?: number; glow?: number; screen?: number; children?: React.ReactNode }> = ({ x, y, s = 1, rot = 0, glow = 0.5, screen = 1, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <circle r={260} fill="url(#glowGold)" opacity={glow} />
    <rect x={-84} y={-154} width={168} height={308} rx={28} fill="#0b1c46" stroke={C.gold} strokeWidth={5} />
    <rect x={-70} y={-136} width={140} height={272} rx={16} fill="#2a509a" />
    <rect x={-70} y={-136} width={140} height={272} rx={16} fill="#8fb6e6" opacity={0.15 + 0.55 * screen} />
    <rect x={-26} y={-146} width={52} height={7} rx={3.5} fill="#0b1c46" />
    {children}
  </g>
);
export const Arrow: React.FC<{ x: number; y: number; ang: number; len?: number; o?: number }> = ({ x, y, ang, len = 150, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang})`} opacity={o}>
    <path d={`M${-len},0 H0`} stroke="#dbe8fa" strokeWidth={6} strokeLinecap="round" />
    <path d="M0,-13 L34,0 L0,13 Z" fill={C.gold} {...st} strokeWidth={2.4} />
    <path d={`M${-len},0 l-22,-16 M${-len},0 l-22,16 M${-len + 22},0 l-22,-16 M${-len + 22},0 l-22,16`} stroke={C.lgold} strokeWidth={5} strokeLinecap="round" />
  </g>
);
export const Icon: React.FC<{ k: number; x: number; y: number; s?: number; o?: number }> = ({ k, x, y, s = 1, o = 1 }) => {
  const m = k % 4;
  if (m === 0) return <Bag x={x} y={y + 40 * s} s={0.6 * s} o={o} />;
  if (m === 1) return <Heart x={x} y={y} s={1.1 * s} o={o} />;
  if (m === 2) return <Box x={x} y={y + 40 * s} s={0.6 * s} o={o} />;
  return <Phone x={x} y={y} s={0.26 * s} glow={0} />;
};
export const City: React.FC<{ y: number; f: number; seed?: number; color: string; lit?: number; h?: number }> = ({ y, f, seed = 1, color, lit = 1, h = 360 }) => {
  const r = rnd(seed), bs: React.ReactNode[] = []; let x = -20, i = 0;
  while (x < 760) {
    const w = 60 + r() * 70, hh = 120 + r() * h;
    bs.push(
      <g key={i}>
        <rect x={x} y={y - hh} width={w} height={hh + 400} fill={color} />
        {Array.from({ length: Math.floor(hh / 34) }).map((_, j) => Array.from({ length: Math.floor(w / 26) }).map((__, k) => {
          const on = ((i * 7 + j * 3 + k * 5) % 5) < 2;
          return on ? <rect key={`${j}-${k}`} x={x + 8 + k * 26} y={y - hh + 14 + j * 34} width={11} height={16} fill={C.lgold} opacity={lit * (0.5 + 0.4 * Math.sin(f * 0.03 + i + j * k))} /> : null;
        }))}
      </g>,
    );
    x += w + 4; i++;
  }
  return <g>{bs}</g>;
};
export const Stone: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-60,0 Q-70,-50 -20,-62 Q30,-70 56,-30 Q70,-10 64,0 Z" fill="#5d86c4" {...st} />
    <path d="M-20,-62 Q30,-70 56,-30" fill="none" stroke="#8fb6e6" strokeWidth={4} />
  </g>
);

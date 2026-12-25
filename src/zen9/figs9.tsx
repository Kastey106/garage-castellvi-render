// La noche de los pastores: figuras suaves y redondeadas, sin rostros. Azul noche, oro cálido, crema. Sin naranjas.
import React from "react";
import { C, W, H, clamp, ease, rnd } from "../zen/art";

const CREAM = "#f6f1e3", WOOD = "#7a5a2a", HAY = "#e7c25a";

export type Pose = "stand" | "sit" | "kneel" | "arms";
export const Shepherd: React.FC<{ x: number; y: number; s?: number; pose?: Pose; cloak?: string; flip?: boolean; f?: number; walk?: boolean; staff?: boolean }> = ({ x, y, s = 1, pose = "stand", cloak = "#6f9bd6", flip = false, f = 0, walk = false, staff = true }) => {
  const bob = walk ? Math.abs(Math.sin(f * 0.28)) * -7 : Math.sin(f * 0.05 + x) * -1.2;
  const lean = walk ? Math.sin(f * 0.28) * 2.5 : 0;
  const sit = pose === "sit", kn = pose === "kneel", arms = pose === "arms";
  const hh = sit ? 82 : kn ? 92 : 148, hx = kn ? 16 : 0, hy = -hh - 22;
  const bodyH = sit ? 84 : kn ? 96 : 134;
  const body = `M-40,0 Q-${sit ? 44 : 38},${-bodyH * 0.55} -22,${-bodyH} L22,${-bodyH} Q${sit ? 44 : 38},${-bodyH * 0.55} 40,0 Z`;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s}) rotate(${lean})`}>
      <ellipse cx={0} cy={2} rx={46} ry={8} fill="#000" opacity={0.28} />
      {staff && !sit && <g><line x1={52} y1={0} x2={52} y2={-190} stroke={WOOD} strokeWidth={7} strokeLinecap="round" /><path d="M52,-190 q0,-26 -22,-22" fill="none" stroke={WOOD} strokeWidth={7} strokeLinecap="round" /></g>}
      <path d={body} fill={cloak} stroke="#0b1c46" strokeWidth={2.5} strokeLinejoin="round" />
      <path d={`M-30,${-bodyH * 0.35} Q0,${-bodyH * 0.2} 30,${-bodyH * 0.35}`} fill="none" stroke="#0b1c46" strokeWidth={2} opacity={0.35} />
      {arms && [-1, 1].map((d) => <g key={d}><line x1={d * 22} y1={-118} x2={d * (50 + 6 * Math.sin(f * 0.12))} y2={-196} stroke={cloak} strokeWidth={15} strokeLinecap="round" /><circle cx={d * (50 + 6 * Math.sin(f * 0.12))} cy={-204} r={8.5} fill="#f0d9b5" /></g>)}
      <circle cx={hx} cy={hy} r={25} fill="#f0d9b5" stroke="#0b1c46" strokeWidth={2.5} />
      <path d={`M${hx - 28},${hy + 6} Q${hx - 26},${hy - 34} ${hx},${hy - 33} Q${hx + 26},${hy - 34} ${hx + 28},${hy + 6} Q${hx + 14},${hy - 8} ${hx},${hy - 8} Q${hx - 14},${hy - 8} ${hx - 28},${hy + 6} Z`} fill={cloak} stroke="#0b1c46" strokeWidth={2.5} strokeLinejoin="round" />
    </g>
  );
};

export const Sheep: React.FC<{ x: number; y: number; s?: number; f?: number; flip?: boolean; graze?: boolean }> = ({ x, y, s = 1, f = 0, flip = false, graze = false }) => {
  const dip = graze ? Math.max(0, Math.sin(f * 0.04 + x)) * 8 : Math.sin(f * 0.05 + x) * -1.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={2} rx={44} ry={7} fill="#000" opacity={0.25} />
      {[-18, 14].map((lx) => <rect key={lx} x={lx - 3.5} y={-22} width={7} height={22} rx={3} fill="#4a5578" />)}
      {[[-24, -42, 20], [-4, -50, 23], [18, -45, 22], [-12, -34, 20], [8, -34, 21], [28, -34, 16]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={CREAM} />)}
      <g transform={`translate(34 ${-40 + dip})`}>
        <ellipse cx={4} cy={0} rx={13} ry={11} fill="#4a5578" />
        <ellipse cx={-2} cy={-10} rx={5} ry={9} fill="#4a5578" transform="rotate(-30 -2 -10)" />
        <circle cx={8} cy={-2} r={2} fill={CREAM} />
      </g>
    </g>
  );
};

export const Campfire: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-40} r={130 + 8 * Math.sin(f * 0.2)} fill="url(#glowGold)" opacity={0.55} />
    <line x1={-34} y1={-4} x2={30} y2={-14} stroke={WOOD} strokeWidth={11} strokeLinecap="round" />
    <line x1={34} y1={-4} x2={-30} y2={-14} stroke="#5d431d" strokeWidth={11} strokeLinecap="round" />
    {[[0, 70, "#e7c25a"], [-16, 52, "#f4de9a"], [16, 56, "#f4de9a"], [0, 38, "#fff6d0"]].map(([dx, hgt, col], i) => {
      const h = (hgt as number) * (0.9 + 0.12 * Math.sin(f * 0.3 + i * 2));
      return <path key={i} d={`M${(dx as number) - 17},-12 Q${(dx as number) - 12},${-h * 0.6} ${(dx as number) + 2 * Math.sin(f * 0.25 + i)},${-h} Q${(dx as number) + 14},${-h * 0.55} ${(dx as number) + 17},-12 Z`} fill={col as string} opacity={0.95} />;
    })}
  </g>
);

/** Estrella de Belén: núcleo luminoso, cuatro rayos largos y halo. */
export const BStar: React.FC<{ x: number; y: number; r?: number; f: number; a?: number }> = ({ x, y, r = 100, f, a = 1 }) => {
  const p = 1 + 0.06 * Math.sin(f * 0.08);
  const ray = (len: number, w: number, rot: number) => <path d={`M0,${-len} L${w},0 L0,${len} L${-w},0 Z`} transform={`rotate(${rot})`} fill="#fff6d0" opacity={0.95} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`} opacity={a}>
      <circle cx={0} cy={0} r={r * 2.4} fill="url(#glowGold)" opacity={0.55} />
      <circle cx={0} cy={0} r={r * 1.1} fill="url(#glowGold)" opacity={0.9} />
      {ray(r * 1.5, r * 0.11, 0)}{ray(r * 1.5, r * 0.11, 90)}{ray(r * 0.85, r * 0.08, 45)}{ray(r * 0.85, r * 0.08, -45)}
      <circle cx={0} cy={0} r={r * 0.2} fill="#ffffff" />
    </g>
  );
};

/** Ángel como luz pura: orbe, alas de plumas redondeadas y rayos suaves. Sin rostro. */
export const AngelLight: React.FC<{ x: number; y: number; s?: number; f: number; soft?: number; a?: number }> = ({ x, y, s = 1, f, soft = 0, a = 1 }) => {
  const wing = (d: number) => (
    <g transform={`scale(${d} 1)`}>
      {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={46 + i * 22} cy={-14 + i * 15 + 3 * Math.sin(f * 0.07 + i)} rx={70 - i * 7} ry={17} fill={CREAM} opacity={0.92 - i * 0.07} transform={`rotate(${-28 + i * 14} ${46 + i * 22} ${-14 + i * 15})`} />)}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={a}>
      <circle cx={0} cy={0} r={300} fill="url(#glowGold)" opacity={0.5 - 0.15 * soft} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M0,0 L${-10},-420 L10,-420 Z`} transform={`rotate(${i * 30 + f * 0.1})`} fill="#fff6d0" opacity={(0.1 + 0.05 * Math.sin(f * 0.05 + i)) * (1 - 0.4 * soft)} />)}
      {wing(1)}{wing(-1)}
      <circle cx={0} cy={0} r={56} fill="url(#glowGold)" />
      <circle cx={0} cy={0} r={30} fill="#fff6d0" />
      <path d="M-18,22 Q0,130 18,22 Z" fill={CREAM} opacity={0.9} />
    </g>
  );
};

export const Manger: React.FC<{ x: number; y: number; s?: number; f: number; glow?: number }> = ({ x, y, s = 1, f, glow = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-70} r={170} fill="url(#glowGold)" opacity={0.65 * glow} />
    <path d="M-72,-6 L-52,34 M72,-6 L52,34 M-72,34 L-52,-6 M72,34 L52,-6" stroke="#5d431d" strokeWidth={9} strokeLinecap="round" transform="translate(0 0)" />
    <path d="M-86,-40 L86,-40 L68,6 L-68,6 Z" fill={WOOD} stroke="#4a3515" strokeWidth={3} strokeLinejoin="round" />
    {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${-72 + i * 14.5},-40 q${(i % 2 ? 6 : -6)},-14 ${(i % 3 - 1) * 8},-22`} stroke={HAY} strokeWidth={4} strokeLinecap="round" fill="none" />)}
    <ellipse cx={0} cy={-52} rx={52} ry={20} fill={CREAM} stroke="#d9cdb0" strokeWidth={2} />
    <path d="M-40,-56 Q0,-44 40,-56" fill="none" stroke="#d9cdb0" strokeWidth={2.5} />
    <circle cx={0} cy={-84 + 2 * Math.sin(f * 0.07)} r={46} fill="url(#glowGold)" opacity={0.9 * glow} />
  </g>
);

export const Town: React.FC<{ x: number; y: number; s?: number; f?: number; win?: number; col?: string }> = ({ x, y, s = 1, f = 0, win = 1, col = "#1b3566" }) => {
  const r = rnd(41);
  const hs = [[-300, 110, 90], [-215, 80, 120], [-135, 130, 100], [-45, 95, 150], [50, 120, 110], [140, 90, 130], [225, 110, 95], [310, 85, 115]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {hs.map(([hx, w, h], i) => (
        <g key={i}>
          <rect x={hx - w / 2} y={-h} width={w} height={h} rx={10} fill={col} stroke="#2a4a8a" strokeWidth={2} />
          <rect x={hx - w / 2 - 4} y={-h - 8} width={w + 8} height={10} rx={5} fill="#2a4a8a" />
          {[0, 1].map((j) => <path key={j} d={`M${hx - 16 + j * 22},${-h * 0.5} v-16 q8,-12 16,0 v16 Z`} fill="#f4de9a" opacity={win * (0.6 + 0.4 * Math.sin(f * 0.04 + i * 2 + j + r()))} />)}
        </g>
      ))}
    </g>
  );
};

export const Stable: React.FC<{ x: number; y: number; s?: number; f: number; glow?: number }> = ({ x, y, s = 1, f, glow = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-80} r={240} fill="url(#glowGold)" opacity={0.5 * glow} />
    <path d="M-170,0 Q-176,-190 0,-210 Q176,-190 170,0 Z" fill="#3a2e22" stroke="#5d431d" strokeWidth={5} />
    <path d="M-118,0 Q-122,-140 0,-156 Q122,-140 118,0 Z" fill="#f4de9a" opacity={0.9 * glow} />
    <path d="M-118,0 Q-122,-140 0,-156 Q122,-140 118,0 Z" fill="url(#glowGold)" opacity={0.7 * glow} />
    <Manger x={0} y={-4} s={0.8} f={f} glow={glow} />
  </g>
);

export const Dove: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const fl = Math.sin(f * 0.22);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={0} r={80} fill="url(#glowGold)" opacity={0.4} />
      <ellipse cx={0} cy={0} rx={34} ry={15} fill={CREAM} />
      <circle cx={32} cy={-8} r={10} fill={CREAM} /><path d="M41,-8 l9,3 l-9,3 Z" fill="#e7c25a" />
      <path d="M-30,2 L-60,-2 L-30,10 Z" fill={CREAM} />
      <path d={`M-6,-6 Q-20,${-46 - 22 * fl} -44,${-52 - 16 * fl} Q-24,${-24} 6,-4 Z`} fill="#ffffff" stroke="#d9cdb0" strokeWidth={2} />
      <path d="M44,2 q16,10 26,0" fill="none" stroke="#9fc27a" strokeWidth={3} strokeLinecap="round" /><circle cx={56} cy={6} r={3} fill="#9fc27a" />
    </g>
  );
};

export const Heart: React.FC<{ x: number; y: number; s?: number; fill?: string }> = ({ x, y, s = 1, fill = C.lgold }) => (
  <path d="M0,10 C-26,-8 -22,-30 -8,-28 C-2,-27 0,-22 0,-20 C0,-22 2,-27 8,-28 C22,-30 26,-8 0,10 Z" transform={`translate(${x} ${y}) scale(${s})`} fill={fill} />
);

export const Cursor: React.FC<{ x: number; y: number; s?: number; press?: number }> = ({ x, y, s = 1, press = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * (1 - 0.1 * press)})`}>
    {press > 0 && <circle cx={0} cy={0} r={20 + 60 * press} fill="none" stroke={C.lgold} strokeWidth={4} opacity={1 - press} />}
    <path d="M0,0 L0,66 L17,50 L30,80 L44,74 L31,45 L54,45 Z" fill="#ffffff" stroke="#0b1c46" strokeWidth={4} strokeLinejoin="round" />
  </g>
);

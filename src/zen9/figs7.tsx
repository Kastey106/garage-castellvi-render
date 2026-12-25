import React from "react";
import { C, clamp, rnd, FONT } from "../zen/art";

const HEART = "M0,16 C-16,2 -17,-14 -7,-15 C-3,-15 0,-11 0,-8 C0,-11 3,-15 7,-15 C17,-14 16,2 0,16 Z";
// Higuera sagrada: tronco ancho, copa de hojas en forma de corazon que se mecen
export const BodhiTree: React.FC<{ x: number; y: number; s?: number; f: number; glow?: number; dark?: string; mid?: string; light?: string }> = ({ x, y, s = 1, f, glow = 0, dark = "#0b1c46", mid = "#16306b", light = "#2a509a" }) => {
  const r = rnd(11), leaves: React.ReactNode[] = [];
  for (let i = 0; i < 150; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 1;
    const lx = Math.cos(a) * d * 330, ly = -560 - Math.sin(a) * d * 210 + 40 * d * d;
    const sz = 0.9 + r() * 0.9, rot = (r() - 0.5) * 120, ph = r() * 6.28, col = [dark, mid, light][Math.floor(r() * 3)];
    leaves.push(<path key={i} d={HEART} fill={col} opacity={0.96} transform={`translate(${lx} ${ly}) rotate(${rot + 9 * Math.sin(f * 0.05 + ph)}) scale(${sz * 1.6})`} />);
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0 && <ellipse cx={0} cy={-560} rx={420} ry={300} fill="url(#glowGold)" opacity={0.35 * glow} />}
      <path d="M-70,0 C-60,-130 -40,-260 -26,-440 C-60,-500 -170,-540 -250,-560 C-150,-540 -60,-500 -10,-470 C30,-500 110,-540 230,-540 C110,-520 40,-480 24,-430 C40,-260 60,-130 74,0 Z" fill={dark} stroke="#06102a" strokeWidth={4} />
      <path d="M-30,-20 C-24,-150 -14,-300 -8,-440" stroke={mid} strokeWidth={10} fill="none" opacity={0.6} />
      {leaves}
    </g>
  );
};
// Demonios de Mara (siluetas con cuernos y ojos palidos)
export const Demon: React.FC<{ x: number; y: number; s?: number; f: number; seed?: number; alpha?: number; flip?: boolean; color?: string }> = ({ x, y, s = 1, f, seed = 1, alpha = 1, flip, color = "#1a1240" }) => {
  const r = rnd(seed * 7 + 3), h = 190 + r() * 110, w = 70 + r() * 40, horn = 30 + r() * 28, bob = 6 * Math.sin(f * 0.09 + seed);
  return (
    <g opacity={alpha} transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s})`}>
      <path d={`M${-w},0 C${-w * 1.1},${-h * 0.5} ${-w * 0.5},${-h * 0.85} 0,${-h} C${w * 0.5},${-h * 0.85} ${w * 1.1},${-h * 0.5} ${w},0 Z`} fill={color} stroke="#0a0820" strokeWidth={3} />
      <path d={`M${-w * 0.45},${-h * 0.9} Q${-w * 0.9},${-h - horn} ${-w * 0.5},${-h - horn * 1.4}`} fill="none" stroke="#0a0820" strokeWidth={11} strokeLinecap="round" />
      <path d={`M${w * 0.45},${-h * 0.9} Q${w * 0.9},${-h - horn} ${w * 0.5},${-h - horn * 1.4}`} fill="none" stroke="#0a0820" strokeWidth={11} strokeLinecap="round" />
      <ellipse cx={-w * 0.22} cy={-h * 0.78} rx={7} ry={4.5} fill="#e8e3ff" /><ellipse cx={w * 0.22} cy={-h * 0.78} rx={7} ry={4.5} fill="#e8e3ff" />
      <path d={`M${w * 0.9},${-h * 0.4} L${w * 1.5},${-h * 1.2}`} stroke="#0a0820" strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};
// Hija de Mara: figura elegante, cae y se desvanece
export const Daughter: React.FC<{ x: number; y: number; s?: number; f: number; alpha?: number; tint?: string }> = ({ x, y, s = 1, f, alpha = 1, tint = "#6b5bd1" }) => (
  <g opacity={alpha} transform={`translate(${x} ${y + 5 * Math.sin(f * 0.07 + x)}) scale(${s})`}>
    <path d="M0,-210 C-60,-120 -90,-40 -70,0 L70,0 C90,-40 60,-120 0,-210 Z" fill={tint} opacity={0.8} stroke="#2a2170" strokeWidth={3} />
    <circle cx={0} cy={-232} r={26} fill="#e6bd96" stroke="#2a2170" strokeWidth={3} />
    <path d="M-28,-236 Q0,-270 28,-236 L34,-190 Q0,-210 -34,-190 Z" fill="#1a1240" />
    <path d="M-50,-110 Q-110,-150 -120,-210 M50,-110 Q110,-150 120,-210" fill="none" stroke={tint} strokeWidth={9} strokeLinecap="round" opacity={0.8} />
  </g>
);
// Monje con la mano tocando la tierra (bhumisparsa): se superpone a Monk pose "sit"
export const EarthHand: React.FC<{ x: number; y: number; s?: number; robe?: string }> = ({ x, y, s = 1, robe = C.indigo }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M44,-172 Q104,-124 118,-22" fill="none" stroke={C.ink} strokeWidth={30} strokeLinecap="round" />
    <path d="M44,-172 Q104,-124 118,-22" fill="none" stroke={robe} strokeWidth={23} strokeLinecap="round" />
    <circle cx={118} cy={-14} r={14} fill={C.skin} stroke={C.ink} strokeWidth={3.2} />
  </g>
);
export const Ripples: React.FC<{ x: number; y: number; p: number; n?: number; color?: string }> = ({ x, y, p, n = 4, color = C.lgold }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const q = clamp(p * 1.6 - i * 0.22); if (q <= 0 || q >= 1) return null;
    return <ellipse key={i} cx={x} cy={y} rx={30 + q * 620} ry={8 + q * 120} fill="none" stroke={color} strokeWidth={5 * (1 - q) + 1} opacity={0.85 * (1 - q)} />;
  })}</g>
);
// Rayos de luz radiales
export const Rays: React.FC<{ x: number; y: number; f: number; amount: number; n?: number; len?: number }> = ({ x, y, f, amount, n = 18, len = 1400 }) => {
  if (amount <= 0.01) return null;
  return (
    <g opacity={0.35 * amount} transform={`translate(${x} ${y}) rotate(${f * 0.04})`}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2, w = 0.045 + 0.02 * Math.sin(i * 2.3);
        return <path key={i} d={`M0,0 L${Math.cos(a - w) * len},${Math.sin(a - w) * len} L${Math.cos(a + w) * len},${Math.sin(a + w) * len} Z`} fill="#fff3c4" opacity={0.55} />;
      })}
    </g>
  );
};
// Luciernagas
export const Fireflies: React.FC<{ f: number; n?: number; seed?: number; y0?: number; y1?: number; color?: string }> = ({ f, n = 22, seed = 5, y0 = 500, y1 = 1100, color = "#f4de9a" }) => {
  const r = rnd(seed);
  return <g>{Array.from({ length: n }, (_, i) => {
    const bx = r() * 720, by = y0 + r() * (y1 - y0), ph = r() * 6.28, sp = 0.01 + r() * 0.02;
    const x = bx + 26 * Math.sin(f * sp + ph), y = by + 18 * Math.cos(f * sp * 1.3 + ph), a = 0.25 + 0.75 * Math.max(0, Math.sin(f * 0.05 + ph * 3));
    return <g key={i} opacity={a}><circle cx={x} cy={y} r={9} fill={color} opacity={0.25} /><circle cx={x} cy={y} r={2.6} fill="#fff8d6" /></g>;
  })}</g>;
};
// Puntos de luz que nacen y se apagan (nacer y morir)
export const LifeLights: React.FC<{ f: number; n?: number; seed?: number; amount?: number }> = ({ f, n = 60, seed = 8, amount = 1 }) => {
  const r = rnd(seed);
  return <g opacity={amount}>{Array.from({ length: n }, (_, i) => {
    const x = 40 + r() * 640, y = 380 + r() * 700, per = 70 + r() * 90, ph = r() * per, q = ((f + ph) % per) / per, a = Math.sin(q * Math.PI);
    return <g key={i} opacity={a}><circle cx={x} cy={y - q * 40} r={11 * a + 3} fill="url(#glowGold)" opacity={0.7} /><circle cx={x} cy={y - q * 40} r={2.6} fill="#fff8d6" /></g>;
  })}</g>;
};
// Arco de monjes translucidos (vidas pasadas)
export const PastLives: React.FC<{ x: number; y: number; f: number; p: number; Monk: React.ComponentType<any> }> = ({ x, y, f, p, Monk }) => (
  <g>{Array.from({ length: 9 }, (_, i) => {
    const q = clamp(p * 1.4 - i * 0.07); if (q <= 0) return null;
    const side = i % 2 ? 1 : -1, k = Math.ceil(i / 2) + 0.4, px = x + side * (150 + k * 78), sc = Math.max(0.3, 0.85 - k * 0.1), py = y - k * 22;
    return <g key={i} opacity={q * (0.7 - k * 0.07)}><Monk x={px} y={py} s={sc} f={f + i * 7} pose="sit" robe="#2a509a" aura={0.4} breath={1} /></g>;
  })}</g>
);
export const Vignette: React.FC<{ a?: number }> = ({ a = 0.35 }) => (
  <g pointerEvents="none"><defs><radialGradient id="vigr" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#050d24" stopOpacity="0" /><stop offset="1" stopColor="#050d24" stopOpacity="1" /></radialGradient></defs><rect x={-100} y={-100} width={920} height={1480} fill="url(#vigr)" opacity={a} /></g>
);
export { FONT };

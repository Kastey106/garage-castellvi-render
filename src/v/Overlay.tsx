// The quiz layer drawn over the 3D picture (720 x 1280 SVG, same plum ink as the cast): round progress dots,
// the "?" bubble with its countdown ring, the answer icons, the comment bubble, the follow badge and the loop hint.
// Symbols only, no words. Kept out of the right-hand button column and the bottom quarter (Shorts UI).
import React from "react";
import { useCurrentFrame } from "remotion";
import { FPS, W, clamp01, easeOut } from "./story";
import { toOld } from "./warp";

const INK = "#241726", CREAM = "#fffaf0";
const CX = 330, CY = 330;            // bubble / icon centre
const pop = (t: number, t0: number, t1: number) => {
  // elastic in over 0.3 s, quick shrink over the last 0.2 s
  if (t < t0 || t > t1) return 0;
  const a = (t - t0) / 0.3, b = (t1 - t) / 0.2;
  const inS = a >= 1 ? 1 : 1.18 * Math.sin(a * Math.PI * 0.62) / Math.sin(Math.PI * 0.62);
  return Math.max(0, Math.min(inS, b >= 1 ? 1 : easeOut(b)));
};
const G: React.FC<{ s: number; x?: number; y?: number; rot?: number; children: React.ReactNode }> = ({ s, x = CX, y = CY, rot = 0, children }) =>
  s <= 0.001 ? null : <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>{children}</g>;

// ---------- drawings (centred on 0,0, ~200 px tall) ----------
const Bubble: React.FC<{ ring: number }> = ({ ring }) => (
  <>
    <path d="M -40 92 L -78 150 L 8 100 Z" fill={CREAM} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <circle r={112} fill={CREAM} stroke={INK} strokeWidth={10} />
    <path d="M -10 96 L 30 96" stroke={CREAM} strokeWidth={14} />
    {ring > 0 && <circle r={128} fill="none" stroke="#ffb21a" strokeWidth={14} strokeLinecap="round"
      strokeDasharray={`${2 * Math.PI * 128 * ring} 2000`} transform="rotate(-90)" />}
    <text x={0} y={46} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} fontSize={150} fill="#d8443a" stroke={INK} strokeWidth={8} paintOrder="stroke">?</text>
  </>
);
const Disc: React.FC<{ fill?: string; children: React.ReactNode }> = ({ fill = CREAM, children }) => (
  <><circle r={112} fill={fill} stroke={INK} strokeWidth={10} />{children}</>
);
const drop = (x: number, y: number, s: number, fill: string) =>
  <path d={`M ${x} ${y - 60 * s} C ${x + 34 * s} ${y - 14 * s}, ${x + 42 * s} ${y + 8 * s}, ${x + 42 * s} ${y + 22 * s} A ${42 * s} ${42 * s} 0 1 1 ${x - 42 * s} ${y + 22 * s} C ${x - 42 * s} ${y + 8 * s}, ${x - 34 * s} ${y - 14 * s}, ${x} ${y - 60 * s} Z`}
    fill={fill} stroke={INK} strokeWidth={9} strokeLinejoin="round" />;
const Fuel = () => <Disc>{drop(-44, 10, 0.75, "#f0b429")}{drop(40, -18, 0.9, "#f0b429")}{drop(20, 58, 0.55, "#f0b429")}
  <path d="M 52 40 h 34 M 69 23 v 34" stroke={INK} strokeWidth={12} strokeLinecap="round" /></Disc>;
const Oil = () => (
  <Disc>
    <path d="M -70 30 L -70 -10 Q -70 -24 -56 -24 L 6 -24 L 30 -44 L 40 -36 L 22 -14 L 22 30 Z" fill="#2f2b36" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M 22 -8 L 86 -42 L 92 -34 L 30 6 Z" fill="#2f2b36" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -46 -24 L -46 -40 L -22 -40 L -22 -24" fill="none" stroke={INK} strokeWidth={9} />
    {drop(88, 6, 0.32, "#d49a1a")}
    <rect x={-80} y={30} width={112} height={14} rx={6} fill={INK} />
  </Disc>
);
const Water = () => <Disc>{drop(-18, 8, 1.0, "#8fd0f5")}<path d="M 30 30 l 22 22 l 44 -52" fill="none" stroke="#2fa35a" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" /></Disc>;
const Coolant = () => (
  <Disc>
    <rect x={-14} y={-78} width={28} height={92} rx={14} fill={CREAM} stroke={INK} strokeWidth={9} />
    <rect x={-6} y={-40} width={12} height={54} fill="#d8443a" />
    <circle cx={0} cy={28} r={24} fill="#d8443a" stroke={INK} strokeWidth={9} />
    {[-50, 50].map((x) => <path key={x} d={`M ${x - 22} ${-30} l 16 0 M ${x - 22} ${-6} l 16 0`} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
    <path d="M -80 72 q 20 -16 40 0 t 40 0 t 40 0 t 40 0" fill="none" stroke="#2f7de1" strokeWidth={10} strokeLinecap="round" />
  </Disc>
);
const Warn = () => (
  <>
    <path d="M 0 -70 L 72 56 L -72 56 Z" fill="#ffd23a" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 0 -26 L 0 16" stroke={INK} strokeWidth={14} strokeLinecap="round" /><circle cy={36} r={8} fill={INK} />
  </>
);
const Snow = () => (
  <Disc fill="#dff1ff">
    {[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M 0 -70 L 0 70 M -18 -52 L 0 -36 L 18 -52 M -18 52 L 0 36 L 18 52" fill="none" stroke="#2f7de1" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g>)}
  </Disc>
);
const SMOKE_COL = ["#3b3742", "#93a9d8", "#f3f4f8", "#ffffff"];
const Comment = () => (
  <>
    <path d="M -150 -90 Q -150 -120 -120 -120 L 120 -120 Q 150 -120 150 -90 L 150 40 Q 150 70 120 70 L -40 70 L -90 120 L -80 70 L -120 70 Q -150 70 -150 40 Z" fill={CREAM} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {SMOKE_COL.map((c, i) => <circle key={i} cx={-96 + i * 64} cy={-28} r={24} fill={c} stroke={INK} strokeWidth={7} />)}
    <text x={0} y={52} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} fontSize={64} fill="#d8443a" stroke={INK} strokeWidth={5} paintOrder="stroke">?</text>
  </>
);
const Badge = () => (
  <Disc fill="#2f5fa8">
    <g transform="rotate(-40)"><rect x={-11} y={-60} width={22} height={100} fill={CREAM} stroke={INK} strokeWidth={7} />
      <circle cy={-66} r={30} fill={CREAM} stroke={INK} strokeWidth={7} /><rect x={-10} y={-104} width={20} height={36} fill="#2f5fa8" />
      <circle cy={50} r={18} fill={CREAM} stroke={INK} strokeWidth={7} /></g>
    <circle cx={74} cy={-74} r={34} fill="#d8443a" stroke={INK} strokeWidth={8} />
    <path d="M 74 -92 v 36 M 56 -74 h 36" stroke={CREAM} strokeWidth={10} strokeLinecap="round" />
  </Disc>
);

// ---------- timing ----------
type Round = { q: number; cd: [number, number]; rev: number; end: number; icon: React.FC; warn?: number };
const ROUNDS: Round[] = [
  { q: W.quePasa, cd: [W.cd1, W.esta1], rev: W.esta1, end: 14.25, icon: Fuel },
  { q: W.yEste2, cd: [W.cd2, W.esta2], rev: W.esta2, end: 20.15, icon: Oil, warn: W.grave2 },
  { q: W.yEste3, cd: [W.cd3, W.tranquilo], rev: W.tranquilo, end: 29.3, icon: Water },
  { q: W.denso, cd: [W.cd4, 33.53], rev: W.refri, end: 36.1, icon: Coolant, warn: W.refri + 0.25 },
];
const DOTS = ["#3b3742", "#93a9d8", "#eceef4", "#ffffff"];

export const Overlay: React.FC = () => {
  const t = toOld(useCurrentFrame()) / FPS;
  const els: React.ReactNode[] = [];
  // progress dots: rounds 1..4
  if (t > 8.85 && t < 36.1) {
    const cur = ROUNDS.findIndex((r) => t < r.end);
    const a = clamp01((t - 8.85) / 0.25) * clamp01((36.1 - t) / 0.2);
    els.push(<g key="dots" opacity={a}>{DOTS.map((c, i) => {
      const done = i < cur, now = i === cur, s = now ? 1 + 0.12 * Math.sin(t * 8) : 1;
      return <circle key={i} cx={240 + i * 80} cy={120} r={22 * s} fill={done || now ? c : "rgba(255,255,255,0.25)"} stroke={INK} strokeWidth={now ? 9 : 6} />;
    })}</g>);
  }
  for (const [i, r] of ROUNDS.entries()) {
    const ring = t < r.cd[0] ? 1 : 1 - clamp01((t - r.cd[0]) / (r.cd[1] - r.cd[0]));
    els.push(<G key={"q" + i} s={pop(t, r.q, r.rev - 0.02)}><Bubble ring={ring} /></G>);
    const Ic = r.icon;
    els.push(<G key={"a" + i} s={pop(t, r.rev, r.end)}><Ic /></G>);
    if (r.warn) els.push(<G key={"w" + i} s={0.75 * pop(t, r.warn, r.end)} x={CX + 120} y={CY + 100} rot={8 * Math.sin(t * 20) * Math.exp(-(t - r.warn) * 4)}><Warn /></G>);
  }
  els.push(<G key="snow" s={0.7 * pop(t, W.frio - 0.05, W.yEste3 - 0.05)}><Snow /></G>);
  els.push(<G key="comment" s={pop(t, W.deQue, 40.5)} y={300}><Comment /></G>);
  els.push(<G key="badge" s={pop(t, W.sigueme, 46.6)} y={300}><Badge /></G>);
  els.push(<G key="loop" s={0.62 * pop(t, W.este - 0.2, 49.05)} x={CX} y={300}><Oil /></G>);
  return <svg width={720} height={1280} viewBox="0 0 720 1280" style={{ position: "absolute", inset: 0 }}>{els}</svg>;
};

// The quiz layer drawn over the 3D picture (720 x 1280 SVG, same plum ink as the cast): power-off bolt, 72 h clock,
// three progress dots, phone without signal, card refused, the "?" bubble with its countdown ring, water bottle and the
// 12 bottles of a family, radio with waves, fridge / freezer with their hours, cash, comment bubble, torch, follow badge.
// Symbols and short numbers only. Kept out of the right-hand button column and the bottom quarter (Shorts UI).
import React from "react";
import { useCurrentFrame } from "remotion";
import { FPS, W, clamp01, easeOut } from "./story";
import { toOld } from "./warp";

const INK = "#241726", CREAM = "#fffaf0", RED = "#d8443a", GREEN = "#2fa35a", AMBER = "#ffb21a", BLUE = "#2f7de1", WATER = "#8fd0f5";
const CX = 330, CY = 340;
const pop = (t: number, t0: number, t1: number) => {
  if (t < t0 || t > t1) return 0;
  const a = (t - t0) / 0.3, b = (t1 - t) / 0.2;
  const inS = a >= 1 ? 1 : 1.18 * Math.sin(a * Math.PI * 0.62) / Math.sin(Math.PI * 0.62);
  return Math.max(0, Math.min(inS, b >= 1 ? 1 : easeOut(b)));
};
const G: React.FC<{ s: number; x?: number; y?: number; rot?: number; children: React.ReactNode }> = ({ s, x = CX, y = CY, rot = 0, children }) =>
  s <= 0.001 ? null : <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>{children}</g>;
const Disc: React.FC<{ fill?: string; children?: React.ReactNode }> = ({ fill = CREAM, children }) => (
  <><circle r={112} fill={fill} stroke={INK} strokeWidth={10} />{children}</>
);
const txt = (s: string, size: number, fill: string, y = size * 0.36, x = 0) =>
  <text x={x} y={y} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} fontSize={size} fill={fill} stroke={INK} strokeWidth={size / 14} paintOrder="stroke">{s}</text>;

// ---------- drawings (centred on 0,0, ~220 px) ----------
const Cross: React.FC = () => (
  <g><path d="M -90 -90 L 90 90 M 90 -90 L -90 90" stroke={INK} strokeWidth={46} strokeLinecap="round" />
    <path d="M -90 -90 L 90 90 M 90 -90 L -90 90" stroke={RED} strokeWidth={30} strokeLinecap="round" /></g>
);
const Tick: React.FC = () => (
  <g><path d="M -60 0 L -16 44 L 70 -50" fill="none" stroke={INK} strokeWidth={44} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M -60 0 L -16 44 L 70 -50" fill="none" stroke={GREEN} strokeWidth={28} strokeLinecap="round" strokeLinejoin="round" /></g>
);
/** lightning bolt in a dark disc; crossed out when off */
const Bolt: React.FC<{ off: boolean }> = ({ off }) => (
  <Disc fill={off ? "#3a3d4a" : "#fff3b0"}>
    <path d="M 18 -92 L -52 12 L -4 12 L -22 92 L 54 -18 L 6 -18 Z" fill={off ? "#6b6f80" : AMBER} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {off && <g transform="scale(0.85)"><Cross /></g>}
  </Disc>
);
/** clock face with the hand sweeping round; "72h" under it */
const Clock72: React.FC<{ k: number }> = ({ k }) => (
  <g>
    <Disc>
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M ${Math.sin(a) * 82} ${-Math.cos(a) * 82} L ${Math.sin(a) * 96} ${-Math.cos(a) * 96}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />; })}
      <path d={`M 0 0 L 0 -72 A 72 72 0 ${k > 0.5 ? 1 : 0} 1 ${Math.sin(Math.PI * 2 * k) * 72} ${-Math.cos(Math.PI * 2 * k) * 72} Z`} fill="#ffd9a0" opacity={k > 0.01 ? 1 : 0} />
      <path d={`M 0 0 L ${Math.sin(Math.PI * 2 * k) * 64} ${-Math.cos(Math.PI * 2 * k) * 64}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <circle r={12} fill={INK} />
    </Disc>
    <g transform="translate(0 168)">{txt("72h", 96, AMBER)}</g>
  </g>
);
/** phone with the signal bars crossed out */
const Phone: React.FC = () => (
  <g>
    <rect x={-62} y={-112} width={124} height={224} rx={20} fill="#2f3140" stroke={INK} strokeWidth={10} />
    <rect x={-48} y={-92} width={96} height={168} rx={8} fill="#cfe3f2" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-34 + i * 20} y={20 - i * 22} width={14} height={22 + i * 22} rx={3} fill="#9aa2b8" stroke={INK} strokeWidth={4} />)}
    <g transform="translate(26 -40) scale(0.42)"><Cross /></g>
  </g>
);
/** bank card with a red cross */
const Card: React.FC = () => (
  <g>
    <rect x={-120} y={-76} width={240} height={152} rx={18} fill="#2f5fa8" stroke={INK} strokeWidth={10} />
    <rect x={-120} y={-44} width={240} height={30} fill={INK} />
    <rect x={-92} y={12} width={48} height={36} rx={6} fill="#e8c35a" stroke={INK} strokeWidth={6} />
    <g transform="translate(70 30) scale(0.48)"><Cross /></g>
  </g>
);
const Bubble: React.FC<{ ring: number }> = ({ ring }) => (
  <>
    <path d="M -40 92 L -78 150 L 8 100 Z" fill={CREAM} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <circle r={112} fill={CREAM} stroke={INK} strokeWidth={10} />
    <path d="M -10 96 L 30 96" stroke={CREAM} strokeWidth={14} />
    {ring > 0 && <circle r={128} fill="none" stroke={AMBER} strokeWidth={14} strokeLinecap="round"
      strokeDasharray={`${2 * Math.PI * 128 * ring} 2000`} transform="rotate(-90)" />}
    {txt("?", 150, RED, 52)}
  </>
);
/** one 1.5 L bottle, centred, ~200 px tall */
const bottle = (x: number, y: number, s: number, key?: string | number) => (
  <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-14} y={-100} width={28} height={18} rx={4} fill={BLUE} stroke={INK} strokeWidth={7} />
    <path d="M -14 -82 L -14 -66 Q -40 -50 -40 -20 L -40 86 Q -40 100 -26 100 L 26 100 Q 40 100 40 86 L 40 -20 Q 40 -50 14 -66 L 14 -82 Z" fill={WATER} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-40} y={4} width={80} height={36} fill={CREAM} stroke={INK} strokeWidth={6} />
    <path d="M -24 -30 L -24 -8" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" />
  </g>
);
const Bottle: React.FC = () => (
  <g><Disc>{bottle(-30, 0, 0.92)}</Disc><g transform="translate(62 20)">{txt("1,5L", 62, BLUE, 22)}</g></g>
);
/** 4 people x 3 days: 12 bottles appearing one by one (k 0..1), "18L" */
const Bottles: React.FC<{ k: number }> = ({ k }) => (
  <g>
    <rect x={-176} y={-150} width={352} height={300} rx={28} fill={CREAM} stroke={INK} strokeWidth={10} />
    {Array.from({ length: 12 }, (_, i) => {
      const r = Math.floor(i / 4), c = i % 4, s = clamp01(k * 12 - i);
      return s > 0 ? bottle(-120 + c * 80, -82 + r * 82, 0.36 * (0.6 + 0.4 * s), i) : null;
    })}
    <g transform="translate(0 205)">{txt("18L", 90, BLUE)}</g>
  </g>
);
/** battery radio; waves pulse with w (0..1) */
const Radio: React.FC<{ w: number }> = ({ w }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const a = clamp01(w * 3 - i) * (0.6 + 0.4 * Math.sin(w * 30 + i));
      return <g key={i} opacity={a}>
        <path d={`M ${-120 - i * 26} -70 Q ${-150 - i * 30} 0 ${-120 - i * 26} 70`} fill="none" stroke={AMBER} strokeWidth={12} strokeLinecap="round" />
        <path d={`M ${120 + i * 26} -70 Q ${150 + i * 30} 0 ${120 + i * 26} 70`} fill="none" stroke={AMBER} strokeWidth={12} strokeLinecap="round" />
      </g>;
    })}
    <path d="M -60 -66 L 70 -118" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <rect x={-110} y={-70} width={220} height={150} rx={22} fill="#c25a3a" stroke={INK} strokeWidth={10} />
    <circle cx={-46} cy={6} r={46} fill="#3a2a2a" stroke={INK} strokeWidth={8} />
    {[-20, 0, 20].map((d) => <path key={d} d={`M ${-80} ${6 + d} L ${-12} ${6 + d}`} stroke="#6b5a5a" strokeWidth={6} />)}
    <rect x={20} y={-40} width={68} height={34} rx={6} fill="#f0d98a" stroke={INK} strokeWidth={7} />
    <path d="M 40 -40 L 40 -6" stroke={RED} strokeWidth={5} />
    <circle cx={36} cy={38} r={14} fill={INK} /><circle cx={72} cy={38} r={14} fill={INK} />
  </g>
);
/** fridge (k 0..1 sweeps 4 hours on a little clock), "4h" */
const Fridge: React.FC<{ freezer?: boolean }> = ({ freezer }) => (
  <g>
    <rect x={-80} y={-130} width={160} height={260} rx={18} fill={freezer ? "#dff1ff" : "#f2f4f8"} stroke={INK} strokeWidth={10} />
    <path d={freezer ? "M -80 10 L 80 10" : "M -80 -40 L 80 -40"} stroke={INK} strokeWidth={9} />
    <rect x={52} y={freezer ? -100 : -100} width={12} height={46} rx={6} fill={INK} />
    <rect x={52} y={freezer ? 30 : -10} width={12} height={60} rx={6} fill={INK} />
    {freezer && [0, 60, 120].map((a) => <g key={a} transform={`translate(-14 -60) rotate(${a})`}><path d="M 0 -40 L 0 40 M -12 -28 L 0 -18 L 12 -28 M -12 28 L 0 18 L 12 28" fill="none" stroke={BLUE} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></g>)}
    <g transform="translate(118 -96) rotate(-12)">
      <rect x={-76} y={-46} width={152} height={92} rx={18} fill={freezer ? BLUE : AMBER} stroke={INK} strokeWidth={9} />
      {txt(freezer ? "48h" : "4h", 64, CREAM, 23)}
    </g>
  </g>
);
/** banknotes fanned out, a coin */
const Cash: React.FC = () => (
  <g>
    {[-16, 0, 16].map((r, i) => (
      <g key={i} transform={`rotate(${r}) translate(${(i - 1) * 14} ${-i * 6})`}>
        <rect x={-120} y={-62} width={240} height={124} rx={12} fill="#7fd36a" stroke={INK} strokeWidth={9} />
        <rect x={-100} y={-44} width={200} height={88} rx={8} fill="none" stroke="#3f8f3a" strokeWidth={6} />
        <circle r={30} fill="#5fb34e" stroke="#3f8f3a" strokeWidth={6} />
      </g>
    ))}
    <g transform="translate(110 70)"><circle r={44} fill="#f0c43a" stroke={INK} strokeWidth={9} /><circle r={28} fill="none" stroke="#c79a1a" strokeWidth={6} /></g>
  </g>
);
/** comment bubble: three answer dots and "?" */
const Comment: React.FC = () => (
  <>
    <path d="M -150 -90 Q -150 -120 -120 -120 L 120 -120 Q 150 -120 150 -90 L 150 40 Q 150 70 120 70 L -40 70 L -90 120 L -80 70 L -120 70 Q -150 70 -150 40 Z" fill={CREAM} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => <circle key={i} cx={-90 + i * 60} cy={-26} r={24} fill={[WATER, "#c25a3a", "#f2f4f8"][i]} stroke={INK} strokeWidth={7} />)}
    <g transform="translate(96 -26)">{txt("?", 110, RED, 38)}</g>
  </>
);
/** torch with its beam */
const Torch: React.FC = () => (
  <g transform="rotate(-20)">
    <path d="M 40 -34 L 190 -110 L 190 110 L 40 34 Z" fill="#fff3b0" opacity={0.85} />
    <rect x={-130} y={-26} width={130} height={52} rx={10} fill="#3a3d4a" stroke={INK} strokeWidth={10} />
    <path d="M 0 -26 L 44 -44 L 44 44 L 0 26 Z" fill="#56606e" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <rect x={-80} y={-34} width={26} height={14} rx={4} fill={RED} stroke={INK} strokeWidth={6} />
  </g>
);
const Badge: React.FC = () => (
  <Disc fill="#5f7a3a">
    <g transform="rotate(-40)"><rect x={-11} y={-60} width={22} height={100} fill={CREAM} stroke={INK} strokeWidth={7} />
      <circle cy={-66} r={30} fill={CREAM} stroke={INK} strokeWidth={7} /><rect x={-10} y={-104} width={20} height={36} fill="#5f7a3a" />
      <circle cy={50} r={18} fill={CREAM} stroke={INK} strokeWidth={7} /></g>
    <circle cx={74} cy={-74} r={34} fill={RED} stroke={INK} strokeWidth={8} />
    <path d="M 74 -92 v 36 M 56 -74 h 36" stroke={CREAM} strokeWidth={10} strokeLinecap="round" />
  </Disc>
);

// ---------- timing ----------
type Round = { q: number; cd: [number, number]; rev: number; end: number };
const ROUNDS: Round[] = [
  { q: W.p1, cd: [W.cd1, W.litro], rev: W.litro, end: 27.8 },
  { q: W.p2, cd: [W.cd2, W.con], rev: W.con, end: 37.2 },
  { q: W.p3, cd: [W.cd3, W.unas], rev: W.unas, end: 46.1 },
];
const DOTS = [WATER, "#c25a3a", "#f2f4f8"];
const DOTS_ON = W.tres0, DOTS_OFF = 49.15;

export const Overlay: React.FC = () => {
  const t = toOld(useCurrentFrame()) / FPS;
  const els: React.ReactNode[] = [];
  // hook: the power goes; 72 hours; three questions; fail one and you're out
  els.push(<G key="bolt" s={pop(t, W.luz - 0.05, W.setenta - 0.1)} rot={t > W.luz ? 4 * Math.sin(t * 22) * Math.exp(-(t - W.luz) * 3) : 0}><Bolt off={t >= W.luz + 0.1} /></G>);
  els.push(<G key="72" s={pop(t, W.setenta, W.tres0 - 0.05)}><Clock72 k={clamp01((t - W.setenta) / 1.4)} /></G>);
  els.push(<G key="x0" s={0.9 * pop(t, W.no, 11.5)} rot={-6}><Cross /></G>);
  if (t > DOTS_ON - 0.1 && t < DOTS_OFF + 0.25) {
    const cur = ROUNDS.findIndex((r) => t < r.end);
    els.push(<g key="dots">{DOTS.map((c, i) => {
      const active = t >= W.p1;
      const done = active && (cur < 0 || i < cur), now = active && i === cur;
      const s = pop(t, DOTS_ON + i * 0.14, DOTS_OFF) * (now ? 1.12 + 0.05 * Math.sin(t * 8) : 1);
      if (s <= 0.001) return null;
      return <g key={i} transform={`translate(${210 + i * 110} 130) scale(${s})`}>
        <circle r={36} fill={done || now ? c : "rgba(255,255,255,0.35)"} stroke={INK} strokeWidth={now ? 10 : 7} />
        {done && <g transform="scale(0.32)"><Tick /></g>}
      </g>;
    })}</g>);
  }
  // no signal, no card
  els.push(<G key="ph" s={pop(t, W.movil - 0.1, 17.1)} x={CX - 90}><Phone /></G>);
  els.push(<G key="cd" s={0.9 * pop(t, W.tarjetas, 17.1)} x={CX + 110} y={CY + 40} rot={8}><Card /></G>);
  // the three questions
  for (const [i, r] of ROUNDS.entries()) {
    const ring = t < r.cd[0] ? 1 : 1 - clamp01((t - r.cd[0]) / (r.cd[1] - r.cd[0]));
    els.push(<G key={"q" + i} s={pop(t, r.q, r.rev - 0.02)}><Bubble ring={ring} /></G>);
  }
  // answers
  els.push(<G key="a1" s={pop(t, W.litro, W.dieciocho - 0.05)}><Bottle /></G>);
  els.push(<G key="a1b" s={pop(t, W.dieciocho - 0.05, 27.8)} y={CY - 70}><Bottles k={clamp01((t - W.dieciocho) / 1.1)} /></G>);
  els.push(<G key="a2" s={pop(t, W.con + 0.15, 37.2)}><Radio w={clamp01((t - W.radio) / 1.2) * (t > W.muchos ? 1 : 0.7) + (t > W.muchos ? 0 : 0)} /></G>);
  els.push(<G key="a3" s={pop(t, W.unas, W.congelador - 0.05)}><Fridge /></G>);
  els.push(<G key="a3b" s={pop(t, W.congelador, 46.1)}><Fridge freezer /></G>);
  // twist: cash
  els.push(<G key="cash" s={pop(t, W.dinero - 0.05, 49.15)} rot={t > W.efectivo ? 5 * Math.sin(t * 18) * Math.exp(-(t - W.efectivo) * 3) : 0}><Cash /></G>);
  // comments, share (torch), follow
  els.push(<G key="cm" s={pop(t, W.cuantas, 51.55)} y={300}><Comment /></G>);
  els.push(<G key="tor" s={0.9 * pop(t, W.linterna, 54.25)} y={320}><Torch /></G>);
  els.push(<G key="bd" s={pop(t, W.sigueme, 56.25)} y={300}><Badge /></G>);
  return <svg width={720} height={1280} viewBox="0 0 720 1280" style={{ position: "absolute", inset: 0 }}>{els}</svg>;
};

// The step layer drawn over the 3D picture (720 x 1280 SVG, same plum ink as the cast): three numbered step discs,
// gauge with a red cross (the sidewall number is the maximum), sticker with a tick, cold clock, thermometer that
// drops, nail crossed out, worn tyre, fuel pump, calendar, suitcase, comment bubble, follow badge.
// Symbols and step numbers only. Kept out of the right-hand button column and the bottom quarter (Shorts UI).
import React from "react";
import { useCurrentFrame } from "remotion";
import { FPS, W, clamp01, easeOut, smooth } from "./story";
import { toOld } from "./warp";

const INK = "#241726", CREAM = "#fffaf0", RED = "#d8443a", GREEN = "#2fa35a", AMBER = "#ffb21a", BLUE = "#2f7de1";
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
const txt = (s: string, size: number, fill: string, y = size * 0.36) =>
  <text x={0} y={y} textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} fontSize={size} fill={fill} stroke={INK} strokeWidth={size / 14} paintOrder="stroke">{s}</text>;

// ---------- drawings (centred on 0,0, ~220 px) ----------
/** pressure gauge, needle swung into the red zone by k (0..1) */
const Gauge: React.FC<{ k: number }> = ({ k }) => {
  const arc = (a0: number, a1: number, col: string) => {
    const r = 78, p = (a: number) => `${Math.cos(a) * r} ${Math.sin(a) * r}`;
    return <path d={`M ${p(a0)} A ${r} ${r} 0 0 1 ${p(a1)}`} fill="none" stroke={col} strokeWidth={20} />;
  };
  const A0 = Math.PI * 0.8, SPAN = Math.PI * 1.4, a = A0 + SPAN * (0.25 + 0.7 * k);
  return (
    <Disc>
      {arc(A0, A0 + SPAN * 0.55, GREEN)}{arc(A0 + SPAN * 0.55, A0 + SPAN * 0.75, AMBER)}{arc(A0 + SPAN * 0.75, A0 + SPAN, RED)}
      <path d={`M 0 0 L ${Math.cos(a) * 70} ${Math.sin(a) * 70}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <circle r={16} fill={INK} />
      <rect x={-24} y={60} width={48} height={34} rx={8} fill="#3a3d4a" stroke={INK} strokeWidth={7} />
    </Disc>
  );
};
const Cross: React.FC = () => (
  <g><path d="M -90 -90 L 90 90 M 90 -90 L -90 90" stroke={INK} strokeWidth={46} strokeLinecap="round" />
    <path d="M -90 -90 L 90 90 M 90 -90 L -90 90" stroke={RED} strokeWidth={30} strokeLinecap="round" /></g>
);
const Tick: React.FC = () => (
  <g><path d="M -60 0 L -16 44 L 70 -50" fill="none" stroke={INK} strokeWidth={44} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M -60 0 L -16 44 L 70 -50" fill="none" stroke={GREEN} strokeWidth={28} strokeLinecap="round" strokeLinejoin="round" /></g>
);
/** the door-pillar sticker: yellow head band, tyre symbol, unreadable bars */
export const Sticker: React.FC = () => (
  <g>
    <rect x={-80} y={-110} width={160} height={220} rx={10} fill="#f6f3ea" stroke={INK} strokeWidth={10} />
    <rect x={-75} y={-105} width={150} height={40} fill="#e1a21a" />
    <path d="M -50 -40 C -62 -18 -60 4 -50 18 L 0 18 C 10 4 12 -18 0 -40" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={10} y={-40 + i * 22} width={56} height={9} fill={INK} />)}
    {[0, 1, 2].map((i) => <rect key={"b" + i} x={-60} y={44 + i * 20} width={120} height={8} fill={INK} />)}
  </g>
);
/** clock with a snowflake: measure cold, parked ~3 h (hand sweeps 3 hours over k) */
const Clock: React.FC<{ k: number }> = ({ k }) => (
  <Disc fill="#dff1ff">
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M ${Math.sin(a) * 82} ${-Math.cos(a) * 82} L ${Math.sin(a) * 96} ${-Math.cos(a) * 96}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />; })}
    <path d={`M 0 0 A 70 70 0 0 1 ${Math.sin(Math.PI * 0.5 * k) * 70} ${-Math.cos(Math.PI * 0.5 * k) * 70} L 0 0 Z`} fill="#9fd0ff" opacity={k > 0.01 ? 1 : 0} />
    <path d="M 0 0 L 0 -72" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <path d={`M 0 0 L ${Math.sin(Math.PI * 0.5 * k) * 52} ${-Math.cos(Math.PI * 0.5 * k) * 52}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <circle r={12} fill={INK} />
    <g transform="translate(74 -74) scale(0.42)">
      <circle r={70} fill={CREAM} stroke={INK} strokeWidth={14} />
      {[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M 0 -48 L 0 48 M -14 -34 L 0 -22 L 14 -34 M -14 34 L 0 22 L 14 34" fill="none" stroke={BLUE} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /></g>)}
    </g>
  </Disc>
);
/** thermometer whose column drops from warm (k=0) to cold (k=1) */
const Thermo: React.FC<{ k: number }> = ({ k }) => {
  const top = -70 + 110 * k, col = k < 0.5 ? RED : BLUE;
  return (
    <Disc>
      <rect x={-22} y={-92} width={44} height={140} rx={22} fill={CREAM} stroke={INK} strokeWidth={9} />
      <rect x={-11} y={top} width={22} height={60 - top} fill={col} />
      <circle cy={62} r={34} fill={col} stroke={INK} strokeWidth={9} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M 30 ${-66 + i * 30} l 20 0`} stroke={INK} strokeWidth={7} strokeLinecap="round" />)}
    </Disc>
  );
};
const Snow: React.FC = () => (
  <Disc fill="#dff1ff">
    {[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M 0 -70 L 0 70 M -18 -52 L 0 -36 L 18 -52 M -18 52 L 0 36 L 18 52" fill="none" stroke={BLUE} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g>)}
  </Disc>
);
const DownArrow: React.FC = () => (
  <path d="M -26 -70 L 26 -70 L 26 0 L 62 0 L 0 72 L -62 0 L -26 0 Z" fill={BLUE} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
);
const UpArrow: React.FC = () => <g transform="rotate(180)"><path d="M -26 -70 L 26 -70 L 26 0 L 62 0 L 0 72 L -62 0 L -26 0 Z" fill={RED} stroke={INK} strokeWidth={10} strokeLinejoin="round" /></g>;
const Nail: React.FC = () => (
  <Disc>
    <g transform="rotate(35)">
      <rect x={-40} y={-74} width={80} height={20} rx={6} fill="#b9bfcc" stroke={INK} strokeWidth={8} />
      <path d="M -10 -54 L 10 -54 L 10 40 L 0 70 L -10 40 Z" fill="#cfd3dc" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    </g>
  </Disc>
);
/** tyre cross-section, shoulders worn (red) */
const Worn: React.FC = () => (
  <Disc>
    <path d="M -74 -30 Q -82 30 -60 52 L 60 52 Q 82 30 74 -30 L 50 -50 L -50 -50 Z" fill="#2f2b36" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    {[-30, -10, 10, 30].map((x) => <rect key={x} x={x - 6} y={34} width={12} height={18} fill={CREAM} />)}
    <path d="M -74 30 Q -70 52 -56 56" fill="none" stroke={RED} strokeWidth={16} strokeLinecap="round" />
    <path d="M 74 30 Q 70 52 56 56" fill="none" stroke={RED} strokeWidth={16} strokeLinecap="round" />
  </Disc>
);
const Pump: React.FC = () => (
  <Disc>
    <rect x={-60} y={-70} width={80} height={130} rx={10} fill={RED} stroke={INK} strokeWidth={9} />
    <rect x={-46} y={-54} width={52} height={36} rx={6} fill={CREAM} stroke={INK} strokeWidth={7} />
    <rect x={-72} y={56} width={104} height={18} rx={6} fill={INK} />
    <path d="M 20 -40 L 52 -40 L 52 30 Q 52 44 64 40 L 64 -10" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
  </Disc>
);
const Calendar: React.FC = () => (
  <g>
    <rect x={-100} y={-90} width={200} height={190} rx={18} fill={CREAM} stroke={INK} strokeWidth={10} />
    <rect x={-100} y={-90} width={200} height={50} rx={18} fill={RED} stroke={INK} strokeWidth={10} />
    {[-50, 50].map((x) => <rect key={x} x={x - 9} y={-112} width={18} height={40} rx={8} fill={INK} />)}
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-78 + (i % 4) * 42} y={-22 + Math.floor(i / 4) * 38} width={28} height={24} rx={4} fill={i === 0 ? GREEN : "#d9d3c4"} />)}
  </g>
);
const Suitcase: React.FC = () => (
  <g>
    <path d="M -34 -60 L -34 -84 Q -34 -94 -24 -94 L 24 -94 Q 34 -94 34 -84 L 34 -60" fill="none" stroke={INK} strokeWidth={12} />
    <rect x={-100} y={-62} width={200} height={140} rx={18} fill="#e8743b" stroke={INK} strokeWidth={10} />
    <path d="M -50 -62 L -50 78 M 50 -62 L 50 78" stroke={INK} strokeWidth={9} />
  </g>
);
const Comment: React.FC = () => (
  <>
    <path d="M -150 -90 Q -150 -120 -120 -120 L 120 -120 Q 150 -120 150 -90 L 150 40 Q 150 70 120 70 L -40 70 L -90 120 L -80 70 L -120 70 Q -150 70 -150 40 Z" fill={CREAM} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <g transform="translate(-50 -26) scale(0.5)"><Calendar /></g>
    <g transform="translate(70 -26)">{txt("?", 120, RED, 40)}</g>
  </>
);
const Badge: React.FC = () => (
  <Disc fill="#56606e">
    <g transform="rotate(-40)"><rect x={-11} y={-60} width={22} height={100} fill={CREAM} stroke={INK} strokeWidth={7} />
      <circle cy={-66} r={30} fill={CREAM} stroke={INK} strokeWidth={7} /><rect x={-10} y={-104} width={20} height={36} fill="#56606e" />
      <circle cy={50} r={18} fill={CREAM} stroke={INK} strokeWidth={7} /></g>
    <circle cx={74} cy={-74} r={34} fill="#f08a24" stroke={INK} strokeWidth={8} />
    <path d="M 74 -92 v 36 M 56 -74 h 36" stroke={CREAM} strokeWidth={10} strokeLinecap="round" />
  </Disc>
);

// ---------- timing ----------
const STEPS = [W.uno, W.dos, W.tres];
const STEP_END = 31.25;

export const Overlay: React.FC = () => {
  const t = toOld(useCurrentFrame()) / FPS;
  const els: React.ReactNode[] = [];
  // hook + loop: the gauge in the red, crossed out on "no"
  const gk = smooth((t - 0.5) / 1.2);
  els.push(<G key="g0" s={pop(t, 0.25, 3.7)}><Gauge k={gk} /></G>);
  els.push(<G key="x0" s={0.9 * pop(t, W.no, 3.7)} rot={-6}><Cross /></G>);
  els.push(<G key="gL" s={0.85 * pop(t, W.numero2 - 0.25, 46.2)}><Gauge k={1} /></G>);
  // winter: snow, then the tyre losing air
  els.push(<G key="cold" s={pop(t, W.invierno, W.pierden - 0.05)}><Snow /></G>);
  els.push(<G key="down0" s={pop(t, W.pierden, 6.5)}><DownArrow /></G>);
  // three steps: numbered discs, then current step highlighted
  if (t > W.tres0 - 0.1 && t < STEP_END + 0.25) {
    const cur = t < W.uno ? -1 : STEPS.filter((s) => t >= s).length - 1;
    els.push(<g key="steps">{STEPS.map((_, i) => {
      const s = pop(t, W.tres0 + i * 0.14, STEP_END + 0.2) * (i === cur ? 1.12 + 0.05 * Math.sin(t * 8) : i < cur ? 0.85 : 1);
      if (s <= 0.001) return null;
      const fill = i === cur ? AMBER : i < cur ? GREEN : CREAM;
      return <g key={i} transform={`translate(${190 + i * 120} 130) scale(${s})`}><circle r={44} fill={fill} stroke={INK} strokeWidth={9} />{txt(String(i + 1), 58, CREAM, 21)}</g>;
    })}</g>);
  }
  // step 1
  els.push(<G key="g1" s={pop(t, W.numero1, 12.05)}><Gauge k={smooth((t - W.numero1) / 0.8)} /></G>);
  els.push(<G key="x1" s={0.9 * pop(t, W.maxima, 12.05)} rot={6}><Cross /></G>);
    els.push(<G key="t1" s={0.8 * pop(t, W.pegatina, 15.9)} x={CX} y={CY}><Tick /></G>);
  // step 2
  els.push(<G key="ck" s={pop(t, W.frio, 19.8)}><Clock k={smooth((t - W.parado) / 1.0)} /></G>);
  els.push(<G key="t2" s={0.7 * pop(t, W.horas, 19.8)} x={CX + 110} y={CY + 90}><Tick /></G>);
  // step 3
  els.push(<G key="th" s={pop(t, W.baja, W.sin - 0.05)}><Thermo k={smooth((t - W.veinte) / (W.cero + 0.4 - W.veinte))} /></G>);
  els.push(<G key="dn" s={0.6 * pop(t, W.pierde, W.sin - 0.05)} x={CX + 120} y={CY + 60}><DownArrow /></G>);
  els.push(<G key="nl" s={pop(t, W.sin, 26.85)}><Nail /></G>);
  els.push(<G key="xn" s={0.85 * pop(t, W.pinchazo + 0.1, 26.85)}><Cross /></G>);
  // low pressure costs
  els.push(<G key="wn" s={pop(t, W.lados, W.gasta2 - 0.05)}><Worn /></G>);
  els.push(<G key="pm" s={pop(t, W.gasta2, 31.2)}><Pump /></G>);
  els.push(<G key="up" s={0.6 * pop(t, W.mas, 31.2)} x={CX + 120} y={CY + 60}><UpArrow /></G>);
  // habit
  els.push(<G key="cal" s={pop(t, W.mirala, W.viaje - 0.05)}><Calendar /></G>);
  els.push(<G key="sc" s={pop(t, W.viaje, 34.5)}><Suitcase /></G>);
  // comments, follow
  els.push(<G key="cm" s={pop(t, W.cuando, 38.5)} y={300}><Comment /></G>);
  els.push(<G key="bd" s={pop(t, W.sigueme, 43.2)} y={300}><Badge /></G>);
  void clamp01;
  return <svg width={720} height={1280} viewBox="0 0 720 1280" style={{ position: "absolute", inset: 0 }}>{els}</svg>;
};

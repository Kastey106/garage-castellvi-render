// The info layer drawn over the 3D picture (720 x 1280 SVG, same plum ink as the cast): power-off bolt, 72 h clock,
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
const BLUE2 = "#2f5fa8";
const Calendar: React.FC<{ top: string; big: string; small?: string }> = ({ top, big, small }) => (
  <g>
    <rect x={-110} y={-110} width={220} height={220} rx={22} fill={CREAM} stroke={INK} strokeWidth={10} />
    <path d="M -110 -88 Q -110 -110 -88 -110 L 88 -110 Q 110 -110 110 -88 L 110 -50 L -110 -50 Z" fill={RED} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {[-60, 60].map((x) => <rect key={x} x={x - 8} y={-132} width={16} height={46} rx={8} fill={INK} />)}
    <g>{txt(top, 40, CREAM, -66 + 14)}</g>
    <g>{txt(big, small ? 96 : 110, INK, 50 + 4)}</g>
    {small && <g>{txt(small, 34, BLUE2, 98)}</g>}
  </g>
);
const Warn: React.FC<{ n?: string }> = ({ n }) => (
  <g>
    <path d="M 0 -118 L 118 88 L -118 88 Z" fill={AMBER} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {n ? <g>{txt(n, 110, INK, 66)}</g> : <><rect x={-9} y={-52} width={18} height={80} rx={9} fill={INK} /><circle cy={58} r={11} fill={INK} /></>}
  </g>
);
const Wrench: React.FC = () => (
  <Disc>
    <g transform="rotate(-45)">
      <rect x={-14} y={-20} width={28} height={110} rx={12} fill="#8d909c" stroke={INK} strokeWidth={9} />
      <path d="M -34 -86 L -34 -34 Q 0 -4 34 -34 L 34 -86 L 14 -86 L 14 -52 L -14 -52 L -14 -86 Z" fill="#8d909c" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    </g>
  </Disc>
);
/** road-style speed sign (red ring, no number) with "-15" */
const SpeedSign: React.FC = () => (
  <g>
    <circle r={104} fill={CREAM} stroke={INK} strokeWidth={10} />
    <circle r={84} fill="none" stroke={RED} strokeWidth={26} />
    <path d="M -50 36 A 58 58 0 0 1 50 36" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />
    <path d="M 0 36 L 30 -14" stroke={RED} strokeWidth={12} strokeLinecap="round" />
    <circle cy={36} r={9} fill={INK} />
    <g transform="translate(0 164)">{txt("-15", 96, GREEN)}</g>
  </g>
);
const Shield: React.FC = () => (
  <g>
    <path d="M 0 -116 L 96 -78 L 96 8 Q 96 82 0 120 Q -96 82 -96 8 L -96 -78 Z" fill={BLUE2} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 0 -92 L 76 -62 L 76 8 Q 76 66 0 98 Q -76 66 -76 8 L -76 -62 Z" fill="#4a86d8" />
    <g transform="scale(0.9)"><Tick /></g>
  </g>
);
const Magnifier: React.FC = () => (
  <g>
    <path d="M 52 52 L 112 112" stroke={INK} strokeWidth={34} strokeLinecap="round" />
    <path d="M 52 52 L 112 112" stroke="#c25a3a" strokeWidth={20} strokeLinecap="round" />
    <circle cx={-14} cy={-14} r={82} fill="#cfe9ff" stroke={INK} strokeWidth={12} />
    <path d="M -58 -30 A 50 50 0 0 1 -20 -62" fill="none" stroke="#ffffff" strokeWidth={10} strokeLinecap="round" />
  </g>
);
const Pie60: React.FC<{ k: number }> = ({ k }) => {
  const a = Math.PI * 2 * 0.6 * k, x = Math.sin(a) * 100, y = -Math.cos(a) * 100;
  return (
    <g>
      <circle r={112} fill={CREAM} stroke={INK} strokeWidth={10} />
      {k > 0.01 && <path d={`M 0 0 L 0 -100 A 100 100 0 ${a > Math.PI ? 1 : 0} 1 ${x} ${y} Z`} fill={BLUE2} stroke={INK} strokeWidth={8} strokeLinejoin="round" />}
      <g transform="translate(0 170)">{txt("60%", 96, BLUE2)}</g>
    </g>
  );
};
const Clipboard: React.FC = () => (
  <g>
    <rect x={-96} y={-120} width={192} height={240} rx={18} fill="#c9a26a" stroke={INK} strokeWidth={10} />
    <rect x={-72} y={-92} width={144} height={196} rx={8} fill={CREAM} stroke={INK} strokeWidth={6} />
    <rect x={-36} y={-134} width={72} height={34} rx={10} fill="#8d909c" stroke={INK} strokeWidth={8} />
    {[0, 1, 2].map((i) => <path key={i} d={`M -52 ${-56 + i * 34} L 52 ${-56 + i * 34}`} stroke="#9aa2b8" strokeWidth={8} strokeLinecap="round" />)}
    <g transform="translate(0 66)">{txt("26", 84, INK)}</g>
  </g>
);
const Euro: React.FC = () => (
  <g>
    <circle r={104} fill="#f0c43a" stroke={INK} strokeWidth={10} />
    <circle r={80} fill="none" stroke="#c79a1a" strokeWidth={7} />
    <g>{txt("€", 128, INK, 44)}</g>
  </g>
);
const Stop: React.FC = () => {
  const pts = Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return `${Math.sin(a) * 112},${-Math.cos(a) * 112}`; }).join(" ");
  return <g><polygon points={pts} fill={RED} stroke={INK} strokeWidth={10} strokeLinejoin="round" /><g>{txt("STOP", 62, CREAM, 22)}</g></g>;
};
/** neutral party card: same look for everyone */
const Party: React.FC<{ name: string }> = ({ name }) => (
  <g>
    <rect x={-120} y={-64} width={240} height={128} rx={22} fill={CREAM} stroke={INK} strokeWidth={10} />
    {txt(name, name.length > 3 ? 72 : 96, INK, name.length > 3 ? 26 : 34)}
  </g>
);
const Quote: React.FC = () => (
  <g>
    <path d="M -130 -90 Q -130 -118 -102 -118 L 102 -118 Q 130 -118 130 -90 L 130 46 Q 130 74 102 74 L -30 74 L -84 124 L -72 74 L -102 74 Q -130 74 -130 46 Z" fill={CREAM} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -56 -52 A 56 56 0 0 1 56 -52" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />
    <path d="M 0 -52 L -30 -86" stroke={RED} strokeWidth={12} strokeLinecap="round" />
    <path d="M -14 -6 L 0 22 L 14 -6" fill="none" stroke={GREEN} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Money: React.FC = () => (
  <g>
    <rect x={-170} y={-70} width={340} height={140} rx={24} fill="#7fd36a" stroke={INK} strokeWidth={10} />
    <rect x={-148} y={-50} width={296} height={100} rx={14} fill="none" stroke="#3f8f3a" strokeWidth={6} />
    {txt("19.000 M€", 58, INK, 20)}
  </g>
);
const Cloud: React.FC = () => (
  <g>
    <path d="M -110 40 Q -150 40 -150 0 Q -150 -36 -110 -40 Q -108 -86 -56 -86 Q -30 -118 10 -100 Q 60 -126 92 -80 Q 150 -78 150 -30 Q 160 40 100 40 Z" fill={CREAM} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {[-60, 0, 60].map((x) => <circle key={x} cx={x} cy={-18} r={13} fill={INK} />)}
  </g>
);

// ---------- timing ----------
export const Overlay: React.FC = () => {
  const t = toOld(useCurrentFrame()) / FPS;
  const els: React.ReactNode[] = [];
  const hook = t < 2.1 ? 1 : t < 2.3 ? 1 - (t - 2.1) / 0.2 : 0;
  const tail = t > 63.1 ? 1 : 0;
  // 1 + 13: the question (same pose at frame 0 and at the last frame, so the short loops)
  els.push(<G key="q1" s={Math.max(hook, tail)} y={CY - 40}><Bubble ring={0} /></G>);
  // 2: reopening
  els.push(<G key="cal" s={pop(t, W.diecisiete - 0.2, 5.4)} x={CX - 100}><Calendar top="DIC" big="17" /></G>);
  els.push(<G key="d50" s={pop(t, W.cincuenta, 7.95)} x={CX + 110} y={CY + 40} rot={6}><Disc><g>{txt("50", 112, RED, 40)}</g><g>{txt("dias", 36, INK, 84)}</g></Disc></G>);
  // 3: second accident
  els.push(<G key="w2" s={pop(t, W.otro - 0.1, 10.35)} rot={t > W.adamuz ? 5 * Math.sin(t * 20) * Math.exp(-(t - W.adamuz) * 3) : 0}><Warn n="2" /></G>);
  // 4: what changed
  els.push(<G key="wr" s={pop(t, W.adif, W.quince - 0.05)} x={CX - 20}><Wrench /></G>);
  els.push(<G key="sp" s={pop(t, W.quince - 0.05, 16.8)} y={CY - 30}><SpeedSign /></G>);
  // 5: extraordinary review + new protocol
  els.push(<G key="mg" s={pop(t, W.revision, W.protocolo - 0.05)}><Magnifier /></G>);
  els.push(<G key="sh1" s={pop(t, W.protocolo, 21.95)}><Shield /></G>);
  // 6: accepted, but warned
  els.push(<G key="tk" s={pop(t, W.renfe, W.avisó - 0.05)}><Disc><g transform="scale(1.1)"><Tick /></g></Disc></G>);
  els.push(<G key="wn" s={pop(t, W.avisó, 28.1)} rot={t > W.anomalias ? 4 * Math.sin(t * 16) * Math.exp(-(t - W.anomalias) * 2.2) : 0}><Warn /></G>);
  // 7: Adif says it is safe; 60 %
  els.push(<G key="sh2" s={pop(t, W.adif2 + 0.4, W.sesenta - 0.05)}><Shield /></G>);
  els.push(<G key="p60" s={pop(t, W.sesenta, 33.75)} y={CY - 30}><Pie60 k={clamp01((t - W.sesenta) / 1.0)} /></G>);
  // 8: committee (26), no dates, no budget
  els.push(<G key="cl" s={pop(t, W.comite - 0.1, W.sinfechas - 0.05)}><Clipboard /></G>);
  els.push(<G key="nd" s={pop(t, W.sinfechas, W.presupuesto - 0.05)} x={CX - 20}><Calendar top="" big="?" /><g transform="translate(70 -70) scale(0.5)"><Cross /></g></G>);
  els.push(<G key="eu" s={pop(t, W.presupuesto, 40.4)}><Euro /><g transform="translate(70 -70) scale(0.5)"><Cross /></g></G>);
  // 9: the driver may stop a train
  els.push(<G key="stp" s={pop(t, W.parar - 0.15, 45.1)} rot={t > W.parar ? 5 * Math.sin(t * 18) * Math.exp(-(t - W.parar) * 3) : 0}><Stop /></G>);
  // 10: PP, with the quote
  els.push(<G key="pp" s={pop(t, W.pp - 0.05, W.feijoo - 0.05)} y={CY - 20}><Party name="PP" /></G>);
  els.push(<G key="qt" s={pop(t, W.feijoo, 52.45)} y={CY - 20}><Quote /></G>);
  // 11: Vox + PSOE
  els.push(<G key="vx" s={pop(t, W.vox, 57.5)} x={190} y={190}><Party name="VOX" /></G>);
  els.push(<G key="ps" s={pop(t, W.psoe, 57.5)} x={470} y={190}><Party name="PSOE" /></G>);
  els.push(<G key="mn" s={pop(t, W.diecinueve, 57.5)} y={420}><Money /></G>);
  // 12: no government yet
  els.push(<G key="en" s={pop(t, W.nuevo, W.promesas - 0.05)}><Calendar top="ENE" big="?" /></G>);
  els.push(<G key="cld" s={pop(t, W.promesas - 0.1, 63.05)}><Cloud /></G>);
  return <svg width={720} height={1280} viewBox="0 0 720 1280" style={{ position: "absolute", inset: 0 }}>{els}</svg>;
};

// Info layer over the 3D picture (720 x 1280 SVG, plum ink): place banners, beach, cave, road sign, lakes, mountain, gorge,
// warning, waves, moon, arches, UNESCO globe, houses, bottle+glass, heart, subscribe button, bell, pin. No orange. Kept out of the right-hand column.
import React from "react";
import { useCurrentFrame } from "remotion";
import { FPS, clamp01, easeOut, TOTAL } from "./story";
import { toOld } from "./warp";

const INK = "#241726", CREAM = "#fffaf0", RED = "#d8261f", GREEN = "#2fa35a", BLUE = "#2f5fa8", SKY = "#8fd0f5", STEEL = "#c9d0d8", BROWN = "#7a5a44";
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
const line = { stroke: INK, strokeWidth: 9, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ---------- drawings (centred on 0,0, ~220 px) ----------
const Knife: React.FC<{ open?: number }> = ({ open = 1 }) => (
  <g>
    <g transform={`rotate(${-60 * open} -70 20)`}><path d="M -70 14 L 70 -6 Q 108 0 112 22 L -70 30 Z" fill={STEEL} {...line} /></g>
    <g transform={`rotate(${-130 * open} -70 20)`}><path d="M -70 14 L 40 8 L 44 22 L -70 30 Z" fill="#aab3bd" {...line} /></g>
    <rect x={-120} y={-6} width={190} height={50} rx={24} fill={RED} {...line} />
    <circle cx={-98} cy={19} r={9} fill={CREAM} stroke={INK} strokeWidth={6} />
    <path d="M -60 6 L 40 6" stroke="#ffb3ae" strokeWidth={8} strokeLinecap="round" />
  </g>
);
const Frame: React.FC = () => (
  <g>
    <rect x={-120} y={-130} width={240} height={260} rx={8} fill="#3a2a2e" stroke={INK} strokeWidth={10} />
    <rect x={-94} y={-104} width={188} height={208} fill={CREAM} stroke={INK} strokeWidth={6} />
    <g transform="translate(0 6) scale(0.62) rotate(-30)"><Knife open={0.8} /></g>
    <rect x={-70} y={140} width={140} height={12} rx={6} fill={STEEL} stroke={INK} strokeWidth={5} />
  </g>
);
const Year: React.FC<{ y: string }> = ({ y }) => (
  <g>
    <rect x={-160} y={-96} width={320} height={192} rx={26} fill={CREAM} stroke={INK} strokeWidth={10} />
    <path d="M -160 -70 Q -160 -96 -134 -96 L 134 -96 Q 160 -96 160 -70 L 160 -44 L -160 -44 Z" fill={RED} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {[-90, 90].map((x) => <rect key={x} x={x - 9} y={-118} width={18} height={44} rx={9} fill={INK} />)}
    {txt(y, 104, INK, 62, 0)}
  </g>
);
const Chalet: React.FC<{ wob?: number }> = ({ wob = 0 }) => (
  <g transform={`rotate(${wob})`}>
    <rect x={-100} y={-10} width={200} height={110} fill="#74503c" {...line} />
    <rect x={-100} y={60} width={200} height={40} fill="#efe9dc" {...line} />
    <path d="M -126 -6 L 0 -90 L 126 -6 Z" fill="#55525c" {...line} />
    <rect x={-18} y={46} width={36} height={54} fill="#4a3a34" {...line} />
    {[-62, 62].map((x) => <rect key={x} x={x - 20} y={10} width={40} height={36} fill="#3a5a86" stroke={INK} strokeWidth={7} />)}
    <rect x={44} y={-70} width={20} height={34} fill="#9a9ca4" {...line} />
  </g>
);
const Pin: React.FC = () => (
  <g>
    <path d="M 0 118 Q -86 20 -86 -22 A 86 86 0 0 1 86 -22 Q 86 20 0 118 Z" fill={RED} {...line} />
    <rect x={-12} y={-56} width={24} height={64} fill="#fff" /><rect x={-32} y={-36} width={64} height={24} fill="#fff" />
  </g>
);
const Heart: React.FC<{ ribbon?: boolean }> = ({ ribbon }) => (
  <g>
    <path d="M 0 96 C -120 18 -110 -78 -50 -80 C -22 -80 -6 -62 0 -46 C 6 -62 22 -80 50 -80 C 110 -78 120 18 0 96 Z" fill={RED} {...line} />
    <path d="M -56 -48 Q -44 -62 -30 -58" fill="none" stroke="#ffb3ae" strokeWidth={9} strokeLinecap="round" />
    {ribbon && <g><path d="M -60 -90 L 60 110" stroke={INK} strokeWidth={34} strokeLinecap="round" /><path d="M -60 -90 L 60 110" stroke="#3a3f4a" strokeWidth={20} strokeLinecap="round" /></g>}
  </g>
);
const Person: React.FC<{ x: number; y?: number; col: string; s?: number }> = ({ x, y = 0, col, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cy={-46} r={26} fill="#f1cfae" {...line} strokeWidth={8} />
    <path d="M -38 70 Q -38 -8 0 -8 Q 38 -8 38 70 Z" fill={col} {...line} strokeWidth={8} />
  </g>
);
const People: React.FC = () => (
  <g><rect x={-130} y={-96} width={260} height={192} rx={26} fill={CREAM} stroke={INK} strokeWidth={10} />
    <Person x={-70} y={10} col="#4d6b8f" s={0.9} /><Person x={0} y={0} col="#3f7a52" /><Person x={70} y={10} col="#c8403a" s={0.9} /></g>
);
const Suitcase: React.FC<{ cross?: boolean }> = ({ cross }) => (
  <g>
    <path d="M -36 -52 L -36 -76 Q -36 -90 -22 -90 L 22 -90 Q 36 -90 36 -76 L 36 -52" fill="none" {...line} strokeWidth={12} />
    <rect x={-100} y={-56} width={200} height={140} rx={20} fill={BROWN} {...line} />
    <rect x={-100} y={-6} width={200} height={14} fill="#5a4034" /><rect x={-14} y={-18} width={28} height={36} rx={6} fill={STEEL} stroke={INK} strokeWidth={6} />
    {cross && <g><path d="M -90 -80 L 90 100 M 90 -80 L -90 100" stroke={INK} strokeWidth={46} strokeLinecap="round" /><path d="M -90 -80 L 90 100 M 90 -80 L -90 100" stroke={RED} strokeWidth={30} strokeLinecap="round" /></g>}
  </g>
);
const Shield: React.FC<{ x?: boolean }> = ({ x }) => (
  <g>
    <path d="M -100 -100 L 100 -100 L 100 20 Q 100 84 0 124 Q -100 84 -100 20 Z" fill={RED} {...line} />
    <rect x={-14} y={-72} width={28} height={110} fill="#fff" /><rect x={-48} y={-36} width={96} height={28} fill="#fff" />
    {x && <g><path d="M -88 -90 L 88 112 M 88 -90 L -88 112" stroke={INK} strokeWidth={46} strokeLinecap="round" /><path d="M -88 -90 L 88 112 M 88 -90 L -88 112" stroke="#3a3f4a" strokeWidth={30} strokeLinecap="round" /></g>}
  </g>
);
const Crate: React.FC = () => (
  <g>
    <rect x={-120} y={-40} width={240} height={120} rx={10} fill="#8a6a54" {...line} />
    {[-60, 0, 60].map((x) => <g key={x} transform={`translate(${x} -70) scale(0.42) rotate(-70)`}><Knife open={0} /></g>)}
    <path d="M -120 4 L 120 4" stroke={INK} strokeWidth={6} /><path d="M -120 42 L 120 42" stroke={INK} strokeWidth={6} />
  </g>
);
const Leave: React.FC = () => (
  <g><rect x={-130} y={-96} width={260} height={192} rx={26} fill={CREAM} stroke={INK} strokeWidth={10} />
    <Person x={-60} y={10} col="#4d6b8f" s={0.9} /><Person x={-4} y={10} col="#3f7a52" s={0.9} />
    <path d="M 20 10 L 100 10 M 72 -18 L 100 10 L 72 38" fill="none" stroke={RED} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" /></g>
);
const Tag: React.FC = () => (
  <g>
    <path d="M -110 -50 L 40 -50 L 112 0 L 40 50 L -110 50 Z" fill={CREAM} {...line} transform="translate(0 -40)" />
    <circle cx={-84} cy={-40} r={11} fill={INK} />
    <path d="M -20 -66 L -20 -14 M -42 -34 L -20 -12 L 2 -34" fill="none" stroke={GREEN} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
    <g transform="translate(0 92)">{txt("$", 70, BLUE)}</g>
  </g>
);
const Vs: React.FC = () => (
  <g><circle r={112} fill={CREAM} stroke={INK} strokeWidth={10} />
    <g transform="translate(-6 -6) scale(0.8) rotate(-38)"><Knife open={0.15} /></g>
    <g transform="translate(6 6) scale(0.8) rotate(38) scale(1 -1)"><Knife open={0.15} /></g></g>
);
const Coins: React.FC = () => (
  <g>
    {[0, 1, 2].map((i) => <ellipse key={i} cx={-30} cy={40 - i * 26} rx={64} ry={22} fill="#e8e4d6" {...line} strokeWidth={8} />)}
    <path d="M 70 -70 L 70 40 M 40 14 L 70 46 L 100 14" fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 70 -70 L 70 40 M 40 14 L 70 46 L 100 14" fill="none" stroke={RED} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Patent: React.FC = () => (
  <g>
    <rect x={-96} y={-120} width={192} height={240} rx={14} fill={CREAM} {...line} />
    {[0, 1, 2].map((i) => <path key={i} d={`M -60 ${-80 + i * 26} L 60 ${-80 + i * 26}`} stroke="#9aa2b8" strokeWidth={8} strokeLinecap="round" />)}
    <g transform="translate(-4 36) scale(0.5) rotate(-20)"><Knife open={0.2} /></g>
    <circle cx={58} cy={84} r={32} fill={RED} {...line} strokeWidth={7} /><path d="M 44 84 L 56 96 L 74 72" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Chart: React.FC = () => (
  <g><rect x={-130} y={-100} width={260} height={200} rx={24} fill={CREAM} stroke={INK} strokeWidth={10} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-96 + i * 54} y={70 - (i + 1) * 34} width={38} height={(i + 1) * 34} fill={GREEN} {...line} strokeWidth={7} />)}
    <path d="M -100 30 L -20 -10 L 30 10 L 100 -64" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 100 -64 L 100 -34 M 100 -64 L 70 -64" stroke={INK} strokeWidth={14} strokeLinecap="round" /></g>
);
const Buoy: React.FC = () => (
  <g><circle r={100} fill="#fff" {...line} /><circle r={42} fill={SKY} stroke={INK} strokeWidth={9} />
    {[0, 90, 180, 270].map((a) => <path key={a} d="M -22 -58 L 22 -58 L 26 -98 L -26 -98 Z" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" transform={`rotate(${a + 45})`} />)}</g>
);
const Banner: React.FC<{ text: string; col?: string; w?: number; size?: number }> = ({ text, col = RED, w = 360, size = 68 }) => (
  <g><rect x={-w / 2} y={-62} width={w} height={124} rx={24} fill={col} stroke={INK} strokeWidth={10} />{txt(text, size, "#ffffff", size * 0.36)}</g>
);
const Drop: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M 0 -110 C 70 -30 92 20 92 52 A 92 92 0 0 1 -92 52 C -92 20 -70 -30 0 -110 Z" fill={SKY} {...line} />
    <path d="M -50 40 Q -52 66 -30 78" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
    <path d="M 70 -86 L 80 -62 L 104 -52 L 80 -42 L 70 -18 L 60 -42 L 36 -52 L 60 -62 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
const Plus: React.FC = () => <g><path d="M -30 0 L 30 0 M 0 -30 L 0 30" stroke={INK} strokeWidth={34} strokeLinecap="round" /><path d="M -30 0 L 30 0 M 0 -30 L 0 30" stroke="#fff" strokeWidth={20} strokeLinecap="round" /></g>;
const Globe: React.FC = () => (
  <g><circle r={104} fill={SKY} {...line} />
    <path d="M -60 -50 Q -30 -90 10 -64 Q 20 -30 -10 -20 Q -40 0 -70 -10 Z" fill="#6bb05a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M 20 20 Q 60 6 76 40 Q 60 86 24 70 Q 4 46 20 20 Z" fill="#6bb05a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <ellipse rx={104} ry={34} fill="none" stroke="#fff" strokeWidth={5} opacity={0.7} /></g>
);
const Cap: React.FC = () => (
  <g><path d="M -100 30 Q -100 -70 0 -70 Q 100 -70 100 30 Z" fill="#6b7a4a" {...line} /><path d="M -112 30 L 112 30 L 98 62 L -98 62 Z" fill="#55633a" {...line} />
    <path d="M -50 -40 Q 0 -60 50 -40" fill="none" stroke="#a3b07a" strokeWidth={9} strokeLinecap="round" /></g>
);
const HomeArrow: React.FC = () => (
  <g><path d="M -110 0 L -40 -70 L 30 0 L 30 80 L -110 80 Z" fill="#efe9dc" {...line} /><rect x={-76} y={26} width={36} height={54} fill="#4a3a34" {...line} strokeWidth={7} />
    <path d="M 40 36 L 118 36 M 92 8 L 120 36 L 92 64" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 40 36 L 118 36 M 92 8 L 120 36 L 92 64" fill="none" stroke={GREEN} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" /></g>
);
const Gift: React.FC = () => (
  <g><rect x={-90} y={-30} width={180} height={116} rx={10} fill={BLUE} {...line} /><rect x={-100} y={-62} width={200} height={40} rx={10} fill="#4a86d8" {...line} />
    <rect x={-14} y={-62} width={28} height={148} fill={RED} stroke={INK} strokeWidth={6} />
    <path d="M 0 -62 C -50 -120 -80 -70 -10 -62 M 0 -62 C 50 -120 80 -70 10 -62" fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round" /></g>
);
const Handshake: React.FC = () => (
  <g><circle r={112} fill={CREAM} stroke={INK} strokeWidth={10} />
    <path d="M -104 -22 L -40 -22 L 10 -52 L 70 -22 L 104 -22 L 104 28 L 70 28 L 20 58 L -50 40 L -104 28 Z" fill="#f1cfae" {...line} strokeWidth={8} />
    <rect x={-124} y={-34} width={44} height={74} rx={8} fill="#4d6b8f" {...line} strokeWidth={8} /><rect x={80} y={-34} width={44} height={74} rx={8} fill="#3f6b4f" {...line} strokeWidth={8} />
    {[-20, 6, 32].map((x) => <path key={x} d={`M ${x} 0 L ${x + 14} 36`} stroke={INK} strokeWidth={6} strokeLinecap="round" />)}</g>
);
const Counter: React.FC<{ n: number }> = ({ n }) => (
  <g><rect x={-170} y={-92} width={340} height={184} rx={30} fill={CREAM} stroke={INK} strokeWidth={10} />
    {txt(`${Math.round(n)}`, 104, RED, 26, -34)}{txt("M", 104, INK, 26, 108)}
    <g transform="translate(0 66) scale(0.34) rotate(-8)"><Knife open={0.2} /></g></g>
);
const Backpack: React.FC = () => (
  <g>
    <path d="M -80 -70 Q -80 -112 0 -112 Q 80 -112 80 -70 L 92 90 Q 92 118 64 118 L -64 118 Q -92 118 -92 90 Z" fill="#3f6b8f" {...line} />
    <rect x={-58} y={20} width={116} height={70} rx={14} fill="#2f5575" stroke={INK} strokeWidth={8} />
    <path d="M -22 -6 L 22 -6" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <g transform="translate(-6 -34) rotate(-62) scale(0.5)"><Knife open={0} /></g>
    <circle cx={96} cy={-86} r={44} fill={CREAM} stroke={INK} strokeWidth={9} /><g transform="translate(96 -86)">{txt("?", 70, RED, 24)}</g>
  </g>
);

const Beach: React.FC = () => (
  <g><circle r={112} fill={SKY} {...line} />
    <path d="M -112 30 Q -56 6 0 30 Q 56 54 112 30 L 112 60 Q 80 112 0 112 Q -80 112 -112 60 Z" fill="#eae0c6" {...line} strokeWidth={8} />
    <path d="M -100 40 Q -50 20 0 40 Q 50 60 100 40" fill="none" stroke="#3b78c2" strokeWidth={14} strokeLinecap="round" />
    <path d="M 20 40 L 36 -64" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <path d="M -34 -52 Q 34 -118 100 -52 Z" fill={RED} {...line} strokeWidth={8} /></g>
);
const Cave: React.FC = () => (
  <g><path d="M -110 100 L -110 -20 Q -110 -104 0 -104 Q 110 -104 110 -20 L 110 100 Z" fill="#8e98ab" {...line} />
    <path d="M -50 100 L -50 0 Q -50 -60 0 -60 Q 50 -60 50 0 L 50 100 Z" fill="#1c1a24" {...line} strokeWidth={8} />
    <rect x={-12} y={20} width={24} height={46} fill="#6aa0e0" stroke={INK} strokeWidth={5} /><circle cy={10} r={10} fill="#f1cfae" stroke={INK} strokeWidth={5} />
    <path d="M 62 -90 L 62 70" stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.9} /></g>
);
const RoadSign: React.FC<{ text: string }> = ({ text }) => (
  <g><rect x={-6} y={40} width={12} height={90} fill="#8a8e96" stroke={INK} strokeWidth={6} />
    <rect x={-136} y={-70} width={272} height={116} rx={14} fill="#2f5fa8" stroke={INK} strokeWidth={10} />
    <rect x={-122} y={-56} width={244} height={88} rx={8} fill="none" stroke="#fff" strokeWidth={5} />{txt(text, 70, "#ffffff", 22)}</g>
);
const Lakes: React.FC = () => (
  <g><circle r={112} fill={CREAM} stroke={INK} strokeWidth={10} />
    <path d="M -100 50 L -50 -30 L -10 20 L 40 -50 L 100 50 Z" fill="#8e98ab" {...line} strokeWidth={8} /><path d="M 40 -50 L 22 -22 L 40 -30 L 56 -20 Z" fill="#fff" stroke={INK} strokeWidth={5} />
    <ellipse cx={-30} cy={66} rx={60} ry={26} fill="#33a9bd" {...line} strokeWidth={8} /><ellipse cx={50} cy={78} rx={38} ry={18} fill="#33a9bd" {...line} strokeWidth={8} /></g>
);
const Glacier: React.FC = () => (
  <g><circle r={104} fill="#dff2fa" {...line} />
    {[0, 60, 120].map((a) => <path key={a} d="M 0 -76 L 0 76" stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${a})`} />)}
    {[0, 60, 120].map((a) => <path key={a} d="M 0 -76 L 0 76" stroke="#8fd0f5" strokeWidth={7} strokeLinecap="round" transform={`rotate(${a})`} />)}</g>
);
const Altitude: React.FC = () => (
  <g><rect x={-140} y={-96} width={280} height={192} rx={26} fill={CREAM} stroke={INK} strokeWidth={10} />
    <path d="M -110 60 L -40 -40 L 0 10 L 50 -56 L 110 60 Z" fill="#8e98ab" {...line} strokeWidth={8} />{txt("+1000 m", 62, BLUE, -62 + 8, 0)}</g>
);
const Gorge: React.FC = () => (
  <g><rect x={-112} y={-110} width={224} height={220} rx={20} fill="#dfe8f2" stroke={INK} strokeWidth={10} />
    <path d="M -112 -110 L -30 -110 L -50 110 L -112 110 Z" fill="#6d788f" {...line} strokeWidth={8} /><path d="M 112 -110 L 30 -110 L 50 110 L 112 110 Z" fill="#8e98ab" {...line} strokeWidth={8} />
    <path d="M -46 80 L 46 80" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M -46 80 L 46 80" stroke="#bdb5a5" strokeWidth={7} strokeLinecap="round" />
    <circle cx={0} cy={50} r={9} fill="#2f7a8a" stroke={INK} strokeWidth={5} /></g>
);
const Warn: React.FC = () => (
  <g><path d="M 0 -108 L 112 84 L -112 84 Z" fill="#f2d54a" {...line} strokeLinejoin="round" />
    <path d="M 0 -52 L 0 22" stroke={INK} strokeWidth={22} strokeLinecap="round" /><circle cy={58} r={13} fill={INK} /></g>
);
const Waves: React.FC = () => (
  <g><circle r={112} fill={SKY} {...line} />
    {[-40, 0, 40].map((y) => <path key={y} d={`M -90 ${y} Q -60 ${y - 28} -30 ${y} Q 0 ${y + 28} 30 ${y} Q 60 ${y - 28} 90 ${y}`} fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />)}
    {[-40, 0, 40].map((y) => <path key={y} d={`M -90 ${y} Q -60 ${y - 28} -30 ${y} Q 0 ${y + 28} 30 ${y} Q 60 ${y - 28} 90 ${y}`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />)}</g>
);
const Moon: React.FC = () => (
  <g><circle r={112} fill="#27407a" {...line} /><path d="M 20 -76 A 80 80 0 1 0 20 76 A 62 62 0 1 1 20 -76 Z" fill="#f4f1e0" stroke={INK} strokeWidth={7} />
    <circle cx={-70} cy={-70} r={7} fill="#fff" /><circle cx={70} cy={-50} r={5} fill="#fff" /><circle cx={80} cy={50} r={6} fill="#fff" /></g>
);
const Dist: React.FC<{ a: string; b: string }> = ({ a, b }) => (
  <g><rect x={-170} y={-92} width={340} height={184} rx={30} fill={CREAM} stroke={INK} strokeWidth={10} />
    {txt(a, 78, RED, -8, 0)}{txt(b, 40, INK, 54, 0)}</g>
);
const Arcade: React.FC = () => (
  <g><rect x={-120} y={-100} width={240} height={200} rx={12} fill="#d9d1bd" {...line} />
    <path d="M -120 -100 L 0 -150 L 120 -100 Z" fill="#8a4a45" {...line} />
    {[-70, 0, 70].map((x) => <path key={x} d={`M ${x - 26} 80 L ${x - 26} -10 Q ${x} -50 ${x + 26} -10 L ${x + 26} 80 Z`} fill="#1c1a24" stroke={INK} strokeWidth={7} />)}</g>
);
const Unesco: React.FC<{ year: string; sub: string }> = ({ year, sub }) => (
  <g><circle r={112} fill={SKY} {...line} />
    <path d="M -60 -50 Q -30 -90 10 -64 Q 20 -30 -10 -20 Q -40 0 -70 -10 Z" fill="#6bb05a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-96} y={14} width={192} height={96} rx={16} fill={CREAM} stroke={INK} strokeWidth={8} />{txt(year, 54, INK, 12 + 60, 0)}
    <text x={0} y={-76} textAnchor="middle" fontFamily="Arial Black, Arial" fontWeight={900} fontSize={24} fill={INK}>{sub}</text></g>
);
const Houses: React.FC = () => (
  <g><circle r={112} fill={CREAM} stroke={INK} strokeWidth={10} />
    {[[-62, 8, "#3b78c2"], [0, -16, "#d8443a"], [62, 8, "#2f9a8a"], [-30, 52, "#efe48a"], [34, 54, "#7a62b8"]].map(([x, y, c], i) => (
      <g key={i} transform={`translate(${x} ${y})`}><rect x={-26} y={-6} width={52} height={44} fill={c as string} {...line} strokeWidth={7} /><path d="M -32 -4 L 0 -34 L 32 -4 Z" fill="#55525c" {...line} strokeWidth={7} /></g>))}</g>
);
const Amph: React.FC = () => (
  <g><circle r={112} fill={SKY} {...line} />
    <path d="M -100 70 A 100 100 0 0 1 100 70 Z" fill="#58a35a" {...line} strokeWidth={8} />
    {[[-52, 0, "#3b78c2"], [0, -22, "#d8443a"], [52, 0, "#2f9a8a"], [-26, 34, "#efe48a"], [28, 36, "#7a62b8"], [-72, 40, "#fff"], [72, 40, "#fff"]].map(([x, y, c], i) => <rect key={i} x={(x as number) - 14} y={y as number} width={28} height={26} fill={c as string} stroke={INK} strokeWidth={6} />)}
    <path d="M -100 76 L 100 76" stroke="#3f9fc0" strokeWidth={16} strokeLinecap="round" /></g>
);
const Sidra: React.FC<{ pour: number }> = ({ pour }) => (
  <g><circle r={112} fill={CREAM} stroke={INK} strokeWidth={10} />
    <g transform="translate(-34 -58) rotate(28)"><rect x={-14} y={-48} width={28} height={92} rx={9} fill="#2f6a3a" {...line} strokeWidth={7} /><rect x={-7} y={-72} width={14} height={30} fill="#2f6a3a" {...line} strokeWidth={6} /></g>
    <path d="M -12 -2 Q 10 40 30 76" fill="none" stroke="#e8e0a0" strokeWidth={8} strokeDasharray="5 9" strokeLinecap="round" opacity={pour} />
    <path d="M 4 70 L 56 70 L 50 112 Q 30 116 10 112 Z" fill="#dff2fa" {...line} strokeWidth={7} /><path d="M 10 92 L 50 92 L 49 110 Q 30 113 11 110 Z" fill="#e8e0a0" /></g>
);
const Heart2: React.FC = () => (
  <g><path d="M 0 96 C -120 18 -110 -78 -50 -80 C -22 -80 -6 -62 0 -46 C 6 -62 22 -80 50 -80 C 110 -78 120 18 0 96 Z" fill={RED} {...line} /><path d="M -56 -48 Q -44 -62 -30 -58" fill="none" stroke="#ffb3ae" strokeWidth={9} strokeLinecap="round" /></g>
);
const SubBtn: React.FC<{ press: number }> = ({ press }) => (
  <g><rect x={-200} y={-56} width={400} height={112} rx={56} fill={press > 0.5 ? "#8a8e96" : RED} stroke={INK} strokeWidth={10} />
    <path d="M -156 -20 L -156 20 L -122 0 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {txt(press > 0.5 ? "SUSCRITO" : "SUSCRÍBETE", press > 0.5 ? 46 : 50, "#ffffff", 16, 26)}</g>
);
const Bell: React.FC<{ ring: number }> = ({ ring }) => (
  <g transform={`rotate(${ring})`}><path d="M -60 50 Q -60 -10 -50 -30 Q -40 -76 0 -76 Q 40 -76 50 -30 Q 60 -10 60 50 Z" fill="#f2d54a" {...line} /><rect x={-76} y={46} width={152} height={18} rx={9} fill="#f2d54a" {...line} strokeWidth={8} /><circle cy={86} r={16} fill="#f2d54a" {...line} strokeWidth={8} /><circle cy={-86} r={11} fill="#f2d54a" stroke={INK} strokeWidth={6} /></g>
);
const Pin2: React.FC = () => (
  <g><path d="M 0 118 Q -86 20 -86 -22 A 86 86 0 0 1 86 -22 Q 86 20 0 118 Z" fill={RED} {...line} /><circle cy={-22} r={30} fill="#fff" stroke={INK} strokeWidth={7} />
    <g transform="translate(0 -22)">{txt("?", 46, RED, 16)}</g></g>
);
const Star: React.FC = () => (
  <g><path d="M 0 -108 L 32 -34 L 112 -28 L 52 26 L 70 104 L 0 62 L -70 104 L -52 26 L -112 -28 L -32 -34 Z" fill="#f2d54a" {...line} strokeLinejoin="round" /></g>
);
const Num: React.FC<{ n: string; label: string }> = ({ n, label }) => (
  <g><rect x={-190} y={-62} width={380} height={124} rx={24} fill={BLUE} stroke={INK} strokeWidth={10} />
    <circle cx={-132} cy={0} r={46} fill={CREAM} stroke={INK} strokeWidth={8} />{txt(n, 60, RED, 22, -132)}{txt(label, label.length > 9 ? 42 : 52, "#ffffff", 16, 38)}</g>
);

// ---------- timing ----------
export const Overlay: React.FC = () => {
  const t = toOld(useCurrentFrame()) / FPS;
  const els: React.ReactNode[] = [];
  const at = (k: string, t0: number, t1: number, node: React.ReactNode, o: { x?: number; y?: number; rot?: number } = {}) => {
    const s = pop(t, t0, t1);
    if (s > 0.001) els.push(<G key={k} s={s} {...o}>{node}</G>);
  };
  const Y = CY - 20;
  // 1: hook
  at("bc", 0.3, 2.4, <Beach />, { y: Y });
  at("st", 2.6, 4.45, <Star />, { y: Y });
  // 2: Covadonga
  at("n1", 4.6, 6.2, <Num n="1" label="COVADONGA" />, { y: Y });
  at("cv", 6.3, 8.2, <Cave />, { y: Y });
  at("km", 8.4, 10.1, <RoadSign text="20 km" />, { y: Y });
  at("lk", 10.2, 11.85, <Lakes />, { y: Y });
  at("gl", 11.9, 12.95, <Glacier />, { y: Y });
  at("al", 13.0, 14.7, <Altitude />, { y: Y });
  // 3: Cares
  at("n2", 14.8, 16.4, <Num n="2" label="CARES" />, { y: Y });
  at("gg", 16.8, 18.2, <Gorge />, { y: Y });
  at("k22", 20.9, 22.9, <Dist a="22 km" b="IDA Y VUELTA" />, { y: Y });
  at("wr", 23.0, 24.9, <Warn />, { y: Y });
  // 4: Gulpiyuri
  at("n3", 25.0, 26.9, <Num n="3" label="GULPIYURI" />, { y: Y });
  at("m40", 27.0, 29.4, <Dist a="40 m" b="DE ARENA" />, { y: Y });
  at("m100", 29.5, 31.2, <Dist a="≈100 m" b="DEL MAR" />, { y: Y });
  at("wv", 31.3, 33.2, <Waves />, { y: Y });
  at("mn", 33.3, 34.45, <Moon />, { y: Y });
  // 5: Oviedo
  at("n4", 34.6, 36.2, <Num n="4" label="OVIEDO" />, { y: Y });
  at("ar", 36.3, 38.2, <Arcade />, { y: Y });
  at("un85", 38.3, 40.9, <Unesco year="1985" sub="UNESCO" />, { y: Y });
  // 6: Cudillero
  at("n5", 41.1, 42.8, <Num n="5" label="CUDILLERO" />, { y: Y });
  at("hs", 42.9, 45.0, <Houses />, { y: Y });
  at("am", 45.1, 47.55, <Amph />, { y: Y });
  // 7: sidra
  at("n6", 47.7, 49.3, <Num n="6" label="SIDRA" />, { y: Y });
  at("un24", 49.4, 52.9, <Unesco year="2024" sub="UNESCO" />, { y: Y });
  at("sd", 53.4, 55.8, <Sidra pour={t > 54.2 ? 1 : 0} />, { y: Y });
  // 8: vívela
  at("ht", 56.1, 58.35, <Heart2 />, { y: Y });
  // 9: subscribe
  at("rn", 60.5, 64.1, <Banner text="RINCONEROS" w={440} size={58} col={BLUE} />, { y: CY - 130 });
  at("sb", 59.9, 64.1, <SubBtn press={t > 61.6 ? 1 : 0} />, { y: CY + 20 });
  at("bl", 61.6, 64.1, <Bell ring={14 * Math.sin(t * 16) * Math.exp(-(t - 61.6) * 0.8)} />, { y: CY + 200, x: CX });
  void TOTAL; void Person;
  return <svg width={720} height={1280} viewBox="0 0 720 1280" style={{ position: "absolute", inset: 0 }}>{els}</svg>;
};

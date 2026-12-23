// Islamic motifs (no figures): mosque silhouette, 8-point stars, pointed arches, Kaaba, fountain, sun-time sky.
import React from "react";
import { C, W, H, clamp, ease, rnd } from "../zen/art";

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, k: number) => {
  const A = hx(a), B = hx(b);
  return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, "0")).join("");
};
export const archPath = (w: number, h: number) =>
  `M${-w / 2},0 V${-h * 0.55} Q${-w / 2},${-h * 0.86} 0,${-h} Q${w / 2},${-h * 0.86} ${w / 2},${-h * 0.55} V0 Z`;

type K = [number, string, string, string];
const SKY: K[] = [
  [0, "#0a1d4a", "#2a4f8f", "#8fb6e6"],
  [4.0, "#1b3a7a", "#6f9bd6", "#f4de9a"],
  [8.0, "#3f78c4", "#9fc2ec", "#e6eef8"],
  [15.0, "#3a76c0", "#8fb6e6", "#e0e9f5"],
  [19.0, "#1b3a7a", "#7a6fb0", "#f4de9a"],
  [22.4, "#0f2350", "#2a3c80", "#7a6fb0"],
  [24.6, "#050d24", "#12285a", "#2f5aa0"],
];
/** sky colours at absolute time t (scenes 3-5 run from 34.4 s to 67 s). */
export const skyAt = (t: number): [string, string, string] => {
  const u = t - 34.4;
  let i = 0; while (i < SKY.length - 2 && u >= SKY[i + 1][0]) i++;
  const a = SKY[i], b = SKY[i + 1], k = ease((u - a[0]) / (b[0] - a[0]));
  return [mix(a[1], b[1], k), mix(a[2], b[2], k), mix(a[3], b[3], k)];
};
export const TimeSky: React.FC<{ id: string; c: [string, string, string] }> = ({ id, c }) => (
  <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="0.6" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></linearGradient></defs>
    <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id})`} />
  </g>
);

export const Crescent: React.FC<{ x: number; y: number; r: number; fill?: string; rot?: number }> = ({ x, y, r, fill = C.lgold, rot = -25 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M0,${-r} A${r},${r} 0 1 0 0,${r} A${r * 1.7},${r * 1.7} 0 0 1 0,${-r} Z`} fill={fill} />
  </g>
);
export const Star8: React.FC<{ x: number; y: number; r: number; rot?: number; fill?: string; stroke?: string; sw?: number; opacity?: number }> = ({ x, y, r, rot = 0, fill = "none", stroke = C.gold, sw = 2, opacity = 1 }) => {
  const pts = Array.from({ length: 16 }, (_, i) => { const a = (i * 22.5 - 90) * Math.PI / 180, rr = i % 2 ? r * 0.64 : r; return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`; }).join(" ");
  return <polygon points={pts} transform={`translate(${x} ${y}) rotate(${rot})`} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={opacity} />;
};
export const Pattern: React.FC<{ f: number; opacity?: number; y0?: number; y1?: number }> = ({ f, opacity = 0.22, y0 = 0, y1 = 1280 }) => {
  const out: React.ReactNode[] = []; const s = 120;
  for (let r = 0; r * s * 0.5 + y0 < y1; r++) for (let c = -1; c < 7; c++) {
    const x = c * s + (r % 2 ? s / 2 : 0), y = y0 + r * s * 0.5;
    out.push(<Star8 key={`${r}_${c}`} x={x} y={y} r={s * 0.42} rot={f * 0.05} stroke={C.gold} sw={1.6} opacity={opacity} />);
  }
  return <g>{out}</g>;
};

/** Mosque silhouette, base line at y (local 0); s scales it. win = glow of the windows 0..1 */
export const Mosque: React.FC<{ x: number; y: number; s?: number; color?: string; trim?: string; win?: number; f?: number }> = ({ x, y, s = 1, color = "#0b1c46", trim = "#16306b", win = 0, f = 0 }) => {
  const flick = 0.85 + 0.15 * Math.sin(f * 0.11);
  const Minaret: React.FC<{ mx: number }> = ({ mx }) => (
    <g transform={`translate(${mx} 0)`}>
      <rect x={-13} y={-300} width={26} height={300} fill={color} />
      <rect x={-13} y={-300} width={26} height={5} fill={trim} />
      <rect x={-22} y={-236} width={44} height={9} rx={3} fill={color} /><rect x={-22} y={-236} width={44} height={3} fill={trim} />
      <path d="M-15,-300 L0,-352 L15,-300 Z" fill={color} />
      <path d={archPath(10, 24).replace(/^/, "")} transform="translate(0 -250)" fill={C.lgold} opacity={win * flick} />
      <line x1={0} y1={-352} x2={0} y2={-372} stroke={C.gold} strokeWidth={2} />
      <g transform="translate(0 -384)"><Crescent x={0} y={0} r={11} fill={C.gold} rot={0} /></g>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Minaret mx={-215} /><Minaret mx={215} />
      <rect x={-160} y={-92} width={320} height={92} fill={color} />
      <rect x={-160} y={-92} width={320} height={5} fill={trim} />
      <path d="M-100,-92 A100,100 0 0 1 100,-92 Z" fill={color} />
      <path d="M-100,-92 A100,100 0 0 1 100,-92" fill="none" stroke={trim} strokeWidth={3} />
      <path d="M-46,-92 A46,46 0 0 1 46,-92 Z" transform="translate(-135 0) scale(1 1)" fill={color} />
      <path d="M-46,-92 A46,46 0 0 1 46,-92 Z" transform="translate(135 0)" fill={color} />
      <line x1={0} y1={-192} x2={0} y2={-222} stroke={C.gold} strokeWidth={3} />
      <Crescent x={0} y={-236} r={16} fill={C.gold} rot={0} />
      {[-120, -78, -36, 36, 78, 120].map((wx, i) => <path key={i} d={archPath(22, 50)} transform={`translate(${wx} -10)`} fill={C.lgold} opacity={win * (0.7 + 0.3 * Math.sin(f * 0.07 + i))} />)}
      <path d={archPath(46, 74)} transform="translate(0 0)" fill={C.lgold} opacity={win * 0.9 * flick} />
    </g>
  );
};

export const Arch: React.FC<{ x: number; y: number; w: number; h: number; fill?: string; stroke?: string; sw?: number; glow?: number; opacity?: number }> = ({ x, y, w, h, fill = "#0b1c46", stroke = C.gold, sw = 3, glow = 0, opacity = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={opacity}>
    {glow > 0 && <ellipse cx={0} cy={-h * 0.5} rx={w * 1.1} ry={h * 0.75} fill="url(#glowGold)" opacity={glow} />}
    <path d={archPath(w, h)} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
    <path d={archPath(w * 0.72, h * 0.86)} transform={`translate(0 0)`} fill={glow > 0 ? C.lgold : "none"} fillOpacity={glow * 0.85} stroke={stroke} strokeWidth={sw * 0.5} opacity={0.8} />
  </g>
);

export const Kaaba: React.FC<{ x: number; y: number; s?: number; glow?: number }> = ({ x, y, s = 1, glow = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={20} cy={-60} r={190} fill="url(#glowGold)" opacity={0.5 * glow} />
    <polygon points="-70,-130 50,-130 105,-146 -15,-146" fill="#1a2138" />
    <rect x={-70} y={-130} width={120} height={130} fill="#0b1020" />
    <polygon points="50,-130 105,-146 105,-16 50,0" fill="#070b16" />
    <rect x={-70} y={-98} width={120} height={22} fill={C.gold} />
    <polygon points="50,-98 105,-114 105,-92 50,-76" fill="#b88f35" />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-62 + i * 20},-92 q8,-8 16,0`} fill="none" stroke="#7a5a14" strokeWidth={2} />)}
    <path d={archPath(26, 46)} transform="translate(12 0)" fill={C.gold} opacity={0.9} />
    <rect x={-70} y={0} width={175} height={6} fill="#1a2138" opacity={0.0} />
  </g>
);

export const Fountain: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const r = rnd(12);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={170} ry={34} fill="#16306b" stroke={C.gold} strokeWidth={3} />
      <ellipse cx={0} cy={-4} rx={150} ry={26} fill="#2f66b3" opacity={0.85} />
      <path d="M-18,-6 L-12,-96 L12,-96 L18,-6 Z" fill="#16306b" stroke={C.gold} strokeWidth={2} />
      <ellipse cx={0} cy={-96} rx={44} ry={9} fill="#2a509a" stroke={C.gold} strokeWidth={2} />
      {Array.from({ length: 34 }, (_, i) => {
        const ph = (f * 0.022 + i / 34) % 1, vx = (r() - 0.5) * 150, up = 90 + r() * 60;
        const px = vx * ph, py = -100 - up * ph * (1 - ph) * 4 * 0.5 + 0 + (ph > 0.55 ? (ph - 0.55) * 10 : 0);
        const yy = -100 - up * (4 * ph * (1 - ph)) + 100 * ph * ph;
        return <circle key={i} cx={px} cy={Math.min(yy, -2)} r={3.2} fill={C.pale} opacity={0.85 * (1 - ph * 0.3)} />;
      })}
      <ellipse cx={0} cy={-4} rx={60 + 20 * Math.sin(f * 0.08)} ry={10} fill="none" stroke={C.pale} strokeWidth={1.5} opacity={0.5} />
    </g>
  );
};

export const Dots: React.FC<{ x: number; y: number; n: number; shown: number; gap?: number }> = ({ x, y, n, shown, gap = 46 }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: n }, (_, i) => {
      const a = clamp(shown - i); const cx = (i - (n - 1) / 2) * gap;
      return <g key={i} opacity={0.25 + 0.75 * a}><circle cx={cx} cy={0} r={22} fill="url(#glowGold)" opacity={a} /><circle cx={cx} cy={0} r={11} fill={a > 0.5 ? C.lgold : "none"} stroke={C.gold} strokeWidth={3} /></g>;
    })}
  </g>
);

/** Arc the sun travels (left horizon to right horizon) with the five time markers. */
export const SunArc: React.FC<{ cx: number; cy: number; r: number; ang: number | null; lit: number[]; layer?: "sun" | "labels" }> = ({ cx, cy, r, ang, lit, layer }) => {
  const P = (d: number) => [cx + r * Math.cos(d * Math.PI / 180), cy - r * Math.sin(d * Math.PI / 180)];
  const marks: [string, number][] = [["FAYR", 172], ["ZUHR", 90], ["ASR", 56], ["MAGRIB", 8]];
  return (
    <g>
      {layer !== "labels" && <path d={`M${cx - r},${cy} A${r},${r} 0 0 1 ${cx + r},${cy}`} fill="none" stroke={C.lgold} strokeWidth={2.5} strokeDasharray="3 12" strokeLinecap="round" opacity={0.55} />}
      {layer !== "sun" && marks.map(([n, d], i) => { const [mx, my] = P(d); return (
        <g key={n} opacity={0.3 + 0.7 * (lit[i] ?? 0)}>
          <circle cx={mx} cy={my} r={11} fill={lit[i] ? C.lgold : "none"} stroke={C.gold} strokeWidth={3} />
          <text x={mx + (d > 150 ? 10 : d < 30 ? -10 : 0)} y={my - 22} textAnchor={d > 150 ? "start" : d < 30 ? "end" : "middle"} fontFamily="Georgia, serif" fontSize={22} letterSpacing={3} fill={C.lgold} stroke={C.navy} strokeWidth={4} style={{ paintOrder: "stroke" }}>{n}</text>
        </g>); })}
      {layer !== "labels" && ang !== null && (() => { const [sx, sy] = P(ang); return <g><circle cx={sx} cy={sy} r={92} fill="url(#glowGold)" /><circle cx={sx} cy={sy} r={30} fill="#fff0b8" /></g>; })()}
    </g>
  );
};

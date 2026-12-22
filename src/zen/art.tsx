// 2D flat-vector art kit for the zen short: blue + gold palette, three depth layers (back / mid / front) with parallax.
import React from "react";

export const C = {
  ink: "#0a1630", navy: "#0f2350", indigo: "#1b3a7a", blue: "#2f66b3", sky: "#8fb6e6", pale: "#d7e6f8",
  gold: "#d9ac4a", lgold: "#f4de9a", skin: "#e6bd96", teal: "#2a6b8a", mist: "#cfe0f5",
};
export const W = 720, H = 1280;
export const FONT = "Georgia, 'DejaVu Serif', 'Liberation Serif', serif";

export const rnd = (seed: number) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
export const seg = (t: number, a: number, b: number) => ease((t - a) / (b - a));

/** Shared gradients: defined once in Short.tsx so cross-fading scenes never clash on ids. */
export const Defs: React.FC = () => (
  <defs>
    <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050d24" /><stop offset="0.55" stopColor="#12285a" /><stop offset="1" stopColor="#2f5aa0" /></linearGradient>
    <linearGradient id="skyDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f2350" /><stop offset="0.5" stopColor="#2f66b3" /><stop offset="0.85" stopColor="#c9d9ef" /><stop offset="1" stopColor="#f4de9a" /></linearGradient>
    <linearGradient id="skyDawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b3a7a" /><stop offset="0.5" stopColor="#6f9bd6" /><stop offset="0.88" stopColor="#e9eef4" /><stop offset="1" stopColor="#f7e6b0" /></linearGradient>
    <linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3f78c4" /><stop offset="0.6" stopColor="#9fc2ec" /><stop offset="1" stopColor="#e6eef8" /></linearGradient>
    <linearGradient id="skyMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#233a6e" /><stop offset="0.6" stopColor="#5f86bd" /><stop offset="1" stopColor="#cfe0f5" /></linearGradient>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a4f8f" /><stop offset="1" stopColor="#0f2350" /></linearGradient>
    <radialGradient id="glowGold"><stop offset="0" stopColor="#fff3c4" stopOpacity="0.95" /><stop offset="0.35" stopColor="#f4de9a" stopOpacity="0.55" /><stop offset="1" stopColor="#d9ac4a" stopOpacity="0" /></radialGradient>
    <radialGradient id="glowPale"><stop offset="0" stopColor="#ffffff" stopOpacity="0.7" /><stop offset="1" stopColor="#cfe0f5" stopOpacity="0" /></radialGradient>
    <radialGradient id="orb"><stop offset="0" stopColor="#fff6d0" /><stop offset="0.5" stopColor="#f4de9a" /><stop offset="1" stopColor="#d9ac4a" /></radialGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1630" stopOpacity="0" /><stop offset="1" stopColor="#0a1630" stopOpacity="0.55" /></linearGradient>
  </defs>
);

export const Sky: React.FC<{ id: string }> = ({ id }) => <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id})`} />;

export const Stars: React.FC<{ f: number; n?: number; seed?: number; maxY?: number }> = ({ f, n = 70, seed = 3, maxY = 700 }) => {
  const r = rnd(seed);
  return <g>{Array.from({ length: n }, (_, i) => {
    const x = -200 + r() * (W + 400), y = r() * maxY, s = 0.8 + r() * 2, ph = r() * 6.28;
    return <circle key={i} cx={x} cy={y} r={s} fill={i % 5 === 0 ? C.lgold : "#eaf2ff"} opacity={0.35 + 0.45 * (0.5 + 0.5 * Math.sin(f * 0.05 + ph))} />;
  })}</g>;
};

export const Moon: React.FC<{ x: number; y: number; r: number; f?: number; sun?: boolean }> = ({ x, y, r, f = 0, sun }) => (
  <g>
    <circle cx={x} cy={y} r={r * 3.2 * (1 + 0.03 * Math.sin(f * 0.04))} fill="url(#glowGold)" />
    <circle cx={x} cy={y} r={r} fill={sun ? "#fff0b8" : "#f6ecc8"} />
    {!sun && <g opacity={0.22} fill="#b9a56a"><circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.22} /><circle cx={x + r * 0.35} cy={y + r * 0.25} r={r * 0.16} /><circle cx={x + r * 0.1} cy={y - r * 0.5} r={r * 0.1} /></g>}
  </g>
);

export const Ridge: React.FC<{ y: number; amp: number; color: string; seed?: number; k?: number; x0?: number; x1?: number; bottom?: number; opacity?: number }> = ({ y, amp, color, seed = 1, k = 0.012, x0 = -420, x1 = W + 420, bottom = H + 400, opacity = 1 }) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 14) {
    const v = Math.sin(x * k + seed) * 0.55 + Math.sin(x * k * 2.3 + seed * 2.1) * 0.3 + Math.sin(x * k * 4.7 + seed * 0.7) * 0.15;
    pts.push(`${x},${(y - amp * v).toFixed(1)}`);
  }
  return <path d={`M${x0},${bottom} L${pts.join(" L")} L${x1},${bottom} Z`} fill={color} opacity={opacity} />;
};

export const Mist: React.FC<{ y: number; f: number; color?: string; opacity?: number; n?: number; seed?: number; h?: number }> = ({ y, f, color = C.mist, opacity = 0.35, n = 7, seed = 5, h = 46 }) => {
  const r = rnd(seed);
  return <g opacity={opacity}>{Array.from({ length: n }, (_, i) => {
    const w = 260 + r() * 260, x = -300 + ((r() * 1300 + f * (0.25 + r() * 0.35)) % 1500), yy = y + (r() - 0.5) * 70;
    return <ellipse key={i} cx={x} cy={yy} rx={w / 2} ry={h * (0.6 + r() * 0.6)} fill={color} />;
  })}</g>;
};

export const Cloud: React.FC<{ x: number; y: number; s?: number; color?: string; opacity?: number }> = ({ x, y, s = 1, color = "#ffffff", opacity = 0.9 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity} fill={color}>
    <ellipse cx={0} cy={0} rx={110} ry={34} /><ellipse cx={-60} cy={-14} rx={52} ry={34} /><ellipse cx={20} cy={-30} rx={62} ry={44} /><ellipse cx={72} cy={-8} rx={48} ry={30} />
  </g>
);

export const Pine: React.FC<{ x: number; y: number; h: number; color: string; tint?: string }> = ({ x, y, h, color, tint }) => {
  const w = h * 0.42;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-h * 0.03} y={-h * 0.18} width={h * 0.06} height={h * 0.18} fill={color} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-w * (1 - i * 0.18)},${-h * (0.14 + i * 0.2)} L0,${-h * (0.46 + i * 0.2)} L${w * (1 - i * 0.18)},${-h * (0.14 + i * 0.2)} Z`} fill={color} />)}
      {tint && <path d={`M0,${-h} L${w * 0.28},${-h * 0.62} L0,${-h * 0.66} Z`} fill={tint} opacity={0.35} />}
    </g>
  );
};

export const Bamboo: React.FC<{ x: number; h: number; w?: number; color?: string; f?: number; sway?: number; seed?: number }> = ({ x, h, w = 22, color = C.ink, f = 0, sway = 6, seed = 1 }) => {
  const r = rnd(seed), segs = 7, sh = h / segs;
  const dx = Math.sin(f * 0.022 + seed) * sway;
  return (
    <g transform={`translate(${x} ${H + 40})`}>
      {Array.from({ length: segs }, (_, i) => {
        const ox = dx * (i / segs) ** 1.5;
        return <g key={i}><rect x={-w / 2 + ox} y={-(i + 1) * sh} width={w} height={sh + 2} rx={w * 0.3} fill={color} />
          <rect x={-w / 2 - 3 + ox} y={-(i + 1) * sh - 3} width={w + 6} height={8} rx={4} fill={color} />
          {i > 1 && r() > 0.3 && <path d={`M${ox},${-(i + 0.5) * sh} q${40 * (r() > 0.5 ? 1 : -1)},-30 ${70 * (r() > 0.5 ? 1 : -1)},${-6}  q-30,22 -70,18 Z`} fill={color} />}</g>;
      })}
    </g>
  );
};

export const Lantern: React.FC<{ x: number; y: number; s?: number; f?: number; color?: string }> = ({ x, y, s = 1, f = 0, color = "#16306b" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-62} r={70 + 4 * Math.sin(f * 0.1)} fill="url(#glowGold)" opacity={0.8} />
    <rect x={-12} y={-30} width={24} height={30} fill={color} /><rect x={-24} y={-34} width={48} height={8} fill={color} />
    <rect x={-20} y={-76} width={40} height={42} fill={color} /><rect x={-10} y={-66} width={20} height={24} rx={3} fill={C.lgold} />
    <path d="M-34,-76 L0,-102 L34,-76 Z" fill={color} /><circle cx={0} cy={-106} r={5} fill={color} />
  </g>
);

export const Temple: React.FC<{ x: number; y: number; s?: number; color?: string; glow?: boolean }> = ({ x, y, s = 1, color = "#16306b", glow = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(0 ${-i * 62})`}>
      <rect x={-52 + i * 9} y={-44} width={104 - i * 18} height={44} fill={color} />
      {glow && <rect x={-12} y={-34} width={24} height={26} fill={C.lgold} opacity={0.85} />}
      <path d={`M${-86 + i * 14},-44 Q${-60 + i * 10},-52 ${-40 + i * 8},-64 L${40 - i * 8},-64 Q${60 - i * 10},-52 ${86 - i * 14},-44 Z`} fill={color} />
      <path d={`M${-86 + i * 14},-44 q-10,-2 -14,-12 q12,6 22,4 Z M${86 - i * 14},-44 q10,-2 14,-12 q-12,6 -22,4 Z`} fill={color} />
    </g>)}
    <rect x={-3} y={-210} width={6} height={30} fill={color} /><circle cx={0} cy={-214} r={6} fill={C.gold} />
  </g>
);

export const Tree: React.FC<{ x: number; y: number; s?: number; canopy: string; canopy2?: string; trunk?: string; bare?: number; f?: number }> = ({ x, y, s = 1, canopy, canopy2, trunk = "#0d1d44", bare = 0, f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-18,0 C-14,-80 -26,-150 -48,-210 L-30,-214 C-14,-170 -4,-150 6,-130 C16,-160 34,-190 66,-228 L74,-214 C46,-180 30,-140 24,-96 C26,-60 24,-30 22,0 Z" fill={trunk} />
    <g opacity={1 - bare}>
      {[[-70, -250, 78], [30, -300, 92], [100, -240, 72], [-10, -230, 70], [-110, -200, 56], [150, -200, 50]].map(([cx, cy, r], i) => (
        <g key={i}><circle cx={cx + Math.sin(f * 0.02 + i) * 3} cy={cy} r={r} fill={canopy} />{canopy2 && <circle cx={cx + 14} cy={cy - 12} r={r * 0.55} fill={canopy2} opacity={0.3} />}</g>
      ))}
    </g>
    {bare > 0 && <g opacity={bare} stroke={trunk} strokeWidth={7} strokeLinecap="round" fill="none"><path d="M-40,-210 L-110,-260 M-70,-236 L-100,-300 M66,-228 L130,-280 M96,-250 L140,-320 M6,-130 L-4,-300 M0,-240 L60,-330" /></g>}
  </g>
);

/** Falling gold leaves / petals */
export const Leaves: React.FC<{ f: number; n?: number; seed?: number; color?: string; speed?: number; x0?: number; wind?: number; size?: number }> = ({ f, n = 14, seed = 9, color = C.gold, speed = 1.6, x0 = -100, wind = 0.6, size = 1 }) => {
  const r = rnd(seed);
  return <g>{Array.from({ length: n }, (_, i) => {
    const sx = x0 + r() * (W + 200), sp = speed * (0.6 + r() * 0.8), ph = r() * 400, sz = (7 + r() * 8) * size, rot = r() * 360;
    const yy = ((f * sp + ph) % (H + 200)) - 100, xx = sx + Math.sin(f * 0.03 + i) * 40 + f * wind;
    return <ellipse key={i} cx={xx % (W + 300) - 80} cy={yy} rx={sz} ry={sz * 0.5} fill={color} opacity={0.85} transform={`rotate(${rot + f * 2} ${xx % (W + 300) - 80} ${yy})`} />;
  })}</g>;
};

export const Sparkles: React.FC<{ cx: number; cy: number; f: number; n?: number; spread?: number; seed?: number; rise?: number; color?: string }> = ({ cx, cy, f, n = 16, spread = 160, seed = 4, rise = 1.2, color = C.lgold }) => {
  const r = rnd(seed);
  return <g>{Array.from({ length: n }, (_, i) => {
    const a = r() * 6.28, d = r() * spread, ph = r() * 200, life = ((f + ph) % 200) / 200;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.6 - life * 90 * rise;
    return <circle key={i} cx={x} cy={y} r={2 + r() * 3.5} fill={color} opacity={Math.sin(life * Math.PI) * 0.9} />;
  })}</g>;
};

export const Orb: React.FC<{ x: number; y: number; r: number; f?: number; glow?: number }> = ({ x, y, r, f = 0, glow = 1 }) => (
  <g>
    <circle cx={x} cy={y} r={r * 2.6 * (1 + 0.05 * Math.sin(f * 0.12))} fill="url(#glowGold)" opacity={glow} />
    <circle cx={x} cy={y} r={r} fill="url(#orb)" stroke={C.gold} strokeWidth={2} />
    <ellipse cx={x - r * 0.3} cy={y - r * 0.35} rx={r * 0.28} ry={r * 0.18} fill="#fff" opacity={0.6} />
  </g>
);

export const Lotus: React.FC<{ x: number; y: number; s?: number; f?: number; open?: number }> = ({ x, y, s = 1, f = 0, open = 1 }) => (
  <g transform={`translate(${x} ${y + Math.sin(f * 0.05 + x) * 2}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={44} ry={9} fill={C.teal} opacity={0.8} />
    {[-52, -26, 0, 26, 52].map((a, i) => (
      <path key={i} d="M0,0 C-16,-14 -14,-34 0,-48 C14,-34 16,-14 0,0 Z" transform={`rotate(${a * open})`} fill={i === 2 ? C.lgold : C.pale} stroke={C.gold} strokeWidth={1.5} />
    ))}
  </g>
);

export const Water: React.FC<{ y: number; f: number; reflect?: string; h?: number }> = ({ y, f, h = 700 }) => (
  <g>
    <rect x={-420} y={y} width={W + 840} height={h} fill="url(#water)" />
    {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={((i * 197 + f * (0.3 + (i % 3) * 0.15)) % (W + 400)) - 100} cy={y + 24 + i * 34} rx={70 + (i % 4) * 30} ry={3} fill={C.pale} opacity={0.18} />)}
  </g>
);

// ---------------------------------------------------------------------------- the monk
export type MonkProps = {
  x: number; y: number; s?: number; f: number; pose?: "sit" | "stand" | "walk" | "tea";
  arm?: "down" | "hold" | "stop" | "open" | "clench"; eyes?: "closed" | "open"; blind?: number; flip?: boolean; breath?: number; aura?: number; robe?: string;
};
export const Monk: React.FC<MonkProps> = ({ x, y, s = 1, f, pose = "sit", arm = "down", eyes = "closed", blind = 0, flip, breath = 1, aura = 0, robe = C.indigo }) => {
  const br = 1 + 0.016 * breath * Math.sin((f / 30) * 1.37);
  const stroke = { stroke: C.ink, strokeWidth: 3.2, strokeLinejoin: "round" as const };
  const walk = pose === "walk" ? Math.sin(f * 0.22) : 0;
  const bob = pose === "walk" ? Math.abs(Math.sin(f * 0.22)) * -9 : 0;
  const headY = pose === "sit" || pose === "tea" ? -240 : -232;
  const blink = (f % 110) > 104 ? 0.2 : 1;
  const Head = (
    <g transform={`translate(0 ${headY})`}>
      <circle cx={-40} cy={4} r={9} fill={C.skin} {...stroke} /><circle cx={40} cy={4} r={9} fill={C.skin} {...stroke} />
      <circle cx={0} cy={0} r={41} fill={C.skin} {...stroke} />
      <path d="M-26,-26 Q0,-42 26,-26" fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={5} strokeLinecap="round" />
      {eyes === "closed"
        ? <g fill="none" stroke={C.ink} strokeWidth={3.2} strokeLinecap="round"><path d="M-22,0 q8,7 16,0" /><path d="M6,0 q8,7 16,0" /></g>
        : <g fill={C.ink}><ellipse cx={-13} cy={-1} rx={4} ry={5.5 * blink} /><ellipse cx={13} cy={-1} rx={4} ry={5.5 * blink} /></g>}
      <g fill="none" stroke={C.ink} strokeWidth={2.6} strokeLinecap="round"><path d="M-25,-12 q10,-5 18,-1" /><path d="M7,-13 q9,-4 18,1" /><path d="M-9,20 q9,7 18,0" /></g>
      <ellipse cx={-24} cy={12} rx={7} ry={4} fill="#e29a86" opacity={0.35} /><ellipse cx={24} cy={12} rx={7} ry={4} fill="#e29a86" opacity={0.35} />
      {blind > 0.01 && <g opacity={blind}><rect x={-46} y={-14} width={92} height={24} rx={8} fill="#13224a" stroke={C.ink} strokeWidth={3} /><path d="M-46,-4 h92" stroke={C.gold} strokeWidth={2} strokeDasharray="6 5" /></g>}
    </g>
  );
  const Sash = <path d="M-44,-196 L-12,-202 L66,-92 L66,-62 Z" fill={C.gold} opacity={0.92} {...stroke} strokeWidth={2.4} />;
  const hand = (cx: number, cy: number, r = 13) => <circle cx={cx} cy={cy} r={r} fill={C.skin} {...stroke} />;
  const sleeve = (d: string) => <path d={d} fill="none" stroke={C.ink} strokeWidth={30} strokeLinecap="round" />;
  const sleeveIn = (d: string) => <path d={d} fill="none" stroke={robe} strokeWidth={23} strokeLinecap="round" />;
  const arms = () => {
    if (pose === "sit") return <g><ellipse cx={0} cy={-78} rx={50} ry={20} fill={robe} {...stroke} /><ellipse cx={0} cy={-84} rx={27} ry={12} fill={C.skin} {...stroke} /><path d="M-14,-84 h28" stroke={C.ink} strokeWidth={2.4} /></g>;
    if (pose === "tea") return <g>{sleeve("M-44,-176 Q-70,-120 -30,-92")}{sleeveIn("M-44,-176 Q-70,-120 -30,-92")}{sleeve("M44,-176 Q70,-120 30,-92")}{sleeveIn("M44,-176 Q70,-120 30,-92")}{hand(-26, -92)}{hand(26, -92)}</g>;
    const L = arm === "stop" ? "M-44,-170 Q-86,-190 -78,-262" : arm === "open" ? "M-44,-170 Q-74,-150 -70,-90" : "M-44,-170 Q-66,-130 -58,-84";
    const Rr = arm === "hold" ? "M44,-170 Q92,-190 88,-262" : arm === "stop" ? "M44,-170 Q86,-190 78,-262" : arm === "open" ? "M44,-170 Q94,-186 98,-250" : arm === "clench" ? "M44,-170 Q86,-186 82,-250" : walk ? `M44,-170 Q${60 + walk * 14},-130 ${56 + walk * 16},-84` : "M44,-170 Q66,-130 58,-84";
    const lEnd: [number, number] = arm === "stop" ? [-78, -262] : arm === "open" ? [-70, -90] : [walk ? -56 - walk * 16 : -58, -84];
    const rEnd: [number, number] = arm === "hold" ? [88, -262] : arm === "stop" ? [78, -262] : arm === "open" ? [98, -250] : arm === "clench" ? [82, -250] : [walk ? 56 + walk * 16 : 58, -84];
    return <g>{sleeve(L)}{sleeveIn(L)}{sleeve(Rr)}{sleeveIn(Rr)}{hand(lEnd[0], lEnd[1], arm === "stop" ? 16 : 13)}{hand(rEnd[0], rEnd[1], arm === "stop" || arm === "open" ? 16 : arm === "clench" ? 15 : 13)}
      {arm === "clench" && <path d={`M${rEnd[0] - 9},${rEnd[1] - 2} h18 M${rEnd[0] - 8},${rEnd[1] + 5} h16`} stroke={C.ink} strokeWidth={2.2} />}</g>;
  };
  return (
    <g transform={`translate(${x} ${y + bob * s}) scale(${flip ? -s : s} ${s})`}>
      {aura > 0 && <circle cx={0} cy={-150} r={190} fill="url(#glowGold)" opacity={aura} />}
      <ellipse cx={0} cy={4} rx={pose === "sit" ? 120 : 62} ry={10} fill={C.ink} opacity={0.22} />
      {pose === "sit" || pose === "tea" ? (
        <g>
          <ellipse cx={0} cy={-12} rx={104} ry={24} fill={C.navy} {...stroke} /><ellipse cx={0} cy={-18} rx={84} ry={14} fill={C.indigo} stroke={C.gold} strokeWidth={2.4} />
          <ellipse cx={0} cy={-44} rx={112} ry={38} fill={robe} {...stroke} />
          <path d="M-60,-130 C-100,-60 100,-60 60,-130" fill="none" stroke={C.ink} strokeOpacity={0.25} strokeWidth={3} />
          <g transform={`translate(0 -48) scale(1 ${br}) translate(0 48)`}>
            <path d="M-64,-48 C-66,-110 -56,-160 -44,-196 Q0,-212 44,-196 C56,-160 66,-110 64,-48 Z" fill={robe} {...stroke} />
            {Sash}<rect x={-12} y={-214} width={24} height={22} fill={C.skin} {...stroke} />
            {arms()}{Head}
          </g>
        </g>
      ) : (
        <g>
          {pose === "walk" && <g><ellipse cx={-22 + walk * 16} cy={-4} rx={22} ry={10} fill={C.ink} /><ellipse cx={22 - walk * 16} cy={-4} rx={22} ry={10} fill={C.ink} /></g>}
          {pose === "stand" && <g><ellipse cx={-22} cy={-4} rx={22} ry={10} fill={C.ink} /><ellipse cx={22} cy={-4} rx={22} ry={10} fill={C.ink} /></g>}
          <g transform={`translate(0 -4) scale(1 ${br}) translate(0 4)`}>
            <path d="M-56,-6 L-46,-168 Q0,-190 46,-168 L56,-6 Q0,6 -56,-6 Z" fill={robe} {...stroke} />
            <path d="M-6,-8 L-6,-160" stroke={C.ink} strokeOpacity={0.25} strokeWidth={3} />
            {Sash}<rect x={-12} y={-198} width={24} height={20} fill={C.skin} {...stroke} />
            {arms()}{Head}
          </g>
        </g>
      )}
    </g>
  );
};

export const Thought: React.FC<{ x: number; y: number; s?: number; opacity?: number; label?: string }> = ({ x, y, s = 1, opacity = 1, label = "…" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <ellipse cx={0} cy={0} rx={62} ry={38} fill="#eaf2ff" stroke={C.indigo} strokeWidth={3} />
    <circle cx={-48} cy={46} r={9} fill="#eaf2ff" stroke={C.indigo} strokeWidth={2.4} /><circle cx={-64} cy={64} r={5} fill="#eaf2ff" stroke={C.indigo} strokeWidth={2} />
    <text x={0} y={10} textAnchor="middle" fontFamily={FONT} fontSize={label.length > 3 ? 22 : 30} fontWeight={700} fill={C.indigo}>{label}</text>
  </g>
);

// Zen short: flat 2D cartoon, blue + gold, three depth layers (back / mid / front) with parallax, timed to the voice words.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Bamboo, C, Cloud, Defs, FONT, H, Lantern, Leaves, Lotus, Mist, Monk, Moon, Orb, Pine, Ridge, Sky, Sparkles, Stars, Temple, Thought, Tree, W, Water, clamp, ease, rnd, seg } from "./art";

export const FPS = 30;
export const SHORT_FRAMES = 2550; // 85.0 s
export const STARTS = [0, 5.6, 10.3, 15.0, 18.8, 26.9, 32.2, 40.3, 49.7, 59.0, 66.6, 72.9, 85.0];
const XF = 10; // cross-fade frames

const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(k)).toString(16).padStart(2, "0")).join("");
};

type SP = { f: number; n: number; t: number };
/** parallax layer: d = depth factor (0.2 back .. 1 mid .. 2.2 front), pan = total drift in px over the shot */
const Lay: React.FC<{ p: number; d: number; pan: number; dy?: number; children: React.ReactNode }> = ({ p, d, pan, dy = 0, children }) => (
  <g transform={`translate(${(0.5 - p) * pan * d} ${(0.5 - p) * dy * d})`}>{children}</g>
);
const Cam: React.FC<{ p: number; z0?: number; z1?: number; cy?: number; children: React.ReactNode }> = ({ p, z0 = 1, z1 = 1.06, cy = 700, children }) => {
  const z = z0 + (z1 - z0) * p;
  return <g transform={`translate(${W / 2} ${cy}) scale(${z}) translate(${-W / 2} ${-cy})`}>{children}</g>;
};
const Fade: React.FC<{ y: number }> = ({ y }) => <rect x={-400} y={y} width={W + 800} height={H + 400 - y} fill="url(#fade)" />;

// 1 ---------------------------------------------------------------- hook: night, moon, a figure on the shore
const S1: React.FC<SP> = ({ f, n }) => {
  const p = f / n;
  return (
    <Cam p={p} z0={1.02} z1={1.1} cy={760}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.15} pan={160}><Stars f={f} /><Moon x={470} y={330} r={80} f={f} /></Lay>
      <Lay p={p} d={0.3} pan={160}><Ridge y={770} amp={100} color="#1b3a7a" seed={1} /></Lay>
      <Lay p={p} d={0.5} pan={160}><Ridge y={850} amp={70} color="#12285a" seed={3.3} /><Mist y={840} f={f} opacity={0.3} /></Lay>
      <Lay p={p} d={1} pan={160}>
        <Water y={905} f={f} />
        {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={470 + (i % 2 ? 8 : -8)} cy={925 + i * 26} rx={70 - i * 8} ry={4} fill={C.lgold} opacity={0.5 - i * 0.06} />)}
        <Pine x={620} y={915} h={300} color="#0c1d46" /><Pine x={560} y={920} h={220} color="#0c1d46" />
        <ellipse cx={230} cy={1022} rx={150} ry={34} fill={C.ink} /><ellipse cx={230} cy={1012} rx={130} ry={24} fill="#16306b" />
        <Monk x={230} y={1005} s={1.15} f={f} pose="stand" eyes="open" />
        <Leaves f={f} n={9} seed={5} speed={1.2} />
      </Lay>
      <Lay p={p} d={2.2} pan={160}><Bamboo x={20} h={1000} f={f} seed={2} /><Bamboo x={720} h={860} f={f} seed={7} /></Lay>
      <Fade y={900} />
    </Cam>
  );
};

// 2 ---------------------------------------------------------------- Buddha under the tree (dawn, gold aura)
const S2: React.FC<SP> = ({ f, n }) => {
  const p = f / n;
  return (
    <Cam p={p} z0={1} z1={1.08} cy={820}>
      <Sky id="skyDawn" />
      <Lay p={p} d={0.2} pan={120}><Moon x={360} y={520} r={92} f={f} sun /></Lay>
      <Lay p={p} d={0.35} pan={120}><Ridge y={760} amp={90} color="#7fa3d8" seed={2} /></Lay>
      <Lay p={p} d={0.6} pan={120}><Ridge y={840} amp={60} color="#3f6fb8" seed={4.1} /><Mist y={850} f={f} opacity={0.4} /></Lay>
      <Lay p={p} d={1} pan={120}>
        <Ridge y={1000} amp={22} color="#1b3a7a" seed={6} k={0.006} />
        <Tree x={360} y={985} s={1.55} canopy={C.teal} canopy2={C.lgold} f={f} />
        <Monk x={360} y={990} s={1.0} f={f} pose="sit" aura={0.95} />
        <Leaves f={f} n={12} seed={8} speed={1.0} wind={0.3} />
        <Sparkles cx={360} cy={820} f={f} n={14} spread={170} />
      </Lay>
      <Lay p={p} d={2.2} pan={120}><Bamboo x={-10} h={820} f={f} seed={4} /><Bamboo x={735} h={700} f={f} seed={9} /></Lay>
      <Fade y={980} />
    </Cam>
  );
};

// 3 ---------------------------------------------------------------- attachment: clutching a golden orb
const S3: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, grip = seg(t, 12.6, 13.4), pulse = 1 + 0.04 * Math.sin(f * 0.3) * grip;
  const hx = 300 + 86 * 1.4, hy = 1000 - 262 * 1.4;
  return (
    <Cam p={p} z0={1} z1={1.07} cy={800}>
      <Sky id="skyDusk" />
      <Lay p={p} d={0.3} pan={110}><Ridge y={800} amp={90} color="#5d86c4" seed={5} /></Lay>
      <Lay p={p} d={0.6} pan={110}><Ridge y={880} amp={60} color="#2a509a" seed={1.7} /><Pine x={90} y={900} h={280} color="#16306b" /><Pine x={640} y={905} h={330} color="#16306b" /></Lay>
      <Lay p={p} d={1} pan={110}>
        <ellipse cx={300} cy={1005} rx={190} ry={30} fill="#0f2350" />
        <Monk x={300} y={1000} s={1.4} f={f} pose="stand" arm={grip > 0.5 ? "clench" : "hold"} eyes="open" />
        {[[-30, -150], [20, -190], [-60, -100]].map(([dx, dy], i) => (
          <path key={i} d={`M${300 + dx * 1.4},${1000 + dy * 1.4} Q${(300 + dx * 1.4 + hx) / 2 + 20 * Math.sin(f * 0.1 + i)},${(1000 + dy * 1.4 + hy - 80) / 2} ${hx},${hy - 20}`} fill="none" stroke={C.gold} strokeWidth={4} strokeDasharray="10 7" opacity={0.35 + 0.55 * grip} />
        ))}
        <g transform={`translate(${hx} ${hy - 48}) scale(${pulse}) translate(${-hx} ${-(hy - 48)})`}><Orb x={hx} y={hy - 48} r={40} f={f} glow={0.6 + 0.4 * grip} /></g>
      </Lay>
      <Lay p={p} d={2.2} pan={110}><Bamboo x={700} h={900} f={f} seed={12} /></Lay>
      <Fade y={960} />
    </Cam>
  );
};

// 4 ---------------------------------------------------------------- ignorance: blindfold + fog that lifts
const S4: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, lift = seg(t, 16.8, 18.6), blind = 1 - seg(t, 16.8, 17.7);
  return (
    <Cam p={p} z0={1} z1={1.08} cy={760}>
      <Sky id="skyMist" />
      <Lay p={p} d={0.2} pan={90}><g opacity={lift}><Moon x={360} y={470} r={72} f={f} sun /></g></Lay>
      <Lay p={p} d={0.4} pan={90}><Ridge y={800} amp={80} color="#3f6fb8" seed={3} opacity={0.4 + 0.6 * lift} /></Lay>
      <Lay p={p} d={0.7} pan={90}><Ridge y={880} amp={60} color="#223f7e" seed={6} /><Mist y={820} f={f} opacity={0.75 - 0.5 * lift} n={9} seed={2} h={70} /></Lay>
      <Lay p={p} d={1} pan={90}>
        <ellipse cx={360} cy={1012} rx={170} ry={28} fill="#0f2350" />
        <Monk x={360} y={1005} s={1.45} f={f} pose="stand" eyes={blind > 0.5 ? "closed" : "open"} blind={blind} />
        <Sparkles cx={360} cy={650} f={f} n={10} spread={150} />
      </Lay>
      <Lay p={p} d={1.6} pan={90}><Mist y={940} f={f * 1.4} opacity={0.7 - 0.55 * lift} n={8} seed={9} h={80} color="#e6eef9" /></Lay>
      <Lay p={p} d={2.2} pan={90}><Bamboo x={30} h={960} f={f} seed={5} /></Lay>
      <Fade y={980} />
    </Cam>
  );
};

// 5 ---------------------------------------------------------------- everything changes: seasons, people, thoughts
const People: React.FC<{ f: number; t: number }> = ({ f, t }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const x = -120 + ((t - 21.2 - i * 0.55) * 150), bob = Math.abs(Math.sin(f * 0.2 + i)) * -6;
      if (t < 21.2) return null;
      return <g key={i} transform={`translate(${x} ${1060 + bob}) scale(${1.1 - i * 0.12})`}>
        <ellipse cx={0} cy={-120} rx={30} ry={58} fill={C.ink} /><circle cx={0} cy={-190} r={26} fill={C.ink} /><rect x={-22} y={-70} width={44} height={70} rx={10} fill={C.ink} />
      </g>;
    })}
  </g>
);
const S5: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, q = seg(t, 18.9, 24.0) * 3;
  const canopy = q < 1 ? mix("#dbe8fa", C.teal, q) : q < 2 ? mix(C.teal, C.gold, q - 1) : C.gold;
  const bare = seg(q, 2.2, 2.9), autumn = q > 1.6 && q < 3;
  const stopT = seg(t, 24.4, 25.3);
  return (
    <Cam p={p} z0={1} z1={1.07} cy={820}>
      <Sky id="skyDawn" />
      <Lay p={p} d={0.2} pan={200}><Moon x={150} y={380} r={70} f={f} sun /></Lay>
      <Lay p={p} d={0.35} pan={200}><Ridge y={780} amp={90} color="#7fa3d8" seed={8} /></Lay>
      <Lay p={p} d={0.6} pan={200}><Ridge y={860} amp={60} color="#3f6fb8" seed={2.2} /><Mist y={870} f={f} opacity={0.35} /></Lay>
      <Lay p={p} d={1} pan={200}>
        <Ridge y={1010} amp={20} color="#1b3a7a" seed={5} k={0.005} />
        <Tree x={470} y={990} s={1.6} canopy={canopy} canopy2={mix(canopy, "#ffffff", 0.3)} bare={bare} f={f} />
        {autumn && <Leaves f={f * 1.4} n={22} seed={11} speed={2.0} wind={0.8} />}
        <g opacity={stopT}><Monk x={170} y={1010} s={1.2} f={f} pose="stand" arm="stop" eyes="open" /></g>
      </Lay>
      <Lay p={p} d={2.2} pan={200}><People f={f} t={t} /></Lay>
      {t > 22.5 && [["…", 160, 560, 0], ["?", 300, 470, 0.5], ["!", 560, 520, 1.0]].map(([l, x, y, d], i) => {
        const a = seg(t, 22.5 + (d as number), 23.2 + (d as number)) * (1 - seg(t, 24.2, 24.8));
        return <Thought key={i} x={x as number} y={(y as number) - (t - 22.5) * 18} s={0.9} opacity={a} label={l as string} />;
      })}
      <Fade y={980} />
    </Cam>
  );
};

// 6 ---------------------------------------------------------------- the path begins
const S6: React.FC<SP> = ({ f, n }) => {
  const p = f / n, e = ease(p);
  const path = (w0: number, w1: number) => {
    const L: string[] = [], R: string[] = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20, y = 1180 - u * 420, cx = 300 + 90 * Math.sin(u * 3.2) + u * 60, w = w0 + (w1 - w0) * u;
      L.push(`${cx - w},${y}`); R.unshift(`${cx + w},${y}`);
    }
    return `M${L.join(" L")} L${R.join(" L")} Z`;
  };
  const u = e, mx = 300 + 90 * Math.sin(u * 3.2) + u * 60 - 8, my = 1160 - u * 400, ms = 1.3 - u * 0.78;
  return (
    <Cam p={p} z0={1} z1={1.05} cy={800}>
      <Sky id="skyDawn" />
      <Lay p={p} d={0.2} pan={90}><Moon x={400} y={600} r={86} f={f} sun /></Lay>
      <Lay p={p} d={0.35} pan={90}><Ridge y={740} amp={80} color="#7fa3d8" seed={1.2} /><Temple x={450} y={745} s={0.55} color="#2a509a" /></Lay>
      <Lay p={p} d={0.6} pan={90}><Ridge y={830} amp={60} color="#3f6fb8" seed={3.9} /><Mist y={830} f={f} opacity={0.4} /></Lay>
      <Lay p={p} d={1} pan={90}>
        <Ridge y={900} amp={30} color="#1b3a7a" seed={7} />
        <path d={path(120, 18)} fill={C.lgold} opacity={0.9} /><path d={path(96, 12)} fill="#f8ecc0" opacity={0.7} />
        <Pine x={80} y={1000} h={420} color="#0f2350" /><Pine x={640} y={980} h={380} color="#0f2350" /><Pine x={690} y={1010} h={300} color="#16306b" />
        <Monk x={mx} y={my} s={ms} f={f} pose="walk" eyes="open" />
      </Lay>
      <Lay p={p} d={2.2} pan={90}><Bamboo x={20} h={1050} f={f} seed={3} /></Lay>
      <Leaves f={f} n={7} seed={6} />
      <Fade y={1000} />
    </Cam>
  );
};

// 7 ---------------------------------------------------------------- zazen: posture cues
const S7: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, back = seg(t, 36.4, 37.2), hands = seg(t, 37.9, 38.6), gaze = seg(t, 39.2, 39.9);
  const mx = 360, my = 1010, s = 1.6;
  return (
    <Cam p={p} z0={1} z1={1.07} cy={860}>
      <Sky id="skyDawn" />
      <Lay p={p} d={0.2} pan={70}><Moon x={360} y={620} r={150} f={f} sun /></Lay>
      <Lay p={p} d={0.35} pan={70}><Ridge y={800} amp={70} color="#7fa3d8" seed={2.5} /></Lay>
      <Lay p={p} d={0.6} pan={70}><Ridge y={870} amp={44} color="#3f6fb8" seed={4.4} /><Mist y={880} f={f} opacity={0.35} /></Lay>
      <Lay p={p} d={1} pan={70}>
        <Water y={930} f={f} />
        <ellipse cx={mx} cy={my + 6} rx={260} ry={44} fill="#16306b" /><ellipse cx={mx} cy={my} rx={240} ry={34} fill="#2a509a" />
        <Monk x={mx} y={my} s={s} f={f} pose="sit" aura={0.8} />
        <g opacity={back}><line x1={mx} y1={my - 40 * s} x2={mx} y2={my - (210 + 60 * back) * s} stroke={C.lgold} strokeWidth={5} strokeDasharray="12 9" /><path d={`M${mx - 18},${my - 330 * s + 18} L${mx},${my - 345 * s} L${mx + 18},${my - 330 * s + 18}`} fill="none" stroke={C.lgold} strokeWidth={5} strokeLinecap="round" /></g>
        <g opacity={hands}><ellipse cx={mx} cy={my - 84 * s} rx={70 + 6 * Math.sin(f * 0.15)} ry={38} fill="none" stroke={C.lgold} strokeWidth={5} /><ellipse cx={mx} cy={my - 84 * s} rx={110} ry={60} fill="url(#glowGold)" opacity={0.6} /></g>
        <g opacity={gaze * 0.75}><path d={`M${mx - 20},${my - 236 * s} L${mx - 70},${my - 40} L${mx + 70},${my - 40} L${mx + 20},${my - 236 * s} Z`} fill="url(#glowGold)" /></g>
        <Sparkles cx={mx} cy={my - 260} f={f} n={12} spread={200} seed={14} />
      </Lay>
      <Lay p={p} d={2.2} pan={70}><Bamboo x={10} h={1100} f={f} seed={21} /><Bamboo x={712} h={940} f={f} seed={5} /></Lay>
      <Fade y={1040} />
    </Cam>
  );
};

// 8 ---------------------------------------------------------------- breathing + counting
const S8: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, cyc = (t % 4.6) / 4.6, br = 0.5 - 0.5 * Math.cos(cyc * 2 * Math.PI);
  const counting = t >= 43.6 && t < 48.4, cnt = counting ? Math.min(10, Math.floor((t - 43.6) / 0.38) + 1) : t >= 48.9 ? 1 : 0;
  const mx = 360, my = 1010, s = 1.3;
  return (
    <Cam p={p} z0={1} z1={1.08} cy={860}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.15} pan={60}><Stars f={f} seed={8} /><Moon x={580} y={300} r={62} f={f} /></Lay>
      <Lay p={p} d={0.35} pan={60}><Ridge y={820} amp={80} color="#1b3a7a" seed={9} /></Lay>
      <Lay p={p} d={0.6} pan={60}><Ridge y={880} amp={50} color="#12285a" seed={2} /><Mist y={890} f={f} opacity={0.28} /></Lay>
      <Lay p={p} d={1} pan={60}>
        <Water y={940} f={f} />
        <ellipse cx={mx} cy={my + 6} rx={220} ry={40} fill="#0f2350" /><ellipse cx={mx} cy={my} rx={200} ry={30} fill="#1b3a7a" />
        <circle cx={mx} cy={my - 130 * s} r={(130 + 70 * br) * s} fill="none" stroke={C.pale} strokeWidth={6} opacity={0.25 + 0.4 * br} />
        <circle cx={mx} cy={my - 130 * s} r={(130 + 70 * br) * s} fill="url(#glowPale)" opacity={0.35} />
        <Monk x={mx} y={my} s={s} f={f} pose="sit" breath={1.6} />
        {Array.from({ length: 3 }, (_, i) => { const k = ((cyc + i * 0.12) % 1); const ex = br < 0.5 ? 0 : 1; return <ellipse key={i} cx={mx + (k * 60 + 10) * (i - 1) * 0.5} cy={my - 218 * s + 36 - k * 40} rx={12 + k * 24} ry={6 + k * 8} fill={C.pale} opacity={ex * (1 - k) * 0.6} />; })}
        <Sparkles cx={mx} cy={my - 220} f={f} n={8} spread={190} seed={17} color={C.pale} />
      </Lay>
      <Lay p={p} d={2.2} pan={60}><Bamboo x={20} h={900} f={f} seed={31} /></Lay>
      <Fade y={1040} />
      {/* ten counting dots */}
      <g opacity={seg(t, 42.8, 43.5) * (1 - seg(t, 57.0, 57.0))}>
        {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={360 + (i - 4.5) * 54} cy={400} r={i < cnt ? 17 : 12} fill={i < cnt ? C.lgold : "none"} stroke={C.lgold} strokeWidth={3.5} opacity={i < cnt ? 1 : 0.55} />)}
        {Array.from({ length: 10 }, (_, i) => <text key={"n" + i} x={360 + (i - 4.5) * 54} y={460} textAnchor="middle" fontFamily={FONT} fontSize={22} fill={C.pale} opacity={0.8}>{i + 1}</text>)}
      </g>
    </Cam>
  );
};

// 9 ---------------------------------------------------------------- mindful daily life: walk, eat
const S9: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, A = 1 - seg(t, 54.7, 55.2), B = seg(t, 54.7, 55.2);
  return (
    <Cam p={p} z0={1} z1={1.06} cy={820}>
      <Sky id="skyDay" />
      <Lay p={p} d={0.2} pan={120}><Cloud x={150} y={260} s={1.1} /><Cloud x={560} y={400} s={0.8} opacity={0.8} /><Moon x={560} y={230} r={60} f={f} sun /></Lay>
      <Lay p={p} d={0.35} pan={120}><Ridge y={800} amp={80} color="#8fb6e6" seed={3.5} /></Lay>
      <Lay p={p} d={0.6} pan={120}><Ridge y={880} amp={50} color="#4f7fc4" seed={1.1} /></Lay>
      <Lay p={p} d={1} pan={120}>
        <Ridge y={990} amp={16} color="#1b3a7a" seed={4} k={0.005} />
        {[60, 150, 590, 660].map((x, i) => <Bamboo key={i} x={x} h={620 + (i % 2) * 120} w={16} color="#1f4a8a" f={f} seed={i + 40} />)}
        <g opacity={A}>
          <rect x={-420} y={1000} width={W + 840} height={26} fill="#16306b" />
          {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={((i * 120 - f * 3) % 900) - 80} cy={1012} rx={34} ry={7} fill="#2a509a" />)}
          <Monk x={360} y={1000} s={1.45} f={f} pose="walk" eyes="open" />
        </g>
        <g opacity={B}>
          <rect x={150} y={930} width={420} height={22} rx={6} fill="#8a5a2a" opacity={0} />
          <rect x={150} y={930} width={420} height={22} rx={6} fill="#2a509a" stroke={C.ink} strokeWidth={3} /><rect x={190} y={952} width={22} height={70} fill="#16306b" /><rect x={508} y={952} width={22} height={70} fill="#16306b" />
          <Monk x={360} y={1010} s={1.35} f={f} pose="tea" eyes="closed" />
          <g transform="translate(360 872)"><path d="M-48,0 h96 q-6,44 -48,44 q-42,0 -48,-44 Z" fill="#f4f1e6" stroke={C.ink} strokeWidth={3.2} /><path d="M-40,2 q40,-26 80,0" fill="#f7e8b4" stroke={C.ink} strokeWidth={2} />
            {[0, 1, 2].map((i) => <path key={i} d={`M${-14 + i * 14},-8 q-10,-22 0,-40 q10,-18 0,-36`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.55 * (0.6 + 0.4 * Math.sin(f * 0.1 + i))} transform={`translate(0 ${-((f * 0.6 + i * 14) % 30)})`} />)}</g>
        </g>
        <Leaves f={f} n={6} seed={19} speed={1.0} />
      </Lay>
      <Lay p={p} d={2.2} pan={120}><Bamboo x={-14} h={980} f={f} seed={7} /><Bamboo x={730} h={900} f={f} seed={13} /></Lay>
      <Fade y={1040} />
    </Cam>
  );
};

// 10 --------------------------------------------------------------- thoughts like clouds
const S10: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  const L = ["?", "…", "!", "…", "?", "…"];
  return (
    <Cam p={p} z0={1} z1={1.06} cy={900}>
      <Sky id="skyDay" />
      <Lay p={p} d={0.2} pan={160}><Moon x={420} y={300} r={70} f={f} sun /><Cloud x={120} y={200} s={1.3} /><Cloud x={600} y={520} s={1.0} opacity={0.75} /></Lay>
      <Lay p={p} d={0.5} pan={160}><Cloud x={300} y={420} s={1.5} opacity={0.9} /><Cloud x={-40} y={640} s={1.2} opacity={0.7} /></Lay>
      <Lay p={p} d={0.8} pan={160}><Ridge y={900} amp={40} color="#4f7fc4" seed={2} /></Lay>
      <Lay p={p} d={1} pan={160}>
        <Ridge y={1000} amp={26} color="#1b3a7a" seed={5} k={0.006} />
        <Monk x={360} y={1005} s={1.1} f={f} pose="sit" />
        {L.map((l, i) => {
          const k = ((t - 59.9 - i * 1.15) / 6.5);
          if (k < 0 || k > 1) return null;
          return <Thought key={i} x={160 + k * 700} y={540 - (i % 3) * 90 - k * 40 + 14 * Math.sin(f * 0.05 + i)} s={0.75 + (i % 2) * 0.2} opacity={Math.sin(clamp(k) * Math.PI) * 0.95} label={l} />;
        })}
      </Lay>
      <Lay p={p} d={2.0} pan={160}><Cloud x={80} y={1090} s={1.6} opacity={0.9} /><Cloud x={640} y={1130} s={1.4} opacity={0.85} /></Lay>
    </Cam>
  );
};

// 11 --------------------------------------------------------------- letting go
const S11: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, rel = seg(t, 68.4, 72.0), mx = 300, my = 1000, s = 1.4;
  const hx = mx + 90 * s, hy = my - 262 * s;
  const oy = hy - 48 - rel * 900, fadeO = 1 - seg(t, 70.6, 72.2);
  const rest = seg(t, 71.5, 72.3);
  return (
    <Cam p={p} z0={1} z1={1.06} cy={820}>
      <Sky id="skyDusk" />
      <Lay p={p} d={0.3} pan={100}><Ridge y={800} amp={80} color="#5d86c4" seed={6.3} /></Lay>
      <Lay p={p} d={0.6} pan={100}><Ridge y={880} amp={50} color="#2a509a" seed={2.8} /><Mist y={880} f={f} opacity={0.3} /></Lay>
      <Lay p={p} d={1} pan={100}>
        <Water y={1010} f={f} h={500} />
        <ellipse cx={mx} cy={1008} rx={190} ry={30} fill="#0f2350" />
        <Monk x={mx} y={my} s={s} f={f} pose="stand" arm={rest > 0.5 ? "down" : rel > 0.01 ? "open" : "clench"} eyes={rest > 0.5 ? "closed" : "open"} />
        <g opacity={fadeO}><Orb x={hx} y={oy} r={40 - 10 * rel} f={f} /></g>
        <Sparkles cx={hx} cy={hy - 100 - rel * 500} f={f} n={16} spread={90} seed={23} rise={2} />
      </Lay>
      <Lay p={p} d={1.6} pan={100}><Lotus x={560} y={1090} s={1.3} f={f} /><Lotus x={150} y={1130} s={1.1} f={f} /><Lotus x={400} y={1170} s={1.5} f={f} /></Lay>
      <Fade y={1100} />
    </Cam>
  );
};

// 12 --------------------------------------------------------------- closing: sunrise, follow
const S12: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, rise = ease(p), mx = 360, my = 1010, s = 1.45;
  return (
    <Cam p={p} z0={1} z1={1.09} cy={880}>
      <Sky id="skyDawn" />
      <Lay p={p} d={0.2} pan={60}><Moon x={360} y={760 - rise * 250} r={110} f={f} sun /></Lay>
      <Lay p={p} d={0.35} pan={60}><Ridge y={800} amp={70} color="#7fa3d8" seed={11} /></Lay>
      <Lay p={p} d={0.6} pan={60}><Ridge y={870} amp={44} color="#3f6fb8" seed={7.7} /><Mist y={885} f={f} opacity={0.35} /></Lay>
      <Lay p={p} d={1} pan={60}>
        <Water y={930} f={f} />
        <ellipse cx={mx} cy={my + 6} rx={250} ry={42} fill="#16306b" /><ellipse cx={mx} cy={my} rx={230} ry={32} fill="#2a509a" />
        <Monk x={mx} y={my} s={s} f={f} pose="sit" aura={0.55 + 0.25 * Math.sin(f * 0.04)} breath={1.4} />
        <Sparkles cx={mx} cy={my - 240} f={f} n={18} spread={230} seed={29} />
      </Lay>
      <Lay p={p} d={1.7} pan={60}><Lotus x={110} y={1120} s={1.4} f={f} /><Lotus x={620} y={1150} s={1.5} f={f} /><Lotus x={380} y={1200} s={1.2} f={f} /></Lay>
      <Lay p={p} d={2.2} pan={60}><Bamboo x={8} h={1000} f={f} seed={2} /><Bamboo x={716} h={900} f={f} seed={5} /></Lay>
      <Fade y={1080} />
    </Cam>
  );
};

const SCENES = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12];

// ---------------------------------------------------------------- overlay cards (timed to the voice)
type Card = { t0: number; t1: number; kind: "word" | "small" | "step"; text: string; n?: number };
const CARDS: Card[] = [
  { t0: 6.0, t1: 9.8, kind: "small", text: "HACE MÁS DE 2.500 AÑOS" },
  { t0: 12.6, t1: 14.9, kind: "word", text: "APEGO" },
  { t0: 15.1, t1: 18.7, kind: "word", text: "IGNORANCIA" },
  { t0: 18.9, t1: 24.2, kind: "word", text: "TODO CAMBIA" },
  { t0: 29.3, t1: 32.0, kind: "word", text: "UN CAMINO" },
  { t0: 32.4, t1: 40.2, kind: "step", n: 1, text: "POSTURA" },
  { t0: 34.3, t1: 36.3, kind: "small", text: "ZAZEN" },
  { t0: 36.4, t1: 37.8, kind: "small", text: "ESPALDA ERGUIDA" },
  { t0: 37.9, t1: 39.1, kind: "small", text: "MANOS EN REPOSO" },
  { t0: 39.2, t1: 40.2, kind: "small", text: "MIRADA SUAVE" },
  { t0: 40.5, t1: 49.5, kind: "step", n: 2, text: "RESPIRA" },
  { t0: 42.8, t1: 47.2, kind: "small", text: "CUENTA CADA EXHALACIÓN" },
  { t0: 47.3, t1: 49.6, kind: "small", text: "SI TE PIERDES, VUELVE AL 1" },
  { t0: 49.8, t1: 58.9, kind: "step", n: 3, text: "ATENCIÓN PLENA" },
  { t0: 53.0, t1: 54.9, kind: "small", text: "SOLO CAMINA" },
  { t0: 55.3, t1: 56.6, kind: "small", text: "SOLO COME" },
  { t0: 56.7, t1: 58.9, kind: "small", text: "UNA COSA CADA VEZ" },
  { t0: 59.2, t1: 66.4, kind: "step", n: 4, text: "OBSERVA" },
  { t0: 62.8, t1: 63.9, kind: "small", text: "NO LOS SIGAS" },
  { t0: 64.0, t1: 65.2, kind: "small", text: "NO LOS COMBATAS" },
  { t0: 65.3, t1: 66.5, kind: "small", text: "DÉJALOS PASAR" },
  { t0: 68.4, t1: 71.5, kind: "word", text: "SOLTAR" },
  { t0: 71.7, t1: 73.0, kind: "word", text: "DESCANSAR" },
  { t0: 82.2, t1: 84.7, kind: "word", text: "RESPIRA" },
];
const CardView: React.FC<{ c: Card; t: number }> = ({ c, t }) => {
  const a = clamp((t - c.t0) / 0.45) * clamp((c.t1 - t) / 0.45);
  if (a <= 0) return null;
  const rise = (1 - ease((t - c.t0) / 0.6)) * 14;
  const size = c.kind === "word" ? 58 : c.kind === "small" ? 38 : 40;
  if (c.kind === "step") {
    const w = 190 + c.text.length * 27;
    return (
      <g opacity={a} transform={`translate(${W / 2} ${150 + rise})`}>
        <rect x={-w / 2} y={-44} width={w} height={88} rx={44} fill={C.navy} opacity={0.72} stroke={C.gold} strokeWidth={2.5} />
        <circle cx={-w / 2 + 44} cy={0} r={32} fill={C.gold} /><text x={-w / 2 + 44} y={13} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={40} fill={C.navy}>{c.n}</text>
        <text x={-w / 2 + 92} y={12} fontFamily={FONT} fontSize={size} letterSpacing={4} fill={C.lgold}>{c.text}</text>
      </g>
    );
  }
  const w = c.text.length * size * 0.66 + 70, y = c.kind === "word" ? 270 : 262;
  return (
    <g opacity={a} transform={`translate(${W / 2} ${y + rise})`}>
      <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.5} rx={size * 0.75} fill={C.navy} opacity={0.6} stroke={C.gold} strokeOpacity={0.7} strokeWidth={2} />
      <text x={0} y={size * 0.25} textAnchor="middle" fontFamily={FONT} fontSize={size} letterSpacing={c.kind === "word" ? 7 : 4} fill={C.lgold} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={4}>{c.text}</text>
    </g>
  );
};

const FollowBtn: React.FC<{ t: number }> = ({ t }) => {
  const a = seg(t, 75.5, 76.1) * (1 - seg(t, 84.4, 85.0)); if (a <= 0) return null;
  const done = t > 78.0, pop = 1 + 0.08 * Math.sin(clamp((t - 78.0) / 0.5) * Math.PI) * (done ? 1 : 0);
  return (
    <g opacity={a} transform={`translate(${W / 2} 250) scale(${(0.9 + 0.1 * ease((t - 75.5) / 0.6)) * pop})`}>
      <Lotus x={0} y={-62} s={0.8} f={t * 30} />
      <rect x={-190} y={-12} width={380} height={96} rx={48} fill={done ? C.pale : C.gold} stroke={C.navy} strokeWidth={4} />
      <text x={0} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={44} letterSpacing={5} fill={C.navy}>{done ? "✓ SIGUIENDO" : "+ SÍGUEME"}</text>
      <text x={0} y={134} textAnchor="middle" fontFamily={FONT} fontSize={32} letterSpacing={6} fill={C.lgold} opacity={seg(t, 77.4, 78.2)} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={4}>SABIDURÍA ZEN</text>
    </g>
  );
};

export const Short: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const idx = STARTS.findIndex((s, i) => i < SCENES.length && frame >= Math.round(s * FPS) && frame < Math.round(STARTS[i + 1] * FPS));
  const cur = Math.max(0, idx);
  const startF = (i: number) => Math.round(STARTS[i] * FPS), len = (i: number) => startF(i + 1) - startF(i);
  const layers: number[] = [cur];
  if (cur + 1 < SCENES.length && frame >= startF(cur + 1) - XF) layers.push(cur + 1);
  const outFade = seg(t, 84.3, 85.0);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0 }}>
        <Defs />
        {layers.map((i, k) => {
          const f = Math.max(0, frame - startF(i)), Sc = SCENES[i];
          const o = k === 0 ? 1 : clamp((frame - (startF(i) - XF)) / XF);
          return <g key={i} opacity={o}><Sc f={f} n={len(i)} t={t} /></g>;
        })}
        {CARDS.map((c, i) => <CardView key={i} c={c} t={t} />)}
        <FollowBtn t={t} />
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={C.ink} opacity={outFade} />
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={C.ink} opacity={1 - seg(t, 0, 0.8)} />
      </svg>
    </AbsoluteFill>
  );
};

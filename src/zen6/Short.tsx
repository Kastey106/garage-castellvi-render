// ¿Qué es realmente el Nirvana? 2D cartoon azul y dorado.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Bamboo, C, Cloud, Defs, FONT, H, Lotus, Mist, Monk, Moon, Orb, Ridge, Sky, Sparkles, Stars, Temple, W, Water, clamp, ease, seg } from "../zen/art";
import { Ground } from "./figs";
import { Candle, Flame, Hourglass, Smoke, SkyPalace } from "./figs6";

export const FPS = 30;
const OLD = [0, 0.8, 6.18, 7.18, 14.703, 15.703, 20.199, 21.199, 26.147, 27.147, 32.566, 33.666, 38.946, 40.246, 45.372, 47.9], NEW = [0, 0.8, 9.485, 10.485, 22.636, 23.636, 30.902, 31.902, 39.891, 40.891, 49.641, 50.741, 59.269, 60.569, 68.845, 71.373];
const warp = (t: number, A: number[], B: number[]) => {
  if (t <= A[0]) return B[0];
  for (let i = 1; i < A.length; i++) if (t <= A[i]) return B[i - 1] + ((t - A[i - 1]) / (A[i] - A[i - 1])) * (B[i] - B[i - 1]);
  return B[B.length - 1] + (t - A[A.length - 1]);
};
const fwd = (t: number) => warp(t, OLD, NEW), inv = (t: number) => warp(t, NEW, OLD);
const END = NEW[NEW.length - 1];
export const SHORT_FRAMES = Math.round(END * FPS);
export const STARTS = [0, 6.6, 15.1, 20.6, 26.6, 33.1, 39.7, 47.9].map(fwd);
const XF = 12;
type SP = { f: number; n: number; t: number };
const Lay: React.FC<{ p: number; d: number; pan?: number; children: React.ReactNode }> = ({ p, d, pan = 90, children }) => <g transform={`translate(${(0.5 - p) * pan * d} 0)`}>{children}</g>;
const Cam: React.FC<{ p: number; z0?: number; z1?: number; cy?: number; children: React.ReactNode }> = ({ p, z0 = 1, z1 = 1.06, cy = 700, children }) => {
  const z = z0 + (z1 - z0) * p;
  return <g transform={`translate(${W / 2} ${cy}) scale(${z}) translate(${-W / 2} ${-cy})`}>{children}</g>;
};
const Fade: React.FC<{ y: number }> = ({ y }) => <rect x={-400} y={y} width={W + 800} height={H + 400 - y} fill="url(#fade)" />;
const fit = (text: string, size: number, ls: number, maxW: number) => {
  const w = text.length * (0.74 * size + ls), k = w > maxW ? maxW / w : 1;
  return { size: size * k, ls: ls * k, w: text.length * (0.74 * size * k + ls * k) };
};
const PRINCE = "#5b86c9";
const Label: React.FC<{ x: number; y: number; text: string; a: number }> = ({ x, y, text, a }) => {
  if (a <= 0) return null;
  const { size, ls, w } = fit(text, 32, 3, 170);
  return (
    <g opacity={a} transform={`translate(${x} ${y})`}>
      <rect x={-(w + 40) / 2} y={-size * 0.9} width={w + 40} height={size * 1.45} rx={size * 0.72} fill={C.navy} opacity={0.8} stroke={C.gold} strokeWidth={2} />
      <text x={ls / 2} y={size * 0.28} textAnchor="middle" fontFamily={FONT} fontSize={size} letterSpacing={ls} fill={C.lgold}>{text}</text>
    </g>
  );
};

// 1 ------ hook: monje al amanecer
const S1: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  return (
    <Cam p={p} z0={1} z1={1.08} cy={900}>
      <Sky id="skyDawn" />
      <Lay p={p} d={0.2}><Moon x={360} y={470} r={130} f={f} sun /><Cloud x={150} y={330} s={1.3} opacity={0.5} /><Cloud x={590} y={420} s={1.1} opacity={0.45} /></Lay>
      <Lay p={p} d={0.4}><Ridge y={870} amp={70} color="#7fa3d8" seed={21} /></Lay>
      <Lay p={p} d={0.65}><Ridge y={940} amp={45} color="#3f6fb8" seed={5.3} /><Mist y={945} f={f} opacity={0.35} /></Lay>
      <Lay p={p} d={1}>
        <Water y={1010} f={f} />
        <ellipse cx={360} cy={1092} rx={190} ry={28} fill="#16306b" />
        <Monk x={360} y={1070} s={1.2} f={f} pose="sit" eyes="closed" aura={0.7} breath={1.2} />
        <Sparkles cx={360} cy={780} f={f} n={22} spread={300} />
      </Lay>
      <Lay p={p} d={1.7}><Lotus x={100} y={1170} s={1.5} f={f} /><Lotus x={630} y={1180} s={1.6} f={f} /></Lay>
      <Fade y={1130} />
    </Cam>
  );
};
// 2 ------ la llama que se apaga
const S2: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, out = seg(t, 8.7, 9.6), life = 1 - out, rel = seg(t, 12.6, 15.0);
  return (
    <Cam p={p} z0={1} z1={1.07} cy={900}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.15}><Stars f={f} n={50} maxY={650} /></Lay>
      <Lay p={p} d={0.5}><Ridge y={960} amp={50} color="#12285a" seed={8} /></Lay>
      <Lay p={p} d={1}>
        <Ground y={1010} color="#0f2350" top="#1b3a7a" />
        <circle cx={360} cy={700} r={420} fill="url(#glowGold)" opacity={0.25 * life + 0.04} />
        <Candle x={360} y={1030} s={1.5} />
        <Flame x={360} y={1030 - 232 * 1.5} s={1.5} f={f} life={life} />
        <Smoke x={360} y={1030 - 232 * 1.5} f={f} amount={seg(t, 8.8, 9.6) * (1 - seg(t, 11.2, 12.4))} />
        {rel > 0 && <g opacity={clamp(rel * 4) * (1 - seg(t, 14.4, 15.1))}>
          <Flame x={360 + 40 * Math.sin(f * 0.04)} y={640 - 420 * ease(rel)} s={0.9} f={f} life={0.7} />
          <Sparkles cx={360} cy={560 - 300 * rel} f={f} n={18} spread={180} />
        </g>}
      </Lay>
      <Fade y={1150} />
    </Cam>
  );
};
// 3 ------ tres fuegos
const S3: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  const xs = [150, 360, 570], names = ["CODICIA", "ODIO", "IGNORANCIA"], tOn = [18.3, 19.0, 19.7], tOut = [18.9, 19.6, 20.2];
  return (
    <Cam p={p} z0={1} z1={1.06} cy={900}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.15}><Stars f={f} n={50} maxY={650} /></Lay>
      <Lay p={p} d={0.5}><Ridge y={960} amp={50} color="#12285a" seed={19} /></Lay>
      <Lay p={p} d={1} pan={0}>
        <Ground y={1010} color="#0f2350" top="#1b3a7a" />
        {xs.map((x, i) => {
          const life = 1 - seg(t, tOut[i], tOut[i] + 0.55);
          return (
            <g key={i}>
              <circle cx={x} cy={800} r={230} fill="url(#glowGold)" opacity={0.28 * life + 0.03} />
              <Candle x={x} y={1030} s={0.82} />
              <Flame x={x} y={1030 - 232 * 0.82} s={0.9} f={f + i * 17} life={life} />
              <Smoke x={x} y={1030 - 232 * 0.82} f={f + i * 9} amount={seg(t, tOut[i] + 0.1, tOut[i] + 0.7)} s={0.6} />
              <Label x={x} y={1120} text={names[i]} a={seg(t, tOn[i], tOn[i] + 0.4)} />
            </g>
          );
        })}
      </Lay>
      <Fade y={1180} />
    </Cam>
  );
};
// 4 ------ no es un cielo
const S4: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, fadeP = seg(t, 24.0, 25.6), sand = seg(t, 21.6, 25.6);
  return (
    <Cam p={p} z0={1} z1={1.06} cy={760}>
      <Sky id="skyDay" />
      <Lay p={p} d={0.2}><Cloud x={110} y={250} s={1.5} opacity={0.5} /><Cloud x={600} y={330} s={1.2} opacity={0.45} /></Lay>
      <Lay p={p} d={0.6}>
        <g transform={`translate(0 ${6 * Math.sin(f * 0.04)})`}><SkyPalace x={360} y={600} s={1.2} opacity={1 - 0.8 * fadeP} /></g>
        <Sparkles cx={360} cy={470} f={f} n={14} spread={260} />
      </Lay>
      <Lay p={p} d={1}>
        <Hourglass x={360} y={1000} s={1.05} p={sand} />
        <Cloud x={120} y={1120} s={1.8} opacity={0.8} /><Cloud x={620} y={1150} s={1.6} opacity={0.8} />
      </Lay>
      <Fade y={1180} />
    </Cam>
  );
};
// 5 ------ ni existir ni no existir
const S5: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, pulse = 1 + 0.05 * Math.sin(f * 0.07), q = (s: number) => 0.16 + 0.1 * Math.sin(f * 0.03 + s);
  return (
    <Cam p={p} z0={1} z1={1.07} cy={760}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.15}><Stars f={f} n={90} maxY={900} /></Lay>
      <Lay p={p} d={0.5}>
        <circle cx={360} cy={700} r={300 * pulse} fill="url(#glowGold)" opacity={0.6} />
        <Orb x={360} y={700} r={90 * pulse} f={f} glow={1} />
        {[[110, 420, 90], [610, 520, 110], [150, 980, 100], [590, 940, 90], [360, 330, 80]].map(([x, y, s], i) => (
          <text key={i} x={x} y={y} textAnchor="middle" fontFamily={FONT} fontSize={s} fill={C.lgold} opacity={q(i) * (1 - seg(t, 32.0, 32.8))}>?</text>
        ))}
        <Sparkles cx={360} cy={700} f={f} n={20} spread={280} />
      </Lay>
      <Lay p={p} d={1}><Lotus x={360} y={1090} s={1.7} f={f} /></Lay>
      <Fade y={1180} />
    </Cam>
  );
};
// 6 ------ se puede en esta vida
const S6: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, calm = seg(t, 35.0, 38.0);
  return (
    <Cam p={p} z0={1} z1={1.06} cy={900}>
      <Sky id="skyDay" />
      <Lay p={p} d={0.2}><Cloud x={160} y={260} s={1.4} opacity={0.45} /><Cloud x={560} y={380} s={1.1} opacity={0.4} /></Lay>
      <Lay p={p} d={0.4}><Ridge y={880} amp={60} color="#7fa3d8" seed={44} /></Lay>
      <Lay p={p} d={0.65}><Ridge y={950} amp={34} color="#3f6fb8" seed={6.1} /><Mist y={955} f={f} opacity={0.3} /></Lay>
      <Lay p={p} d={1}>
        <Ground y={1020} color="#16306b" top="#2a509a" />
        <ellipse cx={360} cy={1172} rx={190} ry={28} fill="#0b1c46" />
        <Monk x={360} y={1150} s={1.25} f={f} pose="sit" eyes="open" aura={0.25 + 0.7 * calm} breath={1.2} />
        <Sparkles cx={360} cy={850} f={f} n={8 + Math.round(22 * calm)} spread={300} />
      </Lay>
      <Fade y={1200} />
    </Cam>
  );
};
// 7 ------ cierre
const S7: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, mx = 360, my = 1070;
  return (
    <Cam p={p} z0={1} z1={1.07} cy={850}>
      <Sky id="skyDawn" />
      <Lay p={p} d={0.2}><Moon x={360} y={520} r={120} f={f} sun /></Lay>
      <Lay p={p} d={0.4}><Ridge y={830} amp={85} color="#7fa3d8" seed={91} /></Lay>
      <Lay p={p} d={0.65}><Ridge y={900} amp={50} color="#3f6fb8" seed={9.1} /><Temple x={560} y={910} s={0.8} /><Mist y={910} f={f} opacity={0.35} /></Lay>
      <Lay p={p} d={1}>
        <Water y={990} f={f} />
        <ellipse cx={mx} cy={my + 22} rx={190} ry={28} fill="#16306b" />
        <Monk x={mx} y={my} s={1.2} f={f} pose="sit" eyes="open" aura={0.9} breath={1.2} />
        <Sparkles cx={mx} cy={my - 300} f={f} n={26} spread={300} />
      </Lay>
      <Lay p={p} d={1.7}><Lotus x={100} y={1160} s={1.5} f={f} /><Lotus x={630} y={1170} s={1.6} f={f} /></Lay>
      <Lay p={p} d={2.2}><Bamboo x={-4} h={940} f={f} seed={3} /><Bamboo x={728} h={840} f={f} seed={12} /></Lay>
      <Fade y={1110} />
    </Cam>
  );
};
const SCENES = [S1, S2, S3, S4, S5, S6, S7];

type Card = { t0: number; t1: number; kind: "word" | "small"; text: string };
const CARDS: Card[] = [
  { t0: 2.7, t1: 4.4, kind: "small", text: "NO ES UN PARAÍSO" },
  { t0: 4.5, t1: 6.5, kind: "small", text: "NI LA NADA ABSOLUTA" },
  { t0: 7.2, t1: 9.3, kind: "word", text: "APAGAR" },
  { t0: 10.6, t1: 12.5, kind: "small", text: "NO ES DESTRUCCIÓN" },
  { t0: 12.9, t1: 15.0, kind: "small", text: "UN FUEGO LIBERADO" },
  { t0: 15.9, t1: 18.0, kind: "word", text: "TRES FUEGOS" },
  { t0: 21.0, t1: 22.6, kind: "word", text: "NO ES UN CIELO" },
  { t0: 22.7, t1: 24.9, kind: "small", text: "LOS CIELOS SON TEMPORALES" },
  { t0: 25.0, t1: 26.6, kind: "small", text: "ES OTRA COSA" },
  { t0: 27.0, t1: 28.9, kind: "word", text: "NO ES LA NADA" },
  { t0: 29.3, t1: 30.7, kind: "small", text: "¿EXISTIR?" },
  { t0: 30.8, t1: 32.0, kind: "small", text: "¿NO EXISTIR?" },
  { t0: 32.1, t1: 33.4, kind: "small", text: "SIN PALABRAS" },
  { t0: 33.6, t1: 34.9, kind: "small", text: "LO MÁS IMPORTANTE" },
  { t0: 35.0, t1: 36.7, kind: "word", text: "EN ESTA VIDA" },
  { t0: 36.8, t1: 39.6, kind: "small", text: "SIN ANSIA, RENCOR NI IGNORANCIA" },
  { t0: 40.5, t1: 41.8, kind: "small", text: "NO ES UN LUGAR" },
  { t0: 41.9, t1: 43.1, kind: "small", text: "ES SOLTAR" },
  { t0: 43.2, t1: 44.5, kind: "word", text: "RESPIRA" },
];
const CardView: React.FC<{ c: Card; t: number }> = ({ c, t }) => {
  const a = clamp((t - c.t0) / 0.5) * clamp((c.t1 - t) / 0.5);
  if (a <= 0) return null;
  const rise = (1 - ease((t - c.t0) / 0.6)) * 14;
  const { size, ls, w } = fit(c.text, c.kind === "word" ? 56 : 36, c.kind === "word" ? 6 : 3, 560);
  const bw = w + 70;
  return (
    <g opacity={a} transform={`translate(${W / 2} ${300 + rise})`}>
      <rect x={-bw / 2} y={-size * 0.95} width={bw} height={size * 1.5} rx={size * 0.75} fill={C.navy} opacity={0.68} stroke={C.gold} strokeOpacity={0.8} strokeWidth={2} />
      <text x={ls / 2} y={size * 0.25} textAnchor="middle" fontFamily={FONT} fontSize={size} letterSpacing={ls} fill={C.lgold} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={4}>{c.text}</text>
    </g>
  );
};
const Title: React.FC<{ t: number }> = ({ t }) => {
  const a = seg(t, 0.6, 1.2) * (1 - seg(t, 2.1, 2.7)); if (a <= 0) return null;
  return (
    <g opacity={a} transform={`translate(${W / 2} 250)`}>
      <rect x={-310} y={-130} width={620} height={300} rx={26} fill={C.navy} opacity={0.86} stroke={C.gold} strokeWidth={5} />
      <rect x={-294} y={-114} width={588} height={268} rx={16} fill="none" stroke={C.gold} strokeWidth={1.8} opacity={0.75} />
      <text x={5} y={-44} textAnchor="middle" fontFamily={FONT} fontSize={40} letterSpacing={6} fill={C.gold}>¿QUÉ ES</text>
      <text x={4} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={52} letterSpacing={4} fill={C.lgold}>REALMENTE</text>
      <text x={5} y={92} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={52} letterSpacing={4} fill={C.lgold}>EL NIRVANA?</text>
      <path d="M-120,128 h240" stroke={C.gold} strokeWidth={2.5} /><circle cx={0} cy={128} r={7} fill={C.gold} />
    </g>
  );
};
const Frame: React.FC = () => (
  <g fill="none" stroke={C.gold}>
    <rect x={14} y={14} width={W - 28} height={H - 28} strokeWidth={5} opacity={0.9} rx={6} />
    <rect x={28} y={28} width={W - 56} height={H - 56} strokeWidth={1.8} opacity={0.75} rx={3} />
    {[[28, 28, 1, 1], [W - 28, 28, -1, 1], [28, H - 28, 1, -1], [W - 28, H - 28, -1, -1]].map(([x, y, sx, sy], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${sx} ${sy})`}><path d="M0,0 h74 M0,0 v74 M14,14 h38 M14,14 v38" strokeWidth={3} /><circle cx={30} cy={30} r={7} fill={C.gold} stroke="none" /></g>
    ))}
  </g>
);
const Follow: React.FC<{ t: number }> = ({ t }) => {
  const a = seg(t, 44.6, 45.3) * (1 - seg(t, 46.8, 47.5)); if (a <= 0) return null;
  const done = t > 46.1, pop = 1 + 0.08 * Math.sin(clamp((t - 46.1) / 0.5) * Math.PI) * (done ? 1 : 0);
  const topics: [string, number][] = [["BUDISMO", 45.3], ["NIRVANA", 45.7], ["ZEN", 46.1]];
  return (
    <g opacity={a}>
      <g transform={`translate(${W / 2} 230) scale(${(0.9 + 0.1 * ease((t - 44.6) / 0.6)) * pop})`}>
        <Lotus x={0} y={-62} s={0.8} f={t * 30} />
        <rect x={-190} y={-12} width={380} height={96} rx={48} fill={done ? C.pale : C.gold} stroke={C.navy} strokeWidth={4} />
        <text x={1} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={38} letterSpacing={2} fill={C.navy}>{done ? "✓ SIGUIENDO" : "+ SÍGUEME"}</text>
      </g>
      {topics.map(([s, tt], i) => <text key={s} x={W / 2 + 4} y={390 + i * 46} textAnchor="middle" fontFamily={FONT} fontSize={34} letterSpacing={8} fill={C.lgold} opacity={seg(t, tt, tt + 0.4)} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={5}>{s}</text>)}
    </g>
  );
};

export const Short: React.FC = () => {
  const frame = useCurrentFrame(), tr = frame / FPS, t = inv(tr);
  const startF = (i: number) => Math.round(STARTS[i] * FPS), len = (i: number) => startF(i + 1) - startF(i);
  let cur = 0; for (let i = 0; i < SCENES.length; i++) if (frame >= startF(i)) cur = i;
  const layers: number[] = [cur];
  if (cur + 1 < SCENES.length && frame >= startF(cur + 1) - XF) layers.push(cur + 1);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0 }}>
        <Defs />
        {layers.map((i, k) => {
          const f = Math.max(0, frame - startF(i)), Sc = SCENES[i];
          const o = k === 0 ? 1 : clamp((frame - (startF(i) - XF)) / XF);
          return <g key={i} opacity={o}><Sc f={f} n={len(i)} t={t} /></g>;
        })}
        <Title t={t} />
        {CARDS.map((c, i) => <CardView key={i} c={c} t={t} />)}
        <Follow t={t} />
        <Frame />
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={C.ink} opacity={seg(tr, END - 1.2, END)} />
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={C.ink} opacity={1 - seg(tr, 0, 0.8)} />
      </svg>
    </AbsoluteFill>
  );
};

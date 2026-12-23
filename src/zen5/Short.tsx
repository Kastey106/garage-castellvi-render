// Los cuatro encuentros que cambiaron la vida de Buda (y la nuestra). 2D cartoon azul y dorado.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Bamboo, C, Cloud, Defs, FONT, H, Lotus, Mist, Monk, Moon, Pine, Ridge, Sky, Sparkles, Stars, Temple, Thought, W, Water, clamp, ease, seg } from "../zen/art";
import { Ascetic, Bier, Crown, Elder, Ground, Palace, Sick } from "./figs";
import { City, Phone } from "./figs4";

export const FPS = 30;
export const SHORT_FRAMES = 1959; // 65.3 s
export const STARTS = [0, 8.2, 20.0, 26.6, 34.0, 44.6, 57.4, 65.3];
const XF = 12, END = 65.3;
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

const Road: React.FC<{ sky: string; f: number; p: number; fig: React.ReactNode; tint?: string }> = ({ sky, f, p, fig, tint = "#2a509a" }) => (
  <Cam p={p} z0={1} z1={1.06} cy={900}>
    <Sky id={sky} />
    <Lay p={p} d={0.2}><Cloud x={160} y={250} s={1.4} opacity={0.4} /><Cloud x={560} y={380} s={1.1} opacity={0.35} /></Lay>
    <Lay p={p} d={0.4}><Ridge y={880} amp={60} color="#5d86c4" seed={12} /></Lay>
    <Lay p={p} d={0.65}><Ridge y={950} amp={34} color={tint} seed={3.1} /><Mist y={955} f={f} opacity={0.3} /></Lay>
    <Lay p={p} d={1}>
      <Ground y={1020} color="#16306b" top="#2a509a" />
      <path d="M250,1020 H470 L700,1290 H20 Z" fill="#8fb6e6" opacity={0.3} />
      <Monk x={175} y={1190} s={1.0} f={f} pose="stand" robe={PRINCE} />
      <Crown x={175} y={1190 - 0.95 * 282} s={0.9} />
      {fig}
      <Sparkles cx={360} cy={900} f={f} n={10} spread={300} />
    </Lay>
    <Fade y={1200} />
  </Cam>
);
// 1 ------ hook: palacio
const S1: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  return (
    <Cam p={p} z0={1} z1={1.08} cy={900}>
      <Sky id="skyDawn" />
      <Lay p={p} d={0.2}><Moon x={540} y={330} r={80} f={f} sun /></Lay>
      <Lay p={p} d={0.4}><Ridge y={870} amp={60} color="#7fa3d8" seed={12} /></Lay>
      <Lay p={p} d={0.65}><Palace x={360} y={970} s={1.4} f={f} /></Lay>
      <Lay p={p} d={1}>
        <Ground y={970} color="#1b3a7a" top="#3f6fb8" />
        <Monk x={360} y={1180} s={0.95} f={f} pose="stand" robe={PRINCE} />
        <Crown x={360} y={1180 - 0.95 * 282} s={0.9} />
        <Sparkles cx={360} cy={900} f={f} n={26} spread={340} />
      </Lay>
      <Fade y={1150} />
    </Cam>
  );
};
const S2: React.FC<SP> = ({ f, n, t }) => <Road sky="skyDay" f={f} p={f / n} fig={<g transform={`translate(${600 - 40 * seg(t, 8.4, 14)} 0)`}><Elder x={0} y={1190} s={1.75} /></g>} />;
const S3: React.FC<SP> = ({ f, n, t }) => <Road sky="skyDusk" f={f} p={f / n} fig={<Sick x={520} y={1200} s={1.7} f={f} />} />;
const S4: React.FC<SP> = ({ f, n, t }) => <Road sky="skyNight" f={f} p={f / n} tint="#12285a" fig={<Bier x={500} y={1190} s={1.5} f={f} />} />;
const S5: React.FC<SP> = ({ f, n, t }) => {
  const hope = seg(t, 39.2, 41.0);
  return (
    <Road sky="skyDawn" f={f} p={f / n} fig={<g>
      <circle cx={540} cy={1010} r={220} fill="url(#glowGold)" opacity={0.3 + 0.6 * hope} />
      <Ascetic x={540} y={1190} s={1.8} f={f} />
      <Sparkles cx={540} cy={950} f={f} n={14 + Math.round(16 * hope)} spread={240} />
    </g>} />
  );
};
// 6 ------ nosotros
const S6: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, calm = seg(t, 51.0, 53.5), glow = 0.6 * (1 - calm) + 0.1;
  return (
    <Cam p={p} z0={1} z1={1.06} cy={900}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.15}><Stars f={f} n={60} maxY={600} /><Moon x={540} y={320} r={70} f={f} /></Lay>
      <Lay p={p} d={0.4}><City y={920} f={f} seed={4} color="#2a509a" lit={0.5} h={300} /></Lay>
      <Lay p={p} d={0.7}><City y={1020} f={f} seed={9} color="#16306b" lit={1} h={250} /></Lay>
      <Lay p={p} d={1}>
        <Ground y={1070} color="#0f2350" top="#1b3a7a" />
        <ellipse cx={360} cy={1160} rx={190} ry={26} fill="#0b1c46" />
        <Monk x={360} y={1140} s={1.05} f={f} pose="sit" aura={0.3 + 0.6 * calm} breath={1.2} />
        <Phone x={360} y={560} s={1.05} glow={glow} screen={1 - calm} />
        <Sparkles cx={360} cy={900} f={f} n={8 + Math.round(18 * calm)} spread={280} />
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
  { t0: 5.9, t1: 8.0, kind: "small", text: "Y PUEDEN CAMBIAR LA NUESTRA" },
  { t0: 8.5, t1: 11.5, kind: "small", text: "UN PALACIO SIN SUFRIMIENTO" },
  { t0: 12.9, t1: 15.0, kind: "small", text: "ENCUENTRO 1 DE 4" },
  { t0: 15.1, t1: 18.0, kind: "word", text: "VEJEZ" },
  { t0: 18.1, t1: 20.0, kind: "small", text: "ENVEJECER NOS LLEGA A TODOS" },
  { t0: 20.4, t1: 22.4, kind: "small", text: "ENCUENTRO 2 DE 4" },
  { t0: 22.5, t1: 26.4, kind: "word", text: "ENFERMEDAD" },
  { t0: 26.9, t1: 29.0, kind: "small", text: "ENCUENTRO 3 DE 4" },
  { t0: 29.1, t1: 31.6, kind: "word", text: "MUERTE" },
  { t0: 31.7, t1: 33.8, kind: "small", text: "CASI NUNCA LA MIRAMOS" },
  { t0: 34.3, t1: 36.1, kind: "small", text: "ENCUENTRO 4 DE 4" },
  { t0: 36.2, t1: 38.9, kind: "word", text: "UN ASCETA" },
  { t0: 39.2, t1: 41.0, kind: "word", text: "ESPERANZA" },
  { t0: 41.1, t1: 44.4, kind: "small", text: "EXISTE UN CAMINO PARA LIBERARSE" },
  { t0: 44.8, t1: 46.6, kind: "word", text: "Y NOSOTROS" },
  { t0: 46.7, t1: 50.5, kind: "small", text: "EL MÓVIL NOS DISTRAE DE LA VIDA" },
  { t0: 50.6, t1: 53.1, kind: "small", text: "MIRARLAS CON CALMA" },
  { t0: 53.2, t1: 55.0, kind: "word", text: "CLARIDAD" },
  { t0: 55.1, t1: 57.2, kind: "small", text: "VIVIR CON SENTIDO" },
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
  const a = seg(t, 0.8, 1.6) * (1 - seg(t, 5.0, 5.8)); if (a <= 0) return null;
  return (
    <g opacity={a} transform={`translate(${W / 2} 250)`}>
      <rect x={-310} y={-130} width={620} height={300} rx={26} fill={C.navy} opacity={0.86} stroke={C.gold} strokeWidth={5} />
      <rect x={-294} y={-114} width={588} height={268} rx={16} fill="none" stroke={C.gold} strokeWidth={1.8} opacity={0.75} />
      <text x={5} y={-44} textAnchor="middle" fontFamily={FONT} fontSize={36} letterSpacing={6} fill={C.gold}>LOS 4 ENCUENTROS</text>
      <text x={4} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={50} letterSpacing={4} fill={C.lgold}>QUE CAMBIARON</text>
      <text x={5} y={92} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={50} letterSpacing={4} fill={C.lgold}>LA VIDA DE BUDA</text>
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
  const a = seg(t, 57.6, 58.4) * (1 - seg(t, 63.9, 64.7)); if (a <= 0) return null;
  const done = t > 62.4, pop = 1 + 0.08 * Math.sin(clamp((t - 62.4) / 0.5) * Math.PI) * (done ? 1 : 0);
  const topics: [string, number][] = [["BUDISMO", 59.0], ["MEDITACIÓN", 60.0], ["ZEN", 61.0]];
  return (
    <g opacity={a}>
      <g transform={`translate(${W / 2} 230) scale(${(0.9 + 0.1 * ease((t - 57.6) / 0.6)) * pop})`}>
        <Lotus x={0} y={-62} s={0.8} f={t * 30} />
        <rect x={-190} y={-12} width={380} height={96} rx={48} fill={done ? C.pale : C.gold} stroke={C.navy} strokeWidth={4} />
        <text x={1} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={38} letterSpacing={2} fill={C.navy}>{done ? "✓ SIGUIENDO" : "+ SÍGUEME"}</text>
      </g>
      {topics.map(([s, tt], i) => <text key={s} x={W / 2 + 4} y={390 + i * 46} textAnchor="middle" fontFamily={FONT} fontSize={34} letterSpacing={8} fill={C.lgold} opacity={seg(t, tt, tt + 0.5)} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={5}>{s}</text>)}
    </g>
  );
};

export const Short: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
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
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={C.ink} opacity={seg(t, END - 1.2, END)} />
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={C.ink} opacity={1 - seg(t, 0, 0.8)} />
      </svg>
    </AbsoluteFill>
  );
};

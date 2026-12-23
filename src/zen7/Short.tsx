// La noche de la iluminación bajo el árbol Bodhi. 2D cartoon azul y dorado.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, Cloud, Defs, FONT, H, Lotus, Mist, Monk, Moon, Orb, Ridge, Sky, Sparkles, Stars, Temple, W, Water, clamp, ease, seg, Leaves } from "../zen/art";
import { Ground } from "./figs";
import { BodhiTree, Daughter, Demon, EarthHand, Fireflies, LifeLights, PastLives, Rays, Ripples, Vignette } from "./figs7";

export const FPS = 30;
const END = 84.19;
export const SHORT_FRAMES = Math.round(END * FPS);
export const STARTS = [0, 8.1, 17.2, 29.6, 41.5, 54.3, 70.2, END];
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

const Night: React.FC<{ p: number; f: number; storm?: number }> = ({ p, f, storm = 0 }) => (
  <>
    <Sky id="skyNight" />
    <Lay p={p} d={0.1}><Stars f={f} n={90} maxY={760} /></Lay>
    {storm > 0 && <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#1a0f3a" opacity={0.5 * storm} />}
  </>
);
// 1 ------ hook: el arbol bajo la luna
const S1: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  return (
    <Cam p={p} z0={1} z1={1.1} cy={760}>
      <Night p={p} f={f} />
      <Lay p={p} d={0.15}><Moon x={540} y={300} r={86} f={f} /></Lay>
      <Lay p={p} d={0.4}><Ridge y={900} amp={55} color="#12285a" seed={31} /><Mist y={905} f={f} opacity={0.25} /></Lay>
      <Lay p={p} d={0.8}>
        <Ground y={1010} color="#0b1c46" top="#16306b" />
        <BodhiTree x={360} y={1010} s={1.0} f={f} glow={0.5 + 0.5 * seg(t, 3, 7)} />
        <Monk x={360} y={1050} s={0.5} f={f} pose="sit" aura={0.3 + 0.5 * seg(t, 3, 7)} breath={1.2} />
        <Fireflies f={f} n={26} y0={560} y1={1100} />
      </Lay>
      <Leaves f={f} n={8} />
      <Fade y={1150} />
    </Cam>
  );
};
// 2 ------ se sienta y promete
const S2: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  return (
    <Cam p={p} z0={1.02} z1={1.12} cy={900}>
      <Sky id="skyDusk" />
      <Lay p={p} d={0.2}><Cloud x={150} y={300} s={1.3} opacity={0.4} /><Cloud x={580} y={420} s={1.0} opacity={0.35} /></Lay>
      <Lay p={p} d={0.4}><Ridge y={900} amp={50} color="#5d86c4" seed={13} /></Lay>
      <Lay p={p} d={0.8}>
        <Ground y={1030} color="#16306b" top="#2a509a" />
        <BodhiTree x={360} y={1030} s={1.15} f={f} glow={0.4} dark="#12306a" mid="#2a509a" light="#5b86c9" />
        <ellipse cx={360} cy={1126} rx={170} ry={24} fill="#0b1c46" />
        <Monk x={360} y={1110} s={0.95} f={f} pose="sit" eyes="closed" aura={0.3 + 0.6 * seg(t, 14.0, 16.5)} breath={1.2} />
        <Sparkles cx={360} cy={800} f={f} n={8 + Math.round(16 * seg(t, 14.0, 16.5))} spread={260} />
      </Lay>
      <Lay p={p} d={1.5}><Water y={1180} f={f} h={200} /></Lay>
      <Leaves f={f} n={10} />
      <Fade y={1170} />
    </Cam>
  );
};
// 3 ------ Mara: ejercito e hijas
const S3: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, storm = seg(t, 17.6, 20.0) * (1 - 0.6 * seg(t, 28.5, 29.5));
  const adv = seg(t, 25.0, 28.0), dR = [[60, 1100, 1.0, 1], [190, 1130, 1.25, 2], [-30, 1160, 1.5, 3], [120, 1060, 0.8, 4]];
  const daughters = [[200, 1080, 0.9], [520, 1080, 0.9], [360, 1000, 0.7]];
  return (
    <Cam p={p} z0={1} z1={1.08} cy={800}>
      <Night p={p} f={f} storm={storm} />
      <Lay p={p} d={0.4}><Ridge y={900} amp={55} color="#1d1850" seed={9} /></Lay>
      <Lay p={p} d={0.8}>
        <Ground y={1030} color="#0e1238" top="#1b2160" />
        <BodhiTree x={360} y={1030} s={0.95} f={f} glow={0.5} dark="#0b1c46" mid="#16306b" light="#2a509a" />
        {dR.map(([x, y, s, sd], i) => <Demon key={"l" + i} x={x - 160 + 120 * adv * (i % 2 ? 1 : 0.6)} y={y} s={s} f={f} seed={sd} alpha={seg(t, 24.8 + i * 0.3, 26.0 + i * 0.3)} />)}
        {dR.map(([x, y, s, sd], i) => <Demon key={"r" + i} x={720 - x + 160 - 120 * adv * (i % 2 ? 1 : 0.6)} y={y} s={s} f={f} seed={sd + 9} alpha={seg(t, 25.0 + i * 0.3, 26.2 + i * 0.3)} flip />)}
        {daughters.map(([x, y, s], i) => <Daughter key={i} x={x} y={y} s={s} f={f + i * 11} alpha={seg(t, 23.4 + i * 0.4, 24.4 + i * 0.4) * (1 - seg(t, 27.2, 28.2))} />)}
        <ellipse cx={360} cy={1126} rx={170} ry={24} fill="#06102a" />
        <Monk x={360} y={1110} s={0.95} f={f} pose="sit" eyes="closed" aura={0.7} breath={1.1} />
        <Sparkles cx={360} cy={800} f={f} n={14} spread={240} />
      </Lay>
      <Fade y={1170} />
    </Cam>
  );
};
// 4 ------ la tierra como testigo
const S4: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, touch = seg(t, 35.2, 35.9), rip = seg(t, 35.6, 40.4), flee = seg(t, 36.4, 40.0);
  const s = 1.5, mx = 330, my = 1110;
  return (
    <Cam p={p} z0={1} z1={1.07} cy={900}>
      <Night p={p} f={f} storm={0.5 * (1 - seg(t, 36.0, 40.0))} />
      <Lay p={p} d={0.4}><Ridge y={880} amp={60} color="#1d2a6a" seed={14} /></Lay>
      <Lay p={p} d={0.7}>
        {[[90, 1000, 1.1, 1], [640, 1010, 1.2, 2], [230, 960, 0.9, 5]].map(([x, y, sc, sd], i) => <Demon key={i} x={x + (x < 360 ? -280 : 280) * flee} y={y} s={sc} f={f} seed={sd} alpha={(1 - flee) * 0.9} flip={x > 360} />)}
      </Lay>
      <Lay p={p} d={1}>
        <Ground y={1030} color="#0e1238" top="#1b2160" />
        <circle cx={mx} cy={900} r={440} fill="url(#glowGold)" opacity={0.2 + 0.4 * touch} />
        <Ripples x={mx + 118 * s} y={my - 8} p={rip} />
        <ellipse cx={mx} cy={my + 20} rx={230} ry={32} fill="#06102a" />
        <Monk x={mx} y={my} s={s} f={f} pose="sit" eyes="closed" aura={0.7 + 0.3 * touch} breath={1.1} />
        {t > 34.6 && <g opacity={seg(t, 34.6, 35.4)}><EarthHand x={mx} y={my} s={s} /></g>}
        <Sparkles cx={mx} cy={820} f={f} n={12 + Math.round(20 * touch)} spread={300} />
      </Lay>
      <Fade y={1200} />
    </Cam>
  );
};
// 5 ------ primera y segunda vigilia
const S5: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, past = seg(t, 44.2, 49.0), life = seg(t, 49.4, 51.0);
  return (
    <Cam p={p} z0={1} z1={1.07} cy={850}>
      <Night p={p} f={f} />
      <Lay p={p} d={0.15}><Moon x={360} y={330} r={70} f={f} /></Lay>
      <Lay p={p} d={0.4}><Ridge y={930} amp={45} color="#12285a" seed={17} /><Mist y={935} f={f} opacity={0.3} /></Lay>
      <Lay p={p} d={1}>
        <Ground y={1040} color="#0b1c46" top="#16306b" />
        <PastLives x={360} y={1090} f={f} p={past} Monk={Monk} />
        <LifeLights f={f} n={70} amount={life * (1 - seg(t, 53.6, 54.3))} />
        <ellipse cx={360} cy={1112} rx={180} ry={26} fill="#06102a" />
        <Monk x={360} y={1090} s={1.15} f={f} pose="sit" eyes="closed" aura={0.7} breath={1.2} />
      </Lay>
      <Fade y={1200} />
    </Cam>
  );
};
// 6 ------ tercera vigilia y amanecer
const S6: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, dawn = seg(t, 65.8, 69.2), glow = 0.5 + 0.5 * seg(t, 57, 66);
  return (
    <Cam p={p} z0={1} z1={1.09} cy={900}>
      <Night p={p} f={f} />
      <g opacity={dawn}><Sky id="skyDawn" /></g>
      <Lay p={p} d={0.2}><Moon x={360} y={620 - 140 * dawn} r={90 + 40 * dawn} f={f} sun={dawn > 0.5} /></Lay>
      <Rays x={360} y={620 - 140 * dawn} f={f} amount={seg(t, 66.5, 69.5)} />
      <Lay p={p} d={0.4}><Ridge y={900} amp={70} color={dawn > 0.5 ? "#7fa3d8" : "#12285a"} seed={51} /></Lay>
      <Lay p={p} d={0.65}><Ridge y={970} amp={40} color={dawn > 0.5 ? "#3f6fb8" : "#0f2350"} seed={7.7} /><Mist y={975} f={f} opacity={0.3} /></Lay>
      <Lay p={p} d={1}>
        <Water y={1020} f={f} />
        <LifeLights f={f} n={40} amount={0.8 * (1 - seg(t, 54.3, 62))} />
        <ellipse cx={360} cy={1112} rx={190} ry={28} fill="#16306b" />
        <Monk x={360} y={1090} s={1.2} f={f} pose="sit" eyes={dawn > 0.8 ? "open" : "closed"} aura={glow} breath={1.2} />
        <Sparkles cx={360} cy={800} f={f} n={10 + Math.round(26 * glow)} spread={320} />
      </Lay>
      <Lay p={p} d={1.7}><Lotus x={100} y={1170} s={1.5} f={f} open={0.4 + 0.6 * dawn} /><Lotus x={630} y={1180} s={1.6} f={f} open={0.4 + 0.6 * dawn} /></Lay>
      <Fade y={1160} />
    </Cam>
  );
};
// 7 ------ cierre
const S7: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, mx = 380, my = 1070;
  return (
    <Cam p={p} z0={1} z1={1.07} cy={850}>
      <Sky id="skyDawn" />
      <Rays x={360} y={480} f={f} amount={0.6} />
      <Lay p={p} d={0.2}><Moon x={360} y={480} r={130} f={f} sun /></Lay>
      <Lay p={p} d={0.4}><Ridge y={830} amp={85} color="#7fa3d8" seed={91} /></Lay>
      <Lay p={p} d={0.65}><Ridge y={900} amp={50} color="#3f6fb8" seed={9.1} /><Temple x={600} y={910} s={0.8} /><Mist y={910} f={f} opacity={0.35} /></Lay>
      <Lay p={p} d={1}>
        <Water y={990} f={f} />
        <ellipse cx={mx} cy={my + 22} rx={190} ry={28} fill="#16306b" />
        <Monk x={mx} y={my} s={1.2} f={f} pose="sit" eyes="open" aura={0.9} breath={1.2} />
        <Sparkles cx={mx} cy={my - 300} f={f} n={26} spread={300} />
      </Lay>
      <Lay p={p} d={1.2}><BodhiTree x={60} y={1100} s={0.62} f={f} glow={0.6} dark="#16306b" mid="#2a509a" light="#5b86c9" /></Lay>
      <Lay p={p} d={1.7}><Lotus x={150} y={1180} s={1.5} f={f} /><Lotus x={640} y={1170} s={1.6} f={f} /></Lay>
      <Leaves f={f} n={10} />
      <Fade y={1110} />
    </Cam>
  );
};
const SCENES = [S1, S2, S3, S4, S5, S6, S7];

type Card = { t0: number; t1: number; kind: "word" | "small"; text: string };
const CARDS: Card[] = [
  { t0: 3.5, t1: 5.6, kind: "small", text: "BAJO EL ÁRBOL BODHI" },
  { t0: 5.7, t1: 8.0, kind: "small", text: "LO QUE CUENTA LA TRADICIÓN" },
  { t0: 8.4, t1: 10.5, kind: "word", text: "35 AÑOS" },
  { t0: 12.3, t1: 14.2, kind: "small", text: "BODH GAYA, INDIA" },
  { t0: 14.3, t1: 17.0, kind: "small", text: "NO SE LEVANTARÁ HASTA ENCONTRAR LA LIBERTAD" },
  { t0: 19.6, t1: 23.0, kind: "word", text: "MARA = MUERTE" },
  { t0: 23.4, t1: 25.2, kind: "small", text: "SUS HIJAS" },
  { t0: 25.3, t1: 27.3, kind: "small", text: "SU EJÉRCITO" },
  { t0: 27.4, t1: 29.5, kind: "word", text: "ÉL NO SE MOVIÓ" },
  { t0: 29.9, t1: 34.0, kind: "small", text: "¿QUIÉN TESTIFICA SU DERECHO?" },
  { t0: 34.8, t1: 38.4, kind: "word", text: "LA TIERRA, TESTIGO" },
  { t0: 38.8, t1: 41.3, kind: "small", text: "ESCENA DE RELATOS POSTERIORES" },
  { t0: 41.9, t1: 43.6, kind: "word", text: "LA NOCHE" },
  { t0: 43.8, t1: 49.2, kind: "small", text: "1ª VIGILIA · VIDAS PASADAS" },
  { t0: 49.6, t1: 54.0, kind: "small", text: "2ª VIGILIA · NACER Y MORIR" },
  { t0: 54.6, t1: 57.0, kind: "word", text: "3ª VIGILIA" },
  { t0: 57.1, t1: 60.2, kind: "small", text: "EL ORIGEN DEL SUFRIMIENTO" },
  { t0: 60.3, t1: 61.8, kind: "small", text: "ATADURAS DE LA MENTE" },
  { t0: 61.9, t1: 63.2, kind: "word", text: "DESEO" },
  { t0: 63.3, t1: 64.8, kind: "small", text: "APEGO A EXISTIR" },
  { t0: 64.9, t1: 66.2, kind: "word", text: "IGNORANCIA" },
  { t0: 66.4, t1: 67.9, kind: "word", text: "AMANECER" },
  { t0: 68.0, t1: 70.5, kind: "word", text: "BUDA = DESPIERTO" },
  { t0: 70.9, t1: 73.3, kind: "small", text: "LAS LEYENDAS AÑADEN DEMONIOS" },
  { t0: 73.5, t1: 77.2, kind: "small", text: "LO ESENCIAL: MIRAR LA MENTE" },
  { t0: 77.3, t1: 79.6, kind: "word", text: "RESPIRA" },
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
  const a = seg(t, 0.5, 1.1) * (1 - seg(t, 2.8, 3.4)); if (a <= 0) return null;
  return (
    <g opacity={a} transform={`translate(${W / 2} 250)`}>
      <rect x={-310} y={-130} width={620} height={300} rx={26} fill={C.navy} opacity={0.86} stroke={C.gold} strokeWidth={5} />
      <rect x={-294} y={-114} width={588} height={268} rx={16} fill="none" stroke={C.gold} strokeWidth={1.8} opacity={0.75} />
      <text x={5} y={-44} textAnchor="middle" fontFamily={FONT} fontSize={40} letterSpacing={6} fill={C.gold}>LA NOCHE DE</text>
      <text x={4} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={46} letterSpacing={3} fill={C.lgold}>LA ILUMINACIÓN</text>
      <text x={5} y={92} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={52} letterSpacing={4} fill={C.lgold}>DE BUDA</text>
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
  const a = seg(t, 79.9, 80.6) * (1 - seg(t, 83.0, 83.8)); if (a <= 0) return null;
  const done = t > 82.0, pop = 1 + 0.08 * Math.sin(clamp((t - 82.0) / 0.5) * Math.PI) * (done ? 1 : 0);
  const topics: [string, number][] = [["BUDISMO", 80.6], ["ILUMINACIÓN", 81.1], ["ZEN", 81.6]];
  return (
    <g opacity={a}>
      <g transform={`translate(${W / 2} 230) scale(${(0.9 + 0.1 * ease((t - 79.9) / 0.6)) * pop})`}>
        <Lotus x={0} y={-62} s={0.8} f={t * 30} />
        <rect x={-190} y={-12} width={380} height={96} rx={48} fill={done ? C.pale : C.gold} stroke={C.navy} strokeWidth={4} />
        <text x={1} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={38} letterSpacing={2} fill={C.navy}>{done ? "✓ SIGUIENDO" : "+ SÍGUEME"}</text>
      </g>
      {topics.map(([s, tt], i) => <text key={s} x={W / 2 + 4} y={390 + i * 46} textAnchor="middle" fontFamily={FONT} fontSize={34} letterSpacing={8} fill={C.lgold} opacity={seg(t, tt, tt + 0.4)} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={5}>{s}</text>)}
    </g>
  );
};

export const Short: React.FC = () => {
  const frame = useCurrentFrame(), tr = frame / FPS, t = tr;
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
        <Vignette a={0.4} />
        <Frame />
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={C.ink} opacity={seg(tr, END - 1.2, END)} />
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={C.ink} opacity={1 - seg(tr, 0, 0.8)} />
      </svg>
    </AbsoluteFill>
  );
};

// Manual ancestral de meditación guiada: 2D cartoon azul + dorado, tres capas de profundidad, sincronizado con la voz.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Bamboo, C, Cloud, Defs, FONT, H, Lantern, Leaves, Lotus, Mist, Monk, Moon, Orb, Pine, Ridge, Sky, Sparkles, Stars, Temple, Thought, W, Water, clamp, ease, seg } from "../zen/art";

export const FPS = 30;
export const SHORT_FRAMES = 5271; // 175.7 s
export const STARTS = [0, 15.2, 31.7, 51.9, 70.7, 89.3, 106.6, 122.5, 142.4, 157.3, 175.71];
const XF = 12;
const END = 175.7;

type SP = { f: number; n: number; t: number };
const Lay: React.FC<{ p: number; d: number; pan?: number; children: React.ReactNode }> = ({ p, d, pan = 90, children }) => (
  <g transform={`translate(${(0.5 - p) * pan * d} 0)`}>{children}</g>
);
const Cam: React.FC<{ p: number; z0?: number; z1?: number; cy?: number; children: React.ReactNode }> = ({ p, z0 = 1, z1 = 1.06, cy = 700, children }) => {
  const z = z0 + (z1 - z0) * p;
  return <g transform={`translate(${W / 2} ${cy}) scale(${z}) translate(${-W / 2} ${-cy})`}>{children}</g>;
};
const Fade: React.FC<{ y: number }> = ({ y }) => <rect x={-400} y={y} width={W + 800} height={H + 400 - y} fill="url(#fade)" />;

/** keyframe interpolation (eased) */
const kf = (t: number, k: number[][]) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * ease((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
  return k[k.length - 1][1];
};
const BREATH = [[0, 0], [34, 0], [39.4, 1], [42.3, 0], [43.9, 0.85], [45.8, 0], [47.5, 1], [51.5, 0], [127, 0], [131, 0], [134.5, 1], [138, 0], [141.5, 1], [144, 0]];

const BreathRing: React.FC<{ x: number; y: number; t: number; r0?: number }> = ({ x, y, t, r0 = 120 }) => {
  const b = kf(t, BREATH), r = r0 + 80 * b;
  return (
    <g>
      <circle cx={x} cy={y} r={r + 40} fill="url(#glowGold)" opacity={0.25 + 0.45 * b} />
      <circle cx={x} cy={y} r={r} fill="none" stroke={C.lgold} strokeWidth={4} opacity={0.35 + 0.5 * b} />
      <circle cx={x} cy={y} r={r - 26} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.3 + 0.3 * b} strokeDasharray="4 12" />
    </g>
  );
};
const Seat: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g><ellipse cx={x} cy={y + 22} rx={190} ry={30} fill={C.ink} opacity={0.5} /><ellipse cx={x} cy={y + 12} rx={165} ry={24} fill="#16306b" /></g>
);

// A -------- bienvenida: templo al atardecer
const SA: React.FC<SP> = ({ f, n }) => {
  const p = f / n;
  return (
    <Cam p={p} z0={1.0} z1={1.09} cy={820}>
      <Sky id="skyDusk" />
      <Lay p={p} d={0.15} pan={140}><Moon x={500} y={380} r={74} f={f} sun /></Lay>
      <Lay p={p} d={0.3} pan={140}><Ridge y={760} amp={110} color="#5d86c4" seed={21} /></Lay>
      <Lay p={p} d={0.55} pan={140}><Ridge y={850} amp={70} color="#2a509a" seed={13} /><Temple x={520} y={850} s={1.2} /><Mist y={860} f={f} opacity={0.35} /></Lay>
      <Lay p={p} d={1} pan={140}>
        <Water y={930} f={f} />
        <Seat x={250} y={1040} />
        <Monk x={250} y={1035} s={1.15} f={f} pose="sit" aura={0.5} />
        <Lantern x={560} y={1010} s={1.1} f={f} />
        <Sparkles cx={250} cy={800} f={f} n={12} spread={190} />
      </Lay>
      <Lay p={p} d={2.2} pan={140}><Bamboo x={8} h={1000} f={f} seed={3} /><Bamboo x={722} h={880} f={f} seed={8} /></Lay>
      <Fade y={1040} />
    </Cam>
  );
};
// B -------- la postura
const SB: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, spine = seg(t, 19.4, 21.0) * (1 - seg(t, 22.2, 23.0) * 0.7);
  return (
    <Cam p={p} z0={1} z1={1.08} cy={820}>
      <Sky id="skyDawn" />
      <Lay p={p} d={0.2} pan={110}><Moon x={170} y={420} r={80} f={f} sun /></Lay>
      <Lay p={p} d={0.35} pan={110}><Ridge y={790} amp={90} color="#7fa3d8" seed={4} /></Lay>
      <Lay p={p} d={0.6} pan={110}><Ridge y={870} amp={60} color="#3f6fb8" seed={9} /><Mist y={880} f={f} opacity={0.4} /></Lay>
      <Lay p={p} d={1}>
        <Water y={960} f={f} />
        <ellipse cx={360} cy={1050} rx={230} ry={36} fill="#16306b" /><ellipse cx={360} cy={1040} rx={206} ry={26} fill="#2a509a" />
        <line x1={360} y1={600} x2={360} y2={1030} stroke={C.lgold} strokeWidth={4} strokeDasharray="12 10" opacity={spine * 0.85} />
        <Monk x={360} y={1030} s={1.35} f={f} pose="sit" aura={0.5} />
        <Leaves f={f} n={10} seed={4} speed={1} wind={0.3} />
      </Lay>
      <Lay p={p} d={2.2} pan={110}><Bamboo x={-6} h={900} f={f} seed={6} /><Bamboo x={730} h={760} f={f} seed={2} /></Lay>
      <Fade y={1070} />
    </Cam>
  );
};
// C -------- la respiración
const SC: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, mx = 360, my = 1040, s = 1.2;
  return (
    <Cam p={p} z0={1.02} z1={1.08} cy={820}>
      <Sky id="skyDusk" />
      <Lay p={p} d={0.2} pan={100}><Moon x={540} y={430} r={62} f={f} sun /></Lay>
      <Lay p={p} d={0.35} pan={100}><Ridge y={800} amp={80} color="#5d86c4" seed={31} /></Lay>
      <Lay p={p} d={0.6} pan={100}><Ridge y={880} amp={50} color="#2a509a" seed={5.5} /><Mist y={890} f={f} opacity={0.4} /></Lay>
      <Lay p={p} d={1}>
        <Water y={950} f={f} />
        <Seat x={mx} y={my} />
        <BreathRing x={mx} y={my - 170 * s} t={t} />
        <Monk x={mx} y={my} s={s} f={f} pose="sit" breath={1.6} />
        <Sparkles cx={mx} cy={my - 300} f={f} n={14} spread={220} />
      </Lay>
      <Lay p={p} d={1.7} pan={100}><Lotus x={110} y={1150} s={1.4} f={f} /><Lotus x={630} y={1170} s={1.5} f={f} /></Lay>
      <Lay p={p} d={2.2} pan={100}><Bamboo x={6} h={960} f={f} seed={9} /></Lay>
      <Fade y={1090} />
    </Cam>
  );
};
// D -------- contar
const COUNT_T = [58.96, 59.96, 61.2, 62.46, 63.66];
const SD: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, mx = 360, my = 1050, s = 1.1;
  return (
    <Cam p={p} z0={1} z1={1.07} cy={800}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.15} pan={100}><Stars f={f} /><Moon x={200} y={330} r={82} f={f} /></Lay>
      <Lay p={p} d={0.35} pan={100}><Ridge y={820} amp={90} color="#1b3a7a" seed={14} /></Lay>
      <Lay p={p} d={0.6} pan={100}><Ridge y={900} amp={60} color="#12285a" seed={2.9} /><Mist y={900} f={f} opacity={0.3} /></Lay>
      <Lay p={p} d={1}>
        <Water y={960} f={f} />
        <Seat x={mx} y={my} />
        <Monk x={mx} y={my} s={s} f={f} pose="sit" aura={0.45} breath={1.4} />
        {COUNT_T.map((tt, i) => {
          const on = t >= tt, k = on ? 1 + 0.6 * Math.max(0, 1 - (t - tt) * 3) : 1;
          return <g key={i} transform={`translate(${mx + (i - 2) * 80} ${520})`}><circle r={22 * k} fill={on ? C.gold : "none"} stroke={C.lgold} strokeWidth={4} opacity={on ? 1 : 0.5} />
            {on && <circle r={44 * k} fill="url(#glowGold)" opacity={0.7} />}</g>;
        })}
      </Lay>
      <Lay p={p} d={2.2} pan={100}><Bamboo x={725} h={940} f={f} seed={11} /></Lay>
      <Fade y={1090} />
    </Cam>
  );
};
// E -------- el cuerpo
const BODY: [number, number, number, string][] = [[75.6, 0, -240, "frente"], [79.16, 0, -192, "hombros"], [81.22, 0, -86, "manos"], [83.1, 0, -128, "vientre"]];
const SE: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, mx = 360, my = 1120, s = 1.75;
  return (
    <Cam p={p} z0={1} z1={1.05} cy={900}>
      <Sky id="skyMist" />
      <Lay p={p} d={0.3} pan={80}><Ridge y={780} amp={80} color="#7fa3d8" seed={17} /></Lay>
      <Lay p={p} d={0.6} pan={80}><Ridge y={860} amp={55} color="#3f6fb8" seed={3.1} /><Mist y={880} f={f} opacity={0.4} /></Lay>
      <Lay p={p} d={1}>
        <ellipse cx={mx} cy={my + 20} rx={300} ry={40} fill="#16306b" />
        <Monk x={mx} y={my} s={s} f={f} pose="sit" aura={0.4} breath={1.3} />
        {BODY.map(([tt, dx, dy], i) => {
          const a = seg(t, tt - 0.2, tt + 0.5) * (1 - seg(t, tt + 3.6, tt + 4.6) * 0.65), pulse = 1 + 0.12 * Math.sin(f * 0.15 + i);
          const cx = mx + dx * s, cy = my + dy * s;
          return <g key={i} opacity={a}>
            <circle cx={cx} cy={cy} r={70 * pulse} fill="url(#glowGold)" /><circle cx={cx} cy={cy} r={16} fill={C.lgold} />
            {i === 1 && <><circle cx={cx - 90 * s} cy={cy + 6} r={50 * pulse} fill="url(#glowGold)" /><circle cx={cx + 90 * s} cy={cy + 6} r={50 * pulse} fill="url(#glowGold)" /></>}
          </g>;
        })}
        <Sparkles cx={mx} cy={my - 300} f={f} n={12} spread={200} />
      </Lay>
      <Lay p={p} d={2.2} pan={80}><Bamboo x={-8} h={1000} f={f} seed={13} /><Bamboo x={735} h={900} f={f} seed={4} /></Lay>
      <Fade y={1150} />
    </Cam>
  );
};
// F -------- los pensamientos (nubes)
const SF: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, mx = 360, my = 1070, s = 1.15;
  const clouds = [[0, 360, 86.0], [1, 520, 94.5], [2, 280, 96.4], [3, 560, 98.3]];
  return (
    <Cam p={p} z0={1} z1={1.06} cy={800}>
      <Sky id="skyDay" />
      <Lay p={p} d={0.2} pan={100}><Moon x={560} y={250} r={70} f={f} sun /></Lay>
      <Lay p={p} d={0.35} pan={100}><Ridge y={830} amp={85} color="#7fa3d8" seed={23} /></Lay>
      <Lay p={p} d={0.6} pan={100}><Ridge y={900} amp={50} color="#3f6fb8" seed={6.1} /></Lay>
      {clouds.map(([i, y]) => {
        const t0 = [92.4, 94.0, 95.2, 96.8][i as number], x = 120 + ((t - t0) * 70), a = seg(t, t0, t0 + 0.8) * (1 - seg(t, t0 + 7, t0 + 8.5));
        return <g key={i as number} opacity={a}><Thought x={x} y={(y as number) + 120} s={1.1} label={t > 96.9 && t < 99 ? "pensando" : "…"} /></g>;
      })}
      <Cloud x={160} y={300 + 20 * Math.sin(f * 0.01)} s={1.6} opacity={0.5} /><Cloud x={560} y={470} s={1.3} opacity={0.4} />
      <Lay p={p} d={1}>
        <Water y={980} f={f} />
        <Seat x={mx} y={my} />
        <Monk x={mx} y={my} s={s} f={f} pose="sit" aura={0.4} breath={1.4} />
      </Lay>
      <Lay p={p} d={2.2} pan={100}><Bamboo x={-4} h={900} f={f} seed={10} /></Lay>
      <Fade y={1110} />
    </Cam>
  );
};
// G -------- benevolencia
const METTA = [112.7, 114.6, 116.5, 118.4];
const SG: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, mx = 360, my = 1040, s = 1.15;
  return (
    <Cam p={p} z0={1} z1={1.07} cy={820}>
      <Sky id="skyDawn" />
      <Lay p={p} d={0.2} pan={110}><Moon x={360} y={480} r={95} f={f} sun /></Lay>
      <Lay p={p} d={0.4} pan={110}><Ridge y={810} amp={80} color="#7fa3d8" seed={41} /></Lay>
      <Lay p={p} d={0.65} pan={110}><Ridge y={890} amp={50} color="#3f6fb8" seed={7.2} /><Mist y={900} f={f} opacity={0.35} /></Lay>
      <Lay p={p} d={1}>
        <Water y={960} f={f} />
        <Seat x={mx} y={my} />
        {METTA.map((tt, i) => {
          const q = clamp((t - tt) / 5), r = (i < 2 ? 120 : 160) + q * (i < 2 ? 380 : 560), a = (1 - q) * seg(t, tt, tt + 0.4);
          return <circle key={i} cx={mx} cy={my - 190} r={r} fill="none" stroke={C.lgold} strokeWidth={5} opacity={a * 0.8} />;
        })}
        <Monk x={mx} y={my} s={s} f={f} pose="sit" aura={0.85} breath={1.2} />
        <Sparkles cx={mx} cy={my - 280} f={f} n={22} spread={300} />
      </Lay>
      <Lay p={p} d={1.7} pan={110}><Lotus x={100} y={1130} s={1.5} f={f} /><Lotus x={620} y={1150} s={1.6} f={f} /><Lotus x={360} y={1200} s={1.2} f={f} /></Lay>
      <Lay p={p} d={2.2} pan={110}><Bamboo x={0} h={960} f={f} seed={14} /><Bamboo x={722} h={860} f={f} seed={3} /></Lay>
      <Fade y={1110} />
    </Cam>
  );
};
// H -------- silencio
const SH: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, mx = 360, my = 1000, s = 1.0;
  return (
    <Cam p={p} z0={1} z1={1.1} cy={780}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.1} pan={60}><Stars f={f} n={110} seed={8} /><Moon x={360} y={360} r={96} f={f} /></Lay>
      <Lay p={p} d={0.4} pan={60}><Ridge y={840} amp={70} color="#1b3a7a" seed={51} /></Lay>
      <Lay p={p} d={0.7} pan={60}><Ridge y={910} amp={40} color="#12285a" seed={4.4} /><Mist y={920} f={f} opacity={0.3} /></Lay>
      <Lay p={p} d={1}>
        <Water y={960} f={f} />
        {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={360} cy={985 + i * 24} rx={80 - i * 9} ry={4} fill={C.lgold} opacity={0.45 - i * 0.05} />)}
        <Seat x={mx} y={my} />
        <BreathRing x={mx} y={my - 160} t={t} r0={110} />
        <Monk x={mx} y={my} s={s} f={f} pose="sit" aura={0.5} breath={1.8} />
        <Sparkles cx={mx} cy={my - 260} f={f} n={10} spread={220} />
      </Lay>
      <Lay p={p} d={2.2} pan={60}><Bamboo x={6} h={900} f={f} seed={15} /></Lay>
      <Fade y={1060} />
    </Cam>
  );
};
// I -------- regreso: amanecer
const SI: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, mx = 360, my = 1030, s = 1.3, open = t > 152.5;
  return (
    <Cam p={p} z0={1} z1={1.07} cy={820}>
      <Sky id="skyDawn" />
      <Lay p={p} d={0.2} pan={110}><Moon x={360} y={560} r={120} f={f} sun /></Lay>
      <Lay p={p} d={0.35} pan={110}><Ridge y={800} amp={90} color="#7fa3d8" seed={61} /></Lay>
      <Lay p={p} d={0.6} pan={110}><Ridge y={880} amp={55} color="#3f6fb8" seed={8.3} /><Temple x={140} y={890} s={0.9} /><Mist y={890} f={f} opacity={0.35} /></Lay>
      <Lay p={p} d={1}>
        <Water y={960} f={f} />
        <Seat x={mx} y={my} />
        <Monk x={mx} y={my} s={s} f={f} pose="sit" aura={0.9} eyes={open ? "open" : "closed"} />
        <Sparkles cx={mx} cy={my - 300} f={f} n={20} spread={260} />
        <Leaves f={f} n={8} seed={3} speed={0.9} wind={0.3} />
      </Lay>
      <Lay p={p} d={1.7} pan={110}><Lotus x={110} y={1150} s={1.4} f={f} /><Lotus x={620} y={1160} s={1.5} f={f} /></Lay>
      <Lay p={p} d={2.2} pan={110}><Bamboo x={-6} h={940} f={f} seed={5} /><Bamboo x={730} h={820} f={f} seed={12} /></Lay>
      <Fade y={1090} />
    </Cam>
  );
};
// J -------- cierre
const SJ: React.FC<SP> = ({ f, n }) => {
  const p = f / n, mx = 360, my = 1060, s = 1.0;
  return (
    <Cam p={p} z0={1} z1={1.06} cy={850}>
      <Sky id="skyDay" />
      <Lay p={p} d={0.2} pan={90}><Moon x={540} y={560} r={80} f={f} sun /></Lay>
      <Lay p={p} d={0.35} pan={90}><Ridge y={840} amp={80} color="#7fa3d8" seed={71} /></Lay>
      <Lay p={p} d={0.6} pan={90}><Ridge y={910} amp={50} color="#3f6fb8" seed={9.4} /><Mist y={920} f={f} opacity={0.3} /></Lay>
      <Lay p={p} d={1}>
        <Water y={990} f={f} />
        <Seat x={mx} y={my} />
        <Monk x={mx} y={my} s={s} f={f} pose="sit" aura={0.6} eyes="open" breath={1.2} />
        <Sparkles cx={mx} cy={my - 250} f={f} n={16} spread={240} />
      </Lay>
      <Lay p={p} d={1.7} pan={90}><Lotus x={100} y={1160} s={1.5} f={f} /><Lotus x={630} y={1170} s={1.5} f={f} /></Lay>
      <Lay p={p} d={2.2} pan={90}><Bamboo x={0} h={900} f={f} seed={7} /><Bamboo x={724} h={800} f={f} seed={16} /></Lay>
      <Fade y={1120} />
    </Cam>
  );
};
const SCENES = [SA, SB, SC, SD, SE, SF, SG, SH, SI, SJ];

// ---------------------------------------------------------------- tarjetas
type Card = { t0: number; t1: number; kind: "word" | "small" | "num"; text: string };
const CARDS: Card[] = [
  { t0: 4.4, t1: 8.3, kind: "small", text: "BUSCA UN LUGAR TRANQUILO" },
  { t0: 8.5, t1: 14.8, kind: "small", text: "SOLO ESTAR AQUÍ" },
  { t0: 19.3, t1: 22.0, kind: "small", text: "ESPALDA ERGUIDA" },
  { t0: 22.4, t1: 25.9, kind: "small", text: "MANOS SOBRE LAS PIERNAS" },
  { t0: 26.0, t1: 27.9, kind: "small", text: "RELAJA LA MANDÍBULA" },
  { t0: 28.0, t1: 31.2, kind: "small", text: "CIERRA LOS OJOS" },
  { t0: 35.8, t1: 39.6, kind: "word", text: "INHALA" },
  { t0: 39.7, t1: 42.3, kind: "word", text: "EXHALA" },
  { t0: 42.4, t1: 43.9, kind: "word", text: "INHALA" },
  { t0: 43.95, t1: 45.8, kind: "word", text: "EXHALA" },
  { t0: 46.8, t1: 51.0, kind: "small", text: "SOLO OBSERVA" },
  { t0: 55.5, t1: 58.5, kind: "small", text: "CUENTA CADA EXHALACIÓN" },
  { t0: 64.8, t1: 68.6, kind: "small", text: "SIN JUZGARTE" },
  { t0: 68.7, t1: 70.6, kind: "word", text: "VUELVE AL UNO" },
  { t0: 75.5, t1: 78.4, kind: "word", text: "FRENTE" },
  { t0: 79.0, t1: 80.5, kind: "word", text: "HOMBROS" },
  { t0: 81.1, t1: 82.4, kind: "word", text: "MANOS" },
  { t0: 83.0, t1: 84.2, kind: "word", text: "VIENTRE" },
  { t0: 84.3, t1: 88.8, kind: "small", text: "SUELTA UN POCO MÁS" },
  { t0: 94.0, t1: 97.2, kind: "small", text: "NÓMBRALO SUAVEMENTE" },
  { t0: 97.3, t1: 99.0, kind: "word", text: "PENSANDO" },
  { t0: 99.2, t1: 101.0, kind: "small", text: "VUELVE A LA RESPIRACIÓN" },
  { t0: 101.0, t1: 103.4, kind: "small", text: "LOS PENSAMIENTOS SON NUBES" },
  { t0: 103.5, t1: 106.4, kind: "word", text: "TÚ ERES EL CIELO" },
  { t0: 111.0, t1: 112.6, kind: "small", text: "REPITE EN SILENCIO" },
  { t0: 112.7, t1: 114.5, kind: "small", text: "QUE YO SEA FELIZ" },
  { t0: 114.6, t1: 116.4, kind: "small", text: "QUE YO ESTÉ EN PAZ" },
  { t0: 116.5, t1: 118.3, kind: "small", text: "QUE TODOS SEAN FELICES" },
  { t0: 118.4, t1: 122.0, kind: "small", text: "QUE TODOS ESTÉN EN PAZ" },
  { t0: 123.1, t1: 127.6, kind: "word", text: "DESCANSA EN SILENCIO" },
  { t0: 131.0, t1: 134.0, kind: "small", text: "INHALA" },
  { t0: 134.8, t1: 138.0, kind: "small", text: "EXHALA" },
  { t0: 141.0, t1: 141.9, kind: "small", text: "INHALA" },
  { t0: 143.0, t1: 146.0, kind: "word", text: "REGRESA" },
  { t0: 146.1, t1: 148.0, kind: "small", text: "SIENTE TU CUERPO" },
  { t0: 148.1, t1: 150.6, kind: "small", text: "MUEVE LOS DEDOS" },
  { t0: 150.7, t1: 153.7, kind: "word", text: "ABRE LOS OJOS" },
  { t0: 154.0, t1: 157.0, kind: "small", text: "LLEVA ESTA CALMA CONTIGO" },
];
const CardView: React.FC<{ c: Card; t: number }> = ({ c, t }) => {
  const a = clamp((t - c.t0) / 0.5) * clamp((c.t1 - t) / 0.5);
  if (a <= 0) return null;
  const rise = (1 - ease((t - c.t0) / 0.6)) * 14;
  const base = c.kind === "word" ? 56 : 36, ls0 = c.kind === "word" ? 6 : 3;
  const { size, ls, w } = fit(c.text, base, ls0, 560);
  const bw = w + 70, y = 300;
  return (
    <g opacity={a} transform={`translate(${W / 2} ${y + rise})`}>
      <rect x={-bw / 2} y={-size * 0.95} width={bw} height={size * 1.5} rx={size * 0.75} fill={C.navy} opacity={0.66} stroke={C.gold} strokeOpacity={0.8} strokeWidth={2} />
      <text x={ls / 2} y={size * 0.25} textAnchor="middle" fontFamily={FONT} fontSize={size} letterSpacing={ls} fill={C.lgold} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={4}>{c.text}</text>
    </g>
  );
};
/** ajusta el tamaño para que el texto quepa en maxW (DejaVu Serif ≈ 0.74 em por letra mayúscula) */
const fit = (text: string, size: number, ls: number, maxW: number) => {
  const w = text.length * (0.74 * size + ls);
  const k = w > maxW ? maxW / w : 1;
  return { size: size * k, ls: ls * k, w: text.length * (0.74 * size * k + ls * k) };
};
const COUNT_CARDS = ["1", "2", "3", "4", "5"];
const CountNum: React.FC<{ t: number }> = ({ t }) => {
  let idx = -1; COUNT_T.forEach((tt, i) => { if (t >= tt) idx = i; });
  if (idx < 0 || t > 64.9) return null;
  const dt = t - COUNT_T[idx], a = clamp(dt / 0.15) * (1 - seg(t, COUNT_T[idx] + 0.9, COUNT_T[idx] + 1.15) * (idx < 4 ? 1 : 0)) * (idx === 4 ? 1 - seg(t, 64.3, 64.9) : 1);
  return <text x={W / 2} y={470} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={160 * (1 + 0.15 * Math.max(0, 1 - dt * 4))} fill={C.lgold} opacity={a} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={8}>{COUNT_CARDS[idx]}</text>;
};

// ---------------------------------------------------------------- marco y capítulos
const CHAPTERS: [number, string, string][] = [
  [15.4, "CAPÍTULO I", "LA POSTURA"], [31.7, "CAPÍTULO II", "LA RESPIRACIÓN"], [52.2, "CAPÍTULO III", "CONTAR"],
  [70.8, "CAPÍTULO IV", "EL CUERPO"], [89.4, "CAPÍTULO V", "LOS PENSAMIENTOS"], [106.9, "CAPÍTULO VI", "LA BENEVOLENCIA"],
];
const Chapter: React.FC<{ t: number }> = ({ t }) => (
  <g>{CHAPTERS.map(([t0, a1, a2], i) => {
    const a = clamp((t - t0) / 0.6) * clamp((t0 + 4.3 - t) / 0.7); if (a <= 0) return null;
    return (
      <g key={i} opacity={a} transform={`translate(${W / 2} ${176 - (1 - a) * 10})`}>
        <rect x={-290} y={-74} width={580} height={150} rx={20} fill={C.navy} opacity={0.82} stroke={C.gold} strokeWidth={4} />
        <rect x={-276} y={-60} width={552} height={122} rx={12} fill="none" stroke={C.gold} strokeWidth={1.6} opacity={0.7} />
        <text x={4.5} y={-16} textAnchor="middle" fontFamily={FONT} fontSize={30} letterSpacing={9} fill={C.gold}>{a1}</text>
        <text x={fit(a2, 54, 4, 470).ls / 2} y={40} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={fit(a2, 54, 4, 470).size} letterSpacing={fit(a2, 54, 4, 470).ls} fill={C.lgold}>{a2}</text>
      </g>
    );
  })}</g>
);
const Cover: React.FC<{ t: number }> = ({ t }) => {
  const a = seg(t, 0.8, 1.6) * (1 - seg(t, 3.5, 4.2)); if (a <= 0) return null;
  return (
    <g opacity={a} transform={`translate(${W / 2} 250)`}>
      <rect x={-310} y={-120} width={620} height={290} rx={26} fill={C.navy} opacity={0.84} stroke={C.gold} strokeWidth={5} />
      <rect x={-294} y={-104} width={588} height={258} rx={16} fill="none" stroke={C.gold} strokeWidth={1.8} opacity={0.75} />
      <text x={5} y={-48} textAnchor="middle" fontFamily={FONT} fontSize={32} letterSpacing={10} fill={C.gold}>MANUAL ANCESTRAL</text>
      <text x={1.5} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={56} letterSpacing={3} fill={C.lgold}>MEDITACIÓN</text>
      <text x={1.5} y={92} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={56} letterSpacing={3} fill={C.lgold}>GUIADA</text>
      <path d="M-120,124 h240" stroke={C.gold} strokeWidth={2.5} />
      <circle cx={0} cy={124} r={7} fill={C.gold} />
    </g>
  );
};
const Frame: React.FC = () => (
  <g fill="none" stroke={C.gold}>
    <rect x={14} y={14} width={W - 28} height={H - 28} strokeWidth={5} opacity={0.9} rx={6} />
    <rect x={28} y={28} width={W - 56} height={H - 56} strokeWidth={1.8} opacity={0.75} rx={3} />
    {[[28, 28, 1, 1], [W - 28, 28, -1, 1], [28, H - 28, 1, -1], [W - 28, H - 28, -1, -1]].map(([x, y, sx, sy], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
        <path d="M0,0 h74 M0,0 v74 M14,14 h38 M14,14 v38" strokeWidth={3} /><circle cx={30} cy={30} r={7} fill={C.gold} stroke="none" />
      </g>
    ))}
  </g>
);
const Follow: React.FC<{ t: number }> = ({ t }) => {
  const a = seg(t, 160.0, 160.8) * (1 - seg(t, 174.6, 175.4)); if (a <= 0) return null;
  const done = t > 164.4, pop = 1 + 0.08 * Math.sin(clamp((t - 164.4) / 0.5) * Math.PI) * (done ? 1 : 0);
  const topics = [["BUDISMO", 159.4], ["MEDITACIÓN", 160.4], ["ZEN", 161.8], ["RELAJACIÓN", 162.5]] as [string, number][];
  return (
    <g opacity={a}>
      <g transform={`translate(${W / 2} 220) scale(${(0.9 + 0.1 * ease((t - 160) / 0.6)) * pop})`}>
        <Lotus x={0} y={-62} s={0.8} f={t * 30} />
        <rect x={-190} y={-12} width={380} height={96} rx={48} fill={done ? C.pale : C.gold} stroke={C.navy} strokeWidth={4} />
        <text x={1} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={38} letterSpacing={2} fill={C.navy}>{done ? "✓ SIGUIENDO" : "+ SÍGUEME"}</text>
      </g>
      {topics.map(([s, tt], i) => <text key={s} x={W / 2 + 4} y={380 + i * 46} textAnchor="middle" fontFamily={FONT} fontSize={34} letterSpacing={8} fill={C.lgold} opacity={seg(t, tt, tt + 0.5)} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={5}>{s}</text>)}
      <text x={W / 2 + 1.5} y={620} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} letterSpacing={3} fill={C.lgold} opacity={seg(t, 165.7, 166.5) * (1 - seg(t, 169.4, 169.9))} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={5}>MUCHA SABIDURÍA</text>
      <text x={W / 2 + 1.5} y={668} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} letterSpacing={3} fill={C.lgold} opacity={seg(t, 166.4, 167.2) * (1 - seg(t, 169.4, 169.9))} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={5}>PARA DESPERTAR</text>
      <text x={W / 2 + 1.5} y={620} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={34} letterSpacing={3} fill={C.lgold} opacity={seg(t, 169.7, 170.4)} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={5}>GRACIAS POR MEDITAR</text>
      <text x={W / 2 + 1.5} y={668} textAnchor="middle" fontFamily={FONT} fontSize={34} letterSpacing={3} fill={C.lgold} opacity={seg(t, 172.0, 172.7)} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={5}>QUE ESTÉS EN PAZ</text>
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
        <Cover t={t} />
        <Chapter t={t} />
        {CARDS.map((c, i) => <CardView key={i} c={c} t={t} />)}
        <CountNum t={t} />
        <Follow t={t} />
        <Frame />
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={C.ink} opacity={seg(t, END - 1.2, END)} />
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={C.ink} opacity={1 - seg(t, 0, 0.8)} />
      </svg>
    </AbsoluteFill>
  );
};

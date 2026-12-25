// La noche de los pastores (Lucas 2:8-20). Suave, redondeado, azul noche y oro cálido. Sin naranjas, sin rostros.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, Defs, FONT, H, Mist, Ridge, Sky, Sparkles, Stars, W, clamp, ease, seg, rnd } from "../zen/art";
import { Ground } from "./figs";
import { Vignette } from "./figs7";
import { Star8, lerp } from "./figs8";
import { AngelLight, BStar, Campfire, Cursor, Dove, Heart, Manger, Sheep, Shepherd, Stable, Town, Pose } from "./figs9";

export const FPS = 30;
const END = 80.5459;
export const SHORT_FRAMES = Math.round(END * FPS);
export const STARTS = [0, 9.3, 18.4, 29.5, 39.5, 52.7, 62.3, END];
const XF = 12;
type SP = { f: number; n: number; t: number };
const Lay: React.FC<{ p: number; d: number; pan?: number; children: React.ReactNode }> = ({ p, d, pan = 80, children }) => <g transform={`translate(${(0.5 - p) * pan * d} 0)`}>{children}</g>;
const Cam: React.FC<{ p: number; z0?: number; z1?: number; cx?: number; cy?: number; children: React.ReactNode }> = ({ p, z0 = 1, z1 = 1.06, cx = W / 2, cy = 800, children }) => {
  const z = z0 + (z1 - z0) * p;
  return <g transform={`translate(${W / 2} ${cy}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>;
};
const Fade: React.FC<{ y: number }> = ({ y }) => <rect x={-400} y={y} width={W + 800} height={H + 400 - y} fill="url(#fade)" />;
const fit = (text: string, size: number, ls: number, maxW: number) => {
  const w = text.length * (0.74 * size + ls), k = w > maxW ? maxW / w : 1;
  return { size: size * k, ls: ls * k, w: text.length * (0.74 * size * k + ls * k) };
};
const GY = 1000;
const BLUE = "#6f9bd6", CRM = "#e8dcc0", LBL = "#9fb6e0";
const hill = (c = "#0f2350") => <Ground y={GY} color={c} top="#1b3a7a" />;

// 1 hook
const S1: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  return (
    <Cam p={p} z0={1} z1={1.1} cy={760}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.1}><Stars f={f} n={90} maxY={760} /></Lay>
      <Lay p={p} d={0.2}><BStar x={360} y={540} r={88} f={f} a={0.35 + 0.65 * seg(t, 5.0, 7.0)} /></Lay>
      <Lay p={p} d={0.4}><Ridge y={930} amp={36} color="#16306b" seed={9} /><Mist y={950} f={f} opacity={0.2} /></Lay>
      <Lay p={p} d={0.7}>
        {hill()}<Town x={360} y={GY + 6} s={0.95} f={f} win={0.55} />
        <Sheep x={150} y={1130} s={1.2} f={f} graze /><Sheep x={330} y={1180} s={1.0} f={f} flip /><Sheep x={560} y={1140} s={1.15} f={f} graze />
        <Sparkles cx={360} cy={900} f={f} n={16} spread={320} />
      </Lay>
      <Fade y={1160} />
    </Cam>
  );
};
// 2 pastores velando
const S2: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  return (
    <Cam p={p} z0={1.02} z1={1.12} cy={900}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.1}><Stars f={f} n={100} maxY={800} /></Lay>
      <Lay p={p} d={0.3}><Ridge y={900} amp={30} color="#16306b" seed={4} /><Town x={560} y={905} s={0.32} f={f} win={0.9} /></Lay>
      <Lay p={p} d={0.7}>
        {hill()}
        <Campfire x={150} y={1085} s={1.2} f={f} />
        <Shepherd x={290} y={1095} s={1.05} pose="sit" cloak={BLUE} f={f} />
        <Shepherd x={405} y={1080} s={1.05} pose="sit" cloak={CRM} flip f={f} />
        <Shepherd x={540} y={1055} s={1.1} pose="stand" cloak={LBL} f={f} />
        <Sheep x={90} y={1185} s={1.1} f={f} graze /><Sheep x={330} y={1195} s={1.0} f={f} /><Sheep x={600} y={1180} s={1.1} f={f} flip graze /><Sheep x={450} y={1150} s={0.8} f={f} />
        <Sparkles cx={150} cy={1000} f={f} n={8} spread={80} />
      </Lay>
      <Fade y={1170} />
    </Cam>
  );
};
// 3 el ángel: luz, miedo y calma
const S3: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, pose = (base: Pose): Pose => (t < 19.6 ? "sit" : t < 27.6 ? "kneel" : base);
  const soft = seg(t, 25.6, 27.8), grow = ease(seg(t, 19.2, 21.4));
  return (
    <Cam p={p} z0={1.0} z1={1.08} cy={900}>
      <Sky id="skyNight" />
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#glowGold)" opacity={0.28 * seg(t, 19.3, 20.4) * (1 - 0.6 * soft)} />
      <Lay p={p} d={0.1}><Stars f={f} n={80} maxY={700} /></Lay>
      <Lay p={p} d={0.3}><AngelLight x={360} y={620} s={lerp(0.35, 1.05, grow)} f={f} soft={soft} a={seg(t, 19.2, 20.2)} /></Lay>
      <Lay p={p} d={0.5}><Ridge y={920} amp={28} color="#16306b" seed={4} /></Lay>
      <Lay p={p} d={0.7}>
        {hill()}
        <Campfire x={110} y={1090} s={1.0} f={f} />
        <Shepherd x={250} y={1100} s={1.05} pose={pose("stand")} cloak={BLUE} f={f} />
        <Shepherd x={380} y={1115} s={1.05} pose={pose("stand")} cloak={CRM} flip f={f} />
        <Shepherd x={520} y={1085} s={1.1} pose={pose("stand")} cloak={LBL} f={f} />
        <Sheep x={620} y={1190} s={1.0} f={f} flip /><Sheep x={180} y={1195} s={0.95} f={f} />
        <Sparkles cx={360} cy={900} f={f} n={12} spread={280} />
      </Lay>
      <Fade y={1170} />
    </Cam>
  );
};
// 4 la buena noticia: estrella, señal, pesebre
const S4: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, beam = seg(t, 33.2, 35.0), mg = seg(t, 35.0, 36.6);
  return (
    <Cam p={p} z0={1.0} z1={1.12} cy={950}>
      <Sky id="skyNight" />
      <defs><linearGradient id="beamg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6d0" stopOpacity={0.55} /><stop offset="1" stopColor="#f4de9a" stopOpacity={0.05} /></linearGradient></defs>
      <Lay p={p} d={0.1}><Stars f={f} n={100} maxY={700} /></Lay>
      <Lay p={p} d={0.2}><BStar x={360} y={470} r={110} f={f} a={seg(t, 29.4, 30.6)} /></Lay>
      <Lay p={p} d={0.4}><Ridge y={940} amp={30} color="#16306b" seed={12} /></Lay>
      <Lay p={p} d={0.7}>
        <path d={`M350,480 L370,480 L${360 + 150},1020 L${360 - 150},1020 Z`} fill="url(#beamg)" opacity={beam} />
        {hill()}
        <g opacity={1 - 0.65 * mg}><Town x={360} y={GY + 6} s={0.95} f={f} win={1} /></g>
        <g opacity={mg}><Manger x={360} y={1060} s={1.7} f={f} glow={1} /></g>
        <Sparkles cx={360} cy={950} f={f} n={18} spread={260} />
      </Lay>
      <Fade y={1170} />
    </Cam>
  );
};
// 5 los ángeles alaban, paz
const Mini: React.FC<{ x: number; y: number; s: number; f: number; i: number }> = ({ x, y, s, f, i }) => (
  <g transform={`translate(${x} ${y + 6 * Math.sin(f * 0.06 + i)}) scale(${s})`}>
    <circle r={60} fill="url(#glowGold)" opacity={0.7} />
    {[-1, 1].map((d) => <ellipse key={d} cx={d * 30} cy={-4 + 4 * Math.sin(f * 0.1 + i + d)} rx={30} ry={11} fill="#f6f1e3" opacity={0.92} transform={`rotate(${d * -22} ${d * 30} -4)`} />)}
    <circle r={12} fill="#fff6d0" />
  </g>
);
const S5: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, r = rnd(77), go = seg(t, 47.6, 49.6), vis = seg(t, 39.6, 40.6) * (1 - go);
  const pose: Pose = t >= 43.4 && t < 47.8 ? "arms" : "stand";
  const dx = clamp((t - 46.0) / 4.4);
  return (
    <Cam p={p} z0={1.0} z1={1.08} cy={800}>
      <Sky id="skyNight" />
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#glowGold)" opacity={0.18 * vis} />
      <Lay p={p} d={0.1}><Stars f={f} n={90} maxY={700} /></Lay>
      <Lay p={p} d={0.3}>
        <g opacity={vis}>
          <AngelLight x={360} y={640} s={0.62} f={f} soft={1} />
          {Array.from({ length: 16 }, (_, i) => {
            const a = Math.PI * (0.08 + 0.84 * (i / 15)), rad = 210 + (i % 3) * 55, appear = seg(t, 40.2 + i * 0.12, 41.2 + i * 0.12);
            return <g key={i} opacity={appear}><Mini x={360 + Math.cos(a) * rad * 1.25} y={680 - Math.sin(a) * rad * 0.8 - 120 * go} s={0.46 + r() * 0.2} f={f} i={i} /></g>;
          })}
        </g>
        <g opacity={seg(t, 46.0, 46.8) * (1 - seg(t, 50.0, 51.0))}><Dove x={-80 + 900 * dx} y={520 + 30 * Math.sin(f * 0.07)} s={1.3} f={f} /></g>
      </Lay>
      <Lay p={p} d={0.5}><Ridge y={930} amp={28} color="#16306b" seed={4} /></Lay>
      <Lay p={p} d={0.7}>
        {hill()}
        <Shepherd x={190} y={1100} s={1.05} pose={pose} cloak={BLUE} f={f} />
        <Shepherd x={340} y={1120} s={1.05} pose={pose} cloak={CRM} flip f={f} />
        <Shepherd x={500} y={1090} s={1.1} pose={pose} cloak={LBL} f={f} />
        <Sheep x={90} y={1195} s={1.0} f={f} /><Sheep x={620} y={1190} s={1.05} f={f} flip />
        <Sparkles cx={360} cy={900} f={f} n={14} spread={300} />
      </Lay>
      <Fade y={1170} />
    </Cam>
  );
};
// 6 ir a Belén, encontrarlo todo, volver alabando
const S6: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  const walkIn = clamp((t - 52.7) / 2.8), back = clamp((t - 59.5) / 2.8);
  const mode = t < 55.5 ? "in" : t < 57.5 ? "kneel" : t < 59.5 ? "praise" : "back";
  const xs = (k: number) => mode === "in" ? lerp(-60 - k * 90, 330 - k * 100, ease(walkIn)) : mode === "back" ? lerp(330 - k * 100, -140 - k * 100, ease(back)) : 330 - k * 100;
  const pose: Pose = mode === "kneel" ? "kneel" : mode === "praise" || mode === "back" ? "arms" : "stand";
  const flip = mode === "back";
  const arrive = seg(t, 53.0, 55.0);
  return (
    <Cam p={p} z0={1.0} z1={1.08} cy={900}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.1}><Stars f={f} n={90} maxY={700} /></Lay>
      <Lay p={p} d={0.2}><BStar x={560} y={440} r={80} f={f} /></Lay>
      <Lay p={p} d={0.4}><Ridge y={930} amp={30} color="#16306b" seed={15} /></Lay>
      <Lay p={p} d={0.7}>
        {hill()}
        <Stable x={560} y={1040} s={1.0} f={f} glow={0.5 + 0.5 * arrive} />
        {[0, 1, 2].map((k) => <Shepherd key={k} x={xs(k)} y={1110 + k * 12} s={1.05} pose={pose} cloak={[BLUE, CRM, LBL][k]} flip={flip} f={f} walk={mode === "in" || mode === "back"} />)}
        {[0, 1].map((k) => <Sheep key={k} x={xs(k + 3) - 20} y={1190 + k * 8} s={0.9} f={f} flip={flip} />)}
        <Sparkles cx={520} cy={1000} f={f} n={16} spread={200} />
      </Lay>
      <Fade y={1170} />
    </Cam>
  );
};
// 7 cierre
const S7: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  return (
    <Cam p={p} z0={1.0} z1={1.08} cy={900}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.1}><Stars f={f} n={110} maxY={800} /></Lay>
      <Lay p={p} d={0.2}><BStar x={360} y={790} r={115} f={f} /></Lay>
      <Lay p={p} d={0.4}><Ridge y={940} amp={26} color="#16306b" seed={4} /></Lay>
      <Lay p={p} d={0.7}>
        {hill()}
        <Manger x={360} y={1080} s={1.9} f={f} />
        <Shepherd x={110} y={1075} s={1.0} pose="sit" cloak={BLUE} f={f} staff={false} />
        <Shepherd x={620} y={1080} s={1.0} pose="sit" cloak={CRM} flip f={f} staff={false} />
        <Sheep x={210} y={1180} s={1.1} f={f} /><Sheep x={520} y={1185} s={1.1} f={f} flip />
        <Sparkles cx={360} cy={950} f={f} n={26} spread={320} rise={1.6} />
      </Lay>
      {Array.from({ length: 9 }, (_, i) => { const ph = ((f * 0.004 + i / 9) % 1); return <Heart key={i} x={90 + (i * 77) % 540 + 14 * Math.sin(f * 0.05 + i)} y={1180 - ph * 900} s={0.7 + 0.3 * (i % 3) / 2} fill="#f4de9a" />; })}
    </Cam>
  );
};
const SCENES = [S1, S2, S3, S4, S5, S6, S7];

type Card = { t0: number; t1: number; kind: "word" | "small"; text: string };
const CARDS: Card[] = [
  { t0: 4.0, t1: 4.9, kind: "small", text: "Y AUN ASÍ…" },
  { t0: 5.0, t1: 8.9, kind: "small", text: "LA PRIMERA NAVIDAD" },
  { t0: 9.4, t1: 11.2, kind: "small", text: "EVANGELIO DE LUCAS" },
  { t0: 11.7, t1: 13.4, kind: "word", text: "OVEJAS" },
  { t0: 13.6, t1: 14.9, kind: "small", text: "CERCA DE BELÉN" },
  { t0: 15.1, t1: 18.1, kind: "small", text: "VIGILANDO LA NOCHE" },
  { t0: 19.4, t1: 21.2, kind: "word", text: "UN ÁNGEL" },
  { t0: 21.4, t1: 23.1, kind: "small", text: "UNA GRAN LUZ" },
  { t0: 23.3, t1: 25.5, kind: "small", text: "SINTIERON MUCHO MIEDO" },
  { t0: 26.5, t1: 29.3, kind: "word", text: "NO TENGÁIS MIEDO" },
  { t0: 29.6, t1: 31.4, kind: "small", text: "UNA BUENA NOTICIA" },
  { t0: 31.5, t1: 33.2, kind: "word", text: "UN SALVADOR" },
  { t0: 33.4, t1: 35.0, kind: "small", text: "ESTA SERÁ LA SEÑAL" },
  { t0: 35.2, t1: 36.9, kind: "small", text: "ENVUELTO EN PAÑALES" },
  { t0: 37.0, t1: 39.3, kind: "word", text: "UN PESEBRE" },
  { t0: 40.5, t1: 42.8, kind: "word", text: "MUCHOS ÁNGELES" },
  { t0: 43.4, t1: 46.0, kind: "small", text: "GLORIA A DIOS EN LAS ALTURAS" },
  { t0: 46.1, t1: 48.4, kind: "word", text: "PAZ EN LA TIERRA" },
  { t0: 50.5, t1: 52.5, kind: "small", text: "VAMOS A BELÉN" },
  { t0: 52.6, t1: 54.0, kind: "small", text: "FUERON DEPRISA" },
  { t0: 54.1, t1: 56.3, kind: "small", text: "LO ENCONTRARON TODO" },
  { t0: 57.4, t1: 59.4, kind: "small", text: "CONTARON LO QUE VIERON" },
  { t0: 59.5, t1: 62.2, kind: "small", text: "ALABANDO A DIOS" },
  { t0: 62.4, t1: 66.6, kind: "small", text: "LA MEJOR NOTICIA" },
  { t0: 67.2, t1: 68.9, kind: "small", text: "SI LO HAS OÍDO…" },
];
const CardView: React.FC<{ c: Card; t: number }> = ({ c, t }) => {
  const a = clamp((t - c.t0) / 0.4) * clamp((c.t1 - t) / 0.4);
  if (a <= 0) return null;
  const rise = (1 - ease((t - c.t0) / 0.6)) * 14;
  const { size, ls, w } = fit(c.text, c.kind === "word" ? 56 : 36, c.kind === "word" ? 6 : 3, 570);
  const bw = w + 70;
  return (
    <g opacity={a} transform={`translate(${W / 2} ${300 + rise})`}>
      <rect x={-bw / 2} y={-size * 0.95} width={bw} height={size * 1.5} rx={size * 0.75} fill={C.navy} opacity={0.62} stroke={C.lgold} strokeOpacity={0.8} strokeWidth={2} />
      <text x={ls / 2} y={size * 0.25} textAnchor="middle" fontFamily={FONT} fontSize={size} letterSpacing={ls} fill="#fff6d0" style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={4}>{c.text}</text>
    </g>
  );
};
const Title: React.FC<{ t: number }> = ({ t }) => {
  const a = seg(t, 0.5, 1.1) * (1 - seg(t, 3.2, 3.8)); if (a <= 0) return null;
  return (
    <g opacity={a} transform={`translate(${W / 2} 250)`}>
      <rect x={-310} y={-120} width={620} height={280} rx={60} fill={C.navy} opacity={0.82} stroke={C.lgold} strokeWidth={4} />
      <text x={4} y={-46} textAnchor="middle" fontFamily={FONT} fontSize={38} letterSpacing={6} fill={C.lgold}>LA NOCHE DE</text>
      <text x={3} y={36} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={66} letterSpacing={4} fill="#fff6d0">LOS PASTORES</text>
      <text x={4} y={104} textAnchor="middle" fontFamily={FONT} fontSize={30} letterSpacing={8} fill={C.lgold} opacity={0.85}>LUCAS 2</text>
      <Heart x={0} y={142} s={0.7} />
    </g>
  );
};
const Frame: React.FC = () => (
  <g fill="none" stroke={C.lgold}>
    <rect x={14} y={14} width={W - 28} height={H - 28} strokeWidth={4} opacity={0.85} rx={34} />
    <rect x={28} y={28} width={W - 56} height={H - 56} strokeWidth={1.6} opacity={0.6} rx={24} />
    {[[46, 46], [W - 46, 46], [46, H - 46], [W - 46, H - 46]].map(([x, y], i) => <Star8 key={i} x={x} y={y} r={14} fill={C.lgold} stroke="none" opacity={0.9} />)}
  </g>
);
// llamadas a la acción
const Bubble: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const a = seg(t, 69.0, 69.6) * (1 - seg(t, 72.0, 72.6)); if (a <= 0) return null;
  const bob = 10 * Math.sin(f * 0.14), pulse = 1 + 0.05 * Math.sin(f * 0.2);
  const w1 = fit("DESÉALES FELIZ NAVIDAD", 54, 4, 580), w2 = fit("A TUS HERMANOS EN LOS COMENTARIOS", 30, 2, 600);
  return (
    <g opacity={a}>
      <g transform={`translate(${W / 2} ${430 + bob}) scale(${pulse * (0.85 + 0.15 * ease((t - 69.0) / 0.6))})`}>
        <path d="M-150,-80 h300 q34,0 34,34 v80 q0,34 -34,34 h-150 l-44,46 l8,-46 h-114 q-34,0 -34,-34 v-80 q0,-34 34,-34 Z" fill="#f6f1e3" stroke={C.lgold} strokeWidth={6} />
        <Heart x={0} y={4} s={2.3} fill="#e88aa0" />
        {[-96, 96].map((dx, i) => <circle key={i} cx={dx} cy={-6} r={9} fill={C.lgold} opacity={0.5 + 0.5 * Math.sin(f * 0.2 + i * 2)} />)}
      </g>
      <g transform={`translate(${W / 2} 640)`}>
        <text x={w1.ls / 2} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={w1.size} letterSpacing={w1.ls} fill="#fff6d0" style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={6}>DESÉALES FELIZ NAVIDAD</text>
        <text x={w2.ls / 2} y={56} textAnchor="middle" fontFamily={FONT} fontSize={w2.size} letterSpacing={w2.ls} fill={C.lgold} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={5}>A TUS HERMANOS EN LOS COMENTARIOS</text>
      </g>
    </g>
  );
};
const Subscribe: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const a = seg(t, 72.6, 73.2) * (1 - seg(t, 76.4, 76.9)); if (a <= 0) return null;
  const done = t > 75.3, press = clamp((t - 74.9) / 0.6);
  const pulse = done ? 1 + 0.06 * Math.sin(clamp((t - 75.3) / 0.5) * Math.PI) : 1 + 0.045 * Math.sin(f * 0.22);
  const cx = lerp(600, 410, ease(clamp((t - 73.4) / 1.4))), cy = lerp(640, 462, ease(clamp((t - 73.4) / 1.4)));
  return (
    <g opacity={a}>
      <g transform={`translate(${W / 2} 430) scale(${pulse})`}>
        <circle r={190} fill="url(#glowGold)" opacity={0.45} />
        <rect x={-200} y={-52} width={400} height={104} rx={52} fill={done ? "#f6f1e3" : C.lgold} stroke={C.navy} strokeWidth={5} />
        <text x={2} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={37} letterSpacing={2} fill={C.navy}>{done ? "✓ SUSCRITO" : "+ SUSCRÍBETE"}</text>
      </g>
      <Cursor x={cx} y={cy} s={1.1} press={press} />
      {done && Array.from({ length: 6 }, (_, i) => { const ph = clamp((t - 75.3) / 1.2); return <Heart key={i} x={W / 2 + (i - 2.5) * 66} y={380 - ph * (90 + i * 14)} s={0.8} fill="#e88aa0" />; })}
      <g opacity={seg(t, 74.0, 74.6)}>
        <text x={W / 2 + 2} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} letterSpacing={3} fill="#fff6d0" style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={5}>UNIDOS, COMO DICE</text>
        <text x={W / 2 + 2} y={606} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} letterSpacing={3} fill="#fff6d0" style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={5}>LA BIBLIA</text>
        <text x={W / 2 + 2} y={650} textAnchor="middle" fontFamily={FONT} fontSize={26} letterSpacing={5} fill={C.lgold} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={4}>HEBREOS 10:25</text>
      </g>
    </g>
  );
};
const Merry: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const a = seg(t, 76.9, 77.7) * (1 - seg(t, 79.7, 80.5)); if (a <= 0) return null;
  const k = 0.9 + 0.1 * ease((t - 76.9) / 0.9);
  return (
    <g opacity={a} transform={`translate(${W / 2} 380) scale(${k})`}>
      <circle r={260} fill="url(#glowGold)" opacity={0.5} />
      <text x={4} y={-20} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={100} letterSpacing={10} fill="#fff6d0" style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={9}>FELIZ</text>
      <text x={4} y={90} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={100} letterSpacing={6} fill={C.lgold} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={9}>NAVIDAD</text>
      {[-200, 200].map((x, i) => <Heart key={i} x={x} y={-150 + 10 * Math.sin(f * 0.1 + i)} s={1.1} fill="#e88aa0" />)}
    </g>
  );
};

export const Short: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const sf = (i: number) => Math.round(STARTS[i] * FPS);
  let cur = 0; for (let k = 0; k < 7; k++) if (frame >= sf(k)) cur = k;
  const layers: number[] = [cur];
  if (cur + 1 < 7 && frame >= sf(cur + 1) - XF) layers.push(cur + 1);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0 }}>
        <Defs />
        {layers.map((k, i) => {
          const f = Math.max(0, frame - sf(k)), Sc = SCENES[k];
          const o = i === 0 ? 1 : clamp((frame - (sf(k) - XF)) / XF);
          return <g key={k} opacity={o}><Sc f={f} n={sf(k + 1) - sf(k)} t={t} /></g>;
        })}
        <Title t={t} />
        {CARDS.map((c, i) => <CardView key={i} c={c} t={t} />)}
        <Bubble t={t} f={frame} />
        <Subscribe t={t} f={frame} />
        <Merry t={t} f={frame} />
        <Vignette a={0.35} />
        <Frame />
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={C.ink} opacity={seg(t, END - 1.0, END)} />
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={C.ink} opacity={1 - seg(t, 0, 0.8)} />
      </svg>
    </AbsoluteFill>
  );
};

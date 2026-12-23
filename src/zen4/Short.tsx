// Si Buda viviera hoy: redes sociales y consumismo. 2D cartoon azul y dorado.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Bamboo, C, Cloud, Defs, FONT, H, Leaves, Lotus, Mist, Monk, Moon, Pine, Ridge, Sky, Sparkles, Stars, Temple, Thought, W, Water, clamp, ease, seg, rnd } from "../zen/art";
import { Ground, Crown } from "./figs";
import { Arrow, Bag, Box, City, Heart, Icon, Phone, Stone } from "./figs4";

export const FPS = 30;
export const SHORT_FRAMES = 3604; // 120.1 s
export const STARTS = [0, 12.4, 28.2, 43.0, 60.4, 75.9, 91.7, 105.9, 120.1];
const XF = 12, END = 120.1;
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

// 1 ------ hook: ciudad moderna
const S1: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  return (
    <Cam p={p} z0={1} z1={1.07} cy={900}>
      <Sky id="skyDusk" />
      <Lay p={p} d={0.15}><Stars f={f} n={50} maxY={600} /><Moon x={540} y={300} r={70} f={f} /></Lay>
      <Lay p={p} d={0.4}><City y={900} f={f} seed={4} color="#2a509a" lit={0.5} h={300} /></Lay>
      <Lay p={p} d={0.7}><City y={1010} f={f} seed={9} color="#16306b" lit={1} h={260} /></Lay>
      <Lay p={p} d={1}>
        <Ground y={1060} color="#0f2350" top="#1b3a7a" />
        <ellipse cx={360} cy={1120} rx={190} ry={26} fill="#0b1c46" />
        <Monk x={360} y={1100} s={1.05} f={f} pose="sit" aura={0.5} breath={1.2} />
        <Phone x={600} y={1150} s={0.42} rot={-72} glow={0.35} />
        <Sparkles cx={360} cy={820} f={f} n={14} spread={260} />
      </Lay>
      <Fade y={1180} />
    </Cam>
  );
};
// 2 ------ tanha: la sed
const S2: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, cnt = 6 + Math.round(8 * seg(t, 22.4, 26.5));
  return (
    <Cam p={p} z0={1} z1={1.06} cy={850}>
      <Sky id="skyDusk" />
      <Lay p={p} d={0.2}><Stars f={f} n={40} maxY={500} /></Lay>
      <Lay p={p} d={0.4}><Ridge y={880} amp={70} color="#2a509a" seed={14} /></Lay>
      <Lay p={p} d={1}>
        <Ground y={1040} color="#0f2350" top="#1b3a7a" />
        <ellipse cx={360} cy={1120} rx={180} ry={24} fill="#0b1c46" />
        {Array.from({ length: cnt }).map((_, i) => {
          const a = (i / cnt) * Math.PI * 2 + t * 0.5, rr = 1 + 0.12 * Math.sin(t * 1.3 + i);
          const x = 360 + Math.cos(a) * 290 * rr, y = 700 + Math.sin(a) * 150 * rr - 60 * Math.sin(t * 0.7 + i);
          const d = Math.sin(a) > 0 ? 0.95 : 0.6;
          return <Icon key={i} k={i} x={x} y={y} s={1.1} o={d * seg(t, 13, 14.5)} />;
        })}
        <Monk x={360} y={1100} s={1.1} f={f} pose="sit" aura={0.45} breath={1.2} />
      </Lay>
      <Fade y={1180} />
    </Cam>
  );
};
// 3 ------ consumismo
const BOXT = [30.5, 34.7, 35.2, 35.7, 36.2, 36.7, 37.3, 37.9];
const S3: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, joy = seg(t, 30.5, 31.1) * (1 - seg(t, 31.6, 34.0));
  const pos: [number, number][] = [[480, 1140], [600, 1150], [380, 1160], [540, 1060], [440, 1050], [640, 1040], [490, 970], [590, 960]];
  return (
    <Cam p={p} z0={1} z1={1.05} cy={900}>
      <Sky id="skyDusk" />
      <Lay p={p} d={0.3}><Ridge y={900} amp={60} color="#2a509a" seed={23} /></Lay>
      <Lay p={p} d={1}>
        <Ground y={1060} color="#0f2350" top="#1b3a7a" />
        <ellipse cx={190} cy={1180} rx={140} ry={20} fill="#0b1c46" />
        <Monk x={190} y={1165} s={0.85} f={f} pose="sit" aura={0.35} breath={1.2} />
        <circle cx={480} cy={1010} r={260} fill="url(#glowGold)" opacity={joy * 0.9} />
        <Sparkles cx={480} cy={1000} f={f} n={joy > 0.1 ? 30 : 4} spread={240} />
        {BOXT.map((bt, i) => {
          const a = seg(t, bt, bt + 0.5); if (a <= 0) return null;
          const [bx, by] = pos[i];
          return i % 2 === 0 ? <Box key={i} x={bx} y={by - (1 - a) * 90} s={1.05} o={a} /> : <Bag key={i} x={bx} y={by - (1 - a) * 90} s={0.95} o={a} />;
        })}
      </Lay>
      <Fade y={1190} />
    </Cam>
  );
};
// 4 ------ redes sociales
const S4: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, up = seg(t, 44, 49) * (1 - seg(t, 49.3, 50.4)), likes = Math.round(120 + 12700 * ease((t - 44) / 5)), alive = 1 - seg(t, 49.3, 50.6);
  const cnt = Math.round(clamp((t - 44) / 5) * 18);
  const faces = [[150, 490], [360, 440], [570, 490]];
  return (
    <Cam p={p} z0={1} z1={1.05} cy={800}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.2}><Stars f={f} n={60} /></Lay>
      <Lay p={p} d={1}>
        <Ground y={1100} color="#0b1c46" top="#16306b" />
        {Array.from({ length: cnt }).map((_, i) => {
          const r = rnd(i * 17 + 3), ph = ((t - 44 - i * 0.28) / 3.2), y = 900 - ph * 500, x = 360 + (r() - 0.5) * 340 + Math.sin(ph * 5 + i) * 24;
          return ph > 0 && ph < 1 ? <Heart key={i} x={x} y={y} s={1.0 + r() * 0.6} o={clamp(1 - ph) * (1 - seg(t, 49.3, 50.4)) * 0.95} /> : null;
        })}
        <Phone x={360} y={880} s={1.55} glow={0.55 * alive + 0.1} screen={alive}>
          <g opacity={alive}>
            <Heart x={0} y={-54} s={2.2} />
            <text x={0} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill={C.navy}>{likes.toLocaleString("en-US")}</text>
            <text x={0} y={84} textAnchor="middle" fontFamily={FONT} fontSize={17} letterSpacing={3} fill={C.navy}>ME GUSTA</text>
          </g>
        </Phone>
        {faces.map(([fx, fy], i) => {
          const a = seg(t, 50.8 + i * 0.5, 51.6 + i * 0.5) * (1 - seg(t, 56.8, 58));
          return a > 0 ? (
            <g key={i} opacity={a} transform={`translate(${fx} ${fy - 80 + 80 * a})`}>
              <rect x={-84} y={-80} width={168} height={196} rx={16} fill="#2a509a" stroke={C.gold} strokeWidth={4} />
              <circle cx={0} cy={-14} r={42} fill="#f3d9b6" stroke={C.ink} strokeWidth={3} />
              <path d="M-22,-4 Q0,20 22,-4" fill="none" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
              <circle cx={-14} cy={-24} r={4} fill={C.ink} /><circle cx={14} cy={-24} r={4} fill={C.ink} />
              {[-50, 0, 50].map((sx, k) => <path key={k} transform={`translate(${sx} 74)`} d="M0,-16 L5,-5 L17,-4 L8,4 L11,16 L0,9 L-11,16 L-8,4 L-17,-4 L-5,-5 Z" fill={C.lgold} />)}
            </g>
          ) : null;
        })}
        <g opacity={seg(t, 52.8, 54)}>
          <ellipse cx={170} cy={1215} rx={130} ry={18} fill="#06122e" />
          <Monk x={170} y={1200} s={0.72} f={f} pose="sit" breath={1.1} />
          <Thought x={270} y={1010} s={0.9} opacity={seg(t, 53.4, 54.2) * (1 - seg(t, 56, 56.8))} label="…" />
        </g>
      </Lay>
      <Fade y={1200} />
    </Cam>
  );
};
// 5 ------ las dos flechas
const S5: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, mx = 360, my = 1100;
  const a1 = clamp((t - 62.5) / 0.8), a2 = clamp((t - 64.5) / 0.8);
  const shield = seg(t, 68.6, 69.6);
  const arrows = Array.from({ length: 16 }).map((_, i) => {
    const r = rnd(i * 31 + 5), t0 = 69.4 + i * 0.36, k = (t - t0) / 0.9;
    if (k <= 0 || k >= 1) return null;
    const side = i % 2 ? 1 : -1, sy = 560 + r() * 560, sx = 360 + side * 520;
    const tx = 360 + side * 235, ty = 880 + (r() - 0.5) * 120;
    const x = sx + (tx - sx) * k, y = sy + (ty - sy) * k, ang = Math.atan2(ty - sy, tx - sx) * 180 / Math.PI;
    return <Arrow key={i} x={x} y={y} ang={ang} len={120} o={1 - seg(k, 0.8, 1)} />;
  });
  return (
    <Cam p={p} z0={1} z1={1.05} cy={850}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.2}><Stars f={f} n={60} /><Moon x={560} y={300} r={64} f={f} /></Lay>
      <Lay p={p} d={0.4}><Ridge y={900} amp={70} color="#16306b" seed={37} /></Lay>
      <Lay p={p} d={1}>
        <Ground y={1070} color="#0b1c46" top="#16306b" />
        <ellipse cx={mx} cy={my + 22} rx={190} ry={26} fill="#06122e" />
        <circle cx={mx} cy={my - 160} r={235 + 10 * Math.sin(t * 2)} fill="url(#glowGold)" opacity={shield * 0.7} />
        <circle cx={mx} cy={my - 160} r={235 + 10 * Math.sin(t * 2)} fill="none" stroke={C.lgold} strokeWidth={4} opacity={shield * 0.8} />
        <Monk x={mx} y={my} s={1.1} f={f} pose="sit" aura={0.4 + 0.5 * shield} breath={1.2} />
        {a1 > 0 && <Arrow x={-160 + 460 * ease(a1)} y={970} ang={6} len={140} />}
        {a2 > 0 && <Arrow x={880 - 520 * ease(a2)} y={1030} ang={186} len={140} />}
        <circle cx={300} cy={975} r={50 * clamp((t - 63.3) / 0.5)} fill="none" stroke={C.lgold} strokeWidth={4} opacity={clamp(1 - (t - 63.3) / 0.9) * (t > 63.3 ? 1 : 0)} />
        {arrows}
      </Lay>
      <Fade y={1180} />
    </Cam>
  );
};
// 6 ------ camino medio
const S6: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, q = ease(clamp((t - 78) / 10)), my = 1210 - 130 * q, ms = 1.0 - 0.28 * q;
  return (
    <Cam p={p} z0={1} z1={1.04} cy={850}>
      <Sky id="skyDawn" />
      <Lay p={p} d={0.2}><Moon x={360} y={480} r={100} f={f} sun /></Lay>
      <Lay p={p} d={0.4}><Ridge y={860} amp={70} color="#7fa3d8" seed={61} /></Lay>
      <Lay p={p} d={0.7}><Ridge y={930} amp={30} color="#3f6fb8" seed={8.8} /><Mist y={940} f={f} opacity={0.3} /></Lay>
      <Lay p={p} d={1}>
        <Ground y={1010} color="#16306b" top="#2a509a" />
        <path d="M300,1010 H420 L600,1290 H120 Z" fill={C.lgold} opacity={0.4} />
        <path d="M360,1010 L360,1290" stroke="#fff6d0" strokeWidth={4} strokeDasharray="2 22" strokeLinecap="round" />
        <g opacity={seg(t, 76.2, 77.4)}>
          <Bag x={90} y={1110} s={1.1} /><Box x={200} y={1080} s={1.2} /><Bag x={70} y={1210} s={0.9} /><Box x={170} y={1190} s={1.0} />
          <Crown x={130} y={960} s={1.1} /><Phone x={225} y={940} s={0.5} glow={0.3} />
        </g>
        <g opacity={seg(t, 77.4, 78.6)}><Stone x={600} y={1100} s={1.1} /><Stone x={660} y={1160} s={0.8} /></g>
        <Monk x={360} y={my} s={ms} f={f} pose="walk" robe={C.indigo} aura={0.4} />
      </Lay>
      <Lay p={p} d={2.2}><Bamboo x={-4} h={900} f={f} seed={5} /><Bamboo x={728} h={820} f={f} seed={9} /></Lay>
      <Fade y={1180} />
    </Cam>
  );
};
// 7 ------ práctica
const S7: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, br = 0.5 + 0.5 * Math.sin(t * 1.3), ring = 150 + 70 * br;
  return (
    <Cam p={p} z0={1} z1={1.06} cy={850}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.15}><Stars f={f} n={70} /><Moon x={540} y={320} r={78} f={f} /></Lay>
      <Lay p={p} d={0.4}><Ridge y={880} amp={80} color="#16306b" seed={71} /></Lay>
      <Lay p={p} d={0.65}>{[80, 640].map((tx, i) => <Pine key={i} x={tx} y={950} h={380 + i * 50} color="#12285a" tint="#16306b" />)}<Mist y={960} f={f} opacity={0.35} /></Lay>
      <Lay p={p} d={1}>
        <Ground y={1040} color="#0b1c46" top="#16306b" />
        <ellipse cx={360} cy={1122} rx={180} ry={24} fill="#06122e" />
        <circle cx={360} cy={940} r={ring} fill="none" stroke={C.lgold} strokeWidth={3} opacity={0.25 + 0.3 * br} />
        <circle cx={360} cy={940} r={ring - 36} fill="none" stroke={C.lgold} strokeWidth={2} opacity={0.2 + 0.2 * br} />
        <Monk x={360} y={1100} s={1.1} f={f} pose="sit" aura={0.55 + 0.3 * br} breath={1.3} />
        <Phone x={130} y={1190} s={0.4} rot={-76} glow={0} screen={0.2} />
        <Thought x={560} y={900} s={1.1} opacity={seg(t, 94.8, 95.6) * (1 - seg(t, 97.2, 98))} label="?" />
        <Sparkles cx={360} cy={820} f={f} n={12 + Math.round(10 * seg(t, 101, 103))} spread={260} />
      </Lay>
      <Fade y={1180} />
    </Cam>
  );
};
// 8 ------ cierre
const S8: React.FC<SP> = ({ f, n, t }) => {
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
const SCENES = [S1, S2, S3, S4, S5, S6, S7, S8];

type Card = { t0: number; t1: number; kind: "word" | "small"; text: string };
const CARDS: Card[] = [
  { t0: 6.0, t1: 8.7, kind: "small", text: "SEGÚN SUS ENSEÑANZAS" },
  { t0: 9.0, t1: 10.3, kind: "word", text: "REDES SOCIALES" },
  { t0: 10.5, t1: 12.2, kind: "word", text: "CONSUMISMO" },
  { t0: 12.7, t1: 14.9, kind: "small", text: "HACE ~2.500 AÑOS" },
  { t0: 15.2, t1: 19.5, kind: "small", text: "EL SUFRIMIENTO NACE DEL DESEO INSACIABLE" },
  { t0: 19.9, t1: 22.3, kind: "word", text: "TANHA = LA SED" },
  { t0: 22.7, t1: 27.6, kind: "small", text: "UNA SOCIEDAD ALIMENTA ESA SED" },
  { t0: 28.5, t1: 30.9, kind: "small", text: "COMPRAR PARA SER FELIZ" },
  { t0: 31.1, t1: 33.6, kind: "small", text: "LA ALEGRÍA DURA UN DÍA" },
  { t0: 33.9, t1: 36.0, kind: "small", text: "Y YA BUSCAS LO SIGUIENTE" },
  { t0: 36.3, t1: 41.6, kind: "small", text: "EL DESEO NUNCA SE SACIA" },
  { t0: 43.3, t1: 45.0, kind: "word", text: "LAS REDES" },
  { t0: 45.2, t1: 46.1, kind: "word", text: "LIKES" },
  { t0: 46.2, t1: 47.2, kind: "word", text: "SEGUIDORES" },
  { t0: 47.3, t1: 48.3, kind: "word", text: "FAMA" },
  { t0: 48.5, t1: 50.5, kind: "word", text: "IMPERMANENTE" },
  { t0: 50.8, t1: 53.1, kind: "small", text: "LA VIDA PERFECTA DE OTROS" },
  { t0: 53.3, t1: 56.0, kind: "word", text: "COMPARACIÓN" },
  { t0: 56.5, t1: 59.9, kind: "small", text: "APEGO A LO QUE CAMBIA" },
  { t0: 61.0, t1: 62.3, kind: "small", text: "LAS DOS FLECHAS" },
  { t0: 62.5, t1: 64.2, kind: "word", text: "EL DOLOR" },
  { t0: 64.4, t1: 66.1, kind: "word", text: "LA SEGUNDA" },
  { t0: 66.2, t1: 68.7, kind: "small", text: "LA QUE NOS CLAVAMOS NOSOTROS" },
  { t0: 69.0, t1: 71.6, kind: "small", text: "REDES = FLECHAS A DIARIO" },
  { t0: 71.7, t1: 72.8, kind: "word", text: "COMENTARIOS" },
  { t0: 72.9, t1: 73.7, kind: "word", text: "NOTICIAS" },
  { t0: 73.8, t1: 75.7, kind: "word", text: "COMPARACIONES" },
  { t0: 76.2, t1: 78.6, kind: "small", text: "NO PEDÍA RENUNCIAR A TODO" },
  { t0: 78.8, t1: 80.7, kind: "word", text: "EL CAMINO MEDIO" },
  { t0: 80.9, t1: 83.0, kind: "small", text: "NI LUJO, NI PRIVACIÓN" },
  { t0: 83.1, t1: 86.1, kind: "small", text: "USA LAS COSAS, SIN QUE TE USEN" },
  { t0: 86.4, t1: 88.4, kind: "word", text: "CONTENTAMIENTO" },
  { t0: 88.6, t1: 91.4, kind: "small", text: "SABER CUÁNDO ES SUFICIENTE" },
  { t0: 91.9, t1: 94.6, kind: "small", text: "ANTES DE COMPRAR, RESPIRA" },
  { t0: 94.8, t1: 97.6, kind: "word", text: "¿LO NECESITO O ES SED?" },
  { t0: 97.9, t1: 101.0, kind: "small", text: "ANTES DE ABRIR EL MÓVIL" },
  { t0: 101.1, t1: 102.8, kind: "small", text: "¿QUÉ BUSCAS?" },
  { t0: 102.9, t1: 105.6, kind: "word", text: "SILENCIO" },
  { t0: 106.1, t1: 108.5, kind: "small", text: "QUIZÁ NO BORRARÍA TUS REDES" },
  { t0: 108.7, t1: 110.8, kind: "small", text: "TE PEDIRÍA ALGO MÁS DIFÍCIL" },
  { t0: 111.0, t1: 112.6, kind: "word", text: "MIRAR DENTRO" },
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
      <text x={5} y={-48} textAnchor="middle" fontFamily={FONT} fontSize={44} letterSpacing={10} fill={C.gold}>SI BUDA</text>
      <text x={4} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={66} letterSpacing={8} fill={C.lgold}>VIVIERA</text>
      <text x={5} y={102} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={56} letterSpacing={14} fill={C.lgold}>HOY</text>
      <path d="M-120,130 h240" stroke={C.gold} strokeWidth={2.5} /><circle cx={0} cy={130} r={7} fill={C.gold} />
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
  const a = seg(t, 112.4, 113.2) * (1 - seg(t, 118.9, 119.8)); if (a <= 0) return null;
  const done = t > 117.0, pop = 1 + 0.08 * Math.sin(clamp((t - 117.0) / 0.5) * Math.PI) * (done ? 1 : 0);
  const topics: [string, number][] = [["BUDISMO", 113.9], ["MEDITACIÓN", 114.9], ["ZEN", 115.9]];
  return (
    <g opacity={a}>
      <g transform={`translate(${W / 2} 230) scale(${(0.9 + 0.1 * ease((t - 112.4) / 0.6)) * pop})`}>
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

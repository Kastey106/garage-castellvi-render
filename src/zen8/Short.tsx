// Las cinco oraciones del islam. 2D azul y dorado, sin figuras sagradas: arquitectura, geometría, sol y luz.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, Cloud, Defs, FONT, H, Moon, Mist, Ridge, Sky, Sparkles, Stars, W, clamp, ease, seg } from "../zen/art";
import { Ground } from "./figs";
import { Vignette } from "./figs7";
import { Arch, Crescent, Dots, Fountain, Kaaba, Mosque, Pattern, Star8, SunArc, TimeSky, archPath, lerp, mix, skyAt } from "./figs8";

export const FPS = 30;
const END = 77.62;
export const SHORT_FRAMES = Math.round(END * FPS);
export const STARTS = [0, 10.9, 22.4, 33.8, 47.2, 57.0, 67.0, END];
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
const KEY: [number, number][] = [[33.8, 178], [41.8, 90], [49.5, 55], [53.6, 8], [55.4, -8]];
const sunAng = (t: number) => {
  if (t < 33.8 || t > 55.4) return null;
  let i = 0; while (i < KEY.length - 2 && t >= KEY[i + 1][0]) i++;
  const [t0, a0] = KEY[i], [t1, a1] = KEY[i + 1]; return lerp(a0, a1, clamp((t - t0) / (t1 - t0)));
};
const GY = 1010;

// 1 ------ hook: la mezquita al anochecer y cinco luces
const S1: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  return (
    <Cam p={p} z0={1} z1={1.1} cy={800}>
      <Sky id="skyDusk" />
      <Lay p={p} d={0.1}><g opacity={seg(t, 2, 6)}><Stars f={f} n={60} maxY={650} /></g></Lay>
      <Lay p={p} d={0.2}><Crescent x={360} y={470} r={52} fill={C.lgold} /><circle cx={360} cy={470} r={170} fill="url(#glowGold)" opacity={0.35} /></Lay>
      <Lay p={p} d={0.4}><Ridge y={930} amp={40} color="#2a509a" seed={7} /><Mist y={940} f={f} opacity={0.22} /></Lay>
      <Lay p={p} d={0.7}>
        {[0, 1, 2, 3, 4].map((i) => { const a = seg(t, 8.3 + i * 0.5, 8.8 + i * 0.5); return <g key={i} opacity={a}><circle cx={160 + i * 100} cy={650} r={44} fill="url(#glowGold)" /><circle cx={160 + i * 100} cy={650} r={13} fill="url(#orb)" /></g>; })}
        <Ground y={GY} color="#0b1c46" top="#16306b" />
        <Mosque x={360} y={GY} s={1.15} color="#0b1c46" trim="#1b3a7a" win={seg(t, 1.0, 4.0)} f={f} />
        <Sparkles cx={360} cy={900} f={f} n={18} spread={300} />
      </Lay>
      <Fade y={1150} />
    </Cam>
  );
};
// 2 ------ salah, segundo pilar, viaje nocturno, de 50 a 5
const S2: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  const trail = seg(t, 16.0, 19.0), grid = seg(t, 18.9, 19.6) * (1 - 0 * seg(t, 22.0, 22.4));
  const keep = (i: number) => i >= 22 && i <= 26;
  const shrink = seg(t, 20.9, 21.8);
  return (
    <Cam p={p} z0={1.02} z1={1.1} cy={760}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.1}><Stars f={f} n={90} maxY={900} /></Lay>
      <Lay p={p} d={0.3}><Pattern f={f} opacity={0.16} y0={420} y1={900} /><Star8 x={360} y={700} r={300} rot={f * 0.1} stroke={C.gold} sw={2} opacity={0.35} /><Star8 x={360} y={700} r={200} rot={-f * 0.12 + 22} stroke={C.lgold} sw={1.6} opacity={0.3} /></Lay>
      <Lay p={p} d={0.5}>
        <g opacity={seg(t, 12.8, 13.4) * (1 - seg(t, 15.8, 16.4))}>
          {[0, 1, 2, 3, 4].map((i) => <Arch key={i} x={130 + 115 * i} y={760} w={84} h={170} fill="#0f2350" glow={i === 1 ? seg(t, 13.1, 13.9) : 0} opacity={i === 1 ? 1 : 0.55} />)}
        </g>
        <path d="M360,1000 C120,820 640,720 480,520 C400,400 300,420 330,330" fill="none" stroke={C.lgold} strokeWidth={5} strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={1000 * (1 - trail)} opacity={0.85 * (1 - seg(t, 18.6, 19.2))} />
        <g opacity={grid}>
          {Array.from({ length: 50 }, (_, i) => {
            const cx = 135 + (i % 10) * 50, cy = 540 + Math.floor(i / 10) * 50, k = keep(i);
            const o = k ? 1 : 1 - shrink;
            return <g key={i} opacity={o}><circle cx={cx} cy={cy} r={k ? 14 + 3 * shrink : 11} fill={k ? C.lgold : "none"} stroke={C.gold} strokeWidth={3} />{k && shrink > 0.3 && <circle cx={cx} cy={cy} r={34} fill="url(#glowGold)" opacity={shrink} />}</g>;
          })}
        </g>
      </Lay>
      <Lay p={p} d={0.7}><Ground y={GY} color="#0b1c46" top="#16306b" /><Mosque x={360} y={GY} s={0.95} color="#0b1c46" trim="#1b3a7a" win={0.9} f={f} /><Crescent x={590} y={420} r={42} /></Lay>
      <Fade y={1150} />
    </Cam>
  );
};
// 3 ------ wudu y la qibla
const S3: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, a = 1 - seg(t, 29.9, 30.6), b = seg(t, 30.0, 30.8);
  return (
    <Cam p={p} z0={1.02} z1={1.1} cy={900}>
      <Sky id="skyMist" />
      <Lay p={p} d={0.2}><Cloud x={150} y={380} s={1.2} opacity={0.35} /><Cloud x={590} y={500} s={1} opacity={0.3} /></Lay>
      <g opacity={a}><Lay p={p} d={0.5}>
        {[130, 360, 590].map((x, i) => <Arch key={i} x={x} y={980} w={196} h={420} fill="#16306b" glow={0.25} />)}
        <Ground y={980} color="#0f2350" top="#2a509a" />
        <ellipse cx={360} cy={1100} rx={330} ry={64} fill="#16306b" opacity={0.6} />
      </Lay><Lay p={p} d={0.9}><Fountain x={360} y={1110} s={1.35} f={f} /></Lay></g>
      <g opacity={b}><Lay p={p} d={0.6}>
        <Ground y={1010} color="#0b1c46" top="#16306b" />
        {Array.from({ length: 9 }, (_, i) => { const tx = 60 + i * 75; return <line key={i} x1={360} y1={840} x2={tx} y2={1250} stroke={C.lgold} strokeWidth={2.5} strokeDasharray="4 16" strokeDashoffset={-f * 0.9} opacity={0.5} />; })}
        <Star8 x={360} y={850} r={250} rot={f * 0.12} stroke={C.gold} sw={2} opacity={0.45} />
        <Star8 x={360} y={850} r={170} rot={-f * 0.16} stroke={C.lgold} sw={1.6} opacity={0.4} />
        <Kaaba x={330} y={930} s={1.55} glow={1} />
      </Lay></g>
      <Fade y={1150} />
    </Cam>
  );
};
// 4-5-6 ------ el recorrido del sol, mismo mosque, cielo según la hora
const SunScene: React.FC<SP & { id: string }> = ({ f, n, t, id }) => {
  const p = f / n, sky = skyAt(t), night = seg(t, 54.5, 58.5), dawn = 1 - seg(t, 34.4, 38.0);
  const lit = [seg(t, 35.4, 36.0), seg(t, 39.6, 40.2), seg(t, 48.4, 49.0), seg(t, 52.0, 52.6)];
  const col = mix("#1b3a7a", "#0b1c46", seg(t, 52, 58)), gcol = mix("#16306b", "#0b1c46", seg(t, 52, 58));
  return (
    <Cam p={p} z0={1} z1={1.07} cy={900}>
      <TimeSky id={id} c={sky} />
      <Lay p={p} d={0.1}><g opacity={Math.max(night, dawn)}><Stars f={f} n={80} maxY={760} /></g></Lay>
      <Lay p={p} d={0.2}><g opacity={0.5 * (1 - night)}><Cloud x={140} y={420} s={1.2} opacity={0.5} /><Cloud x={580} y={560} s={0.9} opacity={0.45} /></g>
        <g opacity={night}><Crescent x={575} y={470} r={46} /><circle cx={575} cy={470} r={140} fill="url(#glowGold)" opacity={0.3} /></g></Lay>
      <Lay p={p} d={0.35}><SunArc layer="sun" cx={360} cy={GY} r={300} ang={sunAng(t)} lit={lit} /></Lay>
      <Lay p={p} d={0.5}><Ridge y={950} amp={34} color={mix("#6f9bd6", "#12285a", seg(t, 50, 58))} seed={21} /></Lay>
      <Lay p={p} d={0.8}>
        <Ground y={GY} color={gcol} top={mix("#2a509a", "#16306b", seg(t, 52, 58))} />
        <Mosque x={360} y={GY} s={1.05} color={col} trim={mix("#2a509a", "#1b3a7a", seg(t, 52, 58))} win={Math.max(dawn * 0.8, seg(t, 53.5, 57.0))} f={f} />
        <SunArc layer="labels" cx={360} cy={GY} r={300} ang={null} lit={lit} />
        {night > 0.3 && <Sparkles cx={360} cy={900} f={f} n={14} spread={300} />}
      </Lay>
      <Fade y={1150} />
    </Cam>
  );
};
const S4: React.FC<SP> = (p) => <SunScene {...p} id="ts4" />;
// 7 ------ cierre: cinco arcos encendidos
const NAMES = ["FAYR", "ZUHR", "ASR", "MAGRIB", "ISHA"];
const S6: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  return (
    <Cam p={p} z0={1} z1={1.08} cy={900}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.1}><Stars f={f} n={100} maxY={820} /></Lay>
      <Lay p={p} d={0.2}><Crescent x={610} y={700} r={44} /><circle cx={610} cy={700} r={140} fill="url(#glowGold)" opacity={0.3} /></Lay>
      <Lay p={p} d={0.4}><Pattern f={f} opacity={0.12} y0={600} y1={940} /></Lay>
      <Lay p={p} d={0.6}>
        <Ground y={960} color="#0b1c46" top="#16306b" />
        <Mosque x={360} y={960} s={0.85} color="#0b1c46" trim="#1b3a7a" win={0.9} f={f} />
        <rect x={-100} y={1000} width={W + 200} height={400} fill="#0a1630" />
        {NAMES.map((nm, i) => { const g = seg(t, 67.6 + i * 0.6, 68.2 + i * 0.6); const x = 120 + 120 * i; return (
          <g key={nm}><Arch x={x} y={1130} w={96} h={190} fill="#0f2350" glow={g} />
            <text x={x} y={1176} textAnchor="middle" fontFamily={FONT} fontSize={21} letterSpacing={2} fill={C.lgold} opacity={0.4 + 0.6 * g} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={4}>{nm}</text></g>); })}
        <Sparkles cx={360} cy={1000} f={f} n={16} spread={320} />
      </Lay>
    </Cam>
  );
};
const SCENES = [S1, S2, S3, S4, S6];

type Card = { t0: number; t1: number; kind: "word" | "small"; text: string };
const CARDS: Card[] = [
  { t0: 3.9, t1: 8.0, kind: "small", text: "MILLONES SE DETIENEN A LA VEZ" },
  { t0: 8.3, t1: 10.8, kind: "word", text: "5 VECES AL DÍA" },
  { t0: 11.6, t1: 12.9, kind: "word", text: "SALAH" },
  { t0: 13.0, t1: 15.8, kind: "small", text: "2º PILAR DEL ISLAM" },
  { t0: 16.0, t1: 18.9, kind: "small", text: "SEGÚN LA TRADICIÓN" },
  { t0: 22.9, t1: 24.4, kind: "small", text: "ANTES DE REZAR" },
  { t0: 24.5, t1: 26.4, kind: "word", text: "ABLUCIÓN" },
  { t0: 26.6, t1: 28.6, kind: "small", text: "MANOS · CARA" },
  { t0: 28.7, t1: 30.2, kind: "small", text: "BRAZOS · PIES" },
  { t0: 30.4, t1: 32.9, kind: "small", text: "SIEMPRE HACIA LA KAABA" },
  { t0: 33.0, t1: 34.3, kind: "word", text: "LA MECA" },
  { t0: 35.4, t1: 36.4, kind: "word", text: "FAYR" },
  { t0: 36.5, t1: 37.9, kind: "small", text: "ANTES DEL AMANECER" },
  { t0: 38.0, t1: 39.4, kind: "word", text: "2 UNIDADES" },
  { t0: 39.6, t1: 41.0, kind: "word", text: "ZUHR" },
  { t0: 41.1, t1: 42.7, kind: "small", text: "TRAS EL MEDIODÍA" },
  { t0: 42.8, t1: 45.4, kind: "small", text: "SOL EN LO MÁS ALTO" },
  { t0: 45.7, t1: 47.3, kind: "word", text: "4 UNIDADES" },
  { t0: 48.3, t1: 49.5, kind: "word", text: "ASR" },
  { t0: 49.6, t1: 50.6, kind: "small", text: "A MEDIA TARDE" },
  { t0: 50.7, t1: 51.9, kind: "word", text: "4 UNIDADES" },
  { t0: 52.0, t1: 53.0, kind: "word", text: "MAGRIB" },
  { t0: 53.1, t1: 55.3, kind: "small", text: "JUSTO TRAS EL OCASO" },
  { t0: 55.4, t1: 57.0, kind: "word", text: "3 UNIDADES" },
  { t0: 58.4, t1: 59.4, kind: "word", text: "ISHA" },
  { t0: 59.5, t1: 60.6, kind: "small", text: "YA ES DE NOCHE" },
  { t0: 60.7, t1: 62.0, kind: "word", text: "4 UNIDADES" },
  { t0: 62.1, t1: 64.0, kind: "small", text: "LAS HORAS CAMBIAN" },
  { t0: 64.2, t1: 66.8, kind: "small", text: "DEPENDEN DEL SOL" },
  { t0: 67.3, t1: 69.6, kind: "small", text: "5 PAUSAS AL DÍA" },
  { t0: 69.8, t1: 71.3, kind: "word", text: "RESPIRA" },
  { t0: 71.5, t1: 73.1, kind: "word", text: "HOY, UNA PAUSA" },
];
const RAK: [number, number, number][] = [[38.0, 39.5, 2], [45.7, 47.4, 4], [50.7, 52.0, 4], [55.4, 57.0, 3], [60.7, 62.1, 4]];
const RakaatView: React.FC<{ t: number }> = ({ t }) => {
  const r = RAK.find(([a, b]) => t >= a - 0.2 && t <= b + 0.3); if (!r) return null;
  const a = clamp((t - r[0] + 0.2) / 0.3) * clamp((r[1] + 0.3 - t) / 0.3);
  return <g opacity={a}><Dots x={W / 2} y={1170} n={r[2]} shown={(t - r[0]) / 0.25 + 0.5} /></g>;
};
const CardView: React.FC<{ c: Card; t: number }> = ({ c, t }) => {
  const a = clamp((t - c.t0) / 0.4) * clamp((c.t1 - t) / 0.4);
  if (a <= 0) return null;
  const rise = (1 - ease((t - c.t0) / 0.6)) * 14;
  const { size, ls, w } = fit(c.text, c.kind === "word" ? 56 : 36, c.kind === "word" ? 6 : 3, 560);
  const bw = w + 70;
  return (
    <g opacity={a} transform={`translate(${W / 2} ${300 + rise})`}>
      <rect x={-bw / 2} y={-size * 0.95} width={bw} height={size * 1.5} rx={size * 0.75} fill={C.navy} opacity={0.7} stroke={C.gold} strokeOpacity={0.85} strokeWidth={2} />
      <text x={ls / 2} y={size * 0.25} textAnchor="middle" fontFamily={FONT} fontSize={size} letterSpacing={ls} fill={C.lgold} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={4}>{c.text}</text>
    </g>
  );
};
const Title: React.FC<{ t: number }> = ({ t }) => {
  const a = seg(t, 0.5, 1.1) * (1 - seg(t, 3.0, 3.6)); if (a <= 0) return null;
  return (
    <g opacity={a} transform={`translate(${W / 2} 250)`}>
      <rect x={-310} y={-130} width={620} height={300} rx={26} fill={C.navy} opacity={0.86} stroke={C.gold} strokeWidth={5} />
      <rect x={-294} y={-114} width={588} height={268} rx={16} fill="none" stroke={C.gold} strokeWidth={1.8} opacity={0.75} />
      <text x={5} y={-44} textAnchor="middle" fontFamily={FONT} fontSize={40} letterSpacing={6} fill={C.gold}>LAS CINCO</text>
      <text x={4} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={56} letterSpacing={4} fill={C.lgold}>ORACIONES</text>
      <text x={5} y={96} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={46} letterSpacing={4} fill={C.lgold}>DEL ISLAM</text>
      <path d="M-120,130 h240" stroke={C.gold} strokeWidth={2.5} /><circle cx={0} cy={130} r={7} fill={C.gold} />
    </g>
  );
};
const Frame: React.FC = () => (
  <g fill="none" stroke={C.gold}>
    <rect x={14} y={14} width={W - 28} height={H - 28} strokeWidth={5} opacity={0.9} rx={6} />
    <rect x={28} y={28} width={W - 56} height={H - 56} strokeWidth={1.8} opacity={0.75} rx={3} />
    {[[28, 28, 1, 1], [W - 28, 28, -1, 1], [28, H - 28, 1, -1], [W - 28, H - 28, -1, -1]].map(([x, y, sx, sy], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${sx} ${sy})`}><path d="M0,0 h74 M0,0 v74 M14,14 h38 M14,14 v38" strokeWidth={3} /><Star8 x={30} y={30} r={11} fill={C.gold} stroke="none" /></g>
    ))}
  </g>
);
const Follow: React.FC<{ t: number }> = ({ t }) => {
  const a = seg(t, 73.0, 73.7) * (1 - seg(t, 76.8, 77.5)); if (a <= 0) return null;
  const done = t > 75.4, pop = 1 + 0.08 * Math.sin(clamp((t - 75.4) / 0.5) * Math.PI) * (done ? 1 : 0);
  const topics: [string, number][] = [["ISLAM", 73.8], ["ORACIÓN", 74.3], ["CULTURA", 74.8]];
  return (
    <g opacity={a}>
      <g transform={`translate(${W / 2} 230) scale(${(0.9 + 0.1 * ease((t - 73.0) / 0.6)) * pop})`}>
        <Crescent x={0} y={-52} r={30} fill={C.lgold} rot={-25} /><Star8 x={26} y={-62} r={11} fill={C.lgold} stroke="none" />
        <rect x={-190} y={-12} width={380} height={96} rx={48} fill={done ? C.pale : C.gold} stroke={C.navy} strokeWidth={4} />
        <text x={1} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={38} letterSpacing={2} fill={C.navy}>{done ? "✓ SIGUIENDO" : "+ SÍGUEME"}</text>
      </g>
      {topics.map(([s, tt], i) => <text key={s} x={W / 2 + 4} y={390 + i * 46} textAnchor="middle" fontFamily={FONT} fontSize={34} letterSpacing={8} fill={C.lgold} opacity={seg(t, tt, tt + 0.4)} style={{ paintOrder: "stroke" }} stroke={C.navy} strokeWidth={5}>{s}</text>)}
    </g>
  );
};

export const Short: React.FC = () => {
  const frame = useCurrentFrame(), tr = frame / FPS, t = tr;
  const sf = (i: number) => Math.round(STARTS[i] * FPS);
  // escena visual 3 (el sol) cubre las secciones de voz 3, 4 y 5
  const VS = [0, 1, 2, 3, 6];
  const vStart = (k: number) => sf(VS[k]);
  const vEnd = (k: number) => (k + 1 < VS.length ? sf(VS[k + 1]) : Math.round(END * FPS));
  let cur = 0; for (let k = 0; k < VS.length; k++) if (frame >= vStart(k)) cur = k;
  const layers: number[] = [cur];
  if (cur + 1 < VS.length && frame >= vStart(cur + 1) - XF) layers.push(cur + 1);
  const mk = (k: number) => SCENES[k];
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0 }}>
        <Defs />
        {layers.map((k, i) => {
          const f = Math.max(0, frame - vStart(k)), Sc = mk(k);
          const o = i === 0 ? 1 : clamp((frame - (vStart(k) - XF)) / XF);
          return <g key={k} opacity={o}><Sc f={f} n={vEnd(k) - vStart(k)} t={t} /></g>;
        })}
        <Title t={t} />
        <RakaatView t={t} />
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

// ¿Quién fue Siddharta Gautama (Buda)? Del príncipe rodeado de lujo al iluminado. 2D cartoon azul y dorado.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Bamboo, C, Cloud, Defs, FONT, H, Lantern, Leaves, Lotus, Mist, Monk, Moon, Orb, Pine, Ridge, Sky, Sparkles, Stars, Temple, Tree, W, Water, clamp, ease, seg } from "../zen/art";
import { Ascetic, Bier, Bowl, Crown, Deer, Elder, Gaunt, Ground, Palace, Sick, Wheel } from "./figs";

export const FPS = 30;
export const SHORT_FRAMES = 3576; // 119.2 s
export const STARTS = [0, 13.3, 30.7, 45.0, 54.9, 74.3, 90.5, 104.7, 119.2];
const XF = 12, END = 119.2;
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

// 1 ------ Lumbini
const S1: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  return (
    <Cam p={p} z0={1} z1={1.08} cy={820}>
      <Sky id="skyDawn" />
      <Lay p={p} d={0.2}><Moon x={360} y={470} r={96} f={f} sun /></Lay>
      <Lay p={p} d={0.35}><Ridge y={790} amp={90} color="#7fa3d8" seed={81} /></Lay>
      <Lay p={p} d={0.6}><Ridge y={870} amp={55} color="#3f6fb8" seed={5.7} />
        <g opacity={seg(t, 10.2, 12.4)}><Palace x={560} y={880} s={0.5} f={f} /></g><Mist y={890} f={f} opacity={0.4} /></Lay>
      <Lay p={p} d={1}>
        <Water y={960} f={f} />
        <Tree x={110} y={960} s={1.5} canopy="#2a6b8a" canopy2="#3f8aa8" f={f} /><Tree x={640} y={975} s={1.2} canopy="#2a6b8a" canopy2="#3f8aa8" f={f} />
        <Lotus x={250} y={1090} s={1.6} f={f} /><Lotus x={470} y={1120} s={1.8} f={f} /><Lotus x={360} y={1190} s={1.3} f={f} />
        <Sparkles cx={360} cy={820} f={f} n={14} spread={260} />
      </Lay>
      <Lay p={p} d={2.2}><Bamboo x={4} h={980} f={f} seed={2} /><Bamboo x={724} h={860} f={f} seed={7} /></Lay>
      <Fade y={1100} />
    </Cam>
  );
};
// 2 ------ palacio
const S2: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  return (
    <Cam p={p} z0={1} z1={1.07} cy={900}>
      <Sky id="skyDay" />
      <Lay p={p} d={0.2}><Moon x={150} y={330} r={66} f={f} sun /><Cloud x={540} y={250} s={1.3} opacity={0.5} /></Lay>
      <Lay p={p} d={0.4}><Ridge y={860} amp={60} color="#7fa3d8" seed={12} /></Lay>
      <Lay p={p} d={0.65}><Palace x={360} y={960} s={1.45} f={f} /></Lay>
      <Lay p={p} d={1}>
        <Ground y={960} color="#1b3a7a" top="#3f6fb8" />
        <path d="M290,1280 L340,960 H380 L430,1280 Z" fill="#8fb6e6" opacity={0.35} />
        <Lantern x={130} y={1060} s={1.3} f={f} /><Lantern x={600} y={1060} s={1.3} f={f} />
        <Monk x={300} y={1180} s={0.95} f={f} pose="stand" robe={PRINCE} />
        <circle cx={300} cy={1180 - 170} r={20} fill="none" stroke={C.gold} strokeWidth={5} opacity={0.9} />
        <Crown x={300} y={1180 - 0.95 * 282} s={0.9} />
        <g opacity={seg(t, 24.2, 25.2)}><Monk x={470} y={1180} s={0.95} f={f} pose="stand" robe={C.teal} /></g>
        <g opacity={seg(t, 27.6, 28.6)}><Monk x={390} y={1210} s={0.42} f={f} pose="stand" robe="#d7e6f8" /></g>
        <Sparkles cx={360} cy={900} f={f} n={26} spread={340} />
      </Lay>
      <Fade y={1150} />
    </Cam>
  );
};
// 3 ------ cuatro encuentros
const SIGHTS = [37.2, 38.6, 40.0, 41.3];
const MED: [number, number][] = [[190, 540], [530, 540], [190, 850], [530, 850]];
const Medal: React.FC<{ i: number; t: number; f: number }> = ({ i, t, f }) => {
  const a = seg(t, SIGHTS[i] - 0.2, SIGHTS[i] + 0.5); if (a <= 0) return null;
  const [cx, cy] = MED[i], r = 135 * (0.85 + 0.15 * ease(clamp((t - SIGHTS[i]) / 0.6)));
  return (
    <g opacity={a} transform={`translate(${cx} ${cy})`}>
      <clipPath id={`mc${i}`}><circle r={r} /></clipPath>
      <g clipPath={`url(#mc${i})`}>
        <rect x={-150} y={-150} width={300} height={300} fill={i === 3 ? "#8fb6e6" : "#3f6fb8"} />
        <rect x={-150} y={0} width={300} height={150} fill="#16306b" />
        {i === 0 && <Elder x={0} y={96} s={0.95} />}
        {i === 1 && <Sick x={0} y={112} s={0.82} f={f} />}
        {i === 2 && <Bier x={0} y={120} s={0.78} f={f} />}
        {i === 3 && <Ascetic x={0} y={112} s={0.78} f={f} />}
      </g>
      <circle r={r} fill="none" stroke={C.gold} strokeWidth={6} /><circle r={r + 10} fill="none" stroke={C.gold} strokeWidth={1.6} opacity={0.7} />
    </g>
  );
};
const S3: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n;
  return (
    <Cam p={p} z0={1} z1={1.04} cy={800}>
      <Sky id="skyDusk" />
      <Lay p={p} d={0.3}><Ridge y={930} amp={70} color="#5d86c4" seed={19} /></Lay>
      <Lay p={p} d={0.6}><Ridge y={1010} amp={40} color="#2a509a" seed={3.3} /></Lay>
      <Lay p={p} d={1}>
        <Ground y={1080} color="#16306b" top="#2a509a" />
        <g opacity={seg(t, 31, 32.5)}>
          <Monk x={360} y={1230} s={1.0} f={f} pose="stand" robe={PRINCE} />
          <Crown x={360} y={1230 - 296} s={0.95} />
        </g>
        {[0, 1, 2, 3].map((i) => <Medal key={i} i={i} t={t} f={f} />)}
      </Lay>
      <Fade y={1190} />
    </Cam>
  );
};
// 4 ------ gran renuncia
const S4: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, px = 150 + (t - 45) * 36, py = 1130, royal = t < 49.9;
  const drop = clamp((t - 47.8) / 0.7);
  return (
    <Cam p={p} z0={1.02} z1={1.06} cy={900}>
      <Sky id="skyNight" />
      <Lay p={p} d={0.15}><Stars f={f} /><Moon x={470} y={330} r={78} f={f} /></Lay>
      <Lay p={p} d={0.35}><Ridge y={850} amp={85} color="#1b3a7a" seed={44} /></Lay>
      <Lay p={p} d={0.6}><Palace x={140} y={930} s={0.6} f={f} lit={clamp(1 - (t - 47) / 8, 0.3, 1)} /><Ridge y={940} amp={30} color="#12285a" seed={6.6} /></Lay>
      <Lay p={p} d={1}>
        <Ground y={1020} color="#0f2350" top="#1b3a7a" />
        {[520, 600, 680].map((tx, i) => <Pine key={i} x={tx} y={1040} h={420 - i * 60} color="#0b1c46" tint="#12285a" />)}
        {t >= 47.8 && <g opacity={0.95}><Crown x={px0(47.8)} y={py - 282 + drop * 270} s={0.9} rot={drop * 40} /></g>}
        <Monk x={px} y={py} s={0.95} f={f} pose="walk" robe={royal ? PRINCE : C.indigo} />
        {royal && t < 47.8 && <Crown x={px} y={py - 0.95 * 282} s={0.9} />}
        <Sparkles cx={px} cy={py - 200} f={f} n={8} spread={180} />
      </Lay>
      <Lay p={p} d={2.2}><Bamboo x={724} h={940} f={f} seed={4} /></Lay>
      <Fade y={1150} />
    </Cam>
  );
};
const px0 = (t0: number) => 150 + (t0 - 45) * 36;
// 5 ------ ascetismo y camino medio
const S5: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, mx = 340, my = 1090;
  const sunA = 1 - seg(t, 59, 60);
  return (
    <Cam p={p} z0={1} z1={1.06} cy={850}>
      <Sky id={t < 60.2 ? "skyMist" : "skyDawn"} />
      <Lay p={p} d={0.2}><Moon x={540} y={330} r={70} f={f} sun /></Lay>
      <Lay p={p} d={0.4}><Ridge y={830} amp={70} color="#7fa3d8" seed={27} /></Lay>
      <Lay p={p} d={0.65}>{[100, 330, 620].map((tx, i) => <Pine key={i} x={tx} y={960} h={380 + i * 40} color="#1b3a7a" tint="#2a509a" />)}<Mist y={960} f={f} opacity={0.35} /></Lay>
      <Lay p={p} d={1}>
        <Ground y={1010} color="#16306b" top="#2a509a" />
        {t < 64.7 ? <Gaunt x={mx} y={my} s={0.8} f={f} /> : <g><Monk x={mx} y={my} s={1.05} f={f} pose="sit" aura={0.55 * seg(t, 64.7, 66)} breath={1.2} /></g>}
        <g opacity={seg(t, 60.0, 60.8) * (1 - seg(t, 66.5, 67.5))}>
          <Monk x={560} y={1150} s={0.9} f={f} pose="stand" robe={C.teal} arm="hold" />
          <Bowl x={500 - 20 * seg(t, 60.4, 62) } y={1030} s={0.9} />
        </g>
        {t >= 66.5 && <g opacity={seg(t, 66.5, 67.5)}>
          <path d={`M-40,1280 Q${220},1180 ${mx},1120`} fill="none" stroke="none" />
        </g>}
        {t >= 71.8 && <g opacity={seg(t, 71.8, 73)}>
          <path d="M130,1280 Q330,1150 560,1090" fill="none" stroke={C.lgold} strokeWidth={12} strokeLinecap="round" opacity={0.7} />
          <path d="M130,1280 Q330,1150 560,1090" fill="none" stroke="#fff6d0" strokeWidth={4} strokeLinecap="round" strokeDasharray="2 18" />
        </g>}
      </Lay>
      <Lay p={p} d={2.2}><Bamboo x={-6} h={900} f={f} seed={5} /><Bamboo x={730} h={800} f={f} seed={9} /></Lay>
      <Fade y={1140} />
    </Cam>
  );
};
// 6 ------ iluminación
const S6: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, mx = 360, my = 1090, bud = seg(t, 84.6, 86.5), q = clamp((t - 84.9) / 4);
  return (
    <Cam p={p} z0={1} z1={1.07} cy={850}>
      <Sky id={bud > 0.1 ? "skyDawn" : "skyDusk"} />
      <Lay p={p} d={0.15}>{bud < 0.5 && <Stars f={f} n={40} />}<Moon x={360} y={420} r={90 + 40 * bud} f={f} sun={bud > 0.3} /></Lay>
      <Lay p={p} d={0.4}><Ridge y={860} amp={60} color="#5d86c4" seed={33} /></Lay>
      <Lay p={p} d={0.65}><Ridge y={930} amp={35} color="#2a509a" seed={7.7} /><Mist y={940} f={f} opacity={0.35} /></Lay>
      <Lay p={p} d={1}>
        <Water y={1010} f={f} />
        <Tree x={360} y={1050} s={2.35} canopy="#2a6b8a" canopy2="#3f8aa8" f={f} />
        <circle cx={mx} cy={my - 160} r={120 + 520 * q} fill="url(#glowGold)" opacity={bud * (1 - q * 0.45)} />
        {[0, 1, 2].map((i) => { const qq = clamp((t - 84.9 - i * 0.7) / 3.2); return <circle key={i} cx={mx} cy={my - 160} r={130 + 520 * qq} fill="none" stroke={C.lgold} strokeWidth={5} opacity={(1 - qq) * bud * 0.9} />; })}
        <ellipse cx={mx} cy={my + 22} rx={180} ry={26} fill="#16306b" />
        <Monk x={mx} y={my} s={1.1} f={f} pose="sit" aura={0.5 + 0.5 * bud} breath={1.2} />
        <Sparkles cx={mx} cy={my - 280} f={f} n={bud > 0.5 ? 34 : 10} spread={bud > 0.5 ? 340 : 200} />
        <Leaves f={f} n={8} seed={6} speed={0.7} wind={0.2} />
      </Lay>
      <Lay p={p} d={2.2}><Bamboo x={0} h={900} f={f} seed={21} /></Lay>
      <Fade y={1130} />
    </Cam>
  );
};
// 7 ------ primer sermón
const S7: React.FC<SP> = ({ f, n, t }) => {
  const p = f / n, rot = (t - 90) * 14;
  return (
    <Cam p={p} z0={1} z1={1.06} cy={880}>
      <Sky id="skyDay" />
      <Lay p={p} d={0.2}><Cloud x={170} y={260} s={1.5} opacity={0.5} /><Cloud x={560} y={400} s={1.2} opacity={0.4} /></Lay>
      <Lay p={p} d={0.4}><Ridge y={850} amp={70} color="#7fa3d8" seed={55} /></Lay>
      <Lay p={p} d={0.65}>{[60, 200, 540, 670].map((tx, i) => <Pine key={i} x={tx} y={940} h={340 + (i % 2) * 70} color="#2a509a" tint="#3f6fb8" />)}</Lay>
      <Wheel x={360} y={500} r={110} rot={rot} opacity={seg(t, 93.5, 95)} />
      <Lay p={p} d={1}>
        <Ground y={1000} color="#1b3a7a" top="#3f6fb8" />
        <Deer x={110} y={1085} s={0.8} f={f} /><Deer x={640} y={1100} s={0.7} flip f={f} />
        {[0, 1, 2, 3, 4].map((i) => <Monk key={i} x={90 + i * 135} y={1235 - (i % 2) * 14} s={0.5} f={f + i * 7} pose="sit" robe={["#2a6b8a", "#5d86c4", "#3f6fb8", "#2a6b8a", "#5d86c4"][i]} breath={1} />)}
        <circle cx={360} cy={1040} r={150} fill="url(#glowGold)" opacity={0.5} />
        <Monk x={360} y={1130} s={1.0} f={f} pose="sit" arm="open" eyes="open" aura={0.6} />
      </Lay>
      <Fade y={1160} />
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
  { t0: 6.0, t1: 7.7, kind: "small", text: "HACE ~2.600 AÑOS" },
  { t0: 7.8, t1: 10.8, kind: "word", text: "LUMBINI · NEPAL" },
  { t0: 11.0, t1: 13.0, kind: "word", text: "UN PRÍNCIPE" },
  { t0: 13.4, t1: 16.9, kind: "small", text: "EL REY QUERÍA UN GRAN GOBERNANTE" },
  { t0: 17.5, t1: 21.2, kind: "word", text: "LUJOS Y PLACERES" },
  { t0: 21.4, t1: 24.0, kind: "small", text: "SIN SUFRIMIENTO A LA VISTA" },
  { t0: 24.3, t1: 27.3, kind: "small", text: "A LOS 16 SE CASA CON YASODHARA" },
  { t0: 27.6, t1: 30.2, kind: "small", text: "NACE SU HIJO RAHULA" },
  { t0: 30.9, t1: 33.4, kind: "word", text: "A LOS 29 AÑOS" },
  { t0: 33.6, t1: 36.9, kind: "small", text: "SALE DEL PALACIO Y VE 4 COSAS" },
  { t0: 37.2, t1: 38.5, kind: "word", text: "VEJEZ" },
  { t0: 38.6, t1: 39.9, kind: "word", text: "ENFERMEDAD" },
  { t0: 40.0, t1: 41.2, kind: "word", text: "MUERTE" },
  { t0: 41.3, t1: 44.6, kind: "small", text: "UN ASCETA EN BUSCA DE PAZ" },
  { t0: 45.0, t1: 47.2, kind: "word", text: "LO CAMBIÓ TODO" },
  { t0: 47.4, t1: 50.4, kind: "small", text: "DEJA PALACIO, FAMILIA Y RIQUEZA" },
  { t0: 51.0, t1: 54.6, kind: "small", text: "SE INTERNA EN EL BOSQUE" },
  { t0: 55.2, t1: 59.6, kind: "word", text: "ASCETISMO EXTREMO" },
  { t0: 60.2, t1: 63.5, kind: "small", text: "SUJATA LE OFRECE ARROZ CON LECHE" },
  { t0: 64.0, t1: 66.0, kind: "small", text: "RECUPERA LAS FUERZAS" },
  { t0: 68.0, t1: 71.4, kind: "word", text: "NI LUJO NI PRIVACIÓN" },
  { t0: 71.8, t1: 74.2, kind: "word", text: "EL CAMINO MEDIO" },
  { t0: 74.4, t1: 76.5, kind: "small", text: "BAJO LA HIGUERA SAGRADA" },
  { t0: 76.6, t1: 77.9, kind: "word", text: "BODH GAYA" },
  { t0: 78.0, t1: 81.2, kind: "small", text: "NO SE LEVANTARÁ SIN LA RESPUESTA" },
  { t0: 83.4, t1: 84.8, kind: "word", text: "35 AÑOS" },
  { t0: 85.0, t1: 86.3, kind: "word", text: "DESPERTÓ" },
  { t0: 86.5, t1: 90.0, kind: "word", text: "EL BUDA: EL ILUMINADO" },
  { t0: 90.8, t1: 94.0, kind: "small", text: "SARNATH · PARQUE DE LOS CIERVOS" },
  { t0: 94.3, t1: 96.5, kind: "word", text: "4 NOBLES VERDADES" },
  { t0: 96.7, t1: 98.7, kind: "word", text: "CAMINO ÓCTUPLE" },
  { t0: 99.0, t1: 102.0, kind: "small", text: "45 AÑOS ENSEÑANDO" },
  { t0: 102.1, t1: 104.6, kind: "small", text: "CÓMO LIBERARSE DEL SUFRIMIENTO" },
  { t0: 105.2, t1: 108.4, kind: "small", text: "EL PRÍNCIPE QUE LO TENÍA TODO" },
  { t0: 108.6, t1: 111.0, kind: "word", text: "LA PAZ ESTÁ DENTRO" },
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
  const l2 = fit("SIDDHARTA GAUTAMA", 50, 3, 520);
  return (
    <g opacity={a} transform={`translate(${W / 2} 250)`}>
      <rect x={-310} y={-130} width={620} height={300} rx={26} fill={C.navy} opacity={0.86} stroke={C.gold} strokeWidth={5} />
      <rect x={-294} y={-114} width={588} height={268} rx={16} fill="none" stroke={C.gold} strokeWidth={1.8} opacity={0.75} />
      <text x={5} y={-52} textAnchor="middle" fontFamily={FONT} fontSize={40} letterSpacing={10} fill={C.gold}>¿QUIÉN FUE</text>
      <text x={l2.ls / 2} y={20} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={l2.size} letterSpacing={l2.ls} fill={C.lgold}>SIDDHARTA GAUTAMA</text>
      <text x={5} y={96} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={56} letterSpacing={8} fill={C.lgold}>BUDA?</text>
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
  const a = seg(t, 111.4, 112.2) * (1 - seg(t, 118.0, 118.8)); if (a <= 0) return null;
  const done = t > 116.3, pop = 1 + 0.08 * Math.sin(clamp((t - 116.3) / 0.5) * Math.PI) * (done ? 1 : 0);
  const topics: [string, number][] = [["BUDISMO", 112.9], ["MEDITACIÓN", 113.9], ["ZEN", 114.9]];
  return (
    <g opacity={a}>
      <g transform={`translate(${W / 2} 230) scale(${(0.9 + 0.1 * ease((t - 111.4) / 0.6)) * pop})`}>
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

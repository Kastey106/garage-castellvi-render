// Timeline of "Qué ver en Asturias" (Los Aventureros): 10 shots cut at the sentence starts of voice/words.json
// (Diego, ElevenLabs eleven_v4, atempo 1.15). Info cards from Overlay.tsx. No orange: cool daylight only.
export const FPS = 30;
export const TOTAL = 1927; // 64.23 s
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
const S = (sec: number) => Math.round(sec * FPS);

export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
// 1 hook 2 Covadonga 3 lagos 4 Cares 5 Gulpiyuri 6 Oviedo 7 Cudillero 8 sidra 9 vive 10 suscríbete
export const CUTS_S = [0, 4.54, 8.24, 14.74, 24.96, 34.5, 40.98, 47.62, 55.86, 58.42];
const cuts = [...CUTS_S.map(S), TOTAL];
const sunAzEl: [number, number][] = [[120, 40], [105, 42], [95, 44], [115, 40], [85, 46], [125, 40], [100, 42], [118, 38], [90, 45], [110, 42]];
export const SHOTS: ShotDef[] = cuts.slice(0, -1).map((a, i) => ({ id: i + 1, a, b: cuts[i + 1], light: "day" as Light, sunAz: sunAzEl[i][0], sunEl: sunAzEl[i][1] }));
export const XFADE: Record<number, number> = {};
export const FLASH_AT = -100;
export const CUTS = cuts;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// every shot has its own station along the x axis
export const STATION = (id: number) => 42 * (id - 1);
export const GY = 0; // ground height

// ---------- camera ----------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixC = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const pushK = (f: number, f0: number, rate: number, punch = 0, pf = -1, n = 30) => {
  let s = rate * Math.max(0, f - f0);
  if (pf >= 0 && punch > rate) for (let i = 0; i < Math.min(Math.max(0, f - pf), n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

// character spots (relative to the station x0): single, left/right pair
export const SPOT = (id: number): V3 => [STATION(id), GY, 0];
export const PAIR_L = (id: number): V3 => [STATION(id) - 0.62, GY, 0.05];
export const PAIR_R = (id: number): V3 => [STATION(id) + 0.62, GY, -0.05];
const one = (id: number, px: number, py: number, pz: number, f0: number, rate: number, extra: Partial<Cam> = {}, pf = -1) => {
  const x = STATION(id);
  return { f: f0, s: (f: number) => dolly([x + px, py, pz], [x - 0.1, 1.7, 0], pushK(f, f0, rate, rate * 3, pf, 22), { fov: 40, ...extra }) } as Key;
};
const two = (id: number, f0: number, rate: number, extra: Partial<Cam> = {}) => {
  const x = STATION(id);
  return { f: f0, s: (f: number) => dolly([x + 0.2, 1.7, 5.7], [x, 1.55, 0], pushK(f, f0, rate), { fov: 46, ...extra }) } as Key;
};
export const HOOK = { pos: [0.9, 1.45, 3.9] as V3, look: [-0.1, 1.7, 0] as V3 };
// wide-ish framing: host at the lower left, scenery behind
const wide = (id: number, f0: number, rate: number, px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov: number, roll = 0): Key => {
  const x = STATION(id);
  return { f: f0, s: (f: number) => dolly([x + px, py, pz], [x + lx, ly, lz], pushK(f, f0, rate), { fov, roll }) };
};
const wide2 = (id: number, f0: number, rate: number, py: number, pz: number, ly: number, lz: number, fov: number, roll = 0): Key => {
  const x = STATION(id);
  return { f: f0, s: (f: number) => dolly([x + 0.7, py, pz], [x, ly, lz], pushK(f, f0, rate), { fov, roll }) };
};
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => dolly(HOOK.pos, HOOK.look, pushK(f, 0, 0.0026, 0.01, S(2.46), 24), { fov: 40 }) }],
  2: [wide2(2, cuts[1], 0.0014, 1.5, 5.2, 2.6, -6, 50)],
  3: [wide2(3, cuts[2], 0.0012, 1.5, 5.4, 2.8, -10, 50, -0.02)],
  4: [wide2(4, cuts[3], 0.0014, 1.5, 5.6, 2.1, -4, 50, 0.03)],
  5: [wide2(5, cuts[4], 0.0014, 1.5, 5.2, 1.6, -6, 50)],
  6: [wide2(6, cuts[5], 0.0014, 1.7, 7.5, 3.4, -12, 50, -0.02)],
  7: [wide2(7, cuts[6], 0.0014, 1.7, 7.2, 3.2, -8, 54, 0.02)],
  8: [wide2(8, cuts[7], 0.0014, 1.5, 7.2, 1.9, -3, 50)],
  9: [wide2(9, cuts[8], 0.0016, 1.6, 5.4, 2.4, -6, 50, -0.02)],
  10: [{ f: cuts[9], s: (f) => dolly([STATION(10) + 0.5, 1.55, 3.9], [STATION(10) - 0.1, 1.7, 0], pushK(f, cuts[9], 0.0024, 0.007, S(60.0), 22), { fov: 40 }) }],
};
export const KICKS: number[] = [];
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);

export const dofAt = (_f: number): { cInf: number; focus?: (f: number) => V3 } => ({ cInf: 0 });

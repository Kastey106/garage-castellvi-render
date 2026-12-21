// Timeline of "La navaja que casi arruinó a su creador" (Kastey - Supervivencia y Prepper): Swiss alpine valley (Ibach),
// 13 shots cut at the sentence starts of voice/words.json (Diego, ElevenLabs eleven_v4, atempo 1.25). Info cards from Overlay.tsx.
// No orange anywhere: cool daylight only. Shot 1 and shot 13 share station and framing so the short loops.
export const FPS = 30;
export const TOTAL = 2239; // 74.62 s
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
const S = (sec: number) => Math.round(sec * FPS);

export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
// 1 hook+MoMA 2 Ibach 1884 3 madre+vecinos 4 ejército 5 Solingen 6 patente 7 marca 8 inox 9 soldados 10 MoMA 11 Wenger 12 500 M 13 loop
export const CUTS_S = [0, 5.44, 10.9, 17.71, 22.54, 31.17, 39.42, 44.34, 50.58, 55.92, 60.72, 65.62, 70.06];
const cuts = [...CUTS_S.map(S), TOTAL];
const sunAzEl: [number, number][] = [[120, 40], [110, 38], [95, 44], [130, 36], [85, 46], [125, 40], [100, 42], [118, 38], [90, 45], [135, 40], [105, 44], [115, 36], [120, 40]];
export const SHOTS: ShotDef[] = cuts.slice(0, -1).map((a, i) => ({ id: i + 1, a, b: cuts[i + 1], light: "day" as Light, sunAz: sunAzEl[i][0], sunEl: sunAzEl[i][1] }));
export const XFADE: Record<number, number> = {};
export const FLASH_AT = -100;
export const CUTS = cuts;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// every shot has its own station along the valley (x); shot 13 returns to the station of shot 1
export const STATION = (id: number) => (id === 13 ? 0 : 42 * (id - 1));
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

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => dolly(HOOK.pos, HOOK.look, pushK(f, 0, 0.0026, 0.01, S(2.18), 24), { fov: 40 }) }],
  2: [{ f: cuts[1], s: (f) => dolly([STATION(2) - 2.4, 1.7, 8.4], [STATION(2) + 1.6, 2.2, -3], pushK(f, cuts[1], 0.0012), { fov: 46 }) }],
  3: [two(3, cuts[2], 0.0014)],
  4: [two(4, cuts[3], 0.0014)],
  5: [one(5, 0.6, 1.5, 3.7, cuts[4], 0.0024, { roll: -0.03 }, S(29.8))],
  6: [one(6, -0.7, 1.6, 3.6, cuts[5], 0.0024, { fov: 40 }, S(33.0))],
  7: [one(7, 0.5, 1.55, 3.7, cuts[6], 0.0022, { roll: 0.03 }, S(41.6))],
  8: [one(8, -0.5, 1.6, 3.6, cuts[7], 0.0024, {}, S(47.0))],
  9: [one(9, 0.8, 1.55, 3.8, cuts[8], 0.0022, { roll: -0.03 }, S(54.0))],
  10: [one(10, -0.6, 1.6, 3.6, cuts[9], 0.0022, {}, S(57.8))],
  11: [two(11, cuts[10], 0.0016, { roll: 0.02 })],
  12: [{ f: cuts[11], s: (f) => dolly([STATION(12) + 0.7, 1.5, 3.9], [STATION(12) - 0.1, 1.7, 0], pushK(f, cuts[11], 0.0022, 0.007, S(67.6), 22), { fov: 40 }) }],
  // loop: starts a little closer than the hook framing and pulls back to the exact frame-0 pose by the last frame
  13: [{ f: cuts[12], s: (f) => { const u = glide((f - cuts[12]) / (TOTAL - 1 - cuts[12])); return dolly(HOOK.pos, HOOK.look, 0.84 + 0.16 * u, { fov: 40 }); } }],
};
export const KICKS: number[] = [];
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);

export const dofAt = (_f: number): { cInf: number; focus?: (f: number) => V3 } => ({ cInf: 0 });

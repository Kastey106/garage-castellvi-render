// Who is on screen per shot (Victorinox short): Karl Elsener, his mother Victoria, a Swiss soldier of the 1890s, a US soldier,
// and the rival maker, as lit camera-facing cards, plus soft contact blobs and impact bursts. No orange clothing.
import { Pen, bodyFront, Outfit, Expr, fxBurst, fxBlob } from "./toon";
import { FPS, V3, clamp01, SPOT, PAIR_L, PAIR_R } from "./story";

export type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale?: number; size?: [number, number, number]; yaw?: number };
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type Stage = { places: Place[]; fx: FxPlace[] };

type Who = "host" | "waiter";
const OUT: Record<Who, Outfit> = {
  host: { jacket: "#2f7a8a", pants: "#5b4a3d", boots: "#2a2024", hat: "cap", cap: "#b8332e", skin: "#f1cfae", belt: "#3a2e28", buttons: "#d9dde0" },
  waiter: { jacket: "#f2efe6", pants: "#2a2a32", boots: "#2a2024", hat: null, hair: "#3a2a22", skin: "#efcdb0", belt: "#2a2a32", buttons: "#2a2a32", moustache: "#3a2a22" },
};
const SEED: Record<Who, number> = { host: 3, waiter: 8 };
const LIGHT_L = (-120 * Math.PI) / 180;
const blinkAt = (t: number, seed: number) => { const p = 0.5 + 1.8 * ((Math.sin(seed * 91.7) + 1) / 2); const u = (t + seed * 0.37) % p; return u < 4 / FPS ? 1 : 0; };
const q = (v: number, n = 60) => Math.round(v * n) / n;

const person = (who: Who, at: V3, t: number, o: { expr: Expr; look?: number; headTilt?: number; wave?: number }): Place => {
  const outfit = OUT[who], seed = SEED[who];
  const blink = blinkAt(t, seed);
  const key = `${who}|${o.expr}|${blink}|${q(o.look ?? 0, 10)}|${q(o.headTilt ?? 0, 30)}|${o.wave ?? -1}`;
  return {
    key, x: at[0], y: at[1], z: at[2], size: [600, 1000, 1],
    draw: (p) => bodyFront(p, outfit, { expr: o.expr, mode: "stand", phase: 0, look: o.look ?? 0, blink: !!blink, headTilt: o.headTilt ?? 0, light: LIGHT_L, seed, wave: o.wave, lift: 40 }),
  };
};
const blob = (at: V3, r = 0.42): FxPlace => ({ key: "blob|c", cw: 128, ch: 128, draw: (p) => fxBlob(p, "#8f9aa0"), x: at[0], y: at[1] + 0.012, z: at[2], w: r * 2, h: r * 1.4, flat: true });
const burst = (t: number, hit: number, at: V3, w: number, col = "#dfe8f5"): FxPlace | null => {
  const u = (t - hit) / 0.45;
  if (u < 0 || u >= 1) return null;
  return { key: "burst|" + col + "|" + q(u, 20), cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 20), col, 10, 40, 230), x: at[0], y: at[1], z: at[2], w, h: w };
};

export const stage = (id: number, t: number): Stage => {
  const places: Place[] = [], fx: FxPlace[] = [];
  const add = (who: Who, a: V3, expr: Expr, o: { look?: number; headTilt?: number; wave?: number } = {}) => { places.push(person(who, a, t, { expr, ...o })); fx.push(blob(a)); };
  const S = SPOT(id), L = PAIR_L(id), R = PAIR_R(id);
  const after = (t0: number) => t >= t0;
  switch (id) {
    case 1: add("host", S, after(2.62) ? "grin" : "neutral", { look: 0.35, headTilt: 0.06 }); break;
    case 2: add("host", [S[0], 0, 0.3], after(7.2) ? "smile" : "grin", { look: 0.35, headTilt: 0.05 }); break;
    case 3: add("host", [S[0], 0, 0.3], after(12.6) ? "grin" : "smile", { look: 0.4 }); break;
    case 4: add("host", [S[0], 0, 0.3], after(23.0) ? "nervous" : "smile", { look: 0.4, headTilt: after(23.0) ? 0.08 : 0 }); break;
    case 5: add("host", [S[0], 0, 0.3], after(31.2) ? "grin" : "smile", { look: 0.5 }); break;
    case 6: add("host", [S[0], 0, 0.3], after(38.2) ? "grin" : "smile", { look: 0.4 }); break;
    case 7: add("host", [S[0], 0, 2.2], after(45.6) ? "grin" : "smile", { look: 0.4 }); break;
    case 8: add("host", L, after(53.4) ? "grin" : "smile", { look: 0.35 }); add("waiter", R, after(53.4) ? "smile" : "neutral", { look: -0.35 }); break;
    case 9: add("host", [S[0], 0, 0.3], after(57.6) ? "laugh" : "smile", { look: 0.4, headTilt: 0.06 }); break;
    case 10: add("host", S, after(61.6) ? "smile" : "grin", { look: 0.3, headTilt: 0.05, wave: t > 60.0 ? Math.round(Math.sin(t * 7) * 3) / 3 : undefined }); break;
  }
  void clamp01; void R; void L; void burst;
  return { places, fx };
};

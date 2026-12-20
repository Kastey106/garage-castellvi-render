// Who is on screen per shot (train short): Marta (passenger, mustard jacket) and Raúl (rail technician, orange hi-vis jacket
// and white cap), as lit camera-facing cards, plus soft contact blobs and impact bursts.
import { Pen, bodyFront, Outfit, Expr, fxBurst, fxBlob } from "./toon";
import { FPS, W, V3, clamp01, MARTA_AT, WORKER_AT } from "./story";

export type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale?: number; size?: [number, number, number]; yaw?: number };
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type Stage = { places: Place[]; fx: FxPlace[] };

export const MARTA: Outfit = { jacket: "#d9a12b", pants: "#2e3a55", boots: "#3a2a22", hat: "hair", hair: "#1f1a1c", skin: "#e8b98f" };
export const TECH: Outfit = { jacket: "#ff8a1f", pants: "#3a4258", boots: "#3a2a22", hat: "cap", cap: "#f2f2f2", skin: "#ecd0b6", build: "stout", moustache: "#4a3020" };
const LIGHT_L = (-120 * Math.PI) / 180;
const blinkAt = (t: number, seed: number) => { const p = 0.5 + 1.8 * ((Math.sin(seed * 91.7) + 1) / 2); const u = (t + seed * 0.37) % p; return u < 4 / FPS ? 1 : 0; };
const q = (v: number, n = 60) => Math.round(v * n) / n;

const person = (who: "marta" | "tech", at: V3, t: number, o: { expr: Expr; look?: number; headTilt?: number; wave?: number }): Place => {
  const outfit = who === "marta" ? MARTA : TECH, seed = who === "marta" ? 3 : 6;
  const blink = blinkAt(t, seed);
  const key = `${who}|${o.expr}|${blink}|${q(o.look ?? 0, 10)}|${q(o.headTilt ?? 0, 30)}|${o.wave ?? -1}`;
  return {
    key, x: at[0], y: at[1], z: at[2], size: [600, 1000, 1],
    draw: (p) => bodyFront(p, outfit, { expr: o.expr, mode: "stand", phase: 0, look: o.look ?? 0, blink: !!blink, headTilt: o.headTilt ?? 0, light: LIGHT_L, seed, wave: o.wave, lift: 40 }),
  };
};
const blob = (at: V3, r = 0.42): FxPlace => ({ key: "blob|c", cw: 128, ch: 128, draw: (p) => fxBlob(p, "#9a8fa0"), x: at[0], y: at[1] + 0.012, z: at[2], w: r * 2, h: r * 1.4, flat: true });
const burst = (t: number, hit: number, at: V3, w: number, col = "#ffd37a"): FxPlace | null => {
  const u = (t - hit) / 0.45;
  if (u < 0 || u >= 1) return null;
  return { key: "burst|" + col + "|" + q(u, 20), cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 20), col, 10, 40, 230), x: at[0], y: at[1], z: at[2], w, h: w };
};
const push = (fx: FxPlace[], f: FxPlace | null) => { if (f) fx.push(f); };

export const stage = (id: number, t: number): Stage => {
  const places: Place[] = [], fx: FxPlace[] = [];
  const marta = (expr: Expr, o: { look?: number; headTilt?: number; wave?: number; at?: V3 } = {}) => { const a = o.at ?? MARTA_AT; places.push(person("marta", a, t, { expr, ...o })); fx.push(blob(a)); };
  const tech = (expr: Expr, o: { look?: number; headTilt?: number; wave?: number; at?: V3 } = {}) => { const a = o.at ?? WORKER_AT; places.push(person("tech", a, t, { expr, ...o })); fx.push(blob(a)); };
  const waveAt = (t0: number, d = 0.9) => (t > t0 && t < t0 + d ? q(clamp01((t - t0) / d), 8) : undefined);
  switch (id) {
    case 1: case 13: marta(t < W.ave || id === 13 ? "nervous" : "dazed", { look: 0.35, headTilt: 0.06 }); break;
    case 2: marta("dazed", { look: 0.4 }); tech("smile", { look: -0.3 }); break;
    case 3: break; // the empty track, golden evening
    case 4: tech(t < W.quince ? "smile" : "grin", { wave: waveAt(W.quince), headTilt: t > W.quince ? 0.06 : 0 }); break;
    case 5: tech("smile", { look: 0.3, headTilt: 0.08 }); break;
    case 6: marta(t < W.ojo ? "neutral" : t < W.avisó ? "nervous" : "shock", { look: 0.5, headTilt: t > W.ojo ? 0.1 : 0 }); push(fx, burst(t, W.ojo, [MARTA_AT[0] + 0.1, 2.5, MARTA_AT[2] - 0.2], 1.3, "#ffb21a")); break;
    case 7: tech(t < W.trenes ? "grin" : "smile", { wave: waveAt(W.sesenta) }); break;
    case 8: marta("dazed", { look: 0.5 }); tech("neutral", { look: -0.4 }); break;
    case 9: tech(t < W.parar ? "neutral" : "grin", { headTilt: t > W.parar ? 0.08 : 0 }); push(fx, burst(t, W.parar, [WORKER_AT[0] + 0.1, 2.6, WORKER_AT[2] - 0.2], 1.4, "#d8443a")); break;
    case 10: marta(t < W.feijoo ? "neutral" : "dazed", { look: 0.3 }); break;
    case 11: marta("neutral", { look: 0.3, at: [21.95, 0.14, 5.9] }); tech("neutral", { look: -0.3, at: [23.05, 0.14, 5.7] }); break;
    case 12: marta(t < W.nuevo ? "dazed" : "nervous", { look: 0.35, headTilt: 0.08 }); break;
  }
  return { places, fx };
};

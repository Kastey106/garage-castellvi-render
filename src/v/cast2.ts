// Who is on screen per shot (Victorinox short): Karl Elsener, his mother Victoria, a Swiss soldier of the 1890s, a US soldier,
// and the rival maker, as lit camera-facing cards, plus soft contact blobs and impact bursts. No orange clothing.
import { Pen, bodyFront, Outfit, Expr, fxBurst, fxBlob } from "./toon";
import { FPS, V3, clamp01, SPOT, PAIR_L, PAIR_R } from "./story";

export type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale?: number; size?: [number, number, number]; yaw?: number };
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type Stage = { places: Place[]; fx: FxPlace[] };

type Who = "karl" | "victoria" | "swiss" | "gi" | "rival";
const OUT: Record<Who, Outfit> = {
  karl: { jacket: "#4d6b8f", pants: "#3a3a44", boots: "#2a2024", hat: "cap", cap: "#45505c", skin: "#f1cfae", moustache: "#5a3b28" },
  victoria: { jacket: "#2f5d8a", pants: "#2a3550", boots: "#2a2024", hat: "bonnet", dress: "#2f5d8a", skin: "#f0d3ba" },
  swiss: { jacket: "#56667c", pants: "#3a4254", boots: "#2a2024", hat: "cap", cap: "#56667c", belt: "#e8e4da", buttons: "#d9dde0", skin: "#ecd0b6", moustache: "#4a3020" },
  gi: { jacket: "#6b7a4a", pants: "#6e7050", boots: "#2a2024", hat: "cap", cap: "#6b7a4a", belt: "#4a4a3a", buttons: "#d9dde0", skin: "#f1cfae" },
  rival: { jacket: "#3f6b4f", pants: "#2e2b34", boots: "#2a2024", hat: "tophat", skin: "#f0cdb0", build: "stout", moustache: "#9a9aa0" },
};
const SEED: Record<Who, number> = { karl: 3, victoria: 9, swiss: 5, gi: 12, rival: 6 };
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
    case 1: case 13: add("karl", S, id === 13 && t > 72.5 ? "smile" : after(2.18) ? "grin" : "neutral", { look: 0.35, headTilt: 0.06 }); break;
    case 2: add("karl", [S[0] - 0.3, 0, 1.2], t < 7.7 ? "neutral" : "grin", { look: 0.3, headTilt: t > 8.3 ? 0.06 : 0 }); break;
    case 3: add("victoria", L, after(12.1) ? "smile" : "smile_closed", { look: 0.4 }); add("karl", R, after(14.5) ? "smile" : "neutral", { look: -0.4 }); break;
    case 4: add("karl", L, after(19.5) ? "grin" : "smile", { look: 0.35 }); add("swiss", R, "neutral", { look: -0.3 }); break;
    case 5: add("karl", S, t < 24.3 ? "nervous" : t < 29.8 ? "stern" : "pained", { look: 0.4, headTilt: t > 29.8 ? 0.1 : 0 }); break;
    case 6: add("karl", S, t < 33.0 ? "smile" : t < 35.6 ? "grin" : t < 37.0 ? "dazed" : "laugh", { look: 0.3, headTilt: t > 37.0 ? 0.08 : 0 }); break;
    case 7: add("karl", S, t < 41.6 ? "pained" : "smile_closed", { look: -0.25, headTilt: 0.08 }); break;
    case 8: add("karl", S, t < 47.0 ? "smile" : "grin", { look: 0.3 }); break;
    case 9: add("gi", S, t < 54.0 ? "neutral" : "smile", { look: -0.3, headTilt: t > 54.0 ? 0.08 : 0 }); break;
    case 10: add("karl", S, "smile", { look: 0.25, headTilt: 0.05 }); break;
    case 11: add("karl", L, t < 61.3 ? "neutral" : "grin", { look: 0.3 }); add("rival", R, t < 61.3 ? "stern" : "relief", { look: -0.3 }); break;
    case 12: add("karl", S, t < 67.6 ? "smile" : "laugh", { look: 0.3 }); { const b = burst(t, 67.6, [S[0] + 0.1, 2.5, S[2] - 0.2], 1.4, "#e8f0ff"); if (b) fx.push(b); } break;
  }
  void clamp01;
  return { places, fx };
};

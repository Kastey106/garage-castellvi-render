// Who and what is on screen per shot: Marta (the driver) and the mechanic as lit cards, the exhaust smoke as
// soft camera-facing puff cards (four colours), the four-colour swatches, a paper plane (share) and impact bursts.
import { Pen, bodyFront, INK, Outfit, Expr, fxBurst, fxBlob } from "./toon";
import { FPS, W, V3, smooth, clamp01, easeOut, carState, exhaustAt, smokeOf, SmokeStyle, MECH_AT, MARTA_AT } from "./story";

export type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale?: number; size?: [number, number, number]; yaw?: number };
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type Stage = { places: Place[]; fx: FxPlace[] };

export const MARTA: Outfit = { jacket: "#2f9e8f", pants: "#3b3f58", boots: "#5a3b2a", hat: "hair", hair: "#6b3a2a", skin: "#f5c9a0" };
export const MECH: Outfit = { jacket: "#2f5fa8", pants: "#2f5fa8", boots: "#2a2a35", hat: "cap", cap: "#d8443a", skin: "#ecd0b6", build: "stout", moustache: "#4a3020" };
const LIGHT_L = (-120 * Math.PI) / 180;
const blinkAt = (t: number, seed: number) => { const p = 0.5 + 1.8 * ((Math.sin(seed * 91.7) + 1) / 2); const u = (t + seed * 0.37) % p; return u < 4 / FPS ? 1 : 0; };
const q = (v: number, n = 60) => Math.round(v * n) / n;

const person = (who: "marta" | "mech", at: V3, t: number, o: { expr: Expr; look?: number; headTilt?: number; wave?: number; hi?: boolean }): Place => {
  const outfit = who === "marta" ? MARTA : MECH, seed = who === "marta" ? 3 : 6;
  const blink = blinkAt(t, seed);
  const key = `${who}|${o.expr}|${blink}|${q(o.look ?? 0, 10)}|${q(o.headTilt ?? 0, 30)}|${o.wave ?? -1}|${o.hi ? 1 : 0}`;
  return {
    key, x: at[0], y: at[1], z: at[2], size: o.hi ? [600, 1000, 1] : [420, 700, 0.7],
    draw: (p) => bodyFront(p, outfit, { expr: o.expr, mode: "stand", phase: 0, look: o.look ?? 0, blink: !!blink, headTilt: o.headTilt ?? 0, light: LIGHT_L, seed, wave: o.wave, lift: 40 }),
  };
};
const blob = (at: V3, r = 0.42): FxPlace => ({ key: "blob|c", cw: 128, ch: 128, draw: (p) => fxBlob(p, "#9a8fa0"), x: at[0], y: at[1] + 0.012, z: at[2], w: r * 2, h: r * 1.4, flat: true });

// ---------- smoke ----------
type Pal = { base: string; edge: string; hi: string; alpha: number; L: number; r0: number; r1: number; v: number; vy: number; dbl?: boolean };
export const SMOKE: Record<SmokeStyle, Pal> = {
  black: { base: "#3b3742", edge: "#1c1820", hi: "#5d5866", alpha: 0.96, L: 2.2, r0: 0.2, r1: 0.72, v: 0.85, vy: 0.42 },
  blue: { base: "#93a9d8", edge: "#5a6aa0", hi: "#c4d0ef", alpha: 0.88, L: 2.4, r0: 0.2, r1: 0.75, v: 0.8, vy: 0.46 },
  thin: { base: "#f3f4f8", edge: "#c3c7d6", hi: "#ffffff", alpha: 0.42, L: 1.8, r0: 0.12, r1: 0.36, v: 0.6, vy: 0.55 },
  dense: { base: "#f6f6f9", edge: "#a9adc0", hi: "#ffffff", alpha: 0.98, L: 2.9, r0: 0.3, r1: 1.3, v: 0.95, vy: 0.42, dbl: true },
  grey: { base: "#9c9aa3", edge: "#5e5b66", hi: "#c2c0c8", alpha: 0.85, L: 2.3, r0: 0.2, r1: 0.7, v: 0.8, vy: 0.45 },
};
const DT = 10 / FPS;                        // one puff every 10 frames (TOTAL = 148 periods -> seamless loop)
const hash = (n: number, k: number) => { const m = ((n % 148) + 148) % 148; const x = Math.sin(m * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
/** one cartoon puff on a 256 x 256 canvas: union of lobes, darker rim, light cap; variant v (0..3) */
const puff = (p: Pen, pal: Pal, v: number, a: number) => {
  const g = p.g, lobes: [number, number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + v * 0.7, d = i === 0 ? 0 : 52 + 10 * ((v + i) % 3);
    lobes.push([128 + Math.cos(ang) * d * (i ? 1 : 0), 132 + Math.sin(ang) * d * 0.8 * (i ? 1 : 0), i === 0 ? 70 : 40 + 8 * ((v * 3 + i) % 3)]);
  }
  g.globalAlpha = a;
  g.fillStyle = pal.edge; for (const [x, y, r] of lobes) { g.beginPath(); g.arc(x, y, r + 7, 0, 7); g.fill(); }
  g.fillStyle = pal.base; for (const [x, y, r] of lobes) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = pal.hi; for (const [x, y, r] of lobes) { if (y > 132) continue; g.beginPath(); g.arc(x - r * 0.22, y - r * 0.28, r * 0.5, 0, 7); g.fill(); }
  g.globalAlpha = 1;
};
const smokeCards = (id: number, t: number, fx: FxPlace[]) => {
  const sm = smokeOf(id, t);
  if (!sm) return;
  const pal = SMOKE[sm.style], cut = sm.style === "thin" ? W.minutos + 0.1 : Infinity;
  const n0 = Math.floor((t - pal.L) / DT), n1 = Math.floor(t / DT);
  for (let n = n0; n <= n1; n++) {
    const tb = n * DT, age = t - tb;
    if (age < 0 || age >= pal.L || tb > cut) continue;
    const cs = carState(id, tb), ex = exhaustAt(cs), back = -Math.cos(cs.yaw), backZ = Math.sin(cs.yaw);
    for (let k = 0; k < (pal.dbl ? 2 : 1); k++) {
      const u = age / pal.L, h1 = hash(n, 1 + k * 5), h2 = hash(n, 2 + k * 5), h3 = hash(n, 3 + k * 5);
      const d = pal.v * age * (1 - 0.3 * u) * (0.85 + 0.3 * h1) + k * 0.25;
      const side = (h2 - 0.5) * 0.7 * age;
      const r = pal.r0 + (pal.r1 - pal.r0) * easeOut(Math.min(1, u * 1.25)) * (0.85 + 0.3 * h3);
      const x = ex[0] + back * d + backZ * side * 0.0 + (-backZ) * 0, z = ex[2] + backZ * d + side;
      const y = ex[1] + pal.vy * age + 0.05 * age * age + r * 0.35 + k * 0.15;
      // thin smoke is see-through (soft card, alpha fade); the others are opaque cartoon puffs that write depth
      // (so the world ink never draws through them) and dissolve by shrinking
      const soft = sm.style === "thin";
      const al = soft ? pal.alpha * smooth(age / 0.12) * (1 - smooth((u - 0.55) / 0.45)) : 1;
      const rr = soft ? r : r * smooth(age / 0.1) * (1 - smooth((u - 0.68) / 0.32));
      if (al < 0.03 || rr < 0.03) continue;
      const v = Math.floor(h3 * 4), aq = q(al, 10);
      fx.push({ key: `puff|${sm.style}|${v}|${aq}`, cw: 256, ch: 256, draw: (pp) => puff(pp, pal, v, aq), x, y, z, w: 2 * rr, h: 2 * rr, soft, rot: (h1 - 0.5) * 0.8 + age * 0.15 * (h2 > 0.5 ? 1 : -1) });
    }
  }
};

// ---------- other effect drawings (ours, no text) ----------
const plane = (p: Pen) => { // 300 x 220
  p.poly([[20, 120], [285, 30], [120, 150]], "#ffffff", 10);
  p.poly([[120, 150], [285, 30], [150, 200]], "#dfe3ee", 10);
  p.poly([[120, 150], [150, 200], [128, 165]], "#c4c9d8", 8);
};
const xyz = (v: V3) => ({ x: v[0], y: v[1], z: v[2] });

export const stage = (id: number, t: number): Stage => {
  const places: Place[] = [], fx: FxPlace[] = [];
  smokeCards(id, t, fx);
  switch (id) {
    case 2: {
      const expr: Expr = t < W.nada - 0.05 ? "grin" : t < W.grave0 - 0.05 ? "smile" : "shock";
      places.push(person("mech", MECH_AT, t, { expr, look: t > W.grave0 ? 0.3 : 0, headTilt: t > W.nada && t < W.grave0 ? 0.08 : 0, hi: true }));
      fx.push(blob(MECH_AT));
      const styles: SmokeStyle[] = ["black", "blue", "thin", "dense"];
      styles.forEach((s, i) => {
        const u = (t - (W.cuatro + i * 0.16)) / 0.3;
        if (u <= 0) return;
        let sc = u < 1 ? 1.25 * Math.sin(u * Math.PI * 0.75) / Math.sin(Math.PI * 0.75) : 1;
        if (i === 2 && t > W.nada) sc *= 1 + 0.18 * Math.max(0, Math.sin((t - W.nada) * 14)) * Math.exp(-(t - W.nada) * 3);
        if (i === 3 && t > W.grave0) sc *= 1 + 0.5 * easeOut((t - W.grave0) / 0.35);
        const pal = { ...SMOKE[s], alpha: 1 };
        fx.push({ key: `swatch|${s}`, cw: 256, ch: 256, draw: (pp) => puff(pp, pal, i, pal.alpha), x: 30.06 + 0.72 - i * 0.48, y: 2.62 + 0.04 * Math.sin(t * 3 + i), z: MECH_AT[2] - 0.5, w: 0.44 * sc, h: 0.44 * sc });
      });
      break;
    }
    case 3: case 4: case 5: case 6: {
      const R: Record<number, [number, number, Expr, Expr, Expr]> = {
        3: [W.quePasa, W.esta1, "neutral", "nervous", "stern"],
        4: [W.yEste2, W.esta2, "neutral", "nervous", "shock"],
        5: [W.yEste3, W.tranquilo, "neutral", "nervous", "relief_open"],
        6: [W.denso, W.refri, "nervous", "nervous", "shock"],
      };
      const [qa, rv, e0, e1, e2] = R[id];
      let expr: Expr = t < qa ? e0 : t < rv ? e1 : e2;
      if (id === 5 && t > W.minutos) expr = "smile";
      if (id === 6 && t > W.motor) expr = "pained";
      places.push(person("marta", MARTA_AT, t, { expr, look: -0.5, headTilt: t >= rv ? 0.06 : 0, hi: true }));
      fx.push(blob(MARTA_AT));
      const hit = id === 4 ? W.grave2 : id === 6 ? W.refri : -1, u = (t - hit) / 0.45;
      if (hit > 0 && u >= 0 && u < 1) fx.push({ key: "burst|" + q(u, 20), cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 20), "#ffd37a", 10, 40, 230), x: MARTA_AT[0] + 0.05, y: 2.45, z: MARTA_AT[2], w: 0.9, h: 0.9 });
      break;
    }
    case 7: {
      places.push(person("mech", MECH_AT, t, { expr: "grin", wave: q((t * 2) % 1, 8), hi: true }));
      fx.push(blob(MECH_AT));
      break;
    }
    case 8: {
      const expr: Expr = t < W.dimelo ? "grin" : "laugh";
      places.push(person("mech", MECH_AT, t, { expr, headTilt: t > W.dimelo ? 0.1 : 0, hi: true }));
      fx.push(blob(MECH_AT));
      break;
    }
    case 9: {
      const at: V3 = [16.5, 0.0, 3.45];
      const throwing = t > W.mandale - 0.3 && t < W.mandale + 0.5;
      places.push(person("mech", at, t, { expr: t < W.mandale - 0.3 ? "smile" : "grin", look: -0.6, wave: throwing ? q(clamp01((t - W.mandale + 0.3) / 0.8), 8) : undefined, hi: true }));
      fx.push(blob(at));
      const t0 = W.mandale, t1 = W.video + 0.3, u = (t - t0) / (t1 - t0);
      const from: V3 = [16.2, 1.65, 3.2], cs = carState(9, t), to: V3 = [cs.x - 0.2, 1.35, cs.z - 0.1];
      if (u >= 0 && u < 1) {
        const k = smooth(u), pos: V3 = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k + 1.1 * Math.sin(Math.PI * u), from[2] + (to[2] - from[2]) * k];
        fx.push({ key: "plane", cw: 300, ch: 220, draw: plane, ...xyz(pos), w: 0.75, h: 0.55, rot: 0.25 - 0.5 * u });
      }
      const b = (t - t1) / 0.45;
      if (b >= 0 && b < 1) fx.push({ key: "burst|" + q(b, 20), cw: 500, ch: 500, draw: (p) => fxBurst(p, q(b, 20), "#ffd37a", 10, 40, 230), ...xyz(to), w: 1.6, h: 1.6 });
      break;
    }
    case 10: {
      places.push(person("mech", MECH_AT, t, { expr: "laugh", wave: q((t * 2.2) % 1, 8), hi: true }));
      fx.push(blob(MECH_AT));
      break;
    }
  }
  return { places, fx };
};
void INK;

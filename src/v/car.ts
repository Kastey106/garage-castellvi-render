// Our own generic cartoon hatchback (no brand marks): extruded side profile, inked by the world ink pass.
// Car local frame: +x = forward, +y = up, +z = right side (passenger). Driver (Spain, left-hand drive) = -z side.
// Wheels: radius 0.32 m at x = +-1.3. Handles let the story spin wheels, squash one tyre, open the driver door and
// switch the instrument-cluster / touchscreen states.
import * as THREE from "three";
import { twoTone } from "./shade";
import { ctex } from "./paint";

const lamC = (col: string, liftK = 1) => twoTone(new THREE.MeshLambertMaterial({ color: col }), liftK);
const phong = (col: string, spec = "#9aa4b8", sh = 40) => twoTone(new THREE.MeshPhongMaterial({ color: col, specular: spec, shininess: sh }), 0.5);

export const WHEEL_R = 0.32;
export const WHEEL_X = [1.3, 1.3, -1.3, -1.3];
export const WHEEL_Z = [-0.8, 0.8, -0.8, 0.8];

// ---------- painted UI textures (no text) ----------
const AMBER = "#ffb21a";
/** ISO tyre-pressure symbol: tyre cross-section (open U with tread) + exclamation mark */
export const drawTpms = (g: CanvasRenderingContext2D, cx: number, cy: number, s: number, col: string) => {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 9; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(-34, -40); g.bezierCurveTo(-52, -10, -50, 22, -36, 40); g.lineTo(36, 40); g.bezierCurveTo(50, 22, 52, -10, 34, -40); g.stroke();
  for (const x of [-26, -9, 9, 26]) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 52); g.stroke(); }
  g.beginPath(); g.moveTo(0, -24); g.lineTo(0, 14); g.stroke();
  g.beginPath(); g.arc(0, 28, 5.5, 0, 7); g.fill();
  g.restore();
};
const drawWrench = (g: CanvasRenderingContext2D, cx: number, cy: number, s: number, col: string) => {
  g.save(); g.translate(cx, cy); g.rotate(-0.8); g.scale(s, s);
  g.fillStyle = col;
  g.fillRect(-7, -40, 14, 70);
  g.beginPath(); g.arc(0, -44, 18, 0, 7); g.fill();
  g.globalCompositeOperation = "destination-out"; g.fillRect(-6, -66, 12, 24); g.globalCompositeOperation = "source-over";
  g.beginPath(); g.arc(0, 34, 12, 0, 7); g.fill();
  g.restore();
};
const dial = (g: CanvasRenderingContext2D, cx: number, cy: number, r: number, needle: number) => {
  g.fillStyle = "#14161f"; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  g.strokeStyle = "#e9eef6"; g.lineWidth = 4;
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.8 + (i / 10) * Math.PI * 1.4;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); g.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92); g.stroke();
  }
  const a = Math.PI * 0.8 + needle * Math.PI * 1.4;
  g.strokeStyle = "#ff5a3c"; g.lineWidth = 6; g.lineCap = "round";
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * 0.75, cy + Math.sin(a) * r * 0.75); g.stroke();
  g.fillStyle = "#3a3f52"; g.beginPath(); g.arc(cx, cy, r * 0.12, 0, 7); g.fill();
};
/** instrument cluster: two dials; the warning symbols live on their own HDR planes (bloom) */
export const clusterTex = () => ctex("cluster", 1024, 400, (g) => {
  g.fillStyle = "#1d2130"; g.fillRect(0, 0, 1024, 400);
  dial(g, 250, 210, 160, 0.0);
  dial(g, 774, 210, 160, 0.08);
  g.fillStyle = "#2a3044"; g.fillRect(430, 120, 164, 180);
});
export const iconTex = (kind: "tpms" | "wrench") => ctex("icon_" + kind, 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  if (kind === "tpms") drawTpms(g, 128, 122, 1.9, "#ffffff"); else drawWrench(g, 128, 128, 1.9, "#ffffff");
});
/** touchscreen states: 0 home grid, 1 vehicle menu (car highlighted), 2 tyre reset page, 3 done (tick) */
export const screenTex = (state: number) => ctex("screen" + state, 768, 480, (g) => {
  g.fillStyle = "#0f1a2c"; g.fillRect(0, 0, 768, 480);
  const tile = (x: number, y: number, hi: boolean, icon: (cx: number, cy: number) => void) => {
    g.fillStyle = hi ? "#2f7de1" : "#1f2c45"; g.beginPath(); g.roundRect(x, y, 200, 170, 22); g.fill();
    icon(x + 100, y + 85);
  };
  const carIcon = (cx: number, cy: number) => {
    g.fillStyle = "#e9eef6";
    g.beginPath(); g.moveTo(cx - 70, cy + 20); g.lineTo(cx - 62, cy - 8); g.lineTo(cx - 30, cy - 12); g.lineTo(cx - 12, cy - 38); g.lineTo(cx + 34, cy - 38); g.lineTo(cx + 56, cy - 10); g.lineTo(cx + 70, cy - 4); g.lineTo(cx + 70, cy + 20); g.closePath(); g.fill();
    g.fillStyle = "#0f1a2c"; for (const dx of [-38, 40]) { g.beginPath(); g.arc(cx + dx, cy + 22, 15, 0, 7); g.fill(); }
    g.fillStyle = "#e9eef6"; for (const dx of [-38, 40]) { g.beginPath(); g.arc(cx + dx, cy + 22, 8, 0, 7); g.fill(); }
  };
  const note = (cx: number, cy: number) => { g.fillStyle = "#e9eef6"; g.beginPath(); g.arc(cx - 14, cy + 30, 18, 0, 7); g.fill(); g.fillRect(cx, cy - 40, 8, 70); g.fillRect(cx, cy - 40, 38, 12); };
  const phone = (cx: number, cy: number) => { g.strokeStyle = "#e9eef6"; g.lineWidth = 10; g.beginPath(); g.roundRect(cx - 28, cy - 48, 56, 96, 10); g.stroke(); };
  const map = (cx: number, cy: number) => { g.fillStyle = "#e9eef6"; g.beginPath(); g.arc(cx, cy - 12, 30, Math.PI, 0); g.lineTo(cx, cy + 48); g.closePath(); g.fill(); g.fillStyle = "#1f2c45"; g.beginPath(); g.arc(cx, cy - 12, 12, 0, 7); g.fill(); };
  if (state <= 1) {
    tile(48, 50, state === 1, carIcon); tile(284, 50, false, note); tile(520, 50, false, map);
    tile(48, 260, false, phone); tile(284, 260, false, (cx, cy) => drawTpms(g, cx, cy, 0.8, "#e9eef6")); tile(520, 260, false, (cx, cy) => { g.fillStyle = "#e9eef6"; for (let i = 0; i < 3; i++) g.fillRect(cx - 40, cy - 30 + i * 26, 80, 10); });
  } else {
    g.fillStyle = "#1f2c45"; g.beginPath(); g.roundRect(48, 40, 672, 400, 26); g.fill();
    // car seen from above with four tyres
    g.fillStyle = "#e9eef6"; g.beginPath(); g.roundRect(304, 90, 160, 300, 50); g.fill();
    g.fillStyle = "#1f2c45"; g.beginPath(); g.roundRect(324, 150, 120, 70, 16); g.fill(); g.beginPath(); g.roundRect(324, 300, 120, 50, 16); g.fill();
    const tyreCol = state === 3 ? "#38d27a" : "#ffb21a";
    for (const [x, y] of [[270, 120], [470, 120], [270, 300], [470, 300]]) { g.fillStyle = tyreCol; g.beginPath(); g.roundRect(x, y, 28, 70, 8); g.fill(); }
    if (state === 2) { drawTpms(g, 160, 240, 0.9, "#ffb21a"); g.fillStyle = "#2f7de1"; g.beginPath(); g.roundRect(560, 190, 120, 100, 20); g.fill(); drawRefresh(g, 620, 240); }
    else { g.strokeStyle = "#38d27a"; g.lineWidth = 22; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(560, 240); g.lineTo(600, 280); g.lineTo(680, 190); g.stroke(); }
  }
});
const drawRefresh = (g: CanvasRenderingContext2D, cx: number, cy: number) => {
  g.strokeStyle = "#ffffff"; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath(); g.arc(cx, cy, 28, -0.3, Math.PI * 1.5); g.stroke();
  g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(cx + 18, cy - 40); g.lineTo(cx + 40, cy - 24); g.lineTo(cx + 14, cy - 14); g.closePath(); g.fill();
};
/** tyre-pressure sticker on the B-pillar (symbols + unreadable bars, no invented numbers) */
export const stickerTex = () => ctex("sticker", 256, 384, (g) => {
  g.fillStyle = "#f6f3ea"; g.fillRect(0, 0, 256, 384);
  g.strokeStyle = "#2a2a35"; g.lineWidth = 6; g.strokeRect(8, 8, 240, 368);
  g.fillStyle = "#e1a21a"; g.fillRect(8, 8, 240, 60);
  drawTpms(g, 70, 130, 0.65, "#2a2a35");
  g.fillStyle = "#2a2a35";
  for (let i = 0; i < 6; i++) { g.fillRect(120, 104 + i * 40, 110, 12); g.fillRect(28, 210 + i * 26, 70, 8); }
});

export type Car = {
  root: THREE.Group;
  wheels: THREE.Group[];       // spin about local z
  tyres: THREE.Group[];        // squash target (child of wheel pivots, not spun)
  door: THREE.Group;           // driver door, hinge at the front edge
  tpms: THREE.MeshBasicMaterial; wrench: THREE.MeshBasicMaterial; icons: THREE.Mesh[];
  screen: THREE.MeshBasicMaterial; screenTex: THREE.Texture[];
  glass: THREE.Material; body: THREE.MeshPhongMaterial;
};

export const buildCar = (paint = "#e8743b"): Car => {
  const root = new THREE.Group();
  const body = phong(paint, "#ffffff", 60);
  const dark = lamC("#2b2c36", 0.3), trim = lamC("#3a3d4a", 0.3), chrome = phong("#c8ccd6", "#ffffff", 80);
  const glass = twoTone(new THREE.MeshPhongMaterial({ color: "#3d5470", specular: "#cfe3ff", shininess: 90 }), 0.3);
  // ---- body: side profile with two wheel arches, extruded across the width ----
  const s = new THREE.Shape();
  const y0 = 0.3, ar = 0.41;
  s.moveTo(2.0, y0);
  s.lineTo(1.3 + ar, y0); s.absarc(1.3, y0, ar, 0, Math.PI, false);
  s.lineTo(-1.3 + ar, y0); s.absarc(-1.3, y0, ar, 0, Math.PI, false);
  s.lineTo(-2.0, y0); s.lineTo(-2.03, 0.52); s.lineTo(-2.0, 0.98); s.lineTo(-1.86, 1.13); s.lineTo(-1.42, 1.41);
  s.lineTo(0.18, 1.42); s.lineTo(1.0, 0.99); s.lineTo(1.88, 0.87); s.lineTo(2.05, 0.66); s.lineTo(2.05, 0.42); s.closePath();
  const W = 1.6, bev = 0.08;
  const bg = new THREE.ExtrudeGeometry(s, { depth: W, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 4, curveSegments: 18 });
  bg.translate(0, 0, -W / 2);
  const bm = new THREE.Mesh(bg, body); bm.castShadow = true; bm.receiveShadow = true; root.add(bm);
  const side = W / 2 + bev + 0.004;
  // ---- glass: side windows (rear pane on the body; front pane rides on the door), windshield, rear window ----
  const poly = (pts: [number, number][], z: number, mat: THREE.Material, flip: boolean) => {
    const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    const g = new THREE.ShapeGeometry(sh); if (flip) { g.scale(1, 1, -1); g.computeVertexNormals(); g.index && g.setIndex([...g.index.array].reverse() as number[]); }
    g.translate(0, 0, z);
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
  };
  const rearWin: [number, number][] = [[-1.36, 1.07], [-1.3, 1.34], [-0.2, 1.36], [-0.2, 1.07]];
  const frontWin: [number, number][] = [[-0.06, 1.07], [-0.06, 1.36], [0.16, 1.36], [0.86, 1.07]];
  root.add(poly(rearWin, side, glass, false), poly(rearWin, -side, glass, true), poly(frontWin, side, glass, false));
  const slab = (a: [number, number], b: [number, number], inset: number, mat: THREE.Material, off = bev + 0.006) => {
    // a quad across the width on the sloped profile edge from a to b, pushed out along its normal
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = dy / L, ny = -dx / L;
    const sgn = nx * (a[0] + b[0]) / 2 + ny * (a[1] + b[1]) / 2 > 0 ? 1 : -1;
    const o = [nx * off * sgn, ny * off * sgn], hz = W / 2 + bev - inset;
    const geo = new THREE.BufferGeometry();
    const P = [[a[0] + o[0], a[1] + o[1], -hz], [b[0] + o[0], b[1] + o[1], -hz], [b[0] + o[0], b[1] + o[1], hz], [a[0] + o[0], a[1] + o[1], hz]];
    geo.setAttribute("position", new THREE.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap((i) => P[i]), 3));
    geo.computeVertexNormals();
    const n = geo.attributes.normal; if (n.getX(0) * nx * sgn + n.getY(0) * ny * sgn < 0) geo.setIndex([0, 2, 1, 3, 5, 4]);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; return m;
  };
  root.add(slab([1.0, 0.99], [0.22, 1.39], 0.1, glass));       // windshield
  root.add(slab([-1.86, 1.13], [-1.45, 1.39], 0.12, glass));    // rear window
  // ---- lights, grille, bumpers, mirrors, door seams ----
  const box = (x0: number, x1: number, y0b: number, y1: number, z0: number, z1: number, mat: THREE.Material) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0b, z1 - z0), mat);
    m.position.set((x0 + x1) / 2, (y0b + y1) / 2, (z0 + z1) / 2); m.castShadow = true; m.receiveShadow = true; root.add(m); return m;
  };
  const headM = twoTone(new THREE.MeshPhongMaterial({ color: "#f4f6fb", emissive: "#3a3a30", specular: "#ffffff", shininess: 90 }), 0.3);
  const tailM = lamC("#c42a32");
  for (const z of [-0.6, 0.6]) {
    box(1.86, 2.07, 0.74, 0.84, z - 0.2, z + 0.2, headM);
    box(-2.1, -1.98, 0.86, 1.0, z - 0.17, z + 0.17, tailM);
  }
  box(2.06, 2.12, 0.5, 0.66, -0.42, 0.42, dark);                 // grille
  box(2.02, 2.14, 0.32, 0.46, -0.86, 0.86, trim);                // front bumper
  box(-2.14, -2.0, 0.32, 0.5, -0.86, 0.86, trim);                // rear bumper
  { const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.3, 14), chrome); pipe.rotation.z = Math.PI / 2; pipe.position.set(-2.08, 0.27, 0.5); pipe.castShadow = true; root.add(pipe);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.032, 14), new THREE.MeshBasicMaterial({ color: '#141218' })); hole.position.set(-2.232, 0.27, 0.5); hole.rotation.y = -Math.PI / 2; root.add(hole); } // exhaust
  for (const sz of [-1, 1]) box(0.78, 0.96, 1.06, 1.16, sz * (side + 0.02), sz * (side + 0.14), body); // mirrors
  for (const x of [-0.12]) for (const sz of [1]) box(x - 0.012, x + 0.012, 0.42, 1.06, sz * side - 0.01, sz * side + 0.008, dark); // passenger seams
  box(0.94, 0.966, 0.42, 1.0, side - 0.01, side + 0.008, dark);
  // tyre sticker on the driver-side B-pillar (hidden behind the closed door)
  const stick = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.18), new THREE.MeshBasicMaterial({ map: stickerTex(), toneMapped: true }));
  stick.position.set(-0.14, 0.86, -side - 0.002); stick.rotation.y = Math.PI; root.add(stick);
  // ---- driver door: panel + front window, hinge at x = 0.95 ----
  const door = new THREE.Group(); door.position.set(0.95, 0, -side - 0.015);
  const ds = new THREE.Shape([new THREE.Vector2(-1.07, 0.42), new THREE.Vector2(0.0, 0.42), new THREE.Vector2(0.0, 1.07), new THREE.Vector2(-1.07, 1.07)]);
  const dg = new THREE.ExtrudeGeometry(ds, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1 });
  dg.translate(0, 0, -0.04);
  const dm = new THREE.Mesh(dg, body); dm.castShadow = true; dm.receiveShadow = true; door.add(dm);
  const dwin = poly(frontWin.map(([x, y]) => [x - 0.95, y] as [number, number]), -0.045, glass, true); door.add(dwin);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.03), chrome); handle.position.set(-0.85, 0.95, -0.06); door.add(handle);
  root.add(door);
  // ---- wheels ----
  const wheels: THREE.Group[] = [], tyres: THREE.Group[] = [];
  const tyreM = lamC("#2a2830", 0.4), rimM = phong("#cfd3dc", "#ffffff", 70), hubM = lamC("#6d7180");
  for (let i = 0; i < 4; i++) {
    const pivot = new THREE.Group(); pivot.position.set(WHEEL_X[i], WHEEL_R, WHEEL_Z[i] * 1.0); root.add(pivot);
    const tg = new THREE.Group(); pivot.add(tg);
    const spin = new THREE.Group(); tg.add(spin);
    const out = Math.sign(WHEEL_Z[i]);
    const tyre = new THREE.Mesh(new THREE.CylinderGeometry(WHEEL_R, WHEEL_R, 0.22, 32), tyreM); tyre.rotation.x = Math.PI / 2; tyre.castShadow = true; tyre.receiveShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 28), rimM); rim.rotation.x = Math.PI / 2; rim.position.z = out * 0.1;
    spin.add(tyre, rim);
    for (let k = 0; k < 5; k++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.17, 0.03), hubM);
      const a = (k / 5) * Math.PI * 2; sp.position.set(Math.sin(a) * 0.09, Math.cos(a) * 0.09, out * 0.13); sp.rotation.z = -a; spin.add(sp);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), hubM); hub.rotation.x = Math.PI / 2; hub.position.z = out * 0.14; spin.add(hub);
    wheels.push(spin); tyres.push(tg);
  }
  // ---- interior (seen from the driver seat): dashboard, cluster hood + screen, steering wheel, touchscreen ----
  const dashM = lamC("#3b3d4a", 0.6), dashTop = lamC("#4a4c5a", 0.6);
  const dash = box(0.62, 1.05, 0.72, 0.95, -0.78, 0.78, dashM); dash.castShadow = false;
  const top = box(0.62, 1.0, 0.95, 0.98, -0.78, 0.78, dashTop); top.castShadow = false;
  const hood = box(0.68, 0.9, 0.98, 1.16, -0.6, -0.16, dashM); hood.castShadow = false;
  const visor = box(0.6, 0.9, 1.16, 1.2, -0.62, -0.14, dashTop); visor.castShadow = false;
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.133), new THREE.MeshBasicMaterial({ map: clusterTex(), color: new THREE.Color(0.9, 0.9, 0.9) }));
  cl.position.set(0.675, 1.09, -0.38); cl.rotation.y = -Math.PI / 2; cl.rotation.x = 0; root.add(cl);
  const iconM = (k: "tpms" | "wrench", col: THREE.Color) => new THREE.MeshBasicMaterial({ map: iconTex(k), color: col, transparent: true, depthWrite: false, toneMapped: true });
  const tpms = iconM("tpms", new THREE.Color(0, 0, 0)), wrench = iconM("wrench", new THREE.Color(0, 0, 0));
  const ic1 = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.06), tpms); ic1.position.set(0.673, 1.09, -0.38); ic1.rotation.y = -Math.PI / 2; root.add(ic1);
  const ic2 = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.03), wrench); ic2.position.set(0.673, 1.06, -0.336); ic2.rotation.y = -Math.PI / 2; root.add(ic2);
  const sw = new THREE.Group(); sw.position.set(0.45, 0.88, -0.38); sw.rotation.z = -0.35; root.add(sw);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 12, 40), dark); ring.rotation.y = Math.PI / 2; sw.add(ring);
  for (const a of [0, 2.2, -2.2]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.035), dark); sp.rotation.x = a; sp.position.set(0, Math.cos(a) * 0.08, Math.sin(a) * 0.08); sw.add(sp); }
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.22, 10), dark); col.rotation.z = Math.PI / 2 - 0.35; col.position.set(0.56, 0.84, -0.38); root.add(col);
  const scrTex = [0, 1, 2, 3].map(screenTex);
  const screen = new THREE.MeshBasicMaterial({ map: scrTex[0], color: new THREE.Color(1, 1, 1) });
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.1625), screen); sc.position.set(0.66, 1.12, -0.02); sc.rotation.y = -Math.PI / 2 - 0.35; root.add(sc);
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.18, 0.28), dark); bezel.position.set(0.672, 1.12, -0.02); bezel.rotation.y = -0.35; root.add(bezel);
  // seats (simple blocks so the open door shows an interior)
  const seatM = lamC("#2f3140", 0.6);
  for (const z of [-0.38, 0.38]) { box(-0.45, 0.05, 0.42, 0.62, z - 0.24, z + 0.24, seatM); box(-0.5, -0.36, 0.6, 1.2, z - 0.24, z + 0.24, seatM); }
  root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.Material) === glass) m.castShadow = false; });
  void AMBER;
  return { root, wheels, tyres, door, tpms, wrench, icons: [ic1, ic2], screen, screenTex: scrTex, glass, body: body as THREE.MeshPhongMaterial };
};

// The town street for the smoke short: sky + clouds, camera-relative sun frozen per shot (template light rig),
// asphalt road with painted lines, kerbed pavements, painted houses (template house()), the garage, the car.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, tri } from "./build";
import { ctex, cloudHD, grassHD, rng } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx } from "./pool";
import { stage } from "./cast2";
import { FPS, SHOTS, camAt, ShotDef, STATION, GY } from "./story";

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const flagTex = () => ctex("astFlag", 256, 256, (g) => {
  g.fillStyle = "#2a63b0"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#f2d54a"; g.strokeStyle = "#241726"; g.lineWidth = 6;
  const arm = (dx: number, dy: number) => { g.save(); g.translate(128, 128); g.rotate(Math.atan2(dy, dx)); g.beginPath(); g.moveTo(0, -16); g.lineTo(52, -16); g.lineTo(88, -44); g.lineTo(88, 44); g.lineTo(52, 16); g.lineTo(0, 16); g.closePath(); g.fill(); g.stroke(); g.restore(); };
  arm(1, 0); arm(-1, 0); arm(0, 1); arm(0, -1);
  g.beginPath(); g.arc(128, 128, 24, 0, 7); g.fill(); g.stroke();
});
const signTex = () => ctex("sidraSign", 256, 128, (g) => {
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = "#3a2a22"; g.lineWidth = 10; g.strokeRect(5, 5, 246, 118);
  g.fillStyle = "#2f7a3a"; g.font = "900 64px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SIDRA", 128, 66);
});

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunDisc.frustumCulled = false; this.sunDisc.layers.set(NOINK); R.add(this.sunDisc);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(Number((globalThis as any).__SHADOW ?? 1024), Number((globalThis as any).__SHADOW ?? 1024));
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3, d = 520 + (i % 3) * 50;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 120 + (i % 4) * 30; m.position.set(Math.cos(a) * d, 90 + (i % 4) * 34, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK); this.clouds.push(m); R.add(m);
    }
    this.buildValley();
  }

  private buildValley() {
    const R = this.root, b = new Batch(), bm = new Batch();
    const rnd = rng(11);
    const U = (a: number, c: number) => a + (c - a) * rnd();
    const M = (k: string, c: string) => lam(k, () => ({ color: c }));
    const grassM = lam("astGrass", () => ({ map: grassHD(), color: new THREE.Color("#9cc4a2") }));
    const rock = M("astRock", "#8e98ab"), rockD = M("astRockD", "#6d788f"), rockL = M("astRockL", "#aab3c2"), snow = M("astSnow", "#f5f9fd");
    const hillA = M("astHillA", "#5f9f55"), hillB = M("astHillB", "#4b8a4c");
    const leafA = M("astLeafA", "#3f8a4a"), leafB = M("astLeafB", "#4e9b52"), trunk = M("astTrunk", "#5a4a40");
    const apple = M("astApple", "#c8332e");
    const lake = M("astLake", "#33a9bd"), sea = M("astSea", "#2d78bd"), seaD = M("astSeaD", "#26649f");
    const sand = M("astSand", "#eae0c6"), pool = M("astPool", "#52b4c4"), white = M("astWhite", "#f6f3ea");
    const stoneW = M("astStoneW", "#d9d1bd"), stoneD = M("astStoneD", "#bfb7a2"), stoneG = M("astStoneG", "#9a9ca4");
    const dark = M("astDark", "#1c1a24"), roofB = M("astRoofB", "#8a4a45"), roofG = M("astRoofG", "#55525c");
    const wood = M("astWood", "#6b5a52"), woodD = M("astWoodD", "#4d4039"), woodL = M("astWoodL", "#8a7a70");
    const rose = M("astRose", "#d9b8b2"), spire = M("astSpire", "#6f8f86"), gold = M("astGold", "#e8dca0");
    const cream = M("astCream", "#f2e8c8"), blueH = M("astBlueH", "#3b78c2"), redH = M("astRedH", "#d8443a"), tealH = M("astTealH", "#2f9a8a");
    const yellowH = M("astYellowH", "#efe48a"), purpleH = M("astPurpleH", "#7a62b8"), skyH = M("astSkyH", "#6cc0e0"), greenH = M("astGreenH", "#58a35a");
    const redM = M("astRed", "#d8261f"), brownBar = M("astBarrel", "#5f4a40"), ring = M("astRing", "#3a3a44");
    const flagM = lam("astFlagM", () => ({ map: flagTex() }));
    const signM = lam("astSign", () => ({ map: signTex() }));
    const poleM = M("astPole", "#d9d4c6"), fenceM = M("astFence", "#8a6a54");
    const X0 = -140, X1 = 520;
    const Y = new THREE.Vector3(0, 1, 0);
    const rotM = (x: number, y: number, z: number, ry = 0) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
    const cone = (m: THREE.Material, x: number, y: number, z: number, r: number, h: number, seg = 7, rot = 0, tgt: Batch = b) =>
      tgt.add(new THREE.ConeGeometry(r, h, seg), m, new THREE.Matrix4().makeRotationY(rot).setPosition(x, y + h / 2, z));
    const cyl = (m: THREE.Material, x: number, y: number, z: number, r: number, h: number, seg = 14, tgt: Batch = b) =>
      tgt.add(new THREE.CylinderGeometry(r, r, h, seg), m, new THREE.Matrix4().setPosition(x, y + h / 2, z));
    const disc = (m: THREE.Material, x: number, y: number, z: number, rx: number, rz: number, tgt: Batch = b) =>
      tgt.add(new THREE.CircleGeometry(1, 40), m, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2), V(rx, rz, 1)));
    const sph = (m: THREE.Material, x: number, y: number, z: number, r: number, sy = 1, tgt: Batch = b) =>
      tgt.add(new THREE.SphereGeometry(1, 12, 8), m, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion(), V(r, r * sy, r)));
    const arch = (m: THREE.Material, x: number, y: number, z: number, w: number, h: number) => { // round-headed opening facing +z
      b.add(boxGeo(V(x - w / 2, y, z), V(x + w / 2, y + h, z + 0.05)), m);
      b.add(new THREE.CylinderGeometry(w / 2, w / 2, 0.05, 16), m, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, y + h, z + 0.025));
    };
    const tree = (x: number, z: number, s: number, fruit = false) => {
      b.add(boxGeo(V(x - 0.13 * s, 0, z - 0.13 * s), V(x + 0.13 * s, 1.1 * s, z + 0.13 * s)), trunk);
      sph(rnd() < 0.5 ? leafA : leafB, x, 1.9 * s, z, 1.15 * s, 0.9);
      sph(leafB, x + 0.35 * s, 2.35 * s, z - 0.2 * s, 0.8 * s, 0.9);
      if (fruit) for (let i = 0; i < 6; i++) sph(apple, x + U(-0.9, 0.9) * s, (1.7 + U(-0.2, 0.9)) * s, z + 0.95 * s * U(0.2, 0.7), 0.1 * s);
    };
    const hut = (x: number, y: number, z: number, w: number, h: number, d: number, wall: THREE.Material, roof: THREE.Material) => {
      b.add(boxGeo(V(x - w / 2, y, z - d / 2), V(x + w / 2, y + h, z + d / 2)), wall);
      b.add(tri(V(x - w / 2 - 0.2, y + h, z + d / 2 + 0.2), V(x + w / 2 + 0.2, y + h, z + d / 2 + 0.2), V(x, y + h + w * 0.28, z)), roof);
      b.add(quad(V(x - w / 2 - 0.25, y + h - 0.05, z + d / 2 + 0.25), V(x + w / 2 + 0.25, y + h - 0.05, z + d / 2 + 0.25), V(x + w / 2 + 0.25, y + h + w * 0.28, z), V(x - w / 2 - 0.25, y + h + w * 0.28, z), 1, 1), roof);
      b.add(quad(V(x + w / 2 + 0.25, y + h - 0.05, z - d / 2 - 0.25), V(x - w / 2 - 0.25, y + h - 0.05, z - d / 2 - 0.25), V(x - w / 2 - 0.25, y + h + w * 0.28, z), V(x + w / 2 + 0.25, y + h + w * 0.28, z), 1, 1), roof);
      b.add(boxGeo(V(x - 0.3, y, z + d / 2), V(x + 0.3, y + 1.0, z + d / 2 + 0.06)), dark);
    };
    // ---- global: ground, Picos de Europa ridge (no-ink far batch), green hills, scattered trees ----
    b.add(quad(V(X0, GY, 160), V(X1, GY, 160), V(X1, GY, -400), V(X0, GY, -400), 90, 60), grassM);
    for (let x = X0 - 60; x < X1 + 60; x += U(34, 52)) {
      const h = U(70, 125), r = h * U(0.78, 1.0), z = U(-250, -205), rot = U(0, 3);
      cone(rnd() < 0.5 ? rock : rockD, x, 0, z, r, h, 6, rot, bm);
      cone(snow, x, h * 0.575, z, r * 0.4275 * 1.08, h * 0.425 * 1.04, 6, rot, bm);
    }
    for (let x = X0 - 40; x < X1 + 40; x += U(26, 40)) {
      const h = U(40, 70), r = h * U(0.9, 1.2), z = U(-180, -150), rot = U(0, 3);
      cone(rockD, x, 0, z, r, h, 6, rot, bm);
    }
    for (let x = X0 - 40; x < X1 + 40; x += U(26, 38)) {
      const s = U(22, 36), z = U(-135, -105);
      bm.add(new THREE.SphereGeometry(1, 14, 8), rnd() < 0.5 ? hillA : hillB, new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion(), V(s * 1.6, s * 0.7, s)));
    }
    const SX = (i: number) => STATION(i);
    const nearStation = (x: number, z: number) => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].some((i) => Math.abs(x - SX(i)) < 26 && z > -48);
    for (let i = 0; i < 300; i++) { const x = U(X0, X1), z = U(-34, -110); if (!nearStation(x, z)) tree(x, z, U(1.6, 2.8)); }

    // ---- 1: hook, green headland with the Cantabrian sea behind ----
    { const x = SX(1);
      b.add(quad(V(x - 140, 0.02, -30), V(x + 140, 0.02, -30), V(x + 140, 0.02, -150), V(x - 140, 0.02, -150), 1, 1), sea);
      b.add(quad(V(x - 140, 0.03, -62), V(x + 140, 0.03, -62), V(x + 140, 0.03, -150), V(x - 140, 0.03, -150), 1, 1), seaD);
      for (let i = 0; i < 7; i++) tree(x + U(-22, 22), U(-24, -30), U(1.4, 2.0));
      // cliff edge: a slab of rock the sea hits
      b.add(boxGeo(V(x - 40, 0, -34), V(x + 40, 2.2, -28)), rockL);
    }
    // ---- 2: Covadonga: rock wall with the Santa Cueva, waterfall, basilica on the hill ----
    { const x = SX(2);
      b.add(boxGeo(V(x - 20, 0, -10), V(x + 20, 17, -7)), rock);
      b.add(boxGeo(V(x - 22, 0, -12), V(x - 12, 22, -6)), rockD);
      b.add(boxGeo(V(x + 12, 0, -12), V(x + 22, 21, -6)), rockD);
      b.add(boxGeo(V(x - 9, 14, -8), V(x + 3, 21, -5)), rockL);
      arch(dark, x, 0, -6.95, 4.4, 4.6);
      b.add(boxGeo(V(x - 0.7, 0, -6.7), V(x + 0.7, 1.1, -6.2)), white);                     // altar
      b.add(boxGeo(V(x - 0.25, 1.1, -6.6), V(x + 0.25, 2.5, -6.3)), M("astVirgin", "#6aa0e0")); // the Virgin's blue mantle
      sph(M("astVirginH", "#f1cfae"), x, 2.7, -6.45, 0.16);
      b.add(quad(V(x + 3.2, 0.05, -6.9), V(x + 4.4, 0.05, -6.9), V(x + 4.2, 16.8, -6.9), V(x + 3.4, 16.8, -6.9), 1, 1), white); // waterfall
      b.add(boxGeo(V(x + 2.6, 0, -6.9), V(x + 5.0, 0.5, -5.2)), M("astSplash", "#cfeaf5"));
      const bx = x - 22, bz = -46;
      b.add(boxGeo(V(bx - 7, 0, bz - 4), V(bx + 7, 9, bz + 4)), rose);
      b.add(boxGeo(V(bx - 9, 0, bz - 3), V(bx - 5.4, 20, bz + 3)), rose); b.add(boxGeo(V(bx + 5.4, 0, bz - 3), V(bx + 9, 20, bz + 3)), rose);
      cone(spire, bx - 7.2, 20, bz, 3.1, 8, 4, Math.PI / 4); cone(spire, bx + 7.2, 20, bz, 3.1, 8, 4, Math.PI / 4);
      sph(spire, bx, 9, bz, 3.6, 0.8);
      arch(dark, bx, 0, bz + 4.02, 3.2, 4.4);
      b.add(boxGeo(V(bx - 14, 0, bz - 4), V(bx + 14, 0.5, bz + 14)), stoneD);
      for (let i = 0; i < 10; i++) tree(x + U(-26, 28), U(-12, -26), U(1.4, 2.4));
    }
    // ---- 3: Lagos de Covadonga: two glacial lakes under limestone peaks ----
    { const x = SX(3);
      disc(lake, x - 1, 0.03, -16, 14, 8); disc(lake, x + 17, 0.03, -27, 10, 6.5);
      disc(M("astLakeR", "#b8e2ea"), x - 1, 0.025, -16, 14.7, 8.7); disc(M("astLakeR2", "#b8e2ea"), x + 17, 0.025, -27, 10.7, 7.0);
      const pk = (px: number, pz: number, h: number, r: number, sn: boolean) => { cone(rockL, px, 0, pz, r, h, 6, U(0, 3)); if (sn) cone(snow, px, h * 0.64, pz, r * 0.36 * 1.08, h * 0.36 * 1.04, 6, 0); };
      pk(x - 20, -46, 34, 20, false); pk(x + 1, -50, 46, 22, true); pk(x + 22, -48, 38, 20, false); pk(x + 40, -52, 42, 22, true); pk(x - 40, -50, 30, 18, false);
      for (let i = 0; i < 14; i++) { const px = x + U(-34, 36), pz = U(-34, -50); sph(i % 2 ? hillA : hillB, px, 0, pz, U(5, 9), 0.55); }
      for (let i = 0; i < 4; i++) { // cows by the shore
        const cx = x + [-3.4, 3.2, -5.5, 5.6][i], cz = -5.5 - i * 0.7, ry = U(-0.6, 0.6);
        b.add(boxGeo(V(-0.9, 0.5, -0.35), V(0.9, 1.4, 0.35)), i % 2 ? white : M("astCowD", "#4a4046"), rotM(cx, 0, cz, ry));
        b.add(boxGeo(V(0.8, 0.9, -0.22), V(1.3, 1.45, 0.22)), white, rotM(cx, 0, cz, ry));
        for (const [lx, lz] of [[-0.6, -0.25], [0.6, -0.25], [-0.6, 0.15], [0.6, 0.15]]) b.add(boxGeo(V(lx, 0, lz), V(lx + 0.12, 0.55, lz + 0.12)), M("astCowL", "#4a4046"), rotM(cx, 0, cz, ry));
      }
      b.add(boxGeo(V(x + 5, 0, -9.4), V(x + 5.1, 1.0, -9.3)), fenceM);
    }
    // ---- 4: Ruta del Cares: path cut in the rock wall, canal, tunnel, far canyon wall ----
    { const x = SX(4);
      b.add(boxGeo(V(x - 26, 0, -3.6), V(x + 26, 15, -1.2)), rockL);
      for (let y = 2.2; y < 15; y += 2.2) b.add(boxGeo(V(x - 26, y, -1.25), V(x + 26, y + 0.35, -1.05)), rockD); // strata
      b.add(boxGeo(V(x - 26, 0, -1.4), V(x + 26, 0.35, 2.2)), M("astPath", "#bdb5a5"));
      b.add(boxGeo(V(x - 26, 0.35, -1.4), V(x + 26, 0.85, -0.4)), stoneG);                  // canal lip
      b.add(boxGeo(V(x - 26, 0.85, -1.2), V(x + 26, 0.9, -0.6)), M("astCanal", "#7fc6d8"));  // canal water
      arch(dark, x + 2.4, 0.35, -1.18, 2.6, 3.2);
      b.add(boxGeo(V(x - 26, 0, -4), V(x - 22, 70, -60)), rockD); b.add(boxGeo(V(x + 22, 0, -4), V(x + 26, 70, -60)), rockD);
      b.add(boxGeo(V(x - 26, 0, -60), V(x + 26, 80, -64)), rock);
      cone(rockL, x - 6, 15, -18, 12, 26, 6); cone(snow, x - 6, 33.6, -18, 4.7, 7.6, 6); cone(rockD, x + 10, 15, -24, 14, 34, 6);
      for (let i = 0; i < 5; i++) tree(x + U(-18, 18), U(-48, -58), U(2, 3));
    }
    // ---- 5: Gulpiyuri: sand ring + turquoise pool in a meadow, limestone ring, sea behind ----
    { const x = SX(5);
      b.add(quad(V(x - 140, 0.02, -26), V(x + 140, 0.02, -26), V(x + 140, 0.02, -150), V(x - 140, 0.02, -150), 1, 1), sea);
      disc(sand, x + 0.4, 0.03, -5.4, 5.6, 4.2); disc(pool, x + 0.4, 0.04, -5.5, 4.0, 2.8); disc(M("astPoolD", "#3d9fb4"), x + 0.4, 0.045, -5.5, 2.3, 1.5);
      for (let a = 0; a < 16; a++) { const t = (a / 16) * Math.PI * 2; if (Math.sin(t) > 0.4 && Math.cos(t) < 0.3) { /* open to the camera */ }
        const rx = x + 0.4 + Math.cos(t) * 6.4, rz = -4.9 - Math.abs(Math.sin(t)) * 5.2 - 1.2;
        if (Math.sin(t) < 0.2) cyl(a % 2 ? rockL : stoneG, rx, 0, rz, U(0.9, 1.6), U(1.4, 3.2), 6); }
      b.add(boxGeo(V(x - 60, 0, -22), V(x + 60, 3.6, -16)), rockL);
      b.add(boxGeo(V(x - 60, 3.6, -22), V(x + 60, 4.0, -16)), hillA);
      for (let i = 0; i < 7; i++) tree(x + U(-22, 22), U(-12, -15), U(1.3, 2));
    }
    // ---- 6: Oviedo: Santa María del Naranco (two-storey stone hall with arcades), San Miguel de Lillo, Mount Naranco ----
    { const x = SX(6);
      sph(hillA, x + 6, 0, -70, 40, 0.55); sph(hillB, x - 20, 0, -80, 34, 0.5);
      b.add(boxGeo(V(x - 14, 0, -26), V(x + 14, 1.0, -8)), stoneD);
      const bx = x, bz = -19.5;
      b.add(boxGeo(V(bx - 6, 1.0, bz - 3.6), V(bx + 6, 4.4, bz + 3.6)), stoneW);
      b.add(boxGeo(V(bx - 6.2, 4.4, bz - 3.7), V(bx + 6.2, 4.6, bz + 3.7)), stoneD);
      b.add(boxGeo(V(bx - 5.4, 4.6, bz - 3.0), V(bx + 5.4, 7.6, bz + 3.0)), stoneW);
      for (const ax of [-3.6, 0, 3.6]) { arch(dark, bx + ax, 4.6, bz + 3.02, 1.8, 1.9); b.add(boxGeo(V(bx + ax + 0.9, 4.6, bz + 3.02), V(bx + ax + 1.15, 7.0, bz + 3.1)), stoneD); }
      for (const ax of [-3.6, 0, 3.6]) arch(dark, bx + ax, 1.1, bz + 3.62, 1.2, 1.7);
      b.add(tri(V(bx - 5.9, 7.6, bz + 3.3), V(bx + 5.9, 7.6, bz + 3.3), V(bx, 9.6, bz)), stoneW);
      b.add(quad(V(bx - 6.1, 7.55, bz + 3.4), V(bx + 6.1, 7.55, bz + 3.4), V(bx + 6.1, 9.7, bz), V(bx - 6.1, 9.7, bz), 1, 1), roofB);
      b.add(quad(V(bx + 6.1, 7.55, bz - 3.4), V(bx - 6.1, 7.55, bz - 3.4), V(bx - 6.1, 9.7, bz), V(bx + 6.1, 9.7, bz), 1, 1), roofB);
      for (let i = 0; i < 5; i++) b.add(boxGeo(V(bx - 1.3, i * 0.2, bz + 3.6 + 0.5 - i * 0.1), V(bx + 1.3, i * 0.2 + 0.2, bz + 3.6 + 1.6)), stoneD);
      const lx = x + 15, lz = -26;
      b.add(boxGeo(V(lx - 3, 0, lz - 3), V(lx + 3, 5.4, lz + 3)), stoneW);
      b.add(quad(V(lx - 3.4, 5.3, lz + 3.4), V(lx + 3.4, 5.3, lz + 3.4), V(lx + 3.4, 7.4, lz), V(lx - 3.4, 7.4, lz), 1, 1), roofB);
      b.add(quad(V(lx + 3.4, 5.3, lz - 3.4), V(lx - 3.4, 5.3, lz - 3.4), V(lx - 3.4, 7.4, lz), V(lx + 3.4, 7.4, lz), 1, 1), roofB);
      arch(dark, lx, 0, lz + 3.02, 1.5, 2.6);
      for (let i = 0; i < 9; i++) tree(x + U(-26, 26), U(-20, -34), U(1.7, 2.6));
    }
    // ---- 7: Cudillero: colour houses stacked on a steep slope over the harbour, lighthouse ----
    { const x = SX(7);
      b.add(quad(V(x - 30, 0.03, 3.6), V(x + 30, 0.03, 3.6), V(x + 30, 0.03, -2.8), V(x - 30, 0.03, -2.8), 1, 1), stoneG);        // quay
      b.add(quad(V(x - 30, 0.02, -2.8), V(x + 30, 0.02, -2.8), V(x + 30, 0.02, -10.5), V(x - 30, 0.02, -10.5), 1, 1), M("astHarb", "#3f9fc0")); // harbour water
      const slopeY = (z: number) => Math.max(0, (-10.5 - z) * 0.85);
      b.add(quad(V(x - 36, 0, -10.5), V(x + 36, 0, -10.5), V(x + 36, slopeY(-48), -48), V(x - 36, slopeY(-48), -48), 12, 6), grassM);
      const cols = [blueH, redH, cream, tealH, yellowH, purpleH, skyH, greenH, white];
      for (let row = 0; row < 6; row++) {
        const z = -12.5 - row * 4.0, n = 9 + row;
        for (let k = 0; k < n; k++) {
          const hx = x - 24 + (48 / n) * (k + 0.5) + U(-0.5, 0.5), w = U(2.8, 3.6), h = U(2.4, 3.2), c = cols[Math.floor(rnd() * cols.length)];
          if (Math.abs(hx - x) > 23) continue;
          hut(hx, slopeY(z) - 0.2, z, w, h, 2.4, c, rnd() < 0.5 ? roofG : roofB);
          if (rnd() < 0.5) b.add(boxGeo(V(hx - 0.4, slopeY(z) + 0.4, z + 1.5), V(hx + 0.4, slopeY(z) + 1.5, z + 1.56)), dark);
        }
      }
      for (let i = 0; i < 4; i++) { // boats
        const bx = x - 10 + i * 7 + U(-1, 1), bz = -6 + U(-1, 1);
        b.add(boxGeo(V(-1.4, 0.0, -0.6), V(1.4, 0.7, 0.6)), [white, blueH, redH, cream][i], rotM(bx, 0.05, bz, U(-0.2, 0.2)));
        b.add(boxGeo(V(-0.04, 0.7, -0.04), V(0.04, 2.8, 0.04)), woodL, rotM(bx, 0.05, bz));
      }
      const lx = x - 31, lz = -20;
      b.add(boxGeo(V(lx - 3, 0, lz - 3), V(lx + 3, slopeY(lz) + 1, lz + 3)), rockL);
      cyl(white, lx, slopeY(lz) + 1, lz, 1.5, 9, 10); cyl(redM, lx, slopeY(lz) + 10, lz, 1.7, 1.2, 10); cone(redM, lx, slopeY(lz) + 11.2, lz, 1.8, 1.8, 10);
    }
    // ---- 8: sidrería: wooden deck, barrels, apple orchard, white inn with green door ----
    { const x = SX(8);
      b.add(boxGeo(V(x - 9, 0, -3), V(x + 9, 0.3, 3.4)), woodL);
      for (let i = 0; i < 4; i++) { const bx = x - 4.8 + i * 1.5; cyl(brownBar, bx, 0.3, -2.0, 0.55, 1.1, 12); cyl(ring, bx, 0.62, -2.0, 0.57, 0.07, 12); cyl(ring, bx, 1.0, -2.0, 0.57, 0.07, 12); }
      b.add(boxGeo(V(x + 3.0, 0.3, -2.2), V(x + 5.6, 1.2, -1.0)), woodD);            // bar counter
      for (const bx of [x + 3.6, x + 4.3, x + 5.0]) cyl(M("astBottle", "#2f6a3a"), bx, 1.2, -1.6, 0.09, 0.42, 8);
      b.add(boxGeo(V(x - 9, 0, -9), V(x + 9, 7.0, -3.2)), white);                     // inn
      for (let y = 2.0; y < 7.0; y += 2.4) b.add(boxGeo(V(x - 9, y, -3.2), V(x + 9, y + 0.18, -3.1)), woodD);
      for (let k = 0; k < 7; k++) b.add(boxGeo(V(x - 8.8 + k * 2.6, 0, -3.2), V(x - 8.6 + k * 2.6, 7.0, -3.1)), woodD);
      b.add(quad(V(x - 10, 6.8, -2.4), V(x + 10, 6.8, -2.4), V(x + 10, 9.6, -6.2), V(x - 10, 9.6, -6.2), 1, 1), roofB);
      b.add(tri(V(x - 9, 7.0, -3.2), V(x + 9, 7.0, -3.2), V(x, 9.6, -6.2)), white);
      arch(M("astDoorG", "#2f6a3a"), x - 3.0, 0, -3.1, 1.8, 2.4);
      for (const wx of [x - 6.5, x - 0.2, x + 2.8, x + 6.2]) { b.add(boxGeo(V(wx - 0.6, 3.6, -3.1), V(wx + 0.6, 5.2, -3.0)), M("astWinG", "#3a5a86")); b.add(boxGeo(V(wx - 1.0, 3.6, -3.1), V(wx - 0.62, 5.2, -3.0)), M("astShutG", "#2f6a3a")); b.add(boxGeo(V(wx + 0.62, 3.6, -3.1), V(wx + 1.0, 5.2, -3.0)), M("astShutG2", "#2f6a3a")); }
      b.add(quad(V(x + 0.3, 6.2, -2.95), V(x + 4.3, 6.2, -2.95), V(x + 4.3, 7.6, -2.95), V(x + 0.3, 7.6, -2.95), 1, 1), signM);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) tree(x - 22 + k * 5.4 + (r % 2) * 2.5, -16 - r * 6, 1.9, true);
    }
    // ---- 9: hórreo (granary on stone stilts), clifftop, sea ----
    { const x = SX(9);
      b.add(quad(V(x - 140, 0.02, -34), V(x + 140, 0.02, -34), V(x + 140, 0.02, -150), V(x - 140, 0.02, -150), 1, 1), sea);
      b.add(boxGeo(V(x - 70, 0, -40), V(x + 70, 2.6, -30)), rockL);
      const hr = (hx: number, hz: number, s: number) => {
        for (const [px, pz] of [[-1.7, -0.9], [1.7, -0.9], [-1.7, 0.9], [1.7, 0.9]]) { b.add(boxGeo(V(hx + px * s - 0.3 * s, 0, hz + pz * s - 0.3 * s), V(hx + px * s + 0.3 * s, 1.1 * s, hz + pz * s + 0.3 * s)), stoneG); b.add(boxGeo(V(hx + px * s - 0.5 * s, 1.1 * s, hz + pz * s - 0.5 * s), V(hx + px * s + 0.5 * s, 1.25 * s, hz + pz * s + 0.5 * s)), stoneD); }
        b.add(boxGeo(V(hx - 2.3 * s, 1.25 * s, hz - 1.5 * s), V(hx + 2.3 * s, 3.5 * s, hz + 1.5 * s)), wood);
        for (let k = 0; k < 11; k++) b.add(boxGeo(V(hx - 2.25 * s + k * 0.42 * s, 1.25 * s, hz + 1.5 * s), V(hx - 2.2 * s + k * 0.42 * s, 3.5 * s, hz + 1.56 * s)), woodD);
        b.add(tri(V(hx - 2.6 * s, 3.5 * s, hz + 1.8 * s), V(hx + 2.6 * s, 3.5 * s, hz + 1.8 * s), V(hx, 5.0 * s, hz)), wood);
        b.add(quad(V(hx - 2.7 * s, 3.45 * s, hz + 1.9 * s), V(hx + 2.7 * s, 3.45 * s, hz + 1.9 * s), V(hx + 2.7 * s, 5.05 * s, hz), V(hx - 2.7 * s, 5.05 * s, hz), 1, 1), roofB);
        b.add(quad(V(hx + 2.7 * s, 3.45 * s, hz - 1.9 * s), V(hx - 2.7 * s, 3.45 * s, hz - 1.9 * s), V(hx - 2.7 * s, 5.05 * s, hz), V(hx + 2.7 * s, 5.05 * s, hz), 1, 1), roofB);
        b.add(boxGeo(V(hx - 0.05, 5.0 * s, hz - 0.05), V(hx + 0.05, 5.7 * s, hz + 0.05)), woodD); b.add(boxGeo(V(hx - 0.3, 5.35 * s, hz - 0.05), V(hx + 0.3, 5.43 * s, hz + 0.05)), woodD);
      };
      hr(x + 0.2, -7, 1.1); hr(x + 15, -14, 1.2); hr(x - 14, -12, 1.1);
      for (let i = 0; i < 6; i++) tree(x + U(-26, 26), U(-14, -24), U(1.4, 2.2));
      for (let i = 0; i < 6; i++) { const sx = x + U(-8, 8), sz = U(-3, -9); b.add(boxGeo(V(-0.45, 0.3, -0.25), V(0.45, 0.85, 0.25)), white, rotM(sx, 0, sz, U(-1, 1))); }
    }
    // ---- 10: viewpoint: Asturias flag on a pole, wooden rail, Picos behind ----
    { const x = SX(10), fx = x + 4.2, fz = -3.2;
      b.add(boxGeo(V(fx - 0.06, 0, fz - 0.06), V(fx + 0.06, 6.6, fz + 0.06)), poleM);
      b.add(quad(V(fx + 0.06, 4.0, fz), V(fx + 2.6, 4.0, fz), V(fx + 2.6, 6.5, fz), V(fx + 0.06, 6.5, fz), 1, 1), flagM);
      b.add(quad(V(fx + 2.6, 4.0, fz - 0.01), V(fx + 0.06, 4.0, fz - 0.01), V(fx + 0.06, 6.5, fz - 0.01), V(fx + 2.6, 6.5, fz - 0.01), 1, 1), flagM);
      for (let i = 0; i < 12; i++) b.add(boxGeo(V(x - 12 + i * 2.0 - 0.07, 0, -8), V(x - 12 + i * 2.0 + 0.07, 1.0, -7.86)), fenceM);
      b.add(boxGeo(V(x - 12, 0.85, -8.0), V(x + 12, 0.93, -7.9)), fenceM);
      const pk = (px: number, pz: number, h: number, r: number, sn: boolean) => { cone(rockL, px, 0, pz, r, h, 6, U(0, 3)); if (sn) cone(snow, px, h * 0.64, pz, r * 0.36 * 1.08, h * 0.36 * 1.04, 6, 0); };
      pk(x - 24, -62, 36, 24, true); pk(x, -70, 48, 28, true); pk(x + 26, -64, 40, 24, false); pk(x + 48, -66, 34, 22, true);
      for (let i = 0; i < 12; i++) sph(i % 2 ? hillA : hillB, x + U(-40, 44), 0, U(-36, -52), U(5, 9), 0.55);
      for (let i = 0; i < 8; i++) tree(x + U(-24, 24), U(-14, -28), U(1.5, 2.4));
    }
    b.build(R);
    const far = new THREE.Group(); bm.build(far, false); far.traverse((o) => { o.layers.set(NOINK); (o as THREE.Mesh).receiveShadow = false; (o as THREE.Mesh).castShadow = false; }); R.add(far);
    void Y;
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) { const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1; fx += x / n; fz += z / n; }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.3 + 6, 8, 40);
    this.sun.position.copy(focus).addScaledVector(sunDir, 150); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 320; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    this.sunDisc.visible = s.light === "golden";
    if (this.sunDisc.visible) { this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 800); this.sunDisc.scale.setScalar(2 * 800 * Math.tan(THREE.MathUtils.degToRad(1.7))); }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i]; m.lookAt(cam.position.x, m.position.y, cam.position.z);
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[s.light][i % 4];
    }
    // ---- cast + effects ----
    const st = stage(id, t);
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.0, p.z), 2.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
      a.mesh.scale.setScalar(p.scale ?? 1);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true; e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}

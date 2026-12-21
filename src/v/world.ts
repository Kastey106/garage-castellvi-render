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
const flagTex = () => ctex("swissFlag", 256, 256, (g) => {
  g.fillStyle = "#d8261f"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#ffffff"; g.fillRect(104, 52, 48, 152); g.fillRect(52, 104, 152, 48);
});
const signTex = () => ctex("knifeSign", 256, 256, (g) => {
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#3a2a22"; g.lineWidth = 14; g.strokeRect(7, 7, 242, 242);
  g.save(); g.translate(128, 128); g.rotate(-0.5);
  g.fillStyle = "#c9d0d8"; g.strokeStyle = "#241726"; g.lineWidth = 8;
  g.beginPath(); g.moveTo(-86, -10); g.lineTo(40, -10); g.quadraticCurveTo(86, -6, 92, 12); g.lineTo(-86, 12); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#d8261f"; g.beginPath(); g.roundRect(-110, 6, 130, 44, 18); g.fill(); g.stroke();
  g.restore();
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
    const rnd = rng(7);
    const U = (a: number, c: number) => a + (c - a) * rnd();
    const M = (k: string, c: string) => lam(k, () => ({ color: c }));
    const grassM = lam("alpGrass", () => ({ map: grassHD() }));
    const road = M("alpRoad", "#cfc9bc"), roadEdge = M("alpRoadEdge", "#a9a496");
    const rock = M("alpRock", "#7f8da6"), rockD = M("alpRockD", "#65738f"), snow = M("alpSnow", "#f5f9fd");
    const hillA = M("alpHillA", "#5d9a50"), hillB = M("alpHillB", "#4a8749");
    const pineM = M("alpPine", "#2f6b47"), pineM2 = M("alpPine2", "#3a7c52"), trunk = M("alpTrunk", "#5a4034");
    const lake = M("alpLake", "#58a0d4");
    const wood = M("alpWood", "#6b5a52"), woodD = M("alpWoodD", "#4d4039"), plaster = M("alpPlaster", "#efe9dc");
    const roofM = M("alpRoof", "#55525c"), glass = M("alpGlass", "#3a5a86"), frame = M("alpFrame", "#f4f1e8");
    const shut = M("alpShut", "#3f7a52"), shutR = M("alpShutR", "#c8403a"), flowerR = M("alpFlowR", "#d8443a"), stone = M("alpStone", "#9a9ca4");
    const door = M("alpDoor", "#4a3a34"), fenceM = M("alpFence", "#8a6a54"), poleM = M("alpPole", "#d9d4c6");
    const flagM = lam("alpFlag", () => ({ map: flagTex() }));
    const signM = lam("alpSign", () => ({ map: signTex() }));
    const X0 = -120, X1 = 620;
    // ground, lake, gravel road
    b.add(quad(V(X0, GY, 160), V(X1, GY, 160), V(X1, GY, -400), V(X0, GY, -400), 90, 60), grassM);
    b.add(quad(V(X0, 0.02, -60), V(X1, 0.02, -60), V(X1, 0.02, -118), V(X0, 0.02, -118), 1, 1), lake);
    b.add(quad(V(X0, 0.03, 3.4), V(X1, 0.03, 3.4), V(X1, 0.03, -3.0), V(X0, 0.03, -3.0), 1, 1), road);
    b.add(quad(V(X0, 0.035, 3.4), V(X1, 0.035, 3.4), V(X1, 0.035, 3.1), V(X0, 0.035, 3.1), 1, 1), roadEdge);
    b.add(quad(V(X0, 0.035, -2.7), V(X1, 0.035, -2.7), V(X1, 0.035, -3.0), V(X0, 0.035, -3.0), 1, 1), roadEdge);
    const cone = (m: THREE.Material, x: number, y: number, z: number, r: number, h: number, seg = 7, rot = 0, tgt: Batch = b) =>
      tgt.add(new THREE.ConeGeometry(r, h, seg), m, new THREE.Matrix4().makeRotationY(rot).setPosition(x, y + h / 2, z));
    // alps: far ridge of rocky peaks with snow caps, then green foothills
    for (let x = X0 - 60; x < X1 + 60; x += U(34, 52)) {
      const h = U(70, 125), r = h * U(0.78, 1.0), z = U(-250, -205), rot = U(0, 3);
      cone(rnd() < 0.5 ? rock : rockD, x, 0, z, r, h, 6, rot, bm);
      cone(snow, x, h * 0.575, z, r * 0.4275 * 1.08, h * 0.425 * 1.04, 6, rot, bm);
    }
    for (let x = X0 - 40; x < X1 + 40; x += U(26, 40)) {
      const h = U(40, 70), r = h * U(0.9, 1.2), z = U(-180, -150), rot = U(0, 3);
      cone(rockD, x, 0, z, r, h, 6, rot, bm);
      if (h > 52) cone(snow, x, h * 0.715, z, r * 0.285 * 1.08, h * 0.285 * 1.04, 6, rot, bm);
    }
    for (let x = X0 - 40; x < X1 + 40; x += U(30, 44)) {
      const s = U(20, 34), z = U(-135, -118);
      bm.add(new THREE.SphereGeometry(1, 14, 8), rnd() < 0.5 ? hillA : hillB, new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion(), V(s * 1.6, s * 0.7, s)));
    }
    // pines (meadow edges, hillsides)
    const pine = (x: number, z: number, s: number) => {
      b.add(boxGeo(V(x - 0.12 * s, 0, z - 0.12 * s), V(x + 0.12 * s, 0.9 * s, z + 0.12 * s)), trunk);
      cone(pineM, x, 0.7 * s, z, 1.25 * s, 2.4 * s, 7);
      cone(pineM2, x, 2.1 * s, z, 0.95 * s, 2.1 * s, 7);
      cone(pineM, x, 3.4 * s, z, 0.62 * s, 1.8 * s, 7);
    };
    for (let i = 0; i < 260; i++) { const x = U(X0, X1), z = U(-30, -118); if (z > -52 && z < -45) continue; pine(x, z, U(1.4, 2.6)); }
    for (let i = 0; i < 70; i++) pine(U(X0, X1), U(-8.5, -5.0), U(0.9, 1.5));
    // fence along the road
    for (let x = X0; x < X1; x += 2.2) b.add(boxGeo(V(x - 0.07, 0, -4.0), V(x + 0.07, 1.0, -3.86)), fenceM);
    b.add(boxGeo(V(X0, 0.62, -4.0), V(X1, 0.7, -3.9)), fenceM);
    b.add(boxGeo(V(X0, 0.88, -4.0), V(X1, 0.96, -3.9)), fenceM);
    // chalets
    const chalet = (cx: number, cz: number, yaw: number, w: number, d: number, big = false) => {
      const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(cx, 0, cz), hw = w / 2, hd = d / 2, h1 = 1.4, h2 = big ? 4.1 : 3.4;
      b.add(boxGeo(V(-hw, 0, -hd), V(hw, h1, hd)), plaster, m);
      b.add(boxGeo(V(-hw, h1, -hd), V(hw, h2, hd)), wood, m);
      for (let y = h1 + 0.5; y < h2; y += 0.5) b.add(boxGeo(V(-hw - 0.03, y, -hd - 0.03), V(hw + 0.03, y + 0.05, hd + 0.03)), woodD, m);
      const rh = d * 0.28, o = 1.0;
      b.add(tri(V(-hw, h2, hd), V(hw, h2, hd), V(0, h2 + rh, hd)), wood, m);
      b.add(tri(V(hw, h2, -hd), V(-hw, h2, -hd), V(0, h2 + rh, -hd)), wood, m);
      b.add(quad(V(-hw - o, h2 - 0.2, hd + o), V(hw + o, h2 - 0.2, hd + o), V(hw + o, h2 + rh + 0.1, 0), V(-hw - o, h2 + rh + 0.1, 0), 1, 1), roofM, m);
      b.add(quad(V(hw + o, h2 - 0.2, -hd - o), V(-hw - o, h2 - 0.2, -hd - o), V(-hw - o, h2 + rh + 0.1, 0), V(hw + o, h2 + rh + 0.1, 0), 1, 1), roofM, m);
      b.add(boxGeo(V(hw * 0.45, h2, -hd * 0.3), V(hw * 0.45 + 0.7, h2 + rh + 1.3, -hd * 0.3 + 0.7)), stone, m);
      const n = Math.max(2, Math.round(w / 2.6));
      for (let i = 0; i < n; i++) {
        const wx = -hw + (w * (i + 0.5)) / n;
        for (const [wy, upper] of [[h1 + 0.75, true], [0.3, false]] as const) {
          if (!upper && (i === Math.floor(n / 2))) continue;
          const y0 = upper ? wy : h1 - 1.05, y1 = y0 + 0.95;
          b.add(boxGeo(V(wx - 0.5, y0 - 0.06, hd), V(wx + 0.5, y1 + 0.06, hd + 0.06)), frame, m);
          b.add(boxGeo(V(wx - 0.42, y0, hd + 0.06), V(wx + 0.42, y1, hd + 0.1)), glass, m);
          b.add(boxGeo(V(wx - 0.86, y0, hd + 0.02), V(wx - 0.54, y1, hd + 0.07)), (i + (upper ? 1 : 0)) % 2 ? shut : shutR, m);
          b.add(boxGeo(V(wx + 0.54, y0, hd + 0.02), V(wx + 0.86, y1, hd + 0.07)), (i + (upper ? 1 : 0)) % 2 ? shut : shutR, m);
          if (upper) b.add(boxGeo(V(wx - 0.55, y0 - 0.28, hd + 0.06), V(wx + 0.55, y0 - 0.02, hd + 0.4)), flowerR, m);
        }
      }
      b.add(boxGeo(V(-0.55, 0, hd), V(0.55, 1.95, hd + 0.08)), door, m);
      b.add(boxGeo(V(-hw - 0.2, h1 + 0.02, hd), V(hw + 0.2, h1 + 0.12, hd + 1.1)), woodD, m); // balcony floor
      b.add(boxGeo(V(-hw - 0.2, h1 + 0.9, hd + 1.0), V(hw + 0.2, h1 + 1.0, hd + 1.1)), woodD, m);
      for (let x = -hw; x <= hw; x += 0.6) b.add(boxGeo(V(x - 0.03, h1 + 0.12, hd + 1.02), V(x + 0.03, h1 + 0.9, hd + 1.08)), woodD, m);
    };
    for (let x = -50; x < 560; x += U(15, 21)) chalet(x + U(-3, 3), U(-22, -10), U(-0.22, 0.22), U(6.8, 9), U(5.6, 7));
    chalet(STATION(2) + 4.5, -9.5, 0, 10.5, 7.5, true);                // Karl's workshop (shot 2 backdrop)
    b.add(boxGeo(V(STATION(2) + 1.15, 1.6, -5.8), V(STATION(2) + 1.25, 3.0, -5.7)), poleM); // sign post
    b.add(quad(V(STATION(2) + 0.6, 1.9, -5.7), V(STATION(2) + 1.8, 1.9, -5.7), V(STATION(2) + 1.8, 3.0, -5.7), V(STATION(2) + 0.6, 3.0, -5.7), 1, 1), signM);
    // Swiss flags
    for (const st of [3, 4, 6, 8, 11]) {
      const fx = STATION(st) + 3.4, fz = -5.4;
      b.add(boxGeo(V(fx - 0.06, 0, fz - 0.06), V(fx + 0.06, 6.2, fz + 0.06)), poleM);
      b.add(quad(V(fx + 0.06, 4.2, fz), V(fx + 2.1, 4.2, fz), V(fx + 2.1, 6.1, fz), V(fx + 0.06, 6.1, fz), 1, 1), flagM);
      b.add(quad(V(fx + 2.1, 4.2, fz - 0.01), V(fx + 0.06, 4.2, fz - 0.01), V(fx + 0.06, 6.1, fz - 0.01), V(fx + 2.1, 6.1, fz - 0.01), 1, 1), flagM);
    }
    b.build(R);
    const far = new THREE.Group(); bm.build(far, false); far.traverse((o) => { o.layers.set(NOINK); (o as THREE.Mesh).receiveShadow = false; (o as THREE.Mesh).castShadow = false; }); R.add(far);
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

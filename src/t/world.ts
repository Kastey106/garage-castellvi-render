// The town street for the smoke short: sky + clouds, camera-relative sun frozen per shot (template light rig),
// asphalt road with painted lines, kerbed pavements, painted houses (template house()), the garage, the car.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, house, quad } from "./build";
import { rep, ctex, cobbleHD, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx } from "./pool";
import { stage } from "./cast2";
import { FPS, SHOTS, camAt, ShotDef, TRAIN_Z, TRAIN_X1 } from "./story";

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const asphalt = () => ctex("asphalt", 1024, 1024, (g, r) => {
  g.fillStyle = "#77737c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { const v = 100 + Math.floor(r() * 40); g.fillStyle = `rgba(${v},${v - 4},${v + 6},0.35)`; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 5, 2 + r() * 5); }
  for (let i = 0; i < 14; i++) { g.strokeStyle = "rgba(60,58,66,0.35)"; g.lineWidth = 2 + r() * 3; g.beginPath(); let x = r() * 1024, y = r() * 1024; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 120; g.lineTo(x, y); } g.stroke(); }
});
const garageSign = () => ctex("garageSign", 512, 256, (g) => {
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "#241726"; g.lineWidth = 14; g.strokeRect(7, 7, 498, 242);
  g.save(); g.translate(256, 128); g.rotate(-0.7);
  g.fillStyle = "#d8443a"; g.fillRect(-14, -80, 28, 150);
  g.beginPath(); g.arc(0, -88, 40, 0, 7); g.fill();
  g.fillStyle = "#f4efe2"; g.fillRect(-13, -140, 26, 54);
  g.fillStyle = "#d8443a"; g.beginPath(); g.arc(0, 74, 26, 0, 7); g.fill();
  g.restore();
});
const shutterTex = () => ctex("shutter", 512, 512, (g) => {
  g.fillStyle = "#2a2b36"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#3a3c4a"; for (let y = 0; y < 512; y += 64) g.fillRect(0, y, 512, 28);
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
    // ---- station: ballast + two tracks (train on z=TRAIN_Z, empty track on z=-1.9), platform z 4..12, town behind ----
    const b = new Batch();
    const ballast = lam("ballast", () => ({ map: rep(asphalt(), 60, 2) }));
    const pave = lam("pave", () => ({ map: cobbleHD() }));
    const kerb = lam("kerb", () => ({ color: "#d9d2c4" }));
    const grassM = lam("grassFlat", () => ({ color: "#6aab4f" }));
    const yellow = lam("yellowLine", () => ({ color: "#f2c230" }));
    const steel = lam("rail", () => ({ color: "#8d909c" }));
    const sleeper = lam("sleeper", () => ({ color: "#6a5a4c" }));
    const mast = lam("mast", () => ({ color: "#5a5f6c" }));
    b.add(quad(V(-120, 0, 4), V(120, 0, 4), V(120, 0, -6), V(-120, 0, -6), 60, 3), ballast);
    for (const tz of [TRAIN_Z, -1.9]) {
      for (const dz of [-0.72, 0.72]) b.add(boxGeo(V(-120, 0.0, tz + dz - 0.04), V(120, 0.2, tz + dz + 0.04)), steel);
      for (let x = -118; x < 118; x += 1.6) b.add(boxGeo(V(x, 0.0, tz - 1.3), V(x + 0.3, 0.07, tz + 1.3)), sleeper);
    }
    b.add(quad(V(-120, 0.14, 4), V(120, 0.14, 4), V(120, 0.14, 12), V(-120, 0.14, 12), 60, 4), pave);
    b.add(boxGeo(V(-120, 0, 3.82), V(120, 0.15, 4)), kerb);
    b.add(boxGeo(V(-120, 0.15, 4.35), V(120, 0.16, 4.6)), yellow);
    b.add(quad(V(-400, 0.1, 12), V(400, 0.1, 12), V(400, 0.1, 400), V(-400, 0.1, 400), 1, 1), grassM);
    b.add(quad(V(-400, 0.1, -400), V(400, 0.1, -400), V(400, 0.1, -6), V(-400, 0.1, -6), 1, 1), grassM);
    // overhead line masts every 24 m on the empty-track side (z = 0.0 is between the tracks) and a thin wire per track
    for (let x = -120; x <= 120; x += 24) { b.add(boxGeo(V(x - 0.1, 0, -0.1), V(x + 0.1, 6.4, 0.1)), mast); b.add(boxGeo(V(x - 0.1, 5.6, -2.6), V(x + 0.1, 5.8, 3.0)), mast); }
    for (const tz of [TRAIN_Z, -1.9]) b.add(boxGeo(V(-120, 5.3, tz - 0.015), V(120, 5.35, tz + 0.015)), mast);
    // town behind the platform and across the tracks
    let si = 0;
    for (const s of [-1, 1]) {
      let x = -26;
      while (x < 80) {
        const w = [7, 9, 8][si % 3], h = [7, 8.4, 9.8][(si * 2) % 3];
        const cx = x + w / 2;
        house(b, cx, s < 0 ? -(7.6 + 4) : 12.2 + 4, s < 0 ? 0 : Math.PI, w, 8, h, si % 8, 0.14);
        x += w + 0.3; si++;
      }
    }
    b.build(R);
    // ---- the train: white body with a blue stripe, dark windows, rounded nose; nose at x = TRAIN_X1 ----
    const white = twoTone(new THREE.MeshLambertMaterial({ color: "#eef0f5" })), stripe = twoTone(new THREE.MeshLambertMaterial({ color: "#2f5fa8" })),
      glass = twoTone(new THREE.MeshLambertMaterial({ color: "#2a3140" })), dark = twoTone(new THREE.MeshLambertMaterial({ color: "#3a3d4a" }));
    const bodyL = TRAIN_X1 - 6 - (-20);
    const body = new THREE.Mesh(new THREE.BoxGeometry(bodyL, 3.1, 2.8), white);
    body.position.set(-20 + bodyL / 2, 0.62 + 1.55, TRAIN_Z); body.castShadow = true; body.receiveShadow = true; R.add(body);
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(bodyL, 0.5, 2.6), dark); skirt.position.set(-20 + bodyL / 2, 0.5, TRAIN_Z); R.add(skirt);
    const band = new THREE.Mesh(new THREE.BoxGeometry(bodyL + 0.02, 0.28, 2.82), stripe); band.position.set(-20 + bodyL / 2, 1.5, TRAIN_Z); R.add(band);
    for (let x = -18; x < TRAIN_X1 - 8; x += 3.2) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.85, 2.86), glass);
      win.position.set(x, 2.55, TRAIN_Z); R.add(win);
    }
    for (let x = -4; x < TRAIN_X1 - 6; x += 24.5) { const gap = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.9, 2.9), dark); gap.position.set(x, 2.15, TRAIN_Z); R.add(gap); }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18, 0, Math.PI * 2, 0, Math.PI), white);
    nose.scale.set(6.2, 1.55, 1.4); nose.position.set(TRAIN_X1 - 6, 0.62 + 1.55, TRAIN_Z); nose.castShadow = true; R.add(nose);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 2.5), glass); cab.position.set(TRAIN_X1 - 5.2, 3.0, TRAIN_Z); cab.rotation.z = -0.28; R.add(cab);
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.22, 18), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.8, 2.2) }));
    lamp.position.set(TRAIN_X1 - 0.35, 1.5, TRAIN_Z + 0.5); lamp.rotation.y = Math.PI / 2; R.add(lamp);
    for (const bx of [-12, 8, 28, 40]) for (const dz of [-0.8, 0.8]) { const bog = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.7, 0.35), dark); bog.position.set(bx, 0.45, TRAIN_Z + dz * 1.0); R.add(bog); }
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

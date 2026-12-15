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
import { buildCar, Car } from "./car";
import { FPS, SHOTS, camAt, carState, ShotDef, GARAGE, TL, lampAt } from "./story";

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
  car: Car;
  private lamps: THREE.MeshBasicMaterial[] = [];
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
    // ---- street ----
    const b = new Batch();
    const road = lam("asphalt", () => ({ map: rep(asphalt(), 40, 2) }));
    const pave = lam("pave", () => ({ map: cobbleHD() }));
    const kerb = lam("kerb", () => ({ color: "#d9d2c4" }));
    const grassM = lam("grassFlat", () => ({ color: "#6aab4f" }));
    const lineM = lam("roadLine", () => ({ color: "#f3efe4" }));
    b.add(quad(V(-120, 0, 4), V(120, 0, 4), V(120, 0, -4), V(-120, 0, -4), 40, 2), road);
    for (let x = -118; x < 118; x += 6) b.add(quad(V(x, 0.006, 0.08), V(x + 3, 0.006, 0.08), V(x + 3, 0.006, -0.08), V(x, 0.006, -0.08)), lineM);
    for (const s of [-1, 1]) {
      const z0 = s * 4, z1 = s * 7.5;
      b.add(s < 0 ? quad(V(-120, 0.14, z1), V(120, 0.14, z1), V(120, 0.14, z0), V(-120, 0.14, z0), 60, 2) : quad(V(-120, 0.14, z0), V(120, 0.14, z0), V(120, 0.14, z1), V(-120, 0.14, z1), 60, 2), pave);
      b.add(boxGeo(V(-120, 0, s < 0 ? -4.18 : 4), V(120, 0.15, s < 0 ? -4 : 4.18)), kerb);
      b.add(s < 0 ? quad(V(-400, 0.1, -400), V(400, 0.1, -400), V(400, 0.1, -7.5), V(-400, 0.1, -7.5), 1, 1) : quad(V(-400, 0.1, 7.5), V(400, 0.1, 7.5), V(400, 0.1, 400), V(-400, 0.1, 400), 1, 1), grassM);
    }
    // houses both sides (fronts on the pavement edge), gap for the garage at x ~ 30 on the +z side
    let si = 0;
    for (const s of [-1, 1]) {
      let x = -26;
      while (x < 50) {
        const w = [7, 9, 8][si % 3], h = [7, 8.4, 9.8][(si * 2) % 3];
        const cx = x + w / 2;
        if (!(s > 0 && cx > GARAGE[0] - 9 && cx < GARAGE[0] + 9)) house(b, cx, s * (7.6 + 4), s < 0 ? 0 : Math.PI, w, 8, h, si % 8, 0.14);
        x += w + 0.3; si++;
      }
    }
    // garage: low wide block, dark open door with a half-raised shutter, sign with a wrench
    const gx = GARAGE[0], gz = GARAGE[2] + 0.1;
    const gw = lam("garageWall", () => ({ color: "#e9e2d2" })), gTrim = lam("garageTrim", () => ({ color: "#2f5fa8" })), gIn = lam("garageIn", () => ({ color: "#1c1d26" }));
    b.add(boxGeo(V(gx - 8, 0.1, gz), V(gx - 2.4, 5.2, gz + 10)), gw);
    b.add(boxGeo(V(gx + 2.4, 0.1, gz), V(gx + 8, 5.2, gz + 10)), gw);
    b.add(boxGeo(V(gx - 2.4, 3.6, gz), V(gx + 2.4, 5.2, gz + 10)), gw);
    b.add(boxGeo(V(gx - 8.2, 5.2, gz - 0.2), V(gx + 8.2, 5.6, gz + 10.2), 0, true), gTrim);
    b.add(boxGeo(V(gx - 2.4, 0.1, gz + 3.5), V(gx + 2.4, 3.6, gz + 3.7)), gIn); // dark back wall inside
    b.add(boxGeo(V(gx - 2.4, 0.11, gz), V(gx + 2.4, 0.13, gz + 3.5)), gIn);
    b.build(R);
    const shutter = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.0), twoTone(new THREE.MeshLambertMaterial({ map: shutterTex() })));
    shutter.position.set(gx, 3.1, gz + 0.05); shutter.rotation.y = Math.PI; shutter.castShadow = true; shutter.receiveShadow = true; R.add(shutter);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: garageSign(), color: new THREE.Color(0.92, 0.92, 0.92) }));
    sign.position.set(gx, 4.4, gz - 0.02); sign.rotation.y = Math.PI; R.add(sign);
    for (const dx of [-2.55, 2.55]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.6, 0.3), gTrim); post.position.set(gx + dx, 1.85, gz - 0.05); post.castShadow = true; R.add(post); }
    // ---- the car ----
    this.car = buildCar("#3f78c4");
    R.add(this.car.root);
    // ---- the traffic light on the kerb: pole, black head with a visor per lamp; lamps face the road (-z) ----
    const tlM = lam("tlPole", () => ({ color: "#3a3d46" })), headM = lam("tlHead", () => ({ color: "#22232b" }));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.0, 12), tlM);
    pole.position.set(TL[0], TL[1] + 1.5, TL[2]); pole.castShadow = true; R.add(pole);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.15, 0.32), headM);
    head.position.set(TL[0], TL[1] + 3.0, TL[2] - 0.05); head.castShadow = true; R.add(head);
    ["#ff3b2e", "#ffb21a", "#3ee07a"].forEach((_c, i) => {
      const y = TL[1] + 3.36 - i * 0.36;
      const m = new THREE.MeshBasicMaterial({ color: "#2b2b30" });
      const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), m);
      lamp.position.set(TL[0], y, TL[2] - 0.215); lamp.rotation.y = Math.PI; R.add(lamp);
      const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 16, 1, true, -Math.PI / 2, Math.PI), headM);
      visor.rotation.x = Math.PI / 2; visor.rotation.z = Math.PI; visor.position.set(TL[0], y + 0.02, TL[2] - 0.28); R.add(visor);
      this.lamps.push(m);
    });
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
    // ---- car ----
    const cs = carState(id, t), car = this.car;
    car.root.visible = cs.visible;
    car.root.position.set(cs.x, 0, cs.z); car.root.rotation.y = cs.yaw; car.body.color.set(id === 12 ? "#8a5cc2" : "#3f78c4");
    car.wheels.forEach((w) => { w.rotation.z = cs.spin; });
    car.tyres.forEach((tg, i) => {
      const k = 0;
      tg.scale.set(1 + 0.09 * k, 1 - 0.2 * k, 1 + 0.1 * k); tg.position.y = -0.064 * k;
    });
    car.door.rotation.y = -cs.door;
    car.tpms.color.setRGB(3.2, 1.9, 0.25).multiplyScalar(cs.icon);
    car.wrench.color.setRGB(3.2, 1.9, 0.25).multiplyScalar(cs.wrench);
    car.icons[0].visible = cs.icon > 0.01; car.icons[1].visible = cs.wrench > 0.01;
    car.screen.map = car.screenTex[cs.screen];
    // ---- traffic light: green on while the power is on, all dark after "luz" ----
    const on = lampAt(id, t);
    this.lamps[0].color.set("#2b2b30"); this.lamps[1].color.set("#2b2b30");
    this.lamps[2].color.setRGB(0.17 + 2.6 * on, 0.17 + 5.2 * on, 0.19 + 2.2 * on);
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

/* StageFlow — 3D audience view (three.js). Reads project/time from window.__stageflow. */
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import * as SkeletonUtils from './vendor/SkeletonUtils.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const api = window.__stageflow;
const host = document.getElementById('view3dCanvas');

// ---------------------------------------------------------------------------
// Renderer, scene, camera
// ---------------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
host.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x16171a);
// soft image-based light from a neutral studio room: gives the bodies smooth, rounded shading
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 2000);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI / 2 - 0.03; // never go under the floor
controls.screenSpacePanning = true;

scene.add(new THREE.HemisphereLight(0xe6eeff, 0x26221e, 0.85));
const key = new THREE.DirectionalLight(0xfff3e0, 2.0);
key.castShadow = true;
key.shadow.mapSize.set(4096, 4096);
key.shadow.radius = 4;
key.shadow.bias = -0.0005;
scene.add(key, key.target);
const rim = new THREE.DirectionalLight(0x9ec1ff, 0.7);
scene.add(rim);

const world = new THREE.Group();
scene.add(world);
const dancerGroup = new THREE.Group();
scene.add(dancerGroup);

// ---------------------------------------------------------------------------
// Stage
// ---------------------------------------------------------------------------
let stageKey = '';
let U = 3.28084; // world units per meter (stage is in feet or meters)

function lineSegs(points, color, opacity) {
  const g = new THREE.BufferGeometry().setFromPoints(points);
  return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
}

function buildStage() {
  const S = api.project.stage;
  U = S.unit === 'm' ? 1 : 3.28084;
  for (const c of [...world.children]) { world.remove(c); c.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); }
  const W = S.width, D = S.depth;
  const thick = 0.9 * U;

  // audience-side floor
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(W * 8, D * 8), new THREE.MeshStandardMaterial({ color: 0x101113, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -thick;
  ground.receiveShadow = true;
  world.add(ground);

  // stage deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(W, thick, D),
    [0, 0, 1, 0, 0, 0].map((top) => new THREE.MeshStandardMaterial({ color: top ? 0x2b2c31 : 0x1c1d21, roughness: top ? 0.55 : 0.9 })));
  deck.position.y = -thick / 2;
  deck.receiveShadow = true;
  world.add(deck);

  // grid lines
  const y = 0.004 * U;
  const major = [], minor = [];
  for (let i = 1; i < S.columns * S.subdivisions; i++) {
    const x = -W / 2 + (i * W) / (S.columns * S.subdivisions);
    if (x === 0) continue;
    (i % S.subdivisions === 0 ? major : minor).push(new THREE.Vector3(x, y, -D / 2), new THREE.Vector3(x, y, D / 2));
  }
  for (let i = 1; i < S.rows * S.subdivisions; i++) {
    const z = -D / 2 + (i * D) / (S.rows * S.subdivisions);
    if (z === 0) continue;
    (i % S.subdivisions === 0 ? major : minor).push(new THREE.Vector3(-W / 2, y, z), new THREE.Vector3(W / 2, y, z));
  }
  if (minor.length) world.add(lineSegs(minor, 0xffffff, 0.06));
  if (major.length) world.add(lineSegs(major, 0xffffff, 0.2));
  world.add(lineSegs([new THREE.Vector3(0, y, -D / 2), new THREE.Vector3(0, y, D / 2), new THREE.Vector3(-W / 2, y, 0), new THREE.Vector3(W / 2, y, 0)], 0xa8c7fa, 0.6));
  // downstage edge (lip) highlight
  const lip = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03 * U, 0.05 * U), new THREE.MeshBasicMaterial({ color: 0xa8c7fa }));
  lip.position.set(0, 0.0, D / 2);
  world.add(lip);

  // back curtain with soft folds
  const curtH = Math.max(4.5 * U, D * 0.55);
  const curtGeo = new THREE.PlaneGeometry(W * 1.15, curtH, 120, 1);
  const pos = curtGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) / (0.35 * U)) * 0.12 * U);
  curtGeo.computeVertexNormals();
  const curtain = new THREE.Mesh(curtGeo, new THREE.MeshStandardMaterial({ color: 0x23202e, roughness: 0.95, side: THREE.DoubleSide }));
  curtain.position.set(0, curtH / 2, -D / 2 - 0.4 * U);
  curtain.receiveShadow = true;
  world.add(curtain);

  // wings (side masking)
  for (const sx of [-1, 1]) {
    // one-sided, facing the stage: seen from the audience and the stage, but see-through from a side camera
    const leg = new THREE.Mesh(new THREE.PlaneGeometry(D * 0.35, curtH), new THREE.MeshStandardMaterial({ color: 0x1c1a24, roughness: 1, side: THREE.FrontSide }));
    leg.rotation.y = -sx * Math.PI / 2;
    leg.position.set(sx * (W / 2 + 0.8 * U), curtH / 2, -D * 0.15);
    world.add(leg);
  }

  // lights sized to stage
  key.position.set(W * 0.25, Math.max(W, D) * 1.1, D * 1.3);
  key.target.position.set(0, 0, 0);
  const sc = key.shadow.camera;
  const r = Math.max(W, D) * 0.75;
  sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = 1; sc.far = Math.max(W, D) * 4;
  sc.updateProjectionMatrix();
  rim.position.set(-W * 0.4, D * 0.8, -D * 1.2);
}

// ---------------------------------------------------------------------------
// Human figures: rigged mannequin (Mixamo skeleton) tinted in each dancer's colour.
// Idle / walk come from the model's own animations; choreo clips drive the bones directly.
// ---------------------------------------------------------------------------
const SHAPE_PTS = {
  square: [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]],
  triangle: [[0, -0.98], [0.95, 0.72], [-0.95, 0.72]],
  diamond: [[0, -1], [0.92, 0], [0, 1], [-0.92, 0]],
  hexagon: Array.from({ length: 6 }, (_, i) => [Math.cos(-Math.PI / 2 + i * Math.PI / 3) * 0.95, Math.sin(-Math.PI / 2 + i * Math.PI / 3) * 0.95]),
  star: Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.48 : 1.02; return [Math.cos(a) * r, Math.sin(a) * r]; })
};
function markerGeometry(shape) {
  if (!SHAPE_PTS[shape]) return new THREE.CircleGeometry(0.9, 40);
  const s = new THREE.Shape();
  SHAPE_PTS[shape].forEach(([x, y], i) => (i ? s.lineTo(x, -y) : s.moveTo(x, -y)));
  s.closePath();
  return new THREE.ShapeGeometry(s);
}

function makeLabel(text) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 112;
  const ctx = c.getContext('2d');
  ctx.font = '600 52px Segoe UI, system-ui, sans-serif';
  const w = Math.min(500, ctx.measureText(text).width + 48);
  ctx.fillStyle = 'rgba(32,33,36,0.85)';
  ctx.beginPath(); ctx.roundRect((512 - w) / 2, 16, w, 80, 40); ctx.fill();
  ctx.fillStyle = '#e3e3e3'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 58);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.renderOrder = 10;
  sp.scale.set(1.15, 0.25, 1);
  sp.position.y = 2.1;
  return sp;
}

// ---- the model ----
const MODEL_HEIGHT = 1.72; // metres
let model = null;          // { scene, clips: {idle, walk}, height }
new GLTFLoader().loadAsync(new URL('./models/Xbot.glb', location.href).href).then((g) => {
  const clips = {};
  for (const a of g.animations) clips[a.name] = a;
  // keep the walk in place: drop the hips' forward travel, keep the bob
  for (const name of ['walk', 'run']) {
    const clip = clips[name];
    if (!clip) continue;
    for (const tr of clip.tracks) {
      if (!/Hips\.position$/.test(tr.name)) continue;
      const v = tr.values;
      for (let i = 0; i < v.length; i += 3) { v[i] = v[0]; v[i + 2] = v[2]; }
    }
  }
  const box = new THREE.Box3().setFromObject(g.scene);
  model = { scene: g.scene, clips, height: box.max.y - box.min.y };
}).catch((e) => console.error('Could not load the dancer model', e));

const BONES = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'HeadTop_End', 'LeftEye', 'RightEye',
  'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftHandMiddle1', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'RightHandMiddle1',
  'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'];
const FINGERS = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
for (const s of ['Left', 'Right']) for (const f of FINGERS) for (let k = 1; k <= 4; k++) BONES.push(`${s}Hand${f}${k}`);
/** Hand landmark (MediaPipe, 21 per hand) at the base of each finger bone 1–3, and the one it points to. */
const FINGER_LM = { Thumb: [1, 2, 3, 4], Index: [5, 6, 7, 8], Middle: [9, 10, 11, 12], Ring: [13, 14, 15, 16], Pinky: [17, 18, 19, 20] };

/** Body build per gender, applied on top of every animation frame (the clips set every bone each frame). */
const BUILDS = {
  female: { arm: 0.84, hipX: 1.16, head: 0.94, hand: 0.9 },
  male: { arm: 1.1, hipX: 0.94, head: 1.0, hand: 1.04 },
};
const DEFAULT_H = { female: 1.65, male: 1.78 };
function dancerHeight(d) { return d.height || DEFAULT_H[d.gender] || MODEL_HEIGHT; }
function labelText(d) { const k = api.skillOf ? api.skillOf(d) : d.skill || 0; return k ? `${d.name}  ${'★'.repeat(k)}` : d.name; }
function applyBuild(rec) {
  const b = BUILDS[rec.gender];
  if (!b) return;
  const B = rec.B;
  // The clips only animate rotations (and scale), never these bone positions, so the build must be set from the
  // rest pose each frame — multiplying the current value would compound every frame and the limbs drift off.
  if (!rec.rest) {
    rec.rest = {};
    for (const s of ['Left', 'Right']) for (const n of [s + 'Arm', s + 'UpLeg']) if (B[n]) rec.rest[n] = B[n].position.clone();
  }
  for (const s of ['Left', 'Right']) {
    if (rec.rest[s + 'Arm']) B[s + 'Arm'].position.copy(rec.rest[s + 'Arm']).multiplyScalar(b.arm);   // shorter/longer collarbone → shoulder width
    if (rec.rest[s + 'UpLeg']) { B[s + 'UpLeg'].position.copy(rec.rest[s + 'UpLeg']); B[s + 'UpLeg'].position.x *= b.hipX; }   // hip width
    if (B[s + 'Hand']) B[s + 'Hand'].scale.setScalar(b.hand);
  }
  if (B.Head) B.Head.scale.setScalar(b.head);
}

/** 3D look: "clay" (smooth, soft-sheen bodies in the dancer's colour) or "mannequin" (coloured shell, dark metal joints). */
let look = localStorage.getItem('sf.look3d') || 'clay';
let trailsOn = localStorage.getItem('sf.trails3d') !== '0';
function bodyMaterial(color, joints) {
  if (look === 'mannequin') return new THREE.MeshStandardMaterial({ color: joints ? 0x2a2b30 : color, roughness: joints ? 0.45 : 0.55, metalness: joints ? 0.3 : 0.05 });
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, metalness: 0, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffffff), clearcoat: 0.25, clearcoatRoughness: 0.45 });
  if (joints) m.color.multiplyScalar(0.62);
  return m;
}
function tint(rec, color) {
  for (const m of rec.mats) m.color.set(color);
  if (look !== 'mannequin') for (const m of rec.jointMats) m.color.set(color).multiplyScalar(0.62);
  rec.markerMat.color.set(color);
}
// soft round shadow right under the feet ("contact shadow"), on top of the sharper light shadow
const contactTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(0,0,0,0.75)'); r.addColorStop(0.45, 'rgba(0,0,0,0.35)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();

function makeDancer(d) {
  const root = new THREE.Group();     // stage position
  const body = new THREE.Group();     // facing + stage units
  const lift = new THREE.Group();     // vertical offset (crouch / jump) for choreo
  root.add(body); body.add(lift);
  const fig = SkeletonUtils.clone(model.scene);
  fig.scale.setScalar(dancerHeight(d) / model.height);
  lift.add(fig);
  const mats = [], jointMats = [];
  fig.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = look !== 'mannequin'; o.frustumCulled = false;
    const joints = /Joints/i.test(o.name);
    o.material = bodyMaterial(d.color, joints);
    (joints ? jointMats : mats).push(o.material);
  });
  const B = {};
  fig.traverse((o) => { if (o.isBone) { const n = o.name.replace(/^mixamorig:?/, ''); if (BONES.includes(n)) B[n] = o; } });
  const mixer = new THREE.AnimationMixer(fig);
  const idle = mixer.clipAction(model.clips.idle); idle.play();
  const walk = mixer.clipAction(model.clips.walk); walk.play(); walk.setEffectiveWeight(0);
  idle.time = Math.random() * model.clips.idle.duration; // don't breathe in unison

  const markerMat = new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: 0.45, depthWrite: false });
  const marker = new THREE.Mesh(markerGeometry(d.shape), markerMat);
  marker.rotation.x = -Math.PI / 2; marker.position.y = 0.006; marker.scale.setScalar(0.42);
  body.add(marker);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.58, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.008; ring.visible = false;
  body.add(ring);
  const label = makeLabel(labelText(d));
  label.position.y = dancerHeight(d) + 0.38;
  body.add(label);
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false, opacity: 0.6 }));
  contact.rotation.x = -Math.PI / 2; contact.position.y = 0.004; contact.renderOrder = 1;
  body.add(contact);
  body.scale.setScalar(U);
  dancerGroup.add(root);
  return { root, body, lift, fig, B, mats, jointMats, contact, look, trails: null, mixer, idle, walk, markerMat, marker, ring, label, color: d.color, shape: d.shape, name: labelText(d),
    gender: d.gender || '', height: dancerHeight(d), yaw: 0, U };
}

function disposeDancer(rec) {
  clearTrails(rec, true);
  dancerGroup.remove(rec.root);
  rec.mixer.stopAllAction();
  rec.root.traverse((o) => { if (o.material) { o.material.map?.dispose(); o.material.dispose(); } if (o.geometry && !o.isSkinnedMesh) o.geometry.dispose(); });
}

// ---------------------------------------------------------------------------
// Sync + animation
// ---------------------------------------------------------------------------
const recs = new Map();
let lastTime = null;
let lastFrame = performance.now();

function syncDancers() {
  if (!model) return false;
  const live = new Set();
  for (const d of api.project.dancers) {
    live.add(d.id);
    let rec = recs.get(d.id);
    if (rec && (rec.U !== U || rec.look !== look || rec.gender !== (d.gender || '') || rec.height !== dancerHeight(d))) { disposeDancer(rec); recs.delete(d.id); rec = null; }
    if (!rec) { rec = makeDancer(d); recs.set(d.id, rec); }
    const lk = api.dancerLook ? api.dancerLook(d) : d;
    if (rec.color !== lk.color) { tint(rec, lk.color); rec.color = lk.color; }
    if (rec.shape !== lk.shape) { rec.marker.geometry.dispose(); rec.marker.geometry = markerGeometry(lk.shape); rec.shape = lk.shape; }
    if (rec.name !== labelText(d)) {
      rec.body.remove(rec.label); rec.label.material.map.dispose(); rec.label.material.dispose();
      rec.label = makeLabel(labelText(d)); rec.label.position.y = dancerHeight(d) + 0.38; rec.body.add(rec.label); rec.name = labelText(d);
    }
  }
  for (const [id, rec] of recs) if (!live.has(id)) { disposeDancer(rec); recs.delete(id); }
  return true;
}

function angleTo(a, b) { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }

function animate(dtReal) {
  if (!model) return;
  const t = api.state.time;
  const dtTimeline = lastTime == null ? 0 : Math.min(0.25, Math.abs(t - lastTime));
  lastTime = t;
  const h = 0.04;
  for (const d of api.project.dancers) {
    const rec = recs.get(d.id);
    if (!rec) continue;
    const p = api.dancerPos(d.id, t);
    const pa = api.dancerPos(d.id, Math.max(0, t - h)), pb = api.dancerPos(d.id, t + h);
    const vx = (pb.x - pa.x) / (2 * h), vz = (pb.y - pa.y) / (2 * h);
    const speed = Math.hypot(vx, vz) / U; // m/s
    rec.root.position.set(p.x, 0, p.y);

    const performing = activeChoreo(d.id, t);
    // during a move they face the way set for it (the audience unless turned); otherwise the way they walk
    const faceDeg = performing && !performing.a.layer && api.choreoFacingAt ? api.choreoFacingAt(performing.base || performing.a, d.id, t) : 0;
    const targetYaw = speed > 0.15 && !performing ? Math.atan2(vx, vz) : faceDeg * Math.PI / 180;
    rec.yaw += angleTo(rec.yaw, targetYaw) * Math.min(1, dtReal * 9);
    rec.body.rotation.y = rec.yaw;

    // idle ↔ walk, walk speed follows travel speed (model's walk ≈ 1.4 m/s)
    const wWalk = Math.min(1, speed / 0.6);
    rec.walk.setEffectiveWeight(wWalk);
    rec.idle.setEffectiveWeight(1 - wWalk);
    rec.walk.timeScale = Math.max(0.4, speed / 1.4);
    const moving = api.state.playing || dtTimeline > 0;
    rec.mixer.update(wWalk > 0.01 ? (moving ? dtTimeline : 0) : dtReal);
    applyBuild(rec);
    rec.lift.position.y = 0;

    if (performing) { rec.fig.updateMatrixWorld(true); applyChoreo(rec, performing, t); }
    // contact shadow fades and shrinks as the dancer leaves the floor
    const air = Math.max(0, rec.lift.position.y);
    rec.contact.material.opacity = 0.6 * Math.max(0.15, 1 - air / 0.7);
    rec.contact.scale.setScalar(1 + air * 0.6);
    updateTrails(rec, performing, t);

    const sel = api.state.selected.has(d.id);
    rec.ring.visible = sel;
    rec.markerMat.opacity = sel ? 0.75 : 0.45;
    rec.label.visible = api.state.showNames;
  }
}

// ---------------------------------------------------------------------------
// Choreo: drive the skeleton from a pose clip (33 MediaPipe landmarks per frame)
// Landmarks are in "figure space": x = dancer's left, y = up, z = towards the audience, metres, hip-centred.
// ---------------------------------------------------------------------------
const LM = { nose: 0, eyeL: 2, eyeR: 5, earL: 7, earR: 8, shL: 11, shR: 12, elL: 13, elR: 14, wrL: 15, wrR: 16, piL: 17, piR: 18, inL: 19, inR: 20,
  hipL: 23, hipR: 24, knL: 25, knR: 26, anL: 27, anR: 28, heL: 29, heR: 30, ftL: 31, ftR: 32 };
const MIRROR = (() => { const m = Array.from({ length: 33 }, (_, i) => i); const pairs = [[1, 4], [2, 5], [3, 6], [7, 8], [9, 10], [11, 12], [13, 14], [15, 16], [17, 18], [19, 20], [21, 22], [23, 24], [25, 26], [27, 28], [29, 30], [31, 32]]; for (const [a, b] of pairs) { m[a] = b; m[b] = a; } return m; })();
const pts = Array.from({ length: 33 }, () => new THREE.Vector3());
const V = () => new THREE.Vector3();

/** A choreo layer on top of everything else: those dancers do the layer's move (a trimmed part of a clip) while it
    runs, and go straight back to their usual move when it ends (a tenth of a second blend so nothing jumps). */
const LAYER_BLEND = 0.1;
function activeChoreo(id, t) {
  const fade = api.onStageWeight ? api.onStageWeight(id, t) : 1;
  if (fade <= 0) return null;
  const base = baseChoreo(id, t, fade);
  const L = api.choreoLayerAt ? api.choreoLayerAt(id, t) : null;
  const lc = L && api.clipById(L.clipId);
  if (!lc || !lc.frames || !lc.frames.length) return base;
  const end = L.start + L.duration;
  const k = Math.max(0, Math.min(1, (t - L.start) / LAYER_BLEND, (end - t) / LAYER_BLEND));
  const lay = { a: { start: L.start, duration: L.duration, offset: L.offset || 0, mirror: !!L.mirror, clipId: L.clipId }, base: base ? base.base : null, clip: lc, fade, mix: null, w: base ? 1 : k };
  if (!base || k >= 0.999) return lay;
  return k >= 0.5 ? { ...lay, alt: base, altW: 1 - k } : { ...base, w: 1, alt: lay, altW: k };
}
function baseChoreo(id, t, fade) {
  const la = api.layerChoreo && api.layerChoreo(id, t);
  if (la) { const clip = api.clipById(la.clipId); if (clip && clip.frames && clip.frames.length) return { a: la, clip, fade }; }
  const list = api.project.choreo;
  if (!list || !list.length) return null;
  // Overlapping moves on one dancer: the latest start is on top; it crossfades with the one underneath at its ends.
  const hits = [];
  for (const a of list) {
    if (t >= a.start && t < a.start + a.duration && a.dancerIds.includes(id)) {
      const clip = api.clipById(a.clipId);
      if (clip && clip.frames && clip.frames.length) hits.push(a);
    }
  }
  if (!hits.length) return null;
  hits.sort((x, y) => y.start - x.start);
  const top = placementChoreo(hits[0], id, t, fade);
  if (hits.length < 2) return top;
  const a = hits[0], k = Math.max(0, Math.min(1, (t - a.start) / PLACE_BLEND, (a.start + a.duration - t) / PLACE_BLEND));
  if (k >= 0.999) return top;
  const under = placementChoreo(hits[1], id, t, fade);
  if (!top) return under;
  if (!under) return top;
  const strip = (o) => ({ ...o, alt: undefined, altW: undefined });
  return k >= 0.5 ? { ...strip(top), alt: strip(under), altW: 1 - k } : { ...strip(under), alt: strip(top), altW: k };
}
const PLACE_BLEND = 0.15;
function placementChoreo(a, id, t, fade) {
  {
    {
      const clip = api.clipById(a.clipId);
      // mirrored at this moment? (a mirrored stretch can flip it for part of the clip, blending at its edges)
      const amt = api.choreoMirrorAt ? api.choreoMirrorAt(a, id, t) : (api.choreoMirror ? (api.choreoMirror(a, id) ? 1 : 0) : (a.mirror ? 1 : 0));
      const mirror = amt >= 0.5;
      const base = { a: mirror === !!a.mirror ? a : { ...a, mirror }, base: a, clip, fade, mix: amt > 0.001 && amt < 0.999 ? amt : null };
      // a swapped move (another clip, or none) for part of this placement, blended in and out at its ends
      const hit = api.choreoSubAt ? api.choreoSubAt(a, id, t) : null;
      if (!hit) return base;
      const sc = hit.s.clipId ? api.clipById(hit.s.clipId) : null;
      const sub = sc && sc.frames && sc.frames.length ? { a: { ...a, clipId: hit.s.clipId, start: a.start + hit.s.at, duration: hit.s.len, offset: hit.s.offset || 0, mirror: !!hit.s.mirror, wStart: a.start, wEnd: a.start + a.duration }, base: a, clip: sc, fade, mix: null } : null;
      if (hit.k >= 0.999) return sub;
      if (!sub) return { ...base, fade: fade * (1 - hit.k) };
      return hit.k >= 0.5 ? { ...sub, alt: base, altW: 1 - hit.k } : { ...base, alt: sub, altW: hit.k };
    }
  }
}

function framePoints({ a, clip }, t) {
  const ct = Math.max(0, t - a.start + a.offset);
  const fi = Math.min(clip.frames.length - 1, ct * clip.fps);
  const i0 = Math.floor(fi), i1 = Math.min(clip.frames.length - 1, i0 + 1), k = fi - i0;
  const f0 = clip.frames[i0], f1 = clip.frames[i1];
  for (let i = 0; i < 33; i++) {
    const src = a.mirror ? MIRROR[i] : i;
    const x = f0[src * 3] * (1 - k) + f1[src * 3] * k;
    pts[i].set(a.mirror ? -x : x, f0[src * 3 + 1] * (1 - k) + f1[src * 3 + 1] * k, f0[src * 3 + 2] * (1 - k) + f1[src * 3 + 2] * k);
  }
  const lift = clip.lift ? (clip.lift[i0] || 0) * (1 - k) + (clip.lift[i1] || 0) * k : 0;
  // fingers (21 points per hand, relative to the wrist) and head rotation, with a confidence weight each
  const hands = [null, null];
  if (clip.hands) for (let side = 0; side < 2; side++) {
    const h = clip.hands[a.mirror ? 1 - side : side];
    if (!h) continue;
    const w0 = h.w[i0] || 0, w1 = h.w[i1] || 0, hw = w0 * (1 - k) + w1 * k;
    const f0h = h.frames[i0] || h.frames[i1], f1h = h.frames[i1] || h.frames[i0];
    if (!hw || !f0h) continue;
    const P = handPts[side];
    for (let i = 0; i < 21; i++) {
      const x = f0h[i * 3] * (1 - k) + f1h[i * 3] * k;
      P[i].set(a.mirror ? -x : x, f0h[i * 3 + 1] * (1 - k) + f1h[i * 3 + 1] * k, f0h[i * 3 + 2] * (1 - k) + f1h[i * 3 + 2] * k);
    }
    hands[side] = { p: P, w: hw };
  }
  let head = null;
  if (clip.head) {
    const H = clip.head, hw = (H.w[i0] || 0) * (1 - k) + (H.w[i1] || 0) * k;
    const g0 = H.frames[i0] || H.frames[i1], g1 = H.frames[i1] || H.frames[i0];
    if (hw && g0) {
      const lerp = (c) => g0[c] * (1 - k) + g1[c] * k;
      const left = V().set(lerp(0), lerp(1), lerp(2)), up = V().set(lerp(3), lerp(4), lerp(5));
      // mirroring swaps left and right: left' = −M·left, up' = M·up (M flips x)
      if (a.mirror) { left.set(left.x, -left.y, -left.z); up.x = -up.x; }
      head = { left, up, w: hw };
    }
  }
  return { p: pts, lift, hands, head };
}
const handPts = [0, 1].map(() => Array.from({ length: 21 }, () => new THREE.Vector3()));
/** Like framePoints, but part-way through a switch between normal and mirrored the body is blended. */
const ptsOther = Array.from({ length: 33 }, () => new THREE.Vector3());
function framePointsMixed(active, t) {
  if (active.mix == null) return framePoints(active, t);
  const amt = active.mix;   // 0 = as recorded, 1 = mirrored
  const other = framePoints({ ...active, a: { ...active.a, mirror: !active.a.mirror } }, t);
  for (let i = 0; i < 33; i++) ptsOther[i].copy(other.p[i]);
  const liftO = other.lift;
  const main = framePoints(active, t);   // the side it is mostly on (keeps its hands and head)
  const w = active.a.mirror ? 1 - amt : amt;   // weight of the other side
  for (let i = 0; i < 33; i++) main.p[i].lerp(ptsOther[i], w);
  return { ...main, lift: main.lift * (1 - w) + liftO * w };
}

function basis(xAxis, upAxis) {
  const x = xAxis.clone().normalize();
  const z = V().crossVectors(x, upAxis).normalize();
  const y = V().crossVectors(z, x).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}
const wpos = (b) => V().setFromMatrixPosition(b.matrixWorld);
const wquat = (o) => o.getWorldQuaternion(new THREE.Quaternion());

/** Rotate a bone (in world space) by q, blended by w, and refresh its children. */
function rotateWorld(bone, q, w) {
  const qq = new THREE.Quaternion().slerp(q, w);
  const newW = qq.multiply(wquat(bone));
  bone.quaternion.copy(wquat(bone.parent).invert().multiply(newW));
  bone.updateMatrixWorld(true);
}
/** Swing a bone so the direction to its child matches target (world space). */
function aimBone(bone, child, target, w) {
  const cur = wpos(child).sub(wpos(bone)).normalize();
  if (target.lengthSq() < 1e-8) return;
  rotateWorld(bone, new THREE.Quaternion().setFromUnitVectors(cur, target.clone().normalize()), w);
}
/** Turn a bone so the frame (xFrom,upFrom) built from the rig matches (xTo,upTo). */
function alignBasis(bone, xFrom, upFrom, xTo, upTo, w) {
  const q = basis(xTo, upTo).multiply(basis(xFrom, upFrom).invert());
  rotateWorld(bone, q, w);
}

function applyChoreo(rec, active, t) {
  const { a } = active;
  let altP = null, altLift = 0;
  if (active.alt) { const o = framePointsMixed(active.alt, t); altP = o.p.map((v) => v.clone()); altLift = o.lift; }
  let { p: L, lift, hands, head } = framePointsMixed(active, t);
  if (altP) { for (let i = 0; i < 33; i++) L[i].lerp(altP[i], active.altW); lift = lift * (1 - active.altW) + altLift * active.altW; }
  const B = rec.B;
  const w0 = a.wStart ?? a.start, w1 = a.wEnd ?? a.start + a.duration;
  const w = (active.w != null ? active.w : Math.max(0, Math.min(1, (t - w0) / 0.25, (w1 - t) / 0.25))) * (active.fade ?? 1);
  const toWorld = wquat(rec.body);              // facing (yaw) of this dancer
  const W = (v) => v.clone().applyQuaternion(toWorld);
  const mid = (i, j) => V().addVectors(L[i], L[j]).multiplyScalar(0.5);
  const hipMid = mid(LM.hipL, LM.hipR), shMid = mid(LM.shL, LM.shR);
  const up = V().subVectors(shMid, hipMid);

  // pelvis, then the spine bends in three steps so the back curves naturally
  alignBasis(B.Hips, wpos(B.LeftUpLeg).sub(wpos(B.RightUpLeg)), wpos(B.Spine2).sub(wpos(B.Hips)),
    W(V().subVectors(L[LM.hipL], L[LM.hipR])), W(up), w);
  const chestTo = [W(V().subVectors(L[LM.shL], L[LM.shR])), W(up)];
  for (const [bone, f] of [[B.Spine, 1 / 3], [B.Spine1, 1 / 2], [B.Spine2, 1]]) {
    alignBasis(bone, wpos(B.LeftArm).sub(wpos(B.RightArm)), wpos(B.Neck).sub(wpos(B.Spine)), chestTo[0], chestTo[1], w * f);
  }
  // head: ears give the tilt, nose gives where they look
  const earMid = mid(LM.earL, LM.earR);
  const headUp = V().subVectors(earMid, shMid);
  const hx = W(V().subVectors(L[LM.earL], L[LM.earR])), hu = W(headUp);
  alignBasis(B.Neck, wpos(B.LeftEye).sub(wpos(B.RightEye)), wpos(B.HeadTop_End).sub(wpos(B.Neck)), hx, hu, w * 0.5);
  alignBasis(B.Head, wpos(B.LeftEye).sub(wpos(B.RightEye)), wpos(B.HeadTop_End).sub(wpos(B.Head)), hx, hu, w);
  if (head) {
    // the face model's turn / nod / tilt is more exact than the ears: blend it in where the face was seen
    const fx = W(head.left), fu = W(head.up);
    alignBasis(B.Neck, wpos(B.LeftEye).sub(wpos(B.RightEye)), wpos(B.HeadTop_End).sub(wpos(B.Neck)), fx, fu, w * head.w * 0.4);
    alignBasis(B.Head, wpos(B.LeftEye).sub(wpos(B.RightEye)), wpos(B.HeadTop_End).sub(wpos(B.Head)), fx, fu, w * head.w);
  }

  // arms and hands
  for (const s of ['Left', 'Right']) {
    const k = s === 'Left' ? 'L' : 'R';
    aimBone(B[s + 'Arm'], B[s + 'ForeArm'], W(V().subVectors(L[LM['el' + k]], L[LM['sh' + k]])), w);
    aimBone(B[s + 'ForeArm'], B[s + 'Hand'], W(V().subVectors(L[LM['wr' + k]], L[LM['el' + k]])), w);
    const handTip = V().addVectors(L[LM['in' + k]], L[LM['pi' + k]]).multiplyScalar(0.5);
    const H = hands[s === 'Left' ? 0 : 1];
    if (!H) { aimBone(B[s + 'Hand'], B[s + 'HandMiddle1'], W(handTip.sub(L[LM['wr' + k]])), w); continue; }
    aimBone(B[s + 'Hand'], B[s + 'HandMiddle1'], W(handTip.sub(L[LM['wr' + k]])), w * (1 - H.w));
    // palm: wrist → middle knuckle is "forward", index → pinky knuckle is "across"
    const P = H.p, hw = w * H.w;
    alignBasis(B[s + 'Hand'],
      wpos(B[s + 'HandMiddle1']).sub(wpos(B[s + 'Hand'])), wpos(B[s + 'HandIndex1']).sub(wpos(B[s + 'HandPinky1'])),
      W(V().subVectors(P[9], P[0])), W(V().subVectors(P[5], P[17])), hw);
    for (const f of FINGERS) {
      const ids = FINGER_LM[f];
      for (let j = 1; j <= 3; j++) {
        const bone = B[`${s}Hand${f}${j}`], child = B[`${s}Hand${f}${j + 1}`];
        if (bone && child) aimBone(bone, child, W(V().subVectors(P[ids[j]], P[ids[j - 1]])), hw);
      }
    }
  }
  // legs and feet
  for (const s of ['Left', 'Right']) {
    const k = s === 'Left' ? 'L' : 'R';
    aimBone(B[s + 'UpLeg'], B[s + 'Leg'], W(V().subVectors(L[LM['kn' + k]], L[LM['hip' + k]])), w);
    aimBone(B[s + 'Leg'], B[s + 'Foot'], W(V().subVectors(L[LM['an' + k]], L[LM['kn' + k]])), w);
    aimBone(B[s + 'Foot'], B[s + 'ToeBase'], W(V().subVectors(L[LM['ft' + k]], L[LM['an' + k]])), w);
  }

  // height: put the lowest foot on the floor (crouches, lunges), then add any jump
  rec.fig.updateMatrixWorld(true);
  const toLocal = (v) => rec.body.worldToLocal(v.clone()).y; // body-local metres
  let lowest = Infinity;
  for (const n of ['LeftToeBase', 'RightToeBase', 'LeftFoot', 'RightFoot']) lowest = Math.min(lowest, toLocal(wpos(B[n])));
  const soleGap = 0.03;
  rec.lift.position.y = (-(lowest - soleGap) + lift) * w;
}

// ---------------------------------------------------------------------------
// Motion trails: fading ribbons behind the hands and feet while a dancer performs a move clip
// ---------------------------------------------------------------------------
const TRAIL_SECS = 0.55, TRAIL_MAX = 48;
const TRAIL_BONES = [['LeftHandMiddle4', 'LeftHand'], ['RightHandMiddle4', 'RightHand'], ['LeftToeBase'], ['RightToeBase']];
const trailGroup = new THREE.Group();
scene.add(trailGroup);
let trailCam = null;
function clearTrails(rec, dispose) {
  if (!rec.trails) return;
  for (const tr of rec.trails) { tr.samples.length = 0; tr.mesh.visible = false; if (dispose) { trailGroup.remove(tr.mesh); tr.mesh.geometry.dispose(); tr.mesh.material.dispose(); } }
  if (dispose) rec.trails = null;
}
function makeTrails(rec) {
  rec.trails = TRAIL_BONES.map(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL_MAX * 2 * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(TRAIL_MAX * 2 * 4), 4).setUsage(THREE.DynamicDrawUsage));
    const idx = [];
    for (let i = 0; i < TRAIL_MAX - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setIndex(idx);
    const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.visible = false;
    trailGroup.add(mesh);
    return { samples: [], mesh };
  });
}
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpC = new THREE.Vector3(), tmpD = new THREE.Vector3();
function updateTrails(rec, performing, t) {
  if (!trailsOn || !performing) { clearTrails(rec, false); rec.trailT = null; return; }
  if (!rec.trails) makeTrails(rec);
  if (rec.trailT != null && (t < rec.trailT - 1e-3 || t - rec.trailT > 0.4)) clearTrails(rec, false);   // scrubbed: start over
  const col = new THREE.Color(rec.color);
  const cam = trailCam || camera;
  rec.fig.updateMatrixWorld(true);
  rec.trails.forEach((tr, k) => {
    const names = TRAIL_BONES[k];
    const bone = rec.B[names[0]] || rec.B[names[1]];
    if (!bone) return;
    if (rec.trailT == null || t > rec.trailT + 1 / 90 || !tr.samples.length) tr.samples.push({ t, p: wpos(bone) });
    while (tr.samples.length && (tr.samples[0].t < t - TRAIL_SECS || tr.samples.length > TRAIL_MAX)) tr.samples.shift();
    const n = tr.samples.length;
    if (n < 3) { tr.mesh.visible = false; return; }
    const pos = tr.mesh.geometry.attributes.position.array, cl = tr.mesh.geometry.attributes.color.array;
    const width = (k < 2 ? 0.032 : 0.04) * U;
    for (let i = 0; i < TRAIL_MAX; i++) {
      const j = Math.min(i, n - 1), p = tr.samples[j].p;
      const q = tr.samples[Math.min(n - 1, j + 1)].p, o = tr.samples[Math.max(0, j - 1)].p;
      tmpA.subVectors(q, o).normalize();
      tmpB.subVectors(cam.position, p).normalize();
      tmpC.crossVectors(tmpA, tmpB).normalize();
      const age = i < n ? (t - tr.samples[j].t) / TRAIL_SECS : 1;   // 0 = newest
      const f = Math.max(0, 1 - age);
      tmpD.copy(tmpC).multiplyScalar(width * (0.25 + 0.75 * f));
      pos.set([p.x + tmpD.x, p.y + tmpD.y, p.z + tmpD.z, p.x - tmpD.x, p.y - tmpD.y, p.z - tmpD.z], i * 6);
      const al = i < n ? f * f * 0.85 : 0;
      cl.set([col.r * al, col.g * al, col.b * al, al, col.r * al, col.g * al, col.b * al, al], i * 8);
    }
    tr.mesh.geometry.attributes.position.needsUpdate = true;
    tr.mesh.geometry.attributes.color.needsUpdate = true;
    tr.mesh.visible = true;
  });
  rec.trailT = t;
}

// ---------------------------------------------------------------------------
// Camera presets
// ---------------------------------------------------------------------------
function presets() {
  const S = api.project.stage;
  const W = S.width, D = S.depth;
  const span = Math.max(W, D * 1.2);
  // distance so the whole stage width fits the current panel shape
  const vf = THREE.MathUtils.degToRad(camera.fov);
  const hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
  const fitW = (W * 0.56) / Math.tan(hf / 2);
  const fitD = (D * 0.62) / Math.tan(vf / 2);
  const dist = Math.max(fitW, fitD);
  return {
    audience: { pos: [0, Math.max(1.9 * U, dist * 0.2), D / 2 + dist * 0.72], target: [0, 1.0 * U, 0] },
    judges: { pos: [0, dist * 0.5, D / 2 + dist * 0.62], target: [0, 0, -D * 0.05] },
    top: { pos: [0, Math.max(fitW / 0.62 * 0.6, (D * 0.6) / Math.tan(vf / 2)) * 1.05 + 1, 0.01], target: [0, 0, 0] },
    side: { pos: [-(W / 2 + span * 0.75), 2.2 * U, D * 0.1], target: [0, 1.0 * U, 0] }
  };
}
let tween = null;
function goTo(view, animateIt = true) {
  if (!view) return;
  const to = { pos: new THREE.Vector3(...view.pos), target: new THREE.Vector3(...view.target) };
  if (!animateIt) { camera.position.copy(to.pos); controls.target.copy(to.target); controls.update(); return; }
  tween = { from: { pos: camera.position.clone(), target: controls.target.clone() }, to, t0: performance.now(), dur: 650 };
}
function snapTo(name) {
  if (name === 'saved') return goTo(api.project.settings.view3d || presets().audience);
  goTo(presets()[name]);
}
function saveView() {
  api.project.settings.view3d = { pos: camera.position.toArray(), target: controls.target.toArray() };
  api.markDirty();
  flash('#btnCamSaved');
}
function flash(sel) { const el = document.querySelector(sel); if (!el) return; el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 600); }

document.querySelectorAll('[data-cam]').forEach((b) => b.addEventListener('click', () => snapTo(b.dataset.cam)));
const lookSel = document.getElementById('look3d'), trailBtn = document.getElementById('btnTrails');
if (lookSel) { lookSel.value = look; lookSel.addEventListener('change', () => { look = lookSel.value; localStorage.setItem('sf.look3d', look); }); }
if (trailBtn) {
  trailBtn.classList.toggle('on', trailsOn);
  trailBtn.addEventListener('click', () => { trailsOn = !trailsOn; localStorage.setItem('sf.trails3d', trailsOn ? '1' : '0'); trailBtn.classList.toggle('on', trailsOn); });
}
document.getElementById('btnCamSave').addEventListener('click', saveView);

// ---------------------------------------------------------------------------
// Loop
// ---------------------------------------------------------------------------
function resize() {
  const w = host.clientWidth, h = host.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(host);

let firstFrame = true;
/** Rebuild the stage if its settings changed. Returns true when a rebuild happened. */
function ensureStage() {
  const k = JSON.stringify(api.project.stage);
  if (k === stageKey) return false;
  stageKey = k; buildStage();
  return true;
}

/** Off-screen renderer used by video export (audience camera at the export size). */
/** Off-screen renderer for video export. view: audience | judges | top | side | saved | current */
function createRecorder(w, h, view = 'audience') {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1);
  r.setSize(w, h, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  ensureStage();
  const cam = new THREE.PerspectiveCamera(camera.fov, w / h, 0.1, 2000);
  const saved = camera.aspect;
  camera.aspect = w / h;   // presets fit the stage to the video's shape
  const P = presets();
  camera.aspect = saved;
  let v;
  if (view === 'current') v = { pos: camera.position.toArray(), target: controls.target.toArray() };
  else if (view === 'saved') v = api.project.settings.view3d || P.audience;
  else v = P[view] || P.audience;
  cam.position.set(...v.pos);
  cam.lookAt(new THREE.Vector3(...v.target));
  return {
    canvas: r.domElement,
    render(dt) { ensureStage(); trailCam = cam; syncDancers(); animate(Math.min(0.1, dt || 1 / 30)); r.render(scene, cam); trailCam = null; },
    dispose() { r.dispose(); }
  };
}
function frame(now) {
  requestAnimationFrame(frame);
  const dtReal = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!host.offsetParent) return; // hidden (2D mode)
  const S = api.project.stage;
  const before = stageKey ? JSON.parse(stageKey) : null;
  if (ensureStage()) {
    const sizeChanged = !before || before.unit !== S.unit || before.width !== S.width || before.depth !== S.depth;
    if (sizeChanged) goTo(presets().audience, false);
  }
  if (firstFrame) { resize(); firstFrame = false; goTo(presets().audience, false); }
  if (tween) {
    const s = Math.min(1, (now - tween.t0) / tween.dur);
    const e = s < 0.5 ? 4 * s * s * s : 1 - Math.pow(-2 * s + 2, 3) / 2;
    camera.position.lerpVectors(tween.from.pos, tween.to.pos, e);
    controls.target.lerpVectors(tween.from.target, tween.to.target, e);
    if (s >= 1) tween = null;
  }
  controls.update();
  syncDancers();
  animate(dtReal);
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);

api.view3d = { snapTo, saveView, renderer, camera, controls, scene, createRecorder, recs };

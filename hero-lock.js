/* ═══════════════════════════════════════════════════════════
   Hero object · "The Pin-Tumbler Lock"  (Issue Nº 04, v2)
   How to build, and how to break.

   A procedural padlock: rose enamel body with a moss seam, brushed steel
   faceplate, polished brass shackle, and a real pin-tumbler mechanism
   inside (housing, plug, 5 key pins, 5 driver pins, 5 springs, shear line)
   plus a key whose bitting matches the key pins. A flower grows from the
   opened shackle at the end.

   The story is scrubbed by a single progress value (0..1) owned by
   script.js (scroll in pinned mode, tap/buttons otherwise):
     0.00  Fig. 01  Built        assembled, idling, follows the cursor
     0.34  Fig. 02  Taken apart  ghosted body, exploded view + labels
     0.80  Fig. 03  Picked       key slides in, pins ride the bitting to the
                                 shear line, plug turns, shackle pops
     1.00  Fig. 04  Bloom        a flower grows out of the shackle hole

   Loaded lazily by script.js; Three.js is pinned in the import map.
   ═══════════════════════════════════════════════════════════ */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const TAU = Math.PI * 2;

/* ── dimensions (lock units) ───────────────────────────── */
const BODY = { w: 2.2, h: 1.9, d: 1.3, r: 0.24 };
const SHACKLE = { R: 0.62, tube: 0.13, legIn: 0.5, rise: 0.78 };
const AXIS_Y = -0.42;            // plug axis, in body space
const PLUG_R = 0.255;            // = the shear line
const PLUG_Z = [-0.6, 0.71];     // back .. front face of the plug
const PIN_Z = [-0.42, -0.21, 0, 0.21, 0.42];
const KEY_PIN_L = [0.30, 0.18, 0.38, 0.24, 0.14];
const DRIVER_L = 0.28;
const SPRING_H = 0.45;           // modelled spring height (scaled to fit)
const PIN_R = 0.07;
const REST = -0.17;              // key pin bottom with no key
const CHAMBER_TOP = 0.9;         // top of the pin chambers (axis space)
const KEY = { tip: -0.58, shoulder: 0.72, peak: 0.17, bottom: -0.21 };
const CUT = KEY_PIN_L.map((l) => PLUG_R - l); // bitting = shear - key pin length

/* ── story curve helpers ───────────────────────────────── */
const seg = (p, a, b) => smoothstep(p, a, b);
const easeOutBack = (x) => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

function storyAt(p) {
  const explode = seg(p, 0.08, 0.3) * (1 - seg(p, 0.44, 0.56));
  const ghost = seg(p, 0.06, 0.22) * (1 - seg(p, 0.8, 0.9));
  const side = seg(p, 0.06, 0.28) * (1 - seg(p, 0.8, 0.93));
  const keyShow = seg(p, 0.18, 0.3);
  const insert = seg(p, 0.5, 0.665);
  const turn = seg(p, 0.675, 0.73);
  const popRaw = clamp((p - 0.725) / 0.06, 0, 1);
  const pop = popRaw <= 0 ? 0 : easeOutBack(popRaw);
  const swivel = seg(p, 0.78, 0.88);
  const bloom = clamp((p - 0.83) / 0.16, 0, 1);
  const labels = seg(p, 0.22, 0.3) * (1 - seg(p, 0.42, 0.48));
  const shearFlash = seg(p, 0.64, 0.67) * (1 - seg(p, 0.72, 0.78));
  const idle = 1 - seg(p, 0.02, 0.14);
  return { explode, ghost, side, keyShow, insert, turn, pop, swivel, bloom, labels, shearFlash, idle };
}

/* ── textures ──────────────────────────────────────────── */
function brushedTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#8a8a8a';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const y = Math.random() * 256;
    const v = 100 + Math.random() * 110;
    g.strokeStyle = `rgba(${v},${v},${v},${0.25 + Math.random() * 0.35})`;
    g.lineWidth = Math.random() < 0.85 ? 0.6 : 1.4;
    g.beginPath();
    const x0 = Math.random() * 256;
    g.moveTo(x0 - 160, y);
    g.lineTo(x0 + 160, y + (Math.random() - 0.5) * 0.8);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}

function engravingTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 160;
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = 'rgba(38, 48, 27, 0.78)';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '500 64px "JetBrains Mono", ui-monospace, monospace';
  if ('letterSpacing' in g) g.letterSpacing = '14px';
  g.fillText('PGP · Nº 04', 512, 62);
  g.font = '400 30px "JetBrains Mono", ui-monospace, monospace';
  if ('letterSpacing' in g) g.letterSpacing = '10px';
  g.fillStyle = 'rgba(38, 48, 27, 0.55)';
  g.fillText('PIN-TUMBLER · 5 PIN', 512, 124);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(80, 40, 52, 0.55)');
  grad.addColorStop(0.45, 'rgba(120, 60, 78, 0.22)');
  grad.addColorStop(1, 'rgba(154, 72, 98, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/* ── geometry builders ─────────────────────────────────── */
// Lathe profile for a pin; key pins get a rounded/pointed bottom.
function pinGeometry(len, pointed) {
  const r = PIN_R;
  const pts = pointed
    ? [[0, 0], [r * 0.35, 0.004], [r * 0.8, 0.035], [r, 0.07], [r, len - 0.012], [r - 0.012, len], [0, len]]
    : [[0, 0], [r - 0.012, 0], [r, 0.012], [r, len - 0.012], [r - 0.012, len], [0, len]];
  return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 24);
}

class Helix extends THREE.Curve {
  constructor(radius, turns, height) { super(); this.radius = radius; this.turns = turns; this.height = height; }
  getPoint(t, target = new THREE.Vector3()) {
    const a = t * this.turns * TAU;
    return target.set(Math.cos(a) * this.radius, t * this.height, Math.sin(a) * this.radius);
  }
}

// The key's blade profile, in (z, y) of the mechanism. Pins ride this edge.
const KEY_TOP = (() => {
  const pts = [[KEY.tip, -0.07]];
  PIN_Z.forEach((z, i) => {
    pts.push([z - 0.088, KEY.peak], [z - 0.022, CUT[i]], [z + 0.022, CUT[i]], [z + 0.088, KEY.peak]);
  });
  pts.push([KEY.shoulder, KEY.peak]);
  return pts;
})();
function keyTopAt(z) {
  if (z < KEY.tip || z > KEY.shoulder) return -Infinity;
  for (let i = 1; i < KEY_TOP.length; i++) {
    const [z1, y1] = KEY_TOP[i];
    if (z <= z1) {
      const [z0, y0] = KEY_TOP[i - 1];
      return lerp(y0, y1, (z - z0) / Math.max(1e-6, z1 - z0));
    }
  }
  return KEY.peak;
}

function keyGeometry() {
  const s = new THREE.Shape();
  s.moveTo(KEY.tip + 0.03, KEY.bottom);
  s.lineTo(KEY.tip, KEY.bottom + 0.06);
  KEY_TOP.forEach(([z, y]) => s.lineTo(z, y));
  s.lineTo(KEY.shoulder, KEY.peak + 0.05);     // shoulder stop
  s.lineTo(KEY.shoulder + 0.06, KEY.peak + 0.05);
  s.lineTo(KEY.shoulder + 0.06, KEY.bottom - 0.03);
  s.lineTo(KEY.shoulder, KEY.bottom - 0.03);
  s.lineTo(KEY.shoulder, KEY.bottom);
  s.closePath();
  const blade = new THREE.ExtrudeGeometry(s, {
    depth: 0.05, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 4,
  });
  blade.translate(0, 0, -0.025);
  blade.rotateY(-Math.PI / 2);                 // shape x -> z, extrusion -> x

  // Bow: a rounded head with a hole, in the same plane as the blade
  const bow = new THREE.Shape();
  bow.absarc(0, 0, 0.3, 0, TAU, false);
  const hole = new THREE.Path();
  hole.absarc(0.12, 0, 0.075, 0, TAU, true);
  bow.holes.push(hole);
  const bowGeo = new THREE.ExtrudeGeometry(bow, {
    depth: 0.08, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 36,
  });
  bowGeo.translate(KEY.shoulder + 0.34, -0.02, -0.04);
  bowGeo.rotateY(-Math.PI / 2);
  return { blade, bow: bowGeo };
}

// Curved petal / leaf surface: length along +y, width along x, cup along z.
function petalGeometry({ len, wid, cup, curl, colors, segU = 12, segV = 8, fold = 0, waviness = 0.006 }) {
  const pos = [];
  const col = [];
  const uv = [];
  const idx = [];
  const c0 = new THREE.Color(colors[0]);
  const c1 = new THREE.Color(colors[1]);
  const tmp = new THREE.Color();
  for (let i = 0; i <= segU; i++) {
    const u = i / segU;
    const base = smoothstep(u, 0, 0.32);
    const w = wid * Math.sqrt(Math.max(0, Math.sin(Math.PI * Math.pow(u, 1.25)))) * (0.22 + 0.78 * base);
    for (let j = 0; j <= segV; j++) {
      const v = (j / segV) * 2 - 1;
      const x = v * w;
      const y = u * len;
      let z = -cup * v * v * w + curl * Math.pow(u, 2.4) * len + fold * Math.abs(v) * w;
      z += Math.sin(v * 5 + u * 7) * waviness * u;
      pos.push(x, y, z);
      uv.push(j / segV, u);
      tmp.copy(c0).lerp(c1, Math.pow(u, 0.75) * (1 - 0.18 * Math.abs(v)));
      col.push(tmp.r, tmp.g, tmp.b);
    }
  }
  const row = segV + 1;
  for (let i = 0; i < segU; i++) {
    for (let j = 0; j < segV; j++) {
      const a = i * row + j, b = a + 1, c = a + row, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ── materials ─────────────────────────────────────────── */
function makeMaterials() {
  const brushed = brushedTexture();
  const ghostable = (m) => { m.transparent = true; m.userData.baseOpacity = 1; return m; };
  return {
    enamel: ghostable(new THREE.MeshPhysicalMaterial({
      color: 0xee9fb2, roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06,
      sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffe1ea),
    })),
    seam: ghostable(new THREE.MeshPhysicalMaterial({
      color: 0x6f8c43, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08,
    })),
    plate: ghostable(new THREE.MeshPhysicalMaterial({
      color: 0xeed8bd, metalness: 1, roughness: 0.34, roughnessMap: brushed, clearcoat: 0.2, clearcoatRoughness: 0.25,
    })),
    brass: new THREE.MeshPhysicalMaterial({ color: 0xe2b867, metalness: 1, roughness: 0.16, clearcoat: 0.6, clearcoatRoughness: 0.08 }),
    plugBrass: ghostable(new THREE.MeshPhysicalMaterial({ color: 0xd9ad5c, metalness: 1, roughness: 0.28 })),
    housing: ghostable(new THREE.MeshPhysicalMaterial({ color: 0xcfd3d8, metalness: 1, roughness: 0.35, side: THREE.DoubleSide })),
    keyPin: new THREE.MeshPhysicalMaterial({ color: 0xe6b55e, metalness: 1, roughness: 0.22 }),
    driver: new THREE.MeshPhysicalMaterial({ color: 0xdfe3e8, metalness: 1, roughness: 0.2 }),
    spring: new THREE.MeshPhysicalMaterial({ color: 0xaeb6bf, metalness: 1, roughness: 0.32 }),
    key: new THREE.MeshPhysicalMaterial({ color: 0xd9d6cc, metalness: 1, roughness: 0.24, clearcoat: 0.4 }),
    slot: new THREE.MeshStandardMaterial({ color: 0x1d2414, roughness: 0.8 }),
    shear: new THREE.MeshBasicMaterial({ color: 0xff5f8f, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
    stem: new THREE.MeshPhysicalMaterial({ color: 0x6b8f3a, roughness: 0.45, clearcoat: 0.3 }),
    leaf: new THREE.MeshPhysicalMaterial({
      vertexColors: true, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3, side: THREE.DoubleSide,
    }),
    petal: new THREE.MeshPhysicalMaterial({
      vertexColors: true, roughness: 0.55, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(0xffd3df),
      side: THREE.DoubleSide,
    }),
    pollen: new THREE.MeshStandardMaterial({ color: 0xf2c75c, roughness: 0.55 }),
    heart: new THREE.MeshStandardMaterial({ color: 0xb4c46a, roughness: 0.6 }),
  };
}

/* ── the model ─────────────────────────────────────────── */
function roundRect(w, h, r, asPath = false) {
  const s = asPath ? new THREE.Path() : new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
}

function buildLock(M) {
  const lock = new THREE.Group();
  const parts = {};
  const halfD = BODY.d / 2;

  // Body: rounded enamel block with a moss seam around the middle
  const body = new THREE.Mesh(new RoundedBoxGeometry(BODY.w, BODY.h, BODY.d, 6, BODY.r), M.enamel);
  body.renderOrder = 3;
  // Seam: a thin moss ring around the waist (a frame, not a slab, so it
  // doesn't show as a plate when the body is ghosted)
  const seamShape = roundRect(BODY.w + 0.02, BODY.h + 0.02, BODY.r + 0.01);
  seamShape.holes.push(roundRect(BODY.w - 0.16, BODY.h - 0.16, BODY.r - 0.06, true));
  const seamGeo = new THREE.ExtrudeGeometry(seamShape, { depth: 0.05, bevelEnabled: false, curveSegments: 10 });
  seamGeo.translate(0, 0, -0.025);
  const seam = new THREE.Mesh(seamGeo, M.seam);
  seam.renderOrder = 3;
  lock.add(body, seam);

  // Faceplate (brushed steel) + engraving
  const faceplate = new THREE.Group();
  const plateShape = roundRect(1.6, 1.26, 0.14);
  const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
    depth: 0.02, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 3, curveSegments: 8,
  });
  // planar UVs so the brushed texture runs horizontally
  {
    const pos = plateGeo.attributes.position;
    const uv = plateGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 1.6 + 0.5, pos.getY(i) / 1.26 + 0.5);
    plateGeo.translate(0, 0, -0.017);
  }
  const plate = new THREE.Mesh(plateGeo, M.plate);
  plate.position.set(0, -0.08, 0);
  plate.renderOrder = 2;
  const engraving = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.172),
    new THREE.MeshBasicMaterial({ map: engravingTexture(), transparent: true, depthWrite: false }),
  );
  engraving.position.set(0, 0.3, 0.02);
  engraving.renderOrder = 7;
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(PLUG_R + 0.04, 0.035, 14, 48), M.brass);
  bezel.position.set(0, AXIS_Y, 0.035);
  faceplate.add(plate, engraving, bezel);
  faceplate.position.z = halfD + 0.012;
  lock.add(faceplate);
  parts.faceplate = faceplate;
  parts.engraving = engraving;

  // Shackle: one tube, long left leg (pivot) + short right leg
  const { R, tube, legIn, rise } = SHACKLE;
  const top = BODY.h / 2;
  const path = new THREE.CurvePath();
  const yBottomL = top - legIn - 0.25;
  const yBottomR = top - legIn;
  const yArc = top + rise;
  path.add(new THREE.LineCurve3(new THREE.Vector3(-R, yBottomL, 0), new THREE.Vector3(-R, yArc, 0)));
  path.add(new THREE.CubicBezierCurve3(
    new THREE.Vector3(-R, yArc, 0), new THREE.Vector3(-R, yArc + R * 1.33, 0),
    new THREE.Vector3(R, yArc + R * 1.33, 0), new THREE.Vector3(R, yArc, 0),
  ));
  path.add(new THREE.LineCurve3(new THREE.Vector3(R, yArc, 0), new THREE.Vector3(R, yBottomR, 0)));
  const shackleGeo = new THREE.TubeGeometry(path, 160, tube, 20, false);
  const shackleMesh = new THREE.Mesh(shackleGeo, M.brass);
  shackleMesh.position.x = R;                          // pivot = left leg axis
  const capGeo = new THREE.SphereGeometry(tube, 20, 12);
  const capL = new THREE.Mesh(capGeo, M.brass); capL.position.set(-R + R, yBottomL, 0);
  const capR = new THREE.Mesh(capGeo, M.brass); capR.position.set(R + R, yBottomR, 0);
  // notch ring on the short leg (where the locking ball bites)
  const notch = new THREE.Mesh(new THREE.TorusGeometry(tube * 0.98, 0.018, 8, 28), M.plugBrass);
  notch.rotation.x = Math.PI / 2;
  notch.position.set(2 * R, yBottomR + 0.18, 0);
  const shackle = new THREE.Group();
  shackle.position.set(-R, 0, 0);
  shackle.add(shackleMesh, capL, capR, notch);
  // collar rings where the legs enter the body
  const collarGeo = new THREE.TorusGeometry(tube + 0.035, 0.03, 10, 32);
  [-R, R].forEach((x) => {
    const c = new THREE.Mesh(collarGeo, M.plate);
    c.rotation.x = Math.PI / 2;
    c.position.set(x, top + 0.01, 0);
    lock.add(c);
  });
  lock.add(shackle);
  parts.shackle = shackle;

  // ── Mechanism (axis space: y = 0 on the plug axis) ──
  const mech = new THREE.Group();
  mech.position.y = AXIS_Y;
  lock.add(mech);

  const housingLen = PLUG_Z[1] - PLUG_Z[0] - 0.08;
  const housing = new THREE.Group();
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, housingLen, 40, 1, true), M.housing);
  sleeve.rotation.x = Math.PI / 2;
  sleeve.position.z = (PLUG_Z[0] + PLUG_Z[1] - 0.08) / 2;
  const tower = new THREE.Mesh(new RoundedBoxGeometry(0.26, CHAMBER_TOP - 0.2 + 0.04, housingLen, 3, 0.04), M.housing);
  tower.position.set(0, (CHAMBER_TOP + 0.2) / 2, sleeve.position.z);
  housing.add(sleeve, tower);
  housing.renderOrder = 4;
  sleeve.renderOrder = 4; tower.renderOrder = 4;
  mech.add(housing);
  parts.housing = housing;

  // Shear line: a thin glowing strip where plug meets housing
  const shear = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.008, PLUG_Z[1] - PLUG_Z[0] + 0.1), M.shear);
  shear.position.set(0, PLUG_R, (PLUG_Z[0] + PLUG_Z[1]) / 2);
  shear.renderOrder = 6;
  mech.add(shear);
  parts.shear = shear;

  // Plug group turns with the key
  const plugGroup = new THREE.Group();
  mech.add(plugGroup);
  const plug = new THREE.Group();
  const plugLen = PLUG_Z[1] - PLUG_Z[0];
  const plugBody = new THREE.Mesh(new THREE.CylinderGeometry(PLUG_R - 0.004, PLUG_R - 0.004, plugLen, 40), M.plugBrass);
  plugBody.rotation.x = Math.PI / 2;
  plugBody.position.z = (PLUG_Z[0] + PLUG_Z[1]) / 2;
  plugBody.renderOrder = 5;
  const lip = new THREE.Mesh(new THREE.CylinderGeometry(PLUG_R + 0.02, PLUG_R + 0.02, 0.04, 40), M.brass);
  lip.rotation.x = Math.PI / 2;
  lip.position.z = PLUG_Z[1] - 0.02;
  const slot = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.4, 0.02, 2, 0.025), M.slot);
  slot.position.set(0, -0.02, PLUG_Z[1] + 0.002);
  const slotRound = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 20), M.slot);
  slotRound.rotation.x = Math.PI / 2;
  slotRound.position.set(0, 0.12, PLUG_Z[1] + 0.002);
  plug.add(plugBody, lip, slot, slotRound);
  plugGroup.add(plug);
  parts.plug = plug;
  parts.plugGroup = plugGroup;

  const keyPins = [];
  const drivers = [];
  const springs = [];
  const springGeo = new THREE.TubeGeometry(new Helix(0.055, 7, SPRING_H), 150, 0.011, 6, false);
  PIN_Z.forEach((z, i) => {
    const kp = new THREE.Mesh(pinGeometry(KEY_PIN_L[i], true), M.keyPin);
    kp.position.set(0, REST, z);
    plugGroup.add(kp);
    keyPins.push(kp);
    const dp = new THREE.Mesh(pinGeometry(DRIVER_L, false), M.driver);
    mech.add(dp);
    drivers.push(dp);
    const sp = new THREE.Mesh(springGeo, M.spring);
    mech.add(sp);
    springs.push(sp);
  });
  Object.assign(parts, { keyPins, drivers, springs, mech });

  // Key (child of the plug group so it turns with the plug)
  const keyGroup = new THREE.Group();
  const kg = keyGeometry();
  keyGroup.add(new THREE.Mesh(kg.blade, M.key), new THREE.Mesh(kg.bow, M.key));
  plugGroup.add(keyGroup);
  parts.key = keyGroup;

  // ── Flower, rooted in the short leg's hole ──
  const flower = new THREE.Group();
  const root = new THREE.Vector3(R, top - 0.05, 0);
  flower.position.copy(root);
  flower.scale.setScalar(1.35);
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.02, 0.32, 0.06),
    new THREE.Vector3(-0.12, 0.68, 0.16),
    new THREE.Vector3(-0.16, 1.02, 0.24),
    new THREE.Vector3(-0.08, 1.3, 0.3),
  ]);
  const stemGeo = new THREE.TubeGeometry(stemCurve, 64, 0.026, 8, false);
  const stem = new THREE.Mesh(stemGeo, M.stem);
  flower.add(stem);
  const stemIndexCount = stemGeo.index.count;

  const leafGeo = petalGeometry({ len: 0.46, wid: 0.13, cup: 0.15, curl: 0.18, fold: 0.35, colors: [0x58792c, 0x9cc35e], segU: 10, segV: 6 });
  const leaves = [[0.3, 0.2, -0.9, 1], [0.52, 2.6, -1.0, 0.82]].map(([t, ry, rz, s]) => {
    const pivot = new THREE.Group();
    pivot.position.copy(stemCurve.getPoint(t));
    pivot.rotation.set(0, ry, rz);
    const leaf = new THREE.Mesh(leafGeo, M.leaf);
    leaf.scale.setScalar(s);
    pivot.add(leaf);
    pivot.userData.t = t;
    flower.add(pivot);
    return pivot;
  });

  const head = new THREE.Group();
  const outerGeo = petalGeometry({ len: 0.36, wid: 0.15, cup: 0.38, curl: 0.16, colors: [0xc63f6c, 0xf9b3c8] });
  const innerGeo = petalGeometry({ len: 0.27, wid: 0.12, cup: 0.5, curl: 0.06, colors: [0xb83262, 0xf59ab6] });
  const petals = [];
  const addRing = (geo, n, offset, layer) => {
    for (let k = 0; k < n; k++) {
      const pivot = new THREE.Group();
      pivot.rotation.y = (k / n) * TAU + offset;
      const petal = new THREE.Mesh(geo, M.petal);
      petal.position.z = layer === 0 ? 0.03 : 0.012;
      pivot.add(petal);
      head.add(pivot);
      petals.push({ petal, layer, k });
    }
  };
  addRing(outerGeo, 6, 0, 0);
  addRing(innerGeo, 5, 0.3, 1);
  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), M.heart);
  heart.scale.set(1, 0.55, 1);
  heart.position.y = 0.02;
  head.add(heart);
  const pollen = new THREE.InstancedMesh(new THREE.SphereGeometry(0.013, 8, 6), M.pollen, 22);
  const m4 = new THREE.Matrix4();
  for (let k = 0; k < 22; k++) {
    const a = k * 2.399;                        // golden angle
    const r = 0.018 + 0.05 * Math.sqrt(k / 22);
    m4.makeTranslation(Math.cos(a) * r, 0.05 + (1 - r / 0.07) * 0.035, Math.sin(a) * r);
    pollen.setMatrixAt(k, m4);
  }
  head.add(pollen);
  const sepals = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.1, 10, 1, true), M.stem);
  sepals.position.y = -0.03;
  sepals.rotation.x = Math.PI;
  head.add(sepals);
  flower.add(head);
  lock.add(flower);
  Object.assign(parts, { flower, stem, stemCurve, stemIndexCount, leaves, head, petals });

  // label anchors (local to their parts)
  parts.anchors = {
    plug: { obj: plug, at: new THREE.Vector3(0, -PLUG_R, 0.3) },
    keypins: { obj: keyPins[0], at: new THREE.Vector3(0, KEY_PIN_L[0] / 2, 0) },
    drivers: { obj: drivers[0], at: new THREE.Vector3(0, DRIVER_L / 2, 0) },
    springs: { obj: springs[0], at: new THREE.Vector3(0.06, SPRING_H * 0.6, 0) },
    shear: { obj: shear, at: new THREE.Vector3(0, 0, (PLUG_Z[0] - PLUG_Z[1]) / 2) },
    key: { obj: keyGroup, at: new THREE.Vector3(0, -0.02, KEY.shoulder + 0.34) },
  };
  return { lock, parts };
}

/* ── contact shadow ────────────────────────────────────── */
function contactShadow() {
  const tex = shadowTexture();
  const mk = (size, op) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(size, size),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: op, toneMapped: false }),
    );
    m.rotation.x = -Math.PI / 2;
    return m;
  };
  const g = new THREE.Group();
  const wide = mk(4.2, 0.55); wide.scale.y = 0.5;
  const tight = mk(2.6, 0.7); tight.scale.y = 0.42; tight.position.y = 0.002;
  g.add(wide, tight);
  g.userData = { wide, tight };
  return g;
}

/* ═══════════════════════════════════════════════════════════
   mount
   ═══════════════════════════════════════════════════════════ */
export function mountLock({ figure, stage, labelLayer, story, onTap }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  let dprCap = 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  stage.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.95;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);

  scene.add(new THREE.HemisphereLight(0xfff3f7, 0x9db070, 0.5));
  const keyLight = new THREE.DirectionalLight(0xfff6ee, 2.1);
  keyLight.position.set(-3.5, 5, 4.5);
  const rim = new THREE.DirectionalLight(0xffc4d4, 1.6);
  rim.position.set(4.5, 2.2, -4);
  const fill = new THREE.DirectionalLight(0xe9f2dc, 0.55);
  fill.position.set(3, -1, 4);
  scene.add(keyLight, rim, fill);

  const M = makeMaterials();
  const { lock, parts } = buildLock(M);
  const rig = new THREE.Group();
  rig.add(lock);
  scene.add(rig);
  const shadow = contactShadow();
  shadow.position.y = -BODY.h / 2 - 0.12;
  scene.add(shadow);

  /* ── labels (HTML overlay, projected from 3D) ── */
  const labelEls = labelLayer ? Array.from(labelLayer.querySelectorAll('[data-part]')) : [];
  let svg = null;
  const lines = {};
  if (labelLayer) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'lock-leaders');
    svg.setAttribute('aria-hidden', 'true');
    labelLayer.prepend(svg);
    labelEls.forEach((el) => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('r', '3');
      svg.append(line, dot);
      lines[el.dataset.part] = { line, dot };
    });
  }

  /* ── input: cursor parallax + damped drag orbit + tap ── */
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const drag = { active: false, id: null, x0: 0, y0: 0, yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, moved: 0, last: 0 };
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const onMove = (e) => {
    if (!finePointer.matches) return;
    pointer.x = clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
    pointer.y = clamp((e.clientY / window.innerHeight) * 2 - 1, -1, 1);
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  canvas.addEventListener('pointerdown', (e) => {
    drag.active = true; drag.id = e.pointerId; drag.x0 = e.clientX; drag.y0 = e.clientY; drag.moved = 0;
    drag.startYaw = drag.tYaw; drag.startPitch = drag.tPitch;
    if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('is-dragging');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag.active || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    const dy = e.clientY - drag.y0;
    drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
    drag.tYaw = clamp(drag.startYaw + dx * 0.009, -0.75, 0.75);
    if (e.pointerType === 'mouse') drag.tPitch = clamp(drag.startPitch + dy * 0.005, -0.28, 0.32);
    drag.last = performance.now();
  });
  const endDrag = (e) => {
    if (!drag.active || (e && e.pointerId !== drag.id)) return;
    drag.active = false;
    canvas.classList.remove('is-dragging');
    drag.last = performance.now();
    if (drag.moved < 6 && onTap) onTap();
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', () => { drag.active = false; canvas.classList.remove('is-dragging'); });

  /* ── sizing / framing ── */
  let W = 1, H = 1;
  let redraw = null;              // set once the loop runs; avoids a blank frame on resize
  const resize = () => {
    W = Math.max(1, stage.clientWidth);
    H = Math.max(1, stage.clientHeight);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    if (redraw) redraw();
  };
  new ResizeObserver(resize).observe(stage);
  resize();

  const lookAt = new THREE.Vector3();
  function frameCamera(s, aspect) {
    // framing box (w, h) and centre per stage, blended
    const open = Math.max(s.pop, s.bloom);
    const fw = lerp(3.0, 4.9, s.explode) + open * 0.5;
    const fh = lerp(3.9, 4.95, s.explode) + open * 0.7;
    const cy = lerp(0.55, 0.6, s.explode) + open * 0.3;
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(fh / 2 / t, fw / 2 / (t * aspect)) + 1.2;
    const cx = -0.32 * s.explode;               // lean toward the key in the exploded view
    camera.position.set(cx, cy + dist * 0.16, dist);
    lookAt.set(cx, cy, 0);
    camera.lookAt(lookAt);
  }

  /* ── apply the story to the model ── */
  const v3 = new THREE.Vector3();
  function pose(p, t, interactive) {
    const s = storyAt(p);
    const e = s.explode;
    const stag = (i, n) => clamp(e * 1.25 - (i / n) * 0.25, 0, 1);

    // ghosting
    const g = s.ghost;
    const setOp = (m, solid, ghosted) => {
      m.opacity = lerp(solid, ghosted, g);
      m.depthWrite = m.opacity > 0.6;
    };
    setOp(M.enamel, 1, 0.1);
    setOp(M.seam, 1, 0.14);
    setOp(M.plate, 1, 0.22);
    setOp(M.plugBrass, 1, 0.42);
    M.housing.opacity = 0.24 * g;
    M.housing.depthWrite = false;
    parts.housing.visible = g > 0.01;
    parts.engraving.material.opacity = 1 - g * 0.8;

    // explode offsets along each part's axis
    parts.faceplate.position.z = BODY.d / 2 + 0.012 + e * 0.75;
    parts.plug.position.set(0, -0.62 * stag(0, 4), 0.32 * stag(0, 4));

    // key: hidden until taken apart; then hovers out front and slides in
    const keyOut = lerp(1.3, 0, s.insert);
    parts.key.visible = s.keyShow > 0.01;
    parts.key.scale.setScalar(Math.max(0.001, s.keyShow));
    parts.key.position.set(0, parts.plug.position.y, keyOut + parts.plug.position.z);

    // pins ride the bitting as the key goes in
    const settled = [];
    PIN_Z.forEach((z, i) => {
      const ride = keyTopAt(z - keyOut);
      const bottom = s.keyShow > 0.01 && e < 0.02 ? Math.max(REST, ride) : REST;
      const kpTop = bottom + KEY_PIN_L[i];
      const ek = stag(1, 4);
      parts.keyPins[i].position.set(0, bottom + ek * 1.2, z);
      const dBottom = kpTop;
      const ed = stag(2, 4);
      parts.drivers[i].position.set(0, dBottom + ed * 1.55, z);
      const springBottom = dBottom + DRIVER_L;
      const springLen = Math.max(0.05, CHAMBER_TOP - springBottom);
      const es = stag(3, 4);
      parts.springs[i].position.set(0, springBottom + es * 1.9, z);
      parts.springs[i].scale.set(1, springLen / SPRING_H, 1);
      settled.push(Math.abs(kpTop - PLUG_R) < 0.01);
    });

    // shear line: visible while ghosted, flashes when every pin is set
    M.shear.opacity = clamp(g * 0.55 + s.shearFlash * 0.45, 0, 1);
    parts.shear.scale.y = 1 + s.shearFlash * 1.8;

    // plug turn, shackle pop + swivel
    parts.plugGroup.rotation.z = -s.turn * Math.PI / 2;
    const sh = parts.shackle;
    sh.position.y = e * 0.5 + s.pop * 0.5;
    sh.position.z = -e * 1.0;
    sh.rotation.y = s.swivel * Math.PI * 0.62;

    // flower
    const b = s.bloom;
    const grow = smoothstep(b, 0, 0.55);
    parts.flower.visible = b > 0.001;
    const segs = Math.max(1, Math.round(64 * grow));
    parts.stem.geometry.setDrawRange(0, Math.min(parts.stemIndexCount, segs * 8 * 6));
    parts.stemCurve.getPoint(Math.max(0.001, grow), v3);
    parts.head.position.copy(v3);
    const headScale = smoothstep(b, 0.25, 0.75);
    parts.head.scale.setScalar(Math.max(0.001, 0.25 + headScale * 0.75) * (b > 0 ? 1 : 0.001));
    parts.head.rotation.set(0.95 + Math.sin(t * 0.8) * 0.04 * interactive, 0.3, -0.18 + Math.sin(t * 0.6) * 0.05 * interactive);
    const open = smoothstep(b, 0.45, 1);
    parts.petals.forEach(({ petal, layer, k }) => {
      const closed = layer === 0 ? 0.12 : 0.05;
      const opened = layer === 0 ? 1.28 + (k % 2) * 0.08 : 0.82;
      petal.rotation.x = lerp(closed, opened, open) + Math.sin(t * 1.1 + k) * 0.03 * open * interactive;
    });
    parts.leaves.forEach((leaf, i) => {
      const ls = smoothstep(b, 0.2 + i * 0.12, 0.6 + i * 0.12);
      leaf.scale.setScalar(Math.max(0.001, ls));
    });

    // rig orientation
    const idleSwing = Math.sin(t * 0.32) * 0.38 * s.idle * interactive;
    const yaw = lerp(0.42 + idleSwing, -0.92, s.side) - s.bloom * (1 - s.side) * 0.12;
    const pitch = lerp(0.1, 0.24, s.side);
    rig.rotation.set(
      pitch + (pointer.sy * 0.1 + drag.pitch) * interactive,
      yaw + (pointer.sx * 0.2 + drag.yaw) * interactive,
      lerp(-0.05, 0, s.side),
    );
    rig.position.y = Math.sin(t * 1.4) * 0.045 * interactive;
    const sw = 1 - Math.sin(t * 1.4) * 0.04 * interactive;
    shadow.userData.wide.scale.set(sw * lerp(1, 1.25, e), 0.5 * sw, 1);
    shadow.userData.tight.material.opacity = 0.7 * (1 - e * 0.5);
    frameCamera(s, camera.aspect);
    return { s, settled };
  }

  /* ── labels ── */
  const proj = new THREE.Vector3();
  function placeLabels(alpha) {
    if (!labelLayer) return;
    labelLayer.style.opacity = alpha.toFixed(3);
    labelLayer.classList.toggle('is-on', alpha > 0.02);
    if (alpha <= 0.02) return;
    const L = labelLayer.getBoundingClientRect();
    const S = stage.getBoundingClientRect();
    const ox = S.left - L.left;
    const oy = S.top - L.top;
    svg.setAttribute('viewBox', `0 0 ${L.width} ${L.height}`);
    svg.setAttribute('width', L.width);
    svg.setAttribute('height', L.height);
    scene.updateMatrixWorld();
    // centre of the object on screen
    proj.set(0, 0.2, 0).applyMatrix4(lock.matrixWorld).project(camera);
    const cx = ox + (proj.x * 0.5 + 0.5) * W;
    const items = labelEls.map((el) => {
      const a = parts.anchors[el.dataset.part];
      proj.copy(a.at).applyMatrix4(a.obj.matrixWorld).project(camera);
      const x = ox + (proj.x * 0.5 + 0.5) * W;
      const y = oy + (-proj.y * 0.5 + 0.5) * H;
      const side = el.dataset.side || (x < cx ? 'l' : 'r');
      return { el, x, y, side, w: el.offsetWidth, h: el.offsetHeight, ly: y };
    });
    const pad = 6;
    ['l', 'r'].forEach((side) => {
      const col = items.filter((i) => i.side === side).sort((a, b) => a.y - b.y);
      for (let i = 1; i < col.length; i++) {
        const minY = col[i - 1].ly + col[i - 1].h + 8;
        if (col[i].ly < minY) col[i].ly = minY;
      }
    });
    items.forEach((it) => {
      const reach = Math.max(56, W * 0.11);
      let lx = it.side === 'r' ? it.x + reach : it.x - reach - it.w;
      lx = clamp(lx, pad, L.width - it.w - pad);
      const ly = clamp(it.ly - it.h / 2, pad, L.height - it.h - pad);
      it.el.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`;
      const ex = it.side === 'r' ? lx : lx + it.w;
      const ey = ly + it.h / 2;
      const midx = it.side === 'r' ? ex - 14 : ex + 14;
      const l = lines[it.el.dataset.part];
      l.line.setAttribute('points', `${it.x.toFixed(1)},${it.y.toFixed(1)} ${midx.toFixed(1)},${ey.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`);
      l.dot.setAttribute('cx', it.x.toFixed(1));
      l.dot.setAttribute('cy', it.y.toFixed(1));
    });
  }

  /* ── loop ── */
  let visible = true;
  let raf = 0;
  let shown = false;
  let p = story.target;
  let last = performance.now();
  let t = 0;
  let slowFrames = 0;
  let frames = 0;
  const frameTimes = [];
  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    frames++;
    // smooth the story value (reversible, frame-rate independent)
    p += (story.target - p) * (1 - Math.exp(-dt * 7));
    if (Math.abs(story.target - p) < 0.0005) p = story.target;
    // pointer + drag damping
    pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-dt * 4));
    pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-dt * 4));
    if (!drag.active && now - drag.last > 1600) {
      drag.tYaw *= Math.exp(-dt * 1.2);
      drag.tPitch *= Math.exp(-dt * 1.2);
    }
    drag.yaw += (drag.tYaw - drag.yaw) * (1 - Math.exp(-dt * 8));
    drag.pitch += (drag.tPitch - drag.pitch) * (1 - Math.exp(-dt * 8));

    const { s } = pose(p, t, 1);
    renderer.render(scene, camera);
    placeLabels(s.labels);

    // adaptive resolution: drop to DPR 1 if we're consistently slow
    frameTimes.push(dt);
    if (frameTimes.length > 90) frameTimes.shift();
    if (frames > 120 && dprCap > 1 && frameTimes.length === 90) {
      const avg = frameTimes.reduce((a, b) => a + b, 0) / 90;
      if (avg > 0.024) { slowFrames++; } else slowFrames = 0;
      if (slowFrames > 60) {
        dprCap = 1;
        renderer.setPixelRatio(1);
        resize();
      }
    }

    if (!shown) {
      shown = true;
      figure.classList.add('is-3d');
      figure.dataset.mode = '3d';
    }
    loop();
  };
  const loop = () => {
    if (!raf && visible && document.visibilityState === 'visible') {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };

  new IntersectionObserver((entries) => {
    visible = entries.some((en) => en.isIntersecting);
    if (visible) loop(); else stop();
  }).observe(stage);
  document.addEventListener('visibilitychange', () => (document.visibilityState === 'visible' ? loop() : stop()));

  canvas.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
    stop();
    figure.classList.remove('is-3d');
    figure.dataset.mode = 'static';
    if (labelLayer) labelLayer.classList.remove('is-on');
  });

  redraw = () => { pose(p, t, 1); renderer.render(scene, camera); };
  loop();

  // Still renderer (used to make the static fallback images)
  function renderStill(progress, size = 900) {
    const prev = { w: W, h: H, dpr: renderer.getPixelRatio() };
    renderer.setPixelRatio(1);
    renderer.setSize(size, size, false);
    camera.aspect = 1;
    camera.updateProjectionMatrix();
    const ps = { ...pointer }; const pd = { yaw: drag.yaw, pitch: drag.pitch };
    pointer.sx = pointer.sy = 0; drag.yaw = drag.pitch = 0;
    pose(progress, 2.2, 0);
    renderer.render(scene, camera);
    const url = canvas.toDataURL('image/webp', 0.86);
    Object.assign(pointer, ps); drag.yaw = pd.yaw; drag.pitch = pd.pitch;
    renderer.setPixelRatio(prev.dpr);
    renderer.setSize(prev.w, prev.h, false);
    camera.aspect = prev.w / prev.h;
    camera.updateProjectionMatrix();
    return url;
  }

  return {
    renderer, scene, camera, renderStill,
    stats: () => ({ frames, avgFrameMs: frameTimes.length ? (frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length) * 1000 : 0, dpr: renderer.getPixelRatio(), calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
  };
}

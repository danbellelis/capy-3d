import * as THREE from 'three';
import { patch } from './chunks.js';
import CAPY from './gen/capy.json';
import JAG from './gen/jaguar.json';

const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
export function geoFrom(m) {
  const q = new Uint16Array(bytes(m.pos).buffer), p = new Float32Array(q.length);
  for (let i = 0; i < q.length; i++) p[i] = m.lo[i % 3] + q[i] / 65535 * (m.hi[i % 3] - m.lo[i % 3]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(m.nor).buffer), 3, true));
  const c8 = bytes(m.col), c = new Float32Array(m.n * 3), f = new Float32Array(m.n), k = new THREE.Color();
  for (let i = 0; i < m.n; i++) { k.setRGB(c8[i * 4] / 255, c8[i * 4 + 1] / 255, c8[i * 4 + 2] / 255, THREE.SRGBColorSpace); k.toArray(c, i * 3); f[i] = c8[i * 4 + 3] / 255; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aFur', new THREE.BufferAttribute(f, 1));
  g.setIndex(new THREE.BufferAttribute(m.wide ? new Uint32Array(bytes(m.idx).buffer) : new Uint16Array(bytes(m.idx).buffer), 1));
  if (m.si) { g.setAttribute('skinIndex', new THREE.BufferAttribute(bytes(m.si), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(bytes(m.sw), 4, true)); }
  return g;
}

const RIM = `{ float rim = pow( 1.0 - clamp( dot( normalize( vViewPosition ), normal ), 0.0, 1.0 ), 3.0 ); rim *= smoothstep( .01, .12, dot( diffuseColor.rgb, vec3( .333 ) ) ); outgoingLight += uRim * rim * ( .35 + .65 * clamp( normal.y * .7 + .5, 0., 1. ) ); }`;
export const uRim = { value: new THREE.Color('#ffcf8a').multiplyScalar(.55) };

function furry(m, { shells, len, density, droop }) {
  const src = geoFrom(m), g = new THREE.InstancedBufferGeometry();
  for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
  g.setIndex(src.index); g.instanceCount = shells;
  const s = new Float32Array(shells); for (let i = 0; i < shells; i++) s[i] = i / (shells - 1 || 1);
  g.setAttribute('aShell', new THREE.InstancedBufferAttribute(s, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .8, 0), 4);
  const wind = { value: new THREE.Vector3(0, 0, 0) };
  const mat = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0 }), {
    key: 'fur' + density, uniforms: { uRim, uWind: wind },
    vpars: 'attribute float aShell; attribute float aFur; varying float vShell; varying vec3 vRest; varying float vFur; uniform vec3 uWind;',
    vert: 'vShell = aShell; vRest = position; vFur = aFur;',
    vertSkinned: `{ float L = ${len.toFixed(4)} * aFur * aShell; transformed += objectNormal * L; transformed += ( vec3(0., -${droop.toFixed(2)}, .55) + uWind ) * L * aShell; }`,
    fpars: `varying float vShell; varying vec3 vRest; varying float vFur; uniform vec3 uRim;
      float h31(vec3 p){ p = fract( p * .1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); }`,
    color: `vec3 fq = mat3( .36,.48,-.8, -.8,.6,0., .48,.64,.6 ) * ( vRest * vec3(1.,1.,.7) ) * ${density.toFixed(1)}; fq += .35 * sin( fq.yzx * .9 ); vec3 fc = floor( fq ); float fh = h31( fc );
      if ( vShell > .001 ) { if ( vFur < .04 ) discard; float fd = length( fract( fq ) - .5 - .22 * ( vec3( fh, fract( fh * 7.3 ), fract( fh * 13.7 ) ) - .5 ) ); if ( vShell > fh * 1.02 + .02 || fd > .66 * ( 1. - vShell * .72 ) ) discard; }
      diffuseColor.rgb *= mix( 1., mix( .58, 1.22, vShell ), smoothstep( 0., .3, vFur ) ) * mix( 1., .84 + .32 * fh, smoothstep( .0, .5, vShell ) * .8 + .2 );`,
    light: RIM });
  return { geo: g, mat, wind, base: src };
}

function eye(r, iris, slit) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 256, 256);
  const g = x.createRadialGradient(128, 128, 8, 128, 128, 62); g.addColorStop(0, iris[0]); g.addColorStop(.75, iris[1]); g.addColorStop(1, '#1a0d08');
  x.fillStyle = g; x.beginPath(); x.arc(128, 128, slit ? 60 : 62, 0, 7); x.fill();
  x.fillStyle = '#0b0605'; x.beginPath(); slit ? x.ellipse(128, 128, 13, 46, 0, 0, 7) : x.arc(128, 128, 38, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const geo = new THREE.SphereGeometry(r, 32, 24), uv = geo.attributes.uv, p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / r * .5, .5 + p.getY(i) / r * .5);           // planar projection, pupil on +-z
  const m = new THREE.Mesh(geo, patch(new THREE.MeshPhysicalMaterial({ map: t, roughness: .08, clearcoat: 1, clearcoatRoughness: .02, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .16 }), { key: 'eye' }));
  const glint = new THREE.MeshBasicMaterial({ color: '#ffffff' }); patch(glint, { key: 'gl' });
  const a = new THREE.Mesh(new THREE.SphereGeometry(r * .19, 10, 8), glint); a.position.set(r * .3, r * .42, -r * .86); m.add(a);
  const b = new THREE.Mesh(new THREE.SphereGeometry(r * .09, 8, 6), glint); b.position.set(-r * .3, -r * .2, -r * .93); m.add(b);
  return m;
}

function build(m, fur, withShadow = true) {
  const f = furry(m, fur), list = m.bones.map(b => { const o = new THREE.Bone(); o.name = b[0]; return o; }), root = new THREE.Group();
  m.bones.forEach(([, par, p], i) => { const q = par < 0 ? [0, 0, 0] : m.bones[par][2]; list[i].position.set(p[0] - q[0], p[1] - q[1], -(p[2] - q[2])); (par < 0 ? root : list[par]).add(list[i]); });
  root.updateMatrixWorld(true);
  const skel = new THREE.Skeleton(list), mesh = new THREE.SkinnedMesh(f.geo, f.mat); mesh.bind(skel, new THREE.Matrix4()); mesh.frustumCulled = false; mesh.receiveShadow = true; root.add(mesh);
  if (withShadow) { const sh = new THREE.SkinnedMesh(f.base, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sh.bind(skel, new THREE.Matrix4()); sh.castShadow = true; sh.frustumCulled = false; root.add(sh); }
  const B = {}, rest = {}; list.forEach(b => { B[b.name] = b; rest[b.name] = b.position.clone(); });
  // place helpers given in model space onto a bone
  const attach = (o, bone, x, y, z) => { const w = m.bones.find(b => b[0] === bone)[2]; o.position.set(x - w[0], y - w[1], -(z - w[2])); B[bone].add(o); return o; };
  return { root, mesh, B, rest, attach, wind: f.wind, setShells: n => { f.geo.instanceCount = n; } };
}

function lids(r, color) {
  const g = new THREE.SphereGeometry(r, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  return new THREE.Mesh(g, patch(new THREE.MeshStandardMaterial({ color, roughness: .8, side: THREE.DoubleSide }), { key: 'lid' }));
}

const std = (o, key) => patch(new THREE.MeshStandardMaterial(o), { key, uniforms: { uRim }, fpars: 'uniform vec3 uRim;', light: RIM });
export const SCARVES = { red: ['#E5383B', '#FFD166'], blue: ['#1E88E5', '#E3F2FD'], purple: ['#7B2CBF', '#FFB703'], green: ['#0F9D74', '#FFF3B0'], gold: ['#FFB000', '#7A2E00'], night: ['#2B2D55', '#7DF9FF'] };

function scarf() {
  const u = { cA: { value: new THREE.Color() }, cB: { value: new THREE.Color() } };
  const mat = patch(new THREE.MeshStandardMaterial({ roughness: .75, side: THREE.DoubleSide }), { key: 'scarf', uniforms: { ...u, uRim }, vpars: 'varying vec2 vS;', vert: 'vS = uv;', fpars: 'varying vec2 vS; uniform vec3 cA, cB, uRim;',
    color: 'float st = smoothstep(.32,.36,abs(fract(vS.x*9.)-.5)); diffuseColor.rgb = mix( cA, cB, (1.-st) * step(.0, vS.x) * .0 + smoothstep(.03,.0,abs(abs(vS.y-.5)-.36)) ); diffuseColor.rgb *= .86 + .14*sin(vS.x*180.)*sin(vS.y*40.);', light: RIM });
  const ring = new THREE.TorusGeometry(.39, .078, 16, 64); const p = ring.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)); p.setZ(i, p.getZ(i) * 1.25 + .012 * Math.sin(a * 7)); }
  ring.computeVertexNormals();
  const g = new THREE.Group(), r = new THREE.Mesh(ring, mat); r.castShadow = true; r.scale.set(1, 1.02, 1); g.add(r);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(.105, 16, 12), mat); knot.position.set(.1, .4, .04); knot.scale.set(1.1, .8, 1); knot.castShadow = true; g.add(knot);
  const tails = [0, 1].map(k => { const t = new THREE.PlaneGeometry(.19, .95, 4, 14); t.translate(0, -.475, 0); t.rotateX(-Math.PI / 2); t.rotateY(Math.PI); const uv = t.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i));
    const me = new THREE.Mesh(t, mat); me.position.set(.1 + k * .05, .42, .08); me.castShadow = true; me.userData.base = t.attributes.position.array.slice(); g.add(me); return me; });
  return { g, tails, set: k => { u.cA.value.set(SCARVES[k][0]); u.cB.value.set(SCARVES[k][1]); } };
}
function tangerine() {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(.165, 32, 24), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / .165; p.setY(i, p.getY(i) * .84 - .02 * Math.max(0, y) ** 8); }
  geo.computeVertexNormals();
  const o = new THREE.Mesh(geo, patch(new THREE.MeshPhysicalMaterial({ color: '#FF8A14', roughness: .42, clearcoat: .5, clearcoatRoughness: .35, emissive: '#ff5a00', emissiveIntensity: .12 }), { key: 'tan', vpars: 'varying vec3 vR;', vert: 'vR=position;', fpars: 'varying vec3 vR;', color: 'diffuseColor.rgb *= .93 + .1*sin(vR.x*190.)*sin(vR.y*190.)*sin(vR.z*190.);' }));
  o.castShadow = true; g.add(o);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.012, .018, .05, 8), std({ color: '#5b7a2a' }, 'st')); stem.position.y = .14; g.add(stem);
  const lg = new THREE.PlaneGeometry(.1, .2, 4, 8), q = lg.attributes.position; for (let i = 0; i < q.count; i++) { const v = (q.getY(i) + .1) / .2; q.setXYZ(i, q.getX(i) * Math.sin(Math.PI * Math.min(1, v * .95 + .03)) ** .7, .15 + .05 * Math.sin(v * 2.6) - Math.abs(q.getX(i)) * -.3, v * .2); } lg.computeVertexNormals();
  const leaf = new THREE.Mesh(lg, std({ color: '#4FAE3A', roughness: .5, side: THREE.DoubleSide }, 'lf')); leaf.rotation.y = .8; g.add(leaf); return g;
}

export function makeCapy({ shells = 16 } = {}) {
  const c = build(CAPY, { shells, len: .062, density: 62, droop: .35 });
  c.eyes = [1, -1].map(s => { const e = new THREE.Group(); const b = eye(.122, ['#8a4a1c', '#3a1b0c'], false); e.add(b); e.rotation.y = -s * .62; c.attach(e, 'head', .235 * s, 1.315, 1.03);
    const l = lids(.13, '#6d3d20'); e.add(l); return { e, b, l }; });
  c.scarf = scarf(); c.scarf.set('red'); c.attach(c.scarf.g, 'chest', 0, .92, .5); c.scarf.g.rotation.x = .5;
  c.fruit = tangerine(); c.attach(c.fruit, 'head', 0, 1.585, .8);
  c.fruitY = c.fruit.position.y;
  return c;
}
export function makeJaguar({ shells = 9 } = {}) {
  const c = build(JAG, { shells, len: .032, density: 72, droop: .3 });
  c.eyes = [1, -1].map(s => { const e = new THREE.Group(); const b = eye(.082, ['#fff27a', '#e39a00'], true); b.material.emissiveIntensity = .5; e.add(b); e.rotation.y = -s * .3; c.attach(e, 'head', .15 * s, 1.375, 1.185);
    const l = lids(.089, '#a85a1c'); e.add(l); l.rotation.set(.35, 0, s * .32); return { e, b, l }; });
  const tm = std({ color: '#fffaf0', roughness: .3 }, 'tooth');
  for (const s of [1, -1]) { const t = new THREE.Mesh(new THREE.ConeGeometry(.024, .11, 10), tm); t.rotation.x = Math.PI; c.attach(t, 'head', .082 * s, 1.12, 1.4); const u = new THREE.Mesh(new THREE.ConeGeometry(.018, .07, 8), tm); c.attach(u, 'jaw', .06 * s, 1.165, 1.35); }
  return c;
}

/* ---------- procedural animation: every pose is layered, so states can blend ---------- */
const TAU = Math.PI * 2, L = THREE.MathUtils.lerp, damp = THREE.MathUtils.damp;
export function animate(c, s, dt) {
  // s: {phase, run 0-1, air 0-1, vy, slide 0-1, lean, hit 0-1, t, look:[x,y], happy, roar}
  const { B, rest } = c, cat = !!B.T0, P = s.phase * TAU, r = s.run, t = s.t;
  const amp = cat ? 1.15 : 1, br = Math.sin(t * 2.2) * (1 - r);
  const legs = [['FL', 0], ['FR', .11], ['BL', .5], ['BR', .6]];
  for (const [n, o] of legs) {
    const front = n[0] === 'F', a = P - o * TAU, sw = Math.sin(a), lift = Math.max(0, Math.cos(a));
    let up = sw * .85 * amp * r, low = (front ? -1 : 1) * lift * 1.15 * r;
    const ga = s.air; up = L(up, front ? -.95 : .95, ga); low = L(low, front ? .5 : -.35, ga);
    up = L(up, front ? -1.45 : 1.4, s.slide); low = L(low, front ? .15 : -.1, s.slide);
    B[n + 'u'].rotation.x = -up; B[n + 'l'].rotation.x = -low; B[n + 'u'].rotation.z = s.slide * (n[1] === 'L' ? .35 : -.35);
  }
  const b1 = Math.sin(P + .6), b2 = Math.cos(P + .4);
  B.hips.position.y = rest.hips.y + (Math.abs(Math.sin(P * .5 + .3)) * .15 - .05) * r * (1 - s.air) * (1 - s.slide) - s.slide * .4 + br * .008;
  B.hips.rotation.x = b1 * .17 * r * (1 - s.air) - s.vy * .035 * s.air + s.hit * .25; B.hips.rotation.z = -s.lean * .28 + s.hit * Math.sin(t * 34) * .12; B.hips.rotation.y = -s.lean * .32;
  B.chest.rotation.x = -b1 * .26 * r * (1 - s.air) + s.slide * .05; B.chest.rotation.y = -s.lean * .16;
  const sq = 1 + br * .012 + b2 * .02 * r; B.chest.scale.set(sq, sq, 1);
  B.neck.rotation.x = b1 * .13 * r + s.slide * .12 - s.happy * .12; B.head.rotation.x = -B.hips.rotation.x * .7 + s.look[1] + b2 * .05 * r - s.roar * .3 + s.slide * .1; B.head.rotation.y = s.look[0]; B.head.rotation.z = -s.lean * .22 + s.happy * Math.sin(t * 9) * .1;
  const ear = Math.sin(t * 1.7) > .93 ? Math.sin(t * 40) * .3 : 0;
  for (const k of ['earL', 'earR']) { const d = k === 'earL' ? 1 : -1; B[k].rotation.x = r * (.25 + b1 * .22) + ear * (d > 0 ? 1 : .2) + s.hit * .5; B[k].rotation.z = -d * (r * .2 + s.hit * .4); }
  if (cat) { for (let i = 0; i < 4; i++) { const T = B['T' + i]; T.rotation.y = Math.sin(t * (2 + r * 5) - i * .8) * (.28 - r * .1); T.rotation.x = Math.sin(P - i * .7) * .16 * r + (i > 1 ? .12 : -.05); } B.jaw.rotation.x = -(.08 + .12 * r * Math.max(0, b2) + s.roar * .55); }
  c.blink = (c.blink ?? 2) - dt; const bl = c.blink < 0 ? Math.sin(Math.min(1, -c.blink / .16) * Math.PI) : 0; if (c.blink < -.16) c.blink = 1.6 + Math.random() * 3;
  c.eyes.forEach((e, i) => { const open = cat ? .02 : -.12 + s.happy * .25 - s.hit * .5; e.l.rotation.x = -L(open, 1.3, bl); });
  if (c.scarf) {
    const back = .35 + r * .65; for (const [k, me] of c.scarf.tails.entries()) { const p = me.geometry.attributes.position, b = me.userData.base; for (let i = 0; i < p.count; i++) { const q = Math.abs(b[i * 3 + 2]) / .95, w = Math.sin(t * (5 + 7 * r) - q * 5 + k * 1.3) * q;
      p.setXYZ(i, b[i * 3] + w * .1 + q * (.2 + k * .22) - s.lean * q * .4, b[i * 3 + 1] + w * .13 * back - q * q * .95 * (1 - back) - s.vy * q * .05 * s.air + q * (.12 + .3 * r), q * .95 * L(.45, 1, back)); } p.needsUpdate = true; me.geometry.computeVertexNormals(); }
    c.fv = (c.fv || 0) + ((c.fruitY - c.fruit.position.y) * 260 - (c.fv || 0) * 11 - (s.jolt || 0)) * dt; c.fruit.position.y = Math.max(c.fruitY - .012, c.fruit.position.y + c.fv * dt); c.fruit.rotation.z = Math.sin(P) * .05 * r - s.lean * .2; 
  }
  c.wind.value.set(-s.lean * .5, -s.vy * .06 * s.air, r * .55);
}
export const pose = () => ({ phase: 0, run: 0, air: 0, vy: 0, slide: 0, lean: 0, hit: 0, t: 0, look: [0, 0], happy: 0, roar: 0 });

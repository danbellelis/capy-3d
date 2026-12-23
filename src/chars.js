import * as THREE from 'three';
import { patch } from './chunks.js';
import CAPY from './gen/capy.json';
import { dresser } from './costumes.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

import { geoFrom, uRim } from './mesh.js';
export { geoFrom, uRim }; export { animate, pose } from './motion.js';
const RIM = `{ float rim = pow( 1.0 - clamp( dot( normalize( vViewPosition ), normal ), 0.0, 1.0 ), 3.0 ); rim *= smoothstep( .01, .12, dot( diffuseColor.rgb, vec3( .333 ) ) ); outgoingLight += uRim * rim * ( .35 + .65 * clamp( normal.y * .7 + .5, 0., 1. ) ); }`;

const furs = new Map();
function furry(m, o) { if (!furs.has(m)) furs.set(m, furry0(m, o)); return furs.get(m); } // copies of one animal share geometry
function furry0(m, { shells, len, density, droop }) {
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

export function eye(r, iris, slit, big) { // big: a wide cartoon eye with a painted iris
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 256, 256);
  const g = x.createRadialGradient(128, 128, 8, 128, 128, 62); g.addColorStop(0, iris[0]); g.addColorStop(.75, iris[1]); g.addColorStop(1, '#1a0d08');
  x.fillStyle = g; x.beginPath(); x.arc(128, 128, slit ? 60 : 62, 0, 7); x.fill();
  x.fillStyle = '#0b0605'; x.beginPath(); slit ? x.ellipse(128, 128, 13, 46, 0, 0, 7) : x.arc(128, 128, 38, 0, 7); x.fill();
  if (big) { x.fillStyle = '#efe6d6'; x.fillRect(0, 0, 256, 256); const q = x.createRadialGradient(128, 150, 10, 128, 128, 84); q.addColorStop(0, '#ffc25e'); q.addColorStop(.55, iris[0]); q.addColorStop(.9, iris[1]); q.addColorStop(1, '#1d0c06'); x.fillStyle = q; x.beginPath(); x.arc(128, 128, 88, 0, 7); x.fill(); x.save(); x.translate(128, 128); for (let i = 0; i < 70; i++) { x.rotate(.0898); x.strokeStyle = i % 3 ? 'rgba(255,205,120,.28)' : 'rgba(50,18,6,.35)'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(0, 44); x.lineTo(0, 78); x.stroke(); } x.restore(); x.fillStyle = '#0a0504'; x.beginPath(); x.arc(128, 128, 46, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const geo = new THREE.SphereGeometry(r, 32, 24), uv = geo.attributes.uv, p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / r * .5, .5 + p.getY(i) / r * .5);           // planar projection, pupil on +-z
  const m = new THREE.Mesh(geo, patch(new THREE.MeshPhysicalMaterial({ map: t, roughness: .08, clearcoat: 1, clearcoatRoughness: .02, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: big ? .1 : .16 }), { key: 'eye' }));
  const glint = new THREE.MeshBasicMaterial({ color: '#ffffff' }); patch(glint, { key: 'gl' });
  const a = new THREE.Mesh(new THREE.SphereGeometry(r * (big ? .2 : .19), 14, 10), glint); a.position.set(r * .27, r * .36, -r * (big ? .87 : .86)); big && a.scale.set(1, 1.15, .4); m.add(a);
  const b = new THREE.Mesh(new THREE.SphereGeometry(r * .09, 8, 6), glint); b.position.set(-r * .3, -r * .2, -r * .93); m.add(b);
  return m;
}

export function build(m, fur, withShadow = true) {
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

export function lids(r, color) {
  const g = new THREE.SphereGeometry(r, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  return new THREE.Mesh(g, patch(new THREE.MeshStandardMaterial({ color, roughness: .8, side: THREE.DoubleSide }), { key: 'lid' }));
}

export const std = (o, key) => patch(new THREE.MeshStandardMaterial(o), { key, uniforms: { uRim }, fpars: 'uniform vec3 uRim;', light: RIM });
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
  const c = build(CAPY, { shells, len: .058, density: 84, droop: .4 }); c.capy = true;
  c.eyes = [1, -1].map(s => { const e = new THREE.Group(), b = eye(.13, ['#d9822b', '#7a3d14'], false, true); e.add(b); b.rotation.y = s * .3; e.rotation.y = -s * .36; c.attach(e, 'head', .172 * s, 1.385, 1.075);
    const l = lids(.1365, '#9c5a2c'), u = lids(.1355, '#c98a50'); e.add(l, u); return { e, b, l, u }; });
  const browMat = std({ color: '#3f1d0e', roughness: .9 }, 'brow'); c.brows = [1, -1].map((s, i) => { const w = new THREE.Mesh(new THREE.CapsuleGeometry(.024, .11, 6, 14), browMat), g = new THREE.Group(); w.rotation.z = Math.PI / 2; g.add(w); g.position.set(-.004 * s, .126, -.09); g.userData = { y: .126, s }; c.eyes[i].e.add(g); return g; }); // brows ride on the eyes
  const tm = std({ color: '#fffaf0', roughness: .25 }, 'tooth'); for (const s of [1, -1]) { const t = new THREE.Mesh(new RoundedBoxGeometry(.058, .085, .03, 3, .012), tm); c.attach(t, 'head', .031 * s, 1.0, 1.285); }
  const tg = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), std({ color: '#ff7f8a', roughness: .4 }, 'tongue')); tg.scale.set(.1, .028, .17); c.attach(tg, 'jaw', 0, .995, 1.05);
  c.scarf = scarf(); c.scarf.set('red'); c.attach(c.scarf.g, 'chest', 0, .92, .5); c.scarf.g.rotation.x = .5;
  c.fruit = tangerine(); c.attach(c.fruit, 'head', 0, 1.585, .75);
  c.topY = c.fruit.position.y; c.top = c.fruit; dresser(c);
  return c;
}

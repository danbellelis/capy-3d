// Modelling kit: mesh builder, plants, shared materials. Every world is assembled from these parts.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { G, patch } from './chunks.js';
import { geoFrom, uRim } from './mesh.js';
import P_GATE from './gen/p_gate.json'; import P_RA from './gen/p_rockA.json'; import P_RB from './gen/p_rockB.json';
import P_PENG from './gen/penguin.json'; import P_PIL from './gen/p_pillar.json'; import P_LOG from './gen/p_log.json'; import P_IDOL from './gen/p_idol.json';

let seed = 7; export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const v = seed / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Cl = h => new THREE.Color(h), UP = V3(0, 1, 0);

export class Geo { // small mesh builder with colour + sway weight per vertex
  constructor() { this.p = []; this.n = []; this.c = []; this.s = []; this.i = []; }
  v(p, n, c, s = 0) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.c.push(c.r, c.g, c.b); this.s.push(s); return this.p.length / 3 - 1; }
  tube(pts, rad, cA, cB, seg = 8, flute = 0) {
    const cur = new THREE.CatmullRomCurve3(pts), N = pts.length * 4, F = cur.computeFrenetFrames(N), st = this.p.length / 3;
    for (let a = 0; a <= N; a++) { const t = a / N, o = cur.getPointAt(t), r = rad(t); for (let b = 0; b <= seg; b++) { const w = b / seg * 6.2832, k = 1 + flute * (1 - t) ** 6 * Math.max(0, Math.cos(w * 4)) * 1.6; const n = F.normals[a].clone().multiplyScalar(Math.cos(w)).addScaledVector(F.binormals[a], Math.sin(w)); this.v(o.clone().addScaledVector(n, r * k), n, cA.clone().lerp(cB, t).multiplyScalar(.8 + .35 * Math.abs(Math.sin(w * 3 + a * .7))), 0); } }
    for (let a = 0; a < N; a++) for (let b = 0; b < seg; b++) { const q = st + a * (seg + 1) + b, r = q + seg + 1; this.i.push(q, r, q + 1, q + 1, r, r + 1); }
  }
  leaf(o, dir, nrm, len, wid, cA, cB, sway, fold = .25, seg = 1, bend = 0, soft = null) { // tapered blade with a mid-rib
    const side = V3().crossVectors(dir, nrm).normalize(), st = this.p.length / 3, up = V3().crossVectors(side, dir).normalize(); if (up.dot(nrm) < 0) up.negate();
    for (let a = 0; a <= seg + 1; a++) { const t = a / (seg + 1), w = wid * Math.sin(Math.PI * Math.min(1, t * .86 + .08)) ** .8 * (t >= 1 ? .06 : 1), m = o.clone().addScaledVector(dir, len * t).addScaledVector(up, -bend * t * t * len), c = cA.clone().lerp(cB, t), n = soft || up;
      this.v(m.clone().addScaledVector(side, -w).addScaledVector(up, w * fold), n, c, sway * (.4 + t)); this.v(m, n, c.clone().multiplyScalar(.82), sway * (.4 + t)); this.v(m.clone().addScaledVector(side, w).addScaledVector(up, w * fold), n, c, sway * (.4 + t)); }
    for (let a = 0; a <= seg; a++) { const q = st + a * 3; this.i.push(q, q + 3, q + 1, q + 1, q + 3, q + 4, q + 1, q + 4, q + 2, q + 2, q + 4, q + 5); }
  }
  card(o, dir, nrm, len, wid, cA, cB, sway, soft) {
    const s = V3().crossVectors(dir, nrm).normalize(), n = soft || nrm, m = o.clone().addScaledVector(dir, len * .45).addScaledVector(nrm, wid * .3), cm = cA.clone().lerp(cB, .55);
    const a = this.v(o, n, cA, sway * .5), b = this.v(m.clone().addScaledVector(s, wid), n, cm, sway), c = this.v(o.clone().addScaledVector(dir, len), n, cB, sway * 1.3), d = this.v(m.addScaledVector(s, -wid), n, cm.clone().multiplyScalar(.86), sway); this.i.push(a, b, c, a, c, d);
  }
  core(c, r, col) { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, st = this.p.length / 3; for (let i = 0; i < p.count; i++) { const n = V3(p.getX(i), p.getY(i), p.getZ(i)); this.v(V3(c.x + n.x * r.x, c.y + n.y * r.y, c.z + n.z * r.z), n, col.clone().multiplyScalar(.75 + .5 * Math.max(0, n.y)), .05); this.i.push(st + i); } }
  blob(c, r, n, size, cIn, cOut, sway) { // leafy puff: leaves on a shell, lit by the puff's own round normal
    for (let k = 0; k < n; k++) { const y = 1 - 2 * (k + .5) / n, a = k * 2.39996, q = Math.sqrt(1 - y * y), d = V3(Math.cos(a) * q, y, Math.sin(a) * q); const rr = rnd(.72, 1.08), o = c.clone().add(V3(d.x * r.x, d.y * r.y, d.z * r.z).multiplyScalar(rr)); const dir = d.clone().add(V3(rnd(-.8, .8), rnd(-1.1, .2), rnd(-.8, .8))).normalize(), nn = d.clone().add(V3(0, .35, 0)).normalize(), hi = Math.max(0, d.y * .5 + .5) * (rr - .3);
      this.card(o, dir, nn, size * rnd(.75, 1.25), size * .34, cIn.clone().lerp(cOut, hi * .75), cIn.clone().lerp(cOut, hi * 1.2 + rnd(.25) - .05), sway, nn); }
  }
  add(geo, { p = [0, 0, 0], s = 1, r = [0, 0, 0], c = '#fff', c2 = c, g = 0, v = .06, m } = {}) { // merge a primitive; colour runs c (bottom) to c2 (top), g = glow
    const q = geo.attributes.position, nn = geo.attributes.normal, M = new THREE.Matrix4().compose(V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), Array.isArray(s) ? V3(...s) : V3(s, s, s)), N = new THREE.Matrix3().getNormalMatrix(M), st = this.p.length / 3, a = Cl(c), b = Cl(c2); geo.computeBoundingBox(); const lo = geo.boundingBox.min.y, H = geo.boundingBox.max.y - lo || 1;
    for (let i = 0; i < q.count; i++) { const o = V3().fromBufferAttribute(q, i), t = (o.y - lo) / H, k = a.clone().lerp(b, t).multiplyScalar(1 - v + 2 * v * t); if (m) { const w = m(o, t, k); if (w) k.copy(w); } this.v(o.applyMatrix4(M), V3().fromBufferAttribute(nn, i).applyMatrix3(N).normalize(), k, g); }
    const ix = geo.index; if (ix) for (let i = 0; i < ix.count; i++) this.i.push(st + ix.getX(i)); else for (let i = 0; i < q.count; i++) this.i.push(st + i); return this;
  }
  box(w, h, d, o, r = .06) { return this.add(r <= .05 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), o); }
  ball(r, o, a = 16, b = 11) { return this.add(new THREE.SphereGeometry(r, a, b), o); }
  cyl(a, b, h, o, n = 14) { return this.add(new THREE.CylinderGeometry(a, b, h, n), o); }
  cone(r, h, o, n = 14) { return this.add(new THREE.ConeGeometry(r, h, n), o); }
  ring(R, r, o, a = 24, arc = 6.2832) { return this.add(new THREE.TorusGeometry(R, r, 8, a, arc), o); }
  done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aSway', new THREE.Float32BufferAttribute(this.s, 1)); g.setIndex(this.i); return g; }
}

const g1 = Cl('#0f3d1c'), g2 = Cl('#3f9a2b'), g3 = Cl('#a4d63c'), bark = Cl('#3a2618'), bark2 = Cl('#7a5636');
export const B = {
  tree(h, tone) { const g = new Geo(), lean = rnd(-.8, .8), dk = g1.clone().lerp(tone, .3); g.tube([V3(0, -.4, 0), V3(.1, h * .3, 0), V3(lean * .5, h * .65, .2), V3(lean, h, 0)], t => .62 * (1 - t * .62) + .5 * (1 - t) ** 12, bark, bark2, 14, .9);
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + rnd(1), y = h * rnd(.62, .85); g.tube([V3(lean * .6, y - .8, 0), V3(Math.cos(a) * 1.5 + lean * .7, y + .5, Math.sin(a) * 1.5), V3(Math.cos(a) * 2.7 + lean, y + 1.5, Math.sin(a) * 2.7)], t => .2 * (1 - t * .7), bark, bark2, 6); }
    for (let i = 0; i < 7; i++) { const a = i * 2.4, R = i ? rnd(1.9, 3) : 0; g.blob(V3(lean + Math.cos(a) * R, h + (i ? rnd(-1.4, .5) : 1.4), Math.sin(a) * R), V3(2.3, 1.5, 2.3), 170, .95, g1.clone().lerp(tone, .2), tone, .09); g.core(V3(lean + Math.cos(a) * R, h + (i ? -.6 : 1.3), Math.sin(a) * R), V3(1.75, 1.05, 1.75), dk); }
    for (let i = 0; i < 5; i++) { const a = rnd(6.28), R = rnd(1.5, 3), l = rnd(2, 4.6), o = V3(lean + Math.cos(a) * R, h - .8, Math.sin(a) * R); for (let k = 0; k < l * 4; k++) g.card(o.clone().add(V3(0, -k * .25, 0)), V3(rnd(-1, 1), -.7, rnd(-1, 1)).normalize(), V3(0, .5, 1).normalize(), .42, .13, g2, g3, .03 * k); }
    return g.done(); },
  palm() { const g = new Geo(), top = V3(1.1, 6.6, 0); g.tube([V3(0, -.3, 0), V3(.05, 2, 0), V3(.4, 4.4, 0), top], t => .27 * (1 - t * .45) + .16 * (1 - t) ** 8, bark2, Cl('#a98457'), 9);
    for (let i = 0; i < 12; i++) { const a = i * 2.399, el = .75 - i * .07, L = rnd(2.7, 3.5); const d = V3(Math.cos(a), 0, Math.sin(a)), at = t => top.clone().addScaledVector(d, L * t * (1 - .12 * t)).add(V3(0, L * (el * t - 1.15 * t * t), 0));
      for (let k = 1; k < 15; k++) { const t = k / 15, o = at(t), f = at(t + .02).sub(o).normalize(), s = V3().crossVectors(f, UP).normalize(), l = .85 * Math.sin(Math.PI * (t * .8 + .16)); for (const q of [1, -1]) g.card(o, s.clone().multiplyScalar(q).addScaledVector(f, .8).add(V3(0, -.3, 0)).normalize(), V3(0, 1, 0).addScaledVector(d, .3).normalize(), l * 1.12, .15, g2, Cl('#b5dc52'), .06 + .16 * t); }
      const pts = [0, .33, .66, 1].map(at); g.tube(pts, t => .035 * (1 - t * .8), g3, g2, 4); }
    return g.done(); },
  banana(n, L, tone) { const g = new Geo(); for (let i = 0; i < n; i++) { const a = i * 2.399 + rnd(.3), d = V3(Math.cos(a) * .62, rnd(.75, 1.25), Math.sin(a) * .62).normalize(), l = L * rnd(.75, 1.15), nn = V3(-d.x, .8, -d.z).normalize(); g.leaf(V3(Math.cos(a) * .08, 0, Math.sin(a) * .08), d, nn, l, l * .17, g1.clone().lerp(tone, .35), tone, .09, .28, 5, .45 + rnd(.3)); } return g.done(); },
  fern() { const g = new Geo(); for (let i = 0; i < 10; i++) { const a = i * 2.399, d = V3(Math.cos(a), 0, Math.sin(a)), L = rnd(.9, 1.35), at = t => d.clone().multiplyScalar(L * t).add(V3(0, L * (1.0 * t - .95 * t * t), 0)); for (let k = 1; k < 12; k++) { const t = k / 12, o = at(t), f = at(t + .03).sub(o).normalize(), s = V3().crossVectors(f, UP).normalize(); for (const q of [1, -1]) g.card(o, s.clone().multiplyScalar(q).addScaledVector(f, .5).normalize(), UP, .4 * Math.sin(Math.PI * (t * .85 + .12)), .062, g2, Cl('#8fcf3e'), .05 + .06 * t); } } return g.done(); },
  bush(tone, fl) { const g = new Geo(); g.blob(V3(0, .5, 0), V3(.95, .75, .9), 150, .46, g1, tone, .04); g.core(V3(0, .4, 0), V3(.75, .6, .7), g1); g.blob(V3(.8, .32, .2), V3(.6, .5, .6), 70, .4, g1, tone, .04);
    if (fl) for (let i = 0; i < 16; i++) { const a = i * 2.4, y = rnd(.25, 1.1), o = V3(Math.cos(a) * (1.05 - y * .45), y + .15, Math.sin(a) * (1 - y * .45)), d = o.clone().sub(V3(0, .4, 0)).normalize(); for (let k = 0; k < 5; k++) { const s = V3().crossVectors(d, UP).normalize().applyAxisAngle(d, k * 1.2566); g.leaf(o, s.addScaledVector(d, .35).normalize(), d, .15, .06, fl, Cl('#fff2d8'), .04, .1, 0, 0, d); } } return g.done(); },
  grass() { const g = new Geo(); for (let i = 0; i < 9; i++) { const a = i * 2.4, o = V3(Math.cos(a) * rnd(.28), 0, Math.sin(a) * rnd(.28)), h = rnd(.28, .62), w = .032, l = V3(rnd(-.22, .22), h, rnd(-.22, .22)), s = V3(Math.cos(a + 1), 0, Math.sin(a + 1)); const c0 = Cl('#1f5a1e'), c1 = Cl('#b9dd4a'); const n = V3(0, 1, .25).normalize(); const q = g.v(o.clone().addScaledVector(s, -w), n, c0, 0); g.v(o.clone().addScaledVector(s, w), n, c0, 0); g.v(o.clone().add(l.clone().multiplyScalar(.6)).addScaledVector(s, w * .7), n, c0.clone().lerp(c1, .55), .1); g.v(o.clone().add(l), n, c1, .24); g.i.push(q, q + 1, q + 2, q, q + 2, q + 3); } return g.done(); },
  flower(col) { const g = new Geo(); for (let f = 0; f < 3; f++) { const x = rnd(-.3, .3), z = rnd(-.3, .3), h = rnd(.35, .65), t = V3(x, h, z); g.tube([V3(x, 0, z), V3(x + .03, h * .5, z), t], () => .012, g2, g2, 4); for (let k = 0; k < 6; k++) { const a = k * 1.047; g.leaf(t, V3(Math.cos(a), .35, Math.sin(a)).normalize(), UP, .13, .05, col, Cl('#ffffff').lerp(col, .5), .14, .1, 0, 0, V3(0, 1, .3).normalize()); } g.leaf(t, UP, V3(0, 0, 1), .06, .035, Cl('#ffd23c'), Cl('#ffd23c'), .14, 0, 0); } return g.done(); },
  shroom() { const g = new Geo(); for (const [x, z, s] of [[0, 0, 1], [.24, .1, .65], [-.16, .2, .5]]) { g.tube([V3(x, 0, z), V3(x, .12 * s, z), V3(x, .28 * s, z)], () => .05 * s, Cl('#fff3dc'), Cl('#e8d3b0'), 8); const st = g.p.length / 3, R = 7, S = 14; for (let a = 0; a <= R; a++) for (let b = 0; b <= S; b++) { const t = a / R * 1.75, w = b / S * 6.2832, n = V3(Math.sin(t) * Math.cos(w), Math.cos(t), Math.sin(t) * Math.sin(w)); const dot = Math.sin(w * 4 + a) * Math.cos(a * 2.1) > .72 && a < 6; g.v(V3(x, .24 * s, z).add(V3(n.x * .2 * s, Math.max(-.02, n.y * .17) * s, n.z * .2 * s)), n, dot ? Cl('#fff7ea') : Cl('#e23b2e'), 0); } for (let a = 0; a < R; a++) for (let b = 0; b < S; b++) { const q = st + a * (S + 1) + b, r = q + S + 1; g.i.push(q, q + 1, r, q + 1, r + 1, r); } } return g.done(); },
  arch() { const g = new Geo(), at = t => V3(-9 + 18 * t, 8.6 - Math.sin(Math.PI * t) * 2.3, Math.sin(t * 7) * .5); g.tube([0, .2, .4, .6, .8, 1].map(at), () => .1, bark, g2, 6); for (let i = 0; i < 110; i++) { const t = rnd(.02, .98), o = at(t).add(V3(0, -rnd(.05), 0)), long = i % 5 === 0 ? rnd(4, 9) : 2; for (let k = 0; k < long; k++) g.card(o.clone().add(V3(rnd(-.12, .12), -k * .2, rnd(-.12, .12))), V3(rnd(-1, 1), -.9, rnd(-1, 1)).normalize(), V3(0, .4, 1).normalize(), .42, .14, g2, g3, .03 + .03 * k); } return g.done(); }
};

const TRANS = `{ float bl = pow( clamp( dot( -normalize( vViewPosition ), uSunV ), 0., 1. ), 2.5 ); outgoingLight += diffuseColor.rgb * uFogTint * bl * uBack; float rim = pow( 1. - abs( dot( normalize( vViewPosition ), normal ) ), 2. ); outgoingLight += uRim * rim * .12 * diffuseColor.g; }`;
export const uBack = { value: 1.1 };
export const leafMat = (wrap, key) => patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, side: THREE.DoubleSide }), { wrap, key: 'leaf' + key, uniforms: { uRim, uBack, uFogTint: G.uFogSun }, vpars: 'attribute float aSway;',
  vert: `#ifdef USE_INSTANCING\n float wx = instanceMatrix[3].x + instanceMatrix[3].z; transformed.x += aSway * ( sin( uTime * 1.6 + wx + position.y ) + .4 * sin( uTime * 4.1 + wx * 2. + position.z * 2. ) ); transformed.z += aSway * .6 * cos( uTime * 1.3 + wx );\n#endif`,
  fpars: 'uniform vec3 uRim, uFogTint; uniform float uBack;', light: TRANS });
const GRAIN = `{ vec3 gp = vGr * 5.; vec3 a1 = floor( gp ), f1 = fract( gp ); f1 = f1*f1*(3.-2.*f1); float gn = 0.; for ( int i = 0; i < 8; i++ ) { vec3 o = vec3( i & 1, ( i >> 1 ) & 1, i >> 2 ); vec3 w = mix( 1. - f1, f1, o ); vec3 q = fract( ( a1 + o ) * .1031 ); q += dot( q, q.zyx + 31.32 ); gn += w.x * w.y * w.z * fract( ( q.x + q.y ) * q.z ); } vec3 q2 = fract( floor( vGr * 42. ) * .1031 ); q2 += dot( q2, q2.zyx + 31.32 ); diffuseColor.rgb *= .78 + .36 * gn + .12 * fract( ( q2.x + q2.y ) * q2.z ); }`;
export const solid = (o = {}, x = {}) => patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88, ...o }), { uniforms: { uRim, ...(x.uniforms || {}) }, color: GRAIN, fpars: 'uniform vec3 uRim; varying vec3 vGr;' + (x.fpars || ''), light: `{ float rim = pow( 1. - clamp( dot( normalize( vViewPosition ), normal ), 0., 1. ), 3. ); outgoingLight += uRim * rim * .22; }` + (x.light || ''), key: 'solid' + (x.key || ''), wrap: x.wrap, vpars: 'varying vec3 vGr;' + (x.vpars || ''), vert: 'vGr = position;' + (x.vert || '') });
export const depthMat = (wrap, sway) => patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), { wrap, bend: false, key: 'dep' + sway, vpars: 'attribute float aSway;', vert: '' });


/* manufactured things: smooth, slightly glossy, with a glow weight per vertex */
export const uGlow = { value: 1 };
export const hard = (wrap, o = {}, x = {}) => patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, ...o }), { wrap, key: 'hard' + (x.key || ''), uniforms: { uRim, uGlow }, vpars: 'attribute float aSway; varying float vGl;', vert: 'vGl = aSway;' + (x.vert || ''), fpars: 'uniform vec3 uRim; uniform float uGlow; varying float vGl;', light: `{ float rim = pow( 1. - clamp( dot( normalize( vViewPosition ), normal ), 0., 1. ), 3. ); outgoingLight += uRim * rim * .25; outgoingLight += diffuseColor.rgb * vGl * uGlow; }` });
export const GEO = { gate: geoFrom(P_GATE), rockA: geoFrom(P_RA), rockB: geoFrom(P_RB), pillar: geoFrom(P_PIL), log: geoFrom(P_LOG), idol: geoFrom(P_IDOL), penguin: geoFrom(P_PENG) }; // sculpted props
for (const k in GEO) GEO[k].setAttribute('aSway', new THREE.BufferAttribute(new Float32Array(GEO[k].attributes.position.count), 1));
export const reseed = v => { seed = v; };
export { g1, g2, g3, bark, bark2 };
for (const k in GEO) GEO[k].userData.keep = true; // shared, never disposed with a world

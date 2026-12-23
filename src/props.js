// Interactive objects on the trail: gates, answer signs, letter tiles, obstacles, tangerines.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { patch, G } from './chunks.js';
import { solid, GEO } from './world.js';
export const LANE = 2.4;
const FONT = "'RubikLocal', sans-serif";
function canvasTex(w, h, draw, raw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = raw ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
const SIGN = { idle: ['#fff6df', '#e9d3a2', '#3b2110', '#7a4a22'], on: ['#fffdf2', '#ffe38a', '#3b2110', '#ff9a1f'], ok: ['#e9ffd2', '#9be35a', '#12400f', '#2f9e2f'], bad: ['#ffe0d6', '#f58b73', '#5c0f08', '#c4331d'] };
export const overlay = new THREE.Scene(); // drawn after the film look, so the words stay crisp
export function makeSign(text) {
  const g = new THREE.Group(), tex = {}; const he = /[֐-׿]/.test(text);
  const get = k => tex[k] ||= canvasTex(1024, 420, (x, w, h) => { const [a, b, ink, rim] = SIGN[k]; x.clearRect(0, 0, w, h); x.shadowColor = 'rgba(20,10,0,.55)'; x.shadowBlur = 26; x.shadowOffsetY = 14; x.fillStyle = rim; rr(x, 34, 26, w - 68, h - 74, 78); x.fill(); x.shadowColor = 'transparent';
    x.fillStyle = 'rgba(255,255,255,.28)'; rr(x, 44, 32, w - 88, 60, 50); x.fill(); const gr = x.createLinearGradient(0, 40, 0, h - 60); gr.addColorStop(0, a); gr.addColorStop(1, b); x.fillStyle = gr; rr(x, 58, 48, w - 116, h - 122, 58); x.fill(); x.strokeStyle = 'rgba(90,50,10,.16)'; x.lineWidth = 3; for (let i = 0; i < 6; i++) { x.beginPath(); const y = 80 + i * 40; x.moveTo(80, y); x.bezierCurveTo(350, y + 12 * Math.sin(i * 2), 700, y - 14 * Math.cos(i), w - 80, y + 6); x.stroke(); }
    let s = 210; x.direction = he ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.textBaseline = 'middle'; do { s -= 6; x.font = `800 ${s}px ${FONT}`; } while (x.measureText(text).width > w - 190); x.fillStyle = ink; x.fillText(text, w / 2, h / 2 - 8); }, true);
  const m = new THREE.MeshBasicMaterial({ map: get('idle'), transparent: true, depthTest: false, fog: false, toneMapped: false }); const p = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 1.6), m); p.renderOrder = 30; g.add(p); g.plane = p; get('on');
  g.state = k => { m.map = get(k); g.st = k; }; g.dispose = () => { Object.values(tex).forEach(t => t.dispose()); m.dispose(); p.geometry.dispose(); }; return g;
}
const tiles = {}; const boxG = new RoundedBoxGeometry(1.05, 1.05, .34, 5, .16);
export function makeTile(ch, tone) {
  const k = ch + tone; if (!tiles[k]) { const [a, b, ink] = { good: ['#c9ff8a', '#5cc92e', '#0e3d09'], bad: ['#ffc08a', '#f0701e', '#4a1500'], gold: ['#fff0b0', '#ffb52e', '#4a2400'] }[tone]; const t = canvasTex(256, 256, (x, w) => { const g = x.createLinearGradient(0, 0, 0, w); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, w); x.strokeStyle = 'rgba(255,255,255,.65)'; x.lineWidth = 9; rr(x, 20, 20, w - 40, w - 40, 36); x.stroke(); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 176px ${FONT}`; x.fillText(ch.toUpperCase(), w / 2, w / 2 + 10); });
    const face = patch(new THREE.MeshStandardMaterial({ map: t, roughness: .35, emissive: '#fff', emissiveMap: t, emissiveIntensity: .42 }), { key: 'tile' }), side = patch(new THREE.MeshStandardMaterial({ color: b, roughness: .4, emissive: b, emissiveIntensity: .35 }), { key: 'tile2' }); tiles[k] = [side, side, side, side, face, face]; }
  const g = new THREE.Group(), m = new THREE.Mesh(boxG, tiles[k]); m.castShadow = true; m.position.y = 1.25; g.add(m); g.box = m; return g;
}
let sm; const smat = () => sm ||= solid();
export function makeObstacle(kind) {
  const g = new THREE.Group(), add = (geo, x, y, s, ry = 0, sy = s) => { const m = new THREE.Mesh(geo, smat()); m.position.set(x, y, 0); m.scale.set(s, sy, s); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  if (kind === 'log') { const m = add(GEO.log, 0, -.08, 1, Math.random() < .5 ? Math.PI : 0); m.scale.z = 1.05; }
  if (kind === 'rock') { add(Math.random() < .5 ? GEO.rockA : GEO.rockB, 0, -.15, .92, Math.random() * 6); }
  if (kind === 'beam') { add(GEO.pillar, -1.12, -.1, .42, 0, .82); add(GEO.pillar, 1.12, -.1, .42, 1, .82); add(GEO.log, 0, 1.4, 1.12); }
  return g;
}
export function makeGate(final) {
  const g = new THREE.Group(), glow = solid({}, { fpars: 'uniform float uG;', uniforms: { uG: { value: 1.6 } }, key: 'gate', light: 'outgoingLight += diffuseColor.rgb * uG * smoothstep( .75, .95, diffuseColor.r ) * smoothstep( .62, .45, diffuseColor.b ) * step( diffuseColor.b * 1.6, diffuseColor.r );' });
  if (final) { const m = new THREE.Mesh(GEO.gate, glow); m.scale.set(1.35, 1.5, 1.5); m.castShadow = m.receiveShadow = true; g.add(m); for (const s of [-1, 1]) { const w = new THREE.Mesh(GEO.rockB, smat()); w.scale.set(1.9, 1.9, 1.1); w.position.set(3.5 * s, 0, 0); w.castShadow = true; g.add(w); const r = new THREE.Mesh(GEO.rockA, smat()); r.scale.set(1.6, 2.2, 1.2); r.position.set(5.3 * s, 0, 0); g.add(r); }
    const bars = new THREE.Group(), bm = patch(new THREE.MeshStandardMaterial({ color: '#c9a94a', roughness: .5 }), { key: 'bam', vpars: 'varying float vY;', vert: 'vY = position.y;', fpars: 'varying float vY;', color: 'diffuseColor.rgb *= mix( .45, 1., smoothstep( .0, .06, abs( fract( vY * 1.6 ) - .5 ) ) ) * mix( vec3(1.), vec3(.8,1.05,.6), .5+.5*sin(vY*3.) );' });
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 3.3, 14), bm); b.position.set(-1.05 + i * .42, 1.65, 0); b.castShadow = true; bars.add(b); } for (const y of [.55, 2.6]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.085, .085, 2.5, 12), bm); b.rotation.z = Math.PI / 2; b.position.set(0, y, .1); b.castShadow = true; bars.add(b); } bars.scale.y = 1.3; bars.position.y = 4.6; g.add(bars); g.bars = bars;
  } else for (const l of [-1, 0, 1]) { const m = new THREE.Mesh(GEO.gate, glow); m.position.set(l * LANE, 0, l ? 0 : -.1); m.scale.set(l ? 1 : 1.03, l ? 1.5 : 1.66, l ? 1 : 1.12); m.castShadow = m.receiveShadow = true; g.add(m); }
  return g;
}
export function makeFruit(scene, n = 80) {
  const s = new THREE.SphereGeometry(.27, 20, 14); s.scale(1, .86, 1); const m = patch(new THREE.MeshStandardMaterial({ color: '#ff8a12', roughness: .32, emissive: '#ff6200', emissiveIntensity: .45 }), { key: 'fr' }), lf = new THREE.SphereGeometry(.13, 8, 6); lf.scale(1, .22, .5); lf.translate(.09, .27, 0);
  const a = new THREE.InstancedMesh(s, m, n), b = new THREE.InstancedMesh(lf, patch(new THREE.MeshStandardMaterial({ color: '#4fb52c', roughness: .5, emissive: '#1f6a10', emissiveIntensity: .4 }), { key: 'fl' }), n); for (const e of [a, b]) { e.frustumCulled = false; e.count = 0; scene.add(e); } a.castShadow = true;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  return { draw(list, D, t) { let k = 0; for (const f of list) { const z = f.at === null ? f.z : -(f.at - D); if (z < -110 || k >= n) continue; p.set(f.x, f.y + Math.sin(t * 4 + f.at) * .06, z); M.compose(p, Q.setFromAxisAngle(Y, t * 3 + f.at * .3), one); a.setMatrixAt(k, M); b.setMatrixAt(k++, M); } a.count = b.count = k; a.instanceMatrix.needsUpdate = b.instanceMatrix.needsUpdate = true; } };
}
export function makeLaneGuides(scene) { // glowing chevrons that show which lane leads to which gate
  const u = { uL: { value: 0 }, uA: { value: 0 }, uF: { value: 60 } }, g = new THREE.PlaneGeometry(7.2, 90, 6, 60); g.rotateX(-Math.PI / 2); g.translate(0, .06, -46);
  const m = patch(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), { key: 'guide', uniforms: { ...u, uScr: G.uScroll }, vpars: 'varying vec3 vQ;', vert: 'vQ = position;', fpars: 'varying vec3 vQ; uniform float uL, uA, uF, uScr;', color: `float ln = floor( vQ.x / 2.4 + .5 ); float lx = abs( vQ.x - ln * 2.4 ); float on = 1. - smoothstep( .0, .6, abs( ln - uL ) ); float ch = fract( ( vQ.z + lx * .9 ) * .34 + uTime * 1.6 ); float v = smoothstep( .0, .08, ch ) * smoothstep( .34, .22, ch ) * smoothstep( .85, .7, lx ); v *= smoothstep( 0., 6., -vQ.z ) * smoothstep( uF, uF - 8., -vQ.z ); diffuseColor = vec4( mix( vec3( .9, .95, 1. ) * .16, vec3( 1., .55, .05 ) * 1.7, on ), v * uA );` });
  const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 4; scene.add(e); return u;
}
const plates = {};
export function makePlate(text, tone) { // a floating word: like a letter tile, but as wide as the word needs
  const k = text + tone; const w = Math.max(1.5, .55 + text.length * .33); if (!plates[k]) { const [a, b, ink] = { good: ['#c9ff8a', '#5cc92e', '#0e3d09'], bad: ['#ffc08a', '#f0701e', '#4a1500'], gold: ['#fff0b0', '#ffb52e', '#4a2400'] }[tone]; const H = 160, W = Math.round(H * w / .95), t = canvasTex(W, H, x => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(255,255,255,.65)'; x.lineWidth = 6; rr(x, 12, 12, W - 24, H - 24, 24); x.stroke(); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 104; do { x.font = `800 ${s}px ${FONT}`; s -= 4; } while (x.measureText(text).width > W - 44); x.fillText(text, W / 2, H / 2 + 5); });
    const face = patch(new THREE.MeshStandardMaterial({ map: t, roughness: .35, emissive: '#fff', emissiveMap: t, emissiveIntensity: .42 }), { key: 'tile' }), side = patch(new THREE.MeshStandardMaterial({ color: b, roughness: .4, emissive: b, emissiveIntensity: .35 }), { key: 'tile2' }); plates[k] = { mat: [side, side, side, side, face, face], geo: new RoundedBoxGeometry(w, .95, .3, 4, .14) }; }
  const g = new THREE.Group(), m = new THREE.Mesh(plates[k].geo, plates[k].mat); m.castShadow = true; m.position.y = 1.2; g.add(m); g.box = m; g.w = w; return g;
}

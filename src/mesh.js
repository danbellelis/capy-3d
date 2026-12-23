// Unpacks sculpted meshes from JSON; also holds the rim light colour every material shares.
import * as THREE from 'three';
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

export const uRim = { value: new THREE.Color('#ffcf8a').multiplyScalar(.55) };

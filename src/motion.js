// Character motion: a bounding gallop with real suspension, layered poses, and springs for everything soft (body, ears, hat, jaw, brows).
import * as THREE from 'three';
const TAU = Math.PI * 2, L = THREE.MathUtils.lerp, damp = THREE.MathUtils.damp, clamp = THREE.MathUtils.clamp, sin = Math.sin, cos = Math.cos, bell = k => sin(Math.PI * clamp(k, 0, 1));
export const pose = () => ({ ride: 0, up: 0, coil: 0, charge: 0, phase: 0, run: 0, air: 0, vy: 0, slide: 0, lean: 0, hit: 0, t: 0, look: [0, 0], happy: 0, roar: 0, fear: 0, focus: 0, dance: 0, idle: 0 });
const sp = () => ({ x: 0, v: 0 }), to = (o, target, k, d, dt) => { const n = dt > .02 ? 2 : 1, h = dt / n; for (let i = 0; i < n; i++) { o.v += ((target - o.x) * k - o.v * d) * h; o.x += o.v * h; } return o.x; };
const ACTS = { shake: 1.0, sniff: 1.7, yawn: 2.3, hop: 1.3, tilt: 1.9, wiggle: 1.9 }, NAMES = Object.keys(ACTS);
const LEGS = [['FL', .55], ['FR', .64], ['BL', 0], ['BR', .06]];
export function animate(c, s, dt) {
  const { B, rest } = c, me = !!c.capy, cat = !!B.T0, P = s.phase * TAU, r = s.run, t = s.t, air = s.air, gr = (1 - air) * (1 - s.slide), ride = s.ride || 0, dance = s.dance || 0, fear = s.fear || 0, focus = s.focus || 0;
  const M = c.m ||= { sq: sp(), roll: sp(), jaw: sp(), brow: sp(), ang: sp(), e: [sp(), sp()], f: [sp(), sp()], hat: sp(), pitch: sp(), pvy: 0, ps: 0, ph: 0, hy: rest.hips.y, hv: 0, s0: c.root.scale.x || 1, open: .9, low: -1, gx: 0, gy: 0, gt: 0, wait: 2.5, act: null, k: 0 };
  /* idle life: every few seconds a small act of its own */
  let act = null, e = 0; if (me && s.idle && r < .15 && !dance) { if (M.act) { M.k += dt / ACTS[M.act]; if (M.k >= 1) { M.act = null; M.wait = 1.6 + Math.random() * 3; } } else if ((M.wait -= dt) < 0) { M.act = NAMES[Math.random() * NAMES.length | 0]; M.k = 0; } act = M.act; e = act ? bell(M.k) : 0; } else M.act = null;
  const hopY = act === 'hop' ? Math.abs(sin(M.k * TAU)) * .3 : 0; if (act === 'hop' && M.k > .47 && M.k < .53) M.sq.v -= 34 * dt;
  /* squash and stretch about the feet */
  if (M.pvy < -3 && Math.abs(s.vy) < .01) M.sq.v -= Math.min(6.5, -M.pvy * .62); if (M.pvy < 1 && s.vy > 4) M.sq.v += 3.6; if (s.slide > .5 && M.ps <= .5) M.sq.v -= 2.5; if (s.hit > .8 && M.ph <= .8) M.sq.v -= 5; M.pvy = s.vy; M.ps = s.slide; M.ph = s.hit;
  const sq = clamp(to(M.sq, air * Math.min(.13, Math.abs(s.vy) * .013) + r * gr * (-cos(P + .5)) * .045 + dance * sin(t * 11) * .05 + focus * r * -.03, 330, 15, dt), -.34, .3), wide = 1 / Math.sqrt(1 + sq); c.root.scale.set(M.s0 * wide, M.s0 * (1 + sq), M.s0 * wide);
  /* legs: +angle swings the foot forward; the lower leg folds back while the foot travels forward */
  const amp = (cat ? 1.05 : .98) * (1 + focus * .15);
  for (const [n, o] of LEGS) {
    const front = n[0] === 'F', d = n[1] === 'L' ? 1 : -1, a = P - o * TAU, w = a + .3 * sin(a), fold = Math.max(0, -sin(w)); let u = (cos(w) * (front ? .92 : .85) + (front ? .08 : -.1)) * amp * r, l = -(fold ** 1.3) * (front ? 1.5 : 1.25) * r;
    const tuck = clamp(s.vy * .1, -1, 1); u = L(u, front ? .75 + tuck * .55 : -.55 - tuck * .5, air); l = L(l, front ? -.9 + tuck * .55 : -.35 + tuck * .2, air); u = L(u, front ? 1.45 : -1.4, s.slide); l = L(l, front ? -.15 : .1, s.slide);
    let z = s.slide * d * .35 + r * gr * d * .05; if (ride) { u = L(u, front ? .45 : -.35, ride * (1 - air * .5)); l = L(l, front ? -.35 : .3, ride); z += d * .22 * ride; }
    if (dance) { if (front) { u = L(u, .75 + .55 * sin(t * 11 + d), dance); l = L(l, .55 + .3 * sin(t * 11 + d + 1), dance); z = L(z, d * (.45 + .35 * sin(t * 11)), dance); } else { u -= dance * (1.0 + .12 * d * sin(t * 5.5)); l += dance * .05; } }
    if (act === 'hop') { u += hopY * (front ? 1.6 : -1.8); l -= hopY * 1.2; } B[n + 'u'].rotation.set(u, 0, z); B[n + 'l'].rotation.x = l;
  }
  /* trunk */
  const roll = to(M.roll, s.lean, 190, 14, dt), ext = -cos(P), br = sin(t * 2.2) * (1 - r), breathe = 1 + br * .014, sway = dance * sin(t * 5.5);
  const hy = rest.hips.y + ((.5 - .5 * cos(P)) ** .8 * .21 - .06) * r * gr - s.slide * .4 + br * .01 + hopY - focus * r * .04 + dance * .02;
  const hv = (hy - M.hy) / Math.max(dt, .004) + s.vy; M.hy = hy; M.hv = damp(M.hv, clamp(hv, -12, 12), 30, dt); B.hips.position.y = hy; B.hips.position.x = rest.hips.x + sway * .06;
  const pitch = to(M.pitch, air * clamp(s.vy * .045, -.38, .42), 160, 18, dt), hx = sin(P + .25) * .2 * r * gr + ext * -.1 * r * gr + pitch + s.hit * .28 + dance * 1.0 + (act === 'hop' ? hopY * .5 : 0);
  B.hips.rotation.set(hx, -roll * .38 + sway * .12 + (act === 'wiggle' ? sin(t * 10) * .1 * e : 0), -roll * .4 + s.hit * sin(t * 34) * .12 + sin(P * .5) * .05 * r * gr + sway * .13 + (act === 'shake' ? sin(t * 40) * .15 * e : 0) + (act === 'wiggle' ? sin(t * 10 + 1) * .16 * e : 0) + (1 - r) * sin(t * .9) * .018);
  const cx = ext * .3 * r * gr + s.slide * .05 + dance * .18; B.chest.rotation.set(cx, -roll * .18, act === 'shake' ? sin(t * 40 - 1) * .12 * e : 0); const jig = clamp(-M.hv * .012, -.05, .05); B.chest.scale.set(breathe + jig, breathe + jig * .5, 1);
  /* head: steadied against the body, leads turns, reacts */
  const nx = -cx * .3 + s.slide * .12 + s.happy * .1 * (1 - r) - (act === 'sniff' ? .42 * e : 0) + (act === 'yawn' ? .22 * e : 0); B.neck.rotation.set(nx, -roll * .1, 0);
  B.head.rotation.set(-(hx + cx + nx) * (dance ? .92 : .72) + s.look[1] + s.roar * .3 - s.slide * -.1 + (act === 'yawn' ? .3 * e : 0) + (act === 'sniff' ? sin(t * 24) * .05 * e - .1 * e : 0) - fear * .06, s.look[0] + roll * -.12 + (act === 'wiggle' ? sin(t * 5) * .15 * e : 0), roll * .16 + s.happy * sin(t * 9) * .1 * (1 - dance) + sway * -.16 + (act === 'tilt' ? .36 * e : 0) + (act === 'shake' ? sin(t * 40 + 1.4) * .34 * e : 0));
  /* ears: springs that lag behind every bounce */
  const twitch = sin(t * 1.7) > .93 ? sin(t * 40) * .3 : 0; ['earL', 'earR'].forEach((k, i) => { const d = i ? -1 : 1, x = to(M.e[i], r * .38 + clamp(M.hv * .1, -.7, .7) + s.hit * .6 + fear * .35 + s.slide * .5 - s.happy * .1, 230 + i * 30, 9, dt), z = to(M.f[i], r * .2 + s.hit * .4 + fear * .2 + clamp(M.hv * .05, -.3, .4), 210, 9, dt); B[k].rotation.set(x + twitch * (i ? .2 : 1) + (act === 'shake' ? sin(t * 40 + i * 2) * .7 * e : 0), 0, -d * z); });
  if (cat) for (let i = 0; i < 4; i++) { const T = B['T' + i]; T.rotation.y = sin(t * (2 + r * 5) - i * .8) * (.28 - r * .08) - roll * .25; T.rotation.x = sin(P - i * .8) * .2 * r * gr + clamp(-M.hv * .03, -.3, .3) + (i > 1 ? .12 : -.05); }
  if (B.jaw) B.jaw.rotation.x = -(cat ? .08 + .14 * r * Math.max(0, ext) + s.roar * .55 : Math.max(0, to(M.jaw, Math.max(s.happy * .27, dance * (.24 + .08 * sin(t * 11)), s.hit * .5, air * .3, r * (.13 + .07 * sin(P)), act === 'yawn' ? .72 * e : 0, act === 'hop' ? .3 : 0, fear * .22), 170, 16, dt)));
  /* eyes and brows */
  c.blink = (c.blink ?? 2) - dt; const bl = c.blink < 0 ? sin(Math.min(1, -c.blink / .16) * Math.PI) : 0; if (c.blink < -.16) c.blink = Math.random() < .2 ? .12 : 1.6 + Math.random() * 3;
  if (me) {
    const glee = Math.max(s.happy, dance), shut = Math.max(bl, act === 'yawn' ? Math.min(1, e * 1.4) : 0, act === 'shake' ? Math.min(1, e * 1.6) : 0, s.hit > .55 ? 1 : 0); M.open = damp(M.open, .94 - glee * .2 - focus * .32 + fear * .2 - s.hit * .2, 14, dt); M.low = damp(M.low, -1.05 + glee * .72 + focus * .25, 14, dt);
    if ((M.gt -= dt) < 0) { M.gt = .7 + Math.random() * 2; M.gx = (Math.random() - .5) * .42 * (1 - r); M.gy = (Math.random() - .5) * .2 * (1 - r); }
    c.eyes.forEach((q, i) => { q.l.rotation.x = L(M.open, -.3, shut); q.u.rotation.x = Math.PI + L(M.low, -.3, shut * .9); q.b.rotation.y = damp(q.b.rotation.y, (i ? -1 : 1) * .2 + M.gx + s.look[0] * .5, 18, dt); q.b.rotation.x = damp(q.b.rotation.x, M.gy - fear * .1, 18, dt); });
    const lift = to(M.brow, glee * .022 + air * .02 + fear * .02 + s.hit * .02 - focus * .02 + (act === 'yawn' ? .04 * e : 0) + (act === 'tilt' ? .02 * e : 0), 260, 14, dt), ang = to(M.ang, focus * .42 - fear * .38 - s.hit * .4 + (act === 'yawn' ? -.3 * e : 0) - glee * .08, 200, 14, dt); c.brows.forEach((g, i) => { g.position.y = g.userData.y + lift + (act === 'tilt' && !i ? .03 * e : 0); g.rotation.z = g.userData.s * ang; });
  } else c.eyes.forEach(q => { q.l.rotation.x = -L(.02, 1.3, bl); });
  if (c.scarf) {
    if (c.scarf.g.visible) { const back = .35 + r * .65; for (const [k, me2] of c.scarf.tails.entries()) { const p = me2.geometry.attributes.position, b = me2.userData.base; for (let i = 0; i < p.count; i++) { const q = Math.abs(b[i * 3 + 2]) / .95, w = sin(t * (5 + 7 * r) - q * 5 + k * 1.3) * q;
      p.setXYZ(i, b[i * 3] + w * .1 + q * (.2 + k * .22) - roll * q * .5, b[i * 3 + 1] + w * .13 * back - q * q * .95 * (1 - back) - clamp(M.hv, -8, 8) * q * .045 + q * (.12 + .3 * r), q * .95 * L(.45, 1, back)); } p.needsUpdate = true; me2.geometry.computeVertexNormals(); } }
    const o = c.top; if (o && o.parent === B.head) { M.hat.v += (s.jolt || 0) * dt - clamp(M.hv, -6, 6) * .55 * dt; M.hat.v += (-M.hat.x * 240 - M.hat.v * 10) * dt; M.hat.x = clamp(M.hat.x + M.hat.v * dt, -.012, .22); o.position.y = c.topY + M.hat.x; o.rotation.z = -roll * .22 + sin(P) * .05 * r + clamp(M.hat.v, -2, 2) * .05; }
    c.costume && c.costume.update(t, s, dt);
  }
  c.wind.value.set(-roll * .55, clamp(-M.hv * .075, -.7, .7), r * .6 + s.slide * .3);
}

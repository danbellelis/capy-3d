// Capy's Word Quest 3D - boot, input and the frame loop.
import { makeStage } from './stage3d.js'; import { makePlay } from './play.js'; import { makeUI } from './ui.js'; import { Sound } from './audio.js'; import { save } from './save.js';
async function boot() {
  try { await Promise.all(['800 60px RubikLocal', '900 60px RubikLocal'].flatMap(f => [document.fonts.load(f, 'Abc'), document.fonts.load(f, 'אבג')])); } catch (e) { /* system font is fine */ }
  Sound.set('sfx', save.sfx); Sound.set('music', save.music);
  const set = makeStage(document.getElementById('view')); let paused = false, n = 1, play;
  const begin = (k, quick) => { n = k; paused = false; Sound.pause(false); ui.game(); play.start(k, quick); };
  const ui = makeUI({ start: k => begin(k), again: () => begin(n, true), home() { paused = false; Sound.pause(false); play.title(); ui.title(); }, pause() { if (paused || !['run', 'intro'].includes(play.st.mode)) return; paused = true; Sound.pause(true); ui.pause(); }, resume() { paused = false; Sound.pause(false); }, shop(v) { play.st.mode = v ? 'shop' : 'title'; }, preview: k => set.capy.scarf.set(k), cheer: () => play.fx.burst({ x: 0, y: 1.4, z: .8 }, 26, { color: ['#ffd84a', '#ff9d2e', '#fff'], speed: 3, up: 4, flow: 0 }) });
  play = makePlay(set, ui); set.capy.scarf.set(save.scarf); play.title(); ui.title();
  const key = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ' ': 'up', ArrowDown: 'down', s: 'down', 1: '1', 2: '2', 3: '3' };
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'Escape') { const r = document.getElementById('rs'); return r ? r.click() : document.getElementById('ps')?.click(); } const k = key[e.key] || key[e.key.toLowerCase()]; if (k && ['run', 'intro'].includes(play.st.mode) && !paused) { e.preventDefault(); if (!e.repeat) play.input(play.st.mode === 'intro' ? 'tap' : k); } });
  let p0 = null; addEventListener('pointerdown', e => { if (e.target.closest('button,input,.panel')) return; Sound.init(); p0 = { x: e.clientX, y: e.clientY, id: e.pointerId, t: performance.now() }; if (play.st.mode === 'intro') play.input('tap'); });
  const swipe = e => { if (!p0 || e.pointerId !== p0.id || paused) return; const dx = e.clientX - p0.x, dy = e.clientY - p0.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return; play.input(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'); p0 = null; };
  addEventListener('pointermove', swipe); addEventListener('pointerup', e => { if (p0 && !paused && e.pointerId === p0.id && performance.now() - p0.t < 300 && play.st.mode === 'run') { const w = innerWidth; if (p0.x < w * .36) play.input('left'); else if (p0.x > w * .64) play.input('right'); } p0 = null; });
  addEventListener('resize', () => set.resize()); document.addEventListener('visibilitychange', () => { if (document.hidden) document.getElementById('ps')?.offsetParent && document.getElementById('ps').click(); });
  if (matchMedia('(pointer:coarse)').matches) set.quality(1);
  let last = performance.now(), auto = true; const frame = now => { requestAnimationFrame(frame); if (!auto) return; const ms = now - last; last = now; if (!paused) play.update(Math.min(.05, ms / 1000)); set.render(); if (ms < 200) set.autoQ(ms); };
  play.update(.016); play.warm(); play.update(.016); set.render(); document.getElementById('veil').classList.add('off'); requestAnimationFrame(frame);
  window.__capy = { play, set, ui, save, manual() { auto = false; }, step(k, dt = 1 / 60) { for (let i = 0; i < k; i++) if (!paused) play.update(dt); set.render(); } }; // test hook
}
boot();

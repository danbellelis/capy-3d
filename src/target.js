// Picks what a river or golf stage asks for: a word to spell, or (boss stages) a sentence to build.
import { BANK } from './data.js';
const pick = a => a[Math.random() * a.length | 0], shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]), ALPHA = [...'abcdefghijklmnoprstuwy'], last = {};
export function makeTarget(world, n, lo, hi) {
  const B = BANK[world]; if (n >= 8) { const say = r => r.s.replace('___', r.ok), rows = B.grammar.filter(r => r.s.split(' ').length <= 7 && say(r) !== last[world]), r = pick(rows.length ? rows : B.grammar), shown = say(r).split(' '); last[world] = say(r); return { kind: 'sentence', units: shown.map(w => w.replace(/[.?!,]+$/, '')), shown, blank: r.s.split(' ').findIndex(w => w.includes('___')), bad: r.bad.slice(), say: say(r) }; }
  const ok = w => /^[a-z]+$/.test(w.en); let p = B.words.filter(w => ok(w) && w.en.length >= lo && w.en.length <= hi && w.en !== last[world]); if (!p.length) p = B.words.filter(ok); const w = pick(p); last[world] = w.en; return { kind: 'word', units: [...w.en], shown: [...w.en], bad: [], say: w.en, w };
}
export const wrongUnits = (world, T, k) => T.kind === 'word' ? shuffle(ALPHA.filter(c => !T.units.includes(c))).slice(0, k) : T.bad.concat(shuffle(BANK[world].words.filter(w => !w.en.includes(' ') && !T.units.some(u => u.toLowerCase() === w.en))).map(w => w.en)).slice(0, k);
export const missed = T => T.w ? { w: T.w, say: T.say } : { g: { s: T.say }, say: T.say };

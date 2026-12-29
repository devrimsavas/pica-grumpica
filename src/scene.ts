import type { State } from './bridge';
import type { Place } from './roads';
import type { Sound } from './sound';

/**
 * Whatever happens at a place is seen before it is told. A scene is played on the picture of the place; everything
 * is measured in per cent of it, and stands on its feet: `x` is the middle, `y` the ground.
 */
export type Play =
  | { kind: 'trap'; bait: string; shut: string; end: 'got' | 'eaten' | 'dwarf' }
  | { kind: 'nose'; thing: string; ah: number; end: 'more' | 'dull' | 'choo' }
  | { kind: 'door'; html: string; good: number }
  | { kind: 'peace'; thing?: string; coins?: boolean; end: boolean }
  | { kind: 'name'; name: string; end: boolean }
  | { kind: 'fright'; thing: string; end: boolean }
  | { kind: 'mirror'; thing: string; end: boolean }
  | { kind: 'bottle'; place: Place; end: boolean }
  | { kind: 'lift'; who: 'troll' | 'mother' } | { kind: 'cross'; state?: State }
  | { kind: 'grab' };
type Spot = { x: number; y: number; s?: number; r?: number; o?: number };
const art = (n: string) => `./art/${n}.webp`;

export function play(pic: HTMLElement, sound: Sound, p: Play, done: () => void): () => void {
  const timers: number[] = [], anims: Animation[] = []; let over = false;
  const end = () => { if (over) return; over = true; timers.forEach(clearTimeout); for (const a of anims) a.cancel(); done(); };
  const at = (t: number, f: () => void) => { timers.push(window.setTimeout(f, t * 1000)); }, snd = (n: string, t = 0, v = .8) => at(t, () => sound.play(n, v));
  const frame = (q: Spot) => ({ left: q.x + '%', top: q.y + '%', scale: String(q.s ?? 1), rotate: (q.r ?? 0) + 'deg', opacity: q.o ?? 1 });
  const put = (n: string, w: number, q: Spot, c = '') => { const i = document.createElement('img'); i.src = art(n); i.alt = ''; i.className = 'actor ' + c; i.style.width = w + '%'; Object.assign(i.style, frame(q)); pic.append(i); return i; };
  const say = (t: string, size: number, q: Spot, from: number, till = 99) => { const i = document.createElement('b'); i.className = 'actor shout'; i.textContent = t; i.style.fontSize = size + 'px'; Object.assign(i.style, frame({ ...q, o: 0 })); pic.append(i); go(i, from, .35, [{ ...q, s: .2, o: 0 }, { ...q, s: 1.2 }, q]); if (till < 99) go(i, till, .3, [q, { ...q, y: q.y - 5, o: 0 }]); return i; };
  /** From where it stands along these spots, beginning after `t`. */
  const go = (e: HTMLElement, t: number, secs: number, spots: Spot[], easing = 'ease-in-out') => at(t, () => { const a = e.animate(spots.map(frame), { duration: secs * 1000, easing, fill: 'forwards' }); anims.push(a); Object.assign(e.style, frame(spots[spots.length - 1])); });
  const hops = (e: HTMLElement, t: number, spots: Spot[], each = .42, high = 17) => { for (let i = 1; i < spots.length; i++) { const a = spots[i - 1], b = spots[i]; go(e, t + (i - 1) * each, each, [a, { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - high, s: ((a.s ?? 1) + (b.s ?? 1)) / 2, r: (b.x > a.x ? 9 : -9) }, b], 'ease-in-out'); snd('hop', t + i * each - .3, .5); } return t + (spots.length - 1) * each; };
  const base = (n: string, t = 0) => at(t, () => { pic.querySelector<HTMLImageElement>('img:first-child')!.src = art(n); pic.querySelectorAll('.bit').forEach(e => e.remove()); });
  const shake = (t: number, c = 'jolt') => at(t, () => { pic.classList.remove(c); void pic.offsetWidth; pic.classList.add(c); });
  const flash = (t: number) => at(t, () => { const i = document.createElement('i'); i.className = 'flash'; pic.append(i); });
  const fly = (t: number, a: Spot, b: Spot, c: Spot, load?: HTMLElement) => { const w = document.createElement('i'); w.className = 'actor wings-of-pica'; Object.assign(w.style, frame(a)); pic.append(w); go(w, t, .8, [a, b], 'ease-in'); go(w, t + .8, .9, [b, c], 'ease-out'); if (load) go(load, t + .8, .9, [{ x: b.x, y: b.y + 4 }, { x: c.x, y: c.y + 4 }], 'ease-out'); snd('thing/feather', t, .7); snd('thing/feather', t + .8, .7); snd('voice/caw-1', t + .9, .8); if (b.x > c.x) w.classList.add('left'); };
  /** What is seen when it has worked, however it was done. Returns how long that takes. */
  const prize = (place: Place, t: number): number => {
    if (place === 'swamp') {
      snd('choo', t); say('Ah…', 70, { x: 26, y: 28 }, t, t + .55); say('AH…', 104, { x: 74, y: 34 }, t + .6, t + 1.3); shake(t + 1.36, 'quake'); say('CHOO!', 190, { x: 50, y: 58 }, t + 1.36, t + 2.5);
      base('frog-won', t + 1.75); at(t + 1.5, () => pic.querySelectorAll('.gulp, .bit, .midge, .actor[src*=moustache]').forEach(e => e.remove())); [[16, 84, -40], [31, 93, -10], [70, 93, 112], [84, 86, 140]].forEach(([x, y, to], i) => { const f = put('run-frog', 14, { x, y, o: 0 }); go(f, t + 1.4, .9 + i * .1, [{ x, y }, { x: (x + to) / 2, y: 22 + i * 5, r: x < 50 ? -260 : 260 }, { x: to, y: 60, r: x < 50 ? -520 : 520 }], 'linear'); });
      const g = put('stone-swamp', 15, { x: 50, y: 60, s: .3, o: 0 }); go(g, t + 1.45, 1.1, [{ x: 50, y: 58, s: .3 }, { x: 62, y: 18, s: .9, r: 260 }, { x: 72, y: 84, r: 520 }], 'ease-in'); snd('plop', t + 2.5); snd('croak-all', t + 2.8, .9); fly(t + 2.8, { x: 118, y: 30 }, { x: 72, y: 80 }, { x: -20, y: 14 }, g); return t + 5.2;
    }
    if (place === 'mine') { const g = put('stone-mine', 16, { x: 70, y: 84, s: .4, o: 0 }); go(g, t, .8, [{ x: 70, y: 84, s: .4 }, { x: 60, y: 52, s: 1.7, r: 360 }, { x: 50, y: 66, s: 1.5, r: 360 }]); say('Got it!', 120, { x: 50, y: 34 }, t + .1); snd('charm', t); snd('patter', t + .4); [[18, 60], [33, 74], [67, 58], [89, 74]].forEach(([x, y], i) => { const h = put('run-hat', 8, { x, y, o: 0 }); go(h, t + .1 + i * .08, 1.5, [{ x, y }, { x: x + (i % 2 ? 5 : -5), y: 8, r: 220 }, { x: x + (i % 2 ? 8 : -8), y: y + 2, r: 540 }], 'ease-in-out'); }); return t + 2.2; }
    if (place === 'abbey') { const g = put('stone-abbey', 15, { x: 76.500, y: 46, s: .3, o: 0 }); base('abbey-after', t + .5); go(g, t, 1.5, [{ x: 76.500, y: 46, s: .3 }, { x: 76.500, y: 48, s: .9 }, { x: 40, y: 50, s: 1.8, r: -360 }]); say('Dong!', 100, { x: 34, y: 24 }, t + .5); snd('lid', t); snd('ring', t + .5, .9); return t + 2.6; }
    if (place === 'market') { const l = put('half-left', 11, { x: 39, y: 63, o: 0 }), r = put('half-right', 11, { x: 61, y: 63, o: 0 }); base('place-market-won', t); snd('ring', t, .7); go(l, t + .6, .9, [{ x: 40, y: 62 }, { x: 44.700, y: 74, s: 1.5 }]); go(r, t + .6, .9, [{ x: 60, y: 62 }, { x: 55.300, y: 74, s: 1.5 }]); flash(t + 1.45); snd('charm', t + 1.4); go(l, t + 1.5, .5, [{ x: 44.700, y: 74, s: 1.5 }, { x: 46, y: 74, s: 1.5 }, { x: 45.600, y: 74, s: 1.5 }]); go(r, t + 1.5, .5, [{ x: 55.300, y: 74, s: 1.5 }, { x: 54, y: 74, s: 1.5 }, { x: 54.400, y: 74, s: 1.5 }]); return t + 3; }
    if (place === 'tower') { const j = put('jar-full', 13, { x: 87, y: 40 }), e = put('jar-empty', 13, { x: 87, y: 40, o: 0 }), l = put('jar-lid', 9, { x: 87, y: 26, o: 0 }), g = put('stone-tower', 14, { x: 87, y: 38, s: .5, o: 0 }); at(t, () => j.classList.add('rattles')); snd('thing/jar', t); at(t + .8, () => { j.remove(); e.style.opacity = '1'; }); go(l, t + .8, 1.1, [{ x: 87, y: 26 }, { x: 74, y: 2, r: 300 }, { x: 58, y: 118, r: 700 }], 'ease-in'); snd('lid', t + .8); hops(g, t + .8, [{ x: 87, y: 38, s: .5 }, { x: 76, y: 62, s: .9 }, { x: 65, y: 88, s: 1.2 }, { x: 50, y: 96, s: 1.8 }], .5, 14); return t + 3.2; }
    if (place === 'fire') { base('mountain-calm', t); say('…', 110, { x: 50, y: 40 }, t + .7, t + 1.9); const g = put('stone-fire', 9, { x: 61, y: 47, s: .3, o: 0 }); go(g, t + 1.9, 1.5, [{ x: 61, y: 47, s: .3 }, { x: 68, y: 66, s: 1, r: 240 }, { x: 60, y: 82, s: 1.4, r: 420 }, { x: 46, y: 95, s: 2, r: 720 }], 'ease-in'); snd('plop', t + 3.2); return t + 4; }
    if (place === 'town') { const g = put('stone-town', 14.500, { x: 50, y: 97 }); base('place-town-won', t + .82); fly(t, { x: 118, y: 20 }, { x: 53, y: 92 }, { x: -20, y: 26 }, g); say('Mine.', 74, { x: 22, y: 20 }, t + 1.1); return t + 2.4; }
    return t + .5;
  };
  const wake = (n: string) => { sound.shut(); pic.querySelectorAll('.bit, .says').forEach(e => e.remove()); base(n); };
  let long = 1; pic.querySelectorAll('.this-way').forEach(e => e.remove());
  switch (p.kind) {
    case 'trap': {
      wake('place-mine-won'); const T = { x: 70, y: 92 }, b = put(p.shut, 17, T), a = put(p.bait, 11, { x: 70, y: 88 }), egg = put('run-egg', 14, { x: -12, y: 88 }), D = (x: number, y = 90, s = 1): Spot => ({ x, y, s });
      if (p.end === 'dwarf') {
        let t = hops(egg, .5, [D(-12), D(10), D(30), D(46)]); say('?', 90, { x: 46, y: 50 }, t + .2, t + 1); t = hops(egg, t + 1.1, [D(46), D(30), D(10), D(-14)], .34);
        const d = put('run-dwarf', 17, { x: 114, y: 96 }); go(d, t - .6, 1.5, [{ x: 114, y: 96 }, { x: 98, y: 94, r: -6 }, { x: 84, y: 97, r: 4 }, { x: 73, y: 97, r: 14 }]); snd('snap', t + 1); const z = put('snap', 40, { x: 68, y: 78, o: 0 }); go(z, t + 1, .3, [{ x: 68, y: 78, s: .1 }, { x: 68, y: 78, s: 1.15 }]); go(z, t + 1.6, .3, [{ x: 68, y: 78 }, { x: 68, y: 70, o: 0 }]); shake(t + 1); say('OW!', 130, { x: 44, y: 44 }, t + 1.2); at(t + 1.1, () => d.classList.add('rattles')); snd('grunt', t + 1.3); long = t + 2.6; break;
      }
      let t = hops(egg, .5, [D(-12), D(12), D(34), D(52)]); egg.style.zIndex = '1';
      t = hops(egg, t + .35, [D(52), D(70, 84, .85), D(88), D(70, 98, 1.08), D(52), D(70, 84, .85), D(88)], .34, 9);
      if (p.end === 'eaten') { t = hops(egg, t + .2, [D(88), D(76)], .4); go(a, t + .2, .9, [{ x: 70, y: 88 }, { x: 72, y: 88, s: .6 }, { x: 74, y: 86, s: .3 }, { x: 74, y: 84, s: 0, o: 0 }]); say('munch', 60, { x: 60, y: 62 }, t + .2, t + .8); say('munch', 60, { x: 82, y: 58 }, t + .6, t + 1.3); snd('thing/bellows', t + .3, .5); t = hops(egg, t + 1.4, [D(76), D(70, 82)], .4); say('…', 80, { x: 70, y: 48 }, t + .2, t + 1.1); hops(egg, t + 1.3, [D(70, 82), D(88), D(114)], .4); snd('uncured', t + 1.4); long = t + 2.3; break; }
      t = hops(egg, t + .3, [D(88), D(70, 90, .8)], .5); snd('snap', t); shake(t); const z = put('snap', 46, { x: 70, y: 84, o: 0 }); go(z, t, .25, [{ x: 70, y: 84, s: .1 }, { x: 70, y: 84, s: 1.15 }]); go(z, t + .7, .3, [{ x: 70, y: 84 }, { x: 70, y: 74, o: 0 }]); at(t, () => { a.remove(); b.style.zIndex = '3'; }); go(b, t, .3, [T, { ...T, s: 1.5, r: -12 }, { ...T, s: 1.25 }]); at(t + .05, () => egg.classList.add('rattles')); at(t + 1.1, () => { egg.remove(); });
      long = prize('mine', t + 1.1); break;
    }
    case 'nose': {
      const i = put(p.thing, 16, { x: 112, y: 70 }), N = { x: 56, y: 58 }; go(i, 0, .5, [{ x: 112, y: 70 }, N]); snd('sniff', .45); go(i, .5, .9, [N, { ...N, x: 52, r: -16 }, { ...N, x: 57, r: 14 }, { ...N, x: 52, r: -12 }, { ...N, x: 55 }]);
      if (p.end === 'dull') { say('?', 100, { x: 80, y: 40 }, 1.1); snd('uncured', 1.2, .5); long = 2; break; }
      go(i, 1.45, .4, [{ ...N, x: 55 }, { x: 60, y: 60, o: 0 }]); if (p.end === 'choo') { long = prize('swamp', 1.5); break; }
      say(p.ah > 1 ? 'Ah… ah…' : 'Ah…', p.ah > 1 ? 104 : 80, { x: 50, y: 26 }, 1.3); shake(1.4, p.ah > 1 ? 'quake' : 'jolt'); snd('croak', 1.4, .6); long = 2.4; break;
    }
    case 'door': {
      wake('place-abbey'); const d = document.createElement('div'); d.className = 'actor monk'; d.innerHTML = p.html; Object.assign(d.style, frame({ x: 112, y: 101 })); pic.append(d);
      go(d, .1, 1.5, [{ x: 112, y: 101 }, { x: 98, y: 100, r: -3 }, { x: 84, y: 101, r: 3 }, { x: 72, y: 101 }]); for (let i = 0; i < 4; i++) snd('wood-' + (1 + i % 3), .2 + i * .36, .4);
      let t = 1.9; for (let i = 0; i < 3 && i <= p.good; i++, t += .75) { const ok = i < p.good, y = [58, 74, 90][i], k = put(ok ? 'tick' : 'cross', 9, { x: 88, y, o: 0 }); go(k, t, .3, [{ x: 88, y, s: .1 }, { x: 88, y, s: 1.3 }, { x: 88, y }]); snd(ok ? 'note-honey' : 'uncured', t, .8); }
      if (p.good < 3) { say('And WHAT is that?', 50, { x: 38, y: 30 }, t - .4); shake(t + .5, 'quake'); snd('stone', t + .5); snd('grunt', t + .6); long = t + 1.5; break; }
      base('abbey-open', t); snd('thing/knob', t); at(t, () => pic.querySelectorAll('.actor[src*=tick]').forEach(e => e.remove())); go(d, t + .3, 1.3, [{ x: 72, y: 101 }, { x: 63, y: 90, s: .7 }, { x: 56, y: 78, s: .42 }, { x: 55.600, y: 74.500, s: .34, o: .1 }]); go(d, t + 1.6, .1, [{ x: 55.600, y: 74, s: .3, o: 0 }]); for (let i = 0; i < 6; i++) snd('wood-' + (1 + i % 3), t + 1.7 + i * .2, .3);
      const h = put('doc-head', 11, { x: 70, y: 50, o: 0 }); go(h, t + 2.9, .4, [{ x: 70, y: 56, o: 0 }, { x: 70.500, y: 48 }]); snd('bell-laugh', t + .4, .5); go(h, t + 3.5, .8, [{ x: 70.500, y: 48 }, { x: 72, y: 47, r: 10 }, { x: 70, y: 48 }]); long = prize('abbey', t + 3.7); break;
    }
    case 'peace': {
      if (p.coins) for (let i = 0; i < 10; i++) { const c = put('coin', 6, { x: 50, y: 100, o: 0 }), x = i % 2 ? 72 : 28; go(c, .1 + i * .09, .7, [{ x: 50, y: 104 }, { x: (50 + x) / 2, y: 34 }, { x, y: 72 }], 'ease-in-out'); if (i % 3 === 0) snd('coins', .2 + i * .1, .5); }
      if (p.thing) { const i = put(p.thing, 17, { x: 50, y: 116 }); go(i, 0, .7, [{ x: 50, y: 116 }, { x: 50, y: 74 }, { x: 50, y: 80 }]); snd('plop', .4); go(i, 1.7, .4, [{ x: 50, y: 80 }, { x: 50, y: 80, s: p.end ? 1.5 : .6, o: 0 }]); say(p.end ? '!' : '?', 90, { x: 28, y: 26 }, .9, 1.8); say(p.end ? '!' : '?', 90, { x: 72, y: 26 }, 1.1, 1.8); if (!p.end) { snd('uncured', 1.2, .5); long = 2.2; break; } }
      if (!p.end) { long = .1; break; } long = prize('market', p.thing ? 2.1 : p.coins ? 1.5 : .3); break;
    }
    case 'name': {
      pic.querySelectorAll('.says').forEach(e => e.remove()); const w = say(p.name + '!', 100, { x: 46, y: 26 }, .1); snd('thing/joke', .1, .5);
      if (p.end) { go(w, 1.2, .5, [{ x: 46, y: 26 }, { x: 80, y: 24, s: .3, o: 0 }]); long = prize('tower', 1.5); break; }
      const j = put('jar-full', 13, { x: 87, y: 40 }); void j; say('…', 90, { x: 87, y: 16 }, 1.1, 2); const e = put('jar-empty', 26, { x: 50, y: 150 }), l = put('jar-lid', 18, { x: 78, y: -20 }); go(w, 2, 1, [{ x: 46, y: 26 }, { x: 50, y: 60, s: .5 }, { x: 50, y: 88, s: .28 }]); go(e, 1.6, .5, [{ x: 50, y: 150 }, { x: 50, y: 100 }]); go(l, 2.9, .35, [{ x: 78, y: -20 }, { x: 50, y: 70 }], 'ease-in'); snd('lid', 3.2); shake(3.2); long = 4; break;
    }
    case 'fright': {
      const i = put(p.thing, 13, { x: 24, y: 84, s: .5 }); go(i, 0, .5, [{ x: 24, y: 84, s: .5 }, { x: 40, y: 58, s: 2.1, r: -14 }, { x: 40, y: 62, s: 1.9 }], 'ease-out'); snd('bang', .25, .5);
      if (!p.end) { say('Oh. Is that for me?', 58, { x: 60, y: 30 }, .8); go(i, 1.8, .5, [{ x: 40, y: 62, s: 1.9 }, { x: 24, y: 84, s: .5, o: 0 }]); snd('hup', 2.2); shake(2.4, 'quake'); long = 3.2; break; }
      say('AAAH!', 134, { x: 52, y: 52 }, .5, 1.7); shake(.5, 'quake'); snd('stone', .6); go(i, 1.5, .4, [{ x: 40, y: 62, s: 1.9 }, { x: 24, y: 84, s: .4, o: 0 }]); long = prize('fire', 2); break;
    }
    case 'mirror': {
      const i = put(p.thing, 15, { x: 26, y: 116 }); go(i, 0, .7, [{ x: 26, y: 116 }, { x: 30, y: 60 }, { x: 30, y: 64 }]); snd('plop', .3);
      if (!p.end) { say('I know that nose!', 72, { x: 50, y: 24 }, 1); shake(1.8, 'quake'); snd('patter', 1.6); snd('grunt', 1.2); long = 2.8; break; }
      go(i, .8, 1.2, [{ x: 30, y: 64 }, { x: 30, y: 64, r: 14, s: 1.2 }, { x: 30, y: 64, r: -10, s: 1.2 }, { x: 30, y: 64, s: 1.1 }]); say('✦', 90, { x: 37, y: 44 }, .9, 1.5); say('✦', 60, { x: 25, y: 42 }, 1.3, 1.9); say('Ah!', 90, { x: 73, y: 30 }, 1.2, 2.2); snd('note-salt', .9); long = prize('town', 2); break;
    }
    case 'bottle': {
      const b = put('bottle', 15, { x: 50, y: 60, o: 0 }); go(b, 0, 1.4, [{ x: 50, y: 84, s: .6, o: 0 }, { x: 50, y: 60 }, { x: 50, y: 60 }, { x: 52, y: 58, r: -125 }, { x: 52, y: 58, r: -125 }]); go(b, 1.4, .3, [{ x: 52, y: 58, r: -125 }, { x: 52, y: 58, r: -125, o: 0 }]); snd('plop', .8);
      if (!p.end) { say('?', 110, { x: 50, y: 46 }, 1.5); shake(1.5); snd('uncured', 1.5, .6); long = 2.4; break; }
      if (p.place === 'mine') base('place-mine-won', 1.6); if (p.place === 'fire') shake(1.5, 'quake'); long = prize(p.place, 1.7); break;
    }
    case 'lift': {
      const w = pic.querySelector<HTMLElement>('.w-' + p.who)!, d = put('who-doctor', 25, { x: -16, y: 100 }), wide = parseFloat(getComputedStyle(w).width) / pic.clientWidth; w.classList.remove('waits');
      go(d, 0, .9, [{ x: -16, y: 100 }, { x: 14, y: 98, r: 3 }, { x: 40, y: 100 }]); snd('wood-1', .3, .4); snd('wood-2', .6, .4); snd('grunt', 1, .7); snd('thing/tooth', 1.4);
      const lift = (t: number, s: number, f: Keyframe[]) => at(t, () => anims.push(w.animate(f, { duration: s * 1000, easing: 'ease-in-out', fill: 'forwards' }))), k = .28 / wide;
      lift(1, .5, [{ transform: 'none' }, { transform: 'translate(2px, -6px) rotate(-2deg)' }, { transform: 'translate(-2px, 0)' }]); lift(1.5, .7, [{ transform: 'none' }, { transform: 'translateY(-26%) scale(.8)' }]); say('Excuse me!', 70, { x: 36, y: 22 }, 1.5, 2.7);
      lift(2.3, 1.2, [{ transform: 'translateY(-26%) scale(.8)' }, { transform: 'translate(40%, -20%) scale(.7)' }, { transform: `translate(${68}%, 14%) scale(${k.toFixed(2)})` }]); go(d, 2.3, 1.2, [{ x: 40, y: 100 }, { x: 52, y: 98, r: 4 }, { x: 62, y: 100 }]); snd('stone', 3.4, .6); go(d, 3.6, .8, [{ x: 62, y: 100 }, { x: 40, y: 99, r: -3 }, { x: 14, y: 100 }]); long = 4.5; break;
    }
    case 'cross': {
      const st = p.state;
      if (st === 'unseen') { for (let i = 0; i < 9; i++) { const f = put('footprints', 9, { x: 6 + i * 11, y: 92 - Math.sin(i / 8 * Math.PI) * 12, o: 0 }); go(f, .2 + i * .28, .2, [{ x: 6 + i * 11, y: 92 - Math.sin(i / 8 * Math.PI) * 12, s: .4, o: 0 }, { x: 6 + i * 11, y: 92 - Math.sin(i / 8 * Math.PI) * 12 }]); snd('wood-' + (1 + i % 3), .2 + i * .28, .45); } say('?', 90, { x: 66, y: 22 }, 1.6); long = 3.4; break; }
      const d = document.createElement('div'), up = st === 'up' || st === 'away', w = st === 'small' ? 5 : 22; d.className = 'actor flier'; d.style.width = w + '%'; d.innerHTML = `${up ? '<img class="fw" src="./art/who-wings.webp" alt="">' : ''}<img src="./art/who-doctor.webp" alt="">`; pic.append(d); Object.assign(d.style, frame({ x: -16, y: 100 }));
      if (up) { go(d, .1, 2.8, [{ x: -16, y: 96 }, { x: 14, y: 66, r: -8 }, { x: 50, y: 52, r: 8 }, { x: 84, y: 64, r: -4 }, { x: 118, y: 92 }], 'linear'); for (let i = 0; i < 7; i++) snd('thing/feather', .2 + i * .38, .6); long = 3.1; }
      else { go(d, .1, 3, [{ x: -10, y: 97 }, { x: 25, y: 92 }, { x: 50, y: 90 }, { x: 75, y: 92 }, { x: 110, y: 97 }], 'linear'); for (let i = 0; i < 8; i++) snd('wood-3', .2 + i * .36, .25); long = 3.2; }
      break;
    }
    case 'grab': { const g = pic.querySelector<HTMLElement>('.glint'), s = put('stone-bridge', 15, { x: 50, y: 78 }); g?.remove(); fly(0, { x: 118, y: 20 }, { x: 50, y: 74 }, { x: 50, y: -34 }, s); snd('charm', .8); long = 1.7; break; }
  }
  at(long, end); return end;
}

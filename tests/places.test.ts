import { describe, expect, it } from 'vitest';
import { Game } from '../src/game';
// @ts-expect-error the tests run in node, the game does not
import { existsSync } from 'node:fs';
import { BOOKS } from '../src/books';
import { GOOD_IDS } from '../src/goods';
import { isJunk, ITEMS, type Item } from '../src/junk';
import { called, CALLS, ERRANDS, NAMES, SKY, SPOTS, uncork, type Carry } from '../src/places';
import { FELL, FLAG, PLACES, WAY, type Place } from '../src/roads';
import { DOES, HOWS } from '../src/words';
import { QUESTIONS } from '../src/world';

const ALL: Carry[] = [...ITEMS, ...GOOD_IDS];
/** He stands there with three of everything. */
const at = (p: Place, seed = 2) => { const g = new Game(undefined, seed); for (const t of ITEMS) { g.s.bag[t] = 3; if (!g.s.seen.includes(t)) g.s.seen.push(t); } for (const k of GOOD_IDS) g.s.goods[k] = 3; g.arrive(p); return g; };
const lay = (g: Game, m: 'dress' | 'trap', ...a: Item[]) => { g.open(m); a.forEach((t, i) => { g.s.slot = i; g.use(t); }); };

describe('the eight places', () => {
  it('are all open from the first day, in any order, and walking there lifts the clouds', () => { for (const p of PLACES) { const g = new Game(undefined, 2); expect(g.ways).toEqual(PLACES); g.arrive(p); expect(g.s.view).toBe('road'); expect(g.s.here).toBe(p); if (['swamp', 'market', 'tower', 'fire'].includes(p)) expect(g.s.lands).toContain(p); expect(WAY[p]).toMatch(/^M/); expect(FLAG[p]).toHaveLength(3); expect(FELL[p]).toHaveLength(2); } });
  it('have a stone each, with a sign, and every picture is there', () => { const signs = new Set<string>(), pic = (n: string) => expect(existsSync(`public/art/${n}.webp`), n).toBe(true); for (const p of PLACES) { const S = SPOTS[p]; signs.add(S.sign[0]); for (const x of [...S.sign, S.gift, S.rumour, ...S.barge]) expect(x.length).toBeGreaterThan(2); pic('stone-' + p); pic(S.pic); for (const c of S.clues) pic(c[1]); if (S.way) pic(S.way[2]); } expect(signs.size).toBe(8); });
  it('throw out whoever only walks in, and tomorrow he may try again', () => { for (const p of PLACES) { const g = at(p); g.barge(); expect(g.s.view).toBe('hurt'); expect(g.s.hurt).toBe(p); expect(g.s.tired).toBe(true); g.sleep(); expect(g.ways).toEqual(PLACES); } });
  it('want sleep in one place only', () => { for (const p of PLACES) if (p !== 'bridge') for (const how of HOWS) expect(uncork(p, { does: 'sleep', how }).over, p + how).toBe(false); });
  it('have something to say about every bottle, and more than one of them helps', () => { for (const p of PLACES) if (p !== 'bridge') { let n = 0; for (const does of DOES) for (const how of HOWS) { const r = uncork(p, { does, how }); expect(r.text, p + does + how).toBeTruthy(); expect(r.text).not.toMatch(/undefined/); if (r.over) n++; } expect(n, p).toBeGreaterThan(1); } });
  it('have something to say about everything that lies on the table', () => { for (const [p, m] of [['swamp', 'nose'], ['market', 'show'], ['town', 'show']] as const) for (const t of ALL) { const g = at(p); if (p === 'town') g.s.passed.push('guard'); g.open(m); g.use(t); expect(g.s.told?.text, p + t).toBeTruthy(); expect(g.s.told!.text).not.toMatch(/undefined|%/); expect(called(t)).toBeTruthy(); } });
});

describe('what is done there', () => {
  it('the abbey: three things make a monk, and a turnip on the head does not', () => { const g = at('abbey'); lay(g, 'dress', 'nightcap', 'candle', 'rope'); g.knock(); expect(g.s.won).toBe('abbey'); g.keep(); expect(g.s.stones).toEqual(['abbey']); expect(g.s.tired).toBe(true); const h = at('abbey'); lay(h, 'dress', 'turnip', 'candle', 'rope'); h.knock(); expect(h.s.view).toBe('hurt'); expect(h.s.told?.text).toContain('turnip'); const k = at('abbey'); lay(k, 'dress', 'hanky', 'candle', 'hanky'); expect(k.s.work.slots.filter(x => x === 'hanky')).toHaveLength(1); });
  it('the mine: something that smells, and something that goes shut', () => { const g = at('mine'); lay(g, 'trap', 'cheese', 'jar'); g.hide(); expect(g.s.won).toBe('mine'); const h = at('mine'); lay(h, 'trap', 'button', 'jar'); h.hide(); expect(h.s.view).toBe('hurt'); const k = at('mine'); lay(k, 'trap', 'cheese', 'spoon'); k.hide(); expect(k.s.view).toBe('road'); expect(k.s.told?.kind).toBe('no'); });
  it('the swamp: a little more every time, and never twice with the same', () => { const g = at('swamp'); g.open('nose'); g.use('onion'); g.use('onion'); expect(g.s.work.ah).toBe(1); g.use('feather'); expect(g.s.won).toBe('swamp'); const h = at('swamp'); h.open('nose'); h.use('pepper'); expect(h.s.won).toBe('swamp'); const k = at('swamp'); k.open('nose'); for (const t of ['spoon', 'key', 'turnip'] as const) k.use(t); expect(k.s.view).toBe('hurt'); });
  it('the market: tact, then the truth; or the gloves; or money', () => {
    let won = 0; for (let i = 0; i < 27; i++) { const g = at('market'); g.open('words'); for (const k of [i % 3, Math.floor(i / 3) % 3, Math.floor(i / 9)]) g.pass_on(k); expect(!!g.s.won || g.s.view === 'hurt' || !g.s.mode).toBe(true); if (g.s.won) won++; } expect(won).toBeGreaterThan(2); expect(won).toBeLessThan(10);
    const g = at('market'); g.open('show'); g.use('gloves'); expect(g.s.won).toBe('market'); const h = at('market'); h.halves(); expect(h.s.won).toBeUndefined(); h.s.coins = 10; h.halves(); expect(h.s.won).toBe('market'); expect(h.s.coins).toBe(0); for (const e of ERRANDS) expect(e.pass).toHaveLength(3);
  });
  it('the tower: its name stands in the diary, and it is not the same in every game', () => { const names = new Set<number>(); for (let seed = 1; seed < 30; seed++) { const g = at('tower', seed); names.add(g.s.name); g.say(NAMES[g.s.name]); expect(g.s.won).toBe('tower'); } expect(names.size).toBe(NAMES.length); for (const n of NAMES) expect(CALLS).toContain(n); expect(BOOKS.leonarda.entries.some(e => e.text.join().includes('%NAME%'))).toBe(true); const g = at('tower'); g.say('Bartholomew'); expect(g.s.view).toBe('hurt'); });
  it('the mountain: only while it looks somewhere else, and that never comes first', () => { for (let seed = 1; seed < 40; seed++) { const g = at('fire', seed); g.open('scare'); g.use('jack'); const w = g.s.work; expect(SKY[w.sky[0]][1]).toBe(false); while (!SKY[w.sky[w.at]][1]) g.wait(); g.now(); expect(g.s.won).toBe('fire'); } const g = at('fire'); for (let i = 0; i < 2; i++) { expect(g.s.view).toBe('road'); g.open('scare'); g.use('jack'); g.now(); expect(g.s.won).toBeUndefined(); } expect(g.s.view).toBe('hurt'); });
  it('the town: first the guard, then the mirror', () => { const g = at('town'); expect(g.gate).toBe('guard'); expect(g.s.guard?.ask).toHaveLength(3); g.answer(0); expect(g.s.guard?.shut).toBe(true); g.questions(); while (g.gate === 'guard') g.answer(QUESTIONS[g.s.guard!.ask[g.s.guard!.at]].answers.findIndex(a => !a.fool)); g.s.said = undefined; g.open('show'); g.use('spoon'); expect(g.s.won).toBe('town'); });
});

describe('the stones', () => {
  it('that belong to people he had dealt with before there were any, are back already', () => { const g = new Game({ v: 1, seed: 1, day: 9, view: 'road', bag: { rope: 1 }, seen: ['rope'], lands: ['abbey', 'quarry', 'swamp', 'market'], passed: ['troll', 'mother', 'frog', 'guard'], walked: ['bridge'], marks: [] } as never); expect(g.s.stones).toEqual(['bridge', 'swamp']); expect(g.s.view).toBe('hut'); const h = new Game({ v: 1, seed: 1, day: 2, view: 'hut', bag: {}, seen: [], crossed: true } as never); h.arrive('bridge'); expect(h.s.won).toBe('bridge'); });
  it('are good for something once they are back', () => { const g = new Game(undefined, 3); g.s.stones = ['mine', 'abbey', 'fire', 'market', 'town', 'bridge']; g.feed('crust'); expect(g.s.catch.things).toHaveLength(5); for (const t of g.s.seen) if (isJunk(t)) expect(g.s.duds).toContain(t); g.s.bag.feather = g.s.bag.rope = 1; g.put('feather'); g.put('rope'); g.brew(); expect(g.s.bottles).toHaveLength(2); g.arrive('swamp'); g.barge(); expect(g.s.tired).toBe(false); g.arrive('swamp'); g.barge(); expect(g.s.tired).toBe(true); });
  it('are found in the end by anybody who does anything at all, and the last one twice', () => {
    for (let seed = 1; seed < 26; seed++) {
      const g = new Game(undefined, seed); let r = seed, days = 0; const rnd = (n: number) => (r = (r * 48271) % 2147483647) % n, any = <T>(a: readonly T[]) => a[rnd(a.length)];
      while (!g.done && days++ < 900) {
        g.feed('crust'); while (g.left.length > 5 && g.s.bottles.length < 4) { g.put(any(g.left)); const b = any(g.left); if (!g.s.pot.includes(b)) g.put(b); g.brew(); }
        const p = any(g.ways); g.arrive(p);
        for (let k = 0; k < 14 && !g.s.tired && !g.s.won; k++) {
          if (g.gate === 'guard') { g.questions(); g.answer(rnd(3)); g.s.said = undefined; continue; }
          if (p === 'bridge') { if (!g.s.bottles.length) break; g.hand(rnd(g.s.bottles.length), any(['them', 'me', 'bridge'] as const)); g.act(); if (g.s.passed.includes('mother')) g.found('x'); continue; }
          if (g.s.bottles.length && !rnd(3)) { g.uncork(0); continue; } const have: Carry[] = [...g.left, ...GOOD_IDS.filter(x => g.s.goods[x])]; if (g.left.length < 3) break;
          if (p === 'abbey') { lay(g, 'dress', any(g.left), any(g.left), any(g.left)); g.knock(); } if (p === 'mine') { lay(g, 'trap', any(g.left), any(g.left)); g.hide(); }
          if (p === 'swamp') { g.open('nose'); g.use(any(have)); } if (p === 'market') { if (g.s.work.round < 3) { g.open('words'); g.pass_on(rnd(3)); } else { g.open('show'); g.use(any(have)); } } if (p === 'tower') g.say(any(CALLS));
          if (p === 'fire') { g.open('scare'); g.use(any(g.left)); if (rnd(2)) g.wait(); g.now(); } if (p === 'town') { g.open('show'); g.use(any(have)); }
        }
        if (g.s.won) g.keep(); if (!g.s.tired) g.home(); g.dusk(); for (const k of GOOD_IDS) if (g.s.goods[k] && rnd(2)) { g.haggle(k); g.take(); } g.sleep();
      }
      expect(g.done, `seed ${seed}, ${g.s.stones}`).toBe(true); g.nest('take'); expect(g.s.view).not.toBe('over'); g.nest('keep'); expect(g.s.view).toBe('over');
    }
  });
});

describe('the bookshelf', () => {
  it('always comes first; a book opens with its cover, and only one that has been found', () => { const g = new Game(undefined, 1); g.go('books'); expect(g.s.reading).toBe(false); g.read('halvard'); expect(g.s.reading).toBe(false); g.read('leonarda'); expect(g.s.reading).toBe(true); expect(g.s.page).toBe(0); g.s.page = 6; g.go('books'); expect(g.s.reading).toBe(false); });
  it('has a cover for every book', () => { for (const b of Object.keys(BOOKS)) expect(existsSync(`public/art/cover-${b}.webp`), b).toBe(true); });
});

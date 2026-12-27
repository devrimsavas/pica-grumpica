import { onTheBridge } from '../src/bridge';
import { describe, expect, it } from 'vitest';
import { Game } from '../src/game';
// @ts-expect-error the tests run in node, the game does not
import { existsSync } from 'node:fs';
import { BOOKS } from '../src/books';
import { GOOD_IDS } from '../src/goods';
import { goes, isJunk, ITEMS, JUNK_IDS, type Item } from '../src/junk';
import { GATES, PLACES } from '../src/roads';
import { song } from '../src/nonsense';
import { MOST, worth } from '../src/score';
import { attempt, BUYERS, QUESTIONS, ROAD } from '../src/world';
import { potion } from '../src/potions';
import { DOES, HOWS, isDo, SONGS, THING_IDS, THINGS, type ThingId, type Word } from '../src/words';

const solved = (g: Game, a: ThingId, b: ThingId) => { for (const t of [a, b]) if (!g.s.sure.includes(t)) { if (g.s.guess[t] !== THINGS[t].word) g.pencil(t, THINGS[t].word); } g.put(a); g.put(b); g.brew(); };

describe('the words', () => {
  it('every word hides in exactly one object', () => { const w = THING_IDS.map(t => THINGS[t].word).sort(); expect(w).toEqual([...DOES, ...HOWS].sort()); });
  it('every potion does something, everywhere, and no two taste the same', () => { const all = DOES.flatMap(d => HOWS.map(h => ({ does: d, how: h }))); expect(all).toHaveLength(144); for (const p of all) { const q = potion(p); expect(q.taste).not.toMatch(/undefined|\{/); expect(q.taste.length).toBeGreaterThan(30); for (const g of ROAD) if (g === 'troll' || g === 'mother') for (const w of ['them', 'me', 'bridge'] as const) { const o = onTheBridge(g, p, w, {}, [p.does + ' ' + p.how]); expect(o.text).not.toMatch(/undefined|%/); expect(o.text.length).toBeGreaterThan(30); } else expect(attempt(g, p).text.length).toBeGreaterThan(15); } expect(new Set(all.map(p => potion(p).taste)).size).toBe(144); expect(new Set(all.map(p => potion(p).name)).size).toBe(144); });
  it('a sip of a made-up potion never says the two words themselves', () => { for (const d of DOES.slice(4)) for (const h of HOWS) { const x = potion({ does: d, how: h }); expect(x.taste.toLowerCase()).not.toMatch(new RegExp(`\\b${d}\\b`)); if (h !== 'not' && h !== 'long') expect(x.taste.toLowerCase()).not.toMatch(new RegExp(`\\b${h}\\b`)); } });
  it('every song has four lines, and holds what it underlines', () => { expect(Object.keys(SONGS)).toHaveLength(24); for (const s of Object.values(SONGS)) { expect(s.verse).toHaveLength(4); expect(s.verse.join(' ')).toContain(s.mark); } });
});

describe('Pica', () => {
  it('brings four things from everywhere for a crust, never the same ones twice running, and always something useless', () => {
    for (let seed = 1; seed < 150; seed++) { const g = new Game(undefined, seed); let last: string[] = []; for (let d = 0; d < 9; d++) { g.feed('crust'); const c = g.s.catch.things; expect(new Set(c).size).toBe(4); expect(c.some(t => last.includes(t))).toBe(false); expect(c.filter(isJunk).length).toBeGreaterThan(0); expect(c.filter(t => !isJunk(t)).length).toBeGreaterThan(1); last = c; g.sleep(); } expect(g.s.seen.length).toBeGreaterThan(16); }
  });
  it('does not only bring spectacles and rope', () => { const n: Record<string, number> = {}; for (let seed = 1; seed < 300; seed++) { const g = new Game(undefined, seed); g.feed('crust'); for (const t of g.s.catch.things) n[t] = (n[t] ?? 0) + 1; } expect(Object.keys(n).length).toBe(33); });
  it('flies once a day, and farther for half a sausage', () => { const g = new Game(undefined, 3); expect(g.can('sausage')).toBe(false); g.s.coins = 1; expect(g.dinner()).toBe(true); g.feed('sausage'); expect(g.s.catch.things).toHaveLength(6); expect(g.can('crust')).toBe(false); g.sleep(); expect(g.can('crust')).toBe(true); });
  it('brings the other books one after the other', () => { const g = new Game(undefined, 5); expect(g.s.leaves).toEqual(['leonarda']); for (let i = 0; i < 9; i++) { g.feed('crust'); g.sleep(); } expect(g.s.leaves).toEqual(Object.keys(BOOKS).sort((a, b) => g.s.leaves.indexOf(a as never) - g.s.leaves.indexOf(b as never))); });
});

describe('the pot', () => {
  const put = (...two: Item[]) => { const g = new Game(undefined, 1); for (const t of ITEMS) { g.s.bag[t] = 2; if (!g.s.seen.includes(t)) g.s.seen.push(t); } for (const t of two) g.put(t); g.brew(); return g; };
  it('goes wrong whenever there is no word in something, and there is no bottle', () => { const kinds = new Set<string>(); for (const j of JUNK_IDS) for (const o of ITEMS) if (o !== j) { const g = put(j, o); expect(g.s.bottles).toHaveLength(0); expect(g.s.tasted?.fizz).toBeTruthy(); expect(g.s.duds).toContain(j); expect(g.s.bag[j]).toBe(1); expect(g.word(j)).toBeUndefined(); kinds.add(g.s.tasted!.fizz!); } expect(kinds.size).toBe(6); });
  it('the same two always go wrong in the same way', () => { expect(goes('onion', 'rope')).toBe(goes('rope', 'onion')); });
});

describe('the day', () => {
  it('a wrong bottle, and everybody goes home, and tomorrow she is hungry again', () => { const g = new Game(undefined, 2); g.feed('crust'); g.s.bottles = [{ does: 'sleep', how: 'not' }]; g.go('road'); g.hand(0); expect(g.s.tried).toBe(true); expect(g.gate).toBe('troll'); g.home(); expect(g.s.view).toBe('hut'); expect(g.s.tired).toBe(true); expect(g.can('crust')).toBe(false); g.sleep(); expect(g.s.day).toBe(2); expect(g.s.tried).toBe(false); expect(g.can('crust')).toBe(true); });
  it('the night comes also when she has not flown', () => { const g = new Game(undefined, 2); g.home(); g.sleep(); expect(g.s.day).toBe(2); });
});

describe('nothing is locked', () => {
  const full = () => { const g = new Game(undefined, 1); for (const t of ITEMS) { g.s.bag[t] = 2; if (!g.s.seen.includes(t)) g.s.seen.push(t); } return g; };
  it('three things may go in as well, and that is one too many', () => { const g = full(); for (const t of ['feather', 'boot', 'ladder'] as const) g.put(t); expect(g.s.pot).toHaveLength(3); g.brew(); expect(g.s.tasted?.fizz).toBe('many'); expect(g.s.bottles).toHaveLength(0); expect(g.s.bag.feather).toBe(1); expect(g.s.duds).toHaveLength(0); });
  it('one thing alone comes out clean', () => { const g = full(); g.put('boot'); g.brew(); expect(g.s.tasted?.fizz).toBe('lone'); expect(g.s.bag.boot).toBe(2); });
  it('a bang and a full table are no achievement', () => { const g = full(); g.feed('crust'); g.put('spoon'); g.put('rope'); g.brew(); expect(g.score).toBe(0); });
  it('everything on the table has its own song, also what lay there from the start', () => { const g = new Game(undefined, 1); for (const t of ['spoon', 'turnip', 'button'] as const) expect(g.songs).toContain(t); });
});

describe('goods', () => {
  it('she brings something to sell on the first day, and every kind of it in time', () => { const kinds = new Set<string>(); for (let seed = 1; seed < 40; seed++) { const g = new Game(undefined, seed); g.feed('crust'); expect(g.s.catch.good).toBeTruthy(); for (let i = 0; i < 20; i++) { g.sleep(); g.feed('crust'); if (g.s.catch.good) kinds.add(g.s.catch.good); } } expect(kinds.size).toBe(6); });
  it('whoever asks for more gets more, until the man goes', () => {
    let off = 0, sold = 0; for (let seed = 1; seed < 200; seed++) for (const k of GOOD_IDS) { const g = new Game(undefined, seed); g.s.goods = { [k]: 1 }; g.dusk(); g.haggle(k); let last = g.s.deal!.offer; expect(last).toBeGreaterThan(0); for (let i = 0; i < 2 && !g.s.deal!.end; i++) { g.more(); if (!g.s.deal!.end) { expect(g.s.deal!.offer).toBeGreaterThan(last); last = g.s.deal!.offer; } } g.take(); if (g.s.deal!.end === 'off') { off++; expect(g.s.coins).toBe(0); expect(g.s.goods[k]).toBe(1); } else { sold++; expect(g.s.coins).toBe(last); expect(g.s.goods[k]).toBe(0); } }
    expect(off).toBeGreaterThan(100); expect(sold).toBeGreaterThan(100);
  });
  it('is sold by night only', () => { const g = new Game(undefined, 1); g.s.goods = { pearl: 1 }; g.haggle('pearl'); expect(g.s.deal).toBeUndefined(); });
});

describe('the way', () => {
  it('first the bridge, then the King or the guard, as he likes, and behind either of them the mountain', () => {
    const g = new Game(undefined, 2); expect(g.ways).toEqual(['bridge']); g.s.passed = ['troll', 'mother']; expect(g.gate).toBeUndefined(); expect(g.ways).toEqual(['swamp', 'tower']);
    g.arrive('tower'); expect(g.gate).toBe('guard'); g.s.passed.push('guard'); expect(g.gate).toBe('collector'); g.s.passed.push('collector'); g.home(); g.sleep(); expect(g.s.here).toBeUndefined(); expect(g.ways).toEqual(['swamp', 'fire']); g.arrive('fire'); expect(g.gate).toBe('mountain'); expect(g.s.lands).toContain('fire');
    const h = new Game(undefined, 2); h.s.passed = ['troll', 'mother', 'frog']; expect(h.ways).toEqual(['tower', 'fire']);
  });
  it('walks by day and sells by night', () => { const g = new Game(undefined, 2); g.go('stall'); expect(g.s.stall.who).toHaveLength(0); g.dusk(); expect(g.s.view).toBe('stall'); expect(g.s.stall.who).toHaveLength(3); g.arrive('bridge'); expect(g.s.here).toBeUndefined(); });
  it('she sings about nonsense as well, and nobody says so', () => { for (const t of JUNK_IDS) { expect(song(t)!.verse).toHaveLength(4); expect(existsSync(`public/art/song-${t}-0.webp`)).toBe(true); } for (const t of THING_IDS) for (const v of [0, 1]) expect(existsSync(`public/art/song-${t}-${v}.webp`), t).toBe(true); for (const t of THING_IDS) expect(song(t).verse.some(l => l.includes(song(t).mark)), t).toBe(true); const g = new Game(undefined, 4); for (let i = 0; i < 4; i++) { g.feed('crust'); g.sleep(); } expect(g.songs.some(isJunk)).toBe(true); expect(g.songs.some(t => !isJunk(t))).toBe(true); });
});

describe('the points', () => {
  it('are given once for everything that is tried, also when it does not help', () => { const g = new Game(undefined, 2); expect(g.score).toBe(0); g.s.bottles = [{ does: 'see', how: 'not' }, { does: 'see', how: 'not' }]; g.s.passed = ['troll']; g.hand(0, 'me'); expect(g.s.now?.me).toBe('unseen'); expect(g.gate).toBe('mother'); expect(g.score).toBe(2); g.hand(0, 'me'); expect(g.score).toBe(2); });
  it('three hundred of them are there, and none that nobody can get', () => { expect(MOST).toBe(300); const p = DOES.slice(0, 4).flatMap(does => HOWS.slice(0, 4).map(how => ({ does, how }))), all = new Set((['them', 'me', 'bridge'] as const).flatMap(w => p.map(x => { const n = onTheBridge('troll', x, w).now; return w + ':' + (w === 'them' ? n.troll : n[w]); }))); for (const w of ['them', 'me', 'bridge']) for (const s of ['unseen', 'staring', 'awake', 'asleep', 'snoring', 'stuck', 'away', 'up', 'backwards', 'weak', 'lifting', 'sunk', 'gone']) if (worth(w + ':' + s)) expect([...all]).toContain(w + ':' + s); });
});

describe('the books', () => {
  it('are really books', () => { for (const b of Object.values(BOOKS)) { expect(b.entries.length).toBeGreaterThan(3); for (const e of b.entries) { expect(e.text.join(' ').length).toBeLessThan(430); if (e.pic) expect(existsSync(`public/art/doodle-${e.pic}.webp`)).toBe(true); } } expect(BOOKS.leonarda.entries.length).toBeGreaterThan(12); });
  it('have a picture for everything she brings', () => { for (const t of ITEMS) expect(existsSync(`public/art/thing-${t}.webp`)).toBe(true); });
});

describe('the pencil and the pot', () => {
  const full = () => { const g = new Game(undefined, 1); for (const t of THING_IDS.slice(0, 8)) { g.s.bag[t] = 2; g.s.seen.push(t); } return g; };
  it('a word stands at one object only, and the same word rubs it out', () => { const g = full(); g.pencil('candle', 'not'); g.pencil('rope', 'not'); expect(g.s.guess).toEqual({ rope: 'not' }); g.pencil('rope', 'not'); expect(g.s.guess).toEqual({}); });
  it('two right words become sure, and nobody else may have them', () => { const g = full(); solved(g, 'glasses', 'candle'); expect(g.s.sure.sort()).toEqual(['candle', 'glasses']); expect(g.s.bottles).toEqual([{ does: 'see', how: 'not' }]); g.pencil('rope', 'not'); expect(g.s.guess.rope).toBeUndefined(); });
  it('one right word is only told, not shown', () => { const g = full(); g.pencil('glasses', 'see'); g.pencil('candle', 'much'); g.put('glasses'); g.put('candle'); g.brew(); expect(g.s.tasted).toMatchObject({ right: 1, pencilled: 2 }); expect(g.s.sure).toEqual([]); expect(g.s.bottles).toHaveLength(1); });
  it('two of a kind are soup, cost a piece each, and make no bottle', () => { const g = full(); g.put('glasses'); g.put('tooth'); g.brew(); expect(g.s.tasted?.soup).toContain('soup'); expect(g.s.bottles).toHaveLength(0); expect(g.s.bag.glasses).toBe(1); });
  it('counts as wit only what was guessed before the tongue knew', () => { const g = full(); g.put('glasses'); g.put('candle'); g.brew(); solved(g, 'glasses', 'candle'); expect(g.s.sure).toHaveLength(2); expect(g.s.wit).toHaveLength(0); solved(g, 'feather', 'rope'); expect(g.s.wit).toHaveLength(2); });
  it('works out every word by reason: four brews settle all eight', () => { const g = full(); (['glasses', 'candle', 'nightcap', 'rope', 'tooth', 'comb', 'feather', 'boot'] as ThingId[]).forEach((t, i, a) => { if (i % 2) solved(g, a[i - 1], t); }); expect(g.s.sure).toHaveLength(8); expect(g.s.wit).toHaveLength(8); });
});

describe('the road', () => {
  const at = (n: number, ...b: [string, string][]) => { const g = new Game(undefined, 1); g.s.passed = ROAD.slice(0, n); g.s.here = PLACES.find(p => GATES[p].includes(ROAD[n])); g.s.bottles = b.map(([does, how]) => ({ does, how }) as never); return g; };
  it('a good bottle gets him past the troll, a bad one is used up and told', () => { const g = at(0, ['lift', 'not'], ['fly', 'long']); g.hand(0); expect(g.s.passed).toEqual([]); expect(g.s.said?.text).toContain('heavy'); g.hand(0); expect(g.gate).toBe('mother'); expect(g.s.bottles).toHaveLength(0); });
  it('his mother wants a second trick, will not drink first, and behind her lies the swamp', () => { const g = at(1, ['fly', 'long'], ['sleep', 'long'], ['sleep', 'long'], ['lift', 'much']); g.s.past = { does: 'fly', how: 'long' }; g.s.pastWho = 'me'; g.hand(0, 'me'); expect(g.s.said?.kept).toBe(true); expect(g.s.bottles).toHaveLength(4); g.hand(1); expect(g.s.said?.kept).toBe(true); g.hand(1, 'me'); expect(g.s.now?.me).toBe('asleep'); expect(g.gate).toBe('mother'); g.hand(1); expect(g.s.now?.mother).toBe('asleep'); expect(g.s.passed).toContain('mother'); expect(g.s.lands).toContain('swamp'); });
  it('one bottle, three people: whoever gets it, does it', () => { const s = { does: 'sleep', how: 'long' } as const; expect(onTheBridge('troll', s, 'them')).toMatchObject({ over: true, now: { troll: 'asleep' } }); expect(onTheBridge('troll', s, 'me')).toMatchObject({ over: false, now: { me: 'asleep' } }); expect(onTheBridge('troll', s, 'bridge').over).toBe(false); });
  it('the troll can be passed in many ways, and he stays asleep afterwards', () => { const w = THING_IDS.slice(0, 8).map(t => THINGS[t].word), ways = (['them', 'me', 'bridge'] as const).flatMap(who => DOES.filter(d => w.includes(d)).flatMap(d => HOWS.filter(h => w.includes(h)).filter(h => onTheBridge('troll', { does: d, how: h }, who).over))); expect(ways.length).toBeGreaterThan(12); const g = at(0, ['sleep', 'long']); g.hand(0); g.steady(); expect(g.s.now?.troll).toBe('asleep'); });
  it('everybody on the road can be moved by something from the country that is open by then', () => { const open = [['abbey', 'quarry'], ['abbey', 'quarry'], ['abbey', 'quarry', 'swamp'], [], ['abbey', 'quarry', 'swamp', 'market', 'tower'], ['fire', 'abbey']]; ROAD.forEach((gate, i) => { if (gate === 'guard' || gate === 'troll' || gate === 'mother') return; const w = THING_IDS.filter(t => open[i].includes(THINGS[t].region)).map(t => THINGS[t].word); expect(DOES.filter(d => w.includes(d)).flatMap(d => HOWS.filter(h => w.includes(h) && attempt(gate, { does: d, how: h }).over)).length).toBeGreaterThan(1); }); });
  it('the guard: yes is a foolish answer, and he can be asked again', () => { const g = at(3); g.go('road'); expect(g.s.guard?.ask).toHaveLength(3); g.answer(0); expect(g.s.guard?.shut).toBe(true); expect(g.gate).toBe('guard'); g.go('road'); while (g.gate === 'guard') { const q = QUESTIONS[g.s.guard!.ask[g.s.guard!.at]]; expect(q.answers.filter(a => a.fool)).toHaveLength(1); g.answer(q.answers.findIndex(a => !a.fool)); } expect(g.s.lands).toContain('tower'); });
  it('has no dead end: whoever mixes without thinking still cures the mountain in the end', () => {
    const days: number[] = []; for (let seed = 1; seed < 40; seed++) { const g = new Game(undefined, seed); let d = 0, x = seed * 7919; const dice = () => ((x = (x * 48271) % 2147483647) / 2147483647); for (; d < 4000 && !g.done; d++) {
      g.feed('crust'); const own = THING_IDS.filter(t => (g.s.bag[t] ?? 0) > 0), r = (n: number) => Math.floor(dice() * n), a = own[r(own.length)], b = own.filter(t => t !== a)[r(Math.max(1, own.length - 1))];
      if (a && b) { g.put(a); g.put(b); g.brew(); } if (g.ways.length) g.arrive(g.ways[r(g.ways.length)]); while (g.s.bottles.length && !g.done && g.gate !== 'guard') { const n = g.s.bottles.length; g.hand(0, (['them', 'me', 'bridge'] as const)[r(3)]); if (g.s.bottles.length === n) g.hand(0, 'me'); if (g.s.bottles.length === n) break; } if (g.gate === 'guard') g.answer(Math.floor(dice() * 3)); g.sleep(); } days.push(d); expect(g.done).toBe(true); } });
});

describe('the stall', () => {
  it('three people a night, whom the open country can help, and no one twice in a row', () => { const g = new Game(undefined, 2); g.dusk(); const one = [...g.s.stall.who]; expect(one).toHaveLength(3); g.go('hut'); g.dusk(); expect(g.s.stall.who).toEqual(one); g.s.flown = true; g.sleep(); g.dusk(); expect(g.s.stall.who.some(i => one.includes(i))).toBe(false); });
  it('pays four for the right thing, two for half of it, and one for a surprise', () => { const g = new Game(undefined, 2); g.dusk(); const c = g.s.stall.who.map(i => BUYERS[i]); g.s.bottles = [{ does: c[0].does[0], how: c[0].how[0] }, { does: c[1].does[0], how: HOWS.find(h => !c[1].how.includes(h))! }, { does: DOES.find(x => !c[2].does.includes(x))!, how: HOWS.find(h => !c[2].how.includes(h))! }]; for (const i of [0, 1, 2]) { g.s.stall.at = i; g.serve(0); } expect(g.s.stall.done.map(d => d!.pay)).toEqual([4, 2, 1]); expect(g.s.coins).toBe(7); g.s.stall.at = 0; g.s.bottles = [{ does: 'see', how: 'not' }]; g.serve(0); expect(g.s.coins).toBe(7); });
  it('sells a piece of the map to those who can pay, and a dinner', () => { const g = new Game(undefined, 2); expect(g.buy('swamp')).toBe(false); g.s.coins = 5; expect(g.buy('swamp')).toBe(true); expect(g.s.coins).toBe(1); expect(g.dinner()).toBe(true); expect(g.can('sausage')).toBe(true); expect(g.dinner()).toBe(false); });
  it('every buyer can be made perfectly happy', () => { for (const b of BUYERS) { for (const d of b.does) expect(isDo(d)).toBe(true); for (const h of b.how) expect(isDo(h)).toBe(false); } });
});

describe('saved games', () => {
  it('survive being written down and read again', () => { const g = new Game(undefined, 4); g.feed('crust'); const h = new Game(JSON.parse(JSON.stringify(g.s))); g.sleep(); h.sleep(); g.feed('crust'); h.feed('crust'); expect(JSON.parse(JSON.stringify(h.s))).toEqual(JSON.parse(JSON.stringify(g.s))); });
  it('from before the road was built go on beyond the bridge', () => { const g = new Game({ v: 1, seed: 1, day: 7, view: 'over', bag: { rope: 1 }, seen: ['rope'], sure: ['rope'], cheese: 2, crossed: true } as never); expect(g.s.passed).toContain('mother'); expect(g.s.lands).toContain('swamp'); g.dusk(); expect(g.s.stall.who).toHaveLength(3); });
});
export type { Word };

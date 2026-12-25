import { describe, expect, it } from 'vitest';
import { Game } from '../src/game';
import { DOES, HOWS, isDo, POTIONS, SONGS, THING_IDS, THINGS, thingsOf, type ThingId, type Word } from '../src/words';

const solved = (g: Game, a: ThingId, b: ThingId) => { for (const t of [a, b]) if (!g.s.sure.includes(t)) { if (g.s.guess[t] !== THINGS[t].word) g.pencil(t, THINGS[t].word); } g.put(a); g.put(b); g.brew(); };

describe('the words', () => {
  it('every word hides in exactly one object', () => { const w = THING_IDS.map(t => THINGS[t].word).sort(); expect(w).toEqual([...DOES, ...HOWS].sort()); });
  it('all sixteen potions do something, on the tongue and on the bridge', () => { for (const d of DOES) for (const h of HOWS) { const p = POTIONS[d][h]; expect(p.taste.length).toBeGreaterThan(30); expect(p.troll.length).toBeGreaterThan(30); } });
  it('there are four ways over the bridge, with four different words for how much', () => { const over = DOES.flatMap(d => HOWS.filter(h => POTIONS[d][h].over).map(h => d + h)); expect(over).toEqual(['seenot', 'sleeplong', 'flylong', 'liftmuch']); });
  it('every riddle word has a song, and the song contains the word it underlines', () => { for (const t of THING_IDS) { expect(!!SONGS[t]).toBe(!isDo(THINGS[t].word)); const s = SONGS[t]; if (s) { expect(s.verse).toHaveLength(4); expect(s.verse.join(' ')).toContain(s.mark); } } });
});

describe('Pica', () => {
  it('knows the whole of a region after two flights, whatever the luck', () => {
    for (let seed = 1; seed < 200; seed++) { const g = new Game(undefined, seed); g.feed('crust'); g.sleep(); g.feed('crust'); expect([...g.s.seen].sort()).toEqual(thingsOf('abbey').sort()); g.sleep(); g.feed('cheese'); g.sleep(); g.feed('cheese'); expect(g.s.seen).toHaveLength(8); }
  });
  it('flies once a day, and to the quarry only for cheese', () => { const g = new Game(undefined, 3); expect(g.can('cheese')).toBe(false); g.feed('cheese'); expect(g.s.seen).toHaveLength(0); g.feed('crust'); const n = g.s.seen.length; g.feed('crust'); expect(g.s.seen).toHaveLength(n); g.sleep(); expect(g.can('cheese')).toBe(true); });
  it('brings the two book leaves on the second and the third day', () => { const g = new Game(undefined, 5); g.feed('crust'); expect(g.s.leaves).toEqual([]); g.sleep(); g.feed('crust'); g.sleep(); g.feed('crust'); expect(g.s.leaves).toEqual(['reteto', 'leonarda']); });
  it('brings what is running out', () => { const g = new Game(undefined, 9); g.feed('crust'); g.sleep(); g.feed('crust'); g.s.bag = { glasses: 0, candle: 0, rope: 6, nightcap: 6 }; g.sleep(); g.feed('crust'); expect([...g.s.catch.things].sort()).toEqual(['candle', 'glasses']); });
});

describe('the pencil and the pot', () => {
  const full = () => { const g = new Game(undefined, 1); for (const t of THING_IDS) { g.s.bag[t] = 2; g.s.seen.push(t); } return g; };
  it('a word stands at one object only, and the same word rubs it out', () => { const g = full(); g.pencil('candle', 'not'); g.pencil('rope', 'not'); expect(g.s.guess).toEqual({ rope: 'not' }); g.pencil('rope', 'not'); expect(g.s.guess).toEqual({}); });
  it('two right words become sure, and nobody else may have them', () => { const g = full(); solved(g, 'glasses', 'candle'); expect(g.s.sure.sort()).toEqual(['candle', 'glasses']); expect(g.s.bottles).toEqual([{ does: 'see', how: 'not' }]); g.pencil('rope', 'not'); expect(g.s.guess.rope).toBeUndefined(); });
  it('one right word is only told, not shown', () => { const g = full(); g.pencil('glasses', 'see'); g.pencil('candle', 'much'); g.put('glasses'); g.put('candle'); g.brew(); expect(g.s.tasted).toMatchObject({ right: 1, pencilled: 2 }); expect(g.s.sure).toEqual([]); expect(g.s.bottles).toHaveLength(1); });
  it('two of a kind are soup, cost a piece each, and make no bottle', () => { const g = full(); g.put('glasses'); g.put('tooth'); g.brew(); expect(g.s.tasted?.soup).toContain('soup'); expect(g.s.bottles).toHaveLength(0); expect(g.s.bag.glasses).toBe(1); });
  it('counts as wit only what was guessed before the tongue knew', () => { const g = full(); g.put('glasses'); g.put('candle'); g.brew(); solved(g, 'glasses', 'candle'); expect(g.s.sure).toHaveLength(2); expect(g.s.wit).toHaveLength(0); solved(g, 'feather', 'rope'); expect(g.s.wit).toHaveLength(2); });
  it('works out every word by reason: four brews settle all eight', () => { const g = full(); (['glasses', 'candle', 'nightcap', 'rope', 'tooth', 'comb', 'feather', 'boot'] as ThingId[]).forEach((t, i, a) => { if (i % 2) solved(g, a[i - 1], t); }); expect(g.s.sure).toHaveLength(8); expect(g.s.wit).toHaveLength(8); });
});

describe('the bridge', () => {
  it('a good bottle gets him over, a bad one is used up and told', () => { const g = new Game(undefined, 1); g.s.bottles = [{ does: 'lift', how: 'not' }, { does: 'fly', how: 'long' }]; g.cross(0); expect(g.done).toBe(false); expect(g.s.troll?.text).toContain('heavy'); g.cross(0); expect(g.s.past).toEqual({ does: 'fly', how: 'long' }); expect(g.done).toBe(false); expect(g.s.bottles).toHaveLength(0); });
  it('his mother wants a second trick, and nothing the abbey alone can brew will move her', () => { const g = new Game(undefined, 1); g.s.past = { does: 'fly', how: 'long' }; g.s.bottles = [{ does: 'fly', how: 'long' }, { does: 'sleep', how: 'long' }, { does: 'see', how: 'not' }, { does: 'lift', how: 'much' }]; for (let i = 0; i < 3; i++) { g.cross(0); expect(g.done).toBe(false); } g.cross(0); expect(g.done).toBe(true); });
  it('has no dead end: a penniless player with an empty shelf still gets over', () => {
    for (let seed = 1; seed < 60; seed++) { const g = new Game(undefined, seed); for (let d = 0; d < 200 && !g.done; d++) {
      g.feed(g.can('cheese') && d % 2 ? 'cheese' : 'crust'); const own = THING_IDS.filter(t => (g.s.bag[t] ?? 0) > 0), r = (n: number) => (seed * 7 + d * 13) % n; const a = own[r(own.length)], b = own.filter(t => t !== a)[r(own.length - 1)];
      if (a && b) { g.put(a); g.put(b); g.brew(); while (g.s.bottles.length && !g.done) g.cross(0); } g.sleep(); } expect(g.done).toBe(true); } });
  it('survives being written down and read again', () => { const g = new Game(undefined, 4); g.feed('crust'); const h = new Game(JSON.parse(JSON.stringify(g.s))); g.sleep(); h.sleep(); g.feed('crust'); h.feed('crust'); expect(h.s).toEqual(g.s); });
});
export type { Word };

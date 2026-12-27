import { onTheBridge } from '../src/bridge';
import { describe, expect, it } from 'vitest';
import { Game } from '../src/game';
import { attempt, BUYERS, QUESTIONS, ROAD } from '../src/world';
import { potion } from '../src/potions';
import { DOES, HOWS, isDo, SONGS, THING_IDS, THINGS, thingsOf, type ThingId, type Word } from '../src/words';

const solved = (g: Game, a: ThingId, b: ThingId) => { for (const t of [a, b]) if (!g.s.sure.includes(t)) { if (g.s.guess[t] !== THINGS[t].word) g.pencil(t, THINGS[t].word); } g.put(a); g.put(b); g.brew(); };

describe('the words', () => {
  it('every word hides in exactly one object', () => { const w = THING_IDS.map(t => THINGS[t].word).sort(); expect(w).toEqual([...DOES, ...HOWS].sort()); });
  it('every potion does something, everywhere, and no two taste the same', () => { const all = DOES.flatMap(d => HOWS.map(h => ({ does: d, how: h }))); expect(all).toHaveLength(144); for (const p of all) { const q = potion(p); expect(q.taste).not.toMatch(/undefined|\{/); expect(q.taste.length).toBeGreaterThan(30); for (const g of ROAD) if (g === 'troll' || g === 'mother') for (const w of ['them', 'me', 'bridge'] as const) { const o = onTheBridge(g, p, w, {}, [p.does + ' ' + p.how]); expect(o.text).not.toMatch(/undefined|%/); expect(o.text.length).toBeGreaterThan(30); } else expect(attempt(g, p).text.length).toBeGreaterThan(15); } expect(new Set(all.map(p => potion(p).taste)).size).toBe(144); expect(new Set(all.map(p => potion(p).name)).size).toBe(144); });
  it('a sip of a made-up potion never says the two words themselves', () => { for (const d of DOES.slice(4)) for (const h of HOWS) { const x = potion({ does: d, how: h }); expect(x.taste.toLowerCase()).not.toMatch(new RegExp(`\\b${d}\\b`)); if (h !== 'not' && h !== 'long') expect(x.taste.toLowerCase()).not.toMatch(new RegExp(`\\b${h}\\b`)); } });
  it('every song has four lines, and holds what it underlines', () => { expect(Object.keys(SONGS)).toHaveLength(12); for (const s of Object.values(SONGS)) { expect(s.verse).toHaveLength(4); expect(s.verse.join(' ')).toContain(s.mark); } });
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
  const full = () => { const g = new Game(undefined, 1); for (const t of THING_IDS.slice(0, 8)) { g.s.bag[t] = 2; g.s.seen.push(t); } return g; };
  it('a word stands at one object only, and the same word rubs it out', () => { const g = full(); g.pencil('candle', 'not'); g.pencil('rope', 'not'); expect(g.s.guess).toEqual({ rope: 'not' }); g.pencil('rope', 'not'); expect(g.s.guess).toEqual({}); });
  it('two right words become sure, and nobody else may have them', () => { const g = full(); solved(g, 'glasses', 'candle'); expect(g.s.sure.sort()).toEqual(['candle', 'glasses']); expect(g.s.bottles).toEqual([{ does: 'see', how: 'not' }]); g.pencil('rope', 'not'); expect(g.s.guess.rope).toBeUndefined(); });
  it('one right word is only told, not shown', () => { const g = full(); g.pencil('glasses', 'see'); g.pencil('candle', 'much'); g.put('glasses'); g.put('candle'); g.brew(); expect(g.s.tasted).toMatchObject({ right: 1, pencilled: 2 }); expect(g.s.sure).toEqual([]); expect(g.s.bottles).toHaveLength(1); });
  it('two of a kind are soup, cost a piece each, and make no bottle', () => { const g = full(); g.put('glasses'); g.put('tooth'); g.brew(); expect(g.s.tasted?.soup).toContain('soup'); expect(g.s.bottles).toHaveLength(0); expect(g.s.bag.glasses).toBe(1); });
  it('counts as wit only what was guessed before the tongue knew', () => { const g = full(); g.put('glasses'); g.put('candle'); g.brew(); solved(g, 'glasses', 'candle'); expect(g.s.sure).toHaveLength(2); expect(g.s.wit).toHaveLength(0); solved(g, 'feather', 'rope'); expect(g.s.wit).toHaveLength(2); });
  it('works out every word by reason: four brews settle all eight', () => { const g = full(); (['glasses', 'candle', 'nightcap', 'rope', 'tooth', 'comb', 'feather', 'boot'] as ThingId[]).forEach((t, i, a) => { if (i % 2) solved(g, a[i - 1], t); }); expect(g.s.sure).toHaveLength(8); expect(g.s.wit).toHaveLength(8); });
});

describe('the road', () => {
  const at = (n: number, ...b: [string, string][]) => { const g = new Game(undefined, 1); g.s.gate = n; g.s.bottles = b.map(([does, how]) => ({ does, how }) as never); return g; };
  it('a good bottle gets him past the troll, a bad one is used up and told', () => { const g = at(0, ['lift', 'not'], ['fly', 'long']); g.hand(0); expect(g.s.gate).toBe(0); expect(g.s.said?.text).toContain('heavy'); g.hand(0); expect(g.gate).toBe('mother'); expect(g.s.bottles).toHaveLength(0); });
  it('his mother wants a second trick, will not drink first, and behind her lies the swamp', () => { const g = at(1, ['fly', 'long'], ['sleep', 'long'], ['sleep', 'long'], ['lift', 'much']); g.s.past = { does: 'fly', how: 'long' }; g.s.pastWho = 'me'; g.hand(0, 'me'); expect(g.s.said?.kept).toBe(true); expect(g.s.bottles).toHaveLength(4); g.hand(1); expect(g.s.said?.kept).toBe(true); g.hand(1, 'me'); expect(g.s.now?.me).toBe('asleep'); expect(g.gate).toBe('mother'); g.hand(1); expect(g.s.now?.mother).toBe('asleep'); expect(g.gate).toBe('frog'); expect(g.s.lands).toContain('swamp'); expect(g.can('flies')).toBe(true); });
  it('one bottle, three people: whoever gets it, does it', () => { const s = { does: 'sleep', how: 'long' } as const; expect(onTheBridge('troll', s, 'them')).toMatchObject({ over: true, now: { troll: 'asleep' } }); expect(onTheBridge('troll', s, 'me')).toMatchObject({ over: false, now: { me: 'asleep' } }); expect(onTheBridge('troll', s, 'bridge').over).toBe(false); });
  it('the troll can be passed in many ways, and he stays asleep afterwards', () => { const w = THING_IDS.slice(0, 8).map(t => THINGS[t].word), ways = (['them', 'me', 'bridge'] as const).flatMap(who => DOES.filter(d => w.includes(d)).flatMap(d => HOWS.filter(h => w.includes(h)).filter(h => onTheBridge('troll', { does: d, how: h }, who).over))); expect(ways.length).toBeGreaterThan(12); const g = at(0, ['sleep', 'long']); g.hand(0); g.steady(); expect(g.s.now?.troll).toBe('asleep'); });
  it('everybody on the road can be moved by something from the country that is open by then', () => { const open = [['abbey', 'quarry'], ['abbey', 'quarry'], ['abbey', 'quarry', 'swamp'], [], ['abbey', 'quarry', 'swamp', 'market', 'tower'], ['fire', 'abbey']]; ROAD.forEach((gate, i) => { if (gate === 'guard' || gate === 'troll' || gate === 'mother') return; const w = THING_IDS.filter(t => open[i].includes(THINGS[t].region)).map(t => THINGS[t].word); expect(DOES.filter(d => w.includes(d)).flatMap(d => HOWS.filter(h => w.includes(h) && attempt(gate, { does: d, how: h }).over)).length).toBeGreaterThan(1); }); });
  it('the guard: yes is a foolish answer, and he can be asked again', () => { const g = at(3); g.go('road'); expect(g.s.guard?.ask).toHaveLength(3); g.answer(0); expect(g.s.guard?.shut).toBe(true); expect(g.gate).toBe('guard'); g.go('road'); while (g.gate === 'guard') { const q = QUESTIONS[g.s.guard!.ask[g.s.guard!.at]]; expect(q.answers.filter(a => a.fool)).toHaveLength(1); g.answer(q.answers.findIndex(a => !a.fool)); } expect(g.s.lands).toContain('tower'); });
  it('has no dead end: whoever mixes without thinking still cures the mountain in the end', () => {
    const days: number[] = []; for (let seed = 1; seed < 40; seed++) { const g = new Game(undefined, seed); let d = 0, x = seed * 7919; const dice = () => ((x = (x * 48271) % 2147483647) / 2147483647); for (; d < 4000 && !g.done; d++) {
      const can = (['cheese', 'flies', 'sausage', 'biscuit', 'pepper'] as const).filter(f => g.can(f)); g.feed(can.length && d % 2 ? can[Math.floor(dice() * can.length)] : 'crust'); const own = THING_IDS.filter(t => (g.s.bag[t] ?? 0) > 0), r = (n: number) => Math.floor(dice() * n), a = own[r(own.length)], b = own.filter(t => t !== a)[r(Math.max(1, own.length - 1))];
      if (a && b) { g.put(a); g.put(b); g.brew(); } g.go('road'); while (g.s.bottles.length && !g.done && g.gate !== 'guard') { const n = g.s.bottles.length; g.hand(0, (['them', 'me', 'bridge'] as const)[r(3)]); if (g.s.bottles.length === n) g.hand(0, 'me'); if (g.s.bottles.length === n) break; } if (g.gate === 'guard') g.answer(Math.floor(dice() * 3)); g.sleep(); } days.push(d); expect(g.done).toBe(true); } });
});

describe('the stall', () => {
  it('three people a night, whom the open country can help, and no one twice in a row', () => { const g = new Game(undefined, 2); g.go('stall'); const one = [...g.s.stall.who]; expect(one).toHaveLength(3); g.go('hut'); g.go('stall'); expect(g.s.stall.who).toEqual(one); g.s.flown = true; g.sleep(); g.go('stall'); expect(g.s.stall.who.some(i => one.includes(i))).toBe(false); });
  it('pays four for the right thing, two for half of it, and one for a surprise', () => { const g = new Game(undefined, 2); g.go('stall'); const c = g.s.stall.who.map(i => BUYERS[i]); g.s.bottles = [{ does: c[0].does[0], how: c[0].how[0] }, { does: c[1].does[0], how: HOWS.find(h => !c[1].how.includes(h))! }, { does: DOES.find(x => !c[2].does.includes(x))!, how: HOWS.find(h => !c[2].how.includes(h))! }]; for (const i of [0, 1, 2]) { g.s.stall.at = i; g.serve(0); } expect(g.s.stall.done.map(d => d!.pay)).toEqual([4, 2, 1]); expect(g.s.coins).toBe(7); g.s.stall.at = 0; g.s.bottles = [{ does: 'see', how: 'not' }]; g.serve(0); expect(g.s.coins).toBe(7); });
  it('sells a piece of the map to those who can pay, and a dinner', () => { const g = new Game(undefined, 2); expect(g.buy('swamp')).toBe(false); g.s.coins = 5; expect(g.buy('swamp')).toBe(true); expect(g.s.coins).toBe(1); expect(g.can('flies')).toBe(true); expect(g.dinner()).toBe(true); expect(g.can('cheese')).toBe(true); expect(g.dinner()).toBe(false); });
  it('every buyer can be made perfectly happy', () => { for (const b of BUYERS) { for (const d of b.does) expect(isDo(d)).toBe(true); for (const h of b.how) expect(isDo(h)).toBe(false); } });
});

describe('saved games', () => {
  it('survive being written down and read again', () => { const g = new Game(undefined, 4); g.feed('crust'); const h = new Game(JSON.parse(JSON.stringify(g.s))); g.sleep(); h.sleep(); g.feed('crust'); h.feed('crust'); expect(JSON.parse(JSON.stringify(h.s))).toEqual(JSON.parse(JSON.stringify(g.s))); });
  it('from before the road was built go on beyond the bridge', () => { const g = new Game({ v: 1, seed: 1, day: 7, view: 'over', bag: { rope: 1 }, seen: ['rope'], sure: ['rope'], cheese: 2, crossed: true } as never); expect(g.gate).toBe('frog'); expect(g.can('cheese')).toBe(true); expect(g.s.lands).toContain('swamp'); g.go('stall'); expect(g.s.stall.who).toHaveLength(3); });
});
export type { Word };

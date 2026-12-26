import { describe, expect, it } from 'vitest';
import { fresh, HERE, LINES, NAME, Open, THINGS, WAYS, type Potion, type Thing, type Who } from '../src/open/rules';

const all = () => new Open({ ...fresh(), have: [...THINGS], place: 'bridge' });
const brew = (g: Open, a: Thing, b: Thing) => { g.put(a); g.put(b); return g.boil(); };
const FOR: Record<string, Thing> = { see: 'glasses', sleep: 'nightcap', fly: 'feather', lift: 'tooth', not: 'candle', long: 'rope', much: 'comb', backwards: 'boot' };
const give = (g: Open, p: string, w: Who) => { const [a, b] = p.split(' '); return g.give(brew(g, FOR[a], FOR[b]), w); };

describe('the open country', () => {
  it('does something to everybody, with every bottle', () => {
    for (const a of THINGS) for (const b of THINGS) if (a < b) for (const w of Object.keys(NAME) as Who[]) {
      const g = all(); g.s.tasted.push(Open.mix(a, b)); const o = g.give(brew(g, a, b), w);
      expect(o.text.length).toBeGreaterThan(10); expect(o.text).not.toMatch(/undefined|\bYou is\b/); if (!o.night) expect(g.s.state[w], `${a} ${b} ${w}`).toBeTruthy();
    }
  });
  it('can be crossed in eight ways', () => {
    const found = new Set<string>(), tries: [string, Who][][] = [[['fly long', 'doctor']], [['lift much', 'doctor']], [['fly much', 'span']], [['lift backwards', 'span']], [['fly long', 'troll']], [['sleep long', 'troll']], [['see not', 'doctor'], ['see not', 'mother'], ['see not', 'troll']]];
    for (const t of tries) { const g = all(); expect(g.way).toBeUndefined(); for (const [p, w] of t) give(g, p, w); found.add(g.cross()!); }
    const g = all(); g.s.coins = 6; g.pay('troll'); found.add(g.cross()!); expect([...found].sort()).toEqual(Object.keys(WAYS).sort());
  });
  it('lets a sensible idea work: whoever flies, gets over', () => { for (const h of ['long', 'much', 'backwards']) { const g = all(); give(g, 'fly ' + h, 'doctor'); expect(g.way).toBe('over'); } });
  it('has a mother who does not drink first', () => { const g = all(), i = brew(g, 'glasses', 'candle'); expect(g.give(i, 'mother').kept).toBe(true); expect(g.s.bottles[i].left).toBe(3); g.give(i, 'doctor'); expect(g.give(i, 'mother').kept).toBeUndefined(); expect(g.s.state.mother).toBe('see not'); });
  it('pays for help once, also when somebody else drinks', () => { const g = all(); give(g, 'see not', 'creditor'); expect(g.s.coins).toBe(4); give(g, 'sleep long', 'creditor'); expect(g.s.coins).toBe(4); expect(g.s.helped).toEqual(['debtor']); });
  it('takes presents: a cap and a comb open the bridge', () => { const g = all(); expect(g.present('comb', 'mother').kept).toBeUndefined(); expect(g.way).toBeUndefined(); g.present('nightcap', 'troll'); expect(g.way).toBe('past'); expect(brew(g, 'comb', 'tooth')).toBe(0); });
  it('wakes the abbot when his cap is gone, until tomorrow', () => { const g = new Open(); g.take('nightcap'); expect(g.take('rope').kept).toBe(true); g.sleep(); expect(g.take('rope').kept).toBeUndefined(); });
  it('names a bottle only when somebody has been seen drinking it', () => { const g = all(), i = brew(g, 'feather', 'comb'); expect(g.knows(i)).toBe(false); g.give(i, 'miller'); expect(g.knows(i)).toBe(true); expect(g.s.words.sort()).toEqual(['comb', 'feather']); });
  it('has something to say for everybody', () => { for (const w of Object.keys(NAME) as Who[]) expect(LINES[w]!.length).toBeGreaterThan(0); });
  it('is never stuck: a careless player always gets across', () => {
    let seed = 7; const r = (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
    for (let k = 0; k < 60; k++) {
      const g = new Open(); let n = 0; const places = ['bridge', 'fair', 'abbey', 'quarry'] as const;
      while (n++ < 4000) {
        g.s.place = places[r(4)]; const who = [...HERE[g.s.place], 'pica', 'doctor'] as Who[], w = who[r(who.length)], x = r(7);
        if (x < 2) g.take(THINGS[r(8)]); else if (x === 2 && g.s.have.length > 1) brew(g, g.s.have[r(g.s.have.length)], g.s.have[r(g.s.have.length)]); else if (x < 5 && g.s.bottles.length) g.give(r(g.s.bottles.length), w); else if (x === 5) g.pay(w); else if (r(6) === 0) g.sleep(); else g.touch(w);
        g.s.pot = []; if (g.s.place === 'bridge' && g.way) break;
      }
      expect(n).toBeLessThan(4000);
    }
  });
});
const _: Potion = 'soup'; void _;

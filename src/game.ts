import { GOOD_IDS, GOODS, HAGGLERS, type GoodId } from './goods';
import { PLACES, type Place } from './roads';
import { boo, ERRANDS, fresh as idle, isGood, knock, MADE_UP, NAMES, notThat, PEACE, show, SKY, snap, SPOTS, tickle, uncork, type Carry, type Mode, type Told, type Work } from './places';
import { isDo, SOUP, THING_IDS, THINGS, type BookId, type Do, type How, type Region, type ThingId, type Word } from './words';
import { goes, isJunk, ITEMS, JUNK_IDS, type Fizz, type Item } from './junk';
import { key, type Mix } from './potions';
import { onTheBridge, type Now, type Who } from './bridge';
import { points, worth } from './score';
import { BUYERS, DISGUISES, LAND, QUESTIONS, ROAD, type Gate } from './world';

export type View = 'title' | 'how' | 'letter' | 'map' | 'hut' | 'catch' | 'thing' | 'songs' | 'books' | 'pot' | 'drink' | 'stall' | 'road' | 'stones' | 'hurt' | 'nest' | 'over';
export type Food = 'crust' | 'sausage';
/** What came out of the pot: a potion, soup, or something that is not there any more. `right`: how many of the pencilled words were. */
export interface Tasted { pair: Item[]; potion?: Mix; soup?: string; fizz?: Fizz; right: number; pencilled: number; news: ThingId[] }
/** What happened on the road just now. */
export interface Said { by: Gate; text: string; over: boolean; who?: Who; bottle?: Mix; kept?: boolean }
/** Somebody wants it, and has named a price. `patience` is how often he can still be asked for more, and nobody knows that. */
export interface Deal { good: GoodId; who: number; offer: number; top: number; patience: number; asked: number; end?: 'sold' | 'off' }
export interface Save {
  v: 1; seed: number; day: number; view: View; flown: boolean;
  bag: Partial<Record<Item, number>>; seen: Item[]; leaves: BookId[];
  guess: Partial<Record<Item, Word>>; sure: ThingId[]; wit: ThingId[]; duds: Item[];
  /** Dinners with more in them than a crust. */
  treats: number;
  /** What she has brought that is only there to be sold, how often it was refused tonight, and the man who is looking at it. */
  goods: Partial<Record<GoodId, number>>; soured: number; deal?: Deal;
  catch: { things: Item[]; leaf?: BookId; good?: GoodId }; pot: Item[]; bottles: Mix[]; known: string[];
  open?: Item; book?: BookId; page?: number;
  /** A book lies open. Otherwise one stands before the shelf. */
  reading?: boolean; tasted?: Tasted; tries: number;
  coins: number; lands: Region[];
  /** Whom he has got past, in his own order; where he has walked to today, and all the ways he has ever walked. */
  passed: Gate[]; here?: Place; walked: Place[]; said?: Said;
  /** The stones that are back, in the order in which he found them; the one he is just holding; and the place that has just thrown him out. */
  stones: Place[]; won?: Place; hurt?: Place;
  /** What he is doing at a place, what he was told there, what he has noticed so far, and what it costs to buy both halves. The name of the stone in the tower. */
  work: Work; mode?: Mode; slot?: number; told?: Told; clues: string[]; price: number; name: number;
  /** All eight are in their places, and how the last one got there. */
  whole?: 'keep' | 'give';
  /** Tonight at the next stall. */
  wares: { t: Item; price: number; gone?: boolean }[]; again?: boolean; past?: Mix; pastWho?: Who;
  /** On the bridge: what has become of everybody, what he drank in front of the mother, and the bottle in his hand. */
  now?: Now; shown?: string[]; pick?: number;
  /** The day: something was tried on the road, and then everybody is tired. */
  tried?: boolean; tired?: boolean;
  /** Everything that has given points. */
  marks: string[];
  /** The guard: which questions, how many are answered, what he said last. */
  guard?: { ask: number[]; at: number; reply?: string; shut?: boolean }; disguise: number;
  /** Which part of the table he is looking at. */
  shelf?: number;
  stall: { day: number; who: number[]; done: ({ text: string; pay: number; how?: 'cured' | 'half' | 'wrong'; mix?: Mix } | null)[]; at?: number }; met: number[];
  /** Those who are still waiting for their bottle, the oldest first. */
  waits?: number[];
  /** He has drunk something on the bridge, and now he can do it. It is not done before he does it. */
  ready?: { text: string; how: 'lift' | 'cross'; now: Now };
  /** Where he wants to go in the morning. */
  plan?: Place;
}
export { key, type Carry };
/** One theft is enough for this many brews; of what nobody needs there is only one. */
const PIECES = 2, FULL = 6, TREATS = 3;
/** So many are written down, and so many of them come on one evening. */
const PAPER = 4, BACK = 2;
/** After so many failures in one place they lose their patience. */
const ENOUGH = 3;
/** She has carried these about with her since the town. */
const SACK: Item[] = ['spoon', 'turnip', 'button'];
/** In this order the books come in through the hole in the roof. */
export const SHELF: BookId[] = ['leonarda', 'reteto', 'anura', 'halvard', 'ottoline'];

/** Games from before go on where they were. */
type Old = Partial<Omit<Save, 'catch'>> & { cheese?: number; crossed?: boolean; catch?: unknown; food?: unknown; gate?: number };
const mend = (o: Old, fresh: Save): Save => {
  if (o.stones) return { ...fresh, ...o } as Save;
  // before there were stones: whoever was behind him then has given up his stone
  if (o.passed) { const { heard: _h, ...rest } = o as Old & { heard?: unknown }, gone = (o.passed as string[]), s = { ...fresh, ...rest, said: undefined, now: {}, here: undefined, guard: undefined, passed: o.passed.filter(g => g === 'troll' || g === 'mother') } as Save; s.stones = (['bridge', 'swamp', 'tower', 'fire'] as Place[]).filter(p => gone.includes({ bridge: 'mother', swamp: 'frog', tower: 'collector', fire: 'mountain' }[p as 'fire'])); s.walked = [...s.stones]; if (['road', 'over', 'catch'].includes(s.view)) s.view = 'hut'; for (const p of s.stones) s.marks.push('stone:' + p); return s; }
  const { cheese: _c, crossed, food: _f, catch: _k, gate: _g, ...rest } = o, gate = o.lands ? o.gate ?? 0 : crossed ? 2 : o.past ? 1 : 0, s = { ...fresh, ...rest, passed: ROAD.slice(0, Math.min(gate, 2)), walked: [], lands: o.lands ?? ['abbey', 'quarry', ...(crossed ? ['swamp'] : [])], said: undefined, view: 'hut', catch: { things: [] }, tasted: undefined } as Save;
  s.leaves = [...new Set<BookId>(['leonarda', ...s.leaves])]; if (!o.marks) s.marks = [...s.seen.map(t => 'thing:' + t), ...s.sure.map(t => 'word:' + t), ]; return s;
};

export class Game {
  s: Save;
  constructor(from?: Old, seed = (Math.random() * 2 ** 31) | 0) {
    const fresh: Save = { v: 1, seed, day: 1, view: 'title', flown: false, bag: Object.fromEntries(SACK.map(t => [t, 1])), seen: [...SACK], leaves: ['leonarda'], guess: {}, sure: [], wit: [], duds: [], treats: 0, goods: {}, soured: 0, catch: { things: [] }, pot: [], bottles: [], known: [], tries: 0, coins: 0, stones: [], work: idle(), clues: [], price: 10, name: Math.abs(seed) % NAMES.length, wares: [], lands: ['abbey', 'quarry'], passed: [], walked: [], marks: [], disguise: 0, stall: { day: 0, who: [], done: [] }, met: [] };
    this.s = from ? mend(from, fresh) : fresh;
  }
  private rnd() { let t = (this.s.seed = (this.s.seed + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), 1 | t); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }
  private mix<T>(a: T[]) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

  /* ---- points */
  /** Something was done for the first time. */
  mark(k: string) { const m = this.s.marks; if (worth(k) && !m.includes(k)) m.push(k); }
  get score() { return points(this.s.marks); }

  /* ---- feeding and flying */
  can(f: Food) { const s = this.s; return !s.flown && !s.tired && (f === 'crust' || s.treats > 0); }
  /**
   * Pica flies over all the country he knows, and brings what she likes: half of it from there, and half of it from a
   * wedding. Never the same things twice running. A better dinner makes a longer flight. She does not fly into clouds.
   */
  feed(f: Food) {
    if (!this.can(f)) return; const s = this.s, n = (f === 'crust' ? 4 : 6) + (s.stones.includes('mine') ? 1 : 0); if (f === 'sausage') s.treats--;
    const last = s.catch.things, not = (a: Item[]) => a.filter(t => !last.includes(t)), few = (a: Item[]) => this.mix(a).sort((x, y) => Math.min(2, s.bag[x] ?? 0) - Math.min(2, s.bag[y] ?? 0));
    const open = few(not(THING_IDS.filter(t => s.lands.includes(THINGS[t].region)))), junk = few(not(JUNK_IDS));
    const got: Item[] = open.slice(0, Math.ceil(n / 2)); got.push(...junk.slice(0, n - got.length));
    const leaf = s.day % 2 === 0 ? SHELF.find(b => !s.leaves.includes(b)) : undefined; if (leaf) s.leaves.push(leaf);
    for (const t of got) { s.bag[t] = Math.min(FULL, (s.bag[t] ?? 0) + (isJunk(t) ? 1 : PIECES)); if (!s.seen.includes(t)) s.seen.push(t); }
    this.giggle();
    // and now and then something that has nothing to do with anything, except money
    let good: GoodId | undefined; if (s.day === 1 || f === 'sausage' || this.rnd() < .65) { let r = this.rnd() * (s.day === 1 ? 12 : GOOD_IDS.reduce((a, g) => a + GOODS[g].often, 0)); good = GOOD_IDS.find(g => (r -= GOODS[g].often) < 0); if (good) s.goods[good] = (s.goods[good] ?? 0) + 1; }
    s.catch = { things: this.mix(got), leaf, good }; s.flown = true; s.view = 'catch';
    // the table lies open where the newest of it is
    s.open = [...got].sort((a, b) => s.seen.indexOf(b) - s.seen.indexOf(a))[0];
  }
  /** The sausage laughs at everything that has no word in it. */
  giggle() { const s = this.s; if (s.stones.includes('abbey')) for (const t of s.seen) if (isJunk(t) && !s.duds.includes(t)) { s.duds.push(t); delete s.guess[t]; } }
  /** Back in the hut, and nobody wants to do anything any more. */
  home() { const s = this.s; s.said = s.told = s.mode = s.here = s.ready = undefined; this.steady(); s.tired = true; s.view = 'hut'; }
  /** Nothing more is done today: it gets dark, and the stall is lit. */
  dusk() { this.home(); this.go('stall'); }
  /** The night passes, and Pica is hungry again. */
  sleep() { const s = this.s; if (!s.flown && !s.tired) return; s.day++; s.flown = s.tired = s.tried = false; s.here = undefined; s.soured = 0; s.deal = s.hurt = s.told = s.mode = s.guard = undefined; s.again = false; s.work = idle(); if (s.stones.includes('town')) s.treats = Math.min(TREATS, s.treats + 1); if (s.now) s.now = s.passed.includes('troll') && !s.passed.includes('mother') ? { troll: s.now.troll } : {}; s.view = 'hut'; }

  /* ---- the pencil and the pot */
  /** A word in pencil. The same word again rubs it out; a word can stand at one object only. */
  pencil(t: Item, w: Word) {
    const s = this.s; if (this.settled(t) || this.taken(w)) return;
    if (s.guess[t] === w) { delete s.guess[t]; return; }
    for (const o of ITEMS) if (s.guess[o] === w) delete s.guess[o];
    s.guess[t] = w;
  }
  sure(t: Item) { return !isJunk(t) && this.s.sure.includes(t); }
  /** Nothing more to find out about it: its word is known, or it is known to have none. */
  settled(t: Item) { return this.sure(t) || this.s.duds.includes(t); }
  /** Words that are settled belong to nobody else. */
  taken(w: Word) { return this.s.sure.some(t => THINGS[t].word === w); }
  word(t: Item): Word | undefined { return !isJunk(t) && this.sure(t) ? THINGS[t].word : this.s.guess[t]; }
  /** The words that can be hiding in things she has access to, without those that are settled. */
  get words(): Word[] { return THING_IDS.filter(t => (this.s.lands.includes(THINGS[t].region) || this.s.seen.includes(t)) && !this.s.sure.includes(t)).map(t => THINGS[t].word); }
  /** What there is on the table, and how many pieces of it. */
  get left(): Item[] { return this.s.seen.filter(t => (this.s.bag[t] ?? 0) > 0); }

  put(t: Item) {
    const s = this.s, i = s.pot.indexOf(t); if (i >= 0) { s.pot.splice(i, 1); return; }
    if ((s.bag[t] ?? 0) <= 0) return; if (s.pot.length > 3) s.pot.shift(); s.pot.push(t);
  }
  /** Boil two things and taste a drop, if there is one left to taste. The rest goes into a bottle. */
  brew() {
    const s = this.s, all = [...s.pot]; if (!all.length) return;
    // two is right. One is a bath, and three are a crowd
    if (all.length !== 2) { const fizz: Fizz = all.length === 1 ? 'lone' : 'many'; if (fizz === 'many') for (const t of all) s.bag[t]!--; s.pot = []; s.tries++; s.tasted = { pair: all, fizz, right: 0, pencilled: 0, news: [] }; s.view = 'drink'; return; }
    const [a, b] = s.pot as [Item, Item], two: Item[] = [a, b];
    if (!s.stones.includes('swamp') || s.tries % 2) for (const t of two) s.bag[t]!--; s.pot = []; s.tries++; const pencilled = two.filter(t => this.word(t)).length;
    if (isJunk(a) || isJunk(b)) {
      const fizz = goes(a, b); for (const t of two) if (isJunk(t) && !s.duds.includes(t)) { s.duds.push(t); delete s.guess[t]; }
      s.tasted = { pair: [a, b], fizz, right: 0, pencilled, news: [] }; s.view = 'drink'; return;
    }
    const wa = THINGS[a].word, wb = THINGS[b].word, open = ([a, b] as ThingId[]).filter(t => !s.sure.includes(t)), right = ([a, b] as ThingId[]).filter(t => this.word(t) === THINGS[t].word).length;
    if (isDo(wa) === isDo(wb)) { s.tasted = { pair: [a, b], soup: SOUP[isDo(wa) ? 'do' : 'how'], right, pencilled, news: [] }; s.view = 'drink'; return; }
    const p = isDo(wa) ? { does: wa, how: wb as How } : { does: wb as Do, how: wa as How };
    const news = right === 2 ? open : []; s.sure.push(...news); s.wit.push(...news.filter(() => !s.known.includes(key(p))));
    for (const t of news) { delete s.guess[t]; this.mark('word:' + t); }
    if (!s.known.includes(key(p))) s.known.push(key(p)); s.bottles.push(p); if (s.stones.includes('fire')) s.bottles.push(p);
    s.tasted = { pair: [a, b], potion: p, right, pencilled, news }; s.view = 'drink';
  }

  /* ---- the road */
  /** Everywhere he likes, in any order, as long as there is something to be found. */
  get ways(): Place[] { return PLACES.filter(p => !this.s.stones.includes(p)); }
  /** He has walked there, and where he walks, the clouds lift, and from now on Pica finds the way as well. */
  arrive(p: Place) {
    const s = this.s; if (!this.ways.includes(p) || s.tired) return; s.here = p; s.told = s.mode = s.said = s.ready = s.plan = undefined; s.work = idle(); if (!s.walked.includes(p)) s.walked.push(p);
    const r = p === 'swamp' || p === 'market' || p === 'tower' || p === 'fire' ? p : undefined; if (r && !s.lands.includes(r)) s.lands.push(r); this.go('road');
  }
  /** Who stands in the way there, and has to be dealt with first. */
  get gate(): Gate | undefined { const s = this.s; if (s.won) return; return s.here === 'bridge' ? (['troll', 'mother'] as Gate[]).find(g => !s.passed.includes(g)) : s.here === 'town' && !s.passed.includes('guard') ? 'guard' : undefined; }
  get done() { return this.s.stones.length === PLACES.length; }
  private pass(text: string) { const s = this.s, by = this.gate!; s.passed.push(by); s.said = { by, text, over: true }; }
  /** On the bridge one says who is to have the bottle. */
  hand(i: number, who: Who = 'them') {
    const s = this.s, gate = this.gate, p = s.bottles[i], before = s.now; if (!p || s.ready || (gate !== 'troll' && gate !== 'mother')) return; s.pick = undefined;
    const r = onTheBridge(gate, p, who, s.now, s.shown, s.past && { p: s.past, who: s.pastWho ?? 'them' }); s.now = r.now; if (!r.kept) { s.bottles.splice(i, 1); s.tried = true; const st = who === 'them' ? r.now[gate] : r.now[who]; if (st) this.mark(who + ':' + st); }
    if (who === 'me') (s.shown ??= []).push(p.does + ' ' + p.how); if (gate === 'troll' && r.over) { s.past = p; s.pastWho = who; }
    // what he has drunk himself he has to do himself
    if (r.over && who === 'me') { s.ready = { text: r.text, how: r.now.me === 'lifting' ? 'lift' : 'cross', now: r.now }; s.now = { ...before, bridge: undefined, me: r.now.me }; s.said = { by: gate, text: '', over: false }; }
    else if (r.over) this.pass(r.text); else s.said = { by: gate, text: r.text, over: false }; Object.assign(s.said!, { who, bottle: p, kept: r.kept });
  }
  /** Now he lifts her, or walks across. */
  act() { const s = this.s, r = s.ready, was = s.said; if (!r || !this.gate) return; s.now = r.now; s.ready = undefined; this.pass(r.text); Object.assign(s.said!, { who: 'me', bottle: was?.bottle }); }

  /* ---- the places */
  /** A book is taken from the shelf, and lies there with its cover up. */
  read(b: BookId) { const s = this.s; if (!s.leaves.includes(b)) return; this.go('books'); s.book = b; s.page = 0; s.reading = true; this.mark('book:' + b); }
  /** Something is held in the hand, and it lies on the table, or among the things to be sold. */
  has(t: Carry) { return (isGood(t) ? this.s.goods[t] : this.s.bag[t]) ?? 0; }
  private spend(t: Carry) { if (isGood(t)) this.s.goods[t]!--; else this.s.bag[t]!--; }
  /** He has it. */
  found(text: string) { const s = this.s, p = s.here!; s.won = p; s.mode = undefined; s.told = { text, kind: 'yes' }; this.mark('stone:' + p); }
  /** It is put where it belongs, and the day is over. */
  keep() { const s = this.s, p = s.won; if (!p) return; s.stones.push(p); s.won = undefined; this.home(); this.giggle(); s.view = 'stones'; }
  /** They throw him out, and he finds himself at home. */
  thrown(text?: string, pica?: string) { const s = this.s, p = s.here!; s.hurt = p; s.told = text ? { text, pica, kind: 'no' } : undefined; const told = s.told, again = s.stones.includes('bridge') && !s.again; this.home(); s.told = told; if (again) { s.tired = false; s.again = true; } s.view = 'hurt'; }
  /** It did not work. Three times are enough. */
  private failed(r: { text: string; pica?: string }) { const s = this.s, w = s.work; w.miss++; s.told = { ...r, kind: 'no' }; if (w.miss >= ENOUGH) this.thrown(r.text + ' And that was once too often.', r.pica); }
  barge() { this.thrown(); }
  clue(i: number) { const s = this.s, C = SPOTS[s.here!].clues[i]; if (!C) return; const k = s.here + ':' + i; if (!s.clues.includes(k)) s.clues.push(k); s.told = { text: C[2], pica: C[3], kind: 'clue' }; }
  open(m?: Mode) { const s = this.s; s.mode = m; s.slot = 0; if (m === 'scare') { s.work.scare = undefined; s.work.at = 0; const [good, bad] = [true, false].map(k => this.mix(SKY.map((_, i) => i).filter(i => SKY[i][1] === k))); s.work.sky = [bad[0], ...this.mix([good[0], good[1], bad[1], bad[2]])]; } if (m) s.told = undefined; }
  /** A thing is taken in the hand: put on, set out, held under a nose, or shown. */
  use(t: Carry) {
    const s = this.s, w = s.work, p = s.here; if (!p || !this.has(t)) return;
    if ((s.mode === 'dress' || s.mode === 'trap') && !isGood(t)) { const i = s.slot ?? 0, n = s.mode === 'dress' ? 3 : 2; if (w.slots[i] === t) { w.slots[i] = undefined; return; } for (let k = 0; k < n; k++) if (w.slots[k] === t) w.slots[k] = undefined; w.slots[i] = t; for (let k = 1; k < n; k++) if (!w.slots[(i + k) % n]) { s.slot = (i + k) % n; break; } return; }
    if (s.mode === 'nose') { const r = tickle(w, t); this.spend(t); if (r.over) return this.found(r.text); if (r.dull) return this.failed(r); s.told = { ...r, kind: 'clue' }; return; }
    if (s.mode === 'scare' && !isGood(t)) { w.scare = t; return; }
    if (s.mode === 'show' && p === 'town') { const r = show(t); this.spend(t); return r.over ? this.found(r.text) : this.thrown(r.text); }
    if (s.mode === 'show' && p === 'market') { const y = PEACE[t]; this.spend(t); if (y) return this.found(y + MADE_UP); this.failed({ text: notThat(t) }); }
  }
  knock() { const s = this.s; if (s.mode !== 'dress') return; const r = knock(s.work); if (r.over) this.found(r.text); else this.thrown(r.text, r.pica); }
  hide() { const s = this.s, w = s.work, [a, b] = w.slots; if (s.mode !== 'trap' || !a || !b) return; const r = snap(w); if (r.silly) { s.told = { text: r.text, pica: r.pica, kind: 'no' }; return; } this.spend(a); w.slots = []; s.slot = 0; if (r.over) this.found(r.text); else if (r.hurt) this.thrown(r.text, r.pica); else this.failed(r); }
  pass_on(k: number) {
    const s = this.s, w = s.work, E = ERRANDS[w.round], P = E?.pass[k]; if (s.mode !== 'words' || !P) return; const [d, text] = P.then(w.mood); w.mood += d; w.round++;
    if (w.round < ERRANDS.length) { s.told = { text, kind: d > 0 ? 'clue' : 'no' }; return; }
    if (w.mood >= 2) return this.found(text + MADE_UP); s.price = Math.min(20, s.price * 2); if (w.mood < 0) return this.thrown(text + ' Then they both look at me. It turns out that I was the trouble, all the time. They have half a broom each.', 'You should have let me talk. I would have insulted both of them equally.');
    s.mode = undefined; s.told = { text: text + ' They go on not talking to each other, but louder. The halves have become dearer as well.', kind: 'no' };
  }
  halves() { const s = this.s; if (s.here !== 'market' || s.coins < s.price) return; s.coins -= s.price; this.found(`I pay, half to the left and half to the right. They both count it. They both say that the other one got more. But I have two halves of a stone, and I hold them together, and they stay together. They are better at that than some people.`); }
  /** The Collector waits with the pen in his hand. */
  say(n: string) { const s = this.s; if (s.here !== 'tower') return; if (n === NAMES[s.name]) this.found(`“${n},” I say. The lid jumps off, and the stone jumps out, all the way from the top shelf into my arms. The Collector watches it. “Forty years,” he says, “and none of mine ever did that.” He writes it down, and gives me the label to remember it by.`); else this.thrown(`“${n},” I say. In the jar nothing moves. “No,” says the Collector sadly. “That was somebody else. Now it is my turn. And who are you?” I hear myself say it. Then he has shut the lid. On the way home nobody greeted me. My own door asked me whom it should announce.`, 'You there. You with the beak. Do I know you?'); }
  wait() { const w = this.s.work; if (w.at < w.sky.length - 1) { w.at++; return; } this.thrown('I waited for the right moment. I waited very well. Then there were no more moments. “Oh no,” said the mountain, and HUP, and I was over the bridge before I had heard it.', 'You should have said now. It was now. Then it was not.'); }
  now() { const s = this.s, w = s.work; if (!w.scare) return; const r = boo(w); if (r.over) { this.spend(w.scare); return this.found(r.text); } w.scare = undefined; w.miss++; this.failed(r); if (s.view === 'road') s.mode = undefined; }
  uncork(i: number) { const s = this.s, m = s.bottles[i], p = s.here; if (!m || !p || p === 'bridge') return; s.bottles.splice(i, 1); const r = uncork(p, m); if (r.over) this.found(r.text); else { this.failed(r); if (s.view === 'road') s.mode = undefined; } }
  /** Under the roof. She has it, and she knows that he knows. */
  nest(how: string) { const s = this.s; if (how === 'keep' || how === 'give') { if (how === 'give' && s.coins > 0) s.coins--; s.whole = how; s.told = undefined; s.view = 'over'; return; } s.told = how === 'take' ? { text: 'I reach for it. She does not move. She only looks at my finger, the way one looks at a menu.', pica: 'Go on.', kind: 'no' } : { text: 'I ask her nicely. I say please. I say it is the last one, and that I have looked for it for so long.', pica: 'No.', kind: 'no' }; }
  /** She does not drink from strange bottles, and she has seen what was done to her boy. */
  get wary() { const s = this.s, p = s.bottles[s.pick ?? -1]; return this.gate === 'mother' && !!p && !s.shown?.includes(p.does + ' ' + p.how); }
  /** The guard asks three of his questions, in a new order every time. */
  questions() { const s = this.s; if (this.gate !== 'guard') return; if (!s.guard || s.guard.shut) { const [first, ...rest] = QUESTIONS.map((_, i) => i); s.guard = { ask: [first, ...this.mix(rest).slice(0, 2)], at: 0 }; s.disguise = (s.disguise + 1) % DISGUISES; } }
  answer(k: number) {
    const g = this.s.guard; if (this.gate !== 'guard' || !g || g.shut || g.at >= g.ask.length) return; const a = QUESTIONS[g.ask[g.at]].answers[k]; if (!a) return;
    g.reply = a.reply; if (a.fool) { g.shut = true; return; } g.at++;
    if (g.at === g.ask.length) { this.pass(a.reply + ' “In order,” he says, and opens the gate. “If you see that doctor, tell him I was very thorough.”'); this.s.guard = undefined; }
  }

  /* ---- the stall */
  /** Three people a night, and only those whom the open country could help. */
  stall() {
    const s = this.s; if (s.stall.day === s.day) return; const have = new Set(THING_IDS.filter(t => s.lands.includes(THINGS[t].region)).map(t => THINGS[t].word as string));
    const all = BUYERS.map((_, i) => i).filter(i => BUYERS[i].does.some(w => have.has(w)) && BUYERS[i].how.some(w => have.has(w))); let left = all.filter(i => !s.met.includes(i));
    if (left.length < 3) { s.met = s.met.filter(i => !all.includes(i)); left = [...left, ...this.mix(all.filter(i => !left.includes(i)))]; } else left = this.mix(left);
    // whoever could not be helped comes again, until he is
    const again = (s.waits ?? []).filter(i => all.includes(i)).slice(0, BACK), who = [...again, ...left.filter(i => !again.includes(i))].slice(0, 3); s.met.push(...who.filter(i => !s.met.includes(i))); s.stall = { day: s.day, who, done: who.map(() => null) };
    // and three things lie on the next stall, from anywhere at all
    s.wares = this.mix(ITEMS.filter(t => !s.bag[t] || !isJunk(t))).sort((a, b) => (s.bag[a] ?? 0) - (s.bag[b] ?? 0)).slice(0, 9).filter((_, i) => i % 3 === 0).map(t => ({ t, price: isJunk(t) ? 1 : 2 }));
  }
  /** Somebody steps up to the counter. As long as he is not well, he stands on the paper. */
  meet(i: number) { const s = this.s, w = s.stall.who[i]; s.deal = undefined; if (w === undefined) { s.stall.at = undefined; return; } s.stall.at = i; const list = (s.waits ??= []); if (s.stall.done[i] || list.includes(w)) return; list.push(w); if (list.length > PAPER) list.shift(); }
  serve(b: number) {
    const s = this.s, i = s.stall.at, p = s.bottles[b]; if (i === undefined || !p || s.stall.done[i]) return; const c = BUYERS[s.stall.who[i]], d = c.does.includes(p.does), h = c.how.includes(p.how), best = d && h, some = d || h, pay = (best ? 4 : some ? 2 : 1) + (s.stones.includes('market') ? 1 : 0);
    const n = s.stall.who[i]; if (best) { this.mark('buyer:' + n); s.waits = (s.waits ?? []).filter(x => x !== n); }
    s.bottles.splice(b, 1); s.coins += pay; s.stall.done[i] = { pay, how: best ? 'cured' : some ? 'half' : 'wrong', mix: p, text: best ? c.glad : some ? 'It is nearly what was needed. Half of the trouble is gone. The other half has been told where I live.' : 'It is not what was needed. But something certainly happened, and people pay for that as well.' };
  }
  /** Somebody stops and looks at it. The oftener one has been refused, the less they offer: people talk. */
  haggle(good: GoodId) {
    const s = this.s; if (!s.tired || !s.goods[good]) return; const from = s.deal?.who, who = this.mix(HAGGLERS.map((_, i) => i).filter(i => i !== from))[0], [lo, hi] = HAGGLERS[who].patience, w = Math.max(1, GOODS[good].worth - s.soured) + (s.stones.includes('market') ? 1 : 0);
    s.stall.at = undefined; s.deal = { good, who, offer: Math.max(1, Math.round(w * (.4 + this.rnd() * .25))), top: Math.max(2, Math.round(w * (1 + this.rnd() * .5))), patience: lo + Math.floor(this.rnd() * (hi - lo + 1)), asked: 0 };
  }
  /** More! He adds something, or he has had enough of it and goes. */
  more() { const s = this.s, d = s.deal; if (!d || d.end) return; if (d.patience < 1) { d.end = 'off'; s.soured++; return; } d.patience--; d.asked++; d.offer = Math.max(d.offer + 1, Math.min(d.top, d.offer + HAGGLERS[d.who].step)); }
  take() { const s = this.s, d = s.deal; if (!d || d.end || !s.goods[d.good]) return; s.goods[d.good]!--; s.coins += d.offer; d.end = 'sold'; this.mark('good:' + d.good); }
  /** A thing from the next stall. */
  get(i: number) { const s = this.s, w = s.wares[i]; if (!w || w.gone || s.coins < w.price) return false; s.coins -= w.price; w.gone = true; s.bag[w.t] = Math.min(FULL, (s.bag[w.t] ?? 0) + (isJunk(w.t) ? 1 : PIECES)); if (!s.seen.includes(w.t)) s.seen.push(w.t); this.giggle(); return true; }
  buy(r: Region) { const s = this.s; if (s.lands.includes(r) || s.coins < LAND[r].price) return false; s.coins -= LAND[r].price; s.lands.push(r); return true; }
  /** A coin buys half a sausage, and half a sausage is a long flight. */
  dinner() { const s = this.s; if (s.coins < 1 || s.treats >= TREATS) return false; s.coins--; s.treats++; return true; }

  /** She has sung about everything that lies there. */
  get songs(): Item[] { return this.s.seen; }
  /** What he drank himself wears off when he walks on, and so does what he poured on the bridge. */
  steady() { const s = this.s; if (s.now) s.now = { troll: s.now.troll === 'carried' ? undefined : s.now.troll, mother: s.now.mother }; }
  go(v: View) { const s = this.s; if (s.won && !['road', 'title', 'how'].includes(v)) this.keep(); s.view = v; s.pick = undefined; s.deal = s.mode = undefined; if (v !== 'road') { s.said = s.told = undefined; this.steady(); } if (v === 'books') s.reading = false; if (v === 'road' && !s.tired) { this.questions(); if (s.here === 'bridge' && !this.gate && !s.won) this.found('Nobody is sitting there any more. There is only a warm place on the bridge, and in the middle of it lies a stone, blue, and humming.'); } if (v === 'stall' && s.tired) { this.stall(); s.stall.at = undefined; } }
}

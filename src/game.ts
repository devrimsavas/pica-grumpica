import { GOOD_IDS, GOODS, HAGGLERS, type GoodId } from './goods';
import { GATES, PLACES, type Place } from './roads';
import { isDo, SOUP, THING_IDS, THINGS, type BookId, type Do, type How, type Region, type ThingId, type Word } from './words';
import { goes, isJunk, ITEMS, JUNK_IDS, type Fizz, type Item } from './junk';
import { key, type Mix } from './potions';
import { onTheBridge, type Now, type Who } from './bridge';
import { points, worth } from './score';
import { attempt, BEHIND, BUYERS, DISGUISES, LAND, QUESTIONS, ROAD, type Gate } from './world';

export type View = 'title' | 'how' | 'letter' | 'map' | 'hut' | 'catch' | 'thing' | 'songs' | 'books' | 'pot' | 'drink' | 'stall' | 'road' | 'over';
export type Food = 'crust' | 'sausage';
/** What came out of the pot: a potion, soup, or something that is not there any more. `right`: how many of the pencilled words were. */
export interface Tasted { pair: Item[]; potion?: Mix; soup?: string; fizz?: Fizz; right: number; pencilled: number; news: ThingId[] }
/** What happened on the road just now. */
export interface Said { by: Gate; text: string; over: boolean; lifted?: Region; who?: Who; bottle?: Mix; kept?: boolean }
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
  open?: Item; book?: BookId; page?: number; tasted?: Tasted; tries: number;
  coins: number; lands: Region[];
  /** Whom he has got past, in his own order; where he has walked to today, and all the ways he has ever walked. */
  passed: Gate[]; here?: Place; walked: Place[]; said?: Said; past?: Mix; pastWho?: Who;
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
  stall: { day: number; who: number[]; done: ({ text: string; pay: number } | null)[]; at?: number }; met: number[];
}
export { key };
/** One theft is enough for this many brews; of what nobody needs there is only one. */
const PIECES = 2, FULL = 6, TREATS = 3;
/** She has carried these about with her since the town. */
const SACK: Item[] = ['spoon', 'turnip', 'button'];
/** In this order the books come in through the hole in the roof. */
const SHELF: BookId[] = ['leonarda', 'reteto', 'anura', 'halvard', 'ottoline'];

/** Games from before go on where they were. */
type Old = Partial<Omit<Save, 'catch'>> & { cheese?: number; crossed?: boolean; catch?: unknown; food?: unknown; gate?: number };
const mend = (o: Old, fresh: Save): Save => {
  if (o.passed) { const { heard: _h, ...rest } = o as Old & { heard?: unknown }; return { ...fresh, ...rest } as Save; }
  const { cheese: _c, crossed, food: _f, catch: _k, gate: _g, ...rest } = o, gate = o.lands ? o.gate ?? 0 : crossed ? 2 : o.past ? 1 : 0, s = { ...fresh, ...rest, passed: ROAD.slice(0, gate), walked: PLACES.filter(p => GATES[p].some(x => ROAD.slice(0, gate).includes(x))), lands: o.lands ?? ['abbey', 'quarry', ...(crossed ? ['swamp'] : [])], said: undefined, view: 'hut', catch: { things: [] }, tasted: undefined } as Save;
  s.leaves = [...new Set<BookId>(['leonarda', ...s.leaves])]; if (!o.marks) s.marks = [...s.seen.map(t => 'thing:' + t), ...s.sure.map(t => 'word:' + t), ...ROAD.slice(0, gate).map(g => 'gate:' + g)]; return s;
};

export class Game {
  s: Save;
  constructor(from?: Old, seed = (Math.random() * 2 ** 31) | 0) {
    const fresh: Save = { v: 1, seed, day: 1, view: 'title', flown: false, bag: Object.fromEntries(SACK.map(t => [t, 1])), seen: [...SACK], leaves: ['leonarda'], guess: {}, sure: [], wit: [], duds: [], treats: 0, goods: {}, soured: 0, catch: { things: [] }, pot: [], bottles: [], known: [], tries: 0, coins: 0, lands: ['abbey', 'quarry'], passed: [], walked: [], marks: [], disguise: 0, stall: { day: 0, who: [], done: [] }, met: [] };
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
   * Pica flies wherever she likes, and brings what she likes: some of it from the open country, some of it from much farther
   * away, and some of it from a wedding. Never the same things twice running. A better dinner makes a longer flight.
   */
  feed(f: Food) {
    if (!this.can(f)) return; const s = this.s, n = f === 'crust' ? 4 : 6; if (f === 'sausage') s.treats--;
    const last = s.catch.things, not = (a: Item[]) => a.filter(t => !last.includes(t)), few = (a: Item[]) => this.mix(a).sort((x, y) => Math.min(2, s.bag[x] ?? 0) - Math.min(2, s.bag[y] ?? 0));
    const open = few(not(THING_IDS.filter(t => s.lands.includes(THINGS[t].region)))), far = few(not(THING_IDS.filter(t => !s.lands.includes(THINGS[t].region)))), junk = few(not(JUNK_IDS));
    const got: Item[] = open.slice(0, n / 2); if (far.length && this.rnd() < .5) got.push(far[0]); got.push(...junk.slice(0, n - got.length));
    const leaf = s.day % 2 === 0 ? SHELF.find(b => !s.leaves.includes(b)) : undefined; if (leaf) s.leaves.push(leaf);
    for (const t of got) { s.bag[t] = Math.min(FULL, (s.bag[t] ?? 0) + (isJunk(t) ? 1 : PIECES)); if (!s.seen.includes(t)) s.seen.push(t); }
    // and now and then something that has nothing to do with anything, except money
    let good: GoodId | undefined; if (s.day === 1 || f === 'sausage' || this.rnd() < .65) { let r = this.rnd() * (s.day === 1 ? 12 : GOOD_IDS.reduce((a, g) => a + GOODS[g].often, 0)); good = GOOD_IDS.find(g => (r -= GOODS[g].often) < 0); if (good) s.goods[good] = (s.goods[good] ?? 0) + 1; }
    s.catch = { things: this.mix(got), leaf, good }; s.flown = true; s.view = 'catch';
  }
  /** Back in the hut, and nobody wants to do anything any more. */
  home() { const s = this.s; s.said = undefined; this.steady(); s.tired = true; s.view = 'hut'; }
  /** Nothing more is done today: it gets dark, and the stall is lit. */
  dusk() { this.home(); this.go('stall'); }
  /** The night passes, and Pica is hungry again. */
  sleep() { const s = this.s; if (!s.flown && !s.tired) return; s.day++; s.flown = s.tired = s.tried = false; s.here = undefined; s.soured = 0; s.deal = undefined; if (s.now) s.now = s.passed.includes('troll') && !s.passed.includes('mother') ? { troll: s.now.troll } : {}; s.view = 'hut'; }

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
    for (const t of two) s.bag[t]!--; s.pot = []; s.tries++; const pencilled = two.filter(t => this.word(t)).length;
    if (isJunk(a) || isJunk(b)) {
      const fizz = goes(a, b); for (const t of two) if (isJunk(t) && !s.duds.includes(t)) { s.duds.push(t); delete s.guess[t]; }
      s.tasted = { pair: [a, b], fizz, right: 0, pencilled, news: [] }; s.view = 'drink'; return;
    }
    const wa = THINGS[a].word, wb = THINGS[b].word, open = ([a, b] as ThingId[]).filter(t => !s.sure.includes(t)), right = ([a, b] as ThingId[]).filter(t => this.word(t) === THINGS[t].word).length;
    if (isDo(wa) === isDo(wb)) { s.tasted = { pair: [a, b], soup: SOUP[isDo(wa) ? 'do' : 'how'], right, pencilled, news: [] }; s.view = 'drink'; return; }
    const p = isDo(wa) ? { does: wa, how: wb as How } : { does: wb as Do, how: wa as How };
    const news = right === 2 ? open : []; s.sure.push(...news); s.wit.push(...news.filter(() => !s.known.includes(key(p))));
    for (const t of news) { delete s.guess[t]; this.mark('word:' + t); }
    if (!s.known.includes(key(p))) s.known.push(key(p)); s.bottles.push(p);
    s.tasted = { pair: [a, b], potion: p, right, pencilled, news }; s.view = 'drink';
  }

  /* ---- the road */
  /** Who waits at a place: the first there whom he has not got past. */
  waits(p: Place): Gate | undefined { return GATES[p].find(g => !this.s.passed.includes(g)); }
  /** First the bridge. After that he goes where he likes: to the King, or to the guard before the tower. The mountain lies behind either of them. */
  get ways(): Place[] { const has = (g: Gate) => this.s.passed.includes(g), over = has('mother'); return PLACES.filter(p => this.waits(p) && (p === 'bridge' ? true : p === 'fire' ? over && (has('frog') || has('collector')) : over)); }
  /** He has walked there, and where he walks, the clouds lift. */
  arrive(p: Place) { const s = this.s; if (!this.ways.includes(p) || s.tired) return; s.here = p; if (!s.walked.includes(p)) s.walked.push(p); if (p === 'fire' && !s.lands.includes('fire')) s.lands.push('fire'); this.go('road'); }
  get gate(): Gate | undefined { const s = this.s, p = s.here ?? (s.passed.includes('mother') ? undefined : 'bridge'); return p && this.waits(p); }
  get done() { return this.s.passed.includes('mountain'); }
  private pass(text: string) { const s = this.s, by = this.gate!, r = BEHIND[by]; s.passed.push(by); this.mark('gate:' + by); const lifted = r && !s.lands.includes(r) ? r : undefined; if (lifted) s.lands.push(lifted); s.said = { by, text, over: true, lifted }; }
  /** Hand a bottle to whoever is in the way. On the bridge one says who is to have it. */
  hand(i: number, who: Who = 'them') {
    const s = this.s, gate = this.gate, p = s.bottles[i]; if (!p || !gate || gate === 'guard') return; s.pick = undefined;
    if (gate === 'troll' || gate === 'mother') {
      const r = onTheBridge(gate, p, who, s.now, s.shown, s.past && { p: s.past, who: s.pastWho ?? 'them' }); s.now = r.now; if (!r.kept) { s.bottles.splice(i, 1); s.tried = true; const st = who === 'them' ? r.now[gate] : r.now[who]; if (st) this.mark(who + ':' + st); }
      if (who === 'me') (s.shown ??= []).push(p.does + ' ' + p.how); if (gate === 'troll' && r.over) { s.past = p; s.pastWho = who; }
      if (r.over) this.pass(r.text); else s.said = { by: gate, text: r.text, over: false }; Object.assign(s.said!, { who, bottle: p, kept: r.kept }); return;
    }
    s.bottles.splice(i, 1); s.tried = true; const r = attempt(gate, p);
    if (r.over) this.pass(r.text); else s.said = { by: gate, text: r.text, over: false };
  }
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
    const who = left.slice(0, 3); s.met.push(...who.filter(i => !s.met.includes(i))); s.stall = { day: s.day, who, done: who.map(() => null) };
  }
  serve(b: number) {
    const s = this.s, i = s.stall.at, p = s.bottles[b]; if (i === undefined || !p || s.stall.done[i]) return; const c = BUYERS[s.stall.who[i]], d = c.does.includes(p.does), h = c.how.includes(p.how), pay = d && h ? 4 : d || h ? 2 : 1;
    if (pay === 4) this.mark('buyer:' + s.stall.who[i]);
    s.bottles.splice(b, 1); s.coins += pay; s.stall.done[i] = { pay, text: pay === 4 ? c.glad : pay === 2 ? 'It is nearly what was needed. Half of the trouble is gone. The other half has been told where I live.' : 'It is not what was needed. But something certainly happened, and people pay for that as well.' }; s.stall.at = undefined;
  }
  /** Somebody stops and looks at it. The oftener one has been refused, the less they offer: people talk. */
  haggle(good: GoodId) {
    const s = this.s; if (!s.tired || !s.goods[good]) return; const from = s.deal?.who, who = this.mix(HAGGLERS.map((_, i) => i).filter(i => i !== from))[0], [lo, hi] = HAGGLERS[who].patience, w = Math.max(1, GOODS[good].worth - s.soured);
    s.stall.at = undefined; s.deal = { good, who, offer: Math.max(1, Math.round(w * (.4 + this.rnd() * .25))), top: Math.max(2, Math.round(w * (1 + this.rnd() * .5))), patience: lo + Math.floor(this.rnd() * (hi - lo + 1)), asked: 0 };
  }
  /** More! He adds something, or he has had enough of it and goes. */
  more() { const s = this.s, d = s.deal; if (!d || d.end) return; if (d.patience < 1) { d.end = 'off'; s.soured++; return; } d.patience--; d.asked++; d.offer = Math.max(d.offer + 1, Math.min(d.top, d.offer + HAGGLERS[d.who].step)); }
  take() { const s = this.s, d = s.deal; if (!d || d.end || !s.goods[d.good]) return; s.goods[d.good]!--; s.coins += d.offer; d.end = 'sold'; this.mark('good:' + d.good); }
  buy(r: Region) { const s = this.s; if (s.lands.includes(r) || s.coins < LAND[r].price) return false; s.coins -= LAND[r].price; s.lands.push(r); return true; }
  /** A coin buys half a sausage, and half a sausage is a long flight. */
  dinner() { const s = this.s; if (s.coins < 1 || s.treats >= TREATS) return false; s.coins--; s.treats++; return true; }

  /** She has sung about everything that lies there. */
  get songs(): Item[] { return this.s.seen; }
  /** What he drank himself wears off when he walks on, and so does what he poured on the bridge. */
  steady() { const s = this.s; if (s.now) s.now = { troll: s.now.troll === 'carried' ? undefined : s.now.troll, mother: s.now.mother }; }
  go(v: View) { const s = this.s; s.view = v; s.pick = undefined; s.deal = undefined; if (v !== 'road') { s.said = undefined; this.steady(); } if (v === 'books') this.mark('book:' + (s.book ?? s.leaves[0])); if (v === 'road' && !s.tired) this.questions(); if (v === 'stall' && s.tired) { this.stall(); s.stall.at = undefined; } }
}

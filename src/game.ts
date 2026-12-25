import { HOWS, isDo, LEAVES, mother, POTIONS, SONGS, SOUP, THING_IDS, THINGS, thingsOf, type BookId, type Do, type How, type Potion, type Region, type ThingId, type Word } from './words';

export type View = 'title' | 'how' | 'letter' | 'map' | 'hut' | 'catch' | 'thing' | 'songs' | 'books' | 'pot' | 'drink' | 'bridge' | 'over';
export type Food = 'crust' | 'cheese';
export const FLIES_TO: Record<Food, Region> = { crust: 'abbey', cheese: 'quarry' };
/** What a tasted potion told: how many of the two pencilled words were right. */
export interface Tasted { pair: [ThingId, ThingId]; potion?: { does: Do; how: How }; soup?: string; right: number; pencilled: number; news: ThingId[] }
export interface Save {
  v: 1; seed: number; day: number; view: View; flown: boolean;
  bag: Partial<Record<ThingId, number>>; seen: ThingId[]; heard: ThingId[]; leaves: BookId[]; cheese: number;
  guess: Partial<Record<ThingId, Word>>; sure: ThingId[]; wit: ThingId[];
  catch: { region: Region; things: ThingId[]; leaf?: BookId; cheese: number }; pot: ThingId[]; bottles: { does: Do; how: How }[]; known: string[];
  open?: ThingId; book?: BookId; page: number; tasted?: Tasted; troll?: { text: string; over: boolean }; tries: number;
  /** The bottle that got him past the troll. His mother is still ahead. */
  past?: { does: Do; how: How };
  /** Once he has been over the bridge, the first cloud is gone from the map for good. */
  crossed?: boolean;
}
export const key = (p: { does: Do; how: How }) => p.does + '+' + p.how;
export const potion = (p: { does: Do; how: How }): Potion => POTIONS[p.does][p.how];
/** One theft is enough for this many brews. */
const PIECES = 2, FULL = 6;

export class Game {
  s: Save;
  constructor(from?: Save, seed = (Math.random() * 2 ** 31) | 0) {
    this.s = from ?? { v: 1, seed, day: 1, view: 'title', flown: false, bag: {}, seen: [], heard: [], leaves: [], cheese: 0, guess: {}, sure: [], wit: [], catch: { region: 'abbey', things: [], cheese: 0 }, pot: [], bottles: [], known: [], page: 0, tries: 0 };
  }
  private rnd() { let t = (this.s.seed = (this.s.seed + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), 1 | t); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }

  can(f: Food) { return !this.s.flown && (f === 'crust' || this.s.cheese > 0); }

  /** Pica flies: two things of that region, and never an old one while there is a new one left. */
  feed(f: Food) {
    if (!this.can(f)) return; const s = this.s, region = FLIES_TO[f]; if (f === 'cheese') s.cheese--;
    const all = thingsOf(region), fresh = this.mix(all.filter(t => !s.seen.includes(t))), old = this.mix(all.filter(t => s.seen.includes(t))).sort((a, b) => (s.bag[a] ?? 0) - (s.bag[b] ?? 0));
    const things = [...fresh, ...old].slice(0, 2), leaf = (['reteto', 'leonarda'] as BookId[])[s.day - 2];
    const cheese = f === 'crust' ? 1 : 0;
    for (const t of things) { s.bag[t] = Math.min(FULL, (s.bag[t] ?? 0) + PIECES); if (!s.seen.includes(t)) s.seen.push(t); if (SONGS[t] && !s.heard.includes(t)) s.heard.push(t); }
    s.cheese += cheese; if (leaf && !s.leaves.includes(leaf)) s.leaves.push(leaf);
    s.catch = { region, things, leaf: leaf && LEAVES[leaf] ? leaf : undefined, cheese }; s.flown = true; s.view = 'catch';
  }
  private mix<T>(a: T[]) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

  /** The night passes, and Pica is hungry again. */
  sleep() { const s = this.s; if (!s.flown) return; s.day++; s.flown = false; s.view = 'hut'; }

  /** A word in pencil. The same word again rubs it out; a word can stand at one object only. */
  pencil(t: ThingId, w: Word) {
    const s = this.s; if (s.sure.includes(t) || this.taken(w)) return;
    if (s.guess[t] === w) { delete s.guess[t]; return; }
    for (const o of THING_IDS) if (s.guess[o] === w) delete s.guess[o];
    s.guess[t] = w;
  }
  /** Words that are settled belong to nobody else. */
  taken(w: Word) { return this.s.sure.some(t => THINGS[t].word === w); }
  word(t: ThingId): Word | undefined { return this.s.sure.includes(t) ? THINGS[t].word : this.s.guess[t]; }

  put(t: ThingId) {
    const s = this.s, i = s.pot.indexOf(t); if (i >= 0) { s.pot.splice(i, 1); return; }
    if (s.pot.length < 2 && (s.bag[t] ?? 0) > 0) s.pot.push(t);
  }
  /** Boil two things and taste a drop. The rest goes into a bottle. */
  brew() {
    const s = this.s; if (s.pot.length < 2) return; const [a, b] = s.pot as [ThingId, ThingId], wa = THINGS[a].word, wb = THINGS[b].word;
    for (const t of [a, b]) s.bag[t]!--; s.pot = []; s.tries++;
    const two: ThingId[] = [a, b], open = two.filter(t => !s.sure.includes(t)), pencilled = two.filter(t => this.word(t)).length, right = two.filter(t => this.word(t) === THINGS[t].word).length;
    if (isDo(wa) === isDo(wb)) { s.tasted = { pair: [a, b], soup: SOUP[isDo(wa) ? 'do' : 'how'], right, pencilled, news: [] }; s.view = 'drink'; return; }
    const p = isDo(wa) ? { does: wa, how: wb as How } : { does: wb as Do, how: wa as How };
    const news = right === 2 ? open : []; s.sure.push(...news); s.wit.push(...news.filter(() => !s.known.includes(key(p))));
    for (const t of news) delete s.guess[t];
    if (!s.known.includes(key(p))) s.known.push(key(p)); s.bottles.push(p);
    s.tasted = { pair: [a, b], potion: p, right, pencilled, news }; s.view = 'drink';
  }
  /** Hand a bottle to the evening on the bridge. */
  cross(i: number) {
    const s = this.s, p = s.bottles[i]; if (!p) return; s.bottles.splice(i, 1);
    if (s.past) { s.troll = mother(p, s.past); if (s.troll.over) s.crossed = true; return; }
    const q = potion(p); s.troll = { text: q.troll, over: false }; if (q.over) s.past = p;
  }
  get done() { return !!this.s.troll?.over; }
  get songs() { return THING_IDS.filter(t => this.s.heard.includes(t)); }
  go(v: View) { this.s.view = v; if (v !== 'bridge') this.s.troll = this.done ? this.s.troll : undefined; }
}
export { HOWS };

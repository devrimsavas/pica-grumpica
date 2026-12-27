import { isDo, SONGS, SOUP, THING_IDS, THINGS, thingsOf, type BookId, type Do, type How, type Region, type ThingId, type Word } from './words';
import { key, type Mix } from './potions';
import { onTheBridge, type Now, type Who } from './bridge';
import { attempt, BEHIND, BUYERS, DISGUISES, FOODS, LAND, QUESTIONS, ROAD, type Food, type Gate } from './world';

export type View = 'title' | 'how' | 'letter' | 'map' | 'hut' | 'catch' | 'thing' | 'songs' | 'books' | 'pot' | 'drink' | 'stall' | 'road' | 'over';
/** What a tasted potion told: how many of the two pencilled words were right. */
export interface Tasted { pair: [ThingId, ThingId]; potion?: Mix; soup?: string; right: number; pencilled: number; news: ThingId[] }
/** What happened on the road just now. */
export interface Said { by: Gate; text: string; over: boolean; lifted?: Region; who?: Who; bottle?: Mix; kept?: boolean }
export interface Save {
  v: 1; seed: number; day: number; view: View; flown: boolean;
  bag: Partial<Record<ThingId, number>>; seen: ThingId[]; heard: ThingId[]; leaves: BookId[]; food: Partial<Record<Food, number>>;
  guess: Partial<Record<ThingId, Word>>; sure: ThingId[]; wit: ThingId[];
  catch: { region: Region; things: ThingId[]; leaf?: BookId; more: Food[] }; pot: ThingId[]; bottles: Mix[]; known: string[];
  open?: ThingId; book?: BookId; tasted?: Tasted; tries: number;
  coins: number; lands: Region[]; gate: number; said?: Said; past?: Mix; pastWho?: Who;
  /** On the bridge: what has become of everybody, what he drank in front of the mother, and the bottle in his hand. */
  now?: Now; shown?: string[]; pick?: number;
  /** The guard: which questions, how many are answered, what he said last. */
  guard?: { ask: number[]; at: number; reply?: string; shut?: boolean }; disguise: number;
  /** Which of the three shelves he is looking at. */
  shelf?: number;
  stall: { day: number; who: number[]; done: ({ text: string; pay: number } | null)[]; at?: number }; met: number[];
}
export { key };
/** One theft is enough for this many brews. */
const PIECES = 2, FULL = 6, LARDER = 6;

/** Games from before the road was built go on where they were. */
type Old = Partial<Save> & { cheese?: number; crossed?: boolean; past?: Mix };
const mend = (o: Old, fresh: Save): Save => {
  if (o.lands) return { ...fresh, ...o } as Save;
  const s = { ...fresh, ...o, food: { cheese: o.cheese ?? 0 }, gate: o.crossed ? 2 : o.past ? 1 : 0, lands: ['abbey', 'quarry', ...(o.crossed ? ['swamp'] : [])], said: undefined, view: 'hut', catch: { region: 'abbey', things: [], more: [] } } as Save;
  return s;
};

export class Game {
  s: Save;
  constructor(from?: Old, seed = (Math.random() * 2 ** 31) | 0) {
    const fresh: Save = { v: 1, seed, day: 1, view: 'title', flown: false, bag: {}, seen: [], heard: [], leaves: [], food: {}, guess: {}, sure: [], wit: [], catch: { region: 'abbey', things: [], more: [] }, pot: [], bottles: [], known: [], tries: 0, coins: 0, lands: ['abbey', 'quarry'], gate: 0, disguise: 0, stall: { day: 0, who: [], done: [] }, met: [] };
    this.s = from ? mend(from, fresh) : fresh;
  }
  private rnd() { let t = (this.s.seed = (this.s.seed + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), 1 | t); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }
  private mix<T>(a: T[]) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

  /* ---- feeding and flying */
  region(f: Food) { return (Object.keys(LAND) as Region[]).find(r => LAND[r].food === f)!; }
  /** There is always another crust; everything else comes back with her from the abbey. */
  can(f: Food) { return !this.s.flown && this.s.lands.includes(this.region(f)) && (f === 'crust' || (this.s.food[f] ?? 0) > 0); }
  private larder() { const s = this.s, more = FOODS.filter(f => f !== 'crust' && s.lands.includes(this.region(f)) && (s.food[f] ?? 0) < LARDER); for (const f of more) s.food[f] = (s.food[f] ?? 0) + 1; return more; }
  /** Pica flies: two things of that region, and never an old one while there is a new one left. */
  feed(f: Food) {
    if (!this.can(f)) return; const s = this.s, region = this.region(f); if (f !== 'crust') s.food[f]!--;
    const all = thingsOf(region), fresh = this.mix(all.filter(t => !s.seen.includes(t))), old = this.mix(all.filter(t => s.seen.includes(t))).sort((a, b) => (s.bag[a] ?? 0) - (s.bag[b] ?? 0));
    const things = [...fresh, ...old].slice(0, 2), first: Partial<Record<Region, BookId>> = { swamp: 'anura', market: 'halvard', fire: 'ottoline' };
    const leaf = [first[region], s.day > 1 ? 'reteto' as const : undefined, s.day > 2 ? 'leonarda' as const : undefined].find(b => b && !s.leaves.includes(b));
    for (const t of things) { s.bag[t] = Math.min(FULL, (s.bag[t] ?? 0) + PIECES); if (!s.seen.includes(t)) s.seen.push(t); if (SONGS[t] && !s.heard.includes(t)) s.heard.push(t); }
    if (leaf) s.leaves.push(leaf);
    s.catch = { region, things, leaf, more: f === 'crust' ? this.larder() : [] }; s.flown = true; s.view = 'catch';
  }
  /** The night passes, and Pica is hungry again. */
  sleep() { const s = this.s; if (!s.flown) return; s.day++; s.flown = false; if (s.now) s.now = this.gate === 'mother' ? { troll: s.now.troll } : {}; s.view = 'hut'; }

  /* ---- the pencil and the pot */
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
  /** The words that can be hiding in things she has access to, without those that are settled. */
  get words(): Word[] { return THING_IDS.filter(t => this.s.lands.includes(THINGS[t].region) && !this.s.sure.includes(t)).map(t => THINGS[t].word); }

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

  /* ---- the road */
  get gate(): Gate | undefined { return ROAD[this.s.gate]; }
  get done() { return this.s.gate >= ROAD.length; }
  private pass(text: string) { const s = this.s, by = this.gate!, r = BEHIND[by]; s.gate++; const lifted = r && !s.lands.includes(r) ? r : undefined; if (lifted) this.lift(lifted); s.said = { by, text, over: true, lifted }; }
  private lift(r: Region) { const s = this.s, f = LAND[r].food; s.lands.push(r); s.food[f] = Math.max(1, s.food[f] ?? 0); }
  /** Hand a bottle to whoever is in the way. */
  hand(i: number, who: Who = 'them') {
    const s = this.s, gate = this.gate, p = s.bottles[i]; if (!p || !gate || gate === 'guard') return; s.pick = undefined;
    if (gate === 'troll' || gate === 'mother') {
      const r = onTheBridge(gate, p, who, s.now, s.shown, s.past && { p: s.past, who: s.pastWho ?? 'them' }); s.now = r.now; if (!r.kept) s.bottles.splice(i, 1);
      if (who === 'me') (s.shown ??= []).push(p.does + ' ' + p.how); if (gate === 'troll' && r.over) { s.past = p; s.pastWho = who; }
      if (r.over) this.pass(r.text); else s.said = { by: gate, text: r.text, over: false }; Object.assign(s.said!, { who, bottle: p, kept: r.kept }); return;
    }
    s.bottles.splice(i, 1); const r = attempt(gate, p);
    if (r.over) this.pass(r.text); else s.said = { by: gate, text: r.text, over: false };
  }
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
    s.bottles.splice(b, 1); s.coins += pay; s.stall.done[i] = { pay, text: pay === 4 ? c.glad : pay === 2 ? 'It is nearly what was needed. Half of the trouble is gone. The other half has been told where I live.' : 'It is not what was needed. But something certainly happened, and people pay for that as well.' }; s.stall.at = undefined;
  }
  buy(r: Region) { const s = this.s; if (s.lands.includes(r) || s.coins < LAND[r].price) return false; s.coins -= LAND[r].price; this.lift(r); return true; }
  /** A coin buys a little of everything she eats. */
  dinner() { const s = this.s; if (s.coins < 1 || !FOODS.some(f => f !== 'crust' && s.lands.includes(this.region(f)) && (s.food[f] ?? 0) < LARDER)) return false; s.coins--; this.larder(); return true; }

  /** What he drank himself wears off when he walks on, and so does what he poured on the bridge. */
  steady() { const s = this.s; if (s.now) s.now = { troll: s.now.troll === 'carried' ? undefined : s.now.troll, mother: s.now.mother }; }

  get songs() { return THING_IDS.filter(t => this.s.heard.includes(t)); }
  go(v: View) { const s = this.s; s.view = v; s.pick = undefined; if (v !== 'road') { s.said = undefined; this.steady(); } if (v === 'road') this.questions(); if (v === 'stall') { this.stall(); s.stall.at = undefined; } }
}

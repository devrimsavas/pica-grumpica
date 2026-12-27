import './style.css';
import type { State, Who } from './bridge';
import { Game, type Save, type View } from './game';
import { awake, fidget, trick } from './alive';
import { afterwards, atTheStall, LINES, onTheRoad } from './cast';
import { epigraph, firstTime } from './epigraph';
import { chapter, NAV, num, ribbon, spread } from './pages';
import { Sound, type Tune } from './sound';
import { LEAF, stopTurn, turnLeaf } from './turn';
import type { Food } from './world';
import { THINGS, type BookId, type Region, type ThingId, type Word } from './words';

/** Pages that do not belong to a game in progress. */
const OUTSIDE: View[] = ['title', 'how', 'letter'];
/** Pages to read and think on have the slow tune, all the others the dance. */
const CALM: View[] = ['letter', 'hut', 'catch', 'thing', 'songs', 'books'];
const KEY = 'pica-grumpica-1', stage = document.getElementById('stage')!, sound = new Sound();
const load = (): Save | undefined => { try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return s?.v === 1 ? s : undefined; } catch { return undefined; } };
const save = () => { if (!OUTSIDE.includes(game.s.view)) try { localStorage.setItem(KEY, JSON.stringify(game.s)); } catch { /* private window */ } };
let game = new Game(), stored = load();
/** An upright phone shows one page of the two. */
let leaf: 0 | 1 = 0;
/** The place on the big map that was touched last. */
let say = '';
/** What lies behind the book. */
const THEMES = ['mountains', 'leather', 'stars'] as const; type Theme = typeof THEMES[number];
let theme: Theme = 'mountains'; try { theme = THEMES.find(t => t === localStorage.getItem('pica-theme')) ?? theme; } catch { /* private window */ }
document.body.dataset.theme = theme;
/** A round button with its picture: something switched off is crossed out. */
const ICON = { again: '<path d="M50 20A22 22 0 1 0 54 36M52 6V21H37"/>', book: '<path d="M8 12Q20 6 32 14Q44 6 56 12V50Q44 44 32 52Q20 44 8 50ZM32 14V52"/>', music: '<path d="M22 48V14L50 8V42"/><ellipse cx="15" cy="48" rx="8" ry="6" fill="currentColor"/><ellipse cx="43" cy="42" rx="8" ry="6" fill="currentColor"/>', effects: '<path d="M32 8C18 8 18 24 16 34L9 44H55L48 34C46 24 46 8 32 8ZM26 50Q32 58 38 50"/>', mountains: '<path d="M4 50L22 20L32 36L42 14L60 50Z"/>', leather: '<path d="M32 6L56 32L32 58L8 32ZM32 20L43 32L32 44L21 32Z"/>', stars: '<path d="M32 5L39 25H59L43 37L49 57L32 45L15 57L21 37L5 25H25Z"/>' };
const tool = (act: string, icon: keyof typeof ICON, name: string, on?: boolean) => `<button data-act="${act}" title="${name}${on === undefined ? '' : on ? ': on' : ': off'}" aria-label="${name}" ${on === undefined ? '' : `aria-pressed="${on}"`} class="${on === false ? 'mute' : ''}"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICON[icon]}${on === false ? '<path d="M6 58L58 6" stroke="#1d120a" stroke-width="13"/><path d="M6 58L58 6" stroke="#ffc81f" stroke-width="6"/>' : ''}</svg><span>${name}</span></button>`;
const one = () => innerWidth < innerHeight;
const still = matchMedia('(prefers-reduced-motion: reduce)');

function fit() {
  const o = one(), w = o ? 750 : 1500, h = o ? 1200 : 1070, k = Math.min(innerWidth / w, innerHeight / h);
  document.body.classList.toggle('one', o);
  stage.style.cssText = `width:${w}px;height:${h}px;transform:translate(${(innerWidth - w * k) / 2}px,${(innerHeight - h * k) / 2}px) scale(${k})`;
}

/** What waits on the other page, for phones. */
const NEXT: Partial<Record<View, string>> = { how: 'read on', letter: 'read on', map: 'under the clouds', hut: 'feed the magpie', catch: 'on the table', songs: 'what is she singing?', pot: 'put things in', drink: 'what I learned', road: 'what would help?', stall: 'who is there?' };
const ORDER: View[] = ['title', 'how', 'letter', 'map', 'hut', 'catch', 'thing', 'songs', 'books', 'pot', 'drink', 'stall', 'road', 'over'];
function draw(turn: 0 | 1 | -1 = 0) {
  const old = stage.querySelector<HTMLElement>(':scope > .book'); stopTurn();
  // what moves for ever goes on where it was, however often the page is drawn
  document.documentElement.style.setProperty('--t', (performance.now() / -1000).toFixed(2) + 's');
  const p = spread(game, !!stored, say), v = game.s.view;
  document.body.classList.toggle('second', leaf === 1); document.body.classList.toggle('cover', v === 'title');
  const nav = p.nav ? `<nav>${NAV.map(([to, name, on]) => `<button data-act="go:${to}" class="${on.includes(v) ? 'on' : ''}" ${on.includes(v) ? 'aria-current="page"' : ''}>${name}</button>`).join('')}</nav>` : '';
  stage.innerHTML = `<div class="book v-${v} ${p.gold ? 'golden' : ''}" data-view="${v}">${p.wide ?? `<section class="page l ${leaf ? 'off' : ''}">${p.left}</section><section class="page r ${leaf ? '' : 'off'}">${p.right}</section>`}</div>
    <button class="flip" data-act="flip" ${p.wide ? 'hidden' : ''}>${leaf ? '◂ back a page' : (p.gold && v === 'road' ? 'and then?' : NEXT[v] ?? 'turn the page') + ' ▸'}</button>${nav}
    <div class="snd">${v === 'title' ? '' : tool('go:title', 'book', 'cover')}${OUTSIDE.includes(v) ? '' : tool('restart', 'again', 'begin again')}${tool('theme', theme, theme)}${tool('music', 'music', 'music', sound.music)}${tool('effects', 'effects', 'sounds', sound.effects)}</div>`;
  const next = stage.querySelector<HTMLElement>('.book')!;
  if (turn && old && !still.matches) {
    // another chapter: the leaf falls on its seal first, and the page opens over that
    const changed = old.dataset.view !== v; let to = next;
    const sign = chapter(game);
    if (changed && sign) {
      to = document.createElement('div'); to.className = 'book seal'; to.setAttribute('aria-hidden', 'true');
      const face = `<img src="./art/seal-${sign.pic}.webp" alt=""><b>${sign.name}</b>`; to.innerHTML = one() ? `<section class="page r">${face}</section>` : `<section class="page l"></section><section class="page r">${face}</section>`;
      stage.append(to); setTimeout(() => to.classList.add('opens'), LEAF + 60); setTimeout(() => to.remove(), LEAF + 700);
    }
    stage.append(old); turnLeaf(stage, old, to, turn, one()); old.remove();
  }
  const by = game.s.said?.by ?? game.gate, tune: Tune = CALM.includes(v) ? 'pica-theme' : v === 'map' ? 'pica-road' : v === 'stall' ? 'pica-fair' : v === 'pot' || v === 'drink' ? 'pica-pot' : v === 'over' ? 'pica-feast' : v !== 'road' ? 'pica-dance'
    : by === 'troll' || by === 'mother' ? 'pica-troll' : by === 'frog' ? 'pica-king' : by === 'mountain' ? (game.s.said?.over ? 'pica-lullaby' : 'pica-mountain') : by ? 'pica-tower' : 'pica-feast';
  sound.scene(tune, v === 'pot' ? 'fire' : v === 'map' ? 'sea' : v === 'stall' ? 'fair' : v === 'road' && by === 'frog' ? 'marsh' : '');
}

/** What she says aloud, when it is written on the page. */
const ALOUD: [string, string][] = [['“I am hungry', 'hungry'], ['“Do not thank me', 'thank'], ['“Not today', 'meeting'], ['“I could have told you', 'told'], ['“I bring you wonders', 'soup'], ['“You hum when', 'hum'], ['“One cloud less', 'cloud']];
/** Every song sings itself once, and after that only when somebody asks. */
const sung = new Set<string>();
const sing = (t: string, wait = .1) => { sung.add(t); document.body.classList.add('singing'); void sound.speak('song-' + t, wait, () => document.body.classList.remove('singing')); };
function aloud() {
  if (!sound.effects) return; const seen = (e: Element) => (e as HTMLElement).offsetParent !== null, t = [...stage.querySelectorAll<HTMLElement>(':scope > .book .sing')].filter(seen)[0]?.dataset.act?.slice(5);
  if (t) { if (!sung.has(t)) sing(t, 1.1); return; }
  const text = [...stage.querySelectorAll(':scope > .book:not(.seal) :is(.pica p, .remark span)')].filter(seen).map(e => e.textContent!), line = ALOUD.find(([s]) => text.some(x => x.startsWith(s))); if (line) void sound.speak(line[1], .9);
}

/** Somebody on the road or at the stall opens his mouth. */
let hush = 0;
function tell(id: string | undefined, wait: number) {
  clearTimeout(hush); if (!id) return; sound.shut(); const pic = [...stage.querySelectorAll<HTMLElement>(':scope > .book:not(.seal) .live')].pop(), text = LINES[id];
  if (pic && text) { const p = document.createElement('p'); p.className = 'says'; p.textContent = text; p.style.animationDelay = wait + 's'; pic.querySelector('.says')?.remove(); pic.append(p); }
  const end = () => { pic?.classList.remove('talks'); pic?.querySelector('.says')?.remove(); };
  if (!sound.effects) { if (text) hush = window.setTimeout(end, wait * 1000 + 1500 + text.length * 55); return; }
  void sound.speak(id, wait, end); hush = window.setTimeout(() => pic?.querySelector('.says') && pic.classList.add('talks'), wait * 1000);
}

/** On the bridge: first one sees who drinks, then what comes of it, and only then it is told. */
const NOISE: Partial<Record<State, string>> = { asleep: 'thing/nightcap', snoring: 'thing/nightcap', away: 'thing/feather', up: 'thing/feather', backwards: 'thing/feather', gone: 'thing/feather', lifting: 'thing/tooth', carried: 'thing/tooth', sunk: 'plop', stuck: 'thing/boot', weak: 'thing/boot', staring: 'thing/glasses', unseen: 'thing/candle' };
function perform(before: string, who: Who, wait: number) {
  const pic = stage.querySelector<HTMLElement>(':scope > .book:not(.seal) .crossing'); if (!pic) return; const after = document.createElement('div'); after.innerHTML = pic.innerHTML; pic.innerHTML = before;
  const s = game.s, by = s.said!.by, w = who === 'me' ? 'doctor' : who === 'bridge' ? 'deck' : by, sip = document.createElement('img'); sip.src = './art/bottle.webp'; sip.alt = ''; sip.className = 'sip to-' + (who === 'them' ? 'them' : who); document.body.classList.add('acting');
  setTimeout(() => { pic.append(sip); sound.play('plop', .8, .75); }, wait);
  setTimeout(() => {
    sip.remove();
    for (const e of after.querySelectorAll<HTMLElement>('[data-w]')) {
      const old = pic.querySelector<HTMLElement>(`[data-w="${e.dataset.w}"]`); if (!old) continue; old.className = e.className; if (e.dataset.w === 'deck') continue;
      old.querySelector<HTMLImageElement>('.him')!.src = e.querySelector<HTMLImageElement>('.him')!.src; old.querySelector('.more')!.innerHTML = e.querySelector('.more')!.innerHTML;
    }
    if (!after.querySelector('.bit')) for (const b of pic.querySelectorAll('.bit')) b.remove();
    const st = w === 'deck' ? s.now?.bridge : w === 'doctor' ? s.now?.me : s.now?.[by as 'troll']; if (st) sound.play(NOISE[st] ?? 'ring', .8);
  }, wait + 1500);
  setTimeout(() => { document.body.classList.remove('acting'); if (s.said?.over) sound.play('cured', .6); if (s.view === 'road' && s.said) tell(onTheRoad(game), .3); }, wait + 2900);
}

/** Nothing is thrown away without asking first. */
function ask(yes: () => void) {
  const s = stored && OUTSIDE.includes(game.s.view) ? stored : game.s, d = document.createElement('div'), ink = s.sure.length, back = document.activeElement as HTMLElement | null; d.className = 'ask'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-labelledby', 'ask');
  d.innerHTML = `<div><h1 id="ask">Begin again?</h1><p>This game will be lost: day ${num(s.day)}, ${num(s.seen.length)} stolen ${s.seen.length === 1 ? 'thing' : 'things'}, ${num(ink)} ${ink === 1 ? 'word' : 'words'} in ink.</p><div class="pica"><img src="./art/pica.webp" alt=""><p>“Go on, then. I shall just forget your name again.”</p></div><div class="two">${ribbon('No, stay here', 'no', 'blue')}${ribbon('Yes, begin again', 'yes')}</div></div>`;
  const shut = () => { d.remove(); removeEventListener('keydown', key, true); for (const e of [...stage.children] as HTMLElement[]) e.inert = false; }, key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); shut(); back?.focus(); } };
  for (const e of [...stage.children] as HTMLElement[]) e.inert = true;
  stage.append(d); if (sound.effects) void sound.speak('forget', .25); addEventListener('keydown', key, true); d.querySelector<HTMLElement>('[data-act=no]')!.focus({ preventScroll: true });
  d.addEventListener('click', e => { e.stopPropagation(); const a = (e.target as Element).closest<HTMLElement>('[data-act]')?.dataset.act; if (!a && e.target !== d) return; if (a) wood(); shut(); if (a === 'yes') yes(); else back?.focus(); });
}
/** The old game is gone, a poet speaks, and then the book lies there as if nobody had ever opened it. */
function anew(to: 'title' | 'letter') {
  epigraph(stage, sound, () => { try { localStorage.removeItem(KEY); } catch { /* private window */ } stored = undefined; game = new Game(); game.go(to); leaf = 0; say = ''; draw(); });
}
const wood = () => sound.play('wood-' + (1 + Math.floor(Math.random() * 3)), .9);
function act(a: string) {
  if (a === 'restart') { wood(); ask(() => anew('title')); return; }
  if (a === 'fresh' && game.s.view === 'over') { wood(); anew('title'); return; }
  if (a === 'fresh' && stored) { wood(); ask(() => anew('letter')); return; }
  if (document.body.classList.contains('acting')) return;
  const [what, arg = ''] = a.split(':'), before = stage.querySelector('.crossing')?.innerHTML, s = game.s, was = s.view, wasLeaf = leaf, tasted = s.tasted; let ring = '';
  leaf = 0; wood();
  let served = 0; if (what !== 'say') say = '';
  const shelve = (t: ThingId) => { s.shelf = { abbey: 0, quarry: 0, swamp: 1, market: 1, tower: 2, fire: 2 }[THINGS[t].region]; };
  switch (what) {
    case 'fresh': game = new Game(); game.go('letter'); ring = 'book'; break;
    case 'resume': if (stored) game = new Game(stored); ring = 'book'; break;
    case 'say': say = arg; leaf = wasLeaf; break;
    case 'go': if (arg === 'title') stored = load(); game.go(arg as View); if (arg === 'pot' && one() && s.pot.length < 2) leaf = 1; break;
    case 'flip': leaf = wasLeaf ? 0 : 1; break;
    case 'feed': game.feed(arg as Food); ring = 'voice/caw-' + (1 + Math.floor(Math.random() * 3)); break;
    case 'sleep': game.sleep(); ring = Math.random() < .5 ? 'owl-1' : 'owl-2'; break;
    case 'shelf': s.shelf = +arg; if (s.view === 'thing') s.open = undefined; leaf = s.view === 'pot' ? wasLeaf : 0; break;
    case 'look': s.open = arg as ThingId; shelve(s.open); game.go('thing'); leaf = 1; break;
    case 'song': s.open = arg as ThingId; game.go('songs'); ring = 'note-honey'; break;
    case 'sing': leaf = wasLeaf; if (document.body.classList.contains('singing')) sound.shut(); else sing(arg, .15); return;
    case 'read': s.book = arg as BookId; game.go('books'); break;
    case 'pen': { const l = s.view === 'songs' ? game.songs : s.seen, t = s.open && l.includes(s.open) ? s.open : l[0]; game.pencil(t, arg as Word); leaf = wasLeaf; break; }
    case 'put': { const n = s.pot.length; game.put(arg as ThingId); if (s.pot.length > n) ring = 'plop'; leaf = wasLeaf && s.pot.length === 2 && n === 1 ? 0 : wasLeaf; break; }
    case 'brew': game.brew(); if (s.tasted !== tasted) ring = s.tasted!.news.length ? 'cured' : s.tasted!.potion ? 'ring' : 'uncured'; break;
    case 'pick': s.pick = +arg < 0 ? undefined : +arg; leaf = wasLeaf; break;
    case 'give': game.hand(s.pick ?? -1, arg as Who); ring = s.said?.kept ? 'uncured' : ''; break;
    case 'hand': game.hand(+arg); ring = s.said?.over ? 'cured' : 'uncured'; if (s.said?.by === 'frog' && s.said.over) sound.croak(true); break;
    case 'poke': if (document.body.classList.contains('acting')) return; tell(onTheRoad(game, true), .05); return;
    case 'answer': game.answer(+arg); ring = s.said?.over ? 'cured' : s.guard?.shut ? 'uncured' : ''; leaf = 1; break;
    case 'hat': game.questions(); break;
    case 'on': s.said = undefined; game.steady(); if (game.done) game.go('over'); break;
    case 'seen': game.go('map'); say = 'new-' + arg; leaf = 1; ring = 'charm'; break;
    case 'buy': if (game.buy(arg as Region)) { say = 'new-' + arg; ring = 'charm'; } leaf = wasLeaf; break;
    case 'whom': s.stall.at = +arg < 0 ? undefined : +arg; leaf = 1; break;
    case 'serve': { const c = s.coins; served = s.stall.at ?? 0; game.serve(+arg); if (s.coins > c) ring = 'coins'; leaf = 1; break; }
    case 'dinner': if (game.dinner()) ring = 'coins'; leaf = wasLeaf; break;
    case 'stay': game.go('hut'); break;
    case 'theme': theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]; document.body.dataset.theme = theme; try { localStorage.setItem('pica-theme', theme); } catch { /* private window */ } leaf = wasLeaf; draw(); return;
    case 'music': case 'effects': sound.toggle(what); leaf = wasLeaf; draw(); return;
    default: leaf = wasLeaf; return;
  }
  const now = game.s.view, moved = ORDER.indexOf(now) - ORDER.indexOf(was), page = one() ? leaf - wasLeaf : 0;
  const turn = (was === 'title' || now === 'title' ? 0 : moved ? Math.sign(moved) : page) as 0 | 1 | -1;
  if (ring) sound.play(ring, ring.startsWith('voice') ? 1 : .6, .12); if (turn) sound.play('page', .5, .08);
  if (['whom', 'serve', 'hand', 'give', 'pick', 'answer', 'hat', 'on'].includes(what)) sound.shut();
  const other = moved || page || what === 'song' || say.startsWith('new-'); if (other) sound.shut();
  save(); draw(turn); if (other) aloud();
  if (what === 'give' && before && !s.said?.kept) { perform(before, arg as Who, turn ? 700 : 150); return; }
  if (what === 'look') { sound.play('thing/' + arg, .6, turn ? .75 : .1); setTimeout(() => fidget(stage, '.touch .toy'), turn ? 750 : 60); }
  const v = s.view, late = turn ? 1.1 : .5;
  if (v === 'road' && ['go', 'on', 'hat', 'hand', 'give', 'answer', 'resume'].includes(what)) tell(onTheRoad(game), what === 'hand' ? late + .5 : late);
  if (v === 'stall') { if (what === 'whom') tell(atTheStall(game), .15); if (what === 'serve') tell(afterwards(game, served), 1); }
  if (a === 'say:sea') trick(stage, sound, 'serpent-tongue', .8); if (a === 'say:ship') sound.play('ship', .5, .1);
}

addEventListener('click', e => { const b = (e.target as Element).closest<HTMLButtonElement>('[data-act]'); if (b && !b.disabled) act(b.dataset.act!); });
for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => sound.start());
document.addEventListener('visibilitychange', () => sound.hidden(document.hidden));
addEventListener('resize', () => { fit(); });
fit(); draw(); awake(stage, sound); if (firstTime()) epigraph(stage, sound);
// every picture is unpacked ahead, so that no page turns up empty
declare const ART: string[];
const ahead = ART.map(n => { const i = new Image(); i.src = './art/' + n; return i; });
addEventListener('load', () => { for (const i of ahead) void i.decode().catch(() => {}); });

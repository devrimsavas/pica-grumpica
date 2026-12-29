import './style.css';
import { feel, type State, type Who } from './bridge';
import { Game, type Food, type Save, type View } from './game';
import type { GoodId } from './goods';
import { FIZZ, isJunk, type Item } from './junk';
import { awake, fidget, trick } from './alive';
import { afterwards, atTheStall, LINES, onTheRoad } from './cast';
import { epigraph } from './epigraph';
import { chapter, NAV, num, plate, ribbon, SIGNS, spread } from './pages';
import { play, type Play } from './scene';
import { FELL, flight, FLED, WAY, type Place } from './roads';
import { isGood, proper, snap, type Carry, type Mode } from './places';
import { Sound, type Tune } from './sound';
import { LEAF, stopTurn, turnLeaf } from './turn';
import type { BookId, Region, Word } from './words';

/** What lies on the bridge when nobody sits on it any more. */
const LAST = ' And where she sat, there lies a stone. It is blue, it hums, and it is quite warm. So that is what the two of them have been sitting on, all this time.';

/** Pages that do not belong to a game in progress. */
const OUTSIDE: View[] = ['title', 'how', 'letter'];
/** Pages to read and think on have the slow tune, all the others the dance. */
const CALM: View[] = ['letter', 'hut', 'catch', 'thing', 'songs', 'books', 'stones', 'hurt', 'nest'];
const KEY = 'pica-grumpica-1', stage = document.getElementById('stage')!, sound = new Sound();
const load = (): Save | undefined => { try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return s?.v === 1 ? s : undefined; } catch { return undefined; } };
const save = () => { if (game.s.view !== 'title' && game.s.view !== 'how') try { localStorage.setItem(KEY, JSON.stringify(game.s)); } catch { /* private window */ } };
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
const ICON = { help: '<path d="M18 22C18 6 46 6 46 22C46 34 32 32 32 44"/><circle cx="32" cy="56" r="3" fill="currentColor"/>', again: '<path d="M50 20A22 22 0 1 0 54 36M52 6V21H37"/>', book: '<path d="M8 12Q20 6 32 14Q44 6 56 12V50Q44 44 32 52Q20 44 8 50ZM32 14V52"/>', music: '<path d="M22 48V14L50 8V42"/><ellipse cx="15" cy="48" rx="8" ry="6" fill="currentColor"/><ellipse cx="43" cy="42" rx="8" ry="6" fill="currentColor"/>', effects: '<path d="M32 8C18 8 18 24 16 34L9 44H55L48 34C46 24 46 8 32 8ZM26 50Q32 58 38 50"/>', mountains: '<path d="M4 50L22 20L32 36L42 14L60 50Z"/>', leather: '<path d="M32 6L56 32L32 58L8 32ZM32 20L43 32L32 44L21 32Z"/>', stars: '<path d="M32 5L39 25H59L43 37L49 57L32 45L15 57L21 37L5 25H25Z"/>' };
const tool = (act: string, icon: keyof typeof ICON, name: string, on?: boolean) => `<button data-act="${act}" title="${name}${on === undefined ? '' : on ? ': on' : ': off'}" aria-label="${name}" ${on === undefined ? '' : `aria-pressed="${on}"`} class="${on === false ? 'mute' : ''}"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICON[icon]}${on === false ? '<path d="M6 58L58 6" stroke="#1d120a" stroke-width="13"/><path d="M6 58L58 6" stroke="#ffc81f" stroke-width="6"/>' : ''}</svg><span>${name}</span></button>`;
/** The points as they stand on the page; they go up a moment after they were earned. */
let shown = 0, gold = 0;
function tally(wait: number) {
  setTimeout(() => {
    const c = game.s.coins, up = c - gold; gold = c;
    if (up) { for (const e of stage.querySelectorAll<HTMLElement>('.purse, .till')) { e.querySelector('b')!.textContent = String(c); e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); if (up > 0) for (let i = 0; i < Math.min(8, up); i++) { const d = document.createElement('img'); d.src = './art/coin.webp'; d.alt = ''; d.className = 'drops'; d.style.animationDelay = i * .09 + 's'; d.style.left = 20 + (i * 37) % 50 + '%'; e.append(d); setTimeout(() => d.remove(), 1500); } } }
    const n = game.score, more = n - shown, e = stage.querySelector<HTMLElement>('.score'); shown = n; if (more <= 0 || !e) return;
    e.querySelector('b')!.textContent = String(n); e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); const i = document.createElement('i'); i.textContent = '+' + more; e.append(i); setTimeout(() => i.remove(), 1700); sound.play('point', .5);
  }, wait);
}
const one = () => innerWidth < innerHeight;
const still = matchMedia('(prefers-reduced-motion: reduce)');

function fit() {
  const o = one(), w = o ? 750 : 1500, h = o ? 1200 : 1070, k = Math.min(innerWidth / w, innerHeight / h);
  document.body.classList.toggle('one', o);
  stage.style.cssText = `width:${w}px;height:${h}px;transform:translate(${(innerWidth - w * k) / 2}px,${(innerHeight - h * k) / 2}px) scale(${k})`;
}

/** What waits on the other page, for phones. */
const NEXT: Partial<Record<View, string>> = { how: 'read on', letter: 'read on', map: 'under the clouds', hut: 'feed the magpie', catch: 'on the table', songs: 'what is she singing?', pot: 'put things in', drink: 'what I learned', road: 'what now?', stones: 'where they are', hurt: 'what happened', nest: 'what now?', stall: 'who is there?' };
const ORDER: View[] = ['title', 'how', 'letter', 'map', 'hut', 'catch', 'thing', 'songs', 'books', 'pot', 'drink', 'stall', 'stones', 'road', 'hurt', 'nest', 'over'];
function draw(turn: 0 | 1 | -1 = 0) {
  const old = stage.querySelector<HTMLElement>(':scope > .book'); stopTurn();
  // what moves for ever goes on where it was, however often the page is drawn
  document.documentElement.style.setProperty('--t', (performance.now() / -1000).toFixed(2) + 's');
  const p = spread(game, stored && `day ${num(stored.day)}, ${stored.stones?.length ? num(stored.stones.length) + ' of eight stones' : 'no stones yet'}`, say, one()), v = game.s.view; if (p.single) leaf = 1;
  document.body.classList.toggle('second', leaf === 1); document.body.classList.toggle('cover', v === 'title');
  const nav = p.nav ? `<nav>${NAV.map(([to, name, on]) => `<button data-act="go:${to}" class="${on.includes(v) ? 'on' : ''}" ${on.includes(v) ? 'aria-current="page"' : ''}><svg viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${SIGNS[to]}</svg>${name}</button>`).join('')}</nav>` : '';
  stage.innerHTML = `<div class="book v-${v} ${p.gold ? 'golden' : ''}" data-view="${v}">${p.wide ?? `<section class="page l ${leaf ? 'off' : ''}">${p.left}</section><section class="page r ${leaf ? '' : 'off'}">${p.right}</section>`}</div>
    <button class="flip" data-act="flip" ${p.wide || p.single ? 'hidden' : ''}>${leaf ? '◂ back a page' : (p.gold && v === 'road' ? 'and then?' : v === 'hut' && (game.s.tired || game.s.flown) ? 'and now?' : NEXT[v] ?? 'turn the page') + ' ▸'}</button>${nav}
    ${OUTSIDE.includes(v) ? '' : plate(shown, gold, game.s.stones.length).replace('class="eight"', p.nav ? 'class="eight"' : 'class="eight" disabled')}<div class="snd">${v === 'title' ? '' : tool('go:how', 'help', 'how to play')}${OUTSIDE.includes(v) ? '' : tool('restart', 'again', 'begin again')}${tool('theme', theme, theme)}${tool('music', 'music', 'music', sound.music)}${tool('effects', 'effects', 'sounds', sound.effects)}</div>`;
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
  const s = game.s, p_ = s.here, by = s.said?.by ?? game.gate, AT: Record<Place, Tune> = { bridge: 'pica-troll', abbey: 'pica-theme', mine: 'pica-dance', town: by === 'guard' ? 'pica-tower' : 'pica-road', swamp: 'pica-king', market: 'pica-fair', tower: 'pica-tower', fire: s.won ? 'pica-lullaby' : 'pica-mountain' };
  const tune: Tune = CALM.includes(v) ? 'pica-theme' : v === 'map' ? 'pica-road' : v === 'stall' ? 'pica-fair' : v === 'pot' || v === 'drink' ? 'pica-pot' : v === 'over' ? 'pica-feast' : v === 'road' && p_ ? AT[p_] : 'pica-dance';
  // in the swamp nobody makes a sound, until the King does
  sound.scene(tune, v === 'pot' ? 'fire' : v === 'map' ? 'sea' : v === 'stall' || (v === 'road' && p_ === 'market') ? 'fair' : v === 'road' && p_ === 'swamp' && s.won ? 'marsh' : '');
}

/** What she says aloud, when it is written on the page. */
const ALOUD: [string, string][] = [['“I am hungry', 'hungry'], ['“Do not thank me', 'thank'], ['“Not today', 'meeting'], ['“I could have told you', 'told'], ['“I bring you wonders', 'soup'], ['“You hum when', 'hum'], ['“One cloud less', 'cloud']];
/** Every song sings itself once, and after that only when somebody asks. */
const sung = new Set<string>();
/** What she has been recorded singing: every song there is. A new one is cawed until it has been recorded. */
const SUNG = ['candle', 'rope', 'comb', 'boot', 'sock', 'jar', 'ladder', 'jack', 'hanky', 'clock', 'bellows', 'spur',
  'turnip', 'fishbone', 'spoon', 'button', 'onion', 'egg', 'horseshoe', 'mousetrap', 'key', 'moustache', 'cheese', 'pretzel',
  'glasses', 'nightcap', 'feather', 'tooth', 'pipe', 'slipper', 'knob', 'joke', 'leg', 'gloves', 'toast', 'pocket'];
const sing = (t: string, wait = .1) => {
  if (!SUNG.includes(t)) { sung.add(t); for (let i = 0; i < 4; i++) sound.play('voice/caw-' + (1 + (i * 2 + t.length) % 3), .8, wait + i * .62); return; }
  sung.add(t); document.body.classList.add('singing'); void sound.speak('song-' + t, wait, () => document.body.classList.remove('singing')); };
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
const NOISE: Partial<Record<State, string>> = { asleep: 'snore', snoring: 'snore', away: 'thing/feather', up: 'thing/feather', backwards: 'thing/feather', gone: 'thing/feather', lifting: 'thing/tooth', carried: 'thing/tooth', sunk: 'plop', stuck: 'thing/boot', weak: 'thing/boot', staring: 'thing/glasses', unseen: 'thing/candle' };
function perform(before: string, now: string, who: Who, wait: number) {
  const pic = stage.querySelector<HTMLElement>(':scope > .book:not(.seal) .crossing'); if (!pic) return; const after = document.createElement('div'); after.innerHTML = now; pic.innerHTML = before;
  const s = game.s, by = s.said!.by, w = who === 'bridge' ? 'deck' : by, sip = document.createElement('img'); sip.src = './art/bottle.webp'; sip.alt = ''; sip.className = 'sip to-' + who;
  document.body.classList.add('acting'); if (who === 'me') wait -= 1300; else setTimeout(() => { pic.append(sip); sound.play('plop', .8, .75); }, wait);
  setTimeout(() => {
    sip.remove();
    for (const e of after.querySelectorAll<HTMLElement>('[data-w]')) {
      const old = pic.querySelector<HTMLElement>(`[data-w="${e.dataset.w}"]`); if (!old) continue; old.className = e.className; if (e.dataset.w === 'deck') continue;
      old.querySelector<HTMLImageElement>('.him')!.src = e.querySelector<HTMLImageElement>('.him')!.src; old.querySelector('.more')!.innerHTML = e.querySelector('.more')!.innerHTML;
    }
    if (!after.querySelector('.bit')) for (const b of pic.querySelectorAll('.bit')) b.remove();
    const st = w === 'deck' ? s.now?.bridge : s.now?.[by as 'troll']; if (st && who !== 'me') { if (st === 'asleep' || st === 'snoring') sound.play('stone', .6); else sound.play(NOISE[st] ?? 'ring', .8); }
  }, wait + 1500);
  setTimeout(() => { document.body.classList.remove('acting'); if (s.said?.over) sound.play('cured', .6); if (s.view === 'road' && s.said && !s.ready) tell(onTheRoad(game), .3); else if (s.ready) stage.querySelector('.crossing')!.innerHTML = now; snoring(); tally(250); homeward(); }, wait + 2900);
}

/** Something happens at a place, and one watches. A touch, and it has happened. */
function onStage(p: Play, then: () => void) {
  if (still.matches) return then(); const book = stage.querySelector<HTMLElement>(':scope > .book:not(.seal)')!, page = book.querySelector<HTMLElement>('.page.l')!; book.querySelector('.page.r')!.classList.toggle('off', one()); page.classList.remove('off');
  let pic = page.querySelector<HTMLElement>('.live'); if (!pic && !page.querySelector('.figure')) return then(); if (!pic) { const d = document.createElement('div'); d.className = 'scene'; d.innerHTML = '<div class="live"><img src="./art/place-abbey.webp" alt=""></div>'; page.querySelector('.figure')!.replaceWith(d); pic = d.querySelector<HTMLElement>('.live')!; }
  sound.shut(); clearTimeout(hush); pic.classList.remove('talks', 'shivers'); document.body.classList.add('acting', 'staged');
  const stop = play(pic, sound, p, () => { arrive = undefined; document.body.classList.remove('acting', 'staged'); then(); }); arrive = stop;
}
/** A pinch of the powder falls on the thing. */
function sprinkle(w: string) {
  const jar = [...stage.querySelectorAll<HTMLElement>(':scope > .book:not(.seal) .chip.pen')][0], on = stage.querySelector<HTMLElement>(':scope > .book:not(.seal) :is(.touch, .page.r > img.mid)'); if (!jar || !on || still.matches) return; void w;
  const page = on.closest<HTMLElement>('.page')!, k = page.getBoundingClientRect().width / page.offsetWidth, a = on.getBoundingClientRect(), b = page.getBoundingClientRect(), box = document.createElement('i'); box.className = 'powder'; box.style.cssText = `left:${(a.left - b.left) / k}px;top:${(a.top - b.top) / k - 46}px;width:${a.width / k}px;--p:${jar.style.getPropertyValue('--p')}`;
  for (let i = 0; i < 22; i++) { const g = document.createElement('i'); g.style.cssText = `left:${12 + (i * 37) % 76}%;animation-delay:${(i * 53 % 40) / 100}s;--x:${(i * 29) % 30 - 15}px`; box.append(g); } page.append(box); setTimeout(() => box.remove(), 1700); sound.play('thing/candle', .35, .05);
}
/** A box in front of the page. Whatever is chosen in it, it goes away. */
let boxed = false;
function box(html: string, buttons: string, done: (a: string) => void, safe: string) {
  const d = document.createElement('div'), back = document.activeElement as HTMLElement | null; d.className = 'ask'; d.setAttribute('role', 'alertdialog'); d.innerHTML = `<div>${html}<div class="two">${buttons}</div></div>`; boxed = true;
  const shut = (a: string) => { boxed = false; d.remove(); removeEventListener('keydown', key, true); for (const e of [...stage.children] as HTMLElement[]) e.inert = false; if (a === safe) back?.focus(); done(a); }, key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); shut(safe); } };
  for (const e of [...stage.children] as HTMLElement[]) e.inert = true;
  stage.append(d); addEventListener('keydown', key, true); d.querySelector<HTMLElement>(`[data-act=${safe}]`)!.focus({ preventScroll: true });
  d.addEventListener('click', e => { e.stopPropagation(); const a = (e.target as Element).closest<HTMLElement>('[data-act]')?.dataset.act; if (!a && e.target !== d) return; if (a) wood(); shut(a ?? safe); });
}
/** Nothing is thrown away without asking first. */
function ask(yes: () => void) {
  const s = stored && OUTSIDE.includes(game.s.view) ? stored : game.s, ink = s.sure.length;
  box(`<h1>Begin again?</h1><p>This game will be lost: day ${num(s.day)}, ${num(s.seen.length)} stolen ${s.seen.length === 1 ? 'thing' : 'things'}, ${num(ink)} ${ink === 1 ? 'word' : 'words'} in ink.</p><div class="pica"><img src="./art/pica.webp" alt=""><p>“Go on, then. I shall just forget your name again.”</p></div>`, ribbon('No, stay here', 'no', 'blue') + ribbon('Yes, begin again', 'yes'), a => { if (a === 'yes') yes(); }, 'no');
  if (sound.effects) void sound.speak('forget', .25);
}
/** Pica knows mothers. */
function doubt(yes: () => void) {
  box('<div class="pica big"><img src="./art/pica.webp" alt="Pica"><p>“I would not be so sure.”</p></div>', ribbon('Perhaps not', 'no', 'blue') + ribbon('Give it to her', 'yes'), a => { if (a === 'yes') yes(); }, 'no'); sound.play('voice/caw-' + (1 + Math.floor(Math.random() * 3)), .9, .1);
}
/** He has drunk it himself, and something is happening. */
function strange(text: string, how: string, then: () => void) { box(`<div class="feels ${how}"><img src="./art/doc-${how === 'gone' ? 'unseen' : 'head'}.webp" alt="The doctor"></div><p>${text}</p>`, ribbon('Oh', 'oh'), then, 'oh'); }
/** The lamp goes out, and the day after comes in. */
function night(then: () => void) {
  const n = document.createElement('div'); n.className = 'night'; n.innerHTML = '<img src="./art/pica-asleep.webp" alt=""><i class="z">Z</i><i class="z b">z</i><i class="z c">Z</i>'; stage.append(n); document.body.classList.add('acting');
  setTimeout(() => { document.body.classList.remove('acting'); then(); stage.append(n); }, still.matches ? 300 : 1500); setTimeout(() => n.remove(), still.matches ? 500 : 2600);
}
/** Somebody is on his way over the big map, and one watches. A touch, and he is there. */
let arrive: (() => void) | undefined;
function journey(who: 'walker' | 'flew', d: string, ms: number, turn: 0 | 1 | -1, each: (at: number, x: number) => void, done: () => void) {
  const s = game.s, was = s.view; s.view = 'map'; leaf = 0; draw(turn); s.view = was; document.body.classList.add('moving'); if (turn) sound.play('page', .5, .08);
  const book = stage.querySelector<HTMLElement>(':scope > .book:not(.seal)')!, who_ = [...book.querySelectorAll<HTMLElement>('.' + who)], now = [...book.querySelectorAll<SVGPathElement>('.trails .now')], long = document.createElementNS('http://www.w3.org/2000/svg', 'path'); long.setAttribute('d', d);
  const L = long.getTotalLength(), pages = [...book.querySelectorAll<HTMLElement>('.page')]; let raf = 0, t0 = 0, last = 0;
  const end = () => { cancelAnimationFrame(raf); arrive = undefined; document.body.classList.remove('moving'); done(); }; arrive = end;
  const step = (t: number) => {
    if (document.hidden) { t0 += t - last; last = t; raf = requestAnimationFrame(step); return; } last = t; t0 ||= t + (turn ? 850 : 250); const k = Math.max(0, Math.min(1, (t - t0) / ms)), e = who === 'flew' ? k : k < .5 ? 2 * k * k * .5 + k * .5 : k, at = L * e, p = long.getPointAtLength(at), q = long.getPointAtLength(Math.min(L, at + 6));
    for (const w of who_) { w.style.left = p.x + 'px'; w.style.top = p.y + 'px'; w.style.scale = `${who === 'flew' && q.x < p.x - .4 ? -1 : 1} 1`; w.classList.add('on'); }
    if (who === 'walker' && !document.body.classList.contains('thrown')) for (const n of now) { let dash = ''; for (let i = 0; i < at; i += 27) dash += `${Math.min(15, at - i)} 12 `; n.setAttribute('d', d); n.style.strokeDasharray = dash + '0 99999'; }
    if (one()) { const far = p.x > 700 ? 1 : 0; pages.forEach((x, i) => x.classList.toggle('off', i !== far)); }
    each(k, p.x); if (k >= 1) { setTimeout(() => arrive === end && end(), 450); return; } raf = requestAnimationFrame(step);
  };
  if (still.matches) end(); else raf = requestAnimationFrame(step);
}
/** They have thrown him out, and he comes home by the shortest way there is. */
function tumble(from: Place, done: () => void) {
  const [x, y] = FELL[from], top = Math.min(y, 330) - 190; document.body.classList.add('thrown'); sound.shut(); sound.play('whoosh', .8, .3);
  journey('walker', `M${x} ${y}Q${(x + 515) / 2} ${top} 515 318`, 1900, -1, () => {}, () => { document.body.classList.remove('thrown'); sound.play('tumble', .8); done(); });
}
/** She carries the bag, and does not look behind her. Something falls out of it; which of the eight it was, one is not told. */
function flee(done: () => void) {
  const hit = new Set<string>(); let flaps = 0; document.body.classList.add('laden'); say = 'fled'; sound.play('voice/caw-2', 1, .5);
  journey('flew', FLED, 8200, 1, (k, x) => {
    if (k > flaps * .09) { flaps++; sound.play('thing/feather', .5); } const w = stage.querySelector<HTMLElement>('.flew.on'); if (!w) return; const y = parseFloat(w.style.top);
    for (const [p, [a, b]] of Object.entries(FELL)) if (!hit.has(p) && Math.hypot(a - x, b - y) < 46) { hit.add(p); sound.play('plop', .7, .5); for (const s of stage.querySelectorAll('.book:not(.seal) .sheet')) { const at = `left:${a}px;top:${b}px`, q = document.createElement('img'); q.className = 'pebble'; q.src = './art/stone-fire.webp'; q.alt = ''; q.style.cssText = at; s.append(q); setTimeout(() => { const w = document.createElement('i'); w.className = 'what'; w.textContent = '?'; w.style.cssText = at; q.replaceWith(w); }, 620); } }
  }, () => { document.body.classList.remove('laden'); say = ''; done(); });
}
/** The doctor walks, and the road is drawn behind him. */
function walk(to: Place, turn: 0 | 1 | -1, done: () => void) { let n = 0; const t = ['bridge', 'abbey', 'mine'].includes(to) ? 2.3 : to === 'town' ? 3.4 : 4.6; journey('walker', WAY[to], t * 1000, turn, k => { if (k > n * .5 / t) { n++; sound.play('wood-' + (1 + n % 3), .28); } }, done); }
/** Pica flies, and comes down here and there. What she has taken one does not see. */
function fly(turn: 0 | 1 | -1, done: () => void) {
  const { path, stops } = flight(game.s.catch.things), hit = new Set<number>(); let flaps = 0; sound.play('voice/caw-' + (1 + Math.floor(Math.random() * 3)), 1, .5);
  journey('flew', path, 4200, turn, k => {
    if (k > flaps * .16) { flaps++; sound.play('thing/feather', .5); }
    const w = stage.querySelector<HTMLElement>('.flew.on'); if (!w) return; const x = parseFloat(w.style.left), y = parseFloat(w.style.top);
    stops.forEach(([a, b], i) => { if (hit.has(i) || Math.hypot(a - x, b - y) > 34) return; hit.add(i); sound.play('plop', .45); for (const s of stage.querySelectorAll('.book:not(.seal) .sheet')) { const q = document.createElement('i'); q.className = 'what'; q.textContent = '?'; q.style.cssText = `left:${a}px;top:${b}px`; s.append(q); } });
  }, done);
}
/** Whoever is asleep on the bridge, snores; and it is heard as long as one stands there. */
let saw = 0;
function snoring() {
  clearInterval(saw); const s = game.s, n = s.now; if (s.view !== 'road' || !n) return; const by = s.said?.by ?? game.gate, out = (st?: State) => st === 'asleep' || st === 'snoring';
  const near = (by === 'troll' && out(n.troll)) || (by === 'mother' && out(n.mother)), far = by === 'mother' && out(n.troll), loud = near ? .75 : far ? .3 : n.bridge === 'snoring' ? .7 : 0; if (!loud) return;
  const go = () => { if (!document.hidden && !sound.talking) sound.play('snore', loud * (n[by as 'troll'] === 'snoring' ? 1.25 : 1)); }; go(); saw = window.setInterval(go, 3300);
}

/** The old game is gone, a poet speaks, and then the book lies there as if nobody had ever opened it. */
function anew() {
  epigraph(stage, sound, () => { try { localStorage.removeItem(KEY); } catch { /* private window */ } stored = undefined; game = new Game(); shown = gold = 0; game.go('letter'); leaf = 0; say = ''; draw(); save(); });
}
/** After a wrong bottle there is nothing left to do out there: he stands about for a while, and then he goes home by himself. */
let home = 0;
function homeward() {
  clearTimeout(home); const s = game.s; if (s.view !== 'road' || !s.tried || s.tired || s.bottles.length || s.ready || !s.said || s.said.over || s.here !== 'bridge') return;
  home = window.setTimeout(() => { if (boxed || document.hidden) homeward(); else act('home'); }, 11000);
}
const wood = () => sound.play('wood-' + (1 + Math.floor(Math.random() * 3)), .9);
addEventListener('click', e => { if (arrive) { e.stopPropagation(); arrive(); } }, true);
function act(a: string, sure = false) {
  if (a === 'restart') { wood(); ask(anew); return; }
  if (a === 'fresh' && game.s.view === 'over') { wood(); anew(); return; }
  if (a === 'fresh' && stored) { wood(); ask(anew); return; }
  if (document.body.classList.contains('acting')) return; if (arrive) return arrive(); clearTimeout(home);
  // two leaves of story, and between them one sees it happen
  if (a === 'fled') { wood(); sound.shut(); flee(() => { game.s.view = 'letter'; game.s.page = 1; leaf = 0; draw(1); sound.play('page', .5, .08); }); return; }
  // whoever goes to the stall by day, goes slowly
  if (a === 'go:stall' && !game.s.tired) { wood(); if (!sure) { box('<div class="pica big"><img src="./art/doc-head.webp" alt="The doctor"><p>“If I go to the market now, I shall be there when the lamps are lit. Then the day is over.”</p></div>', ribbon('Not yet', 'no', 'blue') + ribbon('Let us go', 'yes'), x => { if (x === 'yes') act(a, true); }, 'no'); return; } sound.play('owl-1', .5, .3); night(() => act('dusk')); return; }
  if (a.startsWith('walk:')) { const to = a.slice(5) as Place, from = game.s.view; wood(); sound.shut(); say = ''; game.s.here = undefined; walk(to, from === 'map' ? 0 : Math.sign(ORDER.indexOf('map') - ORDER.indexOf(from)) as 1 | -1, () => { game.s.view = 'map'; act('arrive:' + to); }); return; }
  if (a.startsWith('feed:') && game.can(a.slice(5) as Food)) { const from = game.s.view; wood(); sound.shut(); say = ''; game.feed(a.slice(5) as Food); save(); fly(Math.sign(ORDER.indexOf('map') - ORDER.indexOf(from)) as 1 | -1, () => { game.s.view = 'map'; act('landed'); }); return; }
  if (a === 'give:them' && game.wary && !sure) { wood(); doubt(() => act(a, true)); return; }
  if (a === 'sleep' && (game.s.flown || game.s.tired) && !sure) { wood(); sound.shut(); sound.play(Math.random() < .5 ? 'owl-1' : 'owl-2', .5, .3); night(() => act(a, true)); return; }
  let scene: Play | undefined; const thing = (t: Carry) => (isGood(t) ? 'good-' : 'thing-') + t;
  const [what, arg = ''] = a.split(':'), before = stage.querySelector('.crossing')?.innerHTML, s = game.s, was = s.view, wasLeaf = leaf, tasted = s.tasted; let ring = '', leafed = s.view === 'books' ? (what === 'read' ? 1 : a === 'go:books' && s.reading ? -1 : 0) : 0;
  leaf = 0; wood();
  let served = 0, shelfWay = 0; if (what !== 'say') say = '';
  const shelve = (t: Item) => { s.shelf = Math.floor(s.seen.indexOf(t) / 12); };
  switch (what) {
    case 'fresh': game = new Game(); shown = gold = 0; game.go('letter'); ring = 'book'; break;
    case 'resume': if (stored) { game = new Game(stored); shown = game.score; gold = game.s.coins; } ring = 'book'; break;
    case 'say': say = arg; leaf = wasLeaf; if (s.tired && was === 'map' && game.ways.includes(arg as Place)) s.plan = arg as Place; if (arg.startsWith('poor')) ring = 'voice/caw-2'; break;
    case 'go': if (arg === 'title' || arg === 'how') stored = load(); if (was === 'letter') s.page = 0; game.go(arg as View); if (arg === 'thing' && s.open) shelve(s.open); if (arg === 'map' && s.plan && !s.tired) say = s.plan; if (arg === 'pot' && one() && s.pot.length < 1) leaf = 1; break;
    case 'flip': leaf = wasLeaf ? 0 : 1; break;
    case 'landed': s.view = 'catch'; ring = 'voice/caw-' + (1 + Math.floor(Math.random() * 3)); break;
    case 'arrive': game.arrive(arg as Place); break;
    case 'where': game.go('map'); say = 'where'; leaf = one() ? 1 : 0; break;
    case 'dusk': game.dusk(); ring = 'owl-1'; break;
    case 'sleep': game.sleep(); break;
    case 'home': game.home(); break;
    case 'shelf': shelfWay = +arg > (s.shelf ?? 0) ? 1 : -1; s.shelf = +arg; if (s.view === 'thing') s.open = undefined; leaf = s.view === 'thing' ? 0 : wasLeaf; break;
    case 'look': s.open = arg as Item; shelve(s.open); game.go('thing'); leaf = 1; break;
    case 'song': s.open = arg as Item; game.go('songs'); ring = 'note-honey'; break;
    case 'sing': leaf = wasLeaf; if (document.body.classList.contains('singing')) sound.shut(); else sing(arg, .15); return;
    case 'read': game.read(arg as BookId); break;
    case 'leaf': leafed = Math.sign(+arg - (s.page ?? 0)); s.page = +arg; break;
    case 'pen': { const l = s.view === 'songs' ? game.songs : s.seen, t = (l as Item[]).find(x => x === s.open) ?? (s.view === 'songs' ? l[l.length - 1] : l[0]); game.pencil(t, arg as Word); leaf = wasLeaf; break; }
    case 'put': { const n = s.pot.length; game.put(arg as Item); if (s.pot.length > n) ring = 'plop'; leaf = wasLeaf && s.pot.length === 2 && n === 1 ? 0 : wasLeaf; break; }
    case 'brew': game.brew(); if (s.tasted !== tasted) ring = s.tasted!.fizz ? FIZZ[s.tasted!.fizz].noise : s.tasted!.news.length ? 'cured' : s.tasted!.potion ? 'ring' : 'uncured'; break;
    case 'pick': s.pick = +arg < 0 ? undefined : +arg; leaf = wasLeaf; break;
    case 'give': game.hand(s.pick ?? -1, arg as Who); ring = s.said?.kept ? 'uncured' : ''; break;
    case 'clue': game.clue(+arg); leaf = 0; break;
    case 'mode': game.open((arg || undefined) as Mode | undefined); s.shelf = 0; leaf = one() ? 1 : 0; break;
    case 'slot': s.slot = +arg; leaf = wasLeaf; break;
    case 'use': { const w = s.work, ah = w.ah, m = s.mode; game.use(arg as Carry); if (m === 'nose') scene = { kind: 'nose', thing: thing(arg as Carry), ah: w.ah, end: s.won ? 'choo' : w.ah > ah ? 'more' : 'dull' }; if (m === 'show') scene = s.here === 'town' || s.hurt === 'town' ? { kind: 'mirror', thing: thing(arg as Carry), end: !!s.won } : { kind: 'peace', thing: thing(arg as Carry), end: !!s.won }; ring = s.mode === 'dress' || s.mode === 'trap' || s.mode === 'scare' ? 'plop' : w.ah > ah ? 'sniff' : 'uncured'; leaf = wasLeaf; break; }
    case 'knock': { const good = proper(s.work), html = stage.querySelector('.figure')?.outerHTML ?? ''; game.knock(); scene = { kind: 'door', html, good }; break; }
    case 'hide': { const [b, c] = s.work.slots, how = b && c ? snap(s.work) : undefined; game.hide(); if (!how || how.silly) { ring = 'uncured'; leaf = 0; break; } scene = { kind: 'trap', bait: thing(b!), shut: thing(c!), end: how.over ? 'got' : how.hurt ? 'dwarf' : 'eaten' }; break; }
    case 'pass': { const m = s.work.mood; game.pass_on(+arg); if (s.won) scene = { kind: 'peace', end: true }; ring = s.work.mood > m ? 'ring' : 'uncured'; leaf = s.mode === 'words' ? wasLeaf : 0; break; }
    case 'name': game.say(arg); scene = { kind: 'name', name: arg, end: !!s.won }; break;
    case 'wait': game.wait(); ring = 'hup'; leaf = wasLeaf; break;
    case 'now': { const w = s.work.scare; game.now(); if (w) scene = { kind: 'fright', thing: thing(w), end: !!s.won }; break; }
    case 'halves': game.halves(); if (s.won) scene = { kind: 'peace', coins: true, end: true }; break;
    case 'do': { const who = game.gate as 'troll' | 'mother', R = s.ready; if (!R) return; game.act(); scene = R.how === 'lift' ? { kind: 'lift', who } : { kind: 'cross', state: R.now.me }; ring = 'cured'; break; }
    case 'uncork': { const p = s.here!; game.uncork(+arg); scene = { kind: 'bottle', place: p, end: !!s.won }; break; }
    case 'barge': game.barge(); break;
    case 'keep': game.keep(); ring = 'charm'; break;
    case 'nest': if (!arg) game.go('nest'); else game.nest(arg); ring = 'voice/caw-' + (1 + Math.floor(Math.random() * 3)); break;
    case 'get': if (game.get(+arg)) ring = 'coins'; leaf = wasLeaf; break;
    case 'poke': if (document.body.classList.contains('acting')) return; tell(onTheRoad(game, true), .05); return;
    case 'answer': game.answer(+arg); ring = s.said?.over ? 'cured' : s.guard?.shut ? 'uncured' : ''; leaf = 1; break;
    case 'hat': game.questions(); break;
    case 'on': if (s.said?.by === 'mother') { game.found(s.said.text + LAST); scene = { kind: 'grab' }; } s.said = undefined; if (!s.won) game.steady(); break;
    case 'buy': if (game.buy(arg as Region)) { say = 'new-' + arg; ring = 'charm'; } leaf = wasLeaf; break;
    case 'haggle': game.haggle(arg as GoodId); ring = 'ring'; leaf = one() ? 1 : 0; break;
    case 'more': game.more(); ring = s.deal?.end === 'off' ? 'uncured' : 'plop'; leaf = wasLeaf; break;
    case 'take': game.take(); ring = 'coins'; leaf = wasLeaf; break;
    case 'deal': s.deal = undefined; leaf = one() ? 1 : 0; break;
    case 'whom': game.meet(+arg); leaf = 1; break;
    case 'serve': { const c = s.coins; served = s.stall.at ?? 0; game.serve(+arg); const h = s.stall.done[served]?.how; ring = h === 'cured' ? 'fanfare' : h === 'half' ? 'fanfare-half' : 'uncured'; if (s.coins > c) sound.play('coins', .7, h === 'cured' ? 2.1 : 1.6); leaf = 1; break; }
    case 'dinner': if (game.dinner()) ring = 'coins'; leaf = wasLeaf; break;
    case 'stay': game.go('hut'); break;
    case 'theme': theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]; document.body.dataset.theme = theme; try { localStorage.setItem('pica-theme', theme); } catch { /* private window */ } leaf = wasLeaf; draw(); return;
    case 'music': case 'effects': sound.toggle(what); leaf = wasLeaf; draw(); return;
    default: leaf = wasLeaf; return;
  }
  if (scene) { save(); const rest = () => finish(); onStage(scene, rest); } else finish();
  function finish() {
  // he is thrown out: first one sees him fly
  if (s.view === 'hurt' && was !== 'hurt' && s.hurt) { save(); sound.play(s.hurt === 'abbey' ? 'bell-laugh' : s.hurt === 'fire' ? 'hup' : s.hurt === 'swamp' ? 'croak-all' : 'stone', .9); tumble(s.hurt, () => { s.view = 'hurt'; leaf = 0; draw(); save(); tally(300); }); return; }
  if (s.won && was === 'road' && !['on', 'poke', 'flip'].includes(what)) leaf = 0;
  if (s.won && was === 'road' && !['on', 'poke', 'flip'].includes(what)) ring = 'triumph';
  const now = game.s.view, moved = ORDER.indexOf(now) - ORDER.indexOf(was), page = leafed || (one() && now !== 'books' ? leaf - wasLeaf : 0);
  const turn = (was === 'title' || now === 'title' ? 0 : moved ? Math.sign(moved) : page) as 0 | 1 | -1;
  if (ring) sound.play(ring, ring.startsWith('voice') ? 1 : ring === 'triumph' || ring === 'fanfare' ? .75 : .6, .12); if (turn) sound.play('page', .5, .08);
  if (['whom', 'serve', 'give', 'pick', 'answer', 'hat', 'on', 'clue', 'use', 'pass'].includes(what)) sound.shut();
  const other = moved || page || what === 'song' || say.startsWith('new-'); if (other) sound.shut();
  save(); draw(turn); if (other) aloud();
  if (what === 'give' && before && !s.said?.kept) {
    const now = stage.querySelector('.crossing')?.innerHTML ?? before, run = () => perform(before, now, arg as Who, turn ? 700 : 150), p = s.said!.bottle!; if (arg !== 'me') return run();
    document.body.classList.add('acting'); const pic = stage.querySelector('.crossing'), st = s.now?.me; if (pic) pic.innerHTML = before; if (st) sound.play(NOISE[st] ?? 'ring', .7, .1);
    strange(feel(p), st === 'unseen' ? 'gone' : st === 'up' || st === 'away' || st === 'backwards' ? 'floats' : st === 'asleep' || st === 'snoring' ? 'nods' : st === 'sunk' ? 'sinks' : 'shakes', run); return;
  }
  snoring(); tally(what === 'serve' ? 2100 : turn ? 1100 : 350); homeward();
  if (what === 'pen') sprinkle(arg); if (shelfWay) for (const e of stage.querySelectorAll(':scope > .book:not(.seal) .grid')) e.classList.add(shelfWay > 0 ? 'from-right' : 'from-left');
  if (what === 'look') { sound.play(isJunk(arg as Item) ? 'plop' : 'thing/' + arg, .6, turn ? .75 : .1); setTimeout(() => fidget(stage, '.touch .toy'), turn ? 750 : 60); }
  const v = s.view, late = turn ? 1.1 : .5;
  if (v === 'road' && !s.ready && ['go', 'arrive', 'on', 'do', 'hat', 'give', 'answer', 'resume', 'use', 'uncork', 'now', 'wait', 'knock', 'hide', 'name'].includes(what)) { if (!(s.said?.over && s.said.by === 'mother')) tell(onTheRoad(game), s.won ? late + 3.4 : late); }
  if (v === 'stall') { if (what === 'whom') tell(atTheStall(game), .15); if (what === 'serve') tell(afterwards(game, served), 3); }
  if (a === 'say:sea') trick(stage, sound, 'serpent-tongue', .8); if (a === 'say:ship') sound.play('ship', .5, .1);
  }
}

addEventListener('click', e => { const b = (e.target as Element).closest<HTMLButtonElement>('[data-act]'); if (b && !b.disabled) act(b.dataset.act!); });
for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => sound.start());
// a frame round a button is for those who find their way with the keyboard
addEventListener('keydown', e => { if (e.key === 'Tab') document.body.classList.add('keys'); }); addEventListener('pointerdown', () => document.body.classList.remove('keys'));
document.addEventListener('visibilitychange', () => sound.hidden(document.hidden));
// a window that is made narrow has another number of pages
let slim = one();
addEventListener('resize', () => { fit(); if (one() !== slim) { slim = one(); if (!document.body.classList.contains('moving')) { leaf = 0; draw(); } } });
fit(); draw(); awake(stage, sound); epigraph(stage, sound);
// every picture is unpacked ahead, so that no page turns up empty
declare const ART: string[];
const ahead = ART.map(n => { const i = new Image(); i.src = './art/' + n; return i; });
addEventListener('load', () => { for (const i of ahead) void i.decode().catch(() => {}); });

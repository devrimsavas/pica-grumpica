import './style.css';
import { Game, type Food, type Save, type View } from './game';
import { NAV, spread } from './pages';
import { Sound } from './sound';
import { stopTurn, turnLeaf } from './turn';
import type { BookId, ThingId, Word } from './words';

const KEY = 'pica-grumpica-1', stage = document.getElementById('stage')!, sound = new Sound();
const load = (): Save | undefined => { try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return s?.v === 1 ? s : undefined; } catch { return undefined; } };
const save = () => { if (game.s.view !== 'letter') try { localStorage.setItem(KEY, JSON.stringify(game.s)); } catch { /* private window */ } };
let game = new Game(), stored = load();
/** An upright phone shows one page of the two. */
let leaf: 0 | 1 = 0;
const one = () => innerWidth < innerHeight;
const still = matchMedia('(prefers-reduced-motion: reduce)');

function fit() {
  const o = one(), w = o ? 750 : 1500, h = o ? 1200 : 1070, k = Math.min(innerWidth / w, innerHeight / h);
  document.body.classList.toggle('one', o);
  stage.style.cssText = `width:${w}px;height:${h}px;transform:translate(${(innerWidth - w * k) / 2}px,${(innerHeight - h * k) / 2}px) scale(${k})`;
}

/** What waits on the other page, for phones. */
const NEXT: Partial<Record<View, string>> = { letter: 'read on', hut: 'feed the magpie', catch: 'on the table', songs: 'what is she singing?', pot: 'put things in', drink: 'what I learned', bridge: 'my bottles' };
const ORDER: View[] = ['letter', 'hut', 'catch', 'thing', 'songs', 'books', 'pot', 'drink', 'bridge', 'over'];
function draw(turn: 0 | 1 | -1 = 0) {
  const old = stage.querySelector<HTMLElement>(':scope > .book'); stopTurn();
  const p = spread(game, !!stored), v = game.s.view;
  document.body.classList.toggle('second', leaf === 1);
  const nav = p.nav ? `<nav>${NAV.map(([to, name, on]) => `<button data-act="go:${to}" class="${on.includes(v) ? 'on' : ''}" ${on.includes(v) ? 'aria-current="page"' : ''}>${name}</button>`).join('')}</nav>` : '';
  stage.innerHTML = `<div class="book v-${v} ${p.gold ? 'golden' : ''}"><section class="page l ${leaf ? 'off' : ''}">${p.left}</section><section class="page r ${leaf ? '' : 'off'}">${p.right}</section></div>
    <button class="flip" data-act="flip">${leaf ? '◂ back a page' : (NEXT[v] ?? 'turn the page') + ' ▸'}</button>${nav}
    <div class="snd"><button data-act="music" aria-pressed="${sound.music}">music ${sound.music ? 'on' : 'off'}</button><button data-act="effects" aria-pressed="${sound.effects}">sounds ${sound.effects ? 'on' : 'off'}</button></div>`;
  const next = stage.querySelector<HTMLElement>('.book')!;
  if (turn && old && !still.matches) { old.style.visibility = 'hidden'; stage.append(old); turnLeaf(stage, old, next, turn, one()); old.remove(); }
  sound.scene(v === 'pot' || v === 'drink' ? 'cauldron-dance' : 'candle-hours', v === 'pot' ? 'fire' : '', v === 'songs');
}

function act(a: string) {
  const [what, arg] = a.split(':'), s = game.s, was = s.view, wasLeaf = leaf, tasted = s.tasted; let ring = '';
  leaf = 0;
  switch (what) {
    case 'fresh': game = new Game(); game.go('hut'); stored = undefined; ring = 'book'; break;
    case 'resume': if (stored) game = new Game(stored); ring = 'book'; break;
    case 'go': game.go(arg as View); if (arg === 'pot' && one() && s.pot.length < 2) leaf = 1; break;
    case 'flip': leaf = wasLeaf ? 0 : 1; break;
    case 'feed': game.feed(arg as Food); ring = 'charm'; break;
    case 'sleep': game.sleep(); ring = Math.random() < .5 ? 'owl-1' : 'owl-2'; break;
    case 'look': s.open = arg as ThingId; game.go('thing'); leaf = 1; break;
    case 'song': s.open = arg as ThingId; game.go('songs'); ring = 'note-honey'; break;
    case 'read': s.book = arg as BookId; game.go('books'); break;
    case 'pen': { const t = s.open && s.seen.includes(s.open) && (s.view !== 'songs' || game.songs.includes(s.open)) ? s.open : s.view === 'songs' ? game.songs[0] : s.seen[0]; game.pencil(t, arg as Word); leaf = wasLeaf; ring = 'coin'; break; }
    case 'put': { const n = s.pot.length; game.put(arg as ThingId); leaf = wasLeaf && s.pot.length === 2 && n === 1 ? 0 : wasLeaf; ring = 'knock'; break; }
    case 'brew': game.brew(); if (s.tasted !== tasted) ring = s.tasted!.news.length ? 'cured' : s.tasted!.potion ? 'ring' : 'uncured'; break;
    case 'cross': game.cross(+arg); ring = game.done ? 'cured' : 'uncured'; if (game.done) game.s.view = 'over'; break;
    case 'stay': s.troll = undefined; game.go('hut'); break;
    case 'music': case 'effects': sound.toggle(what); leaf = wasLeaf; draw(); return;
    default: leaf = wasLeaf; return;
  }
  const now = game.s.view, moved = ORDER.indexOf(now) - ORDER.indexOf(was), page = one() ? leaf - wasLeaf : 0;
  const turn = (moved ? Math.sign(moved) : page) as 0 | 1 | -1;
  if (ring) sound.play(ring, .6); if (turn) sound.play('page', .5);
  save(); draw(turn);
}

addEventListener('click', e => { const b = (e.target as Element).closest<HTMLButtonElement>('[data-act]'); if (b && !b.disabled) act(b.dataset.act!); });
for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => sound.start());
document.addEventListener('visibilitychange', () => sound.hidden(document.hidden));
addEventListener('resize', () => { fit(); });
fit(); draw();

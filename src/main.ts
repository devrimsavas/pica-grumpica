import './style.css';
import { Game, type Food, type Save, type View } from './game';
import { NAV, spread } from './pages';
import { Sound } from './sound';
import { stopTurn, turnLeaf } from './turn';
import type { BookId, ThingId, Word } from './words';

/** Pages that do not belong to a game in progress. */
const OUTSIDE: View[] = ['title', 'how', 'letter'];
const KEY = 'pica-grumpica-1', stage = document.getElementById('stage')!, sound = new Sound();
const load = (): Save | undefined => { try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return s?.v === 1 ? s : undefined; } catch { return undefined; } };
const save = () => { if (!OUTSIDE.includes(game.s.view)) try { localStorage.setItem(KEY, JSON.stringify(game.s)); } catch { /* private window */ } };
let game = new Game(), stored = load();
/** An upright phone shows one page of the two. */
let leaf: 0 | 1 = 0;
/** The place on the big map that was touched last. */
let say = '';
const one = () => innerWidth < innerHeight;
const still = matchMedia('(prefers-reduced-motion: reduce)');

function fit() {
  const o = one(), w = o ? 750 : 1500, h = o ? 1200 : 1070, k = Math.min(innerWidth / w, innerHeight / h);
  document.body.classList.toggle('one', o);
  stage.style.cssText = `width:${w}px;height:${h}px;transform:translate(${(innerWidth - w * k) / 2}px,${(innerHeight - h * k) / 2}px) scale(${k})`;
}

/** What waits on the other page, for phones. */
const NEXT: Partial<Record<View, string>> = { how: 'read on', letter: 'read on', map: 'under the clouds', hut: 'feed the magpie', catch: 'on the table', songs: 'what is she singing?', pot: 'put things in', drink: 'what I learned', bridge: 'my bottles' };
const ORDER: View[] = ['title', 'how', 'letter', 'map', 'hut', 'catch', 'thing', 'songs', 'books', 'pot', 'drink', 'bridge', 'over'];
function draw(turn: 0 | 1 | -1 = 0) {
  const old = stage.querySelector<HTMLElement>(':scope > .book'); stopTurn();
  const p = spread(game, !!stored, say), v = game.s.view;
  document.body.classList.toggle('second', leaf === 1); document.body.classList.toggle('cover', v === 'title');
  const nav = p.nav ? `<nav>${NAV.map(([to, name, on]) => `<button data-act="go:${to}" class="${on.includes(v) ? 'on' : ''}" ${on.includes(v) ? 'aria-current="page"' : ''}>${name}</button>`).join('')}</nav>` : '';
  stage.innerHTML = `<div class="book v-${v} ${p.gold ? 'golden' : ''}">${p.wide ?? `<section class="page l ${leaf ? 'off' : ''}">${p.left}</section><section class="page r ${leaf ? '' : 'off'}">${p.right}</section>`}</div>
    <button class="flip" data-act="flip" ${p.wide ? 'hidden' : ''}>${leaf ? '◂ back a page' : (NEXT[v] ?? 'turn the page') + ' ▸'}</button>${nav}
    <div class="snd">${v === 'title' ? '' : '<button data-act="go:title">cover</button>'}<button data-act="music" aria-pressed="${sound.music}">music ${sound.music ? 'on' : 'off'}</button><button data-act="effects" aria-pressed="${sound.effects}">sounds ${sound.effects ? 'on' : 'off'}</button></div>`;
  const next = stage.querySelector<HTMLElement>('.book')!;
  if (turn && old && !still.matches) { old.style.visibility = 'hidden'; stage.append(old); turnLeaf(stage, old, next, turn, one()); old.remove(); }
  sound.scene(v === 'pot' || v === 'drink' ? 'cauldron-dance' : 'candle-hours', v === 'pot' ? 'fire' : '', v === 'songs');
}

function act(a: string) {
  const [what, arg = ''] = a.split(':'), s = game.s, was = s.view, wasLeaf = leaf, tasted = s.tasted; let ring = '';
  leaf = 0; sound.play('wood-' + (1 + Math.floor(Math.random() * 3)), .9);
  if (what !== 'say') say = '';
  switch (what) {
    case 'fresh': game = new Game(); game.go('letter'); ring = 'book'; break;
    case 'resume': if (stored) game = new Game(stored); ring = 'book'; break;
    case 'say': say = arg; leaf = wasLeaf; break;
    case 'go': if (arg === 'title') stored = load(); game.go(arg as View); if (arg === 'pot' && one() && s.pot.length < 2) leaf = 1; break;
    case 'flip': leaf = wasLeaf ? 0 : 1; break;
    case 'feed': game.feed(arg as Food); ring = 'charm'; break;
    case 'sleep': game.sleep(); ring = Math.random() < .5 ? 'owl-1' : 'owl-2'; break;
    case 'look': s.open = arg as ThingId; game.go('thing'); leaf = 1; break;
    case 'song': s.open = arg as ThingId; game.go('songs'); ring = 'note-honey'; break;
    case 'read': s.book = arg as BookId; game.go('books'); break;
    case 'pen': { const t = s.open && s.seen.includes(s.open) && (s.view !== 'songs' || game.songs.includes(s.open)) ? s.open : s.view === 'songs' ? game.songs[0] : s.seen[0]; game.pencil(t, arg as Word); leaf = wasLeaf; break; }
    case 'put': { const n = s.pot.length; game.put(arg as ThingId); leaf = wasLeaf && s.pot.length === 2 && n === 1 ? 0 : wasLeaf; break; }
    case 'brew': game.brew(); if (s.tasted !== tasted) ring = s.tasted!.news.length ? 'cured' : s.tasted!.potion ? 'ring' : 'uncured'; break;
    case 'cross': game.cross(+arg); ring = game.done ? 'cured' : 'uncured'; if (game.done) game.s.view = 'over'; break;
    case 'stay': s.troll = undefined; game.go('hut'); break;
    case 'music': case 'effects': sound.toggle(what); leaf = wasLeaf; draw(); return;
    default: leaf = wasLeaf; return;
  }
  const now = game.s.view, moved = ORDER.indexOf(now) - ORDER.indexOf(was), page = one() ? leaf - wasLeaf : 0;
  const turn = (was === 'title' || now === 'title' ? 0 : moved ? Math.sign(moved) : page) as 0 | 1 | -1;
  if (ring) sound.play(ring, .6, .12); if (turn) sound.play('page', .5, .08);
  save(); draw(turn);
}

addEventListener('click', e => { const b = (e.target as Element).closest<HTMLButtonElement>('[data-act]'); if (b && !b.disabled) act(b.dataset.act!); });
for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => sound.start());
document.addEventListener('visibilitychange', () => sound.hidden(document.hidden));
addEventListener('resize', () => { fit(); });
fit(); draw();

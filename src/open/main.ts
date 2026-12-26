import './open.css';
import { Sound, type Tune } from '../sound';
import { SONGS } from '../words';
import { fresh, HERE, LABEL, LIES, NAME, Open, THINGS, WAYS, WORD, type Out, type Place, type Save, type State, type Thing, type Who } from './rules';

const KEY = 'pica-open-1', stage = document.getElementById('stage')!, sound = new Sound();
const load = (): Save => { try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return s ? { ...fresh(), ...s } : fresh(); } catch { return fresh(); } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(g.s)); } catch { /* private window */ } };
let g = new Open(load());

/** What the hand holds: a thing, a bottle, or the money. */
type Held = { kind: 'thing'; t: Thing } | { kind: 'bottle'; i: number } | { kind: 'money' } | undefined;
let held: Held, line = '', busy = false;
const phone = () => innerHeight > innerWidth;
function fit() { const o = phone(), w = o ? 750 : 1500, h = o ? 1290 : 1070, k = Math.min(innerWidth / w, innerHeight / h); document.body.classList.toggle('one', o); stage.style.cssText = `width:${w}px;height:${h}px;transform:translate(${(innerWidth - w * k) / 2}px,${(innerHeight - h * k) / 2}px) scale(${k})`; }

/** Where everybody stands: middle, foot and height, in the units of a picture of 600 by 440. `ratio` is width by height. */
const STAND: Record<Who, [x: number, y: number, h: number, ratio: number]> = {
  mother: [206, 302, 202, 350 / 366], troll: [330, 304, 214, 316 / 336], span: [300, 420, 190, 600 / 190], doctor: [548, 434, 156, 416 / 704], pica: [474, 436, 74, .62],
  seller: [70, 316, 116, 220 / 222], innkeeper: [182, 312, 112, 1], bride: [282, 316, 124, 160 / 216], watchman: [376, 312, 122, 170 / 216], sailor: [62, 432, 126, 170 / 200], miller: [178, 432, 124, 176 / 206], creditor: [290, 434, 146, 160 / 232], debtor: [390, 430, 142, 140 / 232],
  abbot: [170, 424, 132, 276 / 158], dwarf: [250, 418, 212, 176 / 242],
};
const FAR: Partial<Record<Who, number>> = { doctor: 1, pica: 1 };
const THING_AT: Record<Thing, [x: number, y: number, size: number]> = { rope: [98, 104, 92], glasses: [424, 200, 58], candle: [476, 184, 66], nightcap: [112, 316, 62], tooth: [520, 268, 78], feather: [92, 214, 70], comb: [244, 366, 62], boot: [372, 390, 74] };
const SCENE: Record<Place, { back: string; name: string; tune: Tune; noise: Parameters<Sound['scene']>[1]; first: string }> = {
  bridge: { back: 'river', name: 'The Bridge', tune: 'pica-troll', noise: '', first: 'The road east goes over this bridge. So does nobody else, at the moment.' }, fair: { back: 'square', name: 'The Fair', tune: 'pica-fair', noise: 'fair', first: 'Everybody here has a problem. Some of them have money.' },
  abbey: { back: 'cell', name: 'The Abbey', tune: 'pica-theme', noise: '', first: 'The abbot is asleep. His things are lying about. Pica looks at them, and then at you.' }, quarry: { back: 'pit', name: 'The Troll Quarry', tune: 'pica-pot', noise: '', first: 'It is dark, and it is deep. Somebody here has a very good beard.' },
};
const VOICE: Partial<Record<Who, (string | undefined)[]>> = { troll: ['troll-rule', 'troll-tired'], mother: [undefined, undefined, 'mother-straight'], bride: ['buyer-bride'], innkeeper: ['buyer-innkeeper'], watchman: ['buyer-watchman'], sailor: ['buyer-sailor'], miller: ['buyer-miller'], debtor: ['buyer-pillar'], seller: ['seller-pie', undefined, 'seller-shoes'], pica: ['hungry', 'thank'] };
const FACE: Partial<Record<Who, 1>> = { span: 1, doctor: 1, pica: 1 };
const art = (n: string) => `./art/${n}.webp`, img = (n: string, c = '', alt = '') => `<img class="${c}" src="${art(n)}" alt="${alt}" draggable="false">`;
const icon = (d: string) => `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

// ---------------------------------------------------------------- the places
const eyes = (s?: State) => (s === 'sleep long' || s === 'sleep much' ? 'shut' : s === 'see not' ? 'blind' : 'open');
function face(w: Who) {
  if (w === 'span') return 'open-span'; if (w === 'doctor') return 'open-doctor'; if (w === 'pica') return 'pica'; const s = g.s.state[w];
  return w === 'abbot' ? `open-abbot${g.s.have.includes('nightcap') ? '' : '-cap'}-${s ? eyes(s) : 'shut'}` : `open-${w}-${eyes(s)}`;
}
const FX = (s: State) => (s === 'sleep long' || s === 'sleep much' ? '<i class="z">Z</i><i class="z b">z</i><i class="z c">Z</i>' : s === 'fly much' || s === 'fly backwards' ? img('open-wings', 'fx wings') : s === 'lift much' ? img('open-boulder', 'fx boulder') : s === 'lift long' ? img('open-sacks', 'fx sacks') : s.startsWith('see') && s !== 'see not' ? img('open-rays', 'fx rays') : s === 'lift backwards' ? img('open-hole', 'fx hole') : s === 'capped' ? img('thing-nightcap', 'fx cap') : s === 'busy' ? img('thing-tooth', 'fx held') : s === 'combing' ? img('thing-comb', 'fx held comb') : s === 'soup' ? '<i class="burp">burp</i>' : '');
const people = (p: Place): Who[] => [...HERE[p], 'pica', 'doctor'];
/** Dress everybody according to what has become of them. The elements stay, so that one sees it happen. */
function dress() {
  for (const e of stage.querySelectorAll<HTMLElement>('.who')) {
    const w = e.dataset.w as Who, s = g.s.state[w], c = `who w-${w} ${s ? 's-' + s.replace(' ', '-') : ''} ${g.s.state.span === 'lift backwards' ? 'low' : ''} ${rising() && (w === 'troll' || w === 'mother') ? 'risen' : ''} ${w === 'doctor' || w === 'pica' ? 'us' : ''}`; if (e.className.trim() !== c.trim()) e.className = c;
    const i = e.querySelector<HTMLImageElement>('.body img')!, src = art(face(w)); if (i.getAttribute('src') !== src) i.src = src;
    const f = e.querySelector<HTMLElement>('.more')!; if (f.dataset.s !== (s ?? '')) { f.dataset.s = s ?? ''; f.innerHTML = s ? FX(s) : ''; } e.setAttribute('aria-label', NAME[w].N);
  }
  for (const e of stage.querySelectorAll<HTMLElement>('.lies')) e.hidden = g.s.have.includes(e.dataset.take as Thing);
  stage.querySelector('.scene')?.classList.toggle('dark', g.s.state.doctor === 'see not'); stage.querySelector('.scene')?.classList.toggle('old', g.s.state.doctor === 'see backwards');
  const go = stage.querySelector<HTMLElement>('.cross'); if (go) go.hidden = !g.way || g.s.place !== 'bridge';
}
const rising = () => { const s = g.s.state.span; return s === 'lift much' || (!!s?.startsWith('fly') && s !== 'fly not'); };
function scene(p: Place) {
  const at = ([x, y, h, r]: number[]) => `left:${(x - (h * r) / 2) / 6}%;top:${(y - h) / 4.4}%;width:${(h * r) / 6}%;height:${h / 4.4}%`;
  return `<div class="scene p-${p}">${img('open-' + SCENE[p].back, 'back')}${people(p).map(w => `<button class="who" data-w="${w}" style="${at(STAND[w])};z-index:${w === 'span' ? 1 : FAR[w] ? 6 : Math.round(STAND[w][1] / 100)}"><span class="clip"><span class="body"><img alt="" draggable="false"></span></span><span class="more"></span></button>`).join('')}
    ${LIES[p].map(t => { const [x, y, z] = THING_AT[t]; return `<button class="lies l-${t}" data-take="${t}" aria-label="Take it" style="left:${(x - z / 2) / 6}%;top:${(y - z / 2) / 4.4}%;width:${z / 6}%">${img('thing-' + t)}</button>`; }).join('')}<b class="sign">${SCENE[p].name}</b><button class="cross" data-act="cross" hidden>Cross the bridge</button></div>`;
}
/** The map. Everything on it is as you left it. */
const SPOT: [to: string, x: number, y: number, w: number, h: number, name: string][] = [['hut', 515, 330, 150, 130, 'Our hut: go to bed'], ['abbey', 330, 440, 190, 170, 'The abbey'], ['quarry', 600, 490, 180, 150, 'The troll quarry'], ['bridge', 742, 395, 150, 130, 'The bridge'], ['fair', 640, 690, 190, 170, 'The fair'], ['town', 440, 670, 190, 150, 'The Town of Forks']];
function map() {
  const s = g.s.state, pct = (x: number, y: number, w: number, h: number) => `left:${(x - w / 2 - 56) / 8.73}%;top:${(y - h / 2 - 140) / 6.4}%;width:${w / 8.73}%;height:${h / 6.4}%`, small = (w: Who, x: number, y: number, h: number) => (g.gone(w) ? '' : `<span class="mini ${eyes(s[w]) === 'shut' ? 'down' : ''} ${rising() || s[w]?.startsWith('fly') && s[w] !== 'fly not' ? 'up' : ''}" style="${pct(x, y, h, h)}">${img(face(w))}</span>`);
  return `<div class="scene chart"><div class="sheet">${img('open-chart', 'back', 'The map')}${small('mother', 724, 366, 44)}${small('troll', 750, 366, 50)}${SPOT.map(([to, x, y, w, h, n]) => `<button class="spot" data-act="to:${to}" aria-label="${n}" title="${n}" style="${pct(x, y, w, h)}"></button>`).join('')}</div></div>`;
}

// ---------------------------------------------------------------- what I have
const tag = (t: Thing) => (g.s.words.includes(t) ? WORD[t] : '');
function hint(): string {
  if (!held) return line || (g.s.place ? 'Touch anybody. Touch anything.' : 'Where to?');
  if (held.kind === 'money') return 'Touch somebody: it is for him.';
  if (held.kind === 'thing') return 'Put it into the pot. Or touch somebody: it is a present.';
  const [name, does] = LABEL[g.s.bottles[held.i].potion]; return g.knows(held.i) ? `<i>${name}.</i> Whoever drinks it ${does}. Touch somebody, or yourself.` : 'I do not know what this does. Whoever drinks it will. Touch somebody, or yourself.';
}
function bag() {
  const s = g.s, on = (k: string, v?: unknown) => (held?.kind === k && (k === 'money' || (held.kind === 'thing' ? held.t === v : held.kind === 'bottle' && held.i === v)) ? 'on' : '');
  const things = THINGS.map(t => (s.have.includes(t) ? `<button class="thing ${on('thing', t)} ${s.pot.includes(t) ? 'in' : ''}" data-act="thing:${t}" aria-label="${t}">${img('thing-' + t)}<span>${tag(t)}</span></button>` : '<span class="thing none"></span>')).join('');
  const slot = (i: number) => (s.pot[i] ? `<button class="slot full" data-act="out:${s.pot[i]}">${img('thing-' + s.pot[i])}</button>` : '<span class="slot"></span>');
  const bottles = s.bottles.map((b, i) => { const k = g.knows(i); return `<button class="bottle ${on('bottle', i)} ${k ? 'known' : ''}" data-act="bottle:${i}">${img('bottle')}<span class="of">${b.of.map(t => img('thing-' + t)).join('')}</span><b>${k ? LABEL[b.potion][0] : '?'}</b><i>${k ? LABEL[b.potion][1] : 'nobody has tried it'}</i><em>${'●'.repeat(b.left)}${'○'.repeat(3 - b.left)}</em></button>`; }).join('');
  const t = held?.kind === 'thing' ? held.t : undefined, song = t && SONGS[t];
  return `<div class="things">${things}</div><div class="deeds">${t ? `<button class="deed red" data-act="pot:${t}">Into the pot</button>${song ? `<button class="deed" data-act="song:${t}">What did she sing?</button>` : ''}` : ''}</div>
    <div class="pot ${s.pot.length === 2 ? 'ready' : ''}">${slot(0)}<button class="kettle" data-act="${t && !s.pot.includes(t) ? 'pot:' + t : 'boil'}" aria-label="The pot">${img('seal-pot')}</button>${slot(1)}<button class="deed red boil" data-act="boil" ${s.pot.length === 2 ? '' : 'disabled'}>Boil it</button></div>
    <div class="bottles">${bottles || '<p class="empty">Two things make a bottle. A bottle is enough for three.</p>'}</div>`;
}
function bar() { return `<button class="purse ${held?.kind === 'money' ? 'on' : ''}" data-act="money" aria-label="Money">${img('open-bag')}<b>${g.s.coins}</b></button><p class="told"><b>Get across the bridge</b>${hint()}</p><div class="keys">${g.s.place ? '<button class="deed" data-act="map">The map</button>' : ''}<div><button class="ic ${sound.music ? '' : 'off'}" data-act="music" aria-label="Music">${icon('<path d="M22 48V16l26-6v32"/><circle cx="16" cy="48" r="7"/><circle cx="42" cy="42" r="7"/>')}</button><button class="ic ${sound.effects ? '' : 'off'}" data-act="effects" aria-label="Sounds">${icon('<path d="M12 46h40c-6-6-6-10-6-20a14 14 0 0 0-28 0c0 10 0 14-6 20zM27 54q5 5 10 0"/>')}</button><button class="ic" data-act="anew" aria-label="Begin again">${icon('<path d="M50 32a18 18 0 1 1-6-13M46 8v13H33"/>')}</button></div></div>`; }

function panels() { stage.querySelector('.bag')!.innerHTML = bag(); stage.querySelector('.bar')!.innerHTML = bar(); const c = held?.kind; document.body.dataset.held = c ?? ''; const f = stage.querySelector<HTMLElement>('.inhand')!; f.innerHTML = !held ? '' : held.kind === 'thing' ? img('thing-' + held.t) : held.kind === 'money' ? img('open-bag') : img('bottle'); }
function draw() {
  const p = g.s.place; stage.innerHTML = `${p ? scene(p) : map()}<div class="bar"></div><div class="bag"></div><div class="inhand" aria-hidden="true"></div>`; if (p) dress(); panels();
  sound.scene(p ? SCENE[p].tune : 'pica-road', p ? SCENE[p].noise : 'sea'); document.documentElement.style.setProperty('--t', (performance.now() / -1000).toFixed(2) + 's');
}

// ---------------------------------------------------------------- doing
let quiet = 0;
function say(w: Who, text: string, voice?: string) {
  const e = stage.querySelector<HTMLElement>(`.who[data-w="${w}"]`), sc = stage.querySelector<HTMLElement>('.scene'); sc?.querySelector('.says')?.remove(); clearTimeout(quiet); if (!e || !sc) return;
  const [x, y, h] = STAND[w], up = g.s.state[w] === 'fly much' || g.s.state[w] === 'fly backwards' || (rising() && (w === 'troll' || w === 'mother')), p = document.createElement('p'); p.className = 'says'; p.textContent = text; p.style.left = Math.min(74, Math.max(26, x / 6)) + '%'; p.style.top = up ? '46%' : Math.max(3, (y - h - 6) / 4.4 - 9) + '%'; sc.append(p);
  const end = () => { p.remove(); e.classList.remove('talks'); }; e.classList.add('talks'); quiet = window.setTimeout(end, 1900 + text.length * 60); if (voice && sound.effects) void sound.speak(voice, .05, () => e.classList.remove('talks')); else sound.shut();
}
const hush = () => { clearTimeout(quiet); stage.querySelector('.says')?.remove(); stage.querySelector('.talks')?.classList.remove('talks'); sound.shut(); };
const told = (t: string) => { line = t; };
const NOISE: Partial<Record<State, string>> = { 'sleep long': 'thing/nightcap', 'sleep much': 'thing/nightcap', 'see not': 'thing/candle', 'fly long': 'thing/feather', 'fly much': 'thing/feather', 'fly backwards': 'thing/feather', 'lift much': 'thing/tooth', 'lift long': 'thing/tooth', 'lift backwards': 'plop', soup: 'raspberry', busy: 'thing/tooth', combing: 'thing/comb', capped: 'thing/nightcap', 'lift not': 'thing/boot', 'fly not': 'thing/boot', 'see long': 'thing/glasses', 'see much': 'thing/glasses', 'see backwards': 'thing/clock' };
const wood = () => sound.play('wood-' + (1 + Math.floor(Math.random() * 3)), .5);
function after(o: Out, w: Who) {
  hush(); told(o.text); if (!o.kept) { held = undefined; const s = g.s.state[w]; if (s) sound.play(NOISE[s] ?? 'plop', .8, .15); } else { const e = stage.querySelector(`.who[data-w="${w}"]`); e?.classList.add('no'); setTimeout(() => e?.classList.remove('no'), 500); }
  if (o.coins) { sound.play('coins', .9, .5); const c = stage.querySelector('.scene'), b = document.createElement('b'); b.className = 'won'; b.textContent = '+' + o.coins; b.style.left = STAND[w][0] / 6 + '%'; c?.append(b); setTimeout(() => b.remove(), 1800); }
  if (o.map) { dress(); const d = stage.querySelector('.w-doctor'); d?.classList.add('s-fly-long'); busy = true; setTimeout(() => { busy = false; g.s.place = undefined; draw(); save(); }, 1500); panels(); return; }
  if (o.night) { night(() => { dress(); panels(); }); return; } dress(); panels();
}
function night(then: () => void) { const n = document.createElement('div'); n.className = 'night'; n.innerHTML = '<b>Zzz</b>'; stage.append(n); busy = true; sound.play('owl-1', .5, .4); setTimeout(then, 1100); setTimeout(() => { n.remove(); busy = false; }, 2300); }
/** Pica fetches it. One sees where from. */
function fetch_(t: Thing) {
  const o = g.take(t), e = stage.querySelector<HTMLElement>(`.lies[data-take="${t}"]`), p = stage.querySelector<HTMLElement>('.w-pica'); if (o.kept || !e || !p) { after(o, 'pica'); if (o.text.includes('“')) say('pica', o.text.split('“')[1].split('”')[0].replace(/,$/, '.')); return; }
  busy = true; sound.play('voice/caw-' + (1 + Math.floor(Math.random() * 3)), 1); const f = document.createElement('div'), sc = stage.querySelector('.scene')!, [x, y] = THING_AT[t]; f.className = 'flight'; f.innerHTML = img('fly') + img('thing-' + t, 'loot'); f.style.setProperty('--x', x / 6 + '%'); f.style.setProperty('--y', y / 4.4 + '%'); sc.append(f); p.classList.add('out');
  setTimeout(() => { e.hidden = true; f.classList.add('laden'); sound.play('thing/' + t, .7); dress(); if (t === 'nightcap' && g.s.state.abbot === 'awake') say('abbot', 'Thief! My cap! I saw a beak!'); }, 900); setTimeout(() => { f.remove(); p.classList.remove('out'); busy = false; told(o.text); panels(); }, 1900);
}
function touch(w: Who) {
  if (held?.kind === 'bottle') { const o = g.give(held.i, w); after(o, w); if (o.kept && w === 'mother') say(w, 'I do not drink out of strange bottles, dear. You first.'); else if (!o.kept && !o.night && !g.gone(w) && w !== 'span' && w !== 'doctor') setTimeout(() => { const s = g.s.state[w]; if (s && s !== 'sleep long' && s !== 'sleep much' && !g.s.helped.includes(w)) say(w, g.touch(w).say); }, 1300); return; }
  if (held?.kind === 'thing') { after(g.present(held.t, w), w); return; } if (held?.kind === 'money') { after(g.pay(w), w); return; }
  if (g.gone(w)) return; const r = g.touch(w); told(''); say(w, r.say, r.now ? undefined : VOICE[w]?.[r.n]); dress(); panels();
}
function card(html: string, c = '') { stage.querySelector('.card')?.remove(); const d = document.createElement('div'); d.className = 'card ' + c; d.innerHTML = `<div>${html}</div>`; stage.append(d); }
function act(a: string) {
  if (busy) return; const [what, arg] = a.split(':'), t = arg as Thing; wood();
  switch (what) {
    case 'map': g.s.place = undefined; held = undefined; told(''); sound.shut(); draw(); break;
    case 'to': held = undefined; if (arg === 'hut') { const o = g.sleep(); told(o.text); night(draw); break; } if (arg === 'town') { told('The gate is shut. They threw us out yesterday. They still have the forks.'); panels(); break; } g.s.place = arg as Place; told(SCENE[g.s.place].first); draw(); break;
    case 'thing': held = held?.kind === 'thing' && held.t === t ? undefined : { kind: 'thing', t }; if (held) sound.play('thing/' + t, .5, .05); told(''); panels(); break;
    case 'bottle': held = held?.kind === 'bottle' && held.i === +arg ? undefined : { kind: 'bottle', i: +arg }; told(''); panels(); break;
    case 'money': held = held?.kind === 'money' ? undefined : { kind: 'money' }; told(''); panels(); break;
    case 'pot': if (g.s.pot.length < 2 && !g.s.pot.includes(t)) { g.put(t); sound.play('plop', .7, .1); } held = undefined; told(g.s.pot.length === 2 ? '' : 'One more.'); panels(); break;
    case 'out': g.put(t); panels(); break;
    case 'boil': { const i = g.boil(); if (i < 0) { told('Two things go into it.'); panels(); break; } held = { kind: 'bottle', i }; sound.play('cured', .4, .1); panels(); break; }
    case 'song': { const S = SONGS[t]!, k = g.s.words.includes(t); card(`${img(`song-${t}-${k ? 1 : 0}`)}<p class="verse">${S.verse.join('<br>')}</p><p class="told">${k ? S.after : S.before}</p><button class="deed red" data-act="shut">Enough</button>`, 'song'); void sound.speak('song-' + t, .3); break; }
    case 'shut': sound.shut(); stage.querySelector('.card')?.remove(); break;
    case 'cross': { const w = g.cross()!, n = g.s.ways.length, all = Object.keys(WAYS).length; sound.play('cured', .7); sound.scene('pica-feast', ''); card(`<h1>You are across.</h1><p>${WAYS[w]}</p><p class="told">${n === 1 ? 'That is one way to do it.' : `That is the ${['', '', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][n]} way you have found.`} There are ${['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'][all - n]} more.</p><p class="dots">${'●'.repeat(n)}${'○'.repeat(all - n)}</p><div class="row"><button class="deed red" data-act="back">Go back, and try something else</button></div>`, 'done'); break; }
    case 'back': g.back(); told('The next morning. Everybody is back on the bridge.'); held = undefined; g.s.place = 'bridge'; draw(); break;
    case 'anew': card('<h1>Begin again?</h1><p>Everything will be back where Pica stole it.</p><div class="row"><button class="deed" data-act="shut">No</button><button class="deed red" data-act="fresh">Yes</button></div>'); break;
    case 'fresh': g = new Open(); held = undefined; told(''); draw(); break;
    case 'music': case 'effects': sound.toggle(what); panels(); break;
  }
  save();
}
stage.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-act],[data-w],[data-take]'); if (!b) { if (held) { held = undefined; panels(); } return; } if (busy) return;
  if (b.dataset.act) act(b.dataset.act); else if (stage.querySelector('.card')) return; else { if (b.dataset.w) touch(b.dataset.w as Who); else fetch_(b.dataset.take as Thing); save(); }
});
addEventListener('pointermove', e => { const f = stage.querySelector<HTMLElement>('.inhand'), r = stage.getBoundingClientRect(), k = r.width / stage.offsetWidth; if (f) f.style.transform = `translate(${(e.clientX - r.left) / k}px,${(e.clientY - r.top) / k}px)`; });
addEventListener('pointerdown', () => sound.start(), true); addEventListener('keydown', e => { sound.start(); if (e.key === 'Escape') { if (stage.querySelector('.card')) act('shut'); else { held = undefined; panels(); } } }); addEventListener('resize', fit); document.addEventListener('visibilitychange', () => sound.hidden(document.hidden));
fit(); draw();
for (const n of [...Object.keys(NAME).filter(w => !FACE[w as Who] && w !== 'abbot').flatMap(w => ['open', 'shut', 'blind'].map(f => `open-${w}-${f}`)), 'open-abbot-open', 'open-abbot-shut', 'open-abbot-cap-shut', 'open-wings', 'open-boulder', 'open-sacks', 'open-rays', 'open-hole', 'open-river', 'open-span', 'open-square', 'open-cell', 'open-pit', 'fly']) new Image().src = art(n);

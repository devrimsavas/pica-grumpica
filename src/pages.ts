import { effect, type Keeper, type State, type Who } from './bridge';
import LIVE from './live.json';
import { BOOKS } from './books';
import { about, FIZZ, isJunk, short, type Item } from './junk';
import { CALLS, called, ERRANDS, isGood, named, SET, SKY, SPOTS as SPOT, WEAR, type Carry, type Mode } from './places';
import { GOOD_IDS, GOODS, HAGGLERS, type GoodId } from './goods';
import { song } from './nonsense';
import { FELL, FLAG, PLACES, WAY, type Place } from './roads';
import { MOST } from './score';
import { DOES, HOWS, isDo, THING_IDS, THINGS, type BookId, type Region, type ThingId, type Word } from './words';
import { potion, type Mix } from './potions';
import { BUYERS, LAND, QUESTIONS, type Gate } from './world';
import { PATIENTS } from './patients';
import { SHELF, type Food, type Game, type View } from './game';

const INK = '#1d120a', RED = '#b3130c', BLUE = '#1b3f9a', GOLD = '#f0ac00';
const img = (n: string, w: number, alt = '', c = '') => `<img class="${c}" src="./art/${n}.webp" style="width:${w}px" alt="${alt}" draggable="false">`;
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four'];
export const num = (n: number) => NUM[n] ?? String(n);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function ribbon(t: string, act: string, c: 'red' | 'blue' = 'red', off = false) {
  const f = c === 'red' ? RED : BLUE, d = c === 'red' ? '#6e0b07' : '#0f2563';
  return `<button class="rib" data-act="${act}" ${off ? 'disabled' : ''}><svg viewBox="0 0 400 96" stroke-linejoin="round" stroke="${INK}"><path d="M34 34C22 30 12 30 2 36L16 54L4 76C18 70 34 72 48 78V44ZM366 22C378 18 388 20 398 26L384 44L396 64C384 58 370 58 354 62V30Z" fill="${d}" stroke-width="4"/><path d="M24 22C90 2 160 6 210 14S330 26 376 8V60C330 78 260 68 210 62S94 54 24 74Z" fill="${f}" stroke-width="4.5"/><path d="M31 28C94 10 160 13 210 21S326 33 369 18M31 66C96 48 160 47 210 55S324 69 369 54" fill="none" stroke="${GOLD}" stroke-width="2.4"/><text x="200" y="49" text-anchor="middle" font-family="B" font-size="${t.length > 19 ? 27 : 32}" fill="#fff0c8" stroke="none" transform="rotate(2 200 40)">${t}</text></svg></button>`;
}
/** A lid, a tongue or a mouth, in its place on the picture. */
const bit = (pic: keyof typeof LIVE, n: string) => { const [l, t, w, h] = (LIVE[pic] as Record<string, number[]>)[n]; return `<img class="bit" data-bit="${pic}-${n}" src="./art/bit-${pic}-${n}.webp" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%" alt="" draggable="false">`; };
const bits = (pic: string) => (pic in LIVE ? Object.keys(LIVE[pic as keyof typeof LIVE]).map(n => bit(pic as keyof typeof LIVE, n)).join('') : '');
/** A big picture that is not quite still. */
const live = (pic: string, alt: string, more = '', talks = false) => { const e = talks ? 'button' : 'div'; return `<div class="scene"><${e} class="live" ${talks ? 'data-act="poke"' : ''} ${pic === 'mountain' ? 'data-bit="hup"' : ''}>${img(pic, 580, alt)}${bits(pic)}${more}</${e}></div>`; };
/** How every thing moves when it is touched. */
const MOVE: Record<ThingId, string> = { glasses: 'nod', nightcap: 'breath', candle: 'shiver', rope: 'swing', feather: 'float', tooth: 'drop', comb: 'shiver', boot: 'hop', pipe: 'nod', sock: 'squash', slipper: 'slip', jar: 'hop', knob: 'turn', joke: 'shiver', ladder: 'drop', jack: 'squash', hanky: 'float', leg: 'hop', clock: 'swing', gloves: 'nod', toast: 'shiver', bellows: 'breath', pocket: 'turn', spur: 'slip' };
const toy = (t: Item, w: number) => img('thing-' + t, w, '', 'toy ' + (isJunk(t) ? 'shiver' : MOVE[t]));
/** A long name is written smaller, so that it stays between the corners of the page. */
const head = (t: string, sub: string) => `<h1 class="${t.length > 27 ? 'long2' : t.length > 21 ? 'long1' : ''}">${t}</h1><h2>${sub}</h2>`;
/** What Pica says always comes with her picture. */
const pica = (t: string) => `<div class="pica">${img('pica', 104, 'Pica')}<p>“${t}”</p></div>`;
/** And what the doctor says, with his. */
const doctor = (t: string, pic = 'head') => `<div class="pica doc">${img('doc-' + pic, 104, 'The doctor')}<p>“${t}”</p></div>`;
/** Something that wants to be touched. */
const calls = (r: string) => r.replace('class="rib"', 'class="rib calls"');
const coins = (n: number) => `${num(n)} ${n === 1 ? 'coin' : 'coins'}`;
const mine = (t: string) => `<p class="mine">${t}</p>`;

/** The word written at a thing: pencil while it is a guess, ink with a tick once the taste has proved it. */
const tag = (g: Game, t: Item) => { const w = g.word(t), sure = g.sure(t), dud = g.s.duds.includes(t); return `<span class="tag ${sure ? 'sure' : dud ? 'dud' : w ? 'pen' : ''}">${dud ? '✗ no word' : (sure ? '✓ ' : '') + (w ? w + (sure ? '' : ' ?') : g.s.stones.includes('tower') && !isJunk(t) ? THINGS[t].word[0] + ' . . .' : '. . .')}</span>`; };
/** Every word is a powder, and stands in its jar; what it does is painted on the label. */
const POWDER = ['#e8281a', '#ffb91f', '#2fa86a', '#3f86ff', '#b04ae0', '#ff7a2a', '#21b8b0', '#e8408a', '#8fc83c', '#5b3fd0', '#ffd21f', '#c0562a'];
const JAR = `<svg class="jar" viewBox="0 0 140 112" preserveAspectRatio="none" aria-hidden="true" stroke="${INK}" stroke-linejoin="round"><path d="M14 24C4 32 4 92 12 106H128C136 92 136 32 126 24Z" fill="#dff1f7" stroke-width="5"/><path d="M8 54Q30 44 52 53T96 51T133 55C134 78 132 94 126 104H14C8 94 6 78 8 54Z" style="fill:var(--p)" stroke="none"/><path d="M14 24C4 32 4 92 12 106H128C136 92 136 32 126 24Z" fill="none" stroke-width="5"/><path d="M20 4H120V24H20Z" fill="#b0672a" stroke-width="5"/><path d="M34 12h30M80 16h24" stroke="#7a3f14" stroke-width="3"/></svg>`;
function chips(g: Game, t: Item) {
  if (g.settled(t)) return `<div class="orn" aria-hidden="true"></div><h2 class="big">${isJunk(t) ? '✗ no word' : '✓ ' + THINGS[t].word}</h2>`;
  const open = g.words, row = (ws: Word[]) => ws.map(w => {
    const on = g.word(t) === w, at = g.s.seen.find(o => o !== t && g.s.guess[o] === w);
    return `<button class="chip ${on ? 'pen' : ''}" data-act="pen:${w}" aria-pressed="${on}" style="--p:${POWDER[[...DOES, ...HOWS].indexOf(w) % POWDER.length]}">${JAR}${img('word-' + w.replace(' ', '-'), 104, '', 'label')}<span>${w}</span>${at ? img('thing-' + at, 44, 'pencilled at the ' + short(at), 'at') : ''}</button>`;
  }).join('');
  const does = open.filter(isDo), hows = HOWS.filter(w => open.includes(w)), n = Math.max(does.length, hows.length);
  return `<div class="chips ${n > 4 ? 'most' : ''}"><b>it does</b><div>${row(does)}</div><b>or it is how</b><div>${row(hows)}</div></div>`;
}

export interface Spread { /** One page is all there is; nothing waits on another one. */ single?: boolean; left: string; right: string; wide?: string; nav: boolean; gold?: boolean }
export function spread(g: Game, saved: string | undefined, say = '', one = false): Spread {
  narrow = one;
  const s = g.s;
  switch (s.view) {
    case 'title': return title(saved);
    case 'how': return how(!!saved);
    case 'letter': return letter(g);
    case 'map': return map(g, say);
    case 'hut': return hut(g);
    case 'catch': return caught(g);
    case 'thing': return table(g);
    case 'songs': return songs(g);
    case 'books': return books(g);
    case 'pot': return pot(g);
    case 'drink': return drink(g);
    case 'stall': return stall(g, say);
    case 'road': return road(g);
    case 'stones': return stones(g);
    case 'hurt': return hurt(g);
    case 'nest': return nest(g);
    case 'over': return over(g);
  }
}

/** `saved` is how far somebody has come; whoever has come nowhere yet is not asked whether he wants to continue. */
const title = (saved?: string): Spread => ({ nav: false, left: '', right: '', wide: `<div class="menu ${saved ? 'three' : ''}">${saved ? `${ribbon('Continue', 'resume')}<p>${saved}</p>${ribbon('New Adventure', 'fresh', 'blue')}` : ribbon('Let the Adventure Begin', 'fresh')}${ribbon('How to Play', 'go:how', 'blue')}</div>` });

function how(playing: boolean): Spread {
  const row = (pic: string, w: number, t: string, p: string) => `<div class="how">${img(pic, w)}<p><b>${t}</b>${p}</p></div>`;
  return { nav: false,
    left: `${head('How to Play', 'in the doctor’s own words')}${row('pica', 74, 'Feed her', 'A crust, and she flies. She brings what she likes. Half of it is good for something, and she will not say which half.')}${row('song-candle-0', 190, 'Hear her sing', 'In many things hides one word. Look where the song and my picture do not agree. Some songs are only songs.')}${row('word-fly', 150, 'Guess the word', 'Pencil it in. It can be rubbed out as often as you like.')}`,
    right: `<div class="gap"></div>${row('pot-bare', 150, 'Brew two', 'One word that does, and one that says how, and it is a potion. Anything else goes bang.')}${row('word-see', 150, 'Two right? Ink!', 'Then the words are certain, and her song turns to gold.')}${row('stone-abbey', 130, 'Find the eight stones', 'Follow the flags, in any order. Look, ask, try things. If they throw me out, there is always tomorrow.')}${row('seal-stall', 130, 'Mind the stall', 'By night I sell what is left, in a hat. Coins buy things, dinners, and pieces of the map.')}<div class="${playing ? 'two' : 'one'}">${ribbon('To the cover', 'go:title', 'blue')}${playing ? ribbon('Back to the game', 'resume') : ''}</div>` };
}

/** What has happened, on two leaves. Between them she flies over the map with the bag, and one sees where they fall. */
function letter(g: Game): Spread {
  if (g.s.page) return { nav: false,
    left: `${head('What Was in the Bag', 'when we arrived')}${img('bag', 330, 'An empty bag with a hole in the bottom', 'mid')}<div class="spilt">${(['spoon', 'turnip', 'button'] as Item[]).map(x => img('thing-' + x, 130, short(x))).join('')}</div><div class="txt">${pica('I brought everything important.')}</div>`,
    right: `${head('What Was Not', 'eight empty places')}${fireplace([], '', 400)}<div class="txt"><p>Without the stones there is no crystal, and without the crystal I am a man with a pot. <b>I must find all eight.</b> Wherever one of them came down, something has gone wrong since. That should make it easier.</p></div><div class="two">${ribbon('To the hut', 'go:hut')}</div>` };
  return { nav: false,
    left: `${head('Out of Town', 'one of us is looking back')}<div class="scene">${img('road', 594, 'The doctor walks a lonely mountain road with a sack on a stick. Pica sits on his back and glares at the town behind them.')}</div><div class="txt">${pica('I was not thrown out. I left at the same time, in the same direction.')}</div>`,
    right: `<h1>The Eight Stones</h1><div class="txt"><p>The people of Doloresburg used forks. I had cured most of them, but “most” is a word that people hold against you.</p><p>I took only what matters: the <b>eight stones</b> of the alchemists. Put together, they make the great crystal, and the great crystal can do anything one asks of it. So it is written. There is a sign on each of them, very old, and very deep.</p></div><div class="gems">${PLACES.map(p => img('stone-' + p, 118, SPOT[p].sign[0])).join('')}</div><div class="txt"><p>They were in the bag. The bag was heavy. Pica said that she would carry it.</p></div><div class="two">${calls(ribbon('And then?', 'fled'))}</div>` };
}
/** The fireplace with the eight places in it: what is back shines, what is missing is a hole. */
const SEAT: [number, number][] = [[11, 80], [11, 59], [13, 38], [30, 19], [70, 19], [87, 38], [89, 59], [89, 80]];
const fireplace = (have: Place[], fresh = '', w = 476) => `<div class="potbox seats" style="width:${w}px">${img('pot-bare', w, 'The cauldron, and round it eight places for eight stones')}${PLACES.map((p, i) => { const [x, y] = SEAT[i], on = have.includes(p); return `<span class="seat ${on ? 'has' : ''} ${p === fresh ? 'new' : ''}" style="left:${x}%;top:${y}%"><img src="./art/${on ? 'stone-' + p : 'socket'}.webp" alt="${on ? SPOT[p].sign[0] : 'empty'}"></span>`; }).join('')}</div>`;

/** Places on the big map: x, y, width and height on the sheet of 1420 by 930. */
const SPOTS: [string, string, number, number, number, number][] = [['go:hut', 'Our hut', 515, 330, 150, 150], ['say:abbey', 'The abbey', 330, 440, 190, 170], ['say:mine', 'The dwarf mine', 600, 490, 180, 140], ['say:bridge', 'The bridge', 742, 395, 140, 110], ['say:town', 'Doloresburg', 420, 670, 200, 160], ['say:sea', 'A sea serpent', 130, 780, 180, 150], ['say:swamp', 'the Frog King’s swamp', 975, 415, 200, 150], ['say:tower', 'the Collector’s tower', 1205, 270, 170, 210], ['say:market', 'the Market of Halves', 1020, 680, 210, 150], ['say:fire', 'Mount Hiccup', 1240, 710, 200, 180]];
const REMARK: Record<string, string> = {
  abbey: 'They pray, they sleep, they leave things lying about. And lately their bell laughs.', mine: 'Dwarfs dig there. At least they used to. Now one hears them running.', town: 'The town of forks. On other maps it is called Doloresburg. I had hoped never to see it again.', sea: 'I drew it because the corner was empty. Then it moved.',
  ship: 'It has been looking for the edge of the map for years. I could draw it one.',
  swamp: 'Four hundred frogs and one King, and not a sound from any of them.', market: 'Everything here is sold in halves, and nobody asks where the other half is. Pica asks. She does not wait for the answer.', tower: 'He collects names, and keeps them in jars. One of them does not answer.', fire: 'It has had the hiccups since the spring. She comes back from there quickly.',
  bridge: 'A troll sits on it, and cannot sleep. He sits on something hard.',
  '': 'Where there is a flag, there is a stone. The clouds lift for those who go there, or for those who pay.',
};
const CLOUDED: Partial<Record<Region, string>> = { swamp: 'Under these clouds something croaks.', market: 'I hear music through the clouds, and somebody haggling.', tower: 'Under these clouds it is very quiet, and somebody is counting.', fire: 'The paper is warm here. I am not sure I want to know.' };
/** Day or night, with a face, and written under it; and at night there is light in the windows. */
const WINDOWS = [[497, 302], [282, 460], [302, 460], [321, 460], [395, 652], [440, 648], [474, 664], [1003, 690], [1036, 690]];
const sky = (dark: boolean) => `<div class="sky ${dark ? 'by-night' : ''}"><img src="./art/${dark ? 'dark' : 'day'}.webp" alt=""><b>${dark ? 'Night' : 'Day'}</b></div>${dark ? WINDOWS.map(([x, y]) => `<i class="window-glow" style="left:${x}px;top:${y}px"></i>`).join('') : ''}`;
function map(g: Game, say: string): Spread {
  const s = g.s, fresh = say.startsWith('new-') ? say.slice(4) as Region : undefined, at = (fresh ?? say) as Region, shut = CLOUDED[at] && !s.lands.includes(at), price = shut ? LAND[at].price : 0;
  const ways = s.tired ? [] : g.ways, text = fresh ? `<span>“One cloud less. I am hungry.” ${REMARK[fresh]}</span>` : shut ? `<span>${CLOUDED[at]} The piece costs ${coins(price)}. Or I walk there myself.</span>${ways.includes(at as Place) ? `<button class="buy" data-act="walk:${at}">Walk</button>` : ''}${s.coins >= price ? `<button class="buy" data-act="buy:${at}">Buy it</button>` : ''}` : `<span>${REMARK[say] ?? (s.whole ? 'No flag anywhere. I could go for a walk, just like that.' : REMARK[''])}</span>`, here = PLACES.find(p => p === say), go = here && ways.includes(here) ? `<button class="buy" data-act="walk:${here}">Go there</button>` : '', where = say === 'where' ? `<span>${s.tired ? 'It is dark. I walk by day.' : 'Where shall I go today? Where there is a flag, there is a stone.'}</span>` : say === 'fled' ? '<span>She said that it was getting lighter all the time.</span>' : here && s.stones.includes(here) && !fresh ? `<span>It is quiet there now. The stone is back. They wave when they see Pica, and then they count their spoons.</span>` : here && !shut && !fresh ? `<span>${REMARK[here]}</span>${go}` : '';
  const late = s.tired && s.plan && s.plan === say && !fresh && !s.stones.includes(s.plan) ? `<span>“It is night. I cannot see my own beak. I shall go in the morning.”</span><button class="buy" data-act="sleep">Good night</button>${shut && s.coins >= price ? `<button class="buy" data-act="buy:${at}">Buy the piece: ${price}</button>` : ''}` : '';
  const veils = (Object.keys(CLOUDED) as Region[]).filter(r => !s.lands.includes(r) || r === fresh).map(r => `<img class="veil ${r === fresh ? 'lifts' : ''}" src="./art/veil-${r}.webp" alt="" draggable="false">`).join('');
  const half = (right: boolean) => `<div class="sheet"><img class="wave" src="./art/map-waves-0.webp" alt=""><img class="wave two" src="./art/map-waves-1.webp" alt=""><button class="ship" data-act="say:ship" aria-label="A ship"><img src="./art/ship.webp" alt=""></button><div class="serpent">${img('serpent', 302)}${bits('serpent')}</div>${img('map-land', 1420, right ? '' : 'The big map', 'land')}${!s.passed.includes('troll') || (!s.passed.includes('mother') && s.now?.troll && !['gone', 'away'].includes(s.now.troll)) ? `<img class="on-bridge ${s.now?.troll === 'asleep' || s.now?.troll === 'snoring' ? 'lies' : ''}" src="./art/map-troll.webp" alt="">` : ''}${!s.passed.includes('troll') ? bit('map-land', 'troll-blink') + bit('map-land', 'troll-tongue') : ''}${s.lands.includes('swamp') ? bit('map-land', 'frog-blink') : ''}<i class="puff" style="left:528px;top:206px"></i>${sky(!!s.tired && s.view !== 'letter')}${s.lands.includes('fire') ? '<i class="puff big" style="left:1226px;top:618px"></i>' : ''}<svg class="trails" viewBox="0 0 1420 930" aria-hidden="true">${PLACES.filter(p => s.walked.includes(p)).map(p => `<path d="${WAY[p]}"/>`).join('')}<path class="now"/></svg>${veils}${s.stones.map(p => `<img class="gem" src="./art/stone-${p}.webp" alt="" style="left:${FELL[p][0]}px;top:${FELL[p][1]}px">`).join('')}${SPOTS.map(([a, n, x, y, w, h]) => `<button data-act="${a}" aria-label="${n}" style="left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px"></button>`).join('')}${(s.view === 'letter' || say === 'fled' ? [] : s.tired ? (s.plan && g.ways.includes(s.plan) ? [s.plan] : []) : ways).map(p => `<button class="flag ${veils && CLOUDED[p as Region] && !s.lands.includes(p as Region) ? '' : 'small'} ${s.plan === p ? 'plan' : ''}" data-act="${s.tired ? 'say' : 'walk'}:${p}" style="left:${FLAG[p][1]}px;top:${FLAG[p][2]}px"><svg viewBox="0 0 60 60" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M14 56V6L50 18L14 32" fill="${RED}"/></svg><b>${FLAG[p][0]}</b></button>`).join('')}<i class="walker"><img class="leg" src="./art/walk-leg.webp" alt=""><img class="leg two" src="./art/walk-leg.webp" alt=""><img class="trunk" src="./art/walk-body.webp" alt=""></i><i class="flew"><b></b><img class="load" src="./art/bag.webp" alt=""></i></div><div class="remark">${late || where || text}</div>`;
  return { nav: true, left: half(false), right: half(true) };
}

/** The paper on the wall: who is still waiting for his bottle. */
const bare = (who: string) => who.replace(/^(A|An) /, '').replace(/^./, c => c.toUpperCase());
const paper = (g: Game, few = 4) => { const w = (g.s.waits ?? []).slice(0, few); return w.length ? `<div class="paper"><b>Who is waiting</b>${w.map(i => `<p><u>${bare(BUYERS[i].who)}:</u> ${PATIENTS[i].need}</p>`).join('')}</div>` : ''; };
/** The same bottle always has the same colour. */
const flask = (p: Mix) => 'flask-' + (DOES.indexOf(p.does) + HOWS.indexOf(p.how) * 5) % 6;
function shelf(g: Game) {
  const rows = new Map<string, { n: number; p: Mix }>(); for (const p of g.s.bottles) { const k = p.does + p.how, r = rows.get(k); if (r) r.n++; else rows.set(k, { n: 1, p }); } const all = [...rows.values()];
  // where nothing stands yet, one sees in the dust where it will stand
  const ring = '<svg class="ring" viewBox="0 0 70 26" aria-hidden="true"><ellipse cx="35" cy="13" rx="31" ry="9" fill="#6e3812" stroke="#e8bc7a" stroke-width="4" stroke-dasharray="9 7"/></svg>', stand = all.slice(-7).map(({ n, p }) => `<span title="${potion(p).name}. ${effect(p)}">${img(flask(p), 58, potion(p).name)}${n > 1 ? `<em>×${n}</em>` : ''}<i>${p.does}<br>${p.how}</i></span>`).join('');
  return `<div class="board ${all.length > 4 ? 'tight' : ''}"><b>My Bottles${all.length ? '' : ': none yet'}</b><div>${stand || `${ring}${ring}<u>Pica was here</u>${ring}${ring}`}</div></div>`;
}
const GRUMBLE = ['It rains in. It rained in yesterday too. I am only saying.', 'I was asleep. I was dreaming of a town with no doctors in it.', 'You hum when you read. You hum flat.', 'I moved your hat. You will not find it. It is on your head.', 'Somebody has to do the work here, and it has wings.', 'The owl says good morning. I told her to stop.', 'Do you know what other magpies get? Neither do I. More.'];
const TIRED = ['I am going to sleep now. Whatever it is, it is no.', 'I am going to sleep now. If somebody comes, I am a hat.', 'I am going to sleep now. Do not hum.'];
function hut(g: Game): Spread {
  const s = g.s, bed = !!s.tired, full = s.flown || bed, say = bed ? TIRED[s.day % 3] : full ? ['I have flown. I am full. I am a closed shop.', 'Not today. My wings are in a meeting.', 'Ask me tomorrow, with your mouth shut and your hand open.'][s.day % 3] : s.day === 1 ? 'I am hungry. I do not fly hungry. I do not do anything hungry, except this.' : GRUMBLE[s.day % GRUMBLE.length];
  return { nav: true,
    left: `${head('The Hut', `day ${num(s.day)} on the mountain`)}<div class="hut ${bed ? 'dusk' : ''}">${img('hut', 600, 'The doctor in his hut, rain in the window')}${img(bed ? 'pica-asleep' : 'pica', 92, bed ? 'Pica asleep on her perch' : 'Pica on her perch', 'perch')}${bed ? '<i class="z">Z</i><i class="z b">z</i><i class="z c">Z</i>' : ''}</div><div class="txt">${bed ? pica(say).replace('art/pica.', 'art/pica-asleep.') : pica(say)}</div><div class="store">${shelf(g)}${paper(g, 3)}</div>`,
    right: `${head(bed ? 'Pica Is Asleep' : full ? 'She Has Eaten' : 'Feed the Magpie', full ? 'nothing more will be stolen today' : 'and see what she comes back with')}<button class="map" data-act="go:map" aria-label="Open the big map">${img('map-known', 594, 'A map of what I know: our hut, the abbey, the dwarf mine and the bridge')}</button>${bed ? `<div class="txt">${doctor('It is dark. I could put on a hat and light the stall. Or I could sleep, like some people.')}</div><div class="two">${ribbon('Light the stall', 'go:stall')}${calls(ribbon('Good night', 'sleep', 'blue'))}</div>` : full
      ? `<div class="txt"><p>${g.left.length < 2 ? 'The table is empty, and so am I. Better sleep.' : 'I can still read, think and brew. When I am done, the night will do the rest.'}</p></div><div class="two">${g.left.length > 1 ? ribbon('To the cauldron', 'go:pot') : ''}${ribbon('Good night', 'sleep', 'blue')}</div>`
      : `<div class="foods">${food(g, 'crust')}${s.treats ? food(g, 'sausage') : ''}</div>`}` };
}
const FOOD: Record<Food, [pic: string, name: string, does: string, left: (n: number) => string]> = {
  crust: [`<path d="M8 44C4 18 34 6 58 12C84 16 88 36 80 50C60 60 26 60 8 44Z" fill="#c9822e"/><path d="M26 22l8 14M44 18l8 16M62 20l6 14" fill="none"/>`, 'A crust of bread', 'She eats it, and flies.', () => 'there is always another crust'],
  sausage: [`<path d="M10 22C28 34 46 36 66 26L80 48C54 64 18 60 4 42C0 32 4 22 10 22Z" fill="#b3130c"/><path d="M66 26C76 26 84 38 80 48C72 48 64 36 66 26Z" fill="#ff9fb0"/><path d="M20 36l10 12M38 40l8 12" fill="none" stroke="#fff4d6"/>`, 'Half a sausage', 'She flies longer, and brings more.', n => `I have ${num(n)}`] };
const food = (g: Game, f: Food) => { const [pic, name, does, left] = FOOD[f]; return `<button class="food" data-act="feed:${f}" ${g.can(f) ? '' : 'disabled'}><svg viewBox="0 0 92 64" stroke="${INK}" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${pic}</svg><span><b>${name}</b>${does}<br><i>${left(g.s.treats)}</i></span></button>`; };

const BACK = ['Do not thank me. It was all lying about. In pockets.', 'Do not thank me. They were asleep. It was hardly even stealing.', 'Do not thank me. I do not know what it is. I only know that it was theirs.', 'Do not thank me. Some of it is very good. I shall not say which.'];
function caught(g: Game): Spread {
  const c = g.s.catch, fresh = c.things.filter(t => !g.settled(t)), many = c.things.length > 4;
  return { nav: true,
    left: `${head('Pica Is Back', 'and she has been everywhere')}${img('pica-fly', 470, 'Pica flying', 'mid fly')}<div class="txt">${pica(BACK[g.s.day % BACK.length])}</div>${c.leaf ? `<button class="ware tome" data-act="read:${c.leaf}">${img('cover-' + c.leaf, 84, BOOKS[c.leaf].title)}<span><b>${BOOKS[c.leaf].title}</b>It was stuck to her foot. It is for the shelf.</span></button>` : ''}${c.good ? `<div class="ware">${img('good-' + c.good, 100)}<span><b>${GOODS[c.good].name}</b><i>to sell</i>${GOODS[c.good].look}</span></div>` : ''}`,
    right: `${head('On the Table', 'what am I to do with all this?')}<div class="loot ${many ? 'many' : 'four'}">${c.things.map(t => `<button class="got" data-act="look:${t}">${img('thing-' + t, 110)}<span><b>${about(t).name}</b><i>${about(t).from}</i>${many ? '' : `“${about(t).proud}”`}</span></button>`).join('')}</div><div class="two">${fresh.length ? ribbon('Hear her sing', 'song:' + fresh[g.s.day % fresh.length], 'blue') : c.leaf ? ribbon('Open the book', 'read:' + c.leaf, 'blue') : ribbon('To the table', 'look:' + c.things[0], 'blue')}${ribbon('To the cauldron', 'go:pot')}</div>` };
}

/** Whatever she has brought lies on the table, twelve things at a time. */
const PLENTY = 12;
const part = (g: Game, all: Item[]) => Math.min(g.s.shelf ?? 0, Math.max(0, Math.ceil(all.length / PLENTY) - 1));
/** Said plainly: how much more there is, and where. */
const more = (at: number, all: number, where = 'on the table') => { const n = Math.ceil(all / PLENTY); if (n < 2) return ''; const rest = Math.min(PLENTY, all - (at + 1) * PLENTY); return `<div class="more-of">${at ? `<button data-act="shelf:${at - 1}"><i>◂</i> back</button>` : '<span></span>'}<b>${at + 1} of ${n}</b>${at < n - 1 ? `<button class="next" data-act="shelf:${at + 1}">${rest} more ${where} <i>▸</i></button>` : '<span></span>'}</div>`; };
const tabs = (g: Game, all: Item[]) => more(part(g, all), all.length);
const some = (g: Game, all: Item[]) => all.slice(part(g, all) * PLENTY, (part(g, all) + 1) * PLENTY);
/** Two guesses that make a sentence: now one wants to know. */
const ready = (g: Game) => { const w = g.left.map(t => g.word(t)).filter(x => !!x); return w.some(x => isDo(x!)) && w.some(x => !isDo(x!)); };
function table(g: Game): Spread {
  const s = g.s, t = s.open && s.seen.includes(s.open) ? s.open : s.seen[0], A = about(t);
  const grid = some(g, s.seen).map(k => `<button class="cell ${k === t ? 'on' : ''} ${s.bag[k] ? '' : 'used'}" data-act="look:${k}" aria-label="${about(k).name}">${toy(k, 108)}<em>${s.bag[k] ? '×' + s.bag[k] : 'gone'}</em>${tag(g, k)}</button>`).join('');
  const left = `${head('The Table', 'in some of it hides a word')}<div class="grid">${grid}</div>${tabs(g, s.seen)}${mine(s.sure.length === THING_IDS.length ? 'All twenty-four. I shall never get bored again, or sleep.' : 'Pencil is a guess. When two guesses are right in one pot, I write them in ink.')}<div class="candle" aria-hidden="true">${img('table-candle', 96)}<img class="flame" src="./art/table-flame.webp" alt=""></div>`;
  return { nav: true, left, right: `${head(A.name, g.sure(t) ? 'I know what it says' : g.settled(t) ? 'I know that it says nothing' : 'is a word hiding in it, and which?')}<button class="touch" data-act="look:${t}" aria-label="${A.name}">${toy(t, 150)}</button><div class="txt"><p>${A.look}</p>${pica(A.proud)}</div>${chips(g, t)}<div class="two">${ribbon('Her song about it', 'song:' + t, 'blue')}${ready(g) ? calls(ribbon('To the cauldron', 'go:pot')) : ribbon('To the cauldron', 'go:pot')}</div>` };
}

function songs(g: Game): Spread {
  const s = g.s, list = g.songs, t = list.find(x => x === s.open) ?? list[list.length - 1];
  if (!t) return { nav: true, left: head('Her Songs', 'the page is empty'), right: `<div class="txt low">${pica('I sing when I have stolen something. Feed me and find out.')}</div>` };
  const S = song(t)!, sure = g.sure(t), dud = isJunk(t) && g.settled(t), i = list.indexOf(t);
  const verse = S.verse.map((l, n) => { let x = l; if (sure) x = x.replace(new RegExp(`\\b${S.mark}\\b`), `<u>${S.mark}</u>`); return n ? `<p>${x}</p>` : `<p class="first">${x}</p>`; }).join('');
  return { nav: true, gold: sure,
    left: `${head('Her Song of the ' + cap(short(t)), sure ? 'and now I understand the picture' : dud ? 'and it means nothing whatever' : 'I drew what I saw while she sang')}<div class="song ${sure ? 'gold' : ''}">${img(`song-${t}-${sure ? 1 : 0}`, 590, `The picture to the song of the ${short(t)}`)}<button class="sing" data-act="sing:${t}" aria-label="Hear her sing it" title="Hear her sing it"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="play" d="M10 25H21L35 12V52L21 39H10ZM44 23Q51 32 44 41M51 15Q63 32 51 49"/><path class="stop" d="M20 20H44V44H20Z" fill="currentColor"/></svg></button></div><div class="verse">${verse}</div>`,
    right: `${head(sure ? 'What I Had Missed' : dud ? 'Nothing' : 'What Is She Singing?', sure ? 'it was there all the time' : dud ? 'I had missed nothing' : 'does it mean something, or is she only singing?')}${img('thing-' + t, 130, '', 'mid')}${mine(sure || dud ? S.after : S.before)}${sure ? '' : `<div class="txt">${pica(dud ? 'It has a lovely tune. You never say anything about the tune.' : 'I have said it as plainly as I can. I even rhymed it.')}</div>`}${chips(g, t)}<div class="two">${list.length > 1 ? ribbon('Another song', 'song:' + list[(i + 1) % list.length], 'blue') : ''}${ribbon('Back to the table', 'look:' + t)}</div>` };
}

/** One entry to a page, and the drawing in the margin. The first page has the title. */
/** On a narrow screen there is room for one page only. */
let narrow = false;
/** The leaves of a book, one after the other: the cover, the title, what stands in it, and what he has written in the back. */
function leavesOf(g: Game, b: BookId): string[] {
  const B = BOOKS[b];
  return [`<button class="bound" data-act="leaf:1" aria-label="Open ${B.title}">${img('cover-' + b, 540, B.title)}</button>`,
    `${head(B.title, B.author)}<div class="plate">${img(b, 480, `A drawing from ${B.title}`)}</div>${mine('My note on the author: ' + B.about + '.')}`,
    ...B.entries.map(e => `<div class="entry"><h2>${e.when ?? ''}</h2>${e.text.map(p => `<p>${named(g, p)}</p>`).join('')}${e.pic ? img('doodle-' + e.pic, 330, '', 'doodle') : ''}</div>`),
    `<div class="entry"><p class="mine">${B.note}</p></div>`];
}
/** The shelf, and in it every book that there is, or the gap where it will stand. A book that lies open is leafed through with two ribbons, always the same two. */
function books(g: Game): Spread {
  const s = g.s, b: BookId = s.book && s.leaves.includes(s.book) ? s.book : s.leaves[0], B = BOOKS[b];
  if (s.reading) {
    const all = leavesOf(g, b), step = narrow ? 1 : 2, n = Math.floor(Math.min(s.page ?? 0, all.length - 1) / step) * step, end = n + step >= all.length;
    const two = `<div class="two">${n ? ribbon('Back', 'leaf:' + (n - step), 'blue') : ribbon('The shelf', 'go:books', 'blue')}${end ? ribbon('Close the book', 'go:books') : ribbon('Turn the page', 'leaf:' + (n + step))}</div>`;
    return narrow ? { nav: true, single: true, left: '', right: all[n] + two } : { nav: true, left: all[n], right: (all[n + 1] ?? '') + two };
  }
  const missing = SHELF.length - s.leaves.length;
  const right = `${head('The Bookshelf', missing ? `${num(s.leaves.length)} of ${num(SHELF.length)} ${s.leaves.length === 1 ? 'is' : 'are'} here` : 'all five of them')}<div class="covers">${SHELF.map(x => s.leaves.includes(x) ? `<button data-act="read:${x}" aria-label="${BOOKS[x].title}" title="${BOOKS[x].title}">${img('cover-' + x, 176, BOOKS[x].title)}</button>` : '<span class="gap"><b>?</b>Pica has not found it yet</span>').join('')}</div><div class="txt">${pica(missing ? 'I bring one every other day. They are heavy, and they have corners.' : 'That is all of them. I have read them. The birds are good.')}</div>`;
  return narrow ? { nav: true, single: true, left: '', right } : { nav: true, left: `<h1>${B.title}</h1><h2>${B.author}</h2><button class="bound small" data-act="read:${b}" aria-label="Open ${B.title}">${img('cover-' + b, 430, B.title)}</button><div class="one">${ribbon('Open it', 'read:' + b)}</div>`, right };
}

function pot(g: Game): Spread {
  const s = g.s, have = s.seen.filter(t => (s.bag[t] ?? 0) > 0 || s.pot.includes(t)), [a, b] = s.pot;
  const n = s.pot.length, hint = !n ? 'Two things go in. Which two, nobody has told me.' : n === 1 ? `${cap(short(a))}. And what else?` : n === 2 ? `${cap(short(a))} and ${short(b)}. We shall see. I shall stand a little farther back.` : n === 3 ? 'Three? It looks at me as if it had expected better of me.' : 'It is getting rather full in there. Somebody has started pushing.';
  return { nav: true,
    left: `${head('The Cauldron', 'two things, one sentence, or a bang')}<div class="potbox">${img('pot-bare', 476, 'A cauldron over a fire')}${s.pot.map((t, i) => `<button class="in i${i}" data-act="put:${t}" aria-label="Take out the ${short(t)}">${img('thing-' + t, 158)}</button>`).join('')}</div>${mine(hint)}<div class="one tight">${ribbon('Boil it and see', 'brew', 'red', !s.pot.length)}</div>`,
    right: `${head('What There Is', 'touch a thing to put it in')}${have.length ? `<div class="grid shelf">${some(g, have).map(t => { const n = s.bag[t] ?? 0, on = s.pot.includes(t); return `<button class="cell ${on ? 'on' : ''}" data-act="put:${t}" aria-label="${about(t).name}, ${n} left">${img('thing-' + t, 108)}<em>×${n}</em>${tag(g, t)}</button>`; }).join('')}</div>` : ''}${tabs(g, have)}${have.length < 2 ? `<div class="txt"><p>That is not enough for a pot. ${s.flown || s.tired ? 'She has flown for today.' : 'She has to fly first.'}</p></div><div class="one">${ribbon(s.flown || s.tired ? 'Good night' : 'Feed the magpie', s.flown || s.tired ? 'sleep' : 'go:hut', 'blue')}</div>` : ''}${s.bottles.length ? `<p class="mine">${cap(num(s.bottles.length))} ${s.bottles.length === 1 ? 'bottle stands' : 'bottles stand'} on the shelf.</p>` : ''}${paper(g, 3)}` };
}

/** What is still there after this pot, so that one knows whether there will be another. */
const rest = (g: Game) => g.left.length ? `<div class="rest"><b>Still on the table</b><div>${g.left.slice(0, 14).map(t => `<span>${img('thing-' + t, 54)}<em>×${g.s.bag[t]}</em></span>`).join('')}</div></div>` : '<div class="rest"><b>Nothing left on the table</b></div>';
const next = (g: Game) => g.left.length > 1 ? ribbon('Brew something else', 'go:pot', 'blue') : g.s.flown || g.s.tired ? ribbon('Good night', 'sleep', 'blue') : ribbon('Feed the magpie', 'go:hut', 'blue');
/** In the pot, when it has gone wrong. */
function mishap(k: keyof typeof FIZZ, all: Item[]) {
  const [a, b = a] = all, two = all.map((t, i) => img('thing-' + t, 130, '', 'part p' + i)).join('');
  return `<div class="potbox fx fx-${k}">${img('pot-bare', 476, FIZZ[k].title)}${k === 'lone' ? `<span class="bath">${img('thing-' + a, 170)}</span>` : k === 'bang' || k === 'many' ? img('fizz-burst', 420, '', 'burst') + two : k === 'chimney' ? two : k === 'puff' ? img('fizz-smoke', 360, '', 'smoke2') : k === 'foam' ? img('fizz-foam', 440, '', 'foam') : k === 'run' ? `<span class="runs">${img('fizz-legs', 100, '', 'legs')}${img('thing-' + (isJunk(b) ? b : a), 150)}</span>` : img('fizz-stone', 230, '', 'stone')}</div>`;
}
function drink(g: Game): Spread {
  const s = g.s, r = s.tasted; if (!r) return pot(g);
  const pair = `<div class="pair n${r.pair.length}">${r.pair.map(t => `<button class="cell ${g.sure(t) ? 'ink' : ''}" data-act="look:${t}" aria-label="${about(t).name}">${img('thing-' + t, 170)}${tag(g, t)}</button>`).join('<b>+</b>')}</div>`;
  if (r.fizz) {
    const F = FIZZ[r.fizz], bad = r.pair.filter(isJunk), who = bad.map(short).join(' and in the ');
    return { nav: true, left: `${head(F.title, F.sub)}${mishap(r.fizz, r.pair)}<div class="txt">${r.fizz === 'bang' || r.fizz === 'many' ? doctor(F.text, 'soot') : `<p>${F.text.replace('%', short(bad[bad.length - 1] ?? r.pair[0]))}</p>`}</div>`,
      right: `${head('What I Learned', 'and what it cost')}${pair}${mine(r.fizz === 'many' ? `That was ${num(r.pair.length)}. A sentence has two words. I have learned nothing, and it has cost me ${num(r.pair.length)} things.` : r.fizz === 'lone' ? 'One word is not a sentence. It takes two.' : `There is no word in the ${who}. There never was. Now I know.`)}<div class="txt">${pica(F.pica)}</div>${rest(g)}<div class="two">${next(g)}${s.bottles.length ? ribbon('Where to?', 'where') : ''}</div>` };
  }
  const P = r.potion && potion(r.potion), both = r.news.length > 0 || r.right === 2;
  const verdict = P && both ? (r.news.length ? 'Both words were right. I write them in ink, and I do not even need to pretend I knew.' : 'As I knew it would.') : r.pencilled < 2 ? 'I had not guessed both words. But the drink has told me both. What did it do to me, and how?' : r.right === 1 ? 'One of my two words is right, and one is not. What did it do to me, and how?' : P ? 'Neither of my words is right. The drink is, though. What did it do to me, and how?' : 'My pencil was wrong about this one.';
  const go = g.done ? 'Sell it. Somebody always wants it.' : 'Take it for a walk. Somebody out there has it coming.';
  return { nav: true, gold: both && !!P,
    left: `${head(P ? P.name : 'Soup', P ? 'a new bottle for the shelf' : 'a new spoon for the sink')}${P ? img('bottle', 400, 'A bottle', 'mid') : img('pot-bare', 380, 'A cauldron of soup', 'mid')}<div class="txt"><p>${P ? P.taste : r.soup}</p></div>`,
    right: `${head('What I Learned', 'by drinking it, like a fool')}${pair}${mine(verdict)}<div class="txt">${pica(P ? (both ? 'I could have told you. ' : 'You are drinking things again. ') + go : 'I bring you wonders, and you make soup.')}</div>${rest(g)}<div class="two">${P && !both ? ribbon('Mend my guess', 'look:' + (r.pair.find(t => !g.settled(t)) ?? r.pair[0]), 'blue') : next(g)}${P && !s.tired ? calls(ribbon('Where to?', 'where')) : ribbon(P ? 'To the stall' : 'Mend my guess', P ? 'go:stall' : 'look:' + (r.pair.find(t => !g.settled(t)) ?? r.pair[0]))}</div>` };
}

/** What is in a bottle is written on it. What it says, he has to remember himself. */
const inside = (p: Mix) => THING_IDS.filter(t => THINGS[t].word === p.does || THINGS[t].word === p.how).map(short).join(' and ');
/** Equal bottles stand behind one another. */
function bottles(g: Game, act: string, tells = false) {
  const rows = new Map<string, { i: number; n: number; p: Mix }>(); g.s.bottles.forEach((p, i) => { const k = p.does + p.how, r = rows.get(k); if (r) r.n++; else rows.set(k, { i, n: 1, p }); });
  return `<div class="bottles ${rows.size > 5 ? 'two-up' : ''}">${[...rows.values()].map(({ i, n, p }) => `<button class="bot" data-act="${act}:${i}">${img(flask(p), 58)}<span><b>${potion(p).name}${n > 1 ? ` ×${n}` : ''}</b><i>${tells ? effect(p) : inside(p)}</i></span></button>`).join('')}</div>`;
}

/** The bridge, and what has become of everybody on it. */
function crossing(g: Game, k: Keeper) {
  const now = g.s.now ?? {}, wide = '<i class="eye"></i><i class="eye r"></i>', EXTRA: Partial<Record<State, string>> = { awake: wide, staring: wide, asleep: '<i class="z">Z</i><i class="z b">z</i><i class="z c">Z</i>', snoring: '<i class="z">Z</i><i class="z b">Z</i><i class="z c">Z</i>', up: '<img class="wings" src="./art/who-wings.webp" alt="">', lifting: '<img class="rock" src="./art/who-boulder.webp" alt="">', sunk: '<img class="hole" src="./art/who-hole.webp" alt="">' };
  const one = (w: Keeper, st: State | undefined, small = '') => `<span class="man w-${w} ${small} ${st ? 'is-' + st : ''} ${g.s.ready?.how === 'lift' && w === k ? 'waits' : ''}" data-w="${w}"><img class="him" src="./art/who-${w}${st === 'asleep' || st === 'snoring' ? '-shut' : ''}.webp" alt=""><span class="more">${(st && EXTRA[st]) ?? ''}</span></span>`;
  const b = now.bridge, calm = !now[k] && (!b || b === 'awake' || b === 'odd');
  const todo = g.s.ready ? 'do' : k === 'mother' && g.s.said?.over ? 'on' : 'poke';
  return `<div class="scene"><button class="live crossing" data-act="${todo}">${img(k === 'troll' ? 'set-night' : 'set-dusk', 580, PLACE[k].alt)}<span class="deck ${b ? 'is-' + b : ''}" data-w="deck"><img class="span" src="./art/set-span.webp" alt="">${k === 'mother' && now.troll && now.troll !== 'gone' ? one('troll', now.troll, 'aside') : ''}${one(k, now[k])}${calm ? bits(PLACE[k].pic) : ''}</span>${todo === 'on' ? '<img class="glint" src="./art/stone-bridge.webp" alt="A blue stone">' : ''}${todo === 'do' && g.s.ready!.how === 'cross' ? '<i class="this-way">➜</i>' : ''}</button></div>`;
}
/** The bottle in his hand, and who is to have it. */
function choose(g: Game, k: Keeper) {
  const i = g.s.pick!, p = g.s.bottles[i], him = k === 'troll' ? 'the troll' : 'his mother';
  return `<div class="held">${img('bottle', 150)}<span><b>${potion(p).name}</b><i>${effect(p)}</i></span></div><div class="whom">${([['them', `Give it to ${him}`, `who-${k}`], ['me', 'Drink it myself', 'doc-head'], ['bridge', 'Pour it on the bridge', 'set-span']] as const).map(([w, t, pic]) => `<button class="food" data-act="give:${w}">${img(pic, 96)}<span><b>${t}</b></span></button>`).join('')}</div><div class="one">${ribbon('Another bottle', 'pick:-1', 'blue')}</div>`;
}

/** He has drunk it. What he can do now, he has to do. */
const able = (g: Game, k: Keeper) => { const lift = g.s.ready!.how === 'lift', st = g.s.ready!.now.me; return `${head(lift ? 'So Light!' : st === 'unseen' ? 'Nobody At All' : st === 'small' ? 'Very Small' : 'Up!', 'and it does not last')}<div class="txt low">${doctor(lift ? `Everything looks so light. Even ${k === 'troll' ? 'the troll' : 'his mother'} looks light.` : st === 'unseen' ? 'I cannot see my hands. Then nobody else can see them either.' : st === 'small' ? 'I could walk through between two toes.' : 'I am not standing on anything. I had better do this quickly.')}</div><div class="one">${calls(ribbon(lift ? `Lift ${k === 'troll' ? 'him' : 'her'}` : st === 'unseen' ? 'Walk past' : st === 'small' ? 'Between the toes' : 'Fly over', 'do'))}</div>`; };
interface Site { name: string; sub: string; pic: string; alt: string; idle: string; pica: string; hint: string; bare: string }
const PLACE: Record<'troll' | 'mother' | 'guard', Site> = {
  troll: { name: 'The Bridge', sub: 'and what sits on it', pic: 'bridge', alt: 'A troll on a stone bridge at night', idle: 'He has not slept since the day we came. There is something hard under him, and it hums, and he is too tired to get up and look. He is not a bad troll. He is a very large, very tired troll, and he is sitting on my stone.', pica: 'Ask him nicely. I will watch from over here. From very over here.', hint: 'more than one thing would', bare: 'I have no bottle with me. I could throw my hat at him. I like my hat.' },
  mother: { name: 'His Mother', sub: 'she sat behind him all the time', pic: 'bridge-mother', alt: 'A bigger troll in a headscarf, with a rolling pin', idle: 'The troll is dealt with. She is not. And now it is she who is sitting on the stone. She has a rolling pin, nine sons, and all day.', pica: 'Now there is a woman I could work with.', hint: 'she will not fall for the same trick', bare: 'I have no bottle with me. She has a rolling pin with her.' },
  guard: { name: 'The Town Gate', sub: 'three questions, and a very thorough man', pic: 'guard-0', alt: 'The doctor in disguise before a guard who holds up his picture', idle: 'Doloresburg is behind this gate, and my stone is behind this gate, and in front of it is a man with my picture. I am wearing something, so that nobody knows me. It is a good likeness, the picture.', pica: 'Say nothing. Or say something. But do not say yes.', hint: '', bare: '' },
};
const WHO: Record<Who, (k: Gate) => string> = { them: k => (k === 'troll' ? 'The Troll Drank It' : 'His Mother Drank It'), me: () => 'You Drank It', bridge: () => 'The Bridge Got It' };
/** One thing after another that he can do; every one with its picture. */
const pick = (act: string, icon: string, label: string, c = '') => `<button class="food ${c}" data-act="${act}">${img(icon, 84)}<span><b>${label}</b></span></button>`;
const choices = (rows: string[]) => `<div class="picks n${rows.length}">${rows.join('')}</div>`;
const goodsOf = (g: Game) => GOOD_IDS.filter(k => g.s.goods[k]);
/** Whose things these are, and what a touch does. */
const ASK: Partial<Record<Mode, string>> = { dress: '<b>From my bag.</b> Touch a thing, and I put it on.', trap: '<b>From my bag.</b> Touch a thing, and I set it down.', nose: '<b>From my bag.</b> Touch a thing, and I hold it under his nose.', scare: '<b>From my bag.</b> Touch a thing, and I hide it behind my back.', show: '<b>From my bag.</b> Touch a thing, and I hold it up.' };
/** Everything on the table, to take one thing from it. */
function bag(g: Game, on: (Carry | undefined)[], goods = false) {
  const all: Carry[] = [...(goods ? goodsOf(g) : []), ...g.left], tried = g.s.work.tried, n = Math.ceil(all.length / PLENTY), at = Math.min(g.s.shelf ?? 0, Math.max(0, n - 1));
  return `<p class="from">${ASK[g.s.mode!] ?? ''}</p><div class="grid shelf hold">${all.slice(at * PLENTY, (at + 1) * PLENTY).map(t => `<button class="cell ${on.includes(t) ? 'on' : ''} ${tried.includes(t) && g.s.mode === 'nose' ? 'used' : ''}" data-act="use:${t}" aria-label="${called(t)}" title="${called(t)}">${img(isGood(t) ? 'good-' + t : 'thing-' + t, 96)}<em>×${g.has(t)}</em><span class="tag">${isGood(t) ? t : short(t)}</span></button>`).join('')}</div>${more(at, all.length, 'in my bag')}`;
}
/** The places on him, or on the ground, into which something goes. */
const slots = (g: Game, names: string[]) => `<div class="slots">${names.map((n, i) => { const t = g.s.work.slots[i]; return `<button class="${(g.s.slot ?? 0) === i ? 'on' : ''}" data-act="slot:${i}">${t ? img('thing-' + t, 96) : '<u>?</u>'}<span>${n}</span></button>`; }).join('')}</div>`;
/** The doctor as large as he is, with everything on him that he has put on. */
const dressed = (g: Game) => `<div class="figure">${img('who-doctor', 330, 'The doctor, dressed up')}${['head', 'hand', 'belly'].map((c, i) => { const t = g.s.work.slots[i]; return t ? img('thing-' + t, 100, short(t), 'wears ' + c) : ''; }).join('')}</div>`;
const BACK_ = ribbon('What else?', 'mode', 'blue');
const TITLE: Record<Mode, [string, string]> = { dress: ['A Habit Makes the Monk', 'head, hand, belly'], trap: ['A Trap', 'one thing to smell, one thing to go shut'], nose: ['Under His Nose', 'ah … ah …'], words: ['Eleven Years', 'what shall I tell him?'], name: ['What Is It Called?', 'he has taken out his pen'], scare: ['Not Yet', 'it must not see it coming'], show: ['Look Here', 'I hold something up'], bottle: ['Which Bottle?', 'whoever is meant by it, drinks it'] };
function doing(g: Game, p: Place, m: Mode): string {
  const s = g.s, w = s.work, echo = s.told ? `<p class="echo">${s.told.text}</p>` : '';
  if (m === 'dress') return `${slots(g, WEAR)}${bag(g, w.slots)}<div class="two">${BACK_}${w.slots.filter(Boolean).length === 3 ? calls(ribbon('Knock at the door', 'knock')) : ribbon('Knock at the door', 'knock')}</div>`;
  if (m === 'trap') return `${slots(g, SET)}${bag(g, w.slots)}<div class="two">${BACK_}${w.slots[0] && w.slots[1] ? calls(ribbon('Hide and wait', 'hide')) : ribbon('Hide and wait', 'hide', 'red', true)}</div>`;
  if (m === 'nose') return `<div class="meter" aria-label="How near he is to sneezing">${['Ah', 'ah', 'CHOO'].map((x, i) => `<b class="${w.ah > i ? 'on' : ''}">${x}</b>`).join('')}</div>${echo}${bag(g, [], true)}<div class="one">${BACK_}</div>`;
  if (m === 'show') return `${bag(g, [], p === 'town')}<div class="one">${BACK_}</div>`;
  if (m === 'bottle') return `${bottles(g, 'uncork')}<div class="one">${BACK_}</div>`;
  if (m === 'name') return `<div class="names">${CALLS.map(n => `<button data-act="name:${n}">${n}</button>`).join('')}</div><div class="txt">${pica('Take your time. He only wants yours if you are wrong.')}</div><div class="one">${BACK_}</div>`;
  if (m === 'words') { const E = ERRANDS[w.round]; return `<div class="txt">${echo}<p class="ask-me"><b>${E.from}:</b> “${E.says}”</p></div>${mine(`I go over to ${E.to}. It is four steps. And I say:`)}<div class="answers">${E.pass.map((a, i) => `<button class="food" data-act="pass:${i}"><span><b>${a.say}</b></span></button>`).join('')}</div>`; }
  if (!w.scare) return `${mine('With what? I hide it behind my back.')}${bag(g, [])}<div class="one">${BACK_}</div>`;
  return `<div class="behind">${img('thing-' + w.scare, 200, short(w.scare))}<i>behind my back</i></div><div class="txt"><p class="ask-me sky">${SKY[w.sky[w.at]][0]}</p></div><div class="two">${ribbon('Not yet', 'wait', 'blue')}${ribbon('Now!', 'now')}</div>`;
}
/** How it is there now. */
const AFTER: Record<Place, string> = { bridge: 'and nobody is sitting on it', abbey: 'and nobody is laughing', mine: 'and now they have to work again', swamp: 'and it is not quiet any more', market: 'and they are talking to each other', tower: 'and one jar is empty', fire: 'and nothing says hup', town: 'and he has not noticed it yet' };
const WON: Record<Place, string> = { bridge: '', abbey: 'abbey-after', mine: 'place-mine-won', swamp: 'frog-won', market: 'place-market-won', tower: 'collector', fire: 'mountain-calm', town: 'place-town-won' };
/** One of the places. */
function spot(g: Game, p: Place): Spread {
  const s = g.s, S = SPOT[p], told = s.told, won = s.won === p, m = s.mode;
  if (won) return { nav: false, gold: true,
    left: `${head(S.name, AFTER[p])}${p === 'bridge' ? crossing(g, 'mother') : live(WON[p], S.alt)}<div class="txt long"><p>${told?.text ?? ''}</p></div>`,
    right: `${head(S.sign[0], 'one of the eight')}<div class="gem-big">${img('stone-' + p, 330, S.sign[0])}</div>${mine(S.sign[1])}<div class="txt">${pica(S.sign[2])}</div><div class="one">${calls(ribbon('Take it home', 'keep'))}</div>` };
  // what he has set out, or held under a nose, stays where it is
  const w = s.work, [set, shut] = w.slots, lies = (t: Item, x: number, y: number, size: number) => `<img class="actor" style="left:${x}%;top:${y}%;width:${size}%" src="./art/thing-${t}.webp" alt="">`;
  const props = m === 'trap' ? (shut ? lies(shut, 70, 92, 17) : '') + (set ? lies(set, 70, 88, 11) : '') : p === 'swamp' ? `${w.ah ? `<i class="gulp g${w.ah}"></i>` : ''}${w.tried.includes('moustache') ? lies('moustache', 50, 61, 20) : ''}<img class="midge" src="./art/bit-fly.webp" alt="">` : '';
  const scene = m === 'dress' ? dressed(g) : live(S.pic, S.alt, props, true).replace('class="live"', `class="live ${p === 'swamp' && w.ah > 1 ? 'shivers' : ''}"`);
  const left = `${head(S.name, S.sub)}${scene}<div class="txt long">${m === 'dress' ? `<p class="mine">${s.work.slots.filter(Boolean).length ? 'I hardly know myself.' : 'Every monk has something on his head, something in his hand, and something round his belly.'}</p>` : `<p>${told?.text ?? S.idle}</p>${told ? (told.pica ? pica(told.pica) : '') : pica(S.pica)}`}</div>`;
  if (m) return { nav: true, left, right: head(...TITLE[m]) + doing(g, p, m) };
  const rows = S.clues.map(([label, icon], i) => pick('clue:' + i, icon, label, s.clues.includes(p + ':' + i) ? 'known' : ''));
  const [mode, label, icon] = S.way!; if (p !== 'market' || s.work.round < ERRANDS.length) rows.push(pick('mode:' + mode, icon, label));
  if (p === 'market') { rows.push(pick('mode:show', 'thing-hanky', 'Show them something')); if (s.coins >= s.price) rows.push(pick('halves', 'coin', `Buy both halves: ${s.price} coins`)); }
  if (s.bottles.length) rows.push(pick('mode:bottle', 'bottle', 'Open a bottle'));
  rows.push(pick('barge', 'doc-head', S.barge[0], 'rash'));
  return { nav: true, left, right: `${head('What Now?', told?.kind === 'no' ? 'that was not it' : 'I could look first. I never do')}${choices(rows)}` };
}
function road(g: Game): Spread {
  const s = g.s, said = s.said, gate = said?.by ?? g.gate, p = s.here;
  if (!s.tired && p && (s.won || (!gate && !said))) return spot(g, p);
  if (s.tired || !p || !gate) return { nav: true, left: `${head('The Road', s.tired ? 'by night' : 'nobody on it')}<div class="scene">${img('road', 594, 'The doctor on the mountain road')}</div>`, right: `${head(s.tired ? 'Too Dark' : 'Where To?', s.tired ? 'and too late' : 'it is all the same to the road')}<div class="txt low">${doctor(s.tired ? 'I cannot see my own beak. I walk by day, and I sell by night. Tomorrow, then.' : 'I could go anywhere now. That is the trouble with it.')}</div><div class="one">${s.tired ? ribbon('Home', 'go:hut') : ribbon('Unroll the map', 'where')}</div>` };
  const L = PLACE[gate as 'troll'], own = gate === 'troll' || gate === 'mother';
  const left = `${head(L.name, L.sub)}${own ? crossing(g, gate as Keeper) : live(`guard-${s.disguise}`, L.alt, '', true)}<div class="txt"><p>${said?.text && own ? said.text : L.idle}</p>${said ? '' : pica(L.pica)}</div>`;
  if (said?.over) return { nav: false, gold: true, left, right: own ? `${gate === 'troll' ? head('One Down', 'but who is that behind him?') : head('What Is That?', 'where she was sitting')}<div class="txt low">${gate === 'troll' ? pica('I have seen better. I have done better. Go on.') : doctor('So that is what they were sitting on.') + pica('That is mine. I dropped it there on purpose.')}</div><div class="one">${gate === 'troll' ? ribbon('Go on', 'on') : calls(ribbon('Take the stone', 'on'))}</div>` : `${head('Come In', 'he holds the gate for me')}<div class="txt"><p>${said.text}</p></div><div class="txt low">${pica('Madam, he said. I am going to remember that.')}</div><div class="one">${ribbon('Into the town', 'on')}</div>` };
  if (!own) {
    const q = s.guard; if (!q) return { nav: true, left, right: '' };
    if (q.shut) return { nav: true, left, right: `${head('The Hatch Is Shut', 'that was not it')}<div class="txt"><p>${q.reply}</p>${pica('One thing. I told you one thing.')}</div><div class="one">${ribbon('Another disguise', 'hat')}</div>` };
    const Q = QUESTIONS[q.ask[q.at]];
    return { nav: true, left, right: `${head(`The ${['First', 'Second', 'Third'][q.at]} Question`, 'he reads it from a list')}<div class="txt">${q.reply ? `<p>${q.reply}</p>` : ''}<p class="ask-me">“${Q.ask}”</p></div><div class="answers">${Q.answers.map((a, i) => `<button class="food" data-act="answer:${i}"><span><b>${a.say}</b></span></button>`).join('')}</div>` };
  }
  if (s.ready) return { nav: false, left: left.replace(L.idle, 'I have drunk it. Something is happening to me.'), right: able(g, gate as Keeper) };
  const wrong = 'Hm. The wrong bottle, I think.', title = said?.who && s.pick === undefined ? head(said.kept ? 'She Does Not Drink' : WHO[said.who](gate), said.bottle ? potion(said.bottle).name : '') : head('What Would Help?', L.hint);
  if (s.pick !== undefined && s.bottles[s.pick]) return { nav: true, left, right: title + choose(g, gate as Keeper) };
  const sigh = said && !said.kept ? wrong : '', rash = pick('barge', 'doc-head', gate === 'troll' ? SPOT.bridge.barge[0] : 'Reach under her', 'rash');
  if (s.bottles.length) return { nav: true, left, right: `${title}${sigh ? `<div class="txt">${doctor(wrong + ' There is still another one.')}</div>` : ''}${bottles(g, 'pick', true)}${s.tried ? `<div class="one">${ribbon('Home for today', 'home', 'blue')}</div>` : `<div class="picks low1">${rash}</div>`}` };
  if (s.tried) return { nav: true, left, right: `${title}<div class="txt low">${doctor(sigh ? `${wrong} I shall have to do it again. These were not the right things. Pica will have to fly once more.` : 'And I have no bottle left. Pica will have to fly once more.')}</div><div class="one">${calls(ribbon('Home', 'home'))}</div>` };
  return { nav: true, left, right: `${title}<div class="txt low">${doctor(L.bare)}</div><div class="picks">${g.left.length > 1 ? pick('go:pot', 'pot-bare', 'Brew something first') : pick('go:hut', 'pica', 'Feed the magpie first')}${rash}</div>` };
}
/** What he looks like when they have finished with him. */
function hurt(g: Game): Spread {
  const s = g.s, p = s.hurt ?? 'abbey', B = SPOT[p].barge, own = s.told;
  return { nav: true,
    left: `${head(own ? 'That Went Wrong' : B[1], own ? 'and then I was at home' : 'it was quick, at least')}<div class="ouch">${img('doc-hurt', 400, 'The doctor with a black eye and a plaster')}</div>`,
    right: `${head('What Happened', 'as far as I remember')}<div class="txt long"><p>${own ? own.text : B[2]}</p>${pica(own?.pica ?? (own ? 'Did you knock?' : B[3]))}</div>${s.tired ? mine('For today I have had enough.') : mine('The sheep on the stone hums. By noon I can stand again.')}<div class="two">${s.tired ? ribbon('Light the stall', 'go:stall', 'blue') + ribbon('Good night', 'sleep') : ribbon('To the hut', 'go:hut', 'blue') + ribbon('Out again', 'where')}</div>` };
}
/** What he is looking for, and what he has. */
function stones(g: Game): Spread {
  const s = g.s, n = s.stones.length, gone = g.done && !s.whole, have = gone ? s.stones.filter(p => p !== 'abbey') : s.stones, last = s.stones[n - 1];
  return { nav: !gone, gold: gone,
    left: `${head('The Eight Stones', gone ? 'seven of them' : n ? `${num(n)} ${n === 1 ? 'is' : 'are'} back` : 'none of them is here')}${fireplace(have, s.tired ? last : '', 520)}${gone ? mine('I put them all in. I counted them. I counted them again. Then I looked at Pica. Pica was looking at the ceiling.') : mine(s.whole ? 'It hums when it rains. In eight voices, and Pica.' : n ? 'There is a hum in the chimney now. It is not in tune yet.' : 'Eight holes in the wall, and it draws through every one of them.')}${gone ? '' : `<div class="one">${s.tired ? ribbon('Home', 'go:hut') : ribbon('Unroll the map', 'where')}</div>`}`,
    right: gone ? `${head('One Is Missing', 'it was here this morning')}<div class="gem-big">${img('socket', 230, 'an empty place')}</div><div class="txt">${pica('What are you looking at me for?')}</div><div class="one">${calls(ribbon('Look up', 'nest'))}</div>`
      : `${head('Where They Are', 'and what they are good for')}<ul class="list">${PLACES.map(p => { const on = s.stones.includes(p); return `<li class="${on ? 'has' : ''}">${img(on ? 'stone-' + p : 'socket', 62)}<span><b>${on ? SPOT[p].sign[0] : SPOT[p].name}</b>${on ? SPOT[p].gift : SPOT[p].rumour}</span></li>`; }).join('')}</ul>` };
}
function nest(g: Game): Spread {
  const s = g.s, told = s.told;
  return { nav: false, gold: true,
    left: `${head('Under the Roof', 'I had never looked up')}${live('nest', 'Pica in her nest under the roof. In it are a spoon, a key, a button, and a yellow stone.')}<div class="txt">${told ? `<p>${told.text}</p>${pica(told.pica!)}` : '<p>There is the spoon I have been missing. There is my key. There are eleven of my buttons. And in the middle there is the sausage, and it is laughing.</p>' + pica('I found that.')}</div>`,
    right: `${head('The Last One', 'what now?')}${choices([pick('nest:take', 'walk-leg', 'Take it'), pick('nest:ask', 'doc-head', 'Ask for it nicely'), pick('nest:give', 'coin', s.coins ? 'Offer her a coin for it' : 'Offer her a button for it'), pick('nest:keep', 'pica', 'Let her keep it')])}` };
}

/** Lanterns, bubbles, and people who have not come to the doctor. They only happen to be passing. */
const FAIR = '<i data-bit="seller"></i>' + [28, 72].map(x => `<i class="lamp" style="left:${x}%"></i>`).join('') + [0, 1, 2, 3].map(i => `<img class="folk f${i}" src="./art/folk-${i}.webp" alt="">`).join('');
/** What really stands on the counter: his own bottles. */
const onCounter = (g: Game) => { const at = [22.5, 76.5, 30, 69, 37.5, 61.5]; return g.s.bottles.slice(0, 6).map((p, i) => `<img class="stands" style="left:${at[i]}%" src="./art/${flask(p)}.webp" alt="${potion(p).name}"><i class="bubble" style="left:${at[i]}%;--w:${i * .7}s"></i>`).join(''); };
/** Somebody, as he comes or as he goes; half well is a little of each. */
const patient = (n: number, how: 'ill' | 'cured' | 'half' | 'wrong' = 'ill') => { const f = (k: number, c = '') => `<img class="${c}" src="./art/buyer-${PATIENTS[n].id}-${k}.webp" alt="${k ? 'cured' : 'not well'}" draggable="false">`; return `<div class="patient ${how}">${how === 'half' ? f(0, 'l') + f(1, 'r') : f(how === 'cured' ? 1 : 0)}</div>`; };
const cash = (n: number, w = 34) => `${img('coin', w, n === 1 ? 'coin' : 'coins')}${n}`;
/** What lies on the counter, to sell. */
const ware = (g: Game, all: GoodId[]) => `<div class="counter"><b>My goods</b><div>${all.map(k => `<button data-act="haggle:${k}" aria-label="${GOODS[k].name}">${img('good-' + k, 84)}<em>×${g.s.goods[k]}</em></button>`).join('')}</div></div>`;
/** And what the man at the next stall has got hold of. */
const shop = (g: Game) => `<div class="counter next"><b>For sale</b><div>${g.s.wares.map((w, i) => `<button class="${!w.gone && g.s.coins < w.price ? 'dear' : ''}" data-act="${g.s.coins < w.price ? 'say:poor-' + w.price : 'get:' + i}" ${w.gone ? 'disabled' : ''} aria-label="${called(w.t)}, ${coins(w.price)}" title="${called(w.t)}">${img('thing-' + w.t, 84)}<em>${w.gone ? 'mine' : cash(w.price, 30)}</em></button>`).join('')}</div></div>`;
function stall(g: Game, say = ''): Spread {
  const s = g.s, S = s.stall, D = s.deal, wares = GOOD_IDS.filter(k => s.goods[k]), where = s.lands.includes('market') ? 'at the Market of Halves, by night' : 'in a village where nobody asks, by night', at = S.at, left = S.done.filter(d => !d).length;
  const l = `${head('Not a Doctor', where)}${live(`stall-bare-${s.day % 3}`, 'The doctor in disguise behind a stall. The sign says: Not a Doctor.', FAIR + onCounter(g))}<div class="till">${img('purse', 130)}<b>${s.coins}</b></div><div class="txt">${pica(say.startsWith('poor-') ? `You have ${s.coins ? num(s.coins) : 'nothing'}. It costs ${num(+say.slice(5))}. I could distract him.` : D ? (D.end === 'sold' ? 'You should have asked for more. You always should have.' : D.end === 'off' ? 'That was one word too many. I enjoyed it.' : D.asked > 1 ? 'Somebody is sweating, and it is not me. Again!' : 'There is more where that came from. Look at the left shoe.') : !s.bottles.length && !wares.length ? 'You have nothing to sell. You have a hat. Sell the hat.' : left ? 'If anybody asks, I am a hat.' : 'That was everybody. Count it again. I like the noise.')}</div>`;
  if (at !== undefined) {
    const n = S.who[at], c = BUYERS[n], d = S.done[at], next = `<div class="one">${ribbon('Next, please', 'whom:-1', 'blue')}</div>`;
    if (d) return { nav: true, gold: d.how === 'cured', left: l, right: `${head(d.how === 'cured' ? 'Cured!' : d.how === 'half' ? 'Half Cured' : 'Not Cured', d.how === 'cured' ? 'and that was it' : d.how === 'half' ? 'one of the two words was right' : 'but something has certainly happened')}${patient(n, d.how)}<div class="txt"><p class="verdict">${bare(c.who)}: <b>${d.mix ? d.mix.does + ' ' + d.mix.how : ''}</b> ${d.how === 'cured' ? '✓' : d.how === 'half' ? '½' : '✗'}</p><p>${d.text}</p></div><div class="paid-out">+ ${cash(d.pay, 60)}</div>${next}` };
    return { nav: true, left: l, right: `${head(c.who, 'needs something')}${patient(n).replace('patient ill', s.bottles.length ? 'patient ill less' : 'patient ill')}<div class="txt"><p class="ask-me">“${c.say}”</p></div>${s.bottles.length ? `<p class="from"><b>From my counter.</b> Which bottle shall it be?</p>${bottles(g, 'serve')}` : mine(`I have no bottle left. ${PATIENTS[n].think}`) + '<p class="from">It is on the paper in the hut now.</p>'}${next}` };
  }
  if (D) {
    const G = GOODS[D.good], H = HAGGLERS[D.who], price = (x: string) => x.replace('#', coins(D.offer)).replace(/([.?] )([a-z])/g, (_, p, c) => p + c.toUpperCase()), line = D.end === 'off' ? H.off : D.end === 'sold' ? '' : !D.asked ? price(H.open) : D.offer >= D.top ? price(H.last) : price(H.more[(D.asked - 1) % H.more.length]);
    return { nav: true, left: l, right: `${head(G.name, D.end === 'sold' ? 'sold' : D.end === 'off' ? 'still mine' : 'to sell')}<div class="deal ${D.end ?? ''}">${img('good-' + D.good, 230, G.name)}${D.end === 'off' ? '' : `<b class="price">${img('coin', 74)}${D.offer}</b>`}</div><div class="txt"><p class="ask-me"><b>${H.who}</b><br>${line ? `“${cap(line)}”` : H.glad}</p></div>${D.end ? `<div class="two">${ribbon('Back to the stall', 'deal', 'blue')}${D.end === 'off' ? ribbon('Is there anybody else?', 'haggle:' + D.good) : ''}</div>` : `<div class="two">${ribbon('Sold', 'take')}${calls(ribbon('More!', 'more', 'blue'))}</div><div class="one">${ribbon('Keep it', 'deal', 'blue')}</div>`}` };
  }
  return { nav: true, left: l, right: `${head('Who Is It Tonight?', 'something is wrong with every one of them')}<div class="loot">${S.who.map((w, i) => { const c = BUYERS[w], d = S.done[i]; return d ? `<div class="got paid who"><img src="./art/buyer-${PATIENTS[w].id}-${d.how === 'cured' ? 1 : 0}.webp" alt=""><span><b>${c.who}</b>${d.text}</span><em>+${d.pay}</em></div>` : `<button class="got who" data-act="whom:${i}"><img src="./art/buyer-${PATIENTS[w].id}-0.webp" alt=""><span><b>${c.who}</b>“${c.say}”</span></button>`; }).join('')}</div>${wares.length ? ware(g, wares) : ''}${shop(g)}<div class="two">${ribbon('Half a sausage: 1 coin', 'dinner', 'blue', s.coins < 1 || s.treats > 2)}${ribbon('Home', 'go:hut')}</div>` };
}

function over(g: Game): Spread {
  const s = g.s, w = s.wit.length, praise = w >= 18 ? 'Pica says nothing at all. It is the highest praise there is.' : w >= 9 ? 'Pica says I am less slow than I look.' : 'The rest I drank. My tongue is still green.';
  return { nav: false, gold: true,
    left: `${head('The Forks', `day ${num(s.day)}, towards evening`)}<div class="scene">${img('feast', 594, 'The people of Doloresburg come up the hill with their forks. There is cake on them.')}</div><div class="txt">${img('crystal', 170, 'The great crystal', 'float')}<p>${s.whole === 'give' ? 'She kept that as well. “I was going to give it back anyway,” said Pica. “It is a sausage.” And she dropped it' : '“What would I want with it?” said Pica. “It is a sausage.” And she dropped it'} into its place, all by herself. The pot rang like a bell. In it stood the great crystal, which can do anything one asks of it.</p><p>I had had my wish ready for thirty years. I opened my mouth.</p></div>`,
    right: `<h1>“Cake,” Said Pica</h1><div class="txt"><p>In the evening they came up the hill, all of them, with the forks. I had my hand on my hat. Then I saw what was on the forks.</p><p>The bell rings again as it should, the frogs sing, and two brothers share a stall. They asked me to come back. I said I would think about it. I live on a hill, in a hut with a hole in it, and with eight stones round the fire that hum when it rains.</p></div>${mine(`I brewed ${s.tries === 1 ? 'once' : num(s.tries) + ' times'}, and know ${s.sure.length ? num(s.sure.length) : 'none'} of her twenty-four words. ${w ? cap(num(w)) : 'None'} of them I had right before I drank. ${praise}`)}<h2 class="final">Score: ${g.score} of ${MOST}</h2><div class="txt">${pica('It can do anything, and it did. I do not know what you are complaining about. … Is there more?')}</div><div class="two">${ribbon('Stay a while', 'stay', 'blue')}${ribbon('Begin again', 'fresh')}</div>` };
}

/** The name of every chapter and its seal, for the leaf that falls before it opens. */
const CHAPTER: Partial<Record<View, string>> = { how: 'How to Play', letter: 'The Day After', map: 'The Map', hut: 'The Hut', catch: 'Pica Is Back', thing: 'The Table', songs: 'Her Songs', books: 'The Books', pot: 'The Cauldron', drink: 'A Sip', stall: 'The Stall', over: 'The Forks', stones: 'The Eight Stones' };
export function chapter(g: Game): { pic: string; name: string } | undefined {
  const v = g.s.view, p = g.s.here; if (v === 'road') return p && { pic: { bridge: 'bridge', abbey: 'abbey', mine: 'mine', town: g.gate ? 'guard' : 'town', swamp: 'frog', market: 'market', tower: 'collector', fire: 'mountain' }[p], name: g.gate === 'guard' ? 'The Town Gate' : SPOT[p].name };
  if (v === 'hurt' || v === 'nest') return undefined;
  const name = CHAPTER[v]; return name ? { pic: v, name } : undefined;
}
/** Points, as in the good old days. */
export const plate = (n: number, gold: number, have: number) => `<button class="eight" data-act="go:stones" aria-label="${have} of eight stones">${PLACES.map((_, i) => `<i class="${i < have ? 'on' : ''}"></i>`).join('')}</button><div class="score" aria-live="polite">Score: <b>${n}</b> of ${MOST}</div><div class="purse" aria-label="${coins(gold)}">${img('purse', 58)}<b>${gold}</b></div>`;
/** A small picture beside every word in the menu. */
export const SIGNS: Partial<Record<View, string>> = {
  map: '<path d="M4 10L16 5L28 10L38 5V30L28 35L16 30L4 35ZM16 5V30M28 10V35"/>', hut: '<path d="M4 20L21 5L38 20M9 17V35H33V17M18 35V25H25V35"/>', thing: '<path d="M2 17H40M7 17V36M35 17V36M13 17V9H21V17M26 17L32 6"/>', songs: '<path d="M14 31V8L34 4V26"/><ellipse cx="9.500" cy="31" rx="5" ry="4" fill="currentColor"/><ellipse cx="29.500" cy="26.500" rx="5" ry="4" fill="currentColor"/>',
  books: '<path d="M4 6H12V35H4ZM12 11H20V35H12ZM22 12L30 9L39 33L31 36Z"/>', pot: '<path d="M4 15H38M7 15C5 30 12 34 21 34S37 30 35 15M10 34L7 38M32 34L35 38M16 9q-3-3 0-6M26 9q-3-3 0-6"/>', stall: '<path d="M4 15L9 5H33L38 15M4 15q4 7 8.500 0q4.500 7 8.500 0q4.500 7 8.500 0q4 7 8.500 0M8 20V36M34 20V36M8 28H34"/>', stones: '<path d="M12 5H30L38 16L21 36L4 16ZM4 16H38M12 5L21 16L30 5M21 16V36"/>' };
export const NAV: [View, string, View[]][] = [['map', 'map', ['map', 'road']], ['hut', 'hut', ['hut', 'catch', 'hurt']], ['thing', 'table', ['thing']], ['songs', 'songs', ['songs']], ['books', 'books', ['books']], ['pot', 'cauldron', ['pot', 'drink']], ['stall', 'stall', ['stall']], ['stones', 'stones', ['stones']]];

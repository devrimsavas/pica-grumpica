import { effect, type Keeper, type State, type Who } from './bridge';
import LIVE from './live.json';
import { BOOKS } from './books';
import { about, FIZZ, isJunk, JUNK, type Item } from './junk';
import { GOOD_IDS, GOODS, HAGGLERS, type GoodId } from './goods';
import { song } from './nonsense';
import { FLAG, PLACES, WAY } from './roads';
import { MOST } from './score';
import { HOWS, isDo, THING_IDS, THINGS, type BookId, type Region, type ThingId, type Word } from './words';
import { potion, type Mix } from './potions';
import { BUYERS, LAND, QUESTIONS, type Gate } from './world';
import { type Food, type Game, type View } from './game';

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
const head = (t: string, sub: string) => `<h1>${t}</h1><h2>${sub}</h2>`;
/** What Pica says always comes with her picture. */
const pica = (t: string) => `<div class="pica">${img('pica', 104, 'Pica')}<p>“${t}”</p></div>`;
/** And what the doctor says, with his. */
const doctor = (t: string, pic = 'head') => `<div class="pica doc">${img('doc-' + pic, 104, 'The doctor')}<p>“${t}”</p></div>`;
/** Something that wants to be touched. */
const calls = (r: string) => r.replace('class="rib"', 'class="rib calls"');
const coins = (n: number) => `${num(n)} ${n === 1 ? 'coin' : 'coins'}`;
const mine = (t: string) => `<p class="mine">${t}</p>`;

/** The word written at a thing: pencil while it is a guess, ink with a tick once the taste has proved it. */
const tag = (g: Game, t: Item) => { const w = g.word(t), sure = g.sure(t), dud = g.s.duds.includes(t); return `<span class="tag ${sure ? 'sure' : dud ? 'dud' : w ? 'pen' : ''}">${dud ? '✗ no word' : (sure ? '✓ ' : '') + (w ? w + (sure ? '' : ' ?') : '. . .')}</span>`; };
function chips(g: Game, t: Item) {
  if (g.settled(t)) return `<div class="orn" aria-hidden="true"></div><h2 class="big">${isJunk(t) ? '✗ no word' : '✓ ' + THINGS[t].word}</h2>`;
  const open = g.words, row = (ws: Word[]) => ws.map(w => {
    const on = g.word(t) === w, at = g.s.seen.find(o => o !== t && g.s.guess[o] === w);
    return `<button class="chip ${on ? 'pen' : ''}" data-act="pen:${w}" aria-pressed="${on}">${img('word-' + w.replace(' ', '-'), 104)}<span>${w}</span>${at ? img('thing-' + at, 44, 'pencilled at the ' + short(at), 'at') : ''}</button>`;
  }).join('');
  const does = open.filter(isDo), hows = HOWS.filter(w => open.includes(w)), n = Math.max(does.length, hows.length);
  return `<div class="chips ${n > 4 ? 'most' : ''}"><b>it does</b><div>${row(does)}</div><b>or it is how</b><div>${row(hows)}</div></div>`;
}
const SHORT: Record<ThingId, string> = { glasses: 'spectacles', nightcap: 'nightcap', candle: 'candle', rope: 'rope', feather: 'feather', tooth: 'tooth', comb: 'comb', boot: 'boot', pipe: 'pipe', sock: 'sock', slipper: 'slipper', jar: 'jar', knob: 'door knob', joke: 'joke', ladder: 'ladder', jack: 'box', hanky: 'handkerchief', leg: 'wooden leg', clock: 'clock', gloves: 'gloves', toast: 'toast', bellows: 'bellows', pocket: 'pocket', spur: 'spur' };
const short = (t: Item) => (isJunk(t) ? JUNK[t].short : SHORT[t]);

export interface Spread { left: string; right: string; wide?: string; nav: boolean; gold?: boolean }
export function spread(g: Game, saved: boolean, say = ''): Spread {
  const s = g.s;
  switch (s.view) {
    case 'title': return title(saved);
    case 'how': return how();
    case 'letter': return letter();
    case 'map': return map(g, say);
    case 'hut': return hut(g);
    case 'catch': return caught(g);
    case 'thing': return table(g);
    case 'songs': return songs(g);
    case 'books': return books(g);
    case 'pot': return pot(g);
    case 'drink': return drink(g);
    case 'stall': return stall(g);
    case 'road': return road(g);
    case 'over': return over(g);
  }
}

const title = (saved: boolean): Spread => ({ nav: false, left: '', right: '', wide: `<div class="menu">${ribbon('Open the Book', 'fresh')}${saved ? ribbon('Go On', 'resume', 'blue') : ''}${ribbon('How to Play', 'go:how', 'blue')}</div>` });

function how(): Spread {
  const row = (pic: string, w: number, t: string, p: string) => `<div class="how">${img(pic, w)}<p><b>${t}</b>${p}</p></div>`;
  return { nav: false,
    left: `${head('How to Play', 'in the doctor’s own words')}${row('pica', 74, 'Feed her', 'A crust, and she flies. She brings what she likes. Half of it is good for something, and she will not say which half.')}${row('song-candle-0', 190, 'Hear her sing', 'In many things hides one word. Look where the song and my picture do not agree. Some songs are only songs.')}${row('word-fly', 150, 'Guess the word', 'Pencil it in. It can be rubbed out as often as you like.')}`,
    right: `<div class="gap"></div>${row('pot-bare', 150, 'Brew two', 'One word that does, and one that says how, and it is a potion. Anything else goes bang.')}${row('word-see', 150, 'Two right? Ink!', 'Then the words are certain, and her song turns to gold.')}${row('bridge', 190, 'Take the road', 'Try the bottles on whoever is in the way. A wrong one costs nothing but dignity.')}${row('seal-stall', 150, 'Mind the stall', 'At night I sell what is left, in a hat. Coins buy better dinners, and pieces of the map.')}<div class="one">${ribbon('Back to the cover', 'go:title')}</div>` };
}

function letter(): Spread {
  return { nav: false,
    left: `${head('Out of Town', 'one of us is looking back')}<div class="scene">${img('road', 594, 'The doctor walks a lonely mountain road with a sack on a stick. Pica sits on his back and glares at the town behind them.')}</div><div class="txt">${pica('I was not thrown out. I left at the same time, in the same direction.')}</div>`,
    right: `<h1>The Day After</h1><div class="txt"><p>The people of Doloresburg used forks. I had cured most of them, but “most” is a word that people hold against you.</p><p>So now I live on a mountain, in a hut with a hole in it, with a magpie called Pica. I feed her. She steals for me. I never asked her to, and she never asks me what I want.</p><p>I have found out one thing. <b>In some of the things she steals there hides one word.</b> Put two of them in a pot, one that <b>does</b> and one that says <b>how</b>, and you have a potion. Put in a turnip, and you have a hole in the roof.</p><p>There is a bridge, and behind it a country where nobody knows my name. On the bridge there is a troll.</p></div><div class="two">${ribbon('Unroll the map', 'go:map')}</div>` };
}

/** Places on the big map: x, y, width and height on the sheet of 1420 by 930. */
const SPOTS: [string, string, number, number, number, number][] = [['go:hut', 'Our hut', 515, 330, 150, 150], ['say:abbey', 'The abbey', 330, 440, 190, 170], ['say:quarry', 'The troll quarry', 600, 490, 180, 140], ['go:road', 'The bridge', 742, 395, 140, 110], ['say:town', 'Doloresburg', 420, 670, 200, 160], ['say:sea', 'A sea serpent', 130, 780, 180, 150], ['say:swamp', 'the Frog King’s swamp', 975, 415, 200, 150], ['say:tower', 'the Collector’s tower', 1205, 270, 170, 210], ['say:market', 'the Market of Halves', 1020, 680, 210, 150], ['say:fire', 'Mount Hiccup', 1240, 710, 200, 180]];
const REMARK: Record<string, string> = {
  abbey: 'They pray, they sleep, they leave things lying about. Pica is often there.', quarry: 'Dwarfs dig, trolls lose teeth. Pica says that she only looks.', town: 'The town of forks. On other maps it is called Doloresburg. No. Never again.', sea: 'I drew it because the corner was empty. Then it moved.',
  ship: 'It has been looking for the edge of the map for years. I could draw it one.',
  swamp: 'Four hundred frogs and one King, who is afraid of being kissed.', market: 'Everything here is sold in halves, and nobody asks where the other half is. Pica asks. She does not wait for the answer.', tower: 'He collects names, and keeps them in jars.', fire: 'It has had the hiccups since the spring. She comes back from there quickly.',
  bridge: 'The bridge is behind me. I sometimes hear somebody calling for his mother.',
  '': 'What I know, I drew myself. The clouds lift for those who go there, or for those who pay.',
};
const CLOUDED: Partial<Record<Region, string>> = { swamp: 'Under these clouds something croaks.', market: 'I hear music through the clouds, and somebody haggling.', tower: 'Under these clouds it is very quiet, and somebody is counting.', fire: 'The paper is warm here. I am not sure I want to know.' };
function map(g: Game, say: string): Spread {
  const s = g.s, fresh = say.startsWith('new-') ? say.slice(4) as Region : undefined, at = (fresh ?? say) as Region, shut = CLOUDED[at] && !s.lands.includes(at), price = shut ? LAND[at].price : 0;
  const text = fresh ? `<span>“One cloud less. I am hungry.” ${REMARK[fresh]}</span>` : shut ? `<span>${CLOUDED[at]} The piece costs ${coins(price)}. I have ${coins(s.coins)}.</span>${s.coins >= price ? `<button class="buy" data-act="buy:${at}">Buy it</button>` : ''}` : `<span>${REMARK[say] ?? REMARK['']}</span>`, ways = s.tired ? [] : g.ways, where = say === 'where' ? `<span>${ways.length > 1 ? 'Where shall I go today? The flags are up where the road is open.' : 'There is only one way left.'}</span>` : '';
  const veils = (Object.keys(CLOUDED) as Region[]).filter(r => !s.lands.includes(r) || r === fresh).map(r => `<img class="veil ${r === fresh ? 'lifts' : ''}" src="./art/veil-${r}.webp" alt="" draggable="false">`).join('');
  const half = (right: boolean) => `<div class="sheet"><img class="wave" src="./art/map-waves-0.webp" alt=""><img class="wave two" src="./art/map-waves-1.webp" alt=""><button class="ship" data-act="say:ship" aria-label="A ship"><img src="./art/ship.webp" alt=""></button><div class="serpent">${img('serpent', 302)}${bits('serpent')}</div>${img('map-land', 1420, right ? '' : 'The big map', 'land')}${!s.passed.includes('troll') || (!s.passed.includes('mother') && s.now?.troll && !['gone', 'away'].includes(s.now.troll)) ? `<img class="on-bridge ${s.now?.troll === 'asleep' || s.now?.troll === 'snoring' ? 'lies' : ''}" src="./art/map-troll.webp" alt="">` : ''}${!s.passed.includes('troll') ? bit('map-land', 'troll-blink') + bit('map-land', 'troll-tongue') : ''}${s.lands.includes('swamp') ? bit('map-land', 'frog-blink') : ''}<i class="puff" style="left:528px;top:206px"></i>${s.lands.includes('fire') ? '<i class="puff big" style="left:1226px;top:618px"></i>' : ''}<svg class="trails" viewBox="0 0 1420 930" aria-hidden="true">${PLACES.filter(p => s.walked.includes(p)).map(p => `<path d="${WAY[p]}"/>`).join('')}<path class="now"/></svg>${veils}${SPOTS.map(([a, n, x, y, w, h]) => `<button data-act="${a === 'go:road' && s.passed.includes('mother') ? 'say:bridge' : a}" aria-label="${n}" style="left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px"></button>`).join('')}${ways.map(p => `<button class="flag" data-act="walk:${p}" style="left:${FLAG[p][1]}px;top:${FLAG[p][2]}px"><svg viewBox="0 0 60 60" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M14 56V6L50 18L14 32" fill="${RED}"/></svg><b>${FLAG[p][0]}</b></button>`).join('')}<i class="walker"><img class="leg" src="./art/walk-leg.webp" alt=""><img class="leg two" src="./art/walk-leg.webp" alt=""><img class="trunk" src="./art/walk-body.webp" alt=""></i><i class="flew"><b></b></i></div><div class="remark">${where || text}</div>`;
  return { nav: true, left: half(false), right: half(true) };
}

const GRUMBLE = ['It rains in. It rained in yesterday too. I am only saying.', 'I was asleep. I was dreaming of a town with no doctors in it.', 'You hum when you read. You hum flat.', 'I moved your hat. You will not find it. It is on your head.', 'Somebody has to do the work here, and it has wings.', 'The owl says good morning. I told her to stop.', 'Do you know what other magpies get? Neither do I. More.'];
const TIRED = ['I am going to sleep now. Whatever it is, it is no.', 'I am going to sleep now. If somebody comes, I am a hat.', 'I am going to sleep now. Do not hum.'];
function hut(g: Game): Spread {
  const s = g.s, bed = !!s.tired, full = s.flown || bed, say = bed ? TIRED[s.day % 3] : full ? ['I have flown. I am full. I am a closed shop.', 'Not today. My wings are in a meeting.', 'Ask me tomorrow, with your mouth shut and your hand open.'][s.day % 3] : s.day === 1 ? 'I am hungry. I do not fly hungry. I do not do anything hungry, except this.' : GRUMBLE[s.day % GRUMBLE.length];
  return { nav: true,
    left: `${head('The Hut', `day ${num(s.day)} on the mountain`)}<div class="hut ${bed ? 'dusk' : ''}">${img('hut', 600, 'The doctor in his hut, rain in the window')}${img(bed ? 'pica-asleep' : 'pica', 92, bed ? 'Pica asleep on her perch' : 'Pica on her perch', 'perch')}${bed ? '<i class="z">Z</i><i class="z b">z</i><i class="z c">Z</i>' : ''}</div><div class="txt">${bed ? pica(say).replace('art/pica.', 'art/pica-asleep.') : pica(say)}</div>`,
    right: `${head(bed ? 'Pica Is Asleep' : full ? 'She Has Eaten' : 'Feed the Magpie', full ? 'nothing more will be stolen today' : 'and see what she comes back with')}<button class="map" data-act="go:map" aria-label="Open the big map">${img('map-known', 594, 'A map of what I know: our hut, the abbey, the troll quarry and the bridge')}</button>${bed ? `<div class="txt">${doctor('It is dark. I could put on a hat and light the stall. Or I could sleep, like some people.')}</div><div class="two">${ribbon('Light the stall', 'go:stall')}${calls(ribbon('Good night', 'sleep', 'blue'))}</div>` : full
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
    left: `${head('Pica Is Back', 'and she has been everywhere')}${img('pica-fly', 470, 'Pica flying', 'mid fly')}<div class="txt">${pica(BACK[g.s.day % BACK.length])}${c.leaf ? `<p>And stuck to her foot: <b>most of a book</b>.</p>` : ''}</div>${c.good ? `<div class="ware">${img('good-' + c.good, 100)}<span><b>${GOODS[c.good].name}</b><i>to sell</i>${GOODS[c.good].look}</span></div>` : ''}`,
    right: `${head('On the Table', 'what am I to do with all this?')}<div class="loot ${many ? 'many' : 'four'}">${c.things.map(t => `<button class="got" data-act="look:${t}">${img('thing-' + t, 110)}<span><b>${about(t).name}</b><i>${about(t).from}</i>${many ? '' : `“${about(t).proud}”`}</span></button>`).join('')}</div><div class="two">${fresh.length ? ribbon('Hear her sing', 'song:' + fresh[g.s.day % fresh.length], 'blue') : c.leaf ? ribbon('Open the book', 'read:' + c.leaf, 'blue') : ribbon('To the table', 'look:' + c.things[0], 'blue')}${ribbon('To the cauldron', 'go:pot')}</div>` };
}

/** Whatever she has brought lies on the table, twelve things at a time. */
const PLENTY = 12;
const part = (g: Game, all: Item[]) => Math.min(g.s.shelf ?? 0, Math.max(0, Math.ceil(all.length / PLENTY) - 1));
const tabs = (g: Game, all: Item[]) => all.length <= PLENTY ? '' : `<div class="tabs">${Array.from({ length: Math.ceil(all.length / PLENTY) }, (_, i) => `<button data-act="shelf:${i}" class="${i === part(g, all) ? 'on' : ''}">${['this end', 'the middle', 'that end'][i]}</button>`).join('')}</div>`;
const some = (g: Game, all: Item[]) => all.slice(part(g, all) * PLENTY, (part(g, all) + 1) * PLENTY);
/** Two guesses that make a sentence: now one wants to know. */
const ready = (g: Game) => { const w = g.left.map(t => g.word(t)).filter(x => !!x); return w.some(x => isDo(x!)) && w.some(x => !isDo(x!)); };
function table(g: Game): Spread {
  const s = g.s, t = s.open && s.seen.includes(s.open) ? s.open : s.seen[0], A = about(t);
  const grid = some(g, s.seen).map(k => `<button class="cell ${k === t ? 'on' : ''} ${s.bag[k] ? '' : 'used'}" data-act="look:${k}" aria-label="${about(k).name}">${toy(k, 108)}<em>${s.bag[k] ? '×' + s.bag[k] : 'gone'}</em>${tag(g, k)}</button>`).join('');
  const left = `${head('The Table', 'in some of it hides a word')}${tabs(g, s.seen)}<div class="grid">${grid}</div>${mine(s.sure.length === THING_IDS.length ? 'All twenty-four. I shall never get bored again, or sleep.' : 'Pencil is a guess. When two guesses are right in one pot, I write them in ink.')}`;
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
function books(g: Game): Spread {
  const s = g.s, b: BookId = s.book && s.leaves.includes(s.book) ? s.book : s.leaves[0], B = BOOKS[b], n = Math.min(s.page ?? 0, Math.floor(B.entries.length / 2)), last = Math.floor(B.entries.length / 2);
  const entry = (i: number, no: string) => { const e = B.entries[i]; return e ? `<div class="entry"><h2>${e.when ?? ''}</h2>${e.text.map(p => `<p>${p}</p>`).join('')}${e.pic ? img('doodle-' + e.pic, 330, '', 'doodle') : ''}</div>${no}` : `<div class="entry"><p class="mine">${B.note}</p></div>`; };
  const shelf = s.leaves.length > 1 ? `<div class="tabs books">${s.leaves.map(x => `<button data-act="read:${x}" class="${x === b ? 'on' : ''}">${{ leonarda: 'Leonarda', reteto: 'Reteto', anura: 'Princes', halvard: 'Halves', ottoline: 'Hiccups' }[x]}</button>`).join('')}</div>` : '';
  const left = n ? entry(n * 2 - 1, '') : `${head(B.title, B.author)}<div class="plate">${img(b, 480, `A drawing from ${B.title}`)}</div>${mine('My note on the author: ' + B.about + '.')}`;
  return { nav: true, left: `${shelf}${left}`, right: `${entry(n * 2, '')}<div class="two">${n ? ribbon('Back', 'leaf:' + (n - 1), 'blue') : ''}${n < last ? ribbon('Turn the page', 'leaf:' + (n + 1)) : n ? ribbon('To the beginning', 'leaf:0') : ''}</div>` };
}

function pot(g: Game): Spread {
  const s = g.s, have = s.seen.filter(t => (s.bag[t] ?? 0) > 0 || s.pot.includes(t)), [a, b] = s.pot;
  const n = s.pot.length, hint = !n ? 'Two things go in. Which two, nobody has told me.' : n === 1 ? `${cap(short(a))}. And what else?` : n === 2 ? `${cap(short(a))} and ${short(b)}. We shall see. I shall stand a little farther back.` : n === 3 ? 'Three? It looks at me as if it had expected better of me.' : 'It is getting rather full in there. Somebody has started pushing.';
  return { nav: true,
    left: `${head('The Cauldron', 'two things, one sentence, or a bang')}<div class="potbox">${img('pot-bare', 476, 'A cauldron over a fire')}${s.pot.map((t, i) => `<button class="in i${i}" data-act="put:${t}" aria-label="Take out the ${short(t)}">${img('thing-' + t, 158)}</button>`).join('')}</div>${mine(hint)}<div class="one tight">${ribbon('Boil it and see', 'brew', 'red', !s.pot.length)}</div>`,
    right: `${head('What There Is', 'touch a thing to put it in')}${tabs(g, have)}${have.length ? `<div class="grid shelf">${some(g, have).map(t => { const n = s.bag[t] ?? 0, on = s.pot.includes(t); return `<button class="cell ${on ? 'on' : ''}" data-act="put:${t}" aria-label="${about(t).name}, ${n} left">${img('thing-' + t, 108)}<em>×${n}</em>${tag(g, t)}</button>`; }).join('')}</div>` : ''}${have.length < 2 ? `<div class="txt"><p>That is not enough for a pot. ${s.flown || s.tired ? 'She has flown for today.' : 'She has to fly first.'}</p></div><div class="one">${ribbon(s.flown || s.tired ? 'Good night' : 'Feed the magpie', s.flown || s.tired ? 'sleep' : 'go:hut', 'blue')}</div>` : ''}${s.bottles.length ? `<p class="mine">${cap(num(s.bottles.length))} ${s.bottles.length === 1 ? 'bottle stands' : 'bottles stand'} on the shelf.</p>` : ''}` };
}

/** What is still there after this pot, so that one knows whether there will be another. */
const rest = (g: Game) => g.left.length ? `<div class="rest"><b>Still on the table</b><div>${g.left.slice(0, 14).map(t => `<span>${img('thing-' + t, 54)}<em>×${g.s.bag[t]}</em></span>`).join('')}</div></div>` : '<div class="rest"><b>Nothing left on the table</b></div>';
const next = (g: Game) => g.left.length > 1 ? ribbon('Brew something else', 'go:pot', 'blue') : g.s.flown || g.s.tired ? ribbon('Good night', 'sleep', 'blue') : ribbon('Feed the magpie', 'go:hut', 'blue');
/** In the pot, when it has gone wrong. */
function mishap(k: keyof typeof FIZZ, all: Item[]) {
  const [a, b = a] = all, two = all.map((t, i) => img('thing-' + t, 130, '', 'part p' + i)).join('');
  return `<div class="potbox fx fx-${k}">${img('pot-bare', 476, FIZZ[k].title)}${k === 'lone' ? `<span class="bath">${img('thing-' + a, 170)}</span>` : k === 'bang' || k === 'many' ? img('fizz-burst', 420, '', 'burst') + two : k === 'chimney' ? two : k === 'puff' ? img('fizz-smoke', 360, '', 'smoke2') : k === 'foam' ? img('fizz-foam', 440, '', 'foam') : k === 'run' ? `<span class="runs">${img('fizz-legs', 100, '', 'legs')}${img('thing-' + (isJunk(b) ? b : a), 150)}</span>` : img('fizz-stone', 230, '', 'stone')}</div>`;
}
const WHERE: Record<Gate, string> = { troll: 'the bridge', mother: 'the bridge', frog: 'the Frog King', guard: 'the tower', collector: 'the Collector', mountain: 'the mountain' };
function drink(g: Game): Spread {
  const s = g.s, r = s.tasted; if (!r) return pot(g);
  const pair = `<div class="pair n${r.pair.length}">${r.pair.map(t => `<button class="cell ${g.sure(t) ? 'ink' : ''}" data-act="look:${t}" aria-label="${about(t).name}">${img('thing-' + t, 170)}${tag(g, t)}</button>`).join('<b>+</b>')}</div>`;
  if (r.fizz) {
    const F = FIZZ[r.fizz], bad = r.pair.filter(isJunk), who = bad.map(short).join(' and in the ');
    return { nav: true, left: `${head(F.title, F.sub)}${mishap(r.fizz, r.pair)}<div class="txt">${r.fizz === 'bang' || r.fizz === 'many' ? doctor(F.text, 'soot') : `<p>${F.text.replace('%', short(bad[bad.length - 1] ?? r.pair[0]))}</p>`}</div>`,
      right: `${head('What I Learned', 'and what it cost')}${pair}${mine(r.fizz === 'many' ? `That was ${num(r.pair.length)}. A sentence has two words. I have learned nothing, and it has cost me ${num(r.pair.length)} things.` : r.fizz === 'lone' ? 'One word is not a sentence. It takes two.' : `There is no word in the ${who}. There never was. Now I know.`)}<div class="txt">${pica(F.pica)}</div>${rest(g)}<div class="two">${next(g)}${s.bottles.length ? ribbon('Take the road', 'go:road') : ''}</div>` };
  }
  const P = r.potion && potion(r.potion), both = r.news.length > 0 || r.right === 2;
  const verdict = P && both ? (r.news.length ? 'Both words were right. I write them in ink, and I do not even need to pretend I knew.' : 'As I knew it would.') : r.pencilled < 2 ? 'I had not guessed both words. But the drink has told me both. What did it do to me, and how?' : r.right === 1 ? 'One of my two words is right, and one is not. What did it do to me, and how?' : P ? 'Neither of my words is right. The drink is, though. What did it do to me, and how?' : 'My pencil was wrong about this one.';
  const go = g.gate ? `Go to ${WHERE[g.gate]} now. I would. I would not, but you could.` : g.done ? 'Sell it. Somebody always wants it.' : 'Take it out on the road. Somebody is always in the way.';
  return { nav: true, gold: both && !!P,
    left: `${head(P ? P.name : 'Soup', P ? 'a new bottle for the shelf' : 'a new spoon for the sink')}${P ? img('bottle', 400, 'A bottle', 'mid') : img('pot-bare', 380, 'A cauldron of soup', 'mid')}<div class="txt"><p>${P ? P.taste : r.soup}</p></div>`,
    right: `${head('What I Learned', 'by drinking it, like a fool')}${pair}${mine(verdict)}<div class="txt">${pica(P ? (both ? 'I could have told you. ' : 'You are drinking things again. ') + go : 'I bring you wonders, and you make soup.')}</div>${rest(g)}<div class="two">${P && !both ? ribbon('Mend my guess', 'look:' + (r.pair.find(t => !g.settled(t)) ?? r.pair[0]), 'blue') : next(g)}${P && !s.tired ? calls(ribbon('Take the road', 'go:road')) : ribbon(P ? 'To the stall' : 'Mend my guess', P ? 'go:stall' : 'look:' + (r.pair.find(t => !g.settled(t)) ?? r.pair[0]))}</div>` };
}

/** What is in a bottle is written on it. What it says, he has to remember himself. */
const inside = (p: Mix) => THING_IDS.filter(t => THINGS[t].word === p.does || THINGS[t].word === p.how).map(short).join(' and ');
/** Equal bottles stand behind one another. */
function bottles(g: Game, act: string, tells = false) {
  const rows = new Map<string, { i: number; n: number; p: Mix }>(); g.s.bottles.forEach((p, i) => { const k = p.does + p.how, r = rows.get(k); if (r) r.n++; else rows.set(k, { i, n: 1, p }); });
  return `<div class="bottles ${rows.size > 5 ? 'two-up' : ''}">${[...rows.values()].map(({ i, n, p }) => `<button class="bot" data-act="${act}:${i}">${img('bottle', 78)}<span><b>${potion(p).name}${n > 1 ? ` ×${n}` : ''}</b><i>${tells ? effect(p) : inside(p)}</i></span></button>`).join('')}</div>`;
}

/** The bridge, and what has become of everybody on it. */
function crossing(g: Game, k: Keeper) {
  const now = g.s.now ?? {}, wide = '<i class="eye"></i><i class="eye r"></i>', EXTRA: Partial<Record<State, string>> = { awake: wide, staring: wide, asleep: '<i class="z">Z</i><i class="z b">z</i><i class="z c">Z</i>', snoring: '<i class="z">Z</i><i class="z b">Z</i><i class="z c">Z</i>', up: '<img class="wings" src="./art/who-wings.webp" alt="">', lifting: '<img class="rock" src="./art/who-boulder.webp" alt="">', sunk: '<img class="hole" src="./art/who-hole.webp" alt="">' };
  const one = (w: Keeper, st: State | undefined, small = '') => `<span class="man w-${w} ${small} ${st ? 'is-' + st : ''}" data-w="${w}"><img class="him" src="./art/who-${w}${st === 'asleep' || st === 'snoring' ? '-shut' : ''}.webp" alt=""><span class="more">${(st && EXTRA[st]) ?? ''}</span></span>`;
  const b = now.bridge, calm = !now[k] && (!b || b === 'awake' || b === 'odd');
  return `<div class="scene"><button class="live crossing" data-act="poke">${img(k === 'troll' ? 'set-night' : 'set-dusk', 580, PLACE[k].alt)}<span class="deck ${b ? 'is-' + b : ''}" data-w="deck"><img class="span" src="./art/set-span.webp" alt="">${k === 'mother' && now.troll && now.troll !== 'gone' ? one('troll', now.troll, 'aside') : ''}${one(k, now[k])}${calm ? bits(PLACE[k].pic) : ''}</span></button></div>`;
}
/** The bottle in his hand, and who is to have it. */
function choose(g: Game, k: Keeper) {
  const i = g.s.pick!, p = g.s.bottles[i], him = k === 'troll' ? 'the troll' : 'his mother';
  return `<div class="held">${img('bottle', 150)}<span><b>${potion(p).name}</b><i>${effect(p)}</i></span></div><div class="whom">${([['them', `Give it to ${him}`, `who-${k}`], ['me', 'Drink it myself', 'doc-head'], ['bridge', 'Pour it on the bridge', 'set-span']] as const).map(([w, t, pic]) => `<button class="food" data-act="give:${w}">${img(pic, 96)}<span><b>${t}</b></span></button>`).join('')}</div><div class="one">${ribbon('Another bottle', 'pick:-1', 'blue')}</div>`;
}

interface Place { name: string; sub: string; pic: string; alt: string; idle: string; pica: string; hint: string; bare: string }
const PLACE: Record<Gate, Place> = {
  troll: { name: 'The Bridge', sub: 'and what sits on it', pic: 'bridge', alt: 'A troll on a stone bridge at night', idle: 'He has sat here for a week without sleeping. He is not a bad troll. He is a tired troll, he is very large, and he is in the way.', pica: 'Ask him nicely. I will watch from over here. From very over here.', hint: 'more than one thing would', bare: 'I have no bottle with me. I could throw my hat at him. I like my hat.' },
  mother: { name: 'His Mother', sub: 'she sat behind him all the time', pic: 'bridge-mother', alt: 'A bigger troll in a headscarf, with a rolling pin', idle: 'The troll is dealt with. She is not. She has a rolling pin, nine sons, and all evening.', pica: 'Now there is a woman I could work with.', hint: 'she will not fall for the same trick', bare: 'I have no bottle with me. She has a rolling pin with her.' },
  frog: { name: 'The Frog King', sub: 'who does not wish to be kissed', pic: 'frog', alt: 'A frog with a crown on a throne, hiding behind a lily leaf', idle: 'The gate to the east is behind his throne. “Not one step nearer,” says the King. “I know what you want. They all want it. I will not be a prince. I have seen their shoes.”', pica: 'I would not kiss him either. I would not kiss anybody. I have a beak.', hint: 'he is afraid, and he is lonely', bare: 'I have no bottle with me, and I am not going to kiss him.' },
  guard: { name: 'The Gate', sub: 'three questions, and a very thorough man', pic: 'guard-0', alt: 'The doctor in disguise before a guard who holds up his picture', idle: 'The tower is behind this gate. I am wearing something, so that nobody knows me. The guard is holding a poster. It is a good likeness.', pica: 'Say nothing. Or say something. But do not say yes.', hint: '', bare: '' },
  collector: { name: 'The Collector', sub: 'of names', pic: 'collector', alt: 'An old man among shelves of jars, each with a name in it, holding an empty one', idle: '“And you are?” says the Collector, and unscrews an empty jar. I would tell him, to get past. But I have not used it for years, and I cannot find it. He is prepared to wait.', pica: 'He may have mine. I have several.', hint: 'he never forgets, and nothing gets out', bare: 'I have no bottle with me. He has ten thousand.' },
  mountain: { name: 'Mount Hiccup', sub: 'the patient', pic: 'mountain', alt: 'A frightened mountain with fire on its head says Hup. A little town lies at its foot.', idle: 'HUP. It has had this since the spring. The last piece flew right over Doloresburg. They live underneath, all of them, with their forks. I could go home now. HUP. Oh, sit still.', pica: 'They would not do it for you. I am only saying it once.', hint: 'it is a hiccup, only larger', bare: 'I have no bottle with me. I can hold its hand. It has no hand.' },
};
const WHO: Record<Who, (k: Gate) => string> = { them: k => (k === 'troll' ? 'The Troll Drank It' : 'His Mother Drank It'), me: () => 'You Drank It', bridge: () => 'The Bridge Got It' };
function road(g: Game): Spread {
  const s = g.s, said = s.said, gate = said?.by ?? g.gate;
  if (s.tired || !gate) return { nav: true, left: `${head('The Road', s.tired ? 'by night' : 'nobody on it')}<div class="scene">${img('road', 594, 'The doctor on the mountain road')}</div>`, right: `${head(s.tired ? 'Too Dark' : 'Nobody Is in the Way', s.tired ? 'and too late' : 'for once')}<div class="txt low">${doctor(s.tired ? 'I cannot see my own beak. I walk by day, and I sell by night. Tomorrow, then.' : 'I could go anywhere now. So I shall stay at home.')}</div><div class="one">${ribbon('Home', 'go:hut')}</div>` };
  const p = PLACE[gate], won = said?.over, pic = gate === 'guard' ? `guard-${s.disguise}` : won && gate === 'mountain' ? 'mountain-calm' : p.pic;
  const left = `${head(p.name, p.sub)}${gate === 'troll' || gate === 'mother' ? crossing(g, gate) : live(pic, p.alt, pic === 'frog' ? '<img class="midge" src="./art/bit-fly.webp" alt="">' : '', true)}<div class="txt"><p>${said && gate !== 'guard' ? said.text : p.idle}</p>${said ? '' : pica(p.pica)}</div>`;
  if (won) return { nav: false, gold: true, left, right: `${head(gate === 'mountain' ? 'Nobody Says Hup' : gate === 'troll' ? 'One Down' : 'The Way Is Open', gate === 'troll' ? 'but who is that behind him?' : 'I do not know which of us is more surprised')}${gate === 'guard' ? `<div class="txt"><p>${said.text}</p></div>` : ''}${said.lifted ? img('seal-' + SIGN[said.lifted], 300, '', 'mid') + mine(`The clouds are gone over ${LAND[said.lifted].name}. Pica will be there a good deal from now on.`) : `<div class="txt low">${pica(gate === 'mountain' ? 'It is so quiet. I do not like it. I do like it.' : 'I have seen better. I have done better. Go on.')}</div>`}<div class="two">${gate === 'mountain' ? ribbon('Listen', 'on') : `${gate === 'troll' ? ribbon('Go on', 'on') : said.lifted ? calls(ribbon('Unroll the map', 'seen:' + said.lifted)) : ribbon('Home', 'home')}`}</div>` };
  if (gate === 'guard') {
    const q = s.guard; if (!q) return { nav: true, left, right: '' };
    if (q.shut) return { nav: true, left, right: `${head('The Hatch Is Shut', 'that was not it')}<div class="txt"><p>${q.reply}</p>${pica('One thing. I told you one thing.')}</div><div class="one">${ribbon('Another disguise', 'hat')}</div>` };
    const Q = QUESTIONS[q.ask[q.at]];
    return { nav: true, left, right: `${head(`The ${['First', 'Second', 'Third'][q.at]} Question`, 'he reads it from a list')}<div class="txt">${q.reply ? `<p>${q.reply}</p>` : ''}<p class="ask-me">“${Q.ask}”</p></div><div class="answers">${Q.answers.map((a, i) => `<button class="food" data-act="answer:${i}"><span><b>${a.say}</b></span></button>`).join('')}</div>` };
  }
  const own = gate === 'troll' || gate === 'mother', wrong = 'Hm. The wrong bottle, I think.', H = (t: string, u: string) => head(t, u);
  const title = said?.who && s.pick === undefined ? H(said.kept ? 'She Does Not Drink' : WHO[said.who](gate), said.bottle ? potion(said.bottle).name : '') : said && !said.who ? H('That Did Not Help', 'the bottle is empty, the way is not') : H('What Would Help?', p.hint);
  if (own && s.pick !== undefined && s.bottles[s.pick]) return { nav: true, left, right: title + choose(g, gate) };
  const sigh = said && !said.kept ? wrong : '';
  if (s.bottles.length) return { nav: true, left, right: `${title}${sigh ? `<div class="txt">${doctor(wrong + ' There is still another one.')}</div>` : ''}${bottles(g, own ? 'pick' : 'hand', own)}${s.tried ? `<div class="one">${ribbon('Home for today', 'home', 'blue')}</div>` : ''}` };
  if (s.tried) return { nav: true, left, right: `${title}<div class="txt low">${doctor(sigh ? `${wrong} I shall have to do it again. These were not the right things. Pica will have to fly once more.` : 'And I have no bottle left. Pica will have to fly once more.')}</div><div class="one">${calls(ribbon('Home', 'home'))}</div>` };
  return { nav: true, left, right: `${title}<div class="txt low">${doctor(p.bare)}</div><div class="one">${g.left.length > 1 ? ribbon('To the cauldron', 'go:pot') : ribbon(s.flown ? 'Good night' : 'Feed the magpie', s.flown ? 'sleep' : 'go:hut')}</div>` };
}
/** The seal that stands for a country. */
const SIGN: Record<Region, string> = { abbey: 'books', quarry: 'thing', swamp: 'frog', market: 'stall', tower: 'collector', fire: 'mountain' };

/** Lanterns, bubbles, and people who have not come to the doctor. They only happen to be passing. */
const FAIR = '<i data-bit="seller"></i>' + [28, 72].map(x => `<i class="lamp" style="left:${x}%"></i>`).join('') + [23.3, 30.7, 68.7, 76].map((x, i) => `<i class="bubble" style="left:${x}%;--w:${i * .7}s"></i>`).join('') + [0, 1, 2, 3].map(i => `<img class="folk f${i}" src="./art/folk-${i}.webp" alt="">`).join('');
/** What lies on the counter, to sell. */
const ware = (g: Game, all: GoodId[]) => `<div class="counter"><b>To sell</b><div>${all.map(k => `<button data-act="haggle:${k}" aria-label="${GOODS[k].name}">${img('good-' + k, 84)}<em>×${g.s.goods[k]}</em></button>`).join('')}</div></div>`;
function stall(g: Game): Spread {
  if (!g.s.tired) return { nav: true, left: `${head('The Stall', 'by day')}<div class="plate shut">${img('seal-stall', 420, 'The sign of the stall')}</div>`, right: `${head('Shut', 'it is broad daylight')}<div class="txt low">${doctor('By day somebody might recognise me. I light the lamps when it is dark, and then I am not a doctor.')}</div><div class="one">${ribbon('Wait until dark', 'dusk', 'blue')}</div>` };
  const s = g.s, S = s.stall, D = s.deal, wares = GOOD_IDS.filter(k => s.goods[k]), where = s.lands.includes('market') ? 'at the Market of Halves, by night' : 'in a village where nobody asks, by night', at = S.at, left = S.done.filter(d => !d).length;
  const l = `${head('Not a Doctor', where)}${live(`stall-${s.day % 3}`, 'The doctor in disguise behind a stall with bottles. The sign says: Not a Doctor.', FAIR)}<div class="till">${img('purse', 130)}<b>${s.coins}</b></div><div class="txt">${pica(D ? (D.end === 'sold' ? 'You should have asked for more. You always should have.' : D.end === 'off' ? 'That was one word too many. I enjoyed it.' : D.asked > 1 ? 'Somebody is sweating, and it is not me. Again!' : 'There is more where that came from. Look at the left shoe.') : !s.bottles.length && !wares.length ? 'You have nothing to sell. You have a hat. Sell the hat.' : left ? 'If anybody asks, I am a hat.' : 'That was everybody. Count it again. I like the noise.')}</div>`;
  if (at !== undefined && !S.done[at]) { const c = BUYERS[S.who[at]]; return { nav: true, left: l, right: `${head(c.who, 'needs something')}<div class="txt"><p class="ask-me">“${c.say}”</p></div>${s.bottles.length ? bottles(g, 'serve') : `<div class="txt low"><p>I have no bottle left.</p></div>`}<div class="one">${ribbon('Next, please', 'whom:-1', 'blue')}</div>` }; }
  if (D) {
    const G = GOODS[D.good], H = HAGGLERS[D.who], price = (x: string) => x.replace('#', coins(D.offer)).replace(/([.?] )([a-z])/g, (_, p, c) => p + c.toUpperCase()), line = D.end === 'off' ? H.off : D.end === 'sold' ? '' : !D.asked ? price(H.open) : D.offer >= D.top ? price(H.last) : price(H.more[(D.asked - 1) % H.more.length]);
    return { nav: true, left: l, right: `${head(G.name, D.end === 'sold' ? 'sold' : D.end === 'off' ? 'still mine' : 'to sell')}<div class="deal ${D.end ?? ''}">${img('good-' + D.good, 230, G.name)}${D.end === 'off' ? '' : `<b class="price">${img('coin', 74)}${D.offer}</b>`}</div><div class="txt"><p class="ask-me"><b>${H.who}</b><br>${line ? `“${cap(line)}”` : H.glad}</p></div>${D.end ? `<div class="two">${ribbon('Back to the stall', 'deal', 'blue')}${D.end === 'off' ? ribbon('Is there anybody else?', 'haggle:' + D.good) : ''}</div>` : `<div class="two">${ribbon('Sold', 'take')}${calls(ribbon('More!', 'more', 'blue'))}</div><div class="one">${ribbon('Keep it', 'deal', 'blue')}</div>`}` };
  }
  return { nav: true, left: l, right: `${head('Who Is It Tonight?', 'the right bottle is worth four coins, half of it two')}<div class="loot">${S.who.map((w, i) => { const c = BUYERS[w], d = S.done[i]; return d ? `<div class="got paid"><span><b>${c.who}</b>${d.text}</span><em>+${d.pay}</em></div>` : `<button class="got" data-act="whom:${i}"><span><b>${c.who}</b>“${c.say}”</span></button>`; }).join('')}</div>${wares.length ? ware(g, wares) : ''}<div class="two">${ribbon('Half a sausage: 1 coin', 'dinner', 'blue', s.coins < 1 || s.treats > 2)}${ribbon('Home', 'go:hut')}</div>` };
}

function over(g: Game): Spread {
  const s = g.s, w = s.wit.length, praise = w >= 18 ? 'Pica says nothing at all. It is the highest praise there is.' : w >= 9 ? 'Pica says I am less slow than I look.' : 'The rest I drank. My tongue is still green.';
  return { nav: false, gold: true,
    left: `${head('The Forks', `day ${num(s.day)}, towards evening`)}<div class="scene">${img('feast', 594, 'The people of Doloresburg come up the hill with their forks. There is cake on them.')}</div><div class="txt"><p>In the evening they came up the hill, all of them, with the forks. I had my hand on my hat. Then I saw what was on the forks.</p><p>It was cake.</p></div>`,
    right: `<h1>Cured</h1><div class="txt"><p>So there it is in ink: one mountain. I had cured most people. I had never cured one all the way.</p><p>They asked me to come back. I said I would think about it. I live on a hill, in a hut with a hole in it. The hole looks out on a mountain that breathes.</p></div>${mine(`I brewed ${num(s.tries)} times, and know ${num(s.sure.length)} of her twenty-four words. ${w ? cap(num(w)) : 'None'} of them I had right before I drank. ${praise}`)}<h2 class="final">Score: ${g.score} of ${MOST}</h2><div class="txt">${pica('They asked for my name as well. I told them. It is the first time that somebody wrote it down. … I am hungry.')}</div><div class="two">${ribbon('Stay a while', 'stay', 'blue')}${ribbon('Begin again', 'fresh')}</div>` };
}

/** The name of every chapter and its seal, for the leaf that falls before it opens. */
const CHAPTER: Partial<Record<View, string>> = { how: 'How to Play', letter: 'The Day After', map: 'The Map', hut: 'The Hut', catch: 'Pica Is Back', thing: 'The Table', songs: 'Her Songs', books: 'The Books', pot: 'The Cauldron', drink: 'A Sip', stall: 'The Stall', over: 'The Forks' };
export function chapter(g: Game): { pic: string; name: string } | undefined {
  const v = g.s.view; if (v === 'road') { const by = g.gate; return by && { pic: by === 'troll' || by === 'mother' ? 'bridge' : by, name: PLACE[by].name }; }
  const name = CHAPTER[v]; return name ? { pic: v, name } : undefined;
}
/** Points, as in the good old days. */
export const plate = (n: number, gold: number) => `<div class="score" aria-live="polite">Score: <b>${n}</b> of ${MOST}</div><div class="purse" aria-label="${coins(gold)}">${img('purse', 58)}<b>${gold}</b></div>`;
export const NAV: [View, string, View[]][] = [['map', 'map', ['map']], ['hut', 'hut', ['hut', 'catch']], ['thing', 'table', ['thing']], ['songs', 'songs', ['songs']], ['books', 'books', ['books']], ['pot', 'cauldron', ['pot', 'drink']], ['stall', 'stall', ['stall']], ['road', 'road', ['road']]];

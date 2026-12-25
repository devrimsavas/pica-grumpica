import { isDo, DOES, HOWS, LEAVES, SONGS, THING_IDS, THINGS, type ThingId, type Word } from './words';
import { potion, type Game, type View } from './game';

const INK = '#1d120a', RED = '#b3130c', BLUE = '#1b3f9a', GOLD = '#f0ac00';
const img = (n: string, w: number, alt = '', c = '') => `<img class="${c}" src="./art/${n}.webp" style="width:${w}px" alt="${alt}" draggable="false">`;
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const num = (n: number) => NUM[n] ?? String(n);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function ribbon(t: string, act: string, c: 'red' | 'blue' = 'red', off = false) {
  const f = c === 'red' ? RED : BLUE, d = c === 'red' ? '#6e0b07' : '#0f2563';
  return `<button class="rib" data-act="${act}" ${off ? 'disabled' : ''}><svg viewBox="0 0 400 96" stroke-linejoin="round" stroke="${INK}"><path d="M34 34C22 30 12 30 2 36L16 54L4 76C18 70 34 72 48 78V44ZM366 22C378 18 388 20 398 26L384 44L396 64C384 58 370 58 354 62V30Z" fill="${d}" stroke-width="4"/><path d="M24 22C90 2 160 6 210 14S330 26 376 8V60C330 78 260 68 210 62S94 54 24 74Z" fill="${f}" stroke-width="4.5"/><path d="M31 28C94 10 160 13 210 21S326 33 369 18M31 66C96 48 160 47 210 55S324 69 369 54" fill="none" stroke="${GOLD}" stroke-width="2.4"/><text x="200" y="49" text-anchor="middle" font-family="B" font-size="${t.length > 19 ? 27 : 32}" fill="#fff0c8" stroke="none" transform="rotate(2 200 40)">${t}</text></svg></button>`;
}
const head = (t: string, sub: string) => `<h1>${t}</h1><h2>${sub}</h2>`;
/** What Pica says always comes with her picture. */
const pica = (t: string) => `<div class="pica">${img('pica', 104, 'Pica')}<p>“${t}”</p></div>`;
const mine = (t: string) => `<p class="mine">${t}</p>`;

/** The word written at a thing: pencil while it is a guess, ink with a tick once the taste has proved it. */
const tag = (g: Game, t: ThingId) => { const w = g.word(t), sure = g.s.sure.includes(t); return `<span class="tag ${sure ? 'sure' : w ? 'pen' : ''}">${sure ? '✓ ' : ''}${w ? w + (sure ? '' : ' ?') : '. . .'}</span>`; };
function chips(g: Game, t: ThingId) {
  if (g.s.sure.includes(t)) return `<div class="orn" aria-hidden="true"></div><h2 class="big">✓ ${THINGS[t].word}</h2>`;
  const row = (ws: Word[]) => ws.map(w => {
    const on = g.word(t) === w, sure = g.s.sure.includes(t), gone = g.taken(w) && !on, at = THING_IDS.find(o => o !== t && g.s.guess[o] === w);
    return `<button class="chip ${on ? (sure ? 'sure' : 'pen') : ''} ${gone ? 'gone' : ''}" data-act="pen:${w}" ${gone || sure ? 'disabled' : ''} aria-pressed="${on}">${img('word-' + w, 104)}<span>${w}</span>${at ? img('thing-' + at, 44, 'pencilled at the ' + short(at), 'at') : ''}</button>`;
  }).join('');
  return `<div class="chips"><b>it does</b><div>${row(DOES)}</div><b>or it is how</b><div>${row(HOWS)}</div></div>`;
}
const SHORT: Record<ThingId, string> = { glasses: 'spectacles', nightcap: 'nightcap', candle: 'candle', rope: 'rope', feather: 'feather', tooth: 'tooth', comb: 'comb', boot: 'boot' };
const short = (t: ThingId) => SHORT[t];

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
    case 'bridge': return bridge(g);
    case 'over': return over(g);
  }
}

const title = (saved: boolean): Spread => ({ nav: false, left: '', right: '', wide: `<div class="menu">${ribbon('Open the Book', 'fresh')}${saved ? ribbon('Go On', 'resume', 'blue') : ''}${ribbon('How to Play', 'go:how', 'blue')}</div>` });

function how(): Spread {
  const row = (pic: string, w: number, t: string, p: string) => `<div class="how">${img(pic, w)}<p><b>${t}</b>${p}</p></div>`;
  return { nav: false,
    left: `${head('How to Play', 'in the doctor’s own words')}${row('pica', 74, 'Feed her', 'A crust sends Pica to the abbey, cheese sends her to the quarry. She brings what she likes, not what I like.')}${row('song-candle-0', 190, 'Hear her sing', 'In every thing hides one word. Look where the song and my picture do not agree.')}${row('word-fly', 150, 'Guess the word', 'Pencil it in. It can be rubbed out as often as you like.')}`,
    right: `<div class="gap"></div>${row('pot-bare', 160, 'Brew two', 'One word that does, and one that says how: fly and long, see and not. A sip tells the truth about both.')}${row('word-see', 150, 'Two right? Ink!', 'Then the words are certain, and her song turns to gold.')}${row('bridge', 190, 'Cross the bridge', 'Try the bottles on the troll. A wrong one costs nothing but dignity. There is always more bread.')}<div class="one">${ribbon('Back to the cover', 'go:title')}</div>` };
}

function letter(): Spread {
  return { nav: false,
    left: `${head('Out of Town', 'one of us is looking back')}<div class="scene">${img('road', 594, 'The doctor walks a lonely mountain road with a sack on a stick. Pica sits on his back and glares at the town behind them.')}</div><div class="txt">${pica('I was not thrown out. I left at the same time, in the same direction.')}</div>`,
    right: `<h1>The Day After</h1><div class="txt"><p>They used forks. I had cured most of them, but “most” is a word that people hold against you.</p><p>So now I live on a mountain, in a hut with a hole in it, with a magpie called Pica. I feed her. She steals for me. I never asked her to, and she never asks me what I want.</p><p>I have found out one thing. <b>In everything she steals there hides one word.</b> Put two of them in a pot, one that <b>does</b> and one that says <b>how</b>, and you have a potion.</p><p>There is a bridge, and behind it a country where nobody knows my name. On the bridge there is a troll.</p></div><div class="two">${ribbon('Unroll the map', 'go:map')}</div>` };
}

/** Places on the big map: x, y, width and height on the sheet of 1420 by 930. */
const SPOTS: [string, string, number, number, number, number][] = [['go:hut', 'Our hut', 515, 330, 150, 150], ['say:abbey', 'The abbey', 330, 440, 190, 170], ['say:quarry', 'The troll quarry', 600, 490, 180, 140], ['go:bridge', 'The bridge', 742, 395, 140, 110], ['say:town', 'The Town of Forks', 420, 670, 200, 160], ['say:sea', 'A sea serpent', 130, 780, 180, 150], ['say:swamp', 'Behind the clouds, near by', 1010, 420, 150, 110], ['say:tower', 'Behind the clouds, far north', 1210, 280, 150, 110], ['say:market', 'Behind the clouds, south', 1010, 660, 150, 110], ['say:fire', 'Behind the clouds, far south', 1240, 720, 150, 110]];
const REMARK: Record<string, string> = {
  abbey: 'Pica flies there for a crust of bread. They pray, they sleep, they leave things lying about.', quarry: 'Pica flies there for a piece of cheese. Dwarfs dig, trolls lose teeth.', town: 'No. Never again. They still have the forks.', sea: 'I drew it because the corner was empty. Then it moved.',
  swamp: 'Four coins for this piece of the map. They kept my purse. Across the bridge I could look for myself.', tower: 'Nine coins. For nine coins I would want to know my own way home as well.', market: 'Six coins. I hear music through the clouds, and somebody haggling.', fire: 'Twelve coins, and the paper is warm. I am not sure I want to know.',
  open: 'So that is what was behind it. It croaks. This is as far as the trial goes.', '': 'What I know, I drew myself. The clouds lift for those who go there, or for those who pay.',
};
function map(g: Game, say: string): Spread {
  const past = g.s.crossed, half = (r: boolean) => `<div class="sheet">${img(past ? 'map-swamp' : 'map-start', 1420, r ? '' : 'The big map. The west is drawn, the east lies under clouds.')}${SPOTS.map(([a, n, x, y, w, h]) => `<button data-act="${past && a === 'say:swamp' ? 'say:open' : a}" aria-label="${n}" style="left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px"></button>`).join('')}</div><p class="remark">${REMARK[say]}</p>`;
  return { nav: true, left: half(false), right: half(true) };
}

const GRUMBLE = ['It rains in. It rained in yesterday too. I am only saying.', 'I was asleep. I was dreaming of a town with no doctors in it.', 'You hum when you read. You hum flat.', 'I moved your hat. You will not find it. It is on your head.', 'Somebody has to do the work here, and it has wings.', 'The owl says good morning. I told her to stop.', 'Do you know what other magpies get? Neither do I. More.'];
function hut(g: Game): Spread {
  const s = g.s, full = s.flown, say = full ? ['I have flown. I am full. I am a closed shop.', 'Not today. My wings are in a meeting.', 'Ask me tomorrow, with your mouth shut and your hand open.'][s.day % 3] : s.day === 1 ? 'I am hungry. I do not fly hungry. I do not do anything hungry, except this.' : GRUMBLE[s.day % GRUMBLE.length];
  return { nav: true,
    left: `${head('The Hut', `day ${num(s.day)} on the mountain`)}<div class="hut">${img('hut', 600, 'The doctor in his hut, rain in the window')}${img('pica', 92, 'Pica on her perch', 'perch')}</div><div class="txt">${pica(say)}</div>`,
    right: `${head(full ? 'She Has Eaten' : 'Feed the Magpie', full ? 'nothing more will be stolen today' : 'what she eats decides where she flies')}<button class="map" data-act="go:map" aria-label="Open the big map">${img('map-known', 594, 'A map of what I know: our hut, the abbey, the troll quarry and the bridge')}</button>${full
      ? `<div class="txt"><p>${nothing(g) ? 'The shelf is empty, and so am I. Better sleep.' : 'I can still read, think and brew. When I am done, the night will do the rest.'}</p></div><div class="one">${ribbon('Sleep', 'sleep', 'blue')}</div>`
      : `<div class="foods">${food('crust', 'A crust of bread', 'she flies to the abbey', 'there is always another crust', g.can('crust'))}${food('cheese', 'A piece of cheese', 'she flies to the quarry', s.cheese ? `I have ${num(s.cheese)}` : 'none left. The abbey has cheese.', g.can('cheese'))}</div>`}` };
}
const nothing = (g: Game) => Object.values(g.s.bag).reduce((a, b) => a + b!, 0) < 2;
const FOOD = { crust: `<path d="M8 44C4 18 34 6 58 12C84 16 88 36 80 50C60 60 26 60 8 44Z" fill="#c9822e"/><path d="M26 22l8 14M44 18l8 16M62 20l6 14" fill="none"/>`, cheese: `<path d="M6 40L62 8L84 28V54H6Z" fill="#ffc81f"/><path d="M6 40L84 28" fill="none"/><circle cx="30" cy="46" r="5" fill="#d98a00"/><circle cx="62" cy="42" r="6" fill="#d98a00"/>` };
const food = (f: 'crust' | 'cheese', n: string, to: string, left: string, can: boolean) => `<button class="food" data-act="feed:${f}" ${can ? '' : 'disabled'}><svg viewBox="0 0 92 64" stroke="${INK}" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${FOOD[f]}</svg><span><b>${n}</b>${to}<br><i>${left}</i></span></button>`;

function caught(g: Game): Spread {
  const c = g.s.catch, fresh = c.things.filter(t => SONGS[t] && !g.s.sure.includes(t));
  return { nav: true,
    left: `${head('Pica Is Back', c.region === 'abbey' ? 'from the abbey, smelling of incense' : 'from the quarry, black with coal')}${img('pica-fly', 470, 'Pica flying', 'mid fly')}<div class="txt">${pica(c.region === 'abbey' ? 'Do not thank me. They were asleep. It was hardly even stealing.' : 'Do not thank me. It was dark, it was deep, and somebody there hums.')}${c.cheese ? '<p>Under her wing: <b>a piece of cheese</b>. She looks at it as if I had stolen it from her.</p>' : ''}${c.leaf ? `<p>And stuck to her foot: <b>a page out of a book</b>.</p>` : ''}</div>`,
    right: `${head('On the Table', 'enough of each for two brews')}<div class="loot">${c.things.map(t => `<button class="got" data-act="look:${t}">${img('thing-' + t, 168)}<span><b>${THINGS[t].name}</b>“${THINGS[t].proud}”<br><i>${fresh.includes(t) ? 'she sings about this one' : 'look closer'}</i></span></button>`).join('')}</div><div class="two">${fresh.length ? ribbon('Hear her sing', 'song:' + fresh[0]) : ''}${c.leaf ? ribbon('Read the page', 'read:' + c.leaf, 'blue') : ''}${!fresh.length && !c.leaf ? ribbon('To the table', 'look:' + c.things[0]) : ''}</div>` };
}

function table(g: Game): Spread {
  const s = g.s, t = s.open && s.seen.includes(s.open) ? s.open : s.seen[0];
  const grid = THING_IDS.map(k => s.seen.includes(k) ? `<button class="cell ${k === t ? 'on' : ''}" data-act="look:${k}" aria-label="${THINGS[k].name}">${img('thing-' + k, 118)}${tag(g, k)}</button>` : `<div class="cell none"><u>?</u><span class="tag">not yet stolen</span></div>`).join('');
  const left = `${head('The Table', 'eight things, eight words')}<div class="grid">${grid}</div>${mine(!t ? 'Nothing here yet. She has to eat first.' : s.sure.length === 8 ? 'All eight. I shall never get bored again, or sleep.' : 'Pencil is a guess. When two guesses are right in one pot, I write them in ink.')}`;
  if (!t) return { nav: true, left, right: `${head('Nothing', 'and a good deal of it')}<div class="one low">${ribbon('Feed the magpie', 'go:hut')}</div>` };
  const T = THINGS[t], sure = s.sure.includes(t);
  return { nav: true, left, right: `${head(T.name, sure ? 'I know what it says' : 'which word is hiding in it?')}${img('thing-' + t, 150, '', 'mid')}<div class="txt"><p>${T.look}</p>${pica(T.proud)}</div>${chips(g, t)}${SONGS[t] ? `<div class="one">${ribbon('Her song about it', 'song:' + t, 'blue')}</div>` : ''}` };
}

function songs(g: Game): Spread {
  const s = g.s, list = g.songs, t = s.open && list.includes(s.open) ? s.open : list[0];
  if (!t) return { nav: true, left: head('Her Songs', 'the page is empty'), right: `<div class="txt low">${pica('I sing when I have stolen something. Feed me and find out.')}</div>` };
  const S = SONGS[t]!, sure = s.sure.includes(t), i = list.indexOf(t);
  const verse = S.verse.map((l, n) => { let x = l; if (sure) x = x.replace(new RegExp(`\\b${S.mark}\\b`), `<u>${S.mark}</u>`); return n ? `<p>${x}</p>` : `<p class="first">${x}</p>`; }).join('');
  return { nav: true, gold: sure,
    left: `${head('Her Song of the ' + cap(short(t)), sure ? 'and now I understand the picture' : 'I drew what I saw while she sang')}<div class="song ${sure ? 'gold' : ''}">${img(`song-${t}-${sure ? 1 : 0}`, 590, `The picture to the song of the ${short(t)}`)}</div><div class="verse">${verse}</div>`,
    right: `${head(sure ? 'What I Had Missed' : 'What Is She Singing?', sure ? 'it was there all the time' : 'the song and my picture do not agree')}${img('thing-' + t, 130, '', 'mid')}${mine(sure ? S.after : S.before)}${sure ? '' : `<div class="txt">${pica('I have said it as plainly as I can. I even rhymed it.')}</div>`}${chips(g, t)}<div class="two">${list.length > 1 ? ribbon('Another song', 'song:' + list[(i + 1) % list.length], 'blue') : ''}${ribbon('Look at it', 'look:' + t)}</div>` };
}

function books(g: Game): Spread {
  const s = g.s, b = s.book && s.leaves.includes(s.book) ? s.book : s.leaves[0];
  if (!b) return { nav: true, left: head('The Books', 'they burned most of them'), right: `<div class="txt low"><p>I saved none. But the wind up here is full of loose pages, and so are Pica’s feet.</p><p>Perhaps tomorrow.</p></div>` };
  const L = LEAVES[b], other = s.leaves.find(o => o !== b);
  return { nav: true, left: `${head(L.title, L.author)}<div class="plate">${img(b, 540, `A drawing from ${L.title}`)}</div>${mine('My note on the author: ' + L.about + '.')}`,
    right: `<div class="txt book-text">${L.text.map(p => `<p>${p}</p>`).join('')}</div><div class="orn" aria-hidden="true"></div>${mine(L.note)}${other ? `<div class="one">${ribbon('The other page', 'read:' + other, 'blue')}</div>` : ''}` };
}

function pot(g: Game): Spread {
  const s = g.s, have = THING_IDS.filter(t => s.seen.includes(t)), [a, b] = s.pot, w = s.pot.map(t => g.word(t));
  const hint = !a ? 'Two things go in: one that does, and one that says how.' : !b ? `${cap(short(a))}. And what else?` : w[0] && w[1] ? (isDo(w[0]) === isDo(w[1]) ? 'If my pencil is right, these are the same kind of word, and I am making soup.' : `If my pencil is right, this will say <b>${isDo(w[0]) ? w[0] + ' ' + w[1] : w[1] + ' ' + w[0]}</b>.`) : 'I have not guessed both words yet. I could think first. I could also just drink it.';
  return { nav: true,
    left: `${head('The Cauldron', 'two things, one sentence')}<div class="potbox">${img('pot-bare', 476, 'A cauldron over a fire')}${s.pot.map((t, i) => `<button class="in i${i}" data-act="put:${t}" aria-label="Take out the ${short(t)}">${img('thing-' + t, 158)}</button>`).join('')}</div>${mine(hint)}<div class="one tight">${ribbon('Boil it and taste', 'brew', 'red', s.pot.length < 2)}</div>`,
    right: `${head('What There Is', 'touch a thing to put it in')}${have.length ? `<div class="grid shelf">${have.map(t => { const n = s.bag[t] ?? 0, on = s.pot.includes(t); return `<button class="cell ${on ? 'on' : ''}" data-act="put:${t}" ${!on && (n < 1 || s.pot.length > 1) ? 'disabled' : ''} aria-label="${THINGS[t].name}, ${n} left">${img('thing-' + t, 118)}<em>${n ? '×' + n : 'gone'}</em>${tag(g, t)}</button>`; }).join('')}</div>` : `<div class="txt"><p>Nothing yet. She has to eat first.</p></div>`}${s.bottles.length ? `<p class="mine">On the shelf: ${s.bottles.map(p => potion(p).name).join(', ')}.</p>` : ''}${nothing(g) && have.length ? `<div class="one">${ribbon(s.flown ? 'Sleep' : 'Feed the magpie', s.flown ? 'sleep' : 'go:hut', 'blue')}</div>` : ''}` };
}

function drink(g: Game): Spread {
  const s = g.s, r = s.tasted; if (!r) return pot(g);
  const P = r.potion && potion(r.potion), both = r.news.length > 0 || r.right === 2;
  const verdict = P && both ? (r.news.length ? 'Both words were right. I write them in ink, and I do not even need to pretend I knew.' : 'As I knew it would.') : r.pencilled < 2 ? 'I had not guessed both words. But the drink has told me both. What did it do to me, and how?' : r.right === 1 ? 'One of my two words is right, and one is not. What did it do to me, and how?' : P ? 'Neither of my words is right. The drink is, though. What did it do to me, and how?' : 'My pencil was wrong about this one.';
  return { nav: true, gold: both && !!P,
    left: `${head(P ? P.name : 'Soup', P ? 'a new bottle for the shelf' : 'a new spoon for the sink')}${P ? img('bottle', 400, 'A bottle', 'mid') : img('pot-bare', 380, 'A cauldron of soup', 'mid')}<div class="txt"><p>${P ? P.taste : r.soup}</p></div>`,
    right: `${head('What I Learned', 'by drinking it, like a fool')}<div class="pair">${r.pair.map(t => `<button class="cell ${s.sure.includes(t) ? 'ink' : ''}" data-act="look:${t}" aria-label="${THINGS[t].name}">${img('thing-' + t, 190)}${tag(g, t)}</button>`).join('<b>+</b>')}</div>${mine(verdict)}<div class="txt">${pica(P ? (both ? 'I could have told you. I did tell you. I sang it.' : 'You are drinking things again. Somebody should watch you. Not me.') : 'I bring you wonders, and you make soup.')}</div><div class="two">${both && P ? ribbon('Brew again', 'go:pot', 'blue') : ribbon('Mend my guess', 'look:' + (r.pair.find(t => !s.sure.includes(t)) ?? r.pair[0]))}${P ? ribbon('To the bridge', 'go:bridge', both ? 'red' : 'blue') : ribbon('Back to the pot', 'go:pot', 'blue')}</div>` };
}

/** What is in a bottle is written on it. What it says, he has to remember himself. */
const inside = (p: { does: Word; how: Word }) => THING_IDS.filter(t => THINGS[t].word === p.does || THINGS[t].word === p.how).map(short).join(' and ');
function bridge(g: Game): Spread {
  const s = g.s, mum = !!s.past, just = mum && !!s.troll && s.troll.text === potion(s.past!).troll, bad = s.troll && !just;
  return { nav: true,
    left: `${head(mum ? 'His Mother' : 'The Bridge', mum ? 'she sat behind him all the time' : 'and what sits on it')}<div class="scene">${img(mum ? 'bridge-mother' : 'bridge', 594, mum ? 'A bigger troll in a headscarf, with a rolling pin' : 'A troll on a stone bridge at night')}</div><div class="txt"><p>${bad || just ? s.troll!.text : mum ? 'The troll is dealt with. She is not. She has a rolling pin, nine sons, and all evening.' : 'He has sat here for a week without sleeping. He is not a bad troll. He is a tired troll, he is very large, and he is in the way.'}</p>${bad ? '' : pica(mum ? 'Now there is a woman I could work with.' : 'Ask him nicely. I will watch from over here. From very over here.')}</div>`,
    right: `${head(bad ? 'That Did Not Help' : just ? 'One Down' : 'What Would Help?', bad ? 'the bottle is empty, the bridge is not' : mum ? 'she will not fall for the same trick' : 'more than one thing would')}${s.bottles.length ? `<div class="bottles">${s.bottles.map((p, i) => `<button class="bot" data-act="cross:${i}">${img('bottle', 78)}<span><b>${potion(p).name}</b><i>${inside(p)}</i></span></button>`).join('')}</div>` : `<div class="txt low"><p>I have no bottle with me. I could throw my hat at him. I like my hat.</p></div><div class="one">${ribbon('To the cauldron', 'go:pot')}</div>`}` };
}

function over(g: Game): Spread {
  const s = g.s, w = s.wit.length, praise = w >= 6 ? 'Pica says nothing at all. It is the highest praise there is.' : w >= 3 ? 'Pica says I am less slow than I look.' : 'The rest I drank. My tongue is green.';
  return { nav: false, gold: true,
    left: `${head('Over the Bridge', `on day ${num(s.day)}`)}<div class="scene">${img('bridge-over', 594, 'The doctor and Pica on the far side, in the sun')}</div><div class="txt"><p>${s.troll?.text ?? ''}</p></div>`,
    right: `<h1>The Map Goes On</h1><div class="txt"><p>I brewed <b>${num(s.tries)}</b> ${s.tries === 1 ? 'time' : 'times'}, and I know <b>${num(s.sure.length)}</b> of her eight words for certain.</p><p><b>${cap(num(w))}</b> of them I had right before I drank. ${praise}</p></div>${img('map-swamp', 560, 'The big map: the clouds over the swamp are gone', 'mid')}<div class="txt">${pica('One cloud less. I am hungry.')}</div><div class="two">${ribbon('Stay a while', 'stay', 'blue')}${ribbon('Begin again', 'fresh')}</div>` };
}

/** The name of every chapter, for the leaf with its seal. */
export const CHAPTER: Partial<Record<View, string>> = { how: 'How to Play', letter: 'The Day After', map: 'The Map', hut: 'The Hut', catch: 'Pica Is Back', thing: 'The Table', songs: 'Her Songs', books: 'The Books', pot: 'The Cauldron', drink: 'A Sip', bridge: 'The Bridge', over: 'Over the Bridge' };
export const NAV: [View, string, View[]][] = [['map', 'the map', ['map']], ['hut', 'the hut', ['hut', 'catch']], ['thing', 'the table', ['thing']], ['songs', 'her songs', ['songs']], ['books', 'the books', ['books']], ['pot', 'the cauldron', ['pot', 'drink']], ['bridge', 'the bridge', ['bridge']]];

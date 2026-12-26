/**
 * The open country. No order, no right bottle: every place can be visited from the start, every thing can be put in the pot
 * or given away, every bottle can be given to anybody, and one rule holds for all of them: whoever drinks it, does it.
 */
export type Do = 'see' | 'sleep' | 'fly' | 'lift';
export type How = 'not' | 'long' | 'much' | 'backwards';
export type Thing = 'glasses' | 'nightcap' | 'candle' | 'rope' | 'feather' | 'tooth' | 'comb' | 'boot';
export type Place = 'bridge' | 'fair' | 'abbey' | 'quarry';
export type Who = 'troll' | 'mother' | 'span' | 'bride' | 'innkeeper' | 'watchman' | 'sailor' | 'miller' | 'creditor' | 'debtor' | 'seller' | 'abbot' | 'dwarf' | 'pica' | 'doctor';
export type Potion = `${Do} ${How}` | 'soup';

export const WORD: Record<Thing, Do | How> = { glasses: 'see', nightcap: 'sleep', candle: 'not', rope: 'long', feather: 'fly', tooth: 'lift', comb: 'much', boot: 'backwards' };
export const THINGS = Object.keys(WORD) as Thing[];
const DOES: string[] = ['see', 'sleep', 'fly', 'lift'];
export const HERE: Record<Place, Who[]> = { bridge: ['span', 'mother', 'troll'], fair: ['seller', 'innkeeper', 'bride', 'watchman', 'sailor', 'miller', 'creditor', 'debtor'], abbey: ['abbot'], quarry: ['dwarf'] };
export const LIES: Record<Place, Thing[]> = { bridge: [], fair: [], abbey: ['rope', 'glasses', 'candle', 'nightcap'], quarry: ['tooth', 'feather', 'comb', 'boot'] };

/** What is written on a bottle, once somebody has been seen drinking from it. */
export const LABEL: Record<Potion, [name: string, does: string]> = {
  'sleep not': ['The Wide-Awake', 'cannot fall asleep'], 'sleep long': ['A Week of Feathers', 'sleeps for a week'], 'sleep much': ['The Great Snore', 'sleeps, and snores like a sawmill'], 'sleep backwards': ['Good Morning', 'wakes up'],
  'see not': ['Lights Out', 'sees nothing at all'], 'see long': ['The Far Look', 'sees to the end of the world'], 'see much': ['Too Many Eyes', 'sees everything, also what is hidden'], 'see backwards': ['Yesterday', 'sees yesterday'],
  'fly not': ['Honest Feet', 'cannot leave the ground'], 'fly long': ['The Long Way Over', 'flies away, and does not stop'], 'fly much': ['No Way Down', 'goes up, and stays up'], 'fly backwards': ['Tail First', 'flies backwards'],
  'lift not': ['The Heavy Spoon', 'cannot lift a spoon'], 'lift long': ['All Day Strong', 'carries things all day'], 'lift much': ['One Boulder, Please', 'lifts anything'], 'lift backwards': ['Down It Goes', 'sinks into the ground'],
  soup: ['Soup', 'burps'],
};

interface Name { N: string; n: string; he: string; him: string; his: string }
const P = (N: string, he = 'he', him = 'him', his = 'his'): Name => ({ N, n: N[0].toLowerCase() + N.slice(1), he, him, his }), she = (N: string) => P(N, 'she', 'her', 'her');
export const NAME: Record<Who, Name> = {
  troll: P('The troll'), mother: she('His mother'), span: P('The bridge', 'it', 'it', 'its'), bride: she('The bride'), innkeeper: P('The innkeeper'), watchman: P('The night watchman'), sailor: P('The old sailor'), miller: P('The miller'),
  creditor: P('The man with the bill'), debtor: P('The man behind the pillar'), seller: P('The man who sells halves'), abbot: P('The abbot'), dwarf: P('The dwarf'), pica: { ...she('Pica'), n: 'Pica' }, doctor: { N: 'You', n: 'you', he: 'you', him: 'you', his: 'your' },
};
const Cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const THEY: Record<Potion, (a: Name) => string> = {
  'sleep not': a => `${a.N} blinks. ${Cap(a.he)} will not sleep tonight. Nor tomorrow.`, 'sleep long': a => `${a.N} lies down on the spot, and is gone for a week.`, 'sleep much': a => `${a.N} falls over and snores. Everything within a mile moves a little.`, 'sleep backwards': a => `${a.N} is awake. More than before.`,
  'see not': a => `${a.N} sees nothing at all. “Who put the light out?”`, 'see long': a => `${a.N} looks a very long way. “There is an island out there. With a goat.”`, 'see much': a => `${a.N} sees everything: the bones in ${a.his} hand, and the coins in your shoe.`, 'see backwards': a => `${a.N} sees yesterday, and says good evening to somebody who has left.`,
  'fly not': a => `${a.N} cannot lift a foot any more. The ground has taken a liking to ${a.him}.`, 'fly long': a => `${a.N} goes up, and away, and gets smaller. That was ${a.him}.`, 'fly much': a => `${a.N} goes up, and stays up. “Would somebody please hold my foot?”`, 'fly backwards': a => `${a.N} flies, only the other way about.`,
  'lift not': a => `${a.N} drops everything. ${Cap(a.he)} could not lift a spoon now.`, 'lift long': a => `${a.N} picks up three sacks, and does not put them down again.`, 'lift much': a => `${a.N} picks up a rock as big as a shed, and looks round for another.`, 'lift backwards': a => `${a.N} tries to pick up a pebble, and goes down instead.`,
  soup: a => `${a.N} burps. It was soup. Two of a kind make soup.`,
};
/** You, when you drink it yourself. */
const YOU: Record<Potion, string> = {
  'sleep not': 'You will not sleep tonight. You count the troll. There is one.', 'sleep long': 'You sleep for a week. When you wake up, everything has worn off, on everybody.', 'sleep much': 'You sleep, and you snore the roof off. When you wake up, everything has worn off, on everybody.', 'sleep backwards': 'You were awake already. Now you are awake twice.',
  'see not': 'It is dark. It is not night. It is you.', 'see long': 'You see over the river, and over the clouds. The road goes on there. There is a frog with a crown.', 'see much': 'You see everything. Even the word in every thing you own.', 'see backwards': 'You see yesterday. You were taller.',
  'fly not': 'Your boots have taken a liking to the ground.', 'fly long': 'Up you go.', 'fly much': 'You go up, and you stay up. You have time to think.', 'fly backwards': 'You fly, facing where you have been.',
  'lift not': 'You cannot lift the bottle any more. It is empty, luckily.', 'lift long': 'You could carry the whole day home now.', 'lift much': 'You look round for something heavy. Everything looks light.', 'lift backwards': 'You try to pick up your hat, and go down to the knees.', soup: 'It is soup. You burp. Two of a kind make soup.',
};

/** Who wants what at the fair, and what counts as help. The man behind the pillar is helped best by helping somebody else. */
const LET_BE: Potion[] = ['see not', 'see backwards', 'see long', 'sleep long', 'sleep much', 'fly long', 'fly much', 'fly backwards', 'lift backwards'];
interface Wish { of: Who; to: Who; potion: Potion; text: string }
const W = (of: Who, to: Who, text: string, ...ps: Potion[]): Wish[] => ps.map(potion => ({ of, to, potion, text }));
export const WISHES: Wish[] = [
  ...W('bride', 'bride', 'The bride lies down in her veil. They will marry her asleep. She has paid in advance.', 'sleep long', 'sleep much'), ...W('bride', 'bride', 'The bride goes up, waves, and is late for her wedding, by air. She throws you her purse.', 'fly long', 'fly much', 'fly backwards'),
  ...W('innkeeper', 'innkeeper', 'The innkeeper sees last night. He sees who emptied the barrel. It was the innkeeper. He pays you to forget it.', 'see backwards'), ...W('innkeeper', 'innkeeper', 'The innkeeper sees his beer, right through somebody’s stomach. It is his own. He pays you to forget it.', 'see much'),
  ...W('watchman', 'watchman', 'The watchman has not blinked since. He thanks you with both eyes.', 'sleep not', 'sleep backwards'), ...W('sailor', 'sailor', 'It is a ship. It is his. He left it there in the spring. He pays you with both hands.', 'see long', 'see much'),
  ...W('miller', 'miller', 'The miller picks up his sacks, and then everybody else’s. He pays you without putting them down.', 'lift long', 'lift much'),
  ...W('debtor', 'creditor', 'The man behind the pillar comes out, looks twice, and presses something into your hand.', ...LET_BE), ...W('debtor', 'debtor', 'He is not here any more. His purse is still lying behind the pillar. That is for you.', 'fly long', 'lift backwards'),
];
export const PAY = 4, TOLL = 6, DWARF = 2;

/** Things that somebody would like to have, just like that. */
export const GIFTS: Partial<Record<Who, Partial<Record<Thing, string>>>> = {
  troll: { nightcap: 'The troll puts it on. He looks at himself in the river, from the left, and from the right. He has forgotten that you are here.', tooth: '“That is mine!” says the troll. He will be busy all day, putting it back.' },
  mother: { comb: '“A comb,” says his mother. “A real one. Do you know how long it is since anybody …” She has no eyes for you any more.' },
  dwarf: { candle: '“Light!” says the dwarf. “Well. Nearly.” Take what you like, he says. He is looking for a match.' },
  abbot: { rope: 'The abbot winds it round his toe, in case somebody wants to ring him.' }, sailor: { rope: 'The sailor ties a knot in it, and feels better.' }, innkeeper: { glasses: 'The innkeeper can see the empty barrel much better now.' }, bride: { feather: '“It ought to be something blue,” says the bride. She keeps it.' },
};
/** The man who sells halves sells hints too. One coin, one half. */
export const HALVES = ['“A troll’s mother can be bought, too. What she has not had for years is a good …” That is the first half.', '“… comb.” That is the second half.', '“If you cannot get past somebody, then go over him, or under him, or …” First half.', '“… carry him.” Second half.', '“Not everybody who has a problem is the one who should …” First half.', '“… drink.” Second half.', '“That was all I had. No. That was half of it.”'];

/** What they say when you touch them. The first is what they want. */
export const LINES: Partial<Record<Who, string[]>> = {
  troll: ['Nobody crosses. Sorry. It is a rule.', 'I am not angry. I am just, um, really tired.', `You could pay. ${['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][TOLL]} coins.`, 'That was my belly. I heard you the first time.'],
  mother: ['Nobody passes, dear, while my boy is not asleep.', 'A whole week. He has not slept, and so I have not slept.', 'Stand up straight when I look at you.', 'Do you want to feel this rolling pin?'],
  bride: ['The wedding is tomorrow. I would like to wake up when it is over.', 'Have you seen him? Then you understand.'], innkeeper: ['Somebody emptied my best barrel last night. I want to know who it was.', 'If I could only see last night again.'],
  watchman: ['I have to be awake until morning. I have no gift for it.', 'Did I just … was I …'], sailor: ['There is a ship out there. Or a crumb in my eye.', 'It has not moved since May. Neither the ship nor the crumb.'], miller: ['The sacks get heavier every year. Or the years do.', 'I put one down in the winter. I never got it up again.'],
  creditor: ['Has anybody seen a man? He owes me money.', 'I can wait. I have good eyes.'], debtor: ['My creditor has just sat down over there. I would rather not be here. Or anywhere.', 'Do not look at me. Look at him. Or no, do not.'],
  seller: ['Half a pie! Who needs the other half?', 'One coin, half a secret.', 'Left shoes! Only left shoes!'], abbot: ['Thief! My cap! I saw a beak!', 'I am watching you. Both of you.'], dwarf: ['The comb and the boot are mine. The rest is only mine if you are caught.', `For ${DWARF} coins I would look the other way.`, 'It is dark down here. It is always dark down here.'],
  span: ['It is a bridge. It is very old, and it has heard everything.'], pica: ['I am hungry.', 'Do not thank me.', 'What.'], doctor: ['That is me.'],
};
const NOW: Partial<Record<string, string>> = { 'sleep long': 'Zzz.', 'sleep much': 'ZZZ. ZZZZ.', 'see not': 'Who is there?', 'see long': 'There is a goat on that island.', 'see much': 'You should not eat so fast.', 'see backwards': 'Good evening. Oh. That was yesterday.', 'fly much': 'Hello down there!', 'fly backwards': 'Where am I going?', 'fly not': 'I seem to live here now.', 'lift not': 'Would you hold my hat? I cannot.', 'lift long': 'No, no. It is not heavy.', 'lift much': 'Do you need anything lifted?', 'lift backwards': 'Mmf.', 'sleep not': 'I am not tired. I am not tired at all.', soup: 'Pardon.', capped: 'Do you think it suits me?', busy: 'It wath thith one. No. Thith one.', combing: 'Mm. A little to the left.' };

/** What has become of somebody. */
export type State = Potion | 'capped' | 'busy' | 'combing' | 'awake' | 'after him';
export interface Save {
  place?: Place; have: Thing[]; gave: Thing[]; words: Thing[]; pot: Thing[]; bottles: { potion: Potion; of: [Thing, Thing]; left: number }[]; known: Potion[]; tasted: Potion[]; state: Partial<Record<Who, State>>;
  coins: number; paid: boolean; dwarf: boolean; helped: Who[]; half: number; taps: Partial<Record<Who, number>>; ways: string[]; nights: number;
}
export const fresh = (): Save => ({ have: [], gave: [], words: [], pot: [], bottles: [], known: [], tasted: [], state: {}, coins: 0, paid: false, dwarf: false, helped: [], half: 0, taps: {}, ways: [], nights: 0 });
export interface Out { text: string; who?: Who; kept?: boolean; coins?: number; night?: boolean; map?: boolean }

/** He is there, but he does not mind what you do. */
const AWAY: (State | undefined)[] = ['sleep long', 'sleep much', 'see not', 'see long', 'see backwards', 'fly long', 'fly much', 'fly backwards', 'lift long', 'lift backwards', 'capped', 'busy', 'combing', 'after him'];
const GONE: (State | undefined)[] = ['fly long', 'after him'];
const ASLEEP: (State | undefined)[] = ['sleep long', 'sleep much'];
export const WAYS: Record<string, string> = {
  over: 'You flew over it.', carried: 'You carried both of them to one side.', under: 'You waited until the bridge was up, and walked across under it. The river is knee-deep. Nobody had ever tried.', wet: 'The bridge went down, the trolls went home to dry, and you got wet feet.',
  paid: 'You paid, like everybody else.', gone: 'The troll flew away, and his mother ran after him.', lullaby: 'The troll slept, and his mother said “shh”, and let you pass on tiptoe.', past: 'You walked straight past both of them. They had other things to do.',
};

export class Open {
  constructor(public s: Save = fresh()) {}
  gone(w: Who) { return GONE.includes(this.s.state[w]); }
  /** Can Pica take something here, or is somebody looking? */
  watched(t: Thing): Who | undefined {
    const s = this.s; if (LIES.abbey.includes(t)) return s.state.abbot && !AWAY.includes(s.state.abbot) ? 'abbot' : undefined;
    return (t === 'comb' || t === 'boot') && !s.dwarf && !AWAY.includes(s.state.dwarf) ? 'dwarf' : undefined;
  }
  take(t: Thing): Out {
    const s = this.s, p = s.state.pica; if (s.have.includes(t)) return { text: '' };
    if (p && ['sleep long', 'sleep much', 'see not', 'fly not', 'lift not', 'lift backwards', 'fly long'].includes(p)) return { text: p === 'see not' ? '“Left?” says Pica. “No, my left.” She cannot find it.' : p === 'fly long' ? 'Pica is not here. She flew away.' : 'Pica cannot. Look at her.', who: 'pica', kept: true };
    const w = this.watched(t); if (w) return { text: `“He is looking at me,” says Pica. ${w === 'abbot' ? 'The abbot is awake, and he is not going to sleep again by himself. Not before tomorrow.' : 'The dwarf has one hand on it.'}`, who: 'pica', kept: true };
    s.have.push(t); let text = `“It was lying about,” says Pica.`; if (t === 'nightcap' && !s.state.abbot) { s.state.abbot = 'awake'; text = 'She takes it off his head. The abbot opens his eyes. “Thief!”'; }
    return { text, who: 'pica' };
  }
  put(t: Thing) { const p = this.s.pot; if (p.includes(t)) p.splice(p.indexOf(t), 1); else if (p.length < 2 && this.s.have.includes(t)) p.push(t); }
  static mix(a: Thing, b: Thing): Potion { const x = WORD[a], y = WORD[b], d = DOES.includes(x); return d === DOES.includes(y) ? 'soup' : ((d ? `${x} ${y}` : `${y} ${x}`) as Potion); }
  boil(): number {
    const s = this.s; if (s.pot.length < 2) return -1; const of = [...s.pot] as [Thing, Thing], potion = Open.mix(...of); s.pot = [];
    let i = s.bottles.findIndex(b => b.of.every(t => of.includes(t))); if (i < 0) i = s.bottles.push({ potion, of, left: 3 }) - 1; else s.bottles[i].left = 3; return i;
  }
  knows(i: number) { return this.s.known.includes(this.s.bottles[i].potion) && (this.s.bottles[i].potion !== 'soup' || this.s.bottles[i].of.every(t => this.s.words.includes(t))) || this.s.bottles[i].potion !== 'soup' && this.s.bottles[i].of.every(t => this.s.words.includes(t)); }
  private learn(i: number) { const s = this.s, b = s.bottles[i]; if (!s.known.includes(b.potion)) s.known.push(b.potion); if (b.potion !== 'soup') for (const t of b.of) if (!s.words.includes(t)) s.words.push(t); }
  private night() { const s = this.s; s.state = {}; s.taps = {}; s.nights++; }
  /** To bed: tomorrow everything has worn off. */
  sleep(): Out { this.night(); return { text: 'You sleep in your own bed. In the morning everything has worn off, on everybody.', night: true }; }
  /** Somebody drinks. */
  give(i: number, w: Who): Out {
    const s = this.s, b = s.bottles[i], p = b.potion, a = NAME[w];
    if (this.gone(w)) return { text: `${a.N} is not here.`, kept: true };
    if (w === 'mother' && !s.tasted.includes(p) && !AWAY.includes(s.state.mother)) return { text: '“I do not drink out of strange bottles, dear,” says his mother. “You first.”', who: w, kept: true };
    if (ASLEEP.includes(s.state[w]) && p !== 'sleep backwards' && w !== 'span') return { text: `${a.N} ${w === 'doctor' ? 'are' : 'is'} asleep. You cannot drink when you are asleep.`, who: w, kept: true };
    b.left--; if (w !== 'span' || p.startsWith('lift b') || (/^(fly|lift much)/.test(p) && p !== 'fly not')) this.learn(i); if (!b.left) s.bottles.splice(i, 1);
    if (w === 'doctor') return this.drink(p);
    if (w === 'span') return this.pour(p);
    if (p === 'sleep backwards' && w === 'abbot') s.state.abbot = 'awake'; else s.state[w] = p;
    if (w === 'troll' && p === 'fly long' && !AWAY.includes(s.state.mother)) { s.state.mother = 'after him'; return { text: 'The troll goes up, and away. “You come down this minute!” shouts his mother, and runs after him with the rolling pin.', who: w }; }
    if (w === 'troll' && p === 'sleep long' && !AWAY.includes(s.state.mother)) return { text: 'The troll says “I am not even ti”, and falls over. His mother looks at him for a long time. “Shh,” she says. “Go. On tiptoe.”', who: w };
    if (w === 'troll' && p === 'sleep much') return { text: 'He sleeps, and he snores, and the bridge snores with him. His mother puts her fingers in her ears, and glares at you.', who: w };
    const wish = WISHES.find(x => x.to === w && x.potion === p && !s.helped.includes(x.of)); if (wish) { s.helped.push(wish.of); s.coins += PAY; return { text: `${wish.of !== w ? THEY[p](a) + ' ' : ''}${wish.text}`, who: w, coins: PAY }; }
    return { text: w === 'pica' && ASLEEP.includes(p) ? 'Pica sleeps. It is very quiet. It is wonderful.' : THEY[p](a), who: w };
  }
  private drink(p: Potion): Out {
    const s = this.s; if (!s.tasted.includes(p)) s.tasted.push(p);
    if (ASLEEP.includes(p)) { this.night(); return { text: YOU[p], who: 'doctor', night: true }; }
    if (p === 'see much') s.words = [...new Set([...s.words, ...s.have])];
    if (p === 'fly long' && s.place !== 'bridge') { s.state.doctor = undefined; return { text: 'You go up, and up. The whole country lies under you.', who: 'doctor', map: true }; }
    s.state.doctor = p; const at = s.place === 'bridge' && !this.gone('troll'), more = !at ? '' : p === 'lift much' || p === 'lift long' ? ' For instance the troll. And his mother, with the rolling pin.' : p.startsWith('fly') && p !== 'fly not' ? ' The trolls look at your boots from below.' : p === 'see not' ? ' You walk into the troll. “Nobody crosses,” he says, and turns you round.' : '';
    return { text: YOU[p] + more, who: 'doctor' };
  }
  private pour(p: Potion): Out {
    const s = this.s; s.state.span = p; const up = p === 'lift much' || (p.startsWith('fly') && p !== 'fly not');
    if (up) return { text: 'The bridge pulls its feet out of the mud and goes up, with everybody on it. Under it there is only the river. It does not look deep.', who: 'span' };
    if (p === 'lift backwards') { s.state.troll = s.state.mother = 'after him'; return { text: 'The bridge goes down. The water comes up to the troll’s belly. “I am wet,” says the troll. They go home to dry.', who: 'span' }; }
    return { text: ASLEEP.includes(p) ? 'The bridge snores. The troll is rocked up and down. He likes it, but he does not sleep.' : p === 'soup' ? 'Now there is soup on the bridge.' : `You pour it over the bridge. ${p.startsWith('see') ? 'A bridge has no eyes.' : 'It creaks.'} That was all.`, who: 'span' };
  }
  /** A present. What you give away, you still have a crumb of, for the pot. */
  present(t: Thing, w: Who): Out {
    const s = this.s, a = NAME[w], yes = GIFTS[w]?.[t]; if (s.gave.includes(t)) return { text: 'I gave that away. I only kept a crumb of it, for the pot.', kept: true };
    if (this.gone(w)) return { text: `${a.N} is not here.`, kept: true }; if (ASLEEP.includes(s.state[w]) || (w === 'abbot' && !s.state.abbot)) return { text: `${a.N} is asleep.`, who: w, kept: true };
    if (w === 'pica') return { text: '“I gave you that,” says Pica.', who: w, kept: true }; if (w === 'doctor' || w === 'span') return { text: w === 'doctor' ? 'I have it already.' : 'You hang it on the bridge. It does not suit the bridge. You take it down again.', kept: true };
    if (!yes) return { text: w === 'abbot' && t === 'nightcap' ? '“So it was you,” says the abbot. Better not.' : w === 'seller' ? '“A whole one?” says the man who sells halves. “What should I do with a whole one?”' : `“No, thank you,” says ${a.n}. “I have one at home.”`, who: w, kept: true };
    s.gave.push(t); if (w === 'troll') s.state.troll = t === 'tooth' ? 'busy' : 'capped'; if (w === 'mother') s.state.mother = 'combing'; if (w === 'dwarf') s.dwarf = true; return { text: yes, who: w };
  }
  /** Money for somebody. */
  pay(w: Who): Out {
    const s = this.s, a = NAME[w]; if (this.gone(w)) return { text: `${a.N} is not here.`, kept: true }; if (!s.coins) return { text: 'There is nothing in my shoe but me.', kept: true }; if (ASLEEP.includes(s.state[w])) return { text: `${a.N} is asleep.`, who: w, kept: true };
    if (w === 'troll' || w === 'mother') { if (s.paid) return { text: '“You have paid,” says the troll.', who: 'troll', kept: true }; if (s.coins < TOLL) return { text: `“That is ${s.coins},” says the troll, and counts his fingers. “It is ${TOLL}.”`, who: 'troll', kept: true }; s.coins -= TOLL; s.paid = true; return { text: 'The troll counts it twice. His mother takes it away from him, and counts it once. “Off you go, dear.”', who: 'troll' }; }
    if (w === 'dwarf') { if (s.dwarf) return { text: '“We are friends already,” says the dwarf.', who: w, kept: true }; if (s.coins < DWARF) return { text: `“${DWARF},” says the dwarf.`, who: w, kept: true }; s.coins -= DWARF; s.dwarf = true; return { text: 'The dwarf puts the coins in his beard, and looks the other way.', who: w }; }
    if (w === 'seller') { s.coins--; return { text: HALVES[Math.min(s.half++, HALVES.length - 1)], who: w }; }
    return { text: w === 'pica' ? 'She would take it. She would not give it back.' : `“Keep it,” says ${a.n}. That has never happened to you before.`, who: w === 'span' ? undefined : w, kept: true };
  }
  /** You touch somebody. */
  touch(w: Who): { say: string; n: number; now: boolean } {
    const s = this.s, n = s.taps[w] ?? 0; s.taps[w] = n + 1; const st = s.state[w], L = LINES[w]!;
    if ((w === 'pica' || w === 'doctor') && st && n % 3 === 2) { s.state[w] = undefined; return { say: w === 'pica' ? 'What. I was busy.' : 'It has worn off.', n, now: true }; }
    if (w === 'abbot' && !st) return { say: 'Zzz.', n, now: true };
    if (w === 'mother' && !st && s.state.troll === 'sleep long') return { say: 'Shh.', n, now: true };
    if ((w === 'troll' || w === 'mother') && s.paid && !st) return { say: 'You have paid. Go on.', n, now: true };
    if (w === 'dwarf' && s.dwarf && !st) return { say: 'Take it, take it. I see nothing.', n, now: true };
    if (w !== 'span' && st && NOW[st]) return { say: NOW[st]!, n, now: true };
    if (s.helped.includes(w)) return { say: 'Thank you. We have never met.', n, now: true };
    return { say: L[n % L.length], n: n % L.length, now: false };
  }
  /** Is there a way across, and which? */
  get way(): string | undefined {
    const { doctor: d, span, troll, mother } = this.s.state;
    if (d?.startsWith('fly') && d !== 'fly not') return 'over'; if (d === 'lift much' || d === 'lift long') return 'carried';
    if (span === 'lift much' || (span?.startsWith('fly') && span !== 'fly not')) return 'under'; if (span === 'lift backwards') return 'wet'; if (this.s.paid) return 'paid';
    if (this.gone('troll') && (this.gone('mother') || AWAY.includes(mother))) return 'gone'; if (troll === 'sleep long') return 'lullaby'; return AWAY.includes(troll) && AWAY.includes(mother) ? 'past' : undefined;
  }
  cross() { const w = this.way; if (w && !this.s.ways.includes(w)) this.s.ways.push(w); return w; }
  /** Back to this side, for another try. */
  back() { this.night(); this.s.paid = false; this.s.nights--; }
}

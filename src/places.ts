import type { Game } from './game';
import { GOODS, type GoodId } from './goods';
import { about, short, type Item } from './junk';
import type { Mix } from './potions';
import type { Place } from './roads';
import type { Do, How } from './words';
import { attempt } from './world';

/**
 * Eight stones have fallen into eight places, and every place has gone wrong in its own way. No two are played alike:
 * the bridge with bottles (bridge.ts), the abbey in disguise, the mine with a trap, the swamp with a tickle,
 * the market with messages, the tower with a name out of a book, the mountain with a fright, the town by theft.
 * What is written here are first ideas; most places can be got at with a bottle as well.
 */
export type Carry = Item | GoodId;
export const isGood = (t: Carry): t is GoodId => t in GOODS;
export const called = (t: Carry) => { const n = isGood(t) ? GOODS[t].name : about(t).name; return n[0].toLowerCase() + n.slice(1); };
/** What he is busy with at a place. `miss` is how often it has gone wrong today; after that somebody loses his patience. */
export interface Work { slots: (Item | undefined)[]; ah: number; tried: Carry[]; miss: number; round: number; mood: number; scare?: Item; sky: number[]; at: number }
export const fresh = (): Work => ({ slots: [], ah: 0, tried: [], miss: 0, round: 0, mood: 0, sky: [], at: 0 });
/** What was just told: something one has noticed, something that went wrong, or how it was done. */
export interface Told { text: string; pica?: string; kind: 'clue' | 'no' | 'yes' }
export type Mode = 'dress' | 'trap' | 'nose' | 'words' | 'name' | 'scare' | 'show' | 'bottle';

export interface Spot {
  name: string; sub: string; pic: string; alt: string; idle: string; pica: string;
  /** Two things one can do without any danger, and what one learns from it. */
  clues: [label: string, icon: string, text: string, pica: string][];
  /** The thing he can do here, and nowhere else. */
  way?: [mode: Mode, label: string, icon: string];
  /** What an impatient man would do, and what he gets for it. */
  barge: [label: string, title: string, text: string, pica: string];
  /** The sign on the stone: what he says it is, and what it is. What the stone is good for, once it is back. */
  sign: [name: string, note: string, pica: string]; gift: string; rumour: string;
}
export const SPOTS: Record<Place, Spot> = {
  bridge: { name: 'The Bridge', sub: 'and what sits on it', pic: 'bridge', alt: '', idle: '', pica: '', clues: [],
    barge: ['Reach under him', 'Into the River', 'I put my arm under him, up to the elbow, and I had it! What I had was a toe. He picked me up by the hood, looked at me sadly, and let go. There was no bridge where he let go.', 'I would have told you that was a toe. You did not ask.'],
    sign: ['The Lamb of Morpheus', 'The ancients set it over the doors of their temples.', 'It is a sheep. It fell asleep half way over.'], gift: 'When I have been beaten, I sleep it off by noon. The day is not lost.', rumour: 'The troll cannot sleep. There is something hard under him.' },
  abbey: { name: 'The Abbey', sub: 'the bell is laughing', pic: 'place-abbey', alt: 'Three monks with sticks stand before an abbey. In the tower the bell is laughing.', idle: 'Dong, says the bell. Ha ha ha, says the bell. It has done that since the day we came. The monks call it a miracle, and nobody may touch a miracle. They have cut sticks.', pica: 'There is a stone in that bell. I know my own work.',
    clues: [['Watch the door', 'word-see', 'A brother goes in. The porter looks at three things: what he has on his head, what he has burning in his hand, and what he has tied round his belly. He does not look at the face. When there are eighty of you, nobody looks at the face.', 'I have been in there twice. Nobody asked what I had round my belly.'],
      ['Talk to the porter', 'seal-abbey', '“Visitors on Sunday,” says the porter. I ask which Sunday. He takes the stick into the other hand. “We had one here who only wanted to look,” he says. “He is looking at the ceiling now. In bed.”', 'He likes you. He did not hit you at all.']],
    way: ['dress', 'Dress up as a monk', 'thing-nightcap'],
    barge: ['Walk in and take it', 'A Sound Beating', 'I said good morning, and walked in, and had one foot on the stairs. There were eighty of them. They were very thorough, and took turns, and somebody kept count in Latin.', 'Did you knock?'],
    sign: ['The Laughing Serpent', 'The sign of power without end.', 'It has two ends. It is a sausage.'], gift: 'It giggles at everything that has no word in it. Such things are marked on the table.', rumour: 'The abbey bell laughs. Nobody knows at what.' },
  mine: { name: 'The Dwarf Mine', sub: 'nobody is digging for gold', pic: 'place-mine', alt: 'Dwarfs jump out of their holes after a green stone that runs about on two legs.', idle: 'They found it on the first day, and they have not caught it since. When somebody touches it, it hops. Seven dwarfs have been running after it for weeks. There is gold lying about, and they fall over it.', pica: 'I am not laughing. This is how I look.',
    clues: [['Watch the stone', 'word-see', 'It hops, and stops, and smells at things. One dwarf put down his lunch. The stone went round the bread, twice, and round the apple, and ate the smelliest thing there was. Then it hopped over the dwarf.', 'It has no nose. I looked.'],
      ['Ask a dwarf', 'seal-mine', '“You cannot run after it,” he pants. “It has to come to you. And then something must go shut, or it is out again.” He shows me his finger. “I tried it with my hat. It has no lid, a hat.”', 'He is bald under there. I thought you should know.']],
    way: ['trap', 'Set a trap for it', 'thing-mousetrap'],
    barge: ['Jump on it', 'Down in the Cart', 'I jumped. It hopped. I landed on a dwarf, and the dwarf landed on the others. They thought that I had come to steal it, which was true. They put me into the cart, asked whether I was sitting comfortably, and let go. It is downhill all the way to our door.', 'You overtook me. I was flying.'],
    sign: ['The Fleeing Moon', 'It stands for time, which nobody can hold.', 'It is an egg. I know about eggs.'], gift: 'It cannot sit still, and neither can Pica. She brings one thing more from every flight.', rumour: 'The dwarfs have stopped digging. They are running.' },
  swamp: { name: 'The Frog King', sub: 'who says nothing at all', pic: 'frog', alt: 'A frog with a crown on a throne, with a lily leaf before his mouth', idle: 'He opens his mouth, and nothing comes. Not a croak. And if the King does not begin, nobody may begin. Four hundred frogs sit there with their cheeks full. I have never heard such a quiet swamp.', pica: 'I like it. Leave it like this.',
    clues: [['Look into his mouth', 'word-see', 'Say ah, I say. He says nothing. Far down in there something glows, and it has put its feet against the sides. It will not go down. It would have to come up, and suddenly.', 'He has eaten my stone. Without chewing.'],
      ['Sit down and wait', 'seal-frog', 'A midge flies past his nose. “Ah …” goes the King. All the frogs lean forward. “Ah …” And then it is gone again. The thing in his throat had moved by an inch.', 'Four hundred frogs, and nobody eats the midge. They were too excited.']],
    way: ['nose', 'Hold something under his nose', 'thing-feather'],
    barge: ['Reach in and take it', 'Four Hundred Frogs', 'I had my arm in the King up to the shoulder. That is how it looked, too. There was one moment when nobody moved. Then all four hundred of them jumped, and they all jumped at me.', 'You were green all over. I nearly brought you home to the wrong hut.'],
    sign: ['The Sealed Oracle', 'It knows everything, and may not say it.', 'It is a frog with a zip.'], gift: 'It keeps things together: what goes into the pot is used up only every second time.', rumour: 'The swamp is silent. All of it.' },
  market: { name: 'The Market of Halves', sub: 'two brothers, one line', pic: 'place-market', alt: 'Two brothers behind two stalls, back to back. Each of them holds half a stone. Between them runs a white line.', idle: 'It fell exactly on the line and broke in two. Ole has the left half, and Dole has the right. They have not spoken to each other for eleven years. Each of them says that he will give me his half when the other one gives me his first.', pica: 'I dropped it whole. I want that written down.',
    clues: [['Ask what it was about', 'thing-pretzel', '“Half a pie,” says Ole. “I put it down, I turned round, and it was gone. I do not mind about the pie. He never said that it was him.” Dole says that he has nothing to say about any pie. He says it four times.', 'It was not me. I was not even hatched. But I would have.'],
      ['Listen for a while', 'word-sing', 'They talk all day, each to himself, loudly. When Ole coughs, Dole says “Scarf!” to the wall. When Dole drops something, Ole picks it up and puts it on the line. They do not look.', 'If you say something nice to them too early, they count their spoons.']],
    way: ['words', 'Carry their messages', 'seal-market'],
    barge: ['Snatch both halves', 'Of One Mind', 'I took both halves at once and ran. “Stop thief!” cried Ole. “Stop thief!” cried Dole. They looked at each other. It was the first thing they have agreed about for eleven years, and they agreed about it all the way to our hut.', 'You have brought them together. It is a pity about your trousers.'],
    sign: ['The Two Halves of Truth', 'Neither of them is true without the other.', 'Cake.'], gift: 'It knows what things are worth. Everybody at the stall pays one coin more.', rumour: 'At the market two brothers each have half of something.' },
  tower: { name: 'The Collector', sub: 'of names', pic: 'collector', alt: 'An old man among shelves of jars, each with a name in it, holding an empty one', idle: 'He has it in a jar on the top shelf. “It had no name on it when it came through the window,” he says, “so I gave it one from stock. But it does not answer. If you can tell me what it is really called, it is yours. If you are wrong, I shall have to keep something of yours.”', pica: 'I call it Mine.',
    clues: [['Read the label', 'thing-jar', 'BARTHOLOMEW, says the label. I say it aloud. Nothing. I say it kindly. In the jar the stone turns its back on me. There is a hen on it, upside down.', 'I knew a Bartholomew. He was a worm.'],
      ['Ask who had it before', 'seal-collector', '“Somebody always had it before,” says the Collector. “And whoever finds a stone with a hen on it, writes it down. Anybody would. It will stand in a diary somewhere, between the shopping and the weather.”', 'You have a diary at home. It is not even yours.']],
    way: ['name', 'Tell him its name', 'seal-books'],
    barge: ['Take down the jar', 'Nobody in Particular', 'I had the jar in my hand. He had one in his, and it was open, and he only asked me who I was. I heard myself say it. Then the lid was on. All the way home nobody greeted me. My own door asked me whom it should announce.', 'You there. You with the beak. Do I know you?'],
    sign: ['The Falling Phoenix', 'It dies, and rises again.', 'You are holding it the wrong way round. It is a hen.'], gift: 'It has a head for names. Every thing on the table shows how its word begins.', rumour: 'The Collector of Names has something that will not answer.' },
  fire: { name: 'Mount Hiccup', sub: 'the patient', pic: 'mountain', alt: 'A frightened mountain with fire on its head says Hup. A little town lies at its foot.', idle: 'HUP. It was asleep with its mouth open, and something fell in. It has had this ever since. The last piece flew right over Doloresburg. Everybody has told it to hold its breath. HUP. It has tried everything, and it is very polite about it.', pica: 'I did not aim. I want to say that again: I did not aim.',
    clues: [['Tell it to hold its breath', 'word-breathe', 'It takes a breath. The clouds stand still. It goes red, it goes white, it looks at me to see if it is doing it right. One, I say. Two. HUP. That was somebody’s barn.', 'Two. It got to two. I have heard you get to one.'],
      ['Ask what it is afraid of', 'seal-mountain', '“Of everything that comes suddenly,” whispers the mountain. “But I look out. I always look out. If somebody wanted to frighten me, he would have to wait until I look somewhere else.” HUP. “Sorry.”', 'It has told you how. It has practically drawn you a picture.']],
    way: ['scare', 'Give it a fright', 'thing-jack'],
    barge: ['Climb in and get it', 'Hup', 'I tied the rope round my middle and climbed down its throat. It was warm, and it smelled of matches. I had just seen the stone when it said “Oh no.” I did not hear the HUP. I was already over the bridge.', 'I waved to you. You did not wave back. You were upside down.'],
    sign: ['The Vessel of Wrath', 'Whoever opens it, opens it once.', 'It is a teapot. It has swallowed something.'], gift: 'It keeps the fire hot under the pot. Every brew fills two bottles.', rumour: 'Far in the east something says HUP.' },
  town: { name: 'Doloresburg', sub: 'the town of forks', pic: 'place-town', alt: 'The mayor of Doloresburg in red, with a stone on a chain. Behind him stand people with forks.', idle: 'So here I am again. It fell on the town hall, and the mayor said that it was a medal, from heaven, for him. He has not taken it off since. He wears it in the bath. They have all come out to look at him, and they have all brought their forks.', pica: 'You talk. I shall be standing over there, looking like a hat.',
    clues: [['Watch the mayor', 'word-see', 'He looks at himself in a window. He looks at himself in a puddle. A woman carries a pan past him, and he looks at himself in the pan. As long as he can see himself, one could take the chair from under him.', 'I could take more than the chair.'],
      ['Read the notice', 'seal-town', 'WANTED, it says. A doctor. With beak. Whoever sees him is to shout, and to bring a fork. Below that somebody has written: he cured my aunt. Below that: most of her.', 'It is a good likeness. They have left me out. I shall complain.']],
    way: ['show', 'Hold something up to him', 'thing-spoon'],
    barge: ['Pull it off his neck', 'The Forks Again', 'I had it by the chain, and the mayor was on the other end of it. “It is him!” they cried. I knew the way. I had gone it before. It has not become any shorter, and they have sharpened the forks.', 'Left, I said. Left. You always run right.'],
    sign: ['The Robed Trident', 'The Sea King, as he appears to sailors.', 'It is a fork. It is better dressed than you.'], gift: 'It opens every pantry. Pica finds half a sausage for herself every morning.', rumour: 'The mayor of Doloresburg wears something round his neck.' },
};

const FULLY: How[] = ['long', 'much', 'suddenly', 'always', 'quietly', 'twice', 'together', 'slowly'];
type Drinks = { full?: Partial<Record<Do, string>>; just?: Partial<Record<string, string>>; no: Partial<Record<Do, string>> };
/** What a bottle does at the places where nobody asks who is to drink it. */
const DRINKS: Partial<Record<Place, Drinks>> = {
  abbey: { just: { 'see not': 'I drink it behind a bush, and then there is only a bush. The door opens by itself, the stairs creak by themselves, and the bell is still laughing when something takes the stone out of it. “A second miracle,” says the porter.' },
    full: { fly: 'I drink, and I do not use the door at all. I go up past the windows and in where the bell is. It is laughing so much that it does not notice my hand. The monks are guarding the stairs. They are guarding them very well.', forget: 'I pour it into the holy water. One after the other they stop, and look at the stick in their hand. “Were we going for a walk?” asks the porter. I say yes. I hold the door for all eighty of them.', shrink: 'I drink, and walk in under the door. The stairs take me until evening, one by one, like mountains. The stone rolls down again by itself, and I run in front of it.', laugh: 'I give it to the porter. He tries not to. Then the bell laughs, and he laughs, and then there are eighty of them on the grass, holding on to each other. I step over them, there and back.' },
    no: { see: 'The porter sees a great deal now. He sees me behind the bush.', sleep: 'They fall asleep where they stand. That is bad news. They walk in their sleep, all eighty of them, and they have not let go of the sticks.', fly: 'I leave the ground by an inch. It is enough to lose my dignity, and not enough for the tower.', lift: 'I lift the porter. He is still holding the stick. It reaches further now.', sing: 'They join in, in four voices. They do not put down the sticks to do it. They beat time.', open: 'The door opens. Behind it there are more of them.', laugh: 'The bell laughs louder. “It has seen something,” says the porter, and looks at the bush.', forget: 'The porter forgets what he had against me. The one beside him tells him.', dance: 'It is a procession now. I am in the middle of it, and we are going round the church.', burn: 'Something burns in my hand. For one moment I look exactly like a monk. Then I let go of it.', breathe: 'I hear the porter breathe. He hears me.', shrink: 'My hood is too large for me now. That is all.' } },
  mine: { just: { 'fly not': 'I pour it over the stone in the middle of a hop. It comes down, and it stays down. It strains. The legs run, and it does not move. I pick it up by the ears. It has no ears.' },
    full: { dance: 'I pour it out in the middle of the floor. The dwarfs dance, and I dance, and the stone dances too, and at the end of a waltz one bows and takes one’s partner by the hand. It has forgotten to let go.', breathe: 'I pour it over the stone. It stops. It takes a long breath, the first for weeks. It sits down on my foot, and leans against my leg.', lift: 'I drink, and pick up the floor, on this side. Everything rolls down to the other: seven dwarfs, some gold, and one stone, into my hat.', shrink: 'I pour it over the stone, and it gets small, and its hops get small as well. In the end it hops on the spot, like a pea. I put my hat over it.' },
    no: { see: 'I see where it is. So do the dwarfs. It is never there any more when we arrive.', sleep: 'It falls asleep, and hops in its sleep. Now it does not even look where it is going.', fly: 'It was hopping. Now it is flying. The dwarfs thank me, in Dwarfish.', lift: 'I lift a dwarf. He was not in the way.', sing: 'It hops in time now. It is prettier, and it is no slower.', open: 'All the holes are open. They were open before. Somebody falls in.', laugh: 'The dwarfs cannot run for laughing. The stone runs round them in a ring.', forget: 'The dwarfs forget what they were running after. They are happy for a while. Then it hops over them.', dance: 'It dances, but by itself, and in the other direction.', burn: 'Now it is hot as well.', breathe: 'It pants. It does not stop.', shrink: 'A dwarf gets shorter. He does not take it well.' } },
  swamp: { full: { open: 'He drinks, and his mouth opens, and goes on opening. I can see the stone, and the lunch of last week, and what may be a colleague. I take the stone. I say good evening to the colleague.', laugh: 'He drinks. His belly shakes. He does not want to, he is a king. Then it bursts out of him, HA, and with the HA comes the stone, and hits a heron.', breathe: 'He drinks, and draws in air, and more air. His cheeks grow, and his eyes. The crown goes up. And then it all comes out again at once, and the stone comes with it.' },
    no: { see: 'He looks down his own throat and sees it. Now he is frightened as well.', sleep: 'He falls asleep, and does not snore. It is horrible to watch.', fly: 'He goes up a little, throne and all. It does not go up. It is stuck.', lift: 'He lifts the crown, to be polite. I lift my hat. We are getting nowhere.', sing: 'He wants to sing. One can see it. The cheeks shake, and there is no sound at all. A small frog begins to cry.', open: 'He opens one eye wider. It was the wrong thing to open.', laugh: 'One corner of his mouth goes up. It is not enough.', forget: 'He forgets that he cannot speak. He tries it. Then he remembers.', dance: 'He dances. Something rattles in him.', burn: 'He has a hot throat now. He drinks half the pond. It is still in there.', breathe: 'He breathes a little. It whistles.', shrink: 'He gets smaller. The stone does not. This is much worse. We wait until it wears off.' } },
  market: { just: { 'see backwards': 'I give each of them half. They look at the line, and see it as it was, before there was a line: a table, two boys, and half a pie. One of the boys looks round, and eats it. He looks so guilty that they both have to laugh. They hold out their halves without looking at me.' },
    full: { forget: 'I give each of them half. “Who is that?” says Ole. “He has a nice face,” says Dole. “Like mine.” They are introduced. They find out that they each have half of the same stone. What a coincidence.', laugh: 'I give each of them half. Ole laughs at the wall. Dole laughs at the other wall. Then they hear each other laugh, and it is the same laugh, and that is the end of it.', sing: 'I give each of them half. Ole sings the first half of a song. Dole can bear it for one bar. Then he sings the other half. It was their mother’s.', dance: 'I give each of them half. It is a dance for two. They look for somebody. There is nobody else.' },
    no: { see: 'They see each other. They had managed not to, for eleven years. They turn the stalls round.', sleep: 'They both fall asleep, and both talk in their sleep, and they quarrel.', fly: 'Now the halves of the market are at two different heights.', lift: 'Ole moves his stall a yard further away. It was no trouble at all.', sing: 'They both sing. It is not the same song.', open: 'Both shops are open now until midnight. Out of spite.', laugh: 'Ole laughs. “At what?” asks Dole of the wall.', forget: 'Ole forgets what it was about. He is still offended. It is worse without a reason.', dance: 'They dance, back to back.', burn: 'There is half a fire. They each put out their half.', breathe: 'They breathe. They do it at different times, on purpose.', shrink: 'The line is thinner now. They paint it again.' } },
  town: { just: { 'see not': 'I drink, and I am not there. A chain lifts itself over a wig. The mayor looks down at himself. “It has been called back,” he says, quite white. People take their hats off.' },
    full: { fly: 'I drink, and go up over the forks, and come down behind the mayor, head first. It is not how one should take a medal. But it comes off more easily from above.', forget: 'He drinks to his own health. He looks at the thing on his chest. “Whose is this?” he asks. Mine, I say. “Then take it, my good man. It is terribly heavy.”', shrink: 'He drinks to his own health, and gets smaller in the middle of a sentence. The chain does not. It falls down round him like a fence, and he is standing in the garden of his own medal.', laugh: 'He drinks to his own health, and then he looks at himself in a puddle, and begins to laugh. He laughs until the wig falls off, and gives me the medal, because he says he cannot look at it any more.' },
    no: { see: 'He sees himself, from all sides. We have lost him for the afternoon. He is holding the medal with both hands.', sleep: 'He sleeps standing up. He always did, on Mondays. He holds on to the medal.', fly: 'He goes up by an inch. “I knew it,” says the mayor.', lift: 'I lift the medal. The mayor comes with it.', sing: 'He sings the anthem. There are eleven verses, and he wrote them.', open: 'His mouth opens. It is a speech.', laugh: 'He smiles. He thinks that they are cheering.', forget: 'He forgets my name. He never knew it.', dance: 'The mayor dances. Nobody else is allowed to.', burn: 'He is hot under the wig. He takes off the wig. Not the medal.', breathe: 'He breathes in, and the chain gets tight.', shrink: 'The wig is a little large now. It covers his ears. He does not mind.' } },
};
/** A bottle is opened. Whoever is meant by it, drinks it. */
export function uncork(p: Place, m: Mix): { text: string; over: boolean } {
  if (p === 'tower') { const r = attempt('collector', m); return r.over ? { over: true, text: r.text + ' Only one jar is left, on the top shelf, and it has the lid off as well.' } : r; }
  if (p === 'fire') { const r = attempt('mountain', m); return r.over ? { over: true, text: r.text + ' Something small and red rolls down its cheek, and stops at my boot.' } : r; }
  const D = DRINKS[p]!, just = D.just?.[m.does + ' ' + m.how], full = FULLY.includes(m.how) ? D.full?.[m.does] : undefined;
  return just || full ? { text: (just ?? full)!, over: true } : { text: D.no[m.does]!, over: false };
}

/* ------------------------------------------------------------------ the abbey: head, hand, belly */
export const WEAR = ['on his head', 'in his hand', 'round his belly'];
const MONK: Partial<Record<Item, string>>[] = [
  { nightcap: '“Ah,” says the porter. “Up already, Father Abbot?”', sock: '“A small cap,” says the porter. “Humble. Good.”', hanky: '“Knots,” says the porter. “I forget things too.”', pocket: '“They get smaller every year, the hoods,” says the porter.', boot: '“It is raining in at the front again?” says the porter.' },
  { candle: '“It is out,” says the porter. Mine too, he says. It is the draught.', toast: '“Still burning,” says the porter, and looks at the toast with respect.', glasses: '“You are doing the right-hand pages?” says the porter.', bellows: '“For the organ,” says the porter. “At last.”' },
  { rope: '“That is a long one,” says the porter. “You must have been hungry in Lent.”', pretzel: '“A knot,” says the porter. “As it is written.”', hanky: '“It is white,” says the porter. “New, are you?”', gloves: '“Hands folded on the belly,” says the porter. “As it should be.”' },
];
/** How many of the three are as they should be, from the head downwards. */
export const proper = (w: Work) => { let i = 0; while (i < 3 && w.slots[i] && MONK[i][w.slots[i]!]) i++; return i; };
export function knock(w: Work): { text: string; pica?: string; over: boolean } {
  for (let i = 0; i < 3; i++) { const t = w.slots[i], ok = t && MONK[i][t]; if (!ok) return { over: false, text: t ? `The porter looks. “And what,” he says, “is that ${['on your head', 'in your hand', 'round your belly'][i]}?” It is ${called(t)}. He looks at it for a long time. Then he calls the others, so that they can look at it too. They have all brought their sticks.` : `The porter looks. “And ${['on your head', 'in your hand', 'round your belly'][i]}?” he says. I look as well. There is nothing there at all. He calls the others. They have all brought their sticks.` }; }
  return { over: true, text: w.slots.map((t, i) => MONK[i][t!]).join(' ') + ' They take me for a monk. He opens the door. I go up the stairs, and I take the stone out of the bell. Dong, says the bell, surprised. That is all it says.' };
}

/* ------------------------------------------------------------------ the mine: something that smells, and something that goes shut */
export const SET = ['for the smell', 'to go shut'];
const SMELLS: Item[] = ['cheese', 'fishbone', 'onion', 'sock'], SHUTS: Item[] = ['mousetrap', 'jar', 'pocket', 'rope', 'boot', 'jack', 'nightcap'];
export function snap(w: Work): { text: string; pica?: string; over: boolean; hurt?: boolean; silly?: boolean } {
  const [a, b] = w.slots as [Item, Item], smells = SMELLS.includes(a), shuts = SHUTS.includes(b), A = short(a), Bn = short(b);
  if (smells && shuts) return { over: true, text: `We hide behind the cart. Hop. Hop. It smells the ${A}. It goes round it once, and once more. It goes in. And the ${Bn} goes shut. For a moment nobody breathes. Then seven dwarfs throw their hats in the air, and one of them says: “Oh. Now we have to work again.”` };
  if (shuts) return { over: false, hurt: true, text: `We hide behind the cart. The stone looks at the ${A} from over there. It does not smell of anything. It hops on. But a dwarf has never seen ${called(a)} before. He bends down. The ${Bn} goes shut, and it goes shut on his beard. All of him can be heard, and then all of the others.`, pica: 'You have caught something. It is about this high, and it is very angry.' };
  if (smells) return { over: false, text: `We hide behind the cart. It comes. It smells the ${A}. It eats the ${A}. Then it sits down on the ${Bn} for a while, because it is full, and hops away. The ${Bn} has not done anything at all.`, pica: 'You have fed it. Well done. It likes you.' };
  return { over: false, silly: true, text: `I look at ${called(a)}, and at ${called(b)}. The one does not smell, and the other does not go shut. It would only laugh at that. I take them back.`, pica: 'I would not have come either.' };
}

/* ------------------------------------------------------------------ the swamp: ah … ah … */
const TICKLES: Partial<Record<Carry, [number, string]>> = {
  pepper: [3, 'I only open the bag.'], feather: [2, 'I draw it along his nose, very slowly. His whole face climbs up after it.'], moustache: [2, 'I put it on him, under the nose. It suits him. It tickles him terribly.'], bellows: [2, 'It sighs into his left nostril. Something comes out of the right one. It is mostly dust.'],
  joke: [2, 'I hold it where he can read it. He snorts through his nose. A king should never do that.'], onion: [1, 'His eyes run. Then his nose does.'], toast: [1, 'The crumbs go up. So do his eyebrows. He had none before.'], comb: [1, 'Ninety-nine teeth, and a hair of the dwarf in every one.'], candle: [1, 'The smoke goes up his nose, looking for the flame.'], herbs: [1, 'He has hay fever. Nobody knew that. Nor did he.'], saffron: [1, 'Eight coins’ worth goes up his nose at once.'], hanky: [-1, 'He takes it, and blows his nose, and gives it back. It was the wrong order.'] };
export function tickle(w: Work, t: Carry): { text: string; pica?: string; over: boolean; dull?: boolean } {
  if (w.tried.includes(t)) return { over: false, dull: true, text: 'He knows that one now. His nose does not even look at it.' }; w.tried.push(t);
  if (t === 'sock') { w.miss = 0; return { over: false, text: 'He stares at it. It is his. It is his best one. He holds it against his cheek with his eyes shut, and four hundred frogs look away, out of tact. He would thank me, if he could.', pica: 'I found it. On a line. With him in it, nearly.' }; }
  const T = TICKLES[t]; if (!T) return { over: false, dull: true, text: `I hold ${called(t)} under his nose. He looks at it. He looks at me. It does not tickle. It is only there.` };
  w.ah = Math.max(0, w.ah + T[0]); if (w.ah >= 3) return { over: true, text: `${T[1]} “Ah …” Everybody leans forward. “Ah …” Everybody leans back. “AH-CHOO!” The reeds lie flat. The throne is facing the other way. And in the mud before my feet sits a purple stone, very wet. “Not one step nearer!” cries the King, and then he hears that he has said it. And four hundred frogs begin to sing.` };
  return { over: false, text: `${T[1]} ${T[0] < 0 ? '' : w.ah === 2 ? '“Ah … ah …” The crown shakes. The stone is half way up. One more, and quickly!' : '“Ah …” The stone moves by an inch. Then it sits still again.'}` };
}

/* ------------------------------------------------------------------ the market: what one passes on, and how */
export interface Errand { from: string; to: string; says: string; pass: { say: string; then: (mood: number) => [number, string] }[] }
export const ERRANDS: Errand[] = [
  { from: 'Ole', to: 'Dole', says: 'Tell him that his pies are as empty as his head.', pass: [
    { say: '“He says your pies are as empty as your head.”', then: () => [-1, 'Dole throws a pretzel. It was not meant for me, but I was nearer.'] },
    { say: '“He says your pies are very light.”', then: () => [1, '“Light,” says Dole. He looks at a pie. “They are light. He has noticed that?”'] },
    { say: '“He says that he loves you.”', then: m => (m > 0 ? [1, 'Dole says nothing. He wipes the same plate for a long time.'] : [-1, '“Him?” says Dole. “What does he want? What has he done?” He counts his spoons.']) } ] },
  { from: 'Dole', to: 'Ole', says: 'Tell him that I would sooner talk to a donkey. To the back half.', pass: [
    { say: '“He says that he misses you.”', then: m => (m > 0 ? [1, 'Ole drops a clock. “Does he,” he says to the wall. “Does he.” His nose has gone red.'] : [-1, '“He said that? He?” says Ole. “Then you are a liar, or he is ill.” It was too early for that.']) },
    { say: '“He says that he has only a donkey to talk to.”', then: () => [1, '“All day?” says Ole. “Only a donkey?” He looks over his shoulder, very nearly.'] },
    { say: '“He would sooner talk to a donkey. To the back half.”', then: () => [-1, '“Then he can kiss it as well,” says Ole. I am to pass that on. I do not.'] } ] },
  { from: 'Ole', to: 'Dole', says: 'Ask him who ate the other half of the pie. Eleven years ago. Ask him that.', pass: [
    { say: '“He asks if you are eating enough.”', then: () => [-1, '“No, he does not,” says Dole. “He asks about the pie. He always asks about the pie. Why do you lie to me?”'] },
    { say: '“He says that he ate it himself.”', then: () => [-1, '“So he admits it!” cries Dole. “I admit nothing!” cries Ole. It is the wrong kind of talking to each other.'] },
    { say: '“He asks who ate the other half of the pie.”', then: () => [2, 'It is very quiet. “I did,” says Dole. “It was me. It was so good. I did not know how to say it, and then it was eleven years.”'] } ] },
];
export const MADE_UP = ' Ole puts his foot on the line. He rubs it, a little. It is only chalk. Then they both hold out their hands to me, at the same time, and in each of them there is half a stone.';

/* ------------------------------------------------------------------ the tower: what it is really called */
export const NAMES = ['Kunigunde', 'Ottokar', 'Philippa', 'Ignatius'];
export const CALLS = ['Kunigunde', 'Bartholomew', 'Ignatius', 'Philippa', 'Hildebrand', 'Ottokar'];

/* ------------------------------------------------------------------ the mountain: not yet … not yet … */
export const SKY: [text: string, good: boolean][] = [
  ['It is looking straight at me. “Good morning,” it says.', false], ['It is looking at my hands. “What have you got there?”', false], ['It has just had one. HUP. It is saying sorry to everybody, one after the other.', false], ['It pretends to look away. One eye does not.', false],
  ['A ship goes by, far out. It is looking at the ship. It has forgotten me.', true], ['It has shut its eyes, to count how many it had today.', true],
];
const FRIGHTS: Partial<Record<Item, string>> = {
  jack: 'I lift the lid. It has not been doing anything for so long, and now it does all of it at once.', moustache: 'I put it on, and step out from behind the rock. “Good day,” I say, in another voice.', mousetrap: 'SNAP, says the mousetrap, directly under its nose.', fishbone: 'I hold it up from behind, so that it looks over the edge, all teeth and ribs.', turnip: 'I hold up the turnip. The turnip has a face. It has never been so useful.', bellows: 'I blow into its ear with the bellows.', clock: 'Noon! says the clock. Noon! Noon! Noon!', boot: 'I walk past it, backwards. It sees me arrive after I have gone.' };
export function boo(w: Work): { text: string; pica?: string; over: boolean } {
  const t = w.scare!, good = SKY[w.sky[w.at]][1], F = FRIGHTS[t];
  if (!good) return { over: false, text: `“I can see you,” says the mountain. “That is ${called(t)}. It is very nice.” HUP.`, pica: 'Now, you said. That was not now. That was then.' };
  if (!F) return { over: false, text: `Boo! I cry, and hold up ${called(t)}. The mountain turns round. “Oh,” it says, kindly. “Is that for me?” HUP.`, pica: 'I was frightened. For a moment I thought you had an idea.' };
  return { over: true, text: `${F} “AAH!” cries the mountain. The whole horizon jumps, and comes down again a little further to the left. Then it is still. We wait. We wait for a very long time. There is no HUP. Something small and red rolls down its cheek, and stops at my boot.` };
}

/* ------------------------------------------------------------------ the town: as long as he can see himself */
const SHINY: Carry[] = ['spoon', 'jar', 'glasses', 'key', 'button', 'thimble', 'pearl', 'horseshoe'];
export const show = (t: Carry): { text: string; over: boolean } => SHINY.includes(t) ? { over: true, text: `I hold up ${called(t)}, and turn it to the light. There is a very small mayor in it. “Ah,” says the mayor, and comes nearer, and puts his wig straight, and shows it his left side, which is the better one. Something black and white sits on his shoulder for a moment. Then it does not sit there any more.` }
  : { over: false, text: `I hold up ${called(t)}. The mayor looks at it, and cannot find himself in it anywhere. So he looks at me. He looks at the beak. “I know that nose,” he says slowly. Behind him they take their forks into the other hand.` };
/** Two brothers, and what they both know. */
export const PEACE: Partial<Record<Carry, string>> = {
  gloves: 'I put the gloves on the line. A red one and a blue one, sewn palm to palm. “Those are ours,” says Ole. “Mother sewed them together,” says Dole, “so that we would not hit each other.” Nobody says anything for a while.',
  joke: '“… and so did the bishop!” I read. Ole goes white. “I have the first half of that,” he says. “It has been in my pocket for eleven years.” He reads it out. Dole hears the joke for the first time from the beginning. It takes them a while to stand up again.',
};
export const notThat = (t: Carry) => `I show them ${called(t)}. “Half price,” says Ole. “Half of that,” says Dole. They have not stopped.`;

/** What stands in Leonarda’s diary about it. */
export const named = (g: Game, x: string) => x.replace('%NAME%', NAMES[g.s.name]);

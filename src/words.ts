/**
 * The heart of the game. Every object hides one word, and a potion is a sentence of two:
 * what it does, and how.
 */
export type Do = 'see' | 'sleep' | 'fly' | 'lift';
export type How = 'not' | 'long' | 'much' | 'backwards';
export type Word = Do | How;
export const DOES: Do[] = ['see', 'sleep', 'fly', 'lift'], HOWS: How[] = ['not', 'long', 'much', 'backwards'];
export const isDo = (w: Word): w is Do => (DOES as string[]).includes(w);

export type Region = 'abbey' | 'quarry';
export type ThingId = 'glasses' | 'nightcap' | 'candle' | 'rope' | 'feather' | 'tooth' | 'comb' | 'boot';
export interface Thing { id: ThingId; region: Region; word: Word; name: string; look: string; proud: string }

/** `proud` is what Pica has to say about her catch. */
export const THINGS: Record<ThingId, Thing> = {
  glasses: { id: 'glasses', region: 'abbey', word: 'see', name: 'Half a pair of spectacles', look: 'The left half. Somebody at the abbey is reading only the right-hand pages now.', proud: 'I took the half that works.' },
  nightcap: { id: 'nightcap', region: 'abbey', word: 'sleep', name: 'An abbot’s nightcap', look: 'Wool, with a tassel. It is still warm, and it snores a little.', proud: 'He was not using it. He was only wearing it.' },
  candle: { id: 'candle', region: 'abbey', word: 'not', name: 'A candle that went out', look: 'It went out, and it has not come back. The smoke is still looking for the flame.', proud: 'It was dark when I got there. It is darker now.' },
  rope: { id: 'rope', region: 'abbey', word: 'long', name: 'A bell rope, or some of it', look: 'I hold one end. I have not met the other end yet.', proud: 'I stopped pulling when I got bored.' },
  feather: { id: 'feather', region: 'quarry', word: 'fly', name: 'A feather from a mine canary', look: 'Yellow under the coal dust. When I put it down it does not quite touch the table.', proud: 'A colleague. We did not get along.' },
  tooth: { id: 'tooth', region: 'quarry', word: 'lift', name: 'A troll’s tooth', look: 'As big as my fist. It is heavy, and yet the table seems easier in its mind since it lies there.', proud: 'He has others.' },
  comb: { id: 'comb', region: 'quarry', word: 'much', name: 'A comb with ninety-nine teeth', look: 'Dwarf work, for one single chin. I found a spoon in it, and a smaller comb.', proud: 'There was soup in it. Was.' },
  boot: { id: 'boot', region: 'quarry', word: 'backwards', name: 'A boot with its heel in front', look: 'A left boot, for a right foot, going home. I tried it on and left the room before I came in.', proud: 'I followed him all day. Do not ask.' },
};
export const THING_IDS = Object.keys(THINGS) as ThingId[];
export const thingsOf = (r: Region) => THING_IDS.filter(t => THINGS[t].region === r);

/* ------------------------------------------------------------------ the sixteen potions */

/** `taste` is what happens to the doctor, `troll` what happens on the bridge, `over` whether it gets him across. */
export interface Potion { name: string; taste: string; troll: string; over?: boolean }
export const POTIONS: Record<Do, Record<How, Potion>> = {
  see: {
    not: { name: 'Nobody At All', taste: 'I look down, and there is no down to look at: no hands, no coat, no doctor. Pica sits on my head to find out where it is.', troll: 'The bridge creaks under nobody at all. “Wind,” says the troll. Nobody at all says thank you and walks on.', over: true },
    long: { name: 'The Far Look', taste: 'I can read the clock of a town I have never been to. It is ten minutes slow.', troll: 'You see all the way over the mountain, and it is lovely there. The troll is still here. He is very close, now that you look at him properly.' },
    much: { name: 'Too Much To See', taste: 'I see through the wall, through the hill, and into Pica. She is thinking about cheese. Behind the cheese there is more cheese.', troll: 'You see what the troll is thinking. He is thinking about soup. You are in it.' },
    backwards: { name: 'Yesterday’s Eyes', taste: 'I see this table as it was yesterday. There was still bread on it. I see who ate the bread.', troll: 'You see the bridge as it was yesterday. He was sitting on it yesterday as well.' },
  },
  sleep: {
    not: { name: 'The Long Watch', taste: 'I am awake. I am more awake than that. I have counted the beams, and I have given them names.', troll: 'The troll has not slept for a week as it is. Now he will not sleep for two. He would like to discuss this with you.' },
    long: { name: 'A Week of Feathers', taste: 'One drop, and I woke up on Thursday. It was not Thursday’s fault. Pica had built something on my hat.', troll: 'The troll says “I am not even ti”, and falls asleep for a week. You step over him, one eyebrow at a time.', over: true },
    much: { name: 'The Great Snore', taste: 'I am told I snored. I am told it was the roof that left first, and then the owl.', troll: 'He sleeps at once, and he snores, and the bridge snores with him. Nobody could cross that. You go home to wait for the bridge to calm down.' },
    backwards: { name: 'Good Morning', taste: 'Everything in this room woke up: the owl, the soup, the chair. The chair is not happy.', troll: 'He was half asleep. That is over now. Thank you for that, says the bridge.' },
  },
  fly: {
    not: { name: 'Honest Feet', taste: 'My boots have taken a liking to the floor. I stood here for an hour. Pica walked round me and made remarks.', troll: 'The troll cannot leave the bridge any more. Neither can he be persuaded to. This has not helped.' },
    long: { name: 'The Long Way Over', taste: 'I went up over the hut, and over the hill, and I had time to think. I thought: what is under me? Nothing was.', troll: 'You fly over the bridge, the troll, the river and a rather surprised goat. Pica says you flap like laundry.', over: true },
    much: { name: 'No Way Down', taste: 'I am on the ceiling. I have been on the ceiling since noon. Would somebody please hold my foot.', troll: 'The troll goes up. He goes up very well. Then he comes down, on the bridge, in a worse mood and from a greater height.' },
    backwards: { name: 'Tail First', taste: 'I flew, but the other way about. I arrived before I had decided to go, and I hit the door I had not opened yet.', troll: 'You fly beautifully, away from the bridge, facing it all the time. The troll waves.' },
  },
  lift: {
    not: { name: 'The Heavy Spoon', taste: 'I cannot lift the spoon. I cannot lift the idea of the spoon.', troll: 'Now the troll is too heavy for anybody, and most of all for the bridge. It holds. It says it will remember you.' },
    long: { name: 'All Day Strong', taste: 'I have carried the firewood in, and out again, and in. It is evening and I could go on. Pica asks me not to.', troll: 'You could stand here holding the troll’s chair until midnight. He finds that very polite, and stays in it.' },
    much: { name: 'One Boulder, Please', taste: 'I moved the hut a little to the left. The light is better here.', troll: 'You say excuse me, pick up the troll, and put him down where the view is nicer. “Oh,” says the troll. “Oh, that is better.”', over: true },
    backwards: { name: 'Down It Goes', taste: 'I tried to pick up the bucket. The bucket is now a well.', troll: 'You try to lift him, and he sinks in up to the knees. Now he is a wall. He makes a good wall.' },
  },
};
/** Behind the troll sits his mother. She has brought up nine of them, and she never falls for a trick twice. */
export function mother(p: { does: Do; how: How }, past?: { does: Do; how: How }): { text: string; over: boolean } {
  if (past && past.does === p.does && past.how === p.how) return { text: '“That is what you did to my boy,” says his mother. “I was watching. Now show me something new.”', over: false };
  if (p.does === 'fly' && p.how === 'long') return { text: 'You go up, and over her, and on. She does not try to catch you. She throws you a sandwich. “It is a long way, dear,” she calls. It is.', over: true };
  if (p.does === 'lift' && p.how === 'much') return { text: 'You pick her up, chair and all, and turn her to face the sunset. “Nobody has carried me since my wedding,” says his mother, and waves you through.', over: true };
  if (p.does === 'see' && p.how === 'not') return { text: '“I cannot see you, dear,” says his mother, “but I can smell you. You smell of magpie. Come out from in front of me.”', over: false };
  if (p.does === 'sleep') return { text: 'She has brought up nine trolls. She has not slept since the first one, and nothing in a bottle is going to change that.', over: false };
  return { text: { see: 'You look at her. She looks at you. She is much better at it.', fly: '“Come down from there,” says his mother, “before you hurt yourself.” It is good advice. You were already down.', lift: 'You try your best. She pats you on the hat and says you should eat more.' }[p.does], over: false };
}
/** Two of a kind make no sentence. */
export const SOUP: Record<'do' | 'how', string> = {
  do: 'It is soup. It wanted to do two things at once, and did neither. Two of these must be the same kind of word.',
  how: 'It is soup. Very much so, and in a certain manner, but it does not do anything. Two of these must be the same kind of word.',
};

/* ------------------------------------------------------------------ the songs and the books */

export interface Song { verse: string[]; mark: string; before: string; after: string }
/** The last word of the riddle is where the song and the picture disagree. `mark` is underlined once it is solved. */
export const SONGS: Partial<Record<ThingId, Song>> = {
  candle: { verse: ['Candle, candle, burning not,', 'in the abbot’s empty cot,', 'what cold finger, what damp thumb', 'pinched thee dark and struck thee dumb?'], mark: 'not',
    before: 'I looked in through the window. The cot is not empty at all. Why does she sing “empty”?', after: 'The candle says NOT. So that is where the abbot went.' },
  rope: { verse: ['Ding, said the bell at the break of the day,', 'dong, said the bell when the day was away.', 'I pulled at its tail from the tower to the tree,', 'and still there was tail left for dinner and tea.'], mark: 'still',
    before: 'She brought me a piece no longer than my thumb. What is all the singing about?', after: 'The rope says LONG. I have been writing inside it all this time.' },
  comb: { verse: ['One for the chin, and one for the cheek,', 'one for the soup that he spilled last week,', 'one for the mouse, and one for her daughter.', 'I counted till Sunday. I should have brought water.'], mark: 'counted',
    before: 'I have seen this dwarf. His chin is as bare as an egg. What does he comb?', after: 'The comb says MUCH. Those were never hills.' },
  boot: { verse: ['“Goodnight!” said the dwarf as he got out of bed,', 'with his feet on the pillow, his boots on his head.', 'He set out for home and he walked the whole day,', 'and arrived where he started, and shouted “Hooray!”'], mark: 'arrived',
    before: 'The footprints go away from the door. So he went out. Then who is that in the window?', after: 'The boot says BACKWARDS. He was coming home.' },
};

export type BookId = 'reteto' | 'leonarda';
export interface Leaf { book: BookId; title: string; author: string; about: string; text: string[]; note: string }
export const LEAVES: Record<BookId, Leaf> = {
  reteto: { book: 'reteto', title: 'On the Fondness of Magpies for Poetry', author: 'by Reteto, in the sixth century', about: 'right about birds, wrong about people',
    text: ['The magpie sings of what she has stolen, but never says so. Listen for the word she seems to be proud of.', 'The canary of the mines does not sing because it is merry, as I am told all miners are. It has seen the way out, and it has a feather ready for the occasion.', 'In Thrace I knew a magpie who recited at an abbot until his candle died. The abbot was never found. His supper was.'],
    note: 'All miners are merry? He has never met one. But the birds he knows.' },
  leonarda: { book: 'leonarda', title: 'The Diaries of Leonarda Vincinni', author: 'volume nine, mostly about herself', about: 'trust the drawings, never the words',
    text: ['Tuesday. Invented the tooth. Until today the trolls had only gums, and were grateful to me.', 'A troll’s tooth is an ornament, and good for nothing. I put one under my wardrobe to stop it wobbling, and then could not find my wardrobe.', 'Also invented Wednesday. It will be ready tomorrow.'],
    note: 'Good for nothing? Then what is it doing in her drawing?' },
};

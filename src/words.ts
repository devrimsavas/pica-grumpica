/**
 * The heart of the game. Every object hides one word, and a potion is a sentence of two:
 * what it does, and how.
 */
export type Do = 'see' | 'sleep' | 'fly' | 'lift' | 'sing' | 'shrink' | 'open' | 'laugh' | 'forget' | 'dance' | 'burn' | 'breathe';
export type How = 'not' | 'long' | 'much' | 'backwards' | 'quietly' | 'twice' | 'almost' | 'suddenly' | 'always' | 'together' | 'inside out' | 'slowly';
export type Word = Do | How;
export const DOES: Do[] = ['see', 'sleep', 'fly', 'lift', 'sing', 'shrink', 'open', 'laugh', 'forget', 'dance', 'burn', 'breathe'];
export const HOWS: How[] = ['not', 'long', 'much', 'backwards', 'quietly', 'twice', 'almost', 'suddenly', 'always', 'together', 'inside out', 'slowly'];
export const isDo = (w: Word): w is Do => (DOES as string[]).includes(w);

export type Region = 'abbey' | 'quarry' | 'swamp' | 'market' | 'tower' | 'fire';
export const REGIONS: Region[] = ['abbey', 'quarry', 'swamp', 'market', 'tower', 'fire'];
export type ThingId = 'glasses' | 'nightcap' | 'candle' | 'rope' | 'feather' | 'tooth' | 'comb' | 'boot'
  | 'pipe' | 'sock' | 'slipper' | 'jar' | 'knob' | 'joke' | 'ladder' | 'jack' | 'hanky' | 'leg' | 'clock' | 'gloves' | 'toast' | 'bellows' | 'pocket' | 'spur';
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
  pipe: { id: 'pipe', region: 'swamp', word: 'sing', name: 'A reed pipe with a tenant', look: 'There is a very small toad in it. If I blow, he objects, in tune.', proud: 'He was in the choir. He was the choir.' },
  sock: { id: 'sock', region: 'swamp', word: 'shrink', name: 'The Frog King’s best sock', look: 'Royal wool, with a crown on it. It fits my thumb. The washing line it hung on was made for sails.', proud: 'It was bigger when I started pulling.' },
  slipper: { id: 'slipper', region: 'swamp', word: 'quietly', name: 'A heron’s felt slipper', look: 'He has a second one. The frogs have asked the King to forbid them both.', proud: 'He did not hear me. I did not hear him. We bumped.' },
  jar: { id: 'jar', region: 'swamp', word: 'twice', name: 'A jar with nothing in it', look: 'A jar with nothing in it. Nothing in it. I put it down, and it went clink, clink.', proud: 'There is somebody in there. She is very clever.' },
  knob: { id: 'knob', region: 'market', word: 'open', name: 'A door knob without a door', look: 'I turned it in the middle of the room, and there was a draught.', proud: 'The door was too heavy. I took the good bit.' },
  joke: { id: 'joke', region: 'market', word: 'laugh', name: 'The second half of a joke', look: 'A strip of paper: “… and so did the bishop!” I have been wiping my eyes since noon. I do not know how it begins.', proud: 'I have the half with the bishop.' },
  ladder: { id: 'ladder', region: 'market', word: 'almost', name: 'Half a ladder', look: 'The upper half. It leaned on the air for a moment, and I had one foot on it before we both thought better.', proud: 'It goes all the way up, if you do not count the end.' },
  jack: { id: 'jack', region: 'market', word: 'suddenly', name: 'A box that is not doing anything', look: 'It is not doing anything. It has not been doing anything for an hour. I do not like how it is not doing it.', proud: 'It ticks a bit. I expect it is hungry.' },
  hanky: { id: 'hanky', region: 'tower', word: 'forget', name: 'A handkerchief full of knots', look: 'Forty knots, each one tied by somebody who meant it. None of them says what for.', proud: 'I put a knot in it myself. That one is for… that one.' },
  leg: { id: 'leg', region: 'tower', word: 'dance', name: 'A wooden leg, left', look: 'Worn thin at the toe, on one side, the way it goes with waltzes. It taps when it thinks I am asleep.', proud: 'It walked half of the way itself. It has rhythm.' },
  clock: { id: 'clock', region: 'tower', word: 'always', name: 'A clock that says noon', look: 'It says noon. It said noon this morning. It has never in its life been wrong about noon.', proud: 'It is dinner time. Look for yourself.' },
  gloves: { id: 'gloves', region: 'tower', word: 'together', name: 'Two gloves sewn palm to palm', look: 'From two different people, by the size of them. They have been shaking hands for sixty years.', proud: 'You cannot take one. I tried. They are like that.' },
  toast: { id: 'toast', region: 'fire', word: 'burn', name: 'A slice of black toast', look: 'It has been out of the fire for a year. I put it on the butter, and now I have soup of butter.', proud: 'I like mine dark. This one is still going on.' },
  bellows: { id: 'bellows', region: 'fire', word: 'breathe', name: 'A pair of old bellows', look: 'Nobody is touching them. The dust on my table goes away, and comes back, and goes away.', proud: 'It sighed at me the whole way home. I sighed back.' },
  pocket: { id: 'pocket', region: 'fire', word: 'inside out', name: 'A pocket without trousers', look: 'The crumbs are on the outside, and so am I, according to the pocket.', proud: 'Look what he had in it! Nothing. All over the place.' },
  spur: { id: 'spur', region: 'fire', word: 'slowly', name: 'A spur for a tortoise', look: 'Brass, hardly used, or used with great patience. There is a cobweb between it and yesterday.', proud: 'I won it. I only had to walk.' },
};
export const THING_IDS = Object.keys(THINGS) as ThingId[];
export const thingsOf = (r: Region) => THING_IDS.filter(t => THINGS[t].region === r);

/* ------------------------------------------------------------------ the sixteen potions */

/** `taste` is what happens to the doctor, `troll` what happens on the bridge, `over` whether it gets him across. */
export interface Potion { name: string; taste: string; troll: string; over?: boolean }
/** The first sixteen are written by hand; potions.ts makes up the others. */
export const POTIONS: Partial<Record<Do, Partial<Record<How, Potion>>>> = {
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
  const text: Partial<Record<Do, string>> = { see: 'You look at her. She looks at you. She is much better at it.', fly: '“Come down from there,” says his mother, “before you hurt yourself.” It is good advice. You were already down.', lift: 'You try your best. She pats you on the hat and says you should eat more.', sing: 'She knows the song. She knows eleven more verses, and you may not leave until the last.', shrink: 'She picks you up between two fingers, wipes your beak, and puts you back at the beginning of the bridge.' };
  return { text: text[p.does] ?? 'She has nine sons. Whatever that was, she has seen it at breakfast.', over: false };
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
  sock: { verse: ['The king had a sock that was warm, that was wide:', 'the king and his horse and his bishop inside.', 'It rained on a Monday. He hung it to dry,', 'and now it is worn on the leg of a fly.'], mark: 'fly',
    before: 'She sings of a sock as big as a tent. But look at the line: I had to draw it with my smallest pen.', after: 'The sock says SHRINK. That is why the bishop looks so uncomfortable.' },
  jar: { verse: ['I sang to the jar, and the jar had a go.', 'I said I was leaving. It said so, said so.', 'I asked who was in there. It asked who was in.', 'I gave it a grin, and it gave me a grin.'], mark: 'said so',
    before: 'I looked into the jar for a long time. It is empty. Whom is she singing with?', after: 'The jar says TWICE. One of her was plenty.' },
  ladder: { verse: ['I climbed to the moon on a ladder of pine.', 'The stars were all polished, the weather was fine.', 'I stretched out a claw to that round yellow light,', 'and that is the reason I walked home that night.'], mark: 'walked',
    before: 'The ladder goes up behind the cloud, and out of the cloud comes the moon. So she was there. Why walk?', after: 'The ladder says ALMOST. I should have looked behind the cloud.' },
  jack: { verse: ['A box on the table sat quiet and square.', 'It sat there all Tuesday with nobody there.', 'The cook took a spoon, and the cat took a nap.', 'The cook’s on the ceiling. The cat’s in his cap.'], mark: 'ceiling',
    before: 'A cook, a cat, a box. It is the calmest picture I have ever drawn. How does one get to the ceiling from here?', after: 'The box says SUDDENLY. I drew it one moment too early.' },
  hanky: { verse: ['I tied up a knot for a thing I must do,', 'I tied up another to keep it in view.', 'My hanky was knots from the top to the end.', 'How pretty! I gave it away to a friend.'], mark: 'gave',
    before: 'So many knots, she must have the best memory in the country. A fine day, with a few dark clouds behind her.', after: 'The handkerchief says FORGET. Those were not clouds. That was her dinner.' },
  clock: { verse: ['The clock in the tower says dinner is now.', 'It said so at dawn to the miller’s brown cow,', 'it said so at midnight, it said so in May.', 'I like it. I’ve had fourteen dinners today.'], mark: 'fourteen',
    before: 'Twelve o’clock, says the clock, and the sun is high. Then what is the moon doing there?', after: 'The clock says ALWAYS. It is noon in the snow, and noon in the night, and she has eaten every one of them.' },
  bellows: { verse: ['It has a big belly and never has bread.', 'It sighs like my aunt when she’s sent up to bed.', 'It swells and it sinks, and it swells and it sinks,', 'and nobody asks the poor thing what it thinks.'], mark: 'swells',
    before: 'She points at the bellows. But the bellows are lying still. It is the hill behind them that keeps getting into my picture.', after: 'The bellows say BREATHE. And they are not the only ones here who do.' },
  spur: { verse: ['My steed is a tortoise, my spur is of brass.', 'We stormed through the village, we flew through the grass!', 'The wind in our feathers! The dust and the din!', 'The flags are all rotten. We’re just coming in.'], mark: 'rotten',
    before: 'What a race! You can see the wind streaming behind them. I only wonder about the flags.', after: 'The spur says SLOWLY. That was not wind. Those were cobwebs.' },
};

export type BookId = 'reteto' | 'leonarda' | 'anura' | 'halvard' | 'ottoline';
export interface Leaf { book: BookId; title: string; author: string; about: string; text: string[]; note: string }
export const LEAVES: Record<BookId, Leaf> = {
  reteto: { book: 'reteto', title: 'On the Fondness of Magpies for Poetry', author: 'by Reteto, in the sixth century', about: 'right about birds, wrong about people',
    text: ['The magpie sings of what she has stolen, but never says so. Listen for the word she seems to be proud of.', 'The canary of the mines does not sing because it is merry, as I am told all miners are. It has seen the way out, and it has a feather ready for the occasion.', 'In Thrace I knew a magpie who recited at an abbot until his candle died. The abbot was never found. His supper was.'],
    note: 'All miners are merry? He has never met one. But the birds he knows.' },
  leonarda: { book: 'leonarda', title: 'The Diaries of Leonarda Vincinni', author: 'volume nine, mostly about herself', about: 'trust the drawings, never the words',
    text: ['Tuesday. Invented the tooth. Until today the trolls had only gums, and were grateful to me.', 'A troll’s tooth is an ornament, and good for nothing. I put one under my wardrobe to stop it wobbling, and then could not find my wardrobe.', 'Also invented Wednesday. It will be ready tomorrow.'],
    note: 'Good for nothing? Then what is it doing in her drawing?' },
  anura: { book: 'anura', title: 'Mirror for Amphibious Princes', author: 'by a tutor who was later eaten', about: 'he knew the King, and briefly from the inside',
    text: ['The King of the Frogs was offered a kiss, a castle and a human nose. He has been afraid of guests ever since.', 'He will not be kissed, he will not be looked at from above, and he will not be sung to in one voice, which he calls lonely.', 'To move him, be larger than a kiss, or give him the one thing no king has: somebody to sing with who does not stop.'],
    note: 'Larger than a kiss. How does one make a small thing go the other way?' },
  halvard: { book: 'halvard', title: 'A Treatise on Halves, Volume Two', author: 'by Halvard the Half', about: 'volume one was sold separately, to somebody else',
    text: ['and therefore the lower half of a ladder is worth more on Mondays.', 'Beware of the Collector in the tower. He buys names, and pays in jars. Mine used to be longer.', 'He keeps the names of whole villages, each in its own glass, and he never forgets where one stands. If he ever did, and they did, all at once'],
    note: 'It stops there. All at once, what? I suppose that is in volume three.' },
  ottoline: { book: 'ottoline', title: 'On Hiccups in Large Objects', author: 'by Dame Ottoline Quill', about: 'she never raised her voice, not even about lava',
    text: ['I have treated a bell, two bishops and a windmill. The complaint is always the same: something has been startled, and has not been able to finish its breath.', 'The young doctors shout Boo. I shouted Boo at a volcano once. I used to have eyebrows.', 'Do not frighten it further. Sit down beside it. Show it how it is done, and do not hurry; or let it hold on to one breath until the hiccup has gone by.'],
    note: 'This is the first book I have read in years that is simply right.' },
};

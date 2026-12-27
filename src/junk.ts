import { THING_IDS, THINGS, type ThingId } from './words';

/** What she brings as well. There is no word in any of it, but one only knows that afterwards. */
export type JunkId = 'turnip' | 'fishbone' | 'spoon' | 'button' | 'onion' | 'egg' | 'horseshoe' | 'mousetrap' | 'key' | 'moustache' | 'cheese' | 'pretzel';
export type Item = ThingId | JunkId;
interface Junk { name: string; short: string; look: string; proud: string; from: string }
export const JUNK: Record<JunkId, Junk> = {
  turnip: { name: 'A turnip with a face', short: 'turnip', look: 'It looks at me as if I had promised it something. Perhaps it can do something. Perhaps it is a turnip.', proud: 'It asked to come.', from: 'from a field' },
  fishbone: { name: 'All of a fish except the fish', short: 'fish bone', look: 'Very clean work. It could be magic. It could also be lunch.', proud: 'I left you the best part.', from: 'from behind an inn' },
  spoon: { name: 'A spoon', short: 'spoon', look: 'I can see myself in it, upside down. That must mean something.', proud: 'It shone. I had no choice.', from: 'from a wedding' },
  button: { name: 'A red button', short: 'button', look: 'Four holes, and somebody walking about with an open coat.', proud: 'He was still wearing it. Not for long.', from: 'from a bishop' },
  onion: { name: 'An onion', short: 'onion', look: 'I looked at it closely, and wept. So there is power in it.', proud: 'It bit me in the eye.', from: 'from a cellar' },
  egg: { name: 'An egg, not hers', short: 'egg', look: 'It is warm, and once I thought it knocked. Pica says it is nothing to do with her.', proud: 'I am looking after it. Do not ask for whom.', from: 'from somebody’s nest' },
  horseshoe: { name: 'A horseshoe', short: 'horseshoe', look: 'They say it brings luck. The horse had four, and look where it is now.', proud: 'The horse was in it. I waited.', from: 'from the road' },
  mousetrap: { name: 'A mousetrap, still set', short: 'mousetrap', look: 'I have put it down very, very slowly.', proud: 'I ate the bait. Twice.', from: 'from a pantry' },
  key: { name: 'A golden key', short: 'key', look: 'It must open something important. It does not open anything I have.', proud: 'They will not get in now. They will not get out either.', from: 'from a gate' },
  moustache: { name: 'A false moustache', short: 'moustache', look: 'At least I hope that it is a false one.', proud: 'He did not even wake up.', from: 'from a barber' },
  cheese: { name: 'A piece of cheese', short: 'cheese', look: 'It has holes in it. Something may have been in the holes.', proud: 'Not for you. I only want it to be seen.', from: 'from a mouse' },
  pretzel: { name: 'A pretzel with a knot', short: 'pretzel', look: 'I followed it with my finger and came back to the beginning.', proud: 'I tied it myself. No, I did not. But I could have.', from: 'from the fair' },
};
export const JUNK_IDS = Object.keys(JUNK) as JunkId[];
export const isJunk = (t: Item): t is JunkId => t in JUNK;
const SHORT: Record<ThingId, string> = { glasses: 'spectacles', nightcap: 'nightcap', candle: 'candle', rope: 'rope', feather: 'feather', tooth: 'tooth', comb: 'comb', boot: 'boot', pipe: 'pipe', sock: 'sock', slipper: 'slipper', jar: 'jar', knob: 'door knob', joke: 'joke', ladder: 'ladder', jack: 'box', hanky: 'handkerchief', leg: 'wooden leg', clock: 'clock', gloves: 'gloves', toast: 'toast', bellows: 'bellows', pocket: 'pocket', spur: 'spur' };
export const short = (t: Item) => (isJunk(t) ? JUNK[t].short : SHORT[t]);
export const ITEMS: Item[] = [...THING_IDS, ...JUNK_IDS];
const FROM = { abbey: 'from the abbey', quarry: 'from the dwarf mine', swamp: 'from the swamp', market: 'from the Market of Halves', tower: 'from the tower', fire: 'from Mount Hiccup' };
export const about = (t: Item) => (isJunk(t) ? JUNK[t] : { name: THINGS[t].name, look: THINGS[t].look, proud: THINGS[t].proud, from: FROM[THINGS[t].region] });

/** What becomes of a pot in which not everything has a word. `%` is what was to blame. */
export type Fizz = 'bang' | 'chimney' | 'puff' | 'foam' | 'run' | 'stone' | 'many' | 'lone';
export const FIZZ: Record<Fizz, { title: string; sub: string; text: string; pica: string; noise: string }> = {
  bang: { title: 'Bang', sub: 'it went off', text: 'There was a flash, and then there was the ceiling, and then there was no more ceiling. I can still hear a bell. We have no bell.', pica: 'Do it again. You had eyebrows before. It suited you less.', noise: 'bang' },
  chimney: { title: 'It Flew Away', sub: 'up the chimney', text: 'It rose out of the pot, looked round, and went up the chimney, both of them, arm in arm. I waved. I do not know why I waved.', pica: 'I stole that. And now it has been stolen from me. By nobody.', noise: 'whoosh' },
  puff: { title: 'Puff', sub: 'and there was nothing', text: 'It made a small, polite noise, and was not there any more. I looked under the pot. I looked in my sleeves. It was not there either.', pica: 'You have to look at it. You always look away.', noise: 'puff' },
  foam: { title: 'It Boiled Over', sub: 'and it is still coming', text: 'It is green, and it is coming towards the bed. I put the lid on. It took the lid with it.', pica: 'I am going to sit up here now. Tell me when it has reached the door.', noise: 'foam' },
  run: { title: 'It Ran Away', sub: 'on its own feet', text: 'The % grew legs, climbed out of the pot, wiped its shoes on the mat, and left. It shut the door behind it. I call that well brought up.', pica: 'I could have caught it. I did not feel like it.', noise: 'patter' },
  stone: { title: 'It Is a Stone Now', sub: 'a heavy one', text: 'It thought for a while, and then it was a stone. The spoon is in there as well. I shall need another spoon, and possibly another pot.', pica: 'Well done. A stone. We had none.', noise: 'stone' },
  many: { title: 'Too Many', sub: 'they all talked at once', text: 'The pot listened to all of them. Then it stood up, and left the fireplace, and came back, and that was the end of it. I have it in my hair.', pica: 'Two. I said two. You were looking at my beak when I said it.', noise: 'bang' },
  lone: { title: 'Very Clean', sub: 'and nothing else', text: 'I have boiled the %. It is hot now. I have taken it out again and dried it.', pica: 'It had nobody to talk to. Nor have I.', noise: 'puff' },
};
/** What can become of two things. The other two come of too many, and of too few. */
export const FIZZES: Fizz[] = ['bang', 'chimney', 'puff', 'foam', 'run', 'stone'];
/** The same two things always go wrong in the same way. */
export function goes(a: Item, b: Item): Fizz { const i = ITEMS.indexOf(a), j = ITEMS.indexOf(b); return FIZZES[(Math.min(i, j) * 5 + Math.max(i, j)) % FIZZES.length]; }

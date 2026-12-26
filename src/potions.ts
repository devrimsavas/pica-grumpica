import { POTIONS, type Do, type How, type Potion } from './words';

export interface Mix { does: Do; how: How }
export const key = (p: Mix) => p.does + '+' + p.how;

/* A hundred and twenty-eight potions are put together from what they do and how they do it. */
const NOUN: Record<Do, string> = { see: 'Look', sleep: 'Nap', fly: 'Flight', lift: 'Heave', sing: 'Song', shrink: 'Tuck', open: 'Door', laugh: 'Giggle', forget: 'Fog', dance: 'Jig', burn: 'Ember', breathe: 'Sigh' };
const KIND: Record<How, string> = { not: 'Missing', long: 'Endless', much: 'Enormous', backwards: 'Wrong-Way', quietly: 'Velvet', twice: 'Double', almost: 'Nine-Tenths', suddenly: 'Thunderclap', always: 'Everlasting', together: 'Neighbourly', 'inside out': 'Lining-Side', slowly: 'Treacle' };
const I: Record<Do, string> = { see: 'look straight through the wall', sleep: 'drop off', fly: 'leave the floor', lift: 'pick up the table', sing: 'burst into a tune', shrink: 'get smaller', open: 'come apart in the middle, like a cupboard', laugh: 'giggle', forget: 'lose the thread of what I was', dance: 'waltz across the hut', burn: 'glow, and smoke at the edges', breathe: 'take in air, and let it go' };
const HOW: Record<How, string> = {
  not: 'I try to {v}, and there is nothing on earth that could make me. I have never been so bad at anything.',
  long: 'I {v}, and I go on with it past supper, past midnight, and into the porridge.',
  much: 'I {v}, and then it gets out of hand. Pica has moved under the bed.',
  backwards: 'I {v}, but from the end to the beginning, and I finish where I ought to have started.',
  quietly: 'I {v}, and nobody hears a thing. I had to ask Pica whether it had happened.',
  twice: 'I {v}. Then it comes round again, exactly the same, down to the cough.',
  almost: 'I {v}, up to the last inch. The last inch says no, thank you.',
  suddenly: 'For an hour, nothing. Then, in the middle of a word, I {v}. The spoon is in the ceiling.',
  always: 'I {v}. An hour later I {v}. They tell me it is Thursday, and I {v}.',
  together: 'I {v}, and so does Pica, and so do the spider and the ladle, all holding on to one another.',
  'inside out': 'I {v}, with my lining on the outside. It is draughty, and anybody can read the label.',
  slowly: 'At breakfast I begin to {v}. By supper I have got as far as the elbow.',
};
const TAIL: Record<Do, string> = { see: 'There is a mouse behind it, and it waves.', sleep: 'I dreamt of forks.', fly: 'The beams could do with dusting.', lift: 'There was a coin under it. Pica has it now.', sing: 'It is a tune about soup.', shrink: 'The spoon is a bathtub.', open: 'There was a button in there, and a moth.', laugh: 'I do not know what was funny.', forget: 'It was something with a spoon.', dance: 'The broom leads.', burn: 'I smell of breakfast.', breathe: 'It tastes of hut.' };
export function potion(p: Mix): Potion {
  const own = POTIONS[p.does]?.[p.how]; if (own) return own;
  return { name: `The ${KIND[p.how]} ${NOUN[p.does]}`, taste: HOW[p.how].replaceAll('{v}', I[p.does]) + (p.how === 'not' || p.how === 'almost' ? '' : ' ' + TAIL[p.does]), troll: TROLL[p.does] };
}
/** What the tired troll makes of things that were not brewed for him. */
const TROLL: Record<Do, string> = { see: 'You look at the troll in a way he has never been looked at before. He asks you to stop.', sleep: 'The troll yawns. Then he remembers that he is on duty, and is cross with you for the yawn.', fly: 'You leave the ground, in a manner of speaking. The troll holds your ankle until it is over.', lift: 'You take hold of the troll. The troll takes hold of you. It is almost a dance, and then it is not.', sing: 'The troll listens to the end, with his head on one side. He says it needs more drums. He stays, in case there are drums.', shrink: 'You get a good deal smaller. The troll gets a good deal larger, from where you are standing.', open: 'A trapdoor opens in the bridge. It is the wrong end of the bridge. You come home wet.', laugh: 'The troll laughs until the stones rattle. “Again,” he says, and does not move an inch, because he wants to hear it again.', forget: 'The troll forgets why he is sitting there. So he goes on sitting there until it comes back to him.', dance: 'The troll dances rather well. The bridge asks both of you to stop.', burn: 'The troll warms his hands on you. He had been cold. Now he will never leave.', breathe: 'The troll sighs, from the bottom of his boots. You are blown home as far as the gate.' };

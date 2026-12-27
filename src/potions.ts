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
  return { name: `The ${KIND[p.how]} ${NOUN[p.does]}`, taste: HOW[p.how].replaceAll('{v}', I[p.does]) + (p.how === 'not' || p.how === 'almost' ? '' : ' ' + TAIL[p.does]) };
}

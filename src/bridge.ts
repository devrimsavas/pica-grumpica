import type { Do, How } from './words';
import type { Mix } from './potions';

/** On the bridge one says who gets the bottle. One rule for all of them: whoever drinks it, does it. */
export type Who = 'them' | 'me' | 'bridge';
export type Keeper = 'troll' | 'mother';
/** What has become of somebody. `gone`: he is not here any more. */
export type State = 'awake' | 'asleep' | 'snoring' | 'unseen' | 'staring' | 'up' | 'away' | 'backwards' | 'stuck' | 'weak' | 'lifting' | 'carried' | 'sunk' | 'small' | 'dancing' | 'shaking' | 'odd' | 'gone';
export type Now = Partial<Record<Keeper | 'me' | 'bridge', State>>;
export interface Outcome { text: string; over: boolean; now: Now; kept?: boolean }

/** What a bottle does, in one line. */
const DOES: Record<string, string> = {
  'see not': 'cannot be seen', 'see long': 'sees to the end of the world', 'see much': 'sees everything, thoughts too', 'see backwards': 'sees yesterday',
  'sleep not': 'cannot fall asleep', 'sleep long': 'sleeps for a week', 'sleep much': 'sleeps, and snores like a sawmill', 'sleep backwards': 'wakes up',
  'fly not': 'cannot leave the ground', 'fly long': 'flies, and does not stop', 'fly much': 'goes up, and stays up', 'fly backwards': 'flies backwards',
  'lift not': 'cannot lift a spoon', 'lift long': 'carries things all day', 'lift much': 'lifts anything', 'lift backwards': 'sinks into the ground',
};
export const effect = (p: Mix) => 'Whoever drinks it ' + (DOES[p.does + ' ' + p.how] ?? `will ${p.does} ${p.how}`) + '.';

/** Ways of doing a thing that amount to doing it. */
const FULLY: How[] = ['long', 'much', 'suddenly', 'always', 'quietly', 'twice', 'together', 'slowly'];
type Line = [text: string, state: State, over?: boolean];
const THEM: Record<string, Line> = {
  'see not': ['The troll drinks, and there is no troll. You walk on, and bump into a belly. “I am still here,” says the belly.', 'unseen'],
  'see long': ['The troll drinks, and sees to the end of the world. You are much nearer than that. He sees you as well.', 'staring'],
  'see much': ['The troll drinks, and sees what you are thinking. “Over me?” he says. “Under me? That is not nice.”', 'staring'],
  'see backwards': ['The troll drinks, and sees yesterday. Yesterday there was no doctor here. You walk past him, and he looks straight through you.', 'staring', true],
  'sleep not': ['The troll drinks. He has not slept for a week, and now he will not sleep for two. He would like to discuss this with you.', 'awake'],
  'sleep long': ['The troll drinks, says “I am not even ti”, and falls over. He will sleep for a week. You step over him, one eyebrow at a time.', 'asleep', true],
  'sleep much': ['The troll drinks, falls over, and snores. The whole bridge snores with him. You cross between two snores.', 'snoring', true],
  'sleep backwards': ['The troll drinks. He was half asleep. That is over now.', 'awake'],
  'fly not': ['The troll drinks, and his behind takes a liking to the bridge. Now he could not get up if he wanted to.', 'stuck'],
  'fly long': ['The troll drinks, goes up, and gets smaller, and smaller. The bridge is empty.', 'away', true],
  'fly much': ['The troll drinks, goes up, and stays up. “Would somebody hold my foot?” You walk across under him.', 'up', true],
  'fly backwards': ['The troll drinks, and leaves, facing you all the time. He waves. The bridge is empty.', 'gone', true],
  'lift not': ['The troll drinks, and cannot lift a finger. He is too heavy for himself now. He stays where he is.', 'weak'],
  'lift long': ['The troll drinks, picks up a rock, and holds it. He could hold it all day. He could also let go. You go back a little.', 'lifting'],
  'lift much': ['The troll drinks, picks up a rock as big as a shed, and looks at you. You go back a little.', 'lifting'],
  'lift backwards': ['The troll drinks, tries to get up, and goes down instead, right into the bridge. You step over his horns.', 'sunk', true],
};
const HER: Record<string, Line> = {
  'see not': ['His mother drinks, and there is no mother. There is only a rolling pin that knows where you are.', 'unseen'], 'see long': ['His mother drinks, and sees all nine of her sons at once. None of them has washed. She is in no mood to let anybody pass.', 'staring'],
  'see much': ['His mother drinks. She could always see what you were thinking. Now she can see what you were going to.', 'staring'], 'see backwards': ['His mother drinks, and sees yesterday. Yesterday there was no doctor here. You walk past her on tiptoe.', 'staring', true],
  'sleep not': ['His mother drinks. She has brought up nine trolls. She has not slept since the first one. Nothing changes.', 'awake'], 'sleep long': ['His mother drinks, says “Only five minutes, dear”, and falls over. It is her first sleep in forty years. You do not breathe until you are across.', 'asleep', true],
  'sleep much': ['His mother drinks, falls over, and snores. The boy had it from her. You cross between two snores.', 'snoring', true], 'sleep backwards': ['His mother drinks. She was awake already. Now she has noticed your shoes.', 'awake'],
  'fly not': ['His mother drinks, and sits more firmly than before.', 'stuck'], 'fly long': ['His mother drinks, goes up, and away. “Put on a scarf!” she calls down. The bridge is empty.', 'away', true],
  'fly much': ['His mother drinks, goes up, and stays up. She can see your parting from there. You walk across under her.', 'up', true], 'fly backwards': ['His mother drinks, and leaves, facing you all the time. She does not wave. The bridge is empty.', 'gone', true],
  'lift not': ['His mother drinks, and lets the rolling pin sink. She still has her voice.', 'weak'], 'lift long': ['His mother drinks, picks up a rock, and says she could hold it like this until you are sorry.', 'lifting'],
  'lift much': ['His mother drinks, picks up a rock as big as a shed, and says you have three seconds.', 'lifting'], 'lift backwards': ['His mother drinks, gets up, and goes down instead, right into the bridge. You step over the headscarf, and say good evening to it.', 'sunk', true],
};
/** The doctor drinks: `%` is whoever sits there. */
const ME: Record<string, Line> = {
  'see not': ['You drink, and there is no doctor any more. The bridge creaks under nobody at all. “Wind,” says the troll. Nobody at all walks on.', 'unseen', true],
  'see long': ['You drink, and see over the river, and over the mountain. It is lovely there. You are still here.', 'staring'], 'see much': ['You drink, and see what goes on in %’s head. It is soup. You are in it.', 'staring'], 'see backwards': ['You drink, and see yesterday. There was somebody on the bridge yesterday as well.', 'staring'],
  'sleep not': ['You drink. Now there are two of you who cannot sleep.', 'awake'], 'sleep long': ['You drink, and fall over. A week later you wake up in front of the bridge. Somebody has put a blanket on you.', 'asleep'], 'sleep much': ['You drink, fall over, and snore. You are asked to do that somewhere else.', 'snoring'], 'sleep backwards': ['You drink. You are awake. You were awake before.', 'awake'],
  'fly not': ['You drink, and your boots take a liking to the ground.', 'stuck'], 'fly long': ['You drink, and go up, over the bridge, and over the river, and over a rather surprised goat.', 'away', true],
  'fly much': ['You drink, go up, and stay up. Pica takes you by the coat and pulls you across, like a kite. She is not polite about it.', 'up', true], 'fly backwards': ['You drink, and fly beautifully, backwards, away from the bridge. You walk back. It takes an hour.', 'backwards'],
  'lift not': ['You drink, and cannot lift your hat any more, not even to be polite.', 'weak'], 'lift long': ['You drink, pick up %, chair and all, and carry & to the side of the road. You are not even out of breath.', 'lifting', true],
  'lift much': ['You drink, say excuse me, pick up %, and put & down where the view is nicer.', 'lifting', true], 'lift backwards': ['You drink, try to pick up your bag, and go down to the knees.', 'sunk'],
};
const POUR: Partial<Record<Do, Partial<Record<How, Line>>>> = {
  see: { not: ['You pour it on the bridge, and there is no bridge. % is sitting on nothing at all, and does not look down. You do.', 'unseen'], },
  sleep: { much: ['You pour it on the bridge, and the bridge snores. It rocks % up and down. It is not enough.', 'snoring'] },
  fly: { not: ['You pour it on the bridge. The bridge stays on the ground. It had no other plans.', 'awake'], backwards: ['You pour it on the bridge. It pulls its feet out of the mud and goes up, backwards, with % on it. The river is only knee-deep. You walk through.', 'up', true] },
  lift: { not: ['You pour it on the bridge. It can hardly carry itself now. It says it will remember you.', 'weak'], backwards: ['You pour it on the bridge, and it goes down until the water comes over the top. % goes home to dry. You get wet feet, and you are across.', 'sunk', true] },
};
const RISE: Line = ['You pour it on the bridge. It pulls its feet out of the mud and goes up, with % on it. Under it there is only the river, and the river is knee-deep. You walk through.', 'up', true];

const NAME: Record<Keeper, [N: string, n: string, him: string]> = { troll: ['The troll', 'the troll', 'him'], mother: ['His mother', 'his mother', 'her'] };
/** Words from farther away have no line of their own: they do what they say. */
const LIKE: Partial<Record<Do, State>> = { sleep: 'asleep', fly: 'away', shrink: 'small', dance: 'dancing', laugh: 'shaking', burn: 'shaking' };
function other(k: Keeper, p: Mix, who: Who): Line {
  const [N, n, him] = NAME[k], full = FULLY.includes(p.how), state = (full && LIKE[p.does]) || 'odd', did = `${p.does} ${p.how}`;
  if (who === 'bridge') return full && (p.does === 'fly' || p.does === 'lift') ? RISE : [`You pour it on the bridge. It makes the bridge ${did}. ${N} holds on.`, 'odd'];
  if (who === 'me') return full && p.does === 'fly' ? ME['fly long'] : full && p.does === 'lift' ? ME['lift much'] : full && p.does === 'shrink' ? [`You drink, and it makes you ${did}. You walk across between ${n}’s feet, and nobody notices.`, 'small', true] : [`You drink, and it makes you ${did}. ${N} looks on. The way is still shut.`, state];
  if (full && p.does === 'shrink') return [`${N} drinks, and it makes ${him} ${did}. You step over ${him}, and say excuse me to be on the safe side.`, 'small', true];
  if (full && p.does === 'forget') return [`${N} drinks, and it makes ${him} ${did}. “What was it that I was doing here?” Nothing, you say. Going home.`, 'gone', true];
  if (full && p.does === 'dance') return [`${N} drinks, and it makes ${him} ${did}. There is no room for that on a bridge. You cross while ${n} is on the other foot.`, 'dancing', true];
  if (full && (p.does === 'sleep' || p.does === 'fly')) return (k === 'troll' ? THEM : HER)[p.does + ' long'];
  return [`${N} drinks, and it makes ${him} ${did}. It does not make ${him} go away.`, state];
}

/** `now`: what everybody is like already. `shown`: what she has seen the doctor drink. `past`: how he got by the troll. */
export function onTheBridge(k: Keeper, p: Mix, who: Who, now: Now = {}, shown: string[] = [], past?: { p: Mix; who: Who }): Outcome {
  const key = p.does + ' ' + p.how, next: Now = { ...now, me: undefined, bridge: undefined };
  if (k === 'mother') {
    if (past && past.who === who && past.p.does === p.does && past.p.how === p.how) return { text: '“That is what you did to my boy,” says his mother. “I was watching. Now show me something new.” She gives you the bottle back.', over: false, now, kept: true };
    if (who === 'them' && !shown.includes(key)) return { text: '“I do not drink out of strange bottles, dear,” says his mother. “You first.” She gives you the bottle back.', over: false, now, kept: true };
    if (who === 'me' && key === 'see not') { next.me = 'unseen'; return { text: 'You drink, and there is no doctor any more. “I cannot see you, dear,” says his mother, “but I can smell you. You smell of magpie.”', over: false, now: next }; }
  }
  const n = NAME[k][1], [text, state, over] = (who === 'them' ? (k === 'troll' ? THEM : HER)[key] : who === 'me' ? ME[key] : POUR[p.does]?.[p.how] ?? (['fly', 'lift'].includes(p.does) && FULLY.includes(p.how) ? RISE : p.does === 'see' ? [`You pour it on the bridge. A bridge has no eyes. That was all.`, 'odd'] as Line : p.does === 'sleep' ? [`You pour it on the bridge. It has been asleep for three hundred years. That was all.`, 'odd'] as Line : undefined)) ?? other(k, p, who);
  if (who === 'them') next[k] = state; else next[who === 'me' ? 'me' : 'bridge'] = state;
  if (who === 'me' && over && state === 'lifting') next[k] = 'carried';
  if (who === 'bridge' && state === 'sunk') next[k] = 'gone';
  return { text: text.replaceAll('. %', '. ' + NAME[k][0]).replaceAll('%', n).replaceAll('&', NAME[k][2]), over: !!over, now: next };
}

/** What the doctor notices first, when he has drunk it himself. */
const FEEL: Record<string, string> = {
  'see not': 'Suddenly the doctor feels strange. He looks for his hands. There are no hands. He is invisible.', 'see long': 'Suddenly the doctor feels strange. His eyes go for a walk, over the hills, and do not come back for supper.', 'see much': 'Suddenly the doctor feels strange. He can see through his gloves, through his hands, and through the excuse he was about to make.', 'see backwards': 'Suddenly the doctor feels strange. It is yesterday. It was better.',
  'sleep not': 'Suddenly the doctor feels strange. He is awake. His hat is awake. Even his left foot is awake, and it never was before.', 'sleep long': 'Suddenly the doctor feels very', 'sleep much': 'Suddenly the doctor feels very sl', 'sleep backwards': 'Suddenly the doctor feels strange. He wakes up, although he was not asleep. He wonders who was.',
  'fly not': 'Suddenly the doctor feels strange. The ground has taken hold of his boots, and says that it has missed him.', 'fly long': 'Suddenly the doctor feels strange. Then he feels light. Then he feels the wind under his coat, and no ground at all.', 'fly much': 'Suddenly the doctor feels strange. He goes up like a cork. He does not come down like a cork.', 'fly backwards': 'Suddenly the doctor feels strange. He is flying, and he can see exactly where he has been.',
  'lift not': 'Suddenly the doctor feels strange. His arms are too heavy for him. So is his beak.', 'lift long': 'Suddenly the doctor feels strange. He is holding a rock. He has been holding it for some time, and he likes it.', 'lift much': 'Suddenly the doctor feels strange. Everything looks so light. Even the troll looks light.', 'lift backwards': 'Suddenly the doctor feels strange, and shorter. The road is up to his knees.',
};
export const feel = (p: Mix) => FEEL[p.does + ' ' + p.how] ?? `Suddenly the doctor feels strange. Something in him wants to ${p.does}, and it wants to do it ${p.how}.`;

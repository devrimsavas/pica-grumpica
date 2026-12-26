import { mother, type Do, type How, type Region } from './words';
import { potion, type Mix } from './potions';

export type Food = 'crust' | 'cheese' | 'flies' | 'sausage' | 'biscuit' | 'pepper';
export const FOODS: Food[] = ['crust', 'cheese', 'flies', 'sausage', 'biscuit', 'pepper'];
/** `price` is what the piece of the map costs for those who do not want to walk there. */
export const LAND: Record<Region, { food: Food; dish: string; to: string; from: string; proud: string; price: number }> = {
  abbey: { food: 'crust', dish: 'A crust of bread', to: 'to the abbey', from: 'from the abbey, smelling of incense', proud: 'Do not thank me. They were asleep. It was hardly even stealing.', price: 0 },
  quarry: { food: 'cheese', dish: 'A piece of cheese', to: 'to the troll quarry', from: 'from the quarry, black with coal', proud: 'Do not thank me. It was dark, it was deep, and somebody there hums.', price: 0 },
  swamp: { food: 'flies', dish: 'A spoon of flies', to: 'to the Frog King’s swamp', from: 'from the swamp, wet up to the opinion', proud: 'Do not thank me. They all shouted at once. I shouted back. It was a good conversation.', price: 4 },
  market: { food: 'sausage', dish: 'Half a sausage', to: 'to the Market of Halves', from: 'from the market, with somebody’s ribbon on', proud: 'Do not thank me. I paid for nothing, and got half of it back.', price: 6 },
  tower: { food: 'biscuit', dish: 'An alphabet biscuit', to: 'to the Collector’s tower', from: 'from the tower, and she will not say her name', proud: 'Do not thank me. He asked who I was. I said: who is asking? He is still thinking.', price: 9 },
  fire: { food: 'pepper', dish: 'A red pepper', to: 'to Mount Hiccup', from: 'from the mountain, a little toasted', proud: 'Do not thank me. It went HUP, and I came home faster than I left.', price: 12 },
};

/* ------------------------------------------------------------------ the road: who is in the way, and what helps */
export type Gate = 'troll' | 'mother' | 'frog' | 'guard' | 'collector' | 'mountain';
export const ROAD: Gate[] = ['troll', 'mother', 'frog', 'guard', 'collector', 'mountain'];
/** The piece of the map that lies open once they have let him through. */
export const BEHIND: Partial<Record<Gate, Region>> = { mother: 'swamp', frog: 'market', guard: 'tower', collector: 'fire' };
const is = (p: Mix, ...k: string[]) => k.includes(p.does + ' ' + p.how);

const FROG: Record<Do, string> = {
  see: 'You look at the King. “That is how it begins,” says the King, and covers his mouth with a lily leaf.', sleep: 'He dozes off, and at once he dreams of being a prince, with shoes. He wakes up screaming. Nobody may pass today.', fly: 'You hover above him with your beak pointing down. From below, that looks exactly like a kiss. The guards come with ladles.', lift: 'You pick up the King. Everybody knows what comes after picking up. The whole swamp screams.',
  sing: 'It is a nice little song. “All alone up there,” says the King, and wipes his eye. “Just like me.” He is too sad to open the gate.', shrink: 'You are now just the size for a kiss. The King jumps into the pond and stays there until Friday.', open: 'His mouth opens. Yours was not the only fly in the neighbourhood. It takes them a while to get you out.', laugh: 'You laugh. “At my nose?” says the King. “Is it becoming a human nose?” He asks for a mirror, and the audience is over.',
  forget: 'He forgets that he is a king. That is restful for him, but now nobody can give the order to open the gate.', dance: 'You bow, you take his hand. This is how balls begin, and balls end with a prince. He bites.', burn: 'The pond is warm now. Four hundred frogs get in and will not hear of gates.', breathe: 'You take a deep breath and lean forward. He has read about this. He faints, and so does the gatekeeper.' };
const COLLECTOR: Record<Do, string> = {
  see: 'You see all the jars, and every name in them, and none of them is yours. “It is not for sale,” says the Collector.', sleep: 'He sleeps with his eyes open and one finger on the catalogue. It is no use.', fly: 'You go up along the shelves. There are more shelves. They have labels all the way up.', lift: 'You lift a shelf. “That is Lower Austria,” says the Collector. “Please put it back exactly.”',
  sing: 'He writes the tune down, puts it in a jar, and thanks you. You cannot remember how it went.', shrink: 'You are small enough for a jar now. He has one ready. It takes Pica the whole evening to roll you home.', open: 'One lid comes off. A “Bartholomew” flies out, goes round the lamp, and is caught again with a net.', laugh: 'He has a jar for that as well.',
  forget: 'You forget what you came for. He tells you, kindly. He has it written down.', dance: 'He does not dance. He used to, with somebody called… he looks it up. The jar is empty. He asks you to go.', burn: 'It is a paper tower. You are both on your feet at once with the same bucket. It is the first thing you have done together, and he shows you out.', breathe: 'The dust goes up from ten thousand jars. When you have finished sneezing, he has your sneeze.' };
const MOUNTAIN: Record<Do, string> = {
  see: 'You see right into the mountain. There is a small, frightened hiccup in there, running up and down.', sleep: 'The mountain falls asleep. HUP. It hiccups in its sleep, and now it does not even say sorry.', fly: 'The mountain rises a little. Then it comes down. In Doloresburg all the plates come down as well.', lift: 'You try to hold it down. It is a mountain.',
  sing: 'You sing to it. It would like to join in. HUP, sings the mountain, and a farmhouse has a new view.', shrink: 'It draws itself in, and gets narrower at the top. That makes it go further. HUP.', open: 'No. Oh no. Not wider. HUP.', laugh: 'Now it has the hiccups and the giggles. They take turns.',
  forget: 'It forgets for a moment that it has the hiccups. Everybody holds still. HUP, says the mountain, reminded.', dance: 'It sways. It means well. The river is somewhere else now.', burn: 'It was burning already. That was, if you think about it, the complaint.', breathe: 'It takes in air. That is better! It is nearly right. But it does it in a hurry, all in one gulp, and HUP.' };

export function attempt(gate: Gate, p: Mix, past?: Mix): { text: string; over: boolean } {
  const no = (text: string) => ({ text, over: false }), yes = (text: string) => ({ text, over: true });
  switch (gate) {
    case 'troll': { const q = potion(p); return { text: q.troll, over: !!q.over }; }
    case 'mother': return mother(p, past);
    case 'frog':
      if (is(p, 'sing twice')) return yes('You sing, and somebody sings with you: it is you. The King puts down his lily leaf. He has never in his life heard two people who agreed. He joins in, and all four hundred join in, and nobody notices that you have gone through the gate.');
      if (is(p, 'sing long', 'sing always')) return yes('You sing, and you do not stop. The King croaks along until midnight, and until dawn. “You are still here,” he says at last, hoarse and happy. “They always leave. Go on through. But leave the song.”');
      if (is(p, 'shrink backwards')) return yes('You grow. You grow past the reeds, and past any kiss. The King looks up at your boots with the greatest relief. “You could not reach me if you tried,” he says, and has the gate opened, both wings.');
      if (is(p, 'shrink not')) return no('You do not get smaller. You were not going to. The King looks at you just as he did before.');
      return no(FROG[p.does]);
    case 'collector':
      if (is(p, 'forget together')) return yes('He forgets, and the jars forget, all at once, whose they are. One lid lifts, then ten thousand. The names go out of the window like starlings, each one home to its own door. The Collector watches them. “I am Albert,” he says, surprised. “Good evening.”');
      if (is(p, 'forget backwards')) return yes('You un-forget. There it is, your own name, and you say it aloud. It is so long that it does not fit into the jar, nor into the next, nor the shelf. By the ninth syllable the shelves come down and every name gets out. Then you lose it again. It was a beautiful name. It had a goat in it.');
      if (is(p, 'open together', 'open suddenly', 'open much')) return yes('Every lid in the tower comes off. Ten thousand names go round the lamp, find the window, and are gone. It is very quiet. “Well,” says the Collector. “I suppose I could collect spoons.”');
      return no(COLLECTOR[p.does]);
    case 'mountain':
      if (is(p, 'breathe slowly')) return yes('You sit down beside the mountain, and drink, and breathe. In. It takes most of the morning. Out. The mountain watches you. Then the whole horizon rises, very carefully, and very carefully sinks. In. Out. The birds come back. There is no HUP. There is no HUP at all.');
      if (is(p, 'breathe not', 'breathe long')) return yes('The mountain takes one breath, and holds it. The clouds stand still. In Doloresburg they stand still too, with their forks in their hands. Nine, ten, says Pica, who cannot count further. Then the mountain lets go, long and warm, and the hiccup goes with it, out to sea.');
      return no(MOUNTAIN[p.does]);
    case 'guard': return no('He is not thirsty. He is on duty. He wants answers.');
  }
}

/* ------------------------------------------------------------------ the guard at the tower: three questions, and whatever you do, do not say yes */
export interface Question { ask: string; answers: { say: string; reply: string; fool?: boolean }[] }
export const QUESTIONS: Question[] = [
  { ask: 'Halt. You look like that doctor who ran away from Doloresburg. Are you him?', answers: [
    { say: 'Yes.', reply: '“Yes?” The guard is hurt. “You are not supposed to say yes. I have a whole list of questions.” He shuts the hatch.', fool: true },
    { say: 'No. I am a stork, on business.', reply: 'He looks at the beak. He looks at the hat. “Deliveries at the back,” he mumbles, and makes a tick.' },
    { say: 'No. But I hear he was very handsome.', reply: '“Not according to the poster,” says the guard, and holds it next to your face, upside down.' } ] },
  { ask: 'He had a beak, this doctor. What is that on your face?', answers: [
    { say: 'It is a nose. It runs in the family.', reply: '“My uncle had one too,” says the guard, much more softly.' },
    { say: 'A beak.', reply: '“A beak,” writes the guard. He reads it again. He reads the poster. He shuts the hatch.', fool: true },
    { say: 'What is that on yours?', reply: 'He goes away to look. He comes back rather quiet, and makes a tick.' } ] },
  { ask: 'He always had a magpie with him. What is that on your shoulder?', answers: [
    { say: 'My aunt.', reply: '“Madam,” says the guard, and takes off his helmet. Pica has never been so pleased in her life.' },
    { say: 'I have never seen this bird before.', reply: '“He says he has never seen me before,” says Pica, loudly, and tells the guard everything, starting with the hat. He shuts the hatch.', fool: true },
    { say: 'That is a very badly made hat.', reply: '“You were cheated,” says the guard. Pica says a word that he does not write down.' } ] },
  { ask: 'If you were the doctor, which I am not saying, would you tell me?', answers: [
    { say: 'Certainly.', reply: '“Then you are not,” says the guard, relieved, “because you have not.” He makes two ticks.' },
    { say: 'No.', reply: '“That is just what he would say.” He thinks. “It is also what everybody else would say.” He makes half a tick.' },
    { say: 'I would have to ask my patients.', reply: 'It is out before you can stop it. “Your what?” says the guard, and shuts the hatch.', fool: true } ] },
];

/* ------------------------------------------------------------------ the stall: people who need something, and do not know the word for it */
export interface Buyer { who: string; say: string; does: Do[]; how: How[]; glad: string }
export const BUYERS: Buyer[] = [
  { who: 'A night watchman', say: 'I have to be awake until morning. I have no gift for it.', does: ['sleep'], how: ['not'], glad: 'He has not blinked since. The burglars have complained.' },
  { who: 'A man behind a pillar', say: 'My creditor has just sat down over there. I would rather not be here. Or anywhere.', does: ['see'], how: ['not'], glad: 'The pillar thanks you. His purse is on the table, and nobody is holding it.' },
  { who: 'The miller', say: 'The sacks get heavier every year. Or the years do.', does: ['lift'], how: ['long', 'much', 'always'], glad: 'He carries off the sacks, and then the cart, and then the donkey.' },
  { who: 'A bride', say: 'The wedding is tomorrow. I would like to wake up when it is over.', does: ['sleep'], how: ['long', 'much'], glad: 'She is told it was a lovely day. The bridegroom slept through it as well.' },
  { who: 'An old sailor', say: 'There is a ship out there. Or a crumb in my eye.', does: ['see'], how: ['long', 'much'], glad: 'It is a ship. It is his. He left it there in the spring.' },
  { who: 'A boy with a kite', say: 'It is bored with me. I want to go along.', does: ['fly'], how: ['long', 'much', 'together'], glad: 'They have both been seen over the abbey, arguing about the string.' },
  { who: 'The innkeeper', say: 'Somebody emptied my best barrel last night. I want to know who it was.', does: ['see'], how: ['backwards'], glad: 'He looks at last night for a while. Then he goes home and apologises to his wife.' },
  { who: 'A nursemaid', say: 'If I stop, the baby wakes up. If I go on, the house wakes up.', does: ['sing'], how: ['quietly'], glad: 'The baby sleeps, the house sleeps, and the nursemaid sleeps standing.' },
  { who: 'The choirmaster', say: 'All my angels have a cold, and Easter lasts for three days.', does: ['sing'], how: ['long', 'much', 'always', 'twice'], glad: 'The angels have been asked to stop. They cannot hear it.' },
  { who: 'A man in a very large coat', say: 'It was my brother’s. My brother was two people.', does: ['shrink'], how: ['much', 'quietly', 'long', 'slowly'], glad: 'It fits like a glove. The coat as well.' },
  { who: 'A lonely tenor', say: 'I am told that I sing duets very badly.', does: ['sing'], how: ['twice', 'together'], glad: 'He has already fallen out with himself about the high note.' },
  { who: 'A gravedigger', say: 'I know a wonderful joke. They always see it coming.', does: ['laugh'], how: ['suddenly'], glad: 'Four mourners and the priest are still sitting on the wall, holding each other.' },
  { who: 'The locksmith’s wife', say: 'He has locked himself in the cellar with the ham. I want to get in, and I do not want him to know.', does: ['open'], how: ['quietly'], glad: 'She has the ham. He is still guarding it.' },
  { who: 'An actor', say: 'I die in the third act. But I am invited to supper afterwards.', does: ['sleep'], how: ['almost'], glad: 'The audience wept, and he only took one bow too early.' },
  { who: 'A judge', say: 'I know too much about everybody in this town. It spoils my dinner.', does: ['forget'], how: ['always', 'much', 'long'], glad: 'He greets the hangman like a bridegroom, and eats for two.' },
  { who: 'Two people who used to be engaged', say: 'We would both like not to remember it. But neither of us wants to be the first.', does: ['forget'], how: ['together'], glad: 'They have just been introduced. They are getting along extremely well.' },
  { who: 'A dancing master', say: 'My feet come from two different families, and they do not speak.', does: ['dance'], how: ['together'], glad: 'There is peace. There is even a polka.' },
  { who: 'The prince’s cook', say: 'It is a hundred steps to the table, and the soup gets there cold.', does: ['burn'], how: ['slowly', 'long', 'always'], glad: 'The soup arrives hot. So does the spoon. So does the cook.' },
  { who: 'A pearl diver', say: 'The pearls are down there, and the air is up here.', does: ['breathe'], how: ['not', 'long'], glad: 'He comes up on Thursday with a pearl and a wife.' },
  { who: 'A man in a great hurry', say: 'My doctor says I must calm down. Quickly!', does: ['breathe'], how: ['slowly', 'quietly'], glad: 'He sits down on your table. He looks at a snail. He pays you twice, because he has the time.' },
];
export const DISGUISES = 3;

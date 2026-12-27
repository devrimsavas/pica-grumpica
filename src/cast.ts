import type { Game } from './game';
import type { Place } from './roads';
import { BUYERS } from './world';

/** What everybody says aloud. The words stand in a balloon as well, for those who play without sound. */
export const LINES: Record<string, string> = {
  'frog-step': 'Not one step nearer!', 'frog-want': 'I know what you want. They all want it.', 'frog-prince': 'I will not be a prince. I have seen their shoes.', 'frog-kiss': 'No kissing!',
  'troll-rule': 'Nobody crosses. Sorry. It is a rule.', 'troll-tired': 'I am not angry. I am just, um, really tired.', 'troll-sheep': 'I counted sheep. Then I ate them. Now I am full, and I still cannot sleep.', 'troll-song': 'Do you know a song? A short one?', 'troll-again': 'Mother! He is doing it again!',
  'mother-boy': 'And what have you done to my boy?', 'mother-straight': 'Stand up straight when I hit you.', 'mother-feet': 'Wipe your feet!',
  'guard-q0': 'Halt. Uh, you look like that doctor who ran away from Doloresburg.', 'guard-q1': 'He had a beak, this doctor.', 'guard-q2': 'He always had a magpie with him.', 'guard-q3': 'If you were the doctor, which I am not saying …', 'guard-pass': 'Hm. Pass.',
  'collector-are': 'Good evening. And you are?', 'collector-jars': 'Take your time. I have plenty of jars.', 'collector-keep': 'Oh, that is a lovely name. May I keep it?', 'collector-albert': 'I am Albert. I think. Yes, Albert.',
  'mountain-sorry': 'Hup! Oh. Sorry.', 'mountain-achoo': 'Ah … ah … achoo! Oh no. Where did that go?', 'mountain-itself': 'Hup! I did not do that. It did it by itself.', 'mountain-hurt': 'Is it going to hurt?', 'mountain-house': 'Hup! Oh dear. Was that somebody’s house?', 'mountain-gone': 'Oh. It stopped. It is gone. Thank you, doctor.',
};
/** Where somebody has something to say: the first word, what comes after something that did not help, the last word. */
const SAYS: Partial<Record<Place | 'troll' | 'mother', { hello: string; wrong: string[]; won: string }>> = {
  troll: { hello: 'troll-rule', wrong: ['troll-tired', 'troll-sheep', 'troll-song'], won: 'troll-again' }, mother: { hello: 'mother-boy', wrong: ['mother-straight', 'mother-feet'], won: 'mother-feet' },
  tower: { hello: 'collector-are', wrong: ['collector-jars', 'collector-keep'], won: '' }, fire: { hello: 'mountain-sorry', wrong: ['mountain-house', 'mountain-hurt', 'mountain-itself', 'mountain-achoo'], won: 'mountain-gone' },
  // he cannot say a word before the stone is out
  swamp: { hello: '', wrong: [], won: 'frog-step' },
};
let turn = 0;
/** What is said on the road now. `again`: somebody touched the picture and wants to hear more. */
export function onTheRoad(g: Game, again = false): string | undefined {
  const s = g.s, said = s.said, by = said?.by ?? g.gate, p = s.here; if (!p) return;
  if (by === 'guard') return said?.over ? 'guard-pass' : s.guard && !s.guard.shut ? 'guard-q' + s.guard.ask[s.guard.at] : undefined;
  // whoever is asleep, away or under the bridge says nothing
  if (by === 'troll' || by === 'mother') { const st = s.now?.[by]; if (st && ['asleep', 'snoring', 'away', 'gone', 'sunk'].includes(st)) return; if (said?.kept) return by === 'mother' ? 'mother-straight' : undefined; }
  const S = SAYS[p === 'bridge' ? (by === 'troll' || by === 'mother' ? by : 'swamp') : p]; if (!S || (p === 'bridge' && s.won)) return;
  if (said?.over || s.won) return S.won || undefined; if (again || said || s.told) return S.wrong.length ? S.wrong[turn++ % S.wrong.length] : undefined; return S.hello || undefined;
}
/** The people at the stall, in the order of BUYERS. */
const VOICE = ['watchman', 'pillar', 'miller', 'bride', 'sailor', 'boy', 'innkeeper', 'nursemaid', 'choirmaster', 'coat', 'tenor', 'gravedigger', 'wife', 'actor', 'judge', 'engaged', 'dancing', 'cook', 'diver', 'hurry'];
export function atTheStall(g: Game): string | undefined { const S = g.s.stall, w = S.at === undefined ? -1 : S.who[S.at]; return w < 0 || S.done[S.at!] ? undefined : 'buyer-' + VOICE[w]; }
/** Only the boy with the kite has something to say afterwards. */
export const afterwards = (g: Game, at: number): string | undefined => { const S = g.s.stall, d = S.done[at]; return d && BUYERS[S.who[at]].who === 'A boy with a kite' ? (d.pay === 4 ? 'kite-high' : 'kite-bird') : undefined; };
/** Somebody at the next stall sells halves, and he never stops. */
export const SELLER = ['pie', 'shoes', 'doctor', 'goose', 'glove', 'ladder', 'hat', 'refund'].map(n => 'voice/seller-' + n);

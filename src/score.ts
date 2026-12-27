import type { State } from './bridge';
import { GOOD_IDS } from './goods';
import { THING_IDS } from './words';
import { PLACES } from './roads';
import { BUYERS } from './world';

/** Points, as in the good old days: for what he finds out and for what he brings about, each once. A bang is no achievement. */
const HAPPENS: State[] = ['unseen', 'staring', 'awake', 'asleep', 'snoring', 'stuck', 'away', 'up', 'weak', 'lifting', 'sunk'];
const WORTH = new Map<string, number>([
  ...THING_IDS.map(t => ['word:' + t, 5] as [string, number]),
  ...[...HAPPENS, 'backwards'].map(s => ['me:' + s, 2] as [string, number]), ...[...HAPPENS, 'gone'].map(s => ['them:' + s, 2] as [string, number]), ...['unseen', 'snoring', 'up', 'weak', 'sunk'].map(s => ['bridge:' + s, 2] as [string, number]),
  ...PLACES.map(p => ['stone:' + p, 10] as [string, number]), ...['reteto', 'leonarda', 'anura', 'halvard', 'ottoline'].map(b => ['book:' + b, 2] as [string, number]), ...BUYERS.map((_, i) => ['buyer:' + i, 1] as [string, number]), ...GOOD_IDS.map(g => ['good:' + g, 2] as [string, number]),
]);
export const MOST = [...WORTH.values()].reduce((a, b) => a + b, 0);
export const worth = (key: string) => WORTH.get(key) ?? 0;
export const points = (marks: string[]) => marks.reduce((a, k) => a + worth(k), 0);

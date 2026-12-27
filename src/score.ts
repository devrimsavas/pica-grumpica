import type { State } from './bridge';
import { FIZZES, JUNK_IDS } from './junk';
import { THING_IDS } from './words';
import { BUYERS, ROAD } from './world';

/** Points, as in the good old days: for whatever is tried for the first time, whether it helps or not. */
const HAPPENS: State[] = ['unseen', 'staring', 'awake', 'asleep', 'snoring', 'stuck', 'away', 'up', 'weak', 'lifting', 'sunk'];
const WORTH = new Map<string, number>([
  ...THING_IDS.flatMap(t => [['thing:' + t, 1], ['word:' + t, 3]] as [string, number][]), ...JUNK_IDS.map(t => ['thing:' + t, 1] as [string, number]),
  ...FIZZES.map(f => ['fizz:' + f, 3] as [string, number]), ['soup', 1], ...[...HAPPENS, 'backwards'].map(s => ['me:' + s, 2] as [string, number]), ...[...HAPPENS, 'gone'].map(s => ['them:' + s, 2] as [string, number]), ...['unseen', 'snoring', 'up', 'weak', 'sunk'].map(s => ['bridge:' + s, 2] as [string, number]),
  ...ROAD.map(g => ['gate:' + g, 10] as [string, number]), ...['reteto', 'leonarda', 'anura', 'halvard', 'ottoline'].map(b => ['book:' + b, 2] as [string, number]), ...BUYERS.map((_, i) => ['buyer:' + i, 2] as [string, number]), ['sold', 5],
]);
export const MOST = [...WORTH.values()].reduce((a, b) => a + b, 0);
export const worth = (key: string) => WORTH.get(key) ?? 0;
export const points = (marks: string[]) => marks.reduce((a, k) => a + worth(k), 0);

import type { Item } from './junk';
import { THINGS, type Region, type ThingId } from './words';
import type { Gate } from './world';

/** Where he can walk to, on the big map of 1420 by 930; and the way there, which is drawn as he goes. */
export type Place = 'bridge' | 'swamp' | 'tower' | 'fire';
export const PLACES: Place[] = ['bridge', 'swamp', 'tower', 'fire'];
export const GATES: Record<Place, Gate[]> = { bridge: ['troll', 'mother'], swamp: ['frog'], tower: ['guard', 'collector'], fire: ['mountain'] };
const FIRST = 'M520 366C580 350 660 372 742 392';
export const WAY: Record<Place, string> = {
  bridge: FIRST,
  swamp: `${FIRST}C800 420 860 440 952 432`,
  tower: `${FIRST}C800 372 850 300 940 312S1100 380 1192 338`,
  fire: `${FIRST}C800 420 850 500 900 580S960 730 1050 736S1160 780 1222 748`,
};
/** The flag that stands on it as long as he can go there. */
export const FLAG: Record<Place, [name: string, x: number, y: number]> = { bridge: ['The bridge', 742, 344], swamp: ['The Frog King', 965, 352], tower: ['The tower', 1205, 218], fire: ['Mount Hiccup', 1236, 630] };

/** Where she picks things up. What nobody misses comes from anywhere. */
const SPOT: Record<Region, [number, number]> = { abbey: [330, 410], quarry: [600, 480], swamp: [975, 415], market: [1020, 670], tower: [1205, 280], fire: [1240, 690] };
const ANYWHERE: [number, number][] = [[430, 640], [250, 300], [640, 620], [400, 230], [700, 560], [560, 740]];
export function flight(things: Item[]): { path: string; stops: [number, number][] } {
  const stops = things.map((t, i) => (t in THINGS ? SPOT[THINGS[t as ThingId].region] : ANYWHERE[(i * 2 + t.length) % ANYWHERE.length])).map(([x, y], i) => [x + (i % 2 ? 24 : -20), y + (i % 3) * 14 - 14] as [number, number]);
  // round the map in one sweep, and home again
  stops.sort((a, b) => Math.atan2(a[1] - 345, a[0] - 515) - Math.atan2(b[1] - 345, b[0] - 515)); const p: [number, number][] = [[515, 300], ...stops, [515, 300]], at = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))];
  let d = `M${p[0]}`; for (let i = 0; i < p.length - 1; i++) { const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; d += `C${b[0] + (c[0] - a[0]) / 5} ${b[1] + (c[1] - a[1]) / 5 - 40} ${c[0] - (e[0] - b[0]) / 5} ${c[1] - (e[1] - b[1]) / 5 - 40} ${c}`; }
  return { path: d, stops };
}

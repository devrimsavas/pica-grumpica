import type { Item } from './junk';
import { THINGS, type Region, type ThingId } from './words';

/** Where he can walk to, on the big map of 1420 by 930; and the way there, which is drawn as he goes. A stone has fallen into every one of them. */
export type Place = 'bridge' | 'abbey' | 'mine' | 'town' | 'swamp' | 'market' | 'tower' | 'fire';
export const PLACES: Place[] = ['abbey', 'mine', 'bridge', 'town', 'swamp', 'market', 'tower', 'fire'];
const FIRST = 'M520 366C580 350 660 372 742 392', DOWN = 'M504 366C470 400 400 410 366 466';
export const WAY: Record<Place, string> = {
  bridge: FIRST, abbey: DOWN, mine: 'M528 366C560 400 590 420 602 492', town: `${DOWN}C330 520 350 580 412 640`,
  swamp: `${FIRST}C800 420 860 440 952 432`,
  market: `${FIRST}C800 420 850 490 890 560S950 640 1010 676`,
  tower: `${FIRST}C800 372 850 300 940 312S1100 380 1192 338`,
  fire: `${FIRST}C800 420 850 500 900 580S960 730 1050 736S1160 780 1222 748`,
};
/** The flag that stands on it as long as there is something to be found, and the spot where the stone came down. */
export const FLAG: Record<Place, [name: string, x: number, y: number]> = { bridge: ['The bridge', 742, 338], abbey: ['The abbey', 268, 388], mine: ['The dwarf mine', 640, 430], town: ['The town', 470, 596], swamp: ['The Frog King', 965, 352], market: ['The market', 1010, 604], tower: ['The tower', 1205, 218], fire: ['Mount Hiccup', 1236, 630] };
export const FELL: Record<Place, [number, number]> = { town: [420, 640], abbey: [366, 420], mine: [600, 470], bridge: [742, 372], swamp: [965, 410], tower: [1200, 270], fire: [1240, 690], market: [1020, 670] };
/** The way she took with the bag. It has a hole in it. */
export const FLED = 'M420 690C380 600 330 520 366 420S520 420 600 470S690 420 742 372S880 380 965 410S1130 300 1200 270S1330 540 1240 690S1100 720 1020 670S700 640 640 520S560 380 515 330';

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

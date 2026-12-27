import { SELLER } from './cast';
import type { Sound } from './sound';

/** What a picture does by itself now and then: how long, how often against the others, and with what noise. */
const BITS: Record<string, { ms: number; often: number; noise?: string | string[]; loud?: number }> = {
  'map-land-frog-blink': { ms: 170, often: 5 }, 'map-land-troll-blink': { ms: 170, often: 4 }, 'map-land-troll-tongue': { ms: 1100, often: .3, noise: ['raspberry', 'tongue-1', 'tongue-2'], loud: .3 },
  'serpent-blink': { ms: 180, often: 5 }, 'serpent-tongue': { ms: 900, often: .8, noise: 'blep', loud: .5 },
  'bridge-blink': { ms: 220, often: 5 }, 'bridge-tongue': { ms: 1200, often: .32, noise: ['raspberry', 'tongue-1', 'tongue-2'], loud: .6 }, 'bridge-mother-blink': { ms: 200, often: 5 },
  'frog-blink': { ms: 170, often: 5 }, 'frog-croak': { ms: 1250, often: .55, noise: 'croak-king', loud: .5 }, 'frog-tongue': { ms: 420, often: .6, noise: 'blep', loud: .7 }, 'frog-left': { ms: 480, often: .8, noise: 'croak', loud: .3 }, 'frog-right': { ms: 480, often: .8, noise: 'croak', loud: .22 },
  'seller': { ms: 100, often: 1, noise: 'seller', loud: .42 }, 'mountain-blink': { ms: 200, often: 5 }, 'hup': { ms: 700, often: 1.3, noise: 'hup', loud: .5 },
};
/** What they do besides, without moving much: seldom, and never the same thing twice running. */
const IDLE: Record<string, string[]> = { 'bridge-blink': ['sniff', 'belly', 'grunt'], 'bridge-mother-blink': ['sniff', 'grunt'] }, IDLY = .11;
let last = '';
const other = (a: string[]) => { const b = a.filter(x => x !== last); return (last = b[Math.floor(Math.random() * b.length)]); };
/** The man at the next stall takes a breath now and then. */
const BREATH = 8; let cry = Math.floor(Math.random() * SELLER.length);
/** Something on the table fidgets, when nobody touches it. */
const FIDGET = 2.5, still = matchMedia('(prefers-reduced-motion: reduce)');
const seen = (e: Element) => (e as HTMLElement).offsetParent !== null;
const flash = (es: Iterable<Element>, c: string, ms: number) => { const all = [...es]; for (const e of all) e.classList.add(c); setTimeout(() => { for (const e of all) e.classList.remove(c); }, ms); };

/** One of them does its trick at once, for instance because somebody touched it. */
export function trick(stage: HTMLElement, sound: Sound, name: string, loud?: number) {
  const b = BITS[name], all = stage.querySelectorAll(`[data-bit="${name}"]`); if (!all.length || [...all].some(e => e.classList.contains('on'))) return;
  if (!still.matches) flash(all, 'on', b.ms); if (b.noise) sound.play(b.noise === 'seller' ? SELLER[cry++ % SELLER.length] : typeof b.noise === 'string' ? b.noise : other(b.noise), loud ?? b.loud);
  else if (IDLE[name] && !sound.talking && Math.random() < IDLY) sound.play(other(IDLE[name]), .45);
}
/** A stolen thing shows what it can do. */
export const fidget = (stage: HTMLElement, sel: string) => { if (!still.matches) flash([...stage.querySelectorAll(sel)].filter(seen), 'go', 1000); };

/** The pictures look after themselves from here on. */
export function awake(stage: HTMLElement, sound: Sound) {
  const next = () => setTimeout(() => {
    next(); if (document.hidden || still.matches || document.querySelector('.ask, .turning, #epigraph')) return;
    const names = [...new Set([...stage.querySelectorAll<HTMLElement>('[data-bit]')].filter(seen).map(e => e.dataset.bit!))].filter(n => !(sound.talking && BITS[n].noise)), things = [...stage.querySelectorAll('.cell .toy')].filter(seen);
    let r = Math.random() * (names.reduce((a, n) => a + BITS[n].often, 0) + (things.length ? FIDGET : 0) + (names.includes('seller') ? BREATH : 0));
    for (const n of names) if ((r -= BITS[n].often) < 0) return trick(stage, sound, n);
    if (things.length) flash([things[Math.floor(Math.random() * things.length)]], 'go', 1000);
  }, 500 + Math.random() * 1300);
  next();
}

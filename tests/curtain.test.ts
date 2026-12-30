// @ts-expect-error the game itself has no use for node
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { POEMS } from '../src/epigraph';

it('nothing in the game shares a name with the curtain of the poems, or the curtain shrinks', () => {
  const raw: string = readFileSync('src/style.css', 'utf8'), css = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@(keyframes) [\w-]+ \{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '');
  const own = new Set(['lit', 'away', 'falls', ...POEMS.map(p => p.way)]), bad: string[] = [];
  for (const m of css.matchAll(/([^{}]+)\{[^{}]*\}/g)) for (const one of m[1].split(/,(?![^(]*\))/)) { const last = one.trim().split(/[\s>+~]+/).pop()!; if (last.includes('#epigraph') || last.includes('::')) continue; const names = [...last.matchAll(/\.([\w-]+)/g)].map(x => x[1]); if (names.length && names.every(n => own.has(n))) bad.push(one.trim()); }
  expect(raw.length).toBeGreaterThan(9999);
  expect(bad).toEqual([]);
});

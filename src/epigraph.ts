/**
 * The very first page: a line of Rimbaud's in the dark, once in a player's life.
 * At the first touch the vowels take the colours he gave them (A black, E white, I red, U green, O blue), and the book opens.
 */
const KEY = 'pica-rimbaud';
const LINES = ['J’aimais les peintures idiotes,', 'enseignes, enluminures populaires…', 'contes de fées, petits livres de l’enfance,', 'refrains niais, rythmes naïfs.'];
const VOWEL: Record<string, string> = { a: 'a', e: 'e', é: 'e', i: 'i', ï: 'i', y: 'i', o: 'o', u: 'u' };
const dye = (s: string) => [...s].map(c => { const v = VOWEL[c.toLowerCase()]; return v ? `<i class="${v}">${c}</i>` : c; }).join('');

export function epigraph(stage: HTMLElement) {
  try { if (localStorage.getItem(KEY)) return; } catch { /* private window: he may speak every time */ }
  const p = document.createElement('div'), still = matchMedia('(prefers-reduced-motion: reduce)').matches; p.id = 'epigraph';
  p.innerHTML = `<blockquote lang="fr" aria-label="${LINES.join(' ')}">${LINES.map((l, i) => `<p aria-hidden="true" style="animation-delay:${.7 + i * 1.15}s">${dye(l)}</p>`).join('')}<footer><b>Arthur Rimbaud</b><cite>Une saison en enfer, 1873</cite></footer></blockquote><button>touch to begin</button>`;
  document.body.append(p); stage.inert = true; p.querySelector('button')!.focus({ preventScroll: true });
  let gone = false;
  const open = (e: Event) => {
    if (gone || (e instanceof KeyboardEvent && ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key))) return;
    gone = true; e.preventDefault(); removeEventListener('keydown', open); try { localStorage.setItem(KEY, 'read'); } catch { /* private window */ }
    p.classList.add('lit'); setTimeout(() => p.classList.add('away'), still ? 600 : 1500); setTimeout(() => { p.remove(); stage.inert = false; }, still ? 2600 : 4100);
  };
  p.addEventListener('click', open); addEventListener('keydown', open);
}

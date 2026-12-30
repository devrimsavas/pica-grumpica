import type { Sound } from './sound';
/**
 * A few lines in the dark before the book opens. Whenever the page is opened, and whenever somebody begins again,
 * it is the next poet's turn; Rimbaud is the first. Each one leaves in his own way.
 */
type Way = 'vowels' | 'gold' | 'gutter' | 'hop' | 'head' | 'light' | 'frolic';
interface Poem { by: string; from: string; lines: string[]; way: Way; lang?: string }
export const POEMS: Poem[] = [
  { by: 'Arthur Rimbaud', from: 'Une saison en enfer, 1873', lang: 'fr', way: 'vowels', lines: ['J’aimais les peintures idiotes,', 'enseignes, enluminures populaires…', 'contes de fées, petits livres de l’enfance,', 'refrains niais, rythmes naïfs.'] },
  { by: 'Lewis Carroll', from: 'Alice’s Adventures in Wonderland, 1865', way: 'head', lines: ['“You are old, Father William,” the young man said,', '“And your hair has become very white;', 'And yet you incessantly stand on your head—', 'Do you think, at your age, it is right?”', '“In my youth,” Father William replied to his son,', '“I feared it might injure the brain;', 'But, now that I’m perfectly sure I have none,', 'Why, I do it again and again.”'] },
  { by: 'Guido Cavalcanti', from: 'Rime, before 1300', lang: 'it', way: 'light', lines: ['Perch’i’ no spero di tornar giammai,', 'ballatetta, in Toscana,', 'va’ tu, leggera e piana,', 'dritt’a la donna mia.'] },
  { by: 'Friedrich Nietzsche', from: 'Jenseits von Gut und Böse, 1886', lang: 'de', way: 'frolic', lines: ['Reife des Mannes: das heißt', 'den Ernst wiedergefunden haben,', 'den man als Kind hatte,', 'beim Spiel.'] },
  { by: 'William Blake', from: 'Songs of Innocence, 1789', way: 'gold', lines: ['“Pipe a song about a Lamb!”', 'So I piped with merry cheer.', '“Piper, pipe that song again;”', 'So I piped: he wept to hear.'] },
  { by: 'Edgar Allan Poe', from: 'The Raven, 1845', way: 'gutter', lines: ['Once upon a midnight dreary,', 'while I pondered, weak and weary,', 'Over many a quaint and curious', 'volume of forgotten lore—'] },
  { by: 'Walter de la Mare', from: 'The Little Bird, 1913', way: 'hop', lines: ['And when all the guests were gone, and', 'All was still as still can be,', 'In from the dark ivy hopped a', 'Wee small bird: and that was Me.'] },
  { by: 'William Blake', from: 'Laughing Song, 1789', way: 'gold', lines: ['When the green woods laugh with the voice of joy,', 'And the dimpling stream runs laughing by;', 'When the air does laugh with our merry wit,', 'And the green hill laughs with the noise of it.'] },
  { by: 'Edgar Allan Poe', from: 'The Raven, 1845', way: 'gutter', lines: ['Then this ebony bird beguiling', 'my sad fancy into smiling,', 'By the grave and stern decorum', 'of the countenance it wore.'] },
  { by: 'William Blake', from: 'The Blossom, 1789', way: 'gold', lines: ['Merry, merry sparrow!', 'Under leaves so green', 'A happy blossom', 'Sees you, swift as arrow.'] },
];
const KEY = 'pica-poem';
/** How many poems this player has been read so far. */
const read = () => { try { return Number(localStorage.getItem(KEY)) || (localStorage.getItem('pica-rimbaud') ? 1 : 0); } catch { return 0; } };

/** A black, E white, I red, U green, O blue: his colours, from "Voyelles". */
const VOWEL: Record<string, string> = { a: 'a', e: 'e', é: 'e', i: 'i', ï: 'i', y: 'i', o: 'o', u: 'u' };
const dye = (s: string) => [...s].map(c => { const v = VOWEL[c.toLowerCase()]; return v ? `<i class="${v}">${c}</i>` : c; }).join('');

/** `under` changes the page while it is dark, `done` is called when the light is back. */
export function epigraph(stage: HTMLElement, sound: Sound, under?: () => void) {
  const n = read(), o = POEMS[n % POEMS.length], p = document.createElement('div'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  p.id = 'epigraph'; p.className = `${o.way} ${under ? 'falls' : ''}`; const pace = o.lines.length > 4 ? .75 : 1.15, end = .7 + o.lines.length * pace;
  for (const [k, v] of [['--long', Math.max(...o.lines.map(l => l.length))], ['--rows', o.lines.length], ['--end', end + .3 + 's'], ['--touch', end + 1.7 + 's'], ['--wait', end + 3.3 + 's']]) p.style.setProperty(String(k), String(v));
  p.innerHTML = `<blockquote lang="${o.lang ?? 'en'}" aria-label="${o.lines.join(' ').replace(/"/g, '')}">${o.lines.map((l, i) => `<p aria-hidden="true" style="animation-delay:${.7 + i * pace}s;--i:${i}" ${i === 4 ? 'class="verse2"' : ''}>${o.way === 'vowels' ? dye(l) : l}</p>`).join('')}<footer><b>${o.by}</b><cite>${o.from}</cite></footer></blockquote>${o.way === 'hop' ? '<img src="./art/pica.webp" alt="">' : ''}<button>touch to begin</button>`;
  document.body.append(p); stage.inert = true; sound.hush(true); p.querySelector('button')!.focus({ preventScroll: true });
  let ready = !under, gone = false; if (under) setTimeout(() => { under(); ready = true; }, 750);
  const open = (e: Event) => {
    if (gone || !ready || (e instanceof KeyboardEvent && ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key))) return;
    gone = true; e.preventDefault(); removeEventListener('keydown', open); try { localStorage.setItem(KEY, String(n + 1)); } catch { /* private window */ }
    const stay = still ? 600 : o.way === 'hop' ? 2300 : o.way === 'head' ? 2600 : 1500;
    p.classList.add('lit'); setTimeout(() => { p.classList.add('away'); sound.hush(false); }, stay); setTimeout(() => p.remove(), stay + 2600);
    // as soon as the page can be made out, it can be touched
    setTimeout(() => { p.style.pointerEvents = 'none'; stage.inert = false; }, stay + 1350);
  };
  p.addEventListener('click', open); addEventListener('keydown', open);
}

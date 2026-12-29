/**
 * A tune for every place, all of them Pica's; the fire, the sea, the swamp and the fair; an owl now and then, and the small sounds.
 * Browsers allow no sound before the first touch, so everything is fetched ahead and begins with it.
 */
const TUNES = ['road', 'fair', 'pot', 'troll', 'king', 'tower', 'mountain', 'lullaby', 'feast'] as const;
export type Tune = 'pica-dance' | 'pica-theme' | `pica-${(typeof TUNES)[number]}`;
export type Place = 'fire' | 'sea' | 'marsh' | 'fair' | '';
const LEVEL: Record<string, number> = { 'pica-dance': .5, 'pica-theme': .6, ...Object.fromEntries(TUNES.map(t => ['pica-' + t, .5])), 'pica-lullaby': .6, 'pica-tower': .6, fire: .42, sea: .34, marsh: .3, fair: .6 };
const SMALL = ['wood-1', 'wood-2', 'wood-3', 'page', 'charm', 'book', 'ring', 'cured', 'uncured', 'owl-1', 'owl-2', 'note-honey', 'note-thyme', 'note-salt', 'croak', 'croak-king', 'croak-all', 'hup', 'coins', 'blep', 'raspberry', 'plop', 'ship', 'fanfare', 'fanfare-half', 'triumph', 'snap', 'hop', 'lid', 'sniff', 'choo', 'stone', 'grunt', 'patter'];

/** These end properly; then there is only the place to be heard for a while, and then they begin again. */
const REST = 7, ends = (n: string) => TUNES.some(t => n === 'pica-' + t);

const url = (f: string) => `./sound/${f}.mp3`;
const recall = (k: string) => { try { return localStorage.getItem(k) !== 'off'; } catch { return true; } };
const keep = (k: string, on: boolean) => { try { localStorage.setItem(k, on ? 'on' : 'off'); } catch { /* private window */ } };

/** One endless recording that can fade in and out, and goes on where it stopped. */
class Loop {
  private gain?: GainNode; private src?: AudioBufferSourceNode; private el?: HTMLAudioElement;
  private at = 0; private since = 0; private a = 0; private z = 0; private want = 0; private rest = 0;
  constructor(private s: Sound, readonly name: string) {}

  async to(level: number, secs: number) {
    this.want = level; const ctx = this.s.ctx; if (!ctx) return;
    if (!level) { clearTimeout(this.rest); this.rest = 0; } else if (this.rest) return;
    if (level > 0 && !this.src && !this.el) {
      const b = await this.s.buffer(this.name);
      if (this.src || this.el) return void this.to(this.want, secs);
      if (!this.want) return;
      if (b) {
        // an mp3 carries a little silence at both ends: turn round inside it
        if (!this.z) { const d = b.getChannelData(0); let i = 0, j = d.length - 1; while (i < j && Math.abs(d[i]) < 1e-4) i++; while (j > i && Math.abs(d[j]) < 1e-4) j--; this.a = i / b.sampleRate; this.z = j / b.sampleRate; this.at = this.a; }
        const n = this.src = ctx.createBufferSource(), g = this.gain = ctx.createGain(); n.buffer = b; if (!ends(this.name)) { n.loop = true; n.loopStart = this.a; n.loopEnd = this.z; }
        else n.onended = () => { if (this.src !== n) return; this.src = this.gain = undefined; this.at = this.a; if (this.want) this.rest = window.setTimeout(() => { this.rest = 0; void this.to(this.want, .1); }, REST * 1000); };
        g.gain.value = 0; n.connect(g).connect(ctx.destination); n.start(0, this.at); this.since = ctx.currentTime;
      } else {
        // no decoded sound: let the browser play the file by itself
        this.el = new Audio(url(this.name)); this.el.loop = true; this.el.volume = 0; void this.el.play().catch(() => { this.el = undefined; });
      }
      level = this.want;
    }
    if (this.gain && this.src) {
      const g = this.gain.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(level, t + secs);
      if (!level) { const n = this.src; setTimeout(() => { if (!this.want && this.src === n) { const l = this.z - this.a; this.at = this.a + (this.at - this.a + ctx.currentTime - this.since) % l; this.src = this.gain = undefined; n.stop(); this.s.forget(this.name); } }, secs * 1000 + 80); }
    } else if (this.el) { if (level) { this.el.volume = level; void this.el.play().catch(() => {}); } else this.el.pause(); }
  }
}

export class Sound {
  music = recall('pica-music'); effects = recall('pica-effects');
  ctx?: AudioContext;
  private bytes = new Map<string, Promise<ArrayBuffer | undefined>>();
  private ready = new Map<string, Promise<AudioBuffer | undefined>>();
  private loops = new Map<string, Loop>();
  private tune: Tune = 'pica-dance'; private place: Place = ''; private low = false; private silent = false;

  /** Fetch ahead: the first tune and the small sounds, then the rest. */
  constructor() {
    void Promise.all(['pica-dance', ...SMALL].map(f => this.get(f))).then(() => ['pica-theme', 'pica-road', 'fire', 'sea', 'fair', 'marsh', ...['caw-1', 'caw-2', 'caw-3', 'hungry', 'thank', 'meeting', 'told', 'soup', 'hum', 'forget', 'cloud'].map(v => 'voice/' + v), ...TUNES.map(t => 'pica-' + t)].forEach(f => void this.get(f)));
  }
  private get(f: string) {
    if (!this.bytes.has(f)) this.bytes.set(f, fetch(url(f)).then(r => (r.ok ? r.arrayBuffer() : undefined)).catch(() => undefined));
    return this.bytes.get(f)!;
  }
  buffer(f: string) {
    if (!this.ready.has(f)) this.ready.set(f, this.get(f).then(b => (b && this.ctx ? this.ctx.decodeAudioData(b.slice(0)) : undefined)).catch(() => undefined));
    return this.ready.get(f)!;
  }
  /** A tune takes forty megabytes when it is unpacked: keep only the one that is played. */
  forget(f: string) { if (f.startsWith('pica-')) this.ready.delete(f); }
  /** Somewhere over the roofs, when nobody expects it. */
  private owl() {
    setTimeout(() => { if (this.tune === 'pica-theme' && !this.low && !document.hidden) this.play(Math.random() < .5 ? 'owl-1' : 'owl-2', .22 + Math.random() * .16); this.owl(); }, 22000 + Math.random() * 48000);
  }
  /** Call from the first touch or key. */
  start() {
    if (!this.ctx) { this.owl(); try { this.ctx = new AudioContext(); } catch { return; } this.mix(1.2); }
    if (this.ctx.state !== 'running' && !document.hidden) void this.ctx.resume();
  }
  /** Where we are: which tune, which place, and whether the game waits. */
  scene(tune: Tune, place: Place, low = false) {
    if (tune === this.tune && place === this.place && low === this.low) return;
    this.tune = tune; this.place = place; this.low = low; this.mix(2.4);
  }
  /** Silence for the music, while a poem is on the page. */
  hush(on: boolean) { this.silent = on; this.mix(on ? .9 : 2.6); }
  private mix(secs: number) {
    if (!this.ctx) return;
    for (const n of Object.keys(LEVEL)) {
      const on = n === this.tune ? this.music : n === this.place && this.effects; if (!on && !this.loops.has(n)) continue;
      if (!this.loops.has(n)) this.loops.set(n, new Loop(this, n));
      void this.loops.get(n)!.to(on ? LEVEL[n] * (this.silent && n === this.tune ? 0 : this.low || this.beak ? .35 : 1) : 0, secs);
    }
  }
  play(f: string, gain = .8, wait = 0) {
    if (!this.effects || !this.ctx) return;
    void this.buffer(f).then(b => {
      if (!b || !this.ctx) { const e = new Audio(url(f)); e.volume = Math.min(1, gain); setTimeout(() => void e.play().catch(() => {}), wait * 1000); return; }
      const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; g.gain.value = gain; s.connect(g).connect(this.ctx.destination); s.start(this.ctx.currentTime + wait);
    });
  }
  /** The King speaks; when he is happy, so does everybody. */
  croak(happy = false) { this.play(happy ? 'croak-all' : Math.random() < .6 ? 'croak-king' : 'croak', .6, happy ? .5 : .35); }
  /** Pica opens her beak: one thing at a time, and the music steps back while she does. */
  private beak?: { stop: () => void };
  async speak(f: string, wait = 0, end?: () => void) {
    this.shut(); if (!this.ctx) return end?.(); let on = true, node: AudioBufferSourceNode | undefined;
    const me = this.beak = { stop: () => { if (!on) return; on = false; try { node?.stop(); } catch { /* not begun */ } if (this.beak === me) this.beak = undefined; this.mix(.8); end?.(); } };
    const b = await this.buffer('voice/' + f); if (!on) return; if (!b) return me.stop();
    node = this.ctx.createBufferSource(); node.buffer = b; node.connect(this.ctx.destination); node.onended = me.stop; node.start(this.ctx.currentTime + wait); this.mix(.5);
  }
  get talking() { return !!this.beak; }
  shut() { this.beak?.stop(); }
  toggle(what: 'music' | 'effects') { this[what] = !this[what]; keep('pica-' + what, this[what]); if (!this.effects) this.shut(); this.start(); this.mix(.4); }
  hidden(h: boolean) { if (this.ctx) void (h ? this.ctx.suspend() : this.ctx.resume()); }
}

// ============================================================
// Sound: every sound made on the spot with Web Audio (no files)
// ============================================================
const SFX = {
  ctx: null, master: null, noise: null, on: true, level: 0.6, last: {}, voices: 0, rollG: null, rollF: null,
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        const comp = this.ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
        this.master = this.ctx.createGain(); this.master.gain.value = this.on && !PORTAL.mute ? this.level : 0;
        this.master.connect(comp); comp.connect(this.ctx.destination);
        const len = this.ctx.sampleRate;
        this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        // the rolling: a loop of noise through a low filter, louder and brighter the faster the goo rolls
        const src = this.ctx.createBufferSource(); src.buffer = this.noise; src.loop = true;
        this.rollF = this.ctx.createBiquadFilter(); this.rollF.type = 'lowpass'; this.rollF.frequency.value = 300; this.rollF.Q.value = 3;
        this.rollG = this.ctx.createGain(); this.rollG.gain.value = 0;
        src.connect(this.rollF); this.rollF.connect(this.rollG); this.rollG.connect(this.master); src.start();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch (_) { this.ctx = null; }
  },
  setOn(on) { this.on = on; if (this.master) this.master.gain.value = on && !PORTAL.mute ? this.level : 0; },  // (a portal's mute is above the switch)
  _env(g, t0, a, peak, dur) { g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); },
  _osc(type, f0, f1, dur, peak, t0, attack = 0.005) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(Math.max(20, f0), t0);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    this._env(g, t0, attack, peak, dur);
    o.connect(g); g.connect(this.master); o.start(t0); o.stop(t0 + dur + 0.02);
    this.voices++; o.onended = () => { this.voices--; };
  },
  _noise(dur, peak, t0, type, f0, f1, q = 1, attack = 0.003) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; s.playbackRate.value = rand(0.8, 1.2);
    f.type = type; f.frequency.setValueAtTime(f0, t0); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur); f.Q.value = q;
    this._env(g, t0, attack, peak, dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t0, rand(0, 0.5)); s.stop(t0 + dur + 0.02);
    this.voices++; s.onended = () => { this.voices--; };
  },
  play(name, p = 1, v = 1) {
    if (!this.on || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const gap = { gulp: 0.04, slurp: 0.05, pop: 0.04, eek: 0.12, honk: 0.3, tink: 0.05, clank: 0.06, crunch: 0.05, squeak: 0.1, boop: 0.05, crumble: 0.15, boing: 0.1, coo: 0.2, meow: 0.25, woof: 0.25, flap: 0.06, squish: 0.06, splash: 0.2, tick: 0.2, ribbit: 0.15, ook: 0.2, squawk: 0.15, hiss: 0.3, roar: 0.5, trumpet: 0.6, moo: 0.7, baa: 0.4, oink: 0.25, cluck: 0.15, quack: 0.15, neigh: 0.7, putt: 0.3 }[name] || 0.02;
    if (this.last[name] && now - this.last[name] < gap) return;
    if (this.voices > 30 && !['star', 'end', 'click', 'win', 'tick', 'mission'].includes(name)) return;
    this.last[name] = now;
    const t = now + 0.005;
    switch (name) {
      case 'gulp': this._osc('sine', 460 * p, 130 * p, 0.15, 0.22 * v, t); this._osc('sine', 300 * p, 520 * p, 0.08, 0.1 * v, t + 0.07); this._noise(0.08, 0.05 * v, t, 'bandpass', 900 * p, 400 * p, 3); break;
      case 'slurp': this._noise(0.2, 0.07 * v, t, 'bandpass', 380 * p, 1900 * p, 4, 0.04); this._osc('sine', 220 * p, 480 * p, 0.16, 0.05 * v, t, 0.03); break;
      case 'pop': this._osc('sine', 700 * p, 240 * p, 0.07, 0.12 * v, t); break;
      case 'boing': this._osc('sine', 170 * p, 520 * p, 0.14, 0.2 * v, t); this._osc('sine', 520 * p, 250 * p, 0.2, 0.14 * v, t + 0.12); this._osc('sine', 260 * p, 380 * p, 0.14, 0.06 * v, t + 0.3); this._noise(0.12, 0.08 * v, t, 'lowpass', 1200, 300, 1); break;
      case 'squish': this._osc('sine', rand(240, 320) * p, 70, 0.13, 0.14 * v, t); this._noise(0.1, 0.07 * v, t, 'lowpass', 1400, 300, 1); break;
      case 'eek': { const f = rand(1100, 1500) * p; this._osc('square', f, f * 1.25, 0.12, 0.025 * v, t, 0.01); this._osc('sine', f * 2, f * 2.3, 0.14, 0.03 * v, t, 0.01); break; }
      case 'honk': this._osc('square', 330 * p, 325 * p, 0.28, 0.035 * v, t, 0.01); this._osc('square', 415 * p, 410 * p, 0.28, 0.03 * v, t, 0.01); break;
      case 'crumble': this._noise(0.6, 0.26 * v, t, 'lowpass', 1300 * p, 140, 1); for (let i = 0; i < 4; i++) this._noise(0.06, 0.1 * v, t + 0.05 + i * 0.08, 'bandpass', rand(500, 1300), 400, 2); this._osc('sine', 80 * p, 40, 0.5, 0.18 * v, t); break;
      case 'tink': this._osc('sine', 2100 * p, 2050 * p, 0.12, 0.05 * v, t); this._osc('sine', 3150 * p, 3100 * p, 0.08, 0.03 * v, t); break;
      case 'clank': this._osc('square', 620 * p, 580 * p, 0.08, 0.035 * v, t); this._noise(0.05, 0.08 * v, t, 'highpass', 3000, 2000); break;
      case 'crunch': this._noise(0.09, 0.12 * v, t, 'bandpass', 1500 * p, 700, 2); this._noise(0.06, 0.08 * v, t + 0.05, 'bandpass', 900 * p, 500, 2); break;
      case 'squeak': this._osc('sine', 1800 * p, 2500 * p, 0.09, 0.05 * v, t); break;
      case 'coo': this._osc('sine', 420 * p, 380 * p, 0.2, 0.05 * v, t, 0.03); this._osc('sine', 400 * p, 440 * p, 0.15, 0.04 * v, t + 0.18, 0.03); break;
      case 'meow': this._osc('sawtooth', 560 * p, 820 * p, 0.12, 0.025 * v, t, 0.02); this._osc('sawtooth', 820 * p, 480 * p, 0.2, 0.025 * v, t + 0.12); break;
      case 'woof': this._osc('square', 230 * p, 150 * p, 0.12, 0.05 * v, t); this._noise(0.1, 0.06 * v, t, 'bandpass', 600, 300, 2); break;
      case 'flap': this._noise(0.08, 0.06 * v, t, 'highpass', 2500, 1500, 1); break;
      // the jungle's animals
      case 'ribbit': this._osc('square', 180 * p, 140 * p, 0.06, 0.04 * v, t); this._osc('square', 200 * p, 150 * p, 0.07, 0.04 * v, t + 0.09); break;
      case 'ook': this._osc('sawtooth', 380 * p, 620 * p, 0.1, 0.03 * v, t, 0.02); this._osc('sawtooth', 420 * p, 700 * p, 0.12, 0.03 * v, t + 0.14, 0.02); this._osc('sine', 760 * p, 980 * p, 0.12, 0.03 * v, t + 0.28); break;
      case 'squawk': { const f = rand(900, 1200) * p; this._osc('sawtooth', f, f * 0.7, 0.14, 0.03 * v, t, 0.01); this._noise(0.1, 0.04 * v, t, 'bandpass', 2400, 1600, 3); break; }
      case 'hiss': this._noise(0.4, 0.07 * v, t, 'highpass', 4000, 3000, 1, 0.05); break;
      case 'roar': this._osc('sawtooth', 120 * p, 70 * p, 0.5, 0.06 * v, t, 0.06); this._noise(0.5, 0.08 * v, t, 'lowpass', 900, 200, 1, 0.06); break;
      case 'trumpet': this._osc('sawtooth', 300 * p, 520 * p, 0.25, 0.05 * v, t, 0.03); this._osc('sawtooth', 520 * p, 470 * p, 0.35, 0.05 * v, t + 0.24); this._osc('square', 600 * p, 560 * p, 0.4, 0.015 * v, t + 0.05); break;
      // the farm's
      case 'moo': this._osc('sawtooth', 150 * p, 120 * p, 0.55, 0.05 * v, t, 0.08); this._osc('sine', 300 * p, 240 * p, 0.55, 0.04 * v, t, 0.08); this._noise(0.5, 0.03 * v, t, 'bandpass', 700, 500, 2, 0.08); break;
      case 'baa': for (let i = 0; i < 3; i++) this._osc('sawtooth', 420 * p, 400 * p, 0.09, 0.03 * v, t + i * 0.09, 0.01); this._osc('sine', 840 * p, 800 * p, 0.27, 0.02 * v, t, 0.02); break;
      case 'oink': this._osc('square', 220 * p, 160 * p, 0.1, 0.03 * v, t, 0.01); this._noise(0.1, 0.06 * v, t, 'bandpass', 500 * p, 350, 4); this._osc('square', 240 * p, 170 * p, 0.08, 0.025 * v, t + 0.12, 0.01); break;
      case 'cluck': { const f = rand(600, 760) * p; this._osc('square', f, f * 0.8, 0.05, 0.025 * v, t); this._osc('square', f * 1.1, f * 0.9, 0.05, 0.025 * v, t + 0.07); break; }
      case 'quack': this._osc('sawtooth', 560 * p, 380 * p, 0.12, 0.035 * v, t, 0.01); this._noise(0.1, 0.05 * v, t, 'bandpass', 1300 * p, 900, 3); break;
      case 'neigh': this._osc('sawtooth', 900 * p, 1300 * p, 0.15, 0.03 * v, t, 0.02); for (let i = 0; i < 4; i++) this._osc('sawtooth', 1200 * p, 700 * p, 0.09, 0.03 * v, t + 0.15 + i * 0.08); break;
      case 'putt': for (let i = 0; i < 5; i++) this._osc('square', 70 * p, 60 * p, 0.05, 0.05 * v, t + i * 0.06); this._noise(0.3, 0.04 * v, t, 'lowpass', 400, 200, 1); break;
      case 'boop': this._osc('sine', 480 * p, 720 * p, 0.09, 0.08 * v, t); break;
      case 'splash': this._noise(0.5, 0.18 * v, t, 'bandpass', 1500, 320, 1); this._osc('sine', 290, 85, 0.3, 0.1 * v, t); break;
      case 'star': [784, 988, 1175, 1568].forEach((f, i) => this._osc('triangle', f * p, f * p, 0.25, 0.12, t + i * 0.07)); this._osc('sine', 2093 * p, 2093 * p, 0.6, 0.06, t + 0.28); break;
      case 'end': this._osc('sine', 1200, 2100, 0.3, 0.09, t, 0.02); this._osc('sine', 2100, 1500, 0.35, 0.08, t + 0.3, 0.02); this._noise(0.6, 0.06, t, 'bandpass', 800, 300, 1); break;
      case 'mission': [880, 1175, 1568].forEach((f, i) => this._osc('triangle', f * p, f * p, 0.16, 0.1 * v, t + i * 0.06)); this._osc('sine', 2349 * p, 2349 * p, 0.35, 0.05 * v, t + 0.18); break;
      case 'win': [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this._osc('triangle', f, f, 0.22, 0.11, t + i * 0.09)); break;
      case 'tick': this._osc('square', 1500, 1500, 0.04, 0.04, t); break;
      case 'click': this._osc('sine', 1200, 900, 0.03, 0.06, t); break;
      case 'coin': this._osc('sine', 1320, 1320, 0.07, 0.07, t); this._osc('sine', 1760, 1760, 0.12, 0.06, t + 0.06); break;
    }
  },
  // the rolling sound: speed 0..1, the goo's radius (bigger rolls lower), on or off
  roll(sp, r, on) {
    if (!this.ctx || !this.rollG) return;
    const t = this.ctx.currentTime, k = 1 / (1 + Math.log10(1 + r) * 0.6), wob = 0.85 + 0.15 * Math.sin(t * 9 * k);
    this.rollF.frequency.setTargetAtTime((140 + 700 * Math.min(1, sp)) * k * wob, t, 0.05);
    this.rollG.gain.setTargetAtTime(on && this.on ? Math.min(1, sp) * 0.16 : 0, t, 0.08);
  },
};

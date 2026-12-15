// Twin Tales sound: everything synthesized with WebAudio, no audio files.
// A soft music-box loop under gentle chimes, a warm arpeggio on a find,
// a low wooden knock on a mistake, and a little fanfare on a win.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.step = 0;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  tone(freq, { type = 'sine', dur = 0.25, gain = 0.16, delay = 0, slide = 0 } = {}) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() { this.tone(660, { type: 'triangle', dur: 0.08, gain: 0.07 }); }

  found(streak = 1) {
    const base = 523.25 * Math.pow(2, Math.min(streak - 1, 6) / 12);
    [1, 1.25, 1.5, 2].forEach((m, i) =>
      this.tone(base * m, { type: 'sine', dur: 0.42, gain: 0.15, delay: i * 0.07 }));
    this.tone(base * 3, { type: 'triangle', dur: 0.3, gain: 0.05, delay: 0.2 });
  }

  wrong() {
    this.tone(150, { type: 'square', dur: 0.16, gain: 0.06, slide: -50 });
    this.tone(96, { type: 'sine', dur: 0.22, gain: 0.14, slide: -30 });
  }

  hint() {
    [880, 1174.66, 1567.98].forEach((f, i) =>
      this.tone(f, { type: 'sine', dur: 0.5, gain: 0.09, delay: i * 0.11 }));
  }

  tick() { this.tone(1050, { type: 'square', dur: 0.05, gain: 0.035 }); }

  win() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) =>
      this.tone(f, { type: 'triangle', dur: 0.55, gain: 0.15, delay: i * 0.13 }));
  }

  lose() {
    [392, 349.23, 311.13, 261.63].forEach((f, i) =>
      this.tone(f, { type: 'triangle', dur: 0.5, gain: 0.12, delay: i * 0.17 }));
  }

  // Music-box loop: a slow pentatonic wander over a soft pad root.
  startMusic() {
    if (this.musicTimer || !this.ensure()) return;
    const melody = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440,
      523.25, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25];
    const roots = [130.81, 174.61, 196, 164.81];
    const playStep = () => {
      if (!this.muted) {
        const note = melody[this.step % melody.length];
        this.tone(note, { type: 'sine', dur: 1.15, gain: 0.045 });
        this.tone(note * 2, { type: 'sine', dur: 0.7, gain: 0.014 });
        if (this.step % 4 === 0) {
          this.tone(roots[(this.step / 4) % roots.length], { type: 'triangle', dur: 2.4, gain: 0.05 });
        }
      }
      this.step += 1;
    };
    playStep();
    this.musicTimer = setInterval(playStep, 620);
  }
}

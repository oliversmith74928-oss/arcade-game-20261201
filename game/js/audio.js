// Lantern Keeper — tiny synthesized sounds. No audio files: every blip is
// an oscillator through the Web Audio API, so the game loads nothing.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  /** Create the context on first user gesture; browsers block it before. */
  unlock() {
    if (!this.ctx) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (Ctor) this.ctx = new Ctor();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  _tone(freq, dur, type, vol, slideTo) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /** A catch: pitch climbs with the combo, so a hot streak sounds hot. */
  catch(combo) {
    const base = 520 + Math.min(combo, 8) * 55;
    this._tone(base, 0.12, 'sine', 0.16, base * 1.6);
  }

  ember() {
    this._tone(880, 0.22, 'triangle', 0.2, 1760);
    this._tone(1320, 0.18, 'sine', 0.1, 1980);
  }

  hurt() {
    this._tone(220, 0.35, 'sawtooth', 0.18, 55);
  }

  flare() {
    this._tone(180, 0.3, 'sine', 0.2, 720);
  }

  wave() {
    this._tone(392, 0.1, 'triangle', 0.14);
    setTimeout(() => this._tone(523, 0.12, 'triangle', 0.14), 90);
    setTimeout(() => this._tone(659, 0.16, 'triangle', 0.14), 180);
  }

  gameOver() {
    this._tone(392, 0.25, 'triangle', 0.16, 370);
    setTimeout(() => this._tone(311, 0.25, 'triangle', 0.16, 294), 220);
    setTimeout(() => this._tone(233, 0.5, 'triangle', 0.16, 196), 440);
  }
}

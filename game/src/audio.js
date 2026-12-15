export class SoundBank {
  constructor() {
    this._muted = false;
    this.ctx = null;
  }

  get muted() {
    return this._muted;
  }

  set muted(val) {
    this._muted = !!val;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    } catch (e) {
      // Audio not supported or blocked
    }
  }

  toggleMute() {
    this._muted = !this._muted;
    if (!this._muted && this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this._muted;
  }

  _playTone(freq, type, duration, gainValue = 0.1, startTime = 0) {
    if (this._muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + startTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(gainValue, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {
      // Ignore audio execution errors
    }
  }

  click() {
    this._playTone(600, 'sine', 0.05, 0.08);
  }

  button() {
    this._playTone(440, 'triangle', 0.08, 0.08);
  }

  found(combo = 0) {
    if (this._muted || !this.ctx) return;
    const baseFreq = 523.25; // C5
    const multiplier = Math.pow(1.05, Math.min(combo, 10));
    const f1 = baseFreq * multiplier;
    const f2 = (baseFreq * 1.25) * multiplier; // E5
    this._playTone(f1, 'sine', 0.15, 0.12, 0);
    this._playTone(f2, 'sine', 0.25, 0.12, 0.08);
  }

  wrong() {
    if (this._muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.2);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.22);
    } catch (e) {}
  }

  hint() {
    this._playTone(880, 'sine', 0.2, 0.1);
  }

  tick() {
    this._playTone(1000, 'triangle', 0.03, 0.03);
  }

  levelClear() {
    if (this._muted || !this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((f, i) => {
      this._playTone(f, 'sine', 0.2, 0.1, i * 0.08);
    });
  }

  gameOver() {
    if (this._muted || !this.ctx) return;
    const notes = [440, 415.3, 392, 349.23]; // A4, Ab4, G4, F4
    notes.forEach((f, i) => {
      this._playTone(f, 'sawtooth', 0.25, 0.1, i * 0.12);
    });
  }
}

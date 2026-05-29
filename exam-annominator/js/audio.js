/* =========================================================================
 * Exam Annominator — audio.js
 * Effetti sonori arcade sintetizzati con la Web Audio API.
 * Nessun file esterno richiesto: ogni SFX è generato a runtime.
 * Per usare campioni reali, sostituisci i metodi play* con un Audio('...').
 * ========================================================================= */
(function () {
  const EA = (window.EA = window.EA || {});

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.enabled = true;
    }

    // Va invocato dopo un gesto utente (click) per sbloccare l'audio
    resume() {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.5;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    }

    _noiseBuffer(dur) {
      const len = (this.ctx.sampleRate * dur) | 0;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      return buf;
    }

    _osc(type, f0, f1, dur, gain) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g).connect(this.master);
      osc.start(t);
      osc.stop(t + dur);
    }

    _noise(dur, filterFreq, gain) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this._noiseBuffer(dur);
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = filterFreq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(flt).connect(g).connect(this.master);
      src.start(t);
      src.stop(t + dur);
    }

    jump() { this._osc('square', 320, 720, 0.16, 0.18); }
    hammer() { this._osc('square', 160, 50, 0.12, 0.3); this._noise(0.06, 1200, 0.18); }
    shoot() { this._osc('sawtooth', 900, 200, 0.12, 0.16); }
    explosion() { this._noise(0.5, 600, 0.4); this._osc('triangle', 120, 30, 0.5, 0.3); }
    laser() { this._osc('sawtooth', 1400, 600, 0.08, 0.12); }
    hit() { this._osc('square', 220, 90, 0.18, 0.25); }

    // Soffio del lanciafiamme: throttle per non saturare
    fire() {
      const now = performance.now();
      if (this._lastFire && now - this._lastFire < 70) return;
      this._lastFire = now;
      this._noise(0.18, 900, 0.08);
    }

    crack() { this._noise(0.12, 2400, 0.12); }

    victory() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => {
        setTimeout(() => this._osc('triangle', f, f, 0.22, 0.14), i * 110);
      });
    }
  }

  EA.audio = new AudioEngine();
})();

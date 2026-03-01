// Sound Engine using Web Audio API (no external files needed)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.init();
  }

  init() {
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn('Audio not supported');
      this.enabled = false;
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(frequency, type, duration, volume = 0.3, startDelay = 0) {
    if (!this.enabled || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, this.ctx.currentTime + startDelay);
    gain.gain.setValueAtTime(volume, this.ctx.currentTime + startDelay);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + startDelay + duration);
    osc.start(this.ctx.currentTime + startDelay);
    osc.stop(this.ctx.currentTime + startDelay + duration);
  }

  playQuestionReveal() {
    // Dramatic rising arpeggio
    [261, 329, 392, 523, 659].forEach((freq, i) => {
      this.playTone(freq, 'sine', 0.3, 0.25, i * 0.1);
    });
    setTimeout(() => this.playTone(880, 'sine', 0.6, 0.4), 600);
  }

  playOptionReveal() {
    [440, 550, 660, 770].forEach((freq, i) => {
      this.playTone(freq, 'triangle', 0.2, 0.2, i * 0.08);
    });
  }

  playTimerTick() {
    this.playTone(800, 'square', 0.05, 0.15);
  }

  playHeartbeat() {
    this.playTone(120, 'sine', 0.1, 0.4);
    setTimeout(() => this.playTone(100, 'sine', 0.15, 0.15), 120);
  }

  playCorrect() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => this.playTone(f, 'sine', 0.4, 0.4, i * 0.12));
    setTimeout(() => {
      [1047, 1319, 1568].forEach((f, i) => this.playTone(f, 'sine', 0.5, 0.3, i * 0.1));
    }, 600);
  }

  playWrong() {
    this.playTone(200, 'sawtooth', 0.4, 0.5);
    setTimeout(() => this.playTone(150, 'sawtooth', 0.4, 0.5), 300);
  }

  playLock() {
    this.playTone(660, 'square', 0.1, 0.3);
    setTimeout(() => this.playTone(880, 'square', 0.1, 0.3), 150);
  }

  playTimerStart() {
    [440, 880].forEach((f, i) => this.playTone(f, 'sine', 0.2, 0.3, i * 0.1));
  }

  playCelebration() {
    const melody = [523, 659, 784, 659, 784, 1047, 784, 1047, 1319];
    melody.forEach((f, i) => this.playTone(f, 'sine', 0.3, 0.35, i * 0.15));
  }
}

window.soundEngine = new SoundEngine();
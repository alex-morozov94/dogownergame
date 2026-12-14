export class GameAudio {
  constructor() {
    this.context = null;
    this.enabled = true;
    this.step = 0;
  }

  init() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.context = new AudioContext();
    }
    if (this.context?.state === 'suspended') this.context.resume();
  }

  tone(frequency, duration, options = {}) {
    if (!this.enabled || !this.context) return;
    const { type = 'sine', volume = 0.08, endFrequency = frequency, delay = 0 } = options;
    const now = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(this.context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  jump() {
    this.tone(180, 0.24, { type: 'triangle', endFrequency: 520, volume: 0.12 });
  }

  lane() {
    this.tone(240, 0.08, { type: 'sine', endFrequency: 340, volume: 0.045 });
  }

  pickup() {
    this.step = (this.step + 1) % 5;
    const frequency = 560 * Math.pow(1.12, this.step);
    this.tone(frequency, 0.12, { type: 'sine', endFrequency: frequency * 1.3, volume: 0.09 });
    this.tone(frequency * 1.5, 0.16, { delay: 0.05, volume: 0.045 });
  }

  milestone() {
    [440, 554, 659].forEach((note, index) => {
      this.tone(note, 0.2, { delay: index * 0.09, type: 'triangle', volume: 0.07 });
    });
  }

  crash(kind) {
    const frequency = kind === 'granny' ? 210 : kind === 'dog' ? 150 : 110;
    this.tone(frequency, 0.48, { type: 'sawtooth', endFrequency: 45, volume: 0.13 });
    this.tone(70, 0.35, { type: 'square', endFrequency: 40, volume: 0.07, delay: 0.08 });
  }

  click() {
    this.tone(380, 0.07, { type: 'triangle', endFrequency: 460, volume: 0.06 });
  }
}

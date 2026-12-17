export class AudioManager {
  constructor() {
    this.enabled = true;
    this.context = null;
  }

  play(frequency = 440, duration = 0.08, type = 'sine', volume = 0.045) {
    if (!this.enabled) return;
    try {
      this.context ??= new (window.AudioContext || window.webkitAudioContext)();
      if (this.context.state === 'suspended') void this.context.resume();
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, this.context.currentTime);
      gain.gain.setValueAtTime(volume, this.context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(this.context.destination);
      oscillator.start();
      oscillator.stop(this.context.currentTime + duration);
    } catch {
      // Audio is an enhancement; unsupported devices can still play normally.
    }
  }

  flap(direction) {
    this.play(direction < 0 ? 520 : 370, 0.075, 'triangle', 0.055);
  }

  collect() {
    this.play(880, 0.12, 'sine', 0.06);
  }

  score() {
    this.play(660, 0.09, 'sine', 0.04);
  }

  crash() {
    this.play(145, 0.26, 'sawtooth', 0.055);
  }
}
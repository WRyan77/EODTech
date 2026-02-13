"use client"

/**
 * Procedural sound manager using Web Audio API to avoid external assets.
 * Provides "circuit-themed" synth blips for game interactions.
 */
class SoundManager {
  private ctx: AudioContext | null = null;

  private init() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private playTone(freq: number, type: OscillatorType, duration: number, volume: number = 0.05) {
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  // UI Sounds
  click() { this.playTone(800, 'sine', 0.1); }
  add() { this.playTone(1200, 'sine', 0.08, 0.03); }
  remove() { this.playTone(400, 'sine', 0.1, 0.03); }
  clear() { this.playTone(300, 'sine', 0.2, 0.05); }

  // Robot Logic Sounds
  move() { this.playTone(150, 'square', 0.05, 0.02); }
  turn() { this.playTone(600, 'triangle', 0.1, 0.02); }
  activate() { this.playTone(1000, 'sine', 0.2, 0.05); }
  
  // Happy Robot Victory Sequence
  win() {
    this.playTone(523.25, 'sine', 0.1, 0.08); // C5
    setTimeout(() => this.playTone(659.25, 'sine', 0.1, 0.08), 100); // E5
    setTimeout(() => this.playTone(783.99, 'sine', 0.1, 0.08), 200); // G5
    setTimeout(() => this.playTone(1046.50, 'sine', 0.4, 0.1), 300); // C6
  }
  
  // Bomb Explosion Rumble
  fail() {
    // Layered rumble for "explosion" effect
    this.playTone(80, 'sawtooth', 0.8, 0.15);
    this.playTone(60, 'square', 0.6, 0.1);
    this.playTone(40, 'sine', 1.0, 0.2);
  }
}

export const gameSound = new SoundManager();

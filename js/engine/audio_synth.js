/**
 * Infinite Evolution — Pro-Gamer Web Audio Synthesizer
 * Overhauled per Video 1 analysis:
 *  - Soft punchy damped gunfire with ±8% pitch variation (zero ear fatigue!)
 *  - Filtered white-noise + deep sub-bass explosions
 *  - Rising pentatonic chime scale for consecutive coin pickups
 *  - Crisp Near Miss whoosh & civilian ricochet tick
 *  - Decisive robotic voice modulation for Aegis-02 & Volt-05
 */
import { getLang } from '../config/i18n.js';

const PENTATONIC = [587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5, 1567.98];

class AudioSynth {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.muted = localStorage.getItem('ie_muted') === '1';
    this.lastShotAt = 0;
    this.lastHitAt = 0;
    this.coinCombo = 0;
    this.lastCoinAt = 0;
  }

  _ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this._buildNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  _buildNoiseBuffer() {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 0.6;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buf;
  }

  unlock() { this._ensureCtx(); }

  setMuted(flag) {
    this.muted = Boolean(flag);
    localStorage.setItem('ie_muted', this.muted ? '1' : '0');
  }

  _tone(f0, f1, dur, type = 'sine', peak = 0.08, delay = 0) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, f1), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  _noiseBurst(dur, filterFreq, q, peak, delay = 0, filterType = 'lowpass') {
    const ctx = this._ensureCtx();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = ctx.createBiquadFilter();
    filt.type = filterType;
    filt.frequency.setValueAtTime(filterFreq, now);
    filt.frequency.exponentialRampToValueAtTime(Math.max(80, filterFreq * 0.25), now + dur);
    filt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  /**
   * Soft tactical muffled pulse with ±8% pitch jitter — pleasing even during 40s runs!
   */
  playShot(patternId = 1) {
    const now = performance.now();
    if (now - this.lastShotAt < 95) return;
    this.lastShotAt = now;
    const jitter = 0.92 + Math.random() * 0.16;
    const fam = Math.floor((patternId - 1) / 10);
    if (fam >= 4) {
      // Energy / Laser / Plasma / Cosmic subtle synth chirp
      this._tone(540 * jitter, 240 * jitter, 0.045, 'sine', 0.026);
    } else {
      // Ballistic / Fire / Cryo damped punch
      this._tone(185 * jitter, 68 * jitter, 0.042, 'triangle', 0.032);
      this._noiseBurst(0.032, 1600 * jitter, 1.2, 0.018, 0, 'bandpass');
    }
  }

  playSideShot() {
    const jitter = 0.94 + Math.random() * 0.12;
    this._tone(280 * jitter, 110 * jitter, 0.065, 'triangle', 0.024);
  }

  playHit() {
    const now = performance.now();
    if (now - this.lastHitAt < 55) return;
    this.lastHitAt = now;
    this._tone(150, 72, 0.035, 'sine', 0.028);
  }

  playRicochet() {
    this._tone(1100, 1680, 0.06, 'sine', 0.028);
  }

  playNearMiss() {
    this._tone(420, 980, 0.12, 'sine', 0.065);
    this._tone(980, 1320, 0.09, 'triangle', 0.045, 0.06);
  }

  playExplosion(large = false) {
    if (large) {
      this._noiseBurst(0.42, 680, 0.9, 0.14, 0, 'lowpass');
      this._tone(115, 28, 0.38, 'sine', 0.15);
      this._tone(74, 24, 0.44, 'triangle', 0.10, 0.03);
    } else {
      this._noiseBurst(0.18, 950, 0.8, 0.085, 0, 'lowpass');
      this._tone(135, 36, 0.15, 'sine', 0.085);
    }
  }

  playCoin() {
    const now = performance.now();
    if (now - this.lastCoinAt < 850) this.coinCombo = Math.min(PENTATONIC.length - 1, this.coinCombo + 1);
    else this.coinCombo = 0;
    this.lastCoinAt = now;
    const freq = PENTATONIC[this.coinCombo];
    this._tone(freq, freq * 1.25, 0.10, 'sine', 0.075);
    this._tone(freq * 1.5, freq * 1.52, 0.08, 'triangle', 0.04, 0.04);
  }

  playNitro() {
    this._noiseBurst(0.28, 1800, 1.5, 0.07, 0, 'bandpass');
    this._tone(180, 620, 0.24, 'triangle', 0.08);
  }

  playUpgrade() {
    this._tone(523.25, 659.25, 0.10, 'triangle', 0.08, 0);
    this._tone(659.25, 783.99, 0.11, 'triangle', 0.08, 0.07);
    this._tone(783.99, 1046.5, 0.18, 'sine', 0.095, 0.14);
  }

  playSalvage() {
    this._tone(780, 520, 0.12, 'triangle', 0.07, 0);
    this._tone(520, 1040, 0.16, 'sine', 0.08, 0.10);
  }

  playBossWarning() {
    for (let i = 0; i < 3; i++) {
      this._tone(190, 380, 0.18, 'sawtooth', 0.065, i * 0.24);
    }
  }

  playUltimate(type = 'orbital_missiles') {
    this._tone(110, 42, 0.45, 'sine', 0.14);
    if (type === 'emp_dome' || type === 'time_dilation') {
      this._tone(240, 960, 0.35, 'sine', 0.10, 0);
      this._tone(720, 180, 0.48, 'triangle', 0.08, 0.14);
    } else if (type === 'chain_lightning' || type === 'railgun_beam') {
      this._noiseBurst(0.30, 2600, 2.2, 0.10, 0, 'bandpass');
      this._tone(880, 190, 0.32, 'sawtooth', 0.08, 0.04);
    } else {
      this._noiseBurst(0.45, 720, 0.9, 0.13, 0.05, 'lowpass');
      this._tone(420, 75, 0.38, 'triangle', 0.10, 0);
    }
  }

  playReferralCelebration() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => this._tone(n, n * 1.02, 0.18, 'triangle', 0.085, idx * 0.07));
    for (let i = 0; i < 5; i++) this._tone(1100 + i * 140, 1650 + i * 100, 0.09, 'sine', 0.05, 0.36 + i * 0.05);
  }

  speakCommander(commander) {
    if (this.muted || !commander || typeof window.speechSynthesis === 'undefined') return;
    try {
      window.speechSynthesis.cancel();
      const lang = getLang();
      const text = lang === 'en' ? commander.voiceLineEn : commander.voiceLineAr;
      if (!text) return;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === 'en' ? 'en-US' : 'ar-SA';
      if (commander.voiceProfile === 'robotic_decisive') {
        u.pitch = 0.68; u.rate = 1.10;
      } else if (commander.voiceProfile === 'cosmic_echo' || commander.voiceProfile === 'human_deep') {
        u.pitch = 0.80; u.rate = 0.94;
      } else {
        u.pitch = 0.96; u.rate = 1.02;
      }
      u.volume = 0.88;
      window.speechSynthesis.speak(u);
    } catch { /* safe fallback */ }
  }
}

export const audio = new AudioSynth();

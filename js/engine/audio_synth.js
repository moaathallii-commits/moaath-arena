/**
 * Infinite Evolution — Modern Cinematic Web Audio Engine (v1.1.1 AAA Overhaul)
 * Replaces retro arcade tones with:
 *  - Crisp layered ballistic muzzle crack (filtered noise + mechanical click + tight punch)
 *  - High-tech sleek laser/plasma transient for advanced VFX families
 *  - Subtle continuous turbo engine hum that pitches up smoothly during Nitro
 *  - Delicate metallic coin shimmer (no 8-bit Mario bleeps!)
 *  - Deep sub-bass explosions with crackling debris & guardrail metallic scrape
 */
import { getLang } from '../config/i18n.js';

const SHIMMER_SCALE = [1760, 1975.5, 2093, 2349.3, 2637, 2959.9];

class AudioSynth {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.muted = localStorage.getItem('ie_muted') === '1';
    this.lastShotAt = 0;
    this.lastHitAt = 0;
    this.lastScrapeAt = 0;
    this.coinCombo = 0;
    this.lastCoinAt = 0;

    // Continuous smooth engine purr nodes
    this.engineOsc = null;
    this.engineOsc2 = null;
    this.engineGain = null;
    this.engineFilter = null;
    this.engineRunning = false;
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
    const len = Math.floor(this.ctx.sampleRate * 0.8);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buf;
  }

  unlock() { this._ensureCtx(); }

  setMuted(flag) {
    this.muted = Boolean(flag);
    localStorage.setItem('ie_muted', this.muted ? '1' : '0');
    if (this.muted) this.stopEngine();
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  startEngine() {
    if (this.muted || this.engineRunning) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    try {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.value = 54;
      osc2.frequency.value = 108;

      filt.type = 'lowpass';
      filt.frequency.value = 185;
      filt.Q.value = 1.4;

      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.026, ctx.currentTime + 0.35);

      osc1.connect(filt);
      osc2.connect(filt);
      filt.connect(gain);
      gain.connect(ctx.destination);
      osc1.start();
      osc2.start();

      this.engineOsc = osc1;
      this.engineOsc2 = osc2;
      this.engineFilter = filt;
      this.engineGain = gain;
      this.engineRunning = true;
    } catch { /* ignore */ }
  }

  updateEngine(nitroActive = false, speedFactor = 1.0) {
    if (!this.engineRunning || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const base = 52 * Math.min(1.6, speedFactor) * (nitroActive ? 1.55 : 1.0);
    this.engineOsc?.frequency.setTargetAtTime(base, now, 0.08);
    this.engineOsc2?.frequency.setTargetAtTime(base * 2.02, now, 0.08);
    this.engineFilter?.frequency.setTargetAtTime(nitroActive ? 420 : 185, now, 0.1);
    this.engineGain?.gain.setTargetAtTime(nitroActive ? 0.042 : 0.024, now, 0.1);
  }

  stopEngine() {
    if (!this.engineRunning) return;
    try {
      const now = this.ctx?.currentTime || 0;
      this.engineGain?.gain.setTargetAtTime(0.0001, now, 0.04);
      setTimeout(() => {
        try { this.engineOsc?.stop(); this.engineOsc2?.stop(); } catch { /* ignore */ }
        this.engineOsc = null; this.engineOsc2 = null;
        this.engineFilter = null; this.engineGain = null;
      }, 120);
    } catch { /* ignore */ }
    this.engineRunning = false;
  }

  _tone(f0, f1, dur, type = 'sine', peak = 0.06, delay = 0) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(22, f1), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  _noise(dur, freqStart, freqEnd, q, peak, delay = 0, filterType = 'bandpass') {
    const ctx = this._ensureCtx();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = ctx.createBiquadFilter();
    filt.type = filterType;
    filt.frequency.setValueAtTime(freqStart, now);
    filt.frequency.exponentialRampToValueAtTime(Math.max(60, freqEnd), now + dur);
    filt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  /**
   * Modern Tactical Gunfire — Crisp suppressed autocannon / energy pulse (ZERO Atari bloop!)
   */
  playShot(patternId = 1) {
    const now = performance.now();
    if (now - this.lastShotAt < 105) return;
    this.lastShotAt = now;
    const j = 0.92 + Math.random() * 0.16;
    const fam = Math.floor((patternId - 1) / 10);

    if (fam >= 4) {
      // Modern sci-fi plasma/laser snap
      this._noise(0.032, 3400 * j, 900 * j, 2.0, 0.022, 0, 'bandpass');
      this._tone(920 * j, 320 * j, 0.038, 'sine', 0.018);
    } else {
      // Modern suppressed ballistic autocannon (crisp air crack + tight low thump)
      this._noise(0.036, 2600 * j, 620 * j, 1.1, 0.030, 0, 'bandpass');
      this._tone(125 * j, 48 * j, 0.028, 'sine', 0.028);
    }
  }

  playSideShot() {
    // Sleek micro-missile whoosh
    const j = 0.94 + Math.random() * 0.12;
    this._noise(0.08, 2200 * j, 700 * j, 1.4, 0.026, 0, 'bandpass');
  }

  playHit() {
    const now = performance.now();
    if (now - this.lastHitAt < 65) return;
    this.lastHitAt = now;
    this._noise(0.026, 3200, 1400, 1.6, 0.020, 0, 'highpass');
  }

  playRicochet() {
    this._noise(0.04, 4200, 2200, 3.0, 0.022, 0, 'bandpass');
    this._tone(1850, 2400, 0.045, 'sine', 0.018);
  }

  playGuardrailScrape() {
    const now = performance.now();
    if (now - this.lastScrapeAt < 140) return;
    this.lastScrapeAt = now;
    this._noise(0.06, 3600, 1800, 2.4, 0.025, 0, 'highpass');
  }

  playNearMiss() {
    this._noise(0.11, 1400, 3200, 2.0, 0.04, 0, 'bandpass');
    this._tone(880, 1320, 0.10, 'sine', 0.035, 0.02);
  }

  playExplosion(large = false) {
    if (large) {
      this._noise(0.48, 820, 110, 0.75, 0.15, 0, 'lowpass');
      this._noise(0.28, 2400, 450, 1.2, 0.065, 0.03, 'bandpass');
      this._tone(96, 26, 0.42, 'sine', 0.16);
    } else {
      this._noise(0.22, 1100, 180, 0.85, 0.09, 0, 'lowpass');
      this._tone(110, 34, 0.17, 'sine', 0.09);
    }
  }

  /**
   * Crisp metallic coin shimmer — refined modern mobile game feel!
   */
  playCoin() {
    const now = performance.now();
    if (now - this.lastCoinAt < 850) this.coinCombo = Math.min(SHIMMER_SCALE.length - 1, this.coinCombo + 1);
    else this.coinCombo = 0;
    this.lastCoinAt = now;
    const f = SHIMMER_SCALE[this.coinCombo];
    this._tone(f, f * 1.01, 0.075, 'sine', 0.036);
    this._tone(f * 1.5, f * 1.51, 0.09, 'sine', 0.022, 0.028);
  }

  playNitro() {
    this._noise(0.35, 900, 3400, 1.3, 0.085, 0, 'bandpass');
    this._tone(140, 520, 0.28, 'sine', 0.075);
  }

  playUpgrade() {
    this._tone(659.25, 665, 0.09, 'sine', 0.055, 0);
    this._tone(987.77, 995, 0.11, 'sine', 0.055, 0.06);
    this._tone(1318.5, 1325, 0.16, 'sine', 0.065, 0.12);
  }

  playSalvage() {
    this._tone(880, 587, 0.10, 'sine', 0.05, 0);
    this._tone(1174, 1568, 0.14, 'sine', 0.055, 0.09);
  }

  playBossWarning() {
    for (let i = 0; i < 3; i++) {
      this._tone(160, 340, 0.20, 'sawtooth', 0.055, i * 0.25);
    }
  }

  playUltimate(type = 'orbital_missiles') {
    this._tone(95, 36, 0.48, 'sine', 0.15);
    this._noise(0.45, 1800, 260, 0.9, 0.12, 0.03, 'lowpass');
    if (type === 'emp_dome' || type === 'time_dilation') {
      this._tone(260, 1040, 0.32, 'sine', 0.07, 0);
      this._tone(780, 160, 0.45, 'sine', 0.06, 0.12);
    } else if (type === 'chain_lightning' || type === 'railgun_beam') {
      this._noise(0.32, 3400, 900, 2.2, 0.09, 0, 'bandpass');
    }
  }

  playReferralCelebration() {
    const notes = [880, 1108.7, 1318.5, 1760];
    notes.forEach((n, idx) => this._tone(n, n * 1.01, 0.18, 'sine', 0.055, idx * 0.065));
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
      if (commander.voiceProfile === 'robotic_decisive') { u.pitch = 0.68; u.rate = 1.10; }
      else if (commander.voiceProfile === 'cosmic_echo' || commander.voiceProfile === 'human_deep') { u.pitch = 0.80; u.rate = 0.94; }
      else { u.pitch = 0.96; u.rate = 1.02; }
      u.volume = 0.88;
      window.speechSynthesis.speak(u);
    } catch { /* safe fallback */ }
  }
}

export const audio = new AudioSynth();

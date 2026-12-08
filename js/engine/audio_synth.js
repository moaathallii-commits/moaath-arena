/**
 * Infinite Evolution — AAA Modern Audio & Dynamic Cyber-Synth Music Engine (v1.2.0)
 * Fixes Video 4 Audio Critique:
 *  - ZERO continuous electric sawtooth buzz!
 *  - Sleek procedural Cyber-Synth Bassline + Electronic Pulse Music during combat
 *    (intensifies automatically when Boss spawns, separate Music/SFX toggles!)
 *  - Quiet, refined tactical gunfire tick vs heavy cinema explosions & metallic coin shimmer
 *  - Smooth aerodynamic Turbo Whoosh on Nitro activation & sharp drifting
 */
import { getLang } from '../config/i18n.js';

const SHIMMER_SCALE = [1760, 1975.5, 2093, 2349.3, 2637, 2959.9, 3136];
// Driving minor pentatonic cyber-action bassline (Hz)
const BASS_NORMAL = [65.41, 65.41, 77.78, 65.41, 87.31, 77.78, 58.27, 65.41];
const BASS_BOSS   = [73.42, 73.42, 87.31, 98.00, 73.42, 110.0, 98.00, 87.31];

class AudioSynth {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.sfxEnabled = localStorage.getItem('ie_sfx') !== '0';
    this.musicEnabled = localStorage.getItem('ie_music') !== '0';
    this.lastShotAt = 0;
    this.lastHitAt = 0;
    this.lastScrapeAt = 0;
    this.coinCombo = 0;
    this.lastCoinAt = 0;

    // Dynamic Cyber-Synth Music Sequencer
    this.musicTimer = null;
    this.musicStep = 0;
    this.bossMusicMode = false;
  }

  _ensureCtx() {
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
    const len = Math.floor(this.ctx.sampleRate * 0.75);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buf;
  }

  unlock() { this._ensureCtx(); }

  setSfxEnabled(flag) {
    this.sfxEnabled = Boolean(flag);
    localStorage.setItem('ie_sfx', this.sfxEnabled ? '1' : '0');
  }

  setMusicEnabled(flag) {
    this.musicEnabled = Boolean(flag);
    localStorage.setItem('ie_music', this.musicEnabled ? '1' : '0');
    if (!this.musicEnabled) this.stopCombatMusic();
  }

  /* ---- DYNAMIC PROCEDURAL CYBER-SYNTH COMBAT MUSIC ---- */
  startCombatMusic(bossMode = false) {
    this.bossMusicMode = Boolean(bossMode);
    if (!this.musicEnabled) return;
    this._ensureCtx();
    if (this.musicTimer) return;
    this.musicStep = 0;
    const tickMs = () => (this.bossMusicMode ? 155 : 185);
    const scheduleNext = () => {
      if (!this.musicEnabled || !this.musicTimer) return;
      this._playMusicStep();
      this.musicTimer = setTimeout(scheduleNext, tickMs());
    };
    this.musicTimer = setTimeout(scheduleNext, 60);
  }

  setBossMusic(flag) {
    this.bossMusicMode = Boolean(flag);
  }

  stopCombatMusic() {
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    this.bossMusicMode = false;
  }

  _playMusicStep() {
    if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
    const step = this.musicStep++ % 16;
    const now = this.ctx.currentTime;
    const bassSeq = this.bossMusicMode ? BASS_BOSS : BASS_NORMAL;
    const freq = bassSeq[step % bassSeq.length];

    // 1. Warm filtered sub-synth bass pulse
    const osc = this.ctx.createOscillator();
    const filt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(this.bossMusicMode ? 360 : 260, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.042, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(filt); filt.connect(g); g.connect(this.ctx.destination);
    osc.start(now); osc.stop(now + 0.16);

    // 2. Crisp Kick Drum on beats 0, 4, 8, 12
    if (step % 4 === 0) {
      const kOsc = this.ctx.createOscillator();
      const kG = this.ctx.createGain();
      kOsc.type = 'sine';
      kOsc.frequency.setValueAtTime(118, now);
      kOsc.frequency.exponentialRampToValueAtTime(36, now + 0.09);
      kG.gain.setValueAtTime(0.065, now);
      kG.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      kOsc.connect(kG); kG.connect(this.ctx.destination);
      kOsc.start(now); kOsc.stop(now + 0.12);
    }

    // 3. Soft hi-hat shimmer on off-beats
    if (step % 2 === 1 && this.noiseBuffer) {
      this._noiseRaw(0.028, 7200, 5200, 1.8, this.bossMusicMode ? 0.016 : 0.011, 0, 'highpass');
    }

    // 4. Occasional sleek cyber arp glint
    if ((step === 2 || step === 10 || (this.bossMusicMode && step === 6)) ) {
      const arpFreq = freq * (this.bossMusicMode ? 6 : 4);
      this._toneRaw(arpFreq, arpFreq * 1.005, 0.09, 'sine', 0.014, 0);
    }
  }

  /* ---- LOW-LEVEL SYNTH HELPERS ---- */
  _toneRaw(f0, f1, dur, type = 'sine', peak = 0.05, delay = 0) {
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
    osc.connect(g); g.connect(ctx.destination);
    osc.start(now); osc.stop(now + dur + 0.02);
  }

  _noiseRaw(dur, f0, f1, q, peak, delay = 0, filterType = 'bandpass') {
    const ctx = this._ensureCtx();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = ctx.createBiquadFilter();
    filt.type = filterType;
    filt.frequency.setValueAtTime(f0, now);
    filt.frequency.exponentialRampToValueAtTime(Math.max(60, f1), now + dur);
    filt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filt); filt.connect(g); g.connect(ctx.destination);
    src.start(now); src.stop(now + dur + 0.02);
  }

  _tone(f0, f1, dur, type = 'sine', peak = 0.05, delay = 0) {
    if (!this.sfxEnabled) return;
    this._toneRaw(f0, f1, dur, type, peak, delay);
  }

  _noise(dur, f0, f1, q, peak, delay = 0, filterType = 'bandpass') {
    if (!this.sfxEnabled) return;
    this._noiseRaw(dur, f0, f1, q, peak, delay, filterType);
  }

  /* ---- AAA GAMEPLAY SFX ---- */
  playClick() {
    this._tone(740, 520, 0.032, 'sine', 0.032);
  }

  playShot(patternId = 1) {
    if (!this.sfxEnabled) return;
    const now = performance.now();
    if (now - this.lastShotAt < 115) return;
    this.lastShotAt = now;
    const j = 0.90 + Math.random() * 0.20;
    const fam = Math.floor((patternId - 1) / 10);
    if (fam >= 4) {
      // Soft high-tech pulse whisper
      this._noise(0.026, 3600 * j, 1200 * j, 2.0, 0.015, 0, 'bandpass');
      this._tone(860 * j, 340 * j, 0.032, 'sine', 0.012);
    } else {
      // Quiet suppressed tactical autocannon whisper (NEVER overpowers music/explosions!)
      this._noise(0.028, 2200 * j, 540 * j, 1.2, 0.018, 0, 'bandpass');
      this._tone(110 * j, 46 * j, 0.024, 'sine', 0.016);
    }
  }

  playSideShot() {
    if (!this.sfxEnabled) return;
    const j = 0.93 + Math.random() * 0.14;
    this._noise(0.07, 1900 * j, 620 * j, 1.4, 0.018, 0, 'bandpass');
  }

  playHit() {
    if (!this.sfxEnabled) return;
    const now = performance.now();
    if (now - this.lastHitAt < 70) return;
    this.lastHitAt = now;
    this._noise(0.024, 3400, 1500, 1.8, 0.018, 0, 'highpass');
  }

  playRicochet() {
    this._noise(0.035, 4400, 2400, 3.0, 0.020, 0, 'bandpass');
    this._tone(1900, 2450, 0.04, 'sine', 0.015);
  }

  playGuardrailScrape() {
    if (!this.sfxEnabled) return;
    const now = performance.now();
    if (now - this.lastScrapeAt < 160) return;
    this.lastScrapeAt = now;
    this._noise(0.055, 3600, 1900, 2.5, 0.022, 0, 'highpass');
  }

  playNearMiss() {
    this._noise(0.11, 1300, 3200, 1.8, 0.042, 0, 'bandpass');
    this._tone(920, 1380, 0.09, 'sine', 0.036, 0.02);
  }

  playCombo(comboCount = 2) {
    const f = 520 + Math.min(comboCount, 10) * 65;
    this._tone(f, f * 1.25, 0.10, 'triangle', 0.045);
  }

  playExplosion(large = false) {
    if (large) {
      this._noise(0.50, 780, 95, 0.75, 0.16, 0, 'lowpass');
      this._noise(0.28, 2200, 420, 1.1, 0.07, 0.03, 'bandpass');
      this._tone(92, 24, 0.44, 'sine', 0.17);
    } else {
      this._noise(0.22, 1050, 160, 0.85, 0.095, 0, 'lowpass');
      this._tone(108, 32, 0.18, 'sine', 0.10);
    }
  }

  playCoin() {
    if (!this.sfxEnabled) return;
    const now = performance.now();
    if (now - this.lastCoinAt < 900) this.coinCombo = Math.min(SHIMMER_SCALE.length - 1, this.coinCombo + 1);
    else this.coinCombo = 0;
    this.lastCoinAt = now;
    const f = SHIMMER_SCALE[this.coinCombo];
    this._tone(f, f * 1.01, 0.07, 'sine', 0.038);
    this._tone(f * 1.5, f * 1.51, 0.085, 'sine', 0.022, 0.026);
  }

  playCrateOpen() {
    this._tone(587.3, 880, 0.11, 'triangle', 0.065, 0);
    this._tone(880, 1318.5, 0.14, 'sine', 0.07, 0.07);
    this._tone(1318.5, 1760, 0.18, 'sine', 0.06, 0.14);
  }

  /**
   * Sleek aerodynamic Turbo Whoosh (ZERO electric buzzer!)
   */
  playNitro() {
    this._noise(0.42, 650, 3200, 1.1, 0.10, 0, 'bandpass');
    this._noise(0.32, 2400, 700, 0.8, 0.06, 0.14, 'lowpass');
    this._tone(110, 240, 0.24, 'sine', 0.06);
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
      this._tone(145, 310, 0.22, 'sawtooth', 0.06, i * 0.28);
      this._noise(0.18, 900, 300, 1.5, 0.035, i * 0.28, 'bandpass');
    }
  }

  playUltimate(type = 'orbital_missiles') {
    this._tone(92, 34, 0.50, 'sine', 0.16);
    this._noise(0.48, 1800, 240, 0.9, 0.13, 0.02, 'lowpass');
    if (type === 'emp_dome' || type === 'time_dilation') {
      this._tone(260, 1040, 0.34, 'sine', 0.075, 0);
      this._tone(780, 160, 0.45, 'triangle', 0.06, 0.12);
    } else if (type === 'chain_lightning' || type === 'railgun_beam') {
      this._noise(0.34, 3400, 900, 2.2, 0.095, 0, 'bandpass');
    }
  }

  playReferralCelebration() {
    const notes = [880, 1108.7, 1318.5, 1760];
    notes.forEach((n, idx) => this._tone(n, n * 1.01, 0.18, 'sine', 0.06, idx * 0.065));
  }

  speakCommander(commander) {
    if (!this.sfxEnabled || !commander || typeof window.speechSynthesis === 'undefined') return;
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

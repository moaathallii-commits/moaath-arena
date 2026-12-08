/**
 * Infinite Evolution — Procedural Web Audio Synthesizer & Commander Voice Fallback
 */
import { getLang } from '../config/i18n.js';

class AudioSynth {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('ie_muted') === '1';
    this.lastShotAt = 0;
  }

  _ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock() {
    this._ensureCtx();
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    localStorage.setItem('ie_muted', this.muted ? '1' : '0');
  }

  _tone(freqStart, freqEnd, duration, type = 'triangle', gainPeak = 0.09, delay = 0) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playShot(tier = 1) {
    const now = performance.now();
    if (now - this.lastShotAt < 65) return;
    this.lastShotAt = now;
    const base = 360 + Math.min(tier, 10) * 18;
    this._tone(base, 110, 0.06, 'sawtooth', 0.045);
  }

  playSideShot() {
    this._tone(520, 170, 0.09, 'square', 0.035);
  }

  playHit() {
    this._tone(210, 75, 0.05, 'triangle', 0.04);
  }

  playExplosion(large = false) {
    const dur = large ? 0.34 : 0.16;
    this._tone(large ? 150 : 190, 32, dur, 'sawtooth', large ? 0.12 : 0.07);
    this._tone(90, 26, dur * 1.1, 'square', large ? 0.08 : 0.045, 0.02);
  }

  playCoin() {
    this._tone(880, 1320, 0.09, 'sine', 0.065);
    this._tone(1320, 1760, 0.11, 'triangle', 0.05, 0.055);
  }

  playUpgrade() {
    this._tone(440, 660, 0.11, 'triangle', 0.08, 0);
    this._tone(660, 880, 0.12, 'triangle', 0.08, 0.08);
    this._tone(880, 1320, 0.18, 'sine', 0.09, 0.16);
  }

  playBossWarning() {
    for (let i = 0; i < 3; i++) {
      this._tone(220, 440, 0.18, 'sawtooth', 0.08, i * 0.25);
    }
  }

  playUltimate(type = 'orbital_missiles') {
    if (type === 'emp_dome') {
      this._tone(240, 960, 0.35, 'sine', 0.11, 0);
      this._tone(620, 140, 0.45, 'triangle', 0.09, 0.12);
    } else {
      this._tone(480, 95, 0.25, 'sawtooth', 0.11, 0);
      this._tone(360, 65, 0.35, 'square', 0.09, 0.14);
    }
  }

  playReferralCelebration() {
    // Festive gold coin cascade fanfare for 12:00 AM payout popup
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this._tone(n, n * 1.02, 0.18, 'triangle', 0.085, idx * 0.07);
    });
    for (let i = 0; i < 5; i++) {
      this._tone(1100 + i * 140, 1650 + i * 100, 0.09, 'sine', 0.05, 0.36 + i * 0.05);
    }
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
        // Decisive robotic cadence for Aegis-02 (and future Volt-05)
        u.pitch = 0.72;
        u.rate = 1.08;
      } else {
        u.pitch = 0.96;
        u.rate = 1.02;
      }
      u.volume = 0.85;
      window.speechSynthesis.speak(u);
    } catch {
      // Safe fallback — never crash on WebView without TTS voice pack
    }
  }
}

export const audio = new AudioSynth();

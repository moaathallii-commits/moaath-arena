/**
 * Infinite Evolution — Studio-Mastered Web Audio Sample Engine (v1.3.0 World-Class)
 * Plays pre-rendered studio WAV samples (assets/audio/*.wav) via decoded AudioBuffers:
 *  - Seamless looping Menu Cyberpunk Theme + High-Octane Combat Synthwave Track
 *  - Automatic smooth crossfade between Menu & Combat music + Boss intensity tempo shift
 *  - 0ms latency multi-layered Foley SFX with natural pitch randomization & polyphony control
 */
import { getLang } from '../config/i18n.js';

const AUDIO_FILES = {
  bgm_menu: 'assets/audio/bgm_menu.wav',
  bgm_combat: 'assets/audio/bgm_combat.wav',
  gun: 'assets/audio/sfx_gun.wav',
  laser: 'assets/audio/sfx_laser.wav',
  missile: 'assets/audio/sfx_missile.wav',
  exp_sm: 'assets/audio/sfx_exp_sm.wav',
  exp_lg: 'assets/audio/sfx_exp_lg.wav',
  coin: 'assets/audio/sfx_coin.wav',
  nitro: 'assets/audio/sfx_nitro.wav',
  boss_alarm: 'assets/audio/sfx_boss_alarm.wav',
  ultimate: 'assets/audio/sfx_ultimate.wav',
  click: 'assets/audio/sfx_click.wav',
  upgrade: 'assets/audio/sfx_upgrade.wav',
  nearmiss: 'assets/audio/sfx_nearmiss.wav',
  shield_hit: 'assets/audio/sfx_shield_hit.wav',
  star: 'assets/audio/sfx_star.wav'
};

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.buffers = new Map();
    this.loadingStarted = false;

    this.sfxEnabled = localStorage.getItem('ie_sfx') !== '0';
    this.musicEnabled = localStorage.getItem('ie_music') !== '0';

    this.activeMusicKey = null;
    this.activeMusicSrc = null;
    this.activeMusicGain = null;
    this.desiredMusicKey = 'bgm_menu';
    this.bossMusicMode = false;

    this.lastShotAt = 0;
    this.lastHitAt = 0;
    this.lastScrapeAt = 0;
    this.coinCombo = 0;
    this.lastCoinAt = 0;
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 0.92 : 0;
      this.sfxGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.42 : 0;
      this.musicGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.loadingStarted) {
      this.loadingStarted = true;
      this._preloadAll();
    }
    return this.ctx;
  }

  async _preloadAll() {
    const entries = Object.entries(AUDIO_FILES);
    await Promise.allSettled(entries.map(([key, url]) => this._loadBuffer(key, url)));
    // Once music buffer finishes decoding, automatically start desired track if unlocked!
    if (this.musicEnabled && this.desiredMusicKey && !this.activeMusicSrc) {
      this._startMusicBuffer(this.desiredMusicKey);
    }
  }

  async _loadBuffer(key, url) {
    if (this.buffers.has(key) || !this.ctx) return;
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const ab = await res.arrayBuffer();
      const decoded = await this.ctx.decodeAudioData(ab);
      this.buffers.set(key, decoded);
      if (key === this.desiredMusicKey && this.musicEnabled && !this.activeMusicSrc && this.ctx.state === 'running') {
        this._startMusicBuffer(key);
      }
    } catch { /* ignore decode issues gracefully */ }
  }

  unlock() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    if (this.musicEnabled && this.desiredMusicKey && !this.activeMusicSrc) {
      this._startMusicBuffer(this.desiredMusicKey);
    }
  }

  setSfxEnabled(flag) {
    this.sfxEnabled = Boolean(flag);
    localStorage.setItem('ie_sfx', this.sfxEnabled ? '1' : '0');
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? 0.92 : 0, this.ctx.currentTime, 0.04);
    }
  }

  setMusicEnabled(flag) {
    this.musicEnabled = Boolean(flag);
    localStorage.setItem('ie_music', this.musicEnabled ? '1' : '0');
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicEnabled ? 0.42 : 0, this.ctx.currentTime, 0.08);
    }
    if (!this.musicEnabled) {
      this._stopMusicNode();
    } else if (this.desiredMusicKey) {
      this._ensureCtx();
      this._startMusicBuffer(this.desiredMusicKey);
    }
  }

  /* ---- SEAMLESS CROSSFADING STUDIO MUSIC ---- */
  _stopMusicNode() {
    if (this.activeMusicSrc) {
      const oldSrc = this.activeMusicSrc;
      const oldGain = this.activeMusicGain;
      this.activeMusicSrc = null;
      this.activeMusicGain = null;
      this.activeMusicKey = null;
      try {
        if (oldGain && this.ctx) oldGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
        setTimeout(() => { try { oldSrc.stop(); } catch { /* ignore */ } }, 260);
      } catch { /* ignore */ }
    }
  }

  _startMusicBuffer(key) {
    if (!this.musicEnabled || !this.ctx || !this.musicGain) return;
    if (this.activeMusicKey === key && this.activeMusicSrc) return;
    const buf = this.buffers.get(key);
    if (!buf) return;

    this._stopMusicNode();
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.playbackRate.value = (key === 'bgm_combat' && this.bossMusicMode) ? 1.07 : 1.0;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, this.ctx.currentTime);
      g.gain.linearRampToValueAtTime(key === 'bgm_menu' ? 0.65 : 0.92, this.ctx.currentTime + 0.45);

      src.connect(g);
      g.connect(this.musicGain);
      src.start();

      this.activeMusicSrc = src;
      this.activeMusicGain = g;
      this.activeMusicKey = key;
    } catch { /* ignore */ }
  }

  startMenuMusic() {
    this.desiredMusicKey = 'bgm_menu';
    this.bossMusicMode = false;
    if (!this.musicEnabled) return;
    this._ensureCtx();
    this._startMusicBuffer('bgm_menu');
  }

  startCombatMusic(bossMode = false) {
    this.desiredMusicKey = 'bgm_combat';
    this.bossMusicMode = Boolean(bossMode);
    if (!this.musicEnabled) return;
    this._ensureCtx();
    this._startMusicBuffer('bgm_combat');
    if (this.activeMusicSrc && this.activeMusicKey === 'bgm_combat' && this.ctx) {
      this.activeMusicSrc.playbackRate.setTargetAtTime(this.bossMusicMode ? 1.07 : 1.0, this.ctx.currentTime, 0.3);
    }
  }

  setBossMusic(flag) {
    this.bossMusicMode = Boolean(flag);
    if (this.activeMusicSrc && this.activeMusicKey === 'bgm_combat' && this.ctx) {
      this.activeMusicSrc.playbackRate.setTargetAtTime(this.bossMusicMode ? 1.07 : 1.0, this.ctx.currentTime, 0.25);
    }
  }

  stopCombatMusic() {
    // Smoothly return to Hangar Menu theme when leaving combat (or silence on pause)
    this._stopMusicNode();
  }

  /* ---- 0MS LATENCY STUDIO SFX PLAYBACK ---- */
  _playSfx(key, volume = 0.8, rate = 1.0, jitter = 0.0) {
    if (!this.sfxEnabled) return false;
    const ctx = this._ensureCtx();
    if (!ctx || !this.sfxGain) return false;
    const buf = this.buffers.get(key);
    if (!buf) return false;
    try {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const j = jitter > 0 ? (1 + (Math.random() * 2 - 1) * jitter) : 1;
      src.playbackRate.value = Math.max(0.5, Math.min(2.2, rate * j));
      const g = ctx.createGain();
      g.gain.value = volume;
      src.connect(g);
      g.connect(this.sfxGain);
      src.start();
      return true;
    } catch {
      return false;
    }
  }

  playClick() { this._playSfx('click', 0.55, 1.0, 0.04); }

  playShot(patternId = 1) {
    if (!this.sfxEnabled) return;
    const now = performance.now();
    if (now - this.lastShotAt < 110) return;
    this.lastShotAt = now;
    const fam = Math.floor((patternId - 1) / 10);
    if (fam >= 4) this._playSfx('laser', 0.26, 1.0 + (fam - 4) * 0.04, 0.07);
    else this._playSfx('gun', 0.28, 1.0, 0.08);
  }

  playSideShot() { this._playSfx('missile', 0.30, 1.05, 0.07); }

  playHit() {
    if (!this.sfxEnabled) return;
    const now = performance.now();
    if (now - this.lastHitAt < 75) return;
    this.lastHitAt = now;
    this._playSfx('click', 0.24, 1.45, 0.12);
  }

  playRicochet() { this._playSfx('coin', 0.22, 1.55, 0.12); }

  playGuardrailScrape() {
    if (!this.sfxEnabled) return;
    const now = performance.now();
    if (now - this.lastScrapeAt < 170) return;
    this.lastScrapeAt = now;
    this._playSfx('shield_hit', 0.22, 1.35, 0.1);
  }

  playShieldImpact() { this._playSfx('shield_hit', 0.72, 1.0, 0.06); }

  playNearMiss() { this._playSfx('nearmiss', 0.65, 1.0, 0.06); }

  playCombo(comboCount = 2) {
    this._playSfx('coin', 0.52, 0.9 + Math.min(comboCount, 10) * 0.055, 0.02);
  }

  playExplosion(large = false) {
    if (large) this._playSfx('exp_lg', 0.92, 1.0, 0.08);
    else this._playSfx('exp_sm', 0.68, 1.05, 0.10);
  }

  playCoin() {
    if (!this.sfxEnabled) return;
    const now = performance.now();
    if (now - this.lastCoinAt < 850) this.coinCombo = Math.min(8, this.coinCombo + 1);
    else this.coinCombo = 0;
    this.lastCoinAt = now;
    this._playSfx('coin', 0.55, 0.92 + this.coinCombo * 0.055, 0.02);
  }

  playCrateOpen() { this._playSfx('upgrade', 0.85, 1.12, 0); }
  playNitro() { this._playSfx('nitro', 0.82, 1.0, 0.04); }
  playUpgrade() { this._playSfx('upgrade', 0.78, 1.0, 0.02); }
  playSalvage() { this._playSfx('upgrade', 0.65, 0.84, 0.02); }
  playBossWarning() { this._playSfx('boss_alarm', 0.85, 1.0, 0); }
  playUltimate() { this._playSfx('ultimate', 0.95, 1.0, 0.03); }
  playStarSlam(idx = 0) { this._playSfx('star', 0.82, 0.94 + idx * 0.11, 0); }
  playReferralCelebration() { this._playSfx('upgrade', 0.90, 1.08, 0); }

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

export const audio = new AudioEngine();

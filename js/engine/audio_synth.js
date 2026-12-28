/**
 * Infinite Evolution — AAA Mastered Studio Web Audio Engine (v2.2.2 #228)
 * Upgrades over v2.2.1:
 * - Monotonic Voice Request Sequencer (_voiceReqSeq): prevents async double-voice overlap completely!
 * - Automatic +170ms cue delay on Commander 'ult' voice so ultimate blast impact lands cleanly BEFORE speech!
 * - Fatigue-free rapid shooter mixing (ballistic autocannon sits neatly underneath voices & explosions!)
 * - Master DynamicsCompressorNode Limiter + Voice Priority Lock + Native Screen-Lock Auto-Suspend.
 */
import { getLang } from '../config/i18n.js';
import { assetStreamer } from '../core/asset_streamer.js';

const AUDIO_BASE_FILES = {
  bgm_menu:         ['assets/audio/bgm_menu.mp3'],
  bgm_combat:       ['assets/audio/bgm_combat.mp3'],
    bgm_boss:         ['assets/audio/bgm_boss.mp3',     'assets/audio/bgm_combat.mp3'],
  wpn_ballistic:    ['assets/audio/sfx_wpn_01_ballistic.mp3'],
  wpn_incendiary:   ['assets/audio/sfx_wpn_02_incendiary.mp3'],
  wpn_cryo:         ['assets/audio/sfx_wpn_03_cryo.mp3'],
  wpn_volt:         ['assets/audio/sfx_wpn_04_volt.mp3'],
  wpn_laser:        ['assets/audio/sfx_wpn_05_laser.mp3'],
  wpn_plasma:       ['assets/audio/sfx_wpn_06_plasma.mp3'],
  wpn_bio_acid:     ['assets/audio/sfx_wpn_07_bio_acid.mp3'],
  wpn_sonic:        ['assets/audio/sfx_wpn_08_sonic.mp3'],
  wpn_void:         ['assets/audio/sfx_wpn_09_void.mp3'],
  wpn_cosmic_omega: ['assets/audio/sfx_wpn_10_cosmic_omega.mp3'],
  wpn_flame_loop:   ['assets/audio/sfx_wpn_flame_loop.mp3', 'assets/audio/sfx_wpn_02_incendiary.mp3'],
  wpn_side_missile: ['assets/audio/sfx_wpn_side_missile.mp3', 'assets/audio/sfx_missile.mp3'],
  wpn_solar_saw:    ['assets/audio/sfx_wpn_solar_saw.mp3', 'assets/audio/sfx_wpn_02_incendiary.mp3'],
  wpn_neon_slicer:  ['assets/audio/sfx_wpn_neon_slicer.mp3', 'assets/audio/sfx_wpn_04_volt.mp3'],
  wpn_drone_pulse:  ['assets/audio/sfx_wpn_drone_pulse.mp3', 'assets/audio/sfx_wpn_05_laser.mp3'],
  imp_metal:        ['assets/audio/sfx_imp_metal.mp3', 'assets/audio/sfx_hit.mp3'],
  imp_cryo:         ['assets/audio/sfx_imp_cryo.mp3', 'assets/audio/sfx_hit.mp3'],
  imp_magma:        ['assets/audio/sfx_imp_magma.mp3', 'assets/audio/sfx_hit.mp3'],
  imp_volt:         ['assets/audio/sfx_imp_volt.mp3', 'assets/audio/sfx_hit.mp3'],
  imp_acid:         ['assets/audio/sfx_imp_acid.mp3', 'assets/audio/sfx_hit.mp3'],
  imp_plasma:       ['assets/audio/sfx_imp_plasma.mp3', 'assets/audio/sfx_hit.mp3'],
  imp_void:         ['assets/audio/sfx_imp_void.mp3', 'assets/audio/sfx_hit.mp3'],
  imp_crit:         ['assets/audio/sfx_imp_crit.mp3', 'assets/audio/sfx_hit.mp3'],
  eng_std:          ['assets/audio/sfx_engine_std.mp3'],
  eng_vip:          ['assets/audio/sfx_engine_vip.mp3'],
  eng_leg:          ['assets/audio/sfx_engine_leg.mp3'],
  missile:          ['assets/audio/sfx_missile.mp3'],
  exp_sm:           ['assets/audio/sfx_exp_sm.mp3'],
  exp_lg:           ['assets/audio/sfx_exp_lg.mp3'],
  hit:              ['assets/audio/sfx_hit.mp3'],
  coin:             ['assets/audio/sfx_coin.mp3'],
  nitro:            ['assets/audio/sfx_nitro.mp3'],
  overcharge:       ['assets/audio/sfx_overcharge.mp3'],
  boss_alarm:       ['assets/audio/sfx_boss_alarm.mp3'],
  ultimate:         ['assets/audio/sfx_ultimate.mp3'],
  click:            ['assets/audio/sfx_click.mp3'],
  upgrade:          ['assets/audio/sfx_upgrade.mp3'],
  nearmiss:         ['assets/audio/sfx_nearmiss.mp3'],
  shield_hit:       ['assets/audio/sfx_shield_hit.mp3'],
  star:             ['assets/audio/sfx_star.mp3']
};

const FAMILY_BY_INDEX = [
  'ballistic', 'incendiary', 'cryo', 'volt', 'laser',
  'plasma', 'bio_acid', 'sonic', 'void', 'cosmic_omega'
];

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterComp = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.voiceGain = null;
    this.engineGain = null;

    this.buffers = new Map();
    this.voiceCache = new Map();
    this.voiceMissing = new Set();
    this.loadingStarted = false;

    this.sfxEnabled = localStorage.getItem('ie_sfx') !== '0';
    this.musicEnabled = localStorage.getItem('ie_music') !== '0';
    this.radioEnabled = localStorage.getItem('ie_radio') !== '0';
    this._lastImpactAt = 0; this._lastDroneShotAt = 0; this._lastLowShieldRadioAt = 0; this._lastRadioAt = 0;

    this.activeMusicKey = null;
    this.activeMusicSrc = null;
    this.activeMusicGain = null;
    this.desiredMusicKey = 'bgm_menu';
    this.bossMusicMode = false;
    this.musicFilter = null;
    this.intensityTier = 0;
    this._lowHpPulseCd = 0;
    this._rhythmPulseCd = 0;
    this._rhythmStep = 0;

    this.engineSrc = null;
    this.engineTier = null;
    this.activeVoiceSrc = null;
    this.voiceDuckTimer = null;
    this.voiceDelayTimer = null;
    this.voicePriorityUntil = 0;
    this._voiceActiveUntil = 0;
    this._queuedVoice = null;
    this._voiceReqSeq = 0;

    this.appInBackground = false;
    this.lastShotAt = 0;
    this.lastHitAt = 0;
    this.lastScrapeAt = 0;
    this.lastVoiceAt = 0;
    this.lastAnnouncerAt = 0;
    this.coinCombo = 0;
    this.lastCoinAt = 0;

    this._bindAppLifecycle();
  
    this._v542LoopStateInited = true;
    this.laserSrc = null; this.laserGain = null; this._laserStopTimer = null; this._lastLaserPulseAt = 0; this._lastLaserHitAt = 0;
    this.flameSrc = null; this.flameGain = null; this._flameStopTimer = null; this._lastFlamePulseAt = 0;
  }

  _bindAppLifecycle() {
    const goBackground = () => this.suspendAll();
    const goForeground = () => this.resumeAll();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) goBackground();
      else goForeground();
    });
    window.addEventListener('pagehide', goBackground);
    window.addEventListener('blur', goBackground);
    window.addEventListener('focus', goForeground);
    window.addEventListener('pageshow', goForeground);

    const attachCapApp = () => {
      const capApp = window.Capacitor?.Plugins?.App;
      if (capApp?.addListener) {
        capApp.addListener('appStateChange', (state) => {
          if (state && state.isActive === false) goBackground();
          else goForeground();
        });
        capApp.addListener('pause', goBackground);
        capApp.addListener('resume', goForeground);
        return true;
      }
      return false;
    };
    if (!attachCapApp()) {
      window.addEventListener('DOMContentLoaded', () => attachCapApp(), { once: true });
    }
  }

  suspendAll() {
    this.stopLaserBeam?.(true); this.stopFlameStream?.(true);
    this.appInBackground = true;
    try {
      if (typeof window.speechSynthesis !== 'undefined') window.speechSynthesis.cancel();
    } catch { /* ignore */ }
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  resumeAll() {
    if (document.hidden) return;
    this.appInBackground = false;
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _ensureCtx() {
    if (this.appInBackground || document.hidden) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();

      this.masterComp = this.ctx.createDynamicsCompressor();
      this.masterComp.threshold.value = -10;
      this.masterComp.knee.value = 14;
      this.masterComp.ratio.value = 6;
      this.masterComp.attack.value = 0.004;
      this.masterComp.release.value = 0.14;
      this.masterComp.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 0.84 : 0;
      this.sfxGain.connect(this.masterComp);

      this.voiceGain = this.ctx.createGain();
      this.voiceGain.gain.value = this.sfxEnabled ? 1.12 : 0;
      this.voiceGain.connect(this.masterComp);

      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = this.sfxEnabled ? 0.14 : 0;
      this.engineGain.connect(this.masterComp);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.30 : 0;
      this.musicFilter = this.ctx.createBiquadFilter();
      this.musicFilter.type = 'lowpass';
      this.musicFilter.frequency.value = 18500;
      this.musicFilter.Q.value = 0.7;
      this.musicGain.connect(this.musicFilter);
      this.musicFilter.connect(this.masterComp);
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
    const entries = Object.entries(AUDIO_BASE_FILES);
    await Promise.allSettled(entries.map(([key, urls]) => this._loadBufferWithFallback(key, urls)));
    if (!this.appInBackground && this.musicEnabled && this.desiredMusicKey && !this.activeMusicSrc) {
      this._startMusicBuffer(this.desiredMusicKey);
    }
  }

  async _loadBufferWithFallback(key, urls) {
    if (this.buffers.has(key) || !this.ctx) return;
    for (const url of urls) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const ab = await res.arrayBuffer();
        const decoded = await this.ctx.decodeAudioData(ab);
        this.buffers.set(key, decoded);
        if (!this.appInBackground && key === this.desiredMusicKey && this.musicEnabled && !this.activeMusicSrc && this.ctx.state === 'running') {
          this._startMusicBuffer(key);
        }
        return;
      } catch {
        // Try next URL
      }
    }
  }

  unlock() {
    this.appInBackground = false;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    if (this.musicEnabled && this.desiredMusicKey && !this.activeMusicSrc) {
      this._startMusicBuffer(this.desiredMusicKey);
    }
  }

  setSfxEnabled(flag) {
    this.sfxEnabled = Boolean(flag);
    localStorage.setItem('ie_sfx', this.sfxEnabled ? '1' : '0');
    if (this.ctx) {
      const t = this.ctx.currentTime;
      this.sfxGain?.gain.setTargetAtTime(this.sfxEnabled ? 0.84 : 0, t, 0.04);
      this.voiceGain?.gain.setTargetAtTime(this.sfxEnabled ? 1.12 : 0, t, 0.04);
      this.engineGain?.gain.setTargetAtTime(this.sfxEnabled ? 0.14 : 0, t, 0.04);
    }
    if (!this.sfxEnabled) {
      this._stopVoiceNode();
      this.stopEngine();
    }
  
    if (!this.sfxEnabled) { this.stopLaserBeam?.(true); this.stopFlameStream?.(true); }
  }

  setRadioEnabled(flag) {
    this.radioEnabled = Boolean(flag);
    try { localStorage.setItem('ie_radio', this.radioEnabled ? '1' : '0'); } catch {}
    if (!this.radioEnabled) this.stopVoice();
    else this._playRadioSquelch(false);
  }

  _playRadioSquelch(end = false) {
    if (!this.sfxEnabled || !this.radioEnabled || this.appInBackground || !this.ctx || !this.sfxGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(end ? 1180 : 1580, now);
      osc.frequency.exponentialRampToValueAtTime(end ? 860 : 2120, now + 0.036);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.048);
    } catch {}
  }

  _ensureNoiseBuffer() {
    if (this._noiseBuf || !this.ctx) return this._noiseBuf;
    const len = Math.floor(this.ctx.sampleRate * 0.25);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this._noiseBuf = buf;
    return buf;
  }

  _hashStr(str = '') {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  _resolveImpactFamily(hint = '', weaponId = '') {
    const h = `${hint || ''} ${weaponId || ''}`.toLowerCase();
    if (h.includes('magma') || h.includes('phoenix') || h.includes('solar') || h.includes('flame') || h.includes('incendiary') || h.includes('fire') || h.includes('wpn_pri_myth_05') || h.includes('wpn_side_myth_02') || h.includes('drn_myth_04')) return 'incendiary';
    if (h.includes('cryo') || h.includes('frost') || h.includes('ice') || h.includes('wpn_pri_myth_01') || h.includes('wpn_side_myth_04') || h.includes('drn_myth_02')) return 'cryo';
    if (h.includes('acid') || h.includes('bio') || h.includes('venom') || h.includes('wpn_pri_myth_04')) return 'bio_acid';
    if (h.includes('void') || h.includes('quantum') || h.includes('blackhole') || h.includes('gravity') || h.includes('wpn_pri_myth_02') || h.includes('wpn_side_myth_05')) return 'void';
    if (h.includes('omega') || h.includes('cosmic') || h.includes('nebula') || h.includes('titan') || h.includes('drn_myth_05')) return 'cosmic_omega';
    if (h.includes('volt') || h.includes('rail') || h.includes('neon') || h.includes('lightning') || h.includes('arc') || h.includes('cluster') || h.includes('wpn_pri_myth_03') || h.includes('wpn_side_myth_01') || h.includes('wpn_side_myth_03') || h.includes('drn_myth_01')) return 'volt';
    if (h.includes('plasma') || h.includes('drn_myth_03')) return 'plasma';
    if (h.includes('laser') || h.includes('beam')) return 'laser';
    if (h.includes('sonic') || h.includes('wave')) return 'sonic';
    return 'ballistic';
  }

  /** v5.3.1 Pure AAA Studio Sample Player (Zero Synth Oscillators — Natural EQ Nuance Only) */
  /** v5.4.2 Seamless Continuous Sci-Fi Laser Beam Loop (Zero Clicking/Ticking!) */
  pulseLaserBeam(volume = 0.62, holdMs = 320, rate = 1.0) {
    if (!this.sfxEnabled || this.appInBackground || !this.ctx || !this.sfxGain) return;
    const buf = this.buffers.get('wpn_laser');
    if (!buf) return;
    const tNow = performance.now();
    const now = this.ctx.currentTime;
    const targetVol = Math.max(0.08, Math.min(0.92, volume));
    const targetRate = Math.max(0.75, Math.min(1.28, rate));

    if (!this.laserSrc) {
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.playbackRate.value = targetRate;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.setTargetAtTime(targetVol, now, 0.032);
        src.connect(g);
        g.connect(this.sfxGain);
        src.start(0);
        this.laserSrc = src;
        this.laserGain = g;
      } catch {
        return;
      }
    } else if (tNow - (this._lastLaserPulseAt || 0) >= 55) {
      try {
        this.laserSrc.playbackRate.setTargetAtTime(targetRate, now, 0.05);
        this.laserGain?.gain.setTargetAtTime(targetVol, now, 0.035);
      } catch {}
    }
    if (tNow - (this._lastLaserPulseAt || 0) >= 55 || !this._laserStopTimer) {
      this._lastLaserPulseAt = tNow;
      if (this._laserStopTimer) clearTimeout(this._laserStopTimer);
      this._laserStopTimer = setTimeout(() => this.stopLaserBeam(false), Math.max(150, holdMs));
    }
  }

  stopLaserBeam(immediate = false) {
    if (this._laserStopTimer) {
      clearTimeout(this._laserStopTimer);
      this._laserStopTimer = null;
    }
    const src = this.laserSrc;
    const g = this.laserGain;
    this.laserSrc = null;
    this.laserGain = null;
    if (!src) return;
    try {
      if (!immediate && this.ctx && g) {
        const now = this.ctx.currentTime;
        g.gain.cancelScheduledValues(now);
        g.gain.setTargetAtTime(0.0001, now, 0.028);
        setTimeout(() => { try { src.stop(); src.disconnect(); g.disconnect(); } catch {} }, 130);
      } else {
        src.stop();
        src.disconnect();
        g?.disconnect();
      }
    } catch {}
  }

  /** v5.4.2 Seamless Continuous Roaring Flamethrower Loop (High Clarity on Phone Speakers) */
  pulseFlameStream(volume = 0.84, holdMs = 320, rate = 1.0) {
    if (!this.sfxEnabled || this.appInBackground || !this.ctx || !this.sfxGain) return;
    const buf = this.buffers.get('wpn_flame_loop') || this.buffers.get('wpn_incendiary');
    if (!buf) return;
    const tNow = performance.now();
    const now = this.ctx.currentTime;
    const targetVol = Math.max(0.10, Math.min(1.05, volume));
    const targetRate = Math.max(0.84, Math.min(1.18, rate));

    if (!this.flameSrc) {
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.playbackRate.value = targetRate;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.setTargetAtTime(targetVol, now, 0.038);
        src.connect(g);
        g.connect(this.sfxGain);
        src.start(0);
        this.flameSrc = src;
        this.flameGain = g;
      } catch {
        return;
      }
    } else if (tNow - (this._lastFlamePulseAt || 0) >= 55) {
      try {
        this.flameSrc.playbackRate.setTargetAtTime(targetRate, now, 0.06);
        this.flameGain?.gain.setTargetAtTime(targetVol, now, 0.04);
      } catch {}
    }
    if (tNow - (this._lastFlamePulseAt || 0) >= 55 || !this._flameStopTimer) {
      this._lastFlamePulseAt = tNow;
      if (this._flameStopTimer) clearTimeout(this._flameStopTimer);
      this._flameStopTimer = setTimeout(() => this.stopFlameStream(false), Math.max(160, holdMs));
    }
  }

  stopFlameStream(immediate = false) {
    if (this._flameStopTimer) {
      clearTimeout(this._flameStopTimer);
      this._flameStopTimer = null;
    }
    const src = this.flameSrc;
    const g = this.flameGain;
    this.flameSrc = null;
    this.flameGain = null;
    if (!src) return;
    try {
      if (!immediate && this.ctx && g) {
        const now = this.ctx.currentTime;
        g.gain.cancelScheduledValues(now);
        g.gain.setTargetAtTime(0.0001, now, 0.036);
        setTimeout(() => { try { src.stop(); src.disconnect(); g.disconnect(); } catch {} }, 150);
      } else {
        src.stop();
        src.disconnect();
        g?.disconnect();
      }
    } catch {}
  }

  _playStudioSfx(key, { volume = 0.55, rate = 1.0, jitter = 0.03, eqFreq = 0, eqGainDb = 0 } = {}) {
    if (!this.sfxEnabled || this.appInBackground || !this.ctx || !this.sfxGain) return false;
    const buf = this.buffers.get(key);
    if (!buf) return false;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const r = Math.max(0.65, Math.min(1.45, rate * (1 + (Math.random() * 2 - 1) * jitter)));
      src.playbackRate.value = r;
      const g = this.ctx.createGain();
      g.gain.value = Math.max(0, Math.min(1.15, volume));
      if (eqFreq > 0 && Math.abs(eqGainDb) >= 0.5) {
        const eq = this.ctx.createBiquadFilter();
        eq.type = 'peaking';
        eq.frequency.value = eqFreq;
        eq.Q.value = 1.1;
        eq.gain.value = eqGainDb;
        src.connect(eq);
        eq.connect(g);
      } else {
        src.connect(g);
      }
      g.connect(this.sfxGain);
      src.start(0);
      return true;
    } catch {
      return false;
    }
  }

  _familyFromPatternId(patternId = 0) {
    const pid = Number(patternId || 0);
    if (pid >= 1 && pid <= 10) return 'ballistic';
    if (pid >= 11 && pid <= 20) return 'incendiary';
    if (pid >= 21 && pid <= 30) return 'cryo';
    if (pid >= 31 && pid <= 40) return 'volt';
    if (pid >= 41 && pid <= 50) return 'laser';
    if (pid >= 51 && pid <= 60) return 'plasma';
    if (pid >= 61 && pid <= 70) return 'bio_acid';
    if (pid >= 71 && pid <= 80) return 'sonic';
    if (pid >= 81 && pid <= 90) return 'void';
    if (pid >= 91 && pid <= 100) return 'cosmic_omega';
    return '';
  }

  _resolveWeaponFireStem(weaponId = '', fam = '', slot = 'primary', variant = '', patternId = 0) {
    const id = String(weaponId || '').toLowerCase();
    const v = String(variant || '').toLowerCase();
    // Explicit runtime element override (e.g. flamethrower stream or Cryo-Magma dual volley)
    if (v === 'flame' || v === 'magma') return 'wpn_incendiary';
    if (v === 'cryo') return 'wpn_cryo';
    if (v === 'laser') return 'wpn_laser';

    // Exact Sovereign custom-weapon acoustic signatures
    if (id === 'wpn_pri_myth_01') return 'wpn_cryo';
    if (id === 'wpn_pri_myth_05' || id === 'wpn_side_myth_02') return 'wpn_solar_saw';
    if (id === 'wpn_side_myth_03') return 'wpn_neon_slicer';
    if (id === 'wpn_pri_myth_02' || id === 'wpn_side_myth_05') return 'wpn_void';
    if (id === 'wpn_pri_myth_03' || id === 'wpn_side_myth_01') return 'wpn_volt';
    if (id === 'wpn_pri_myth_04') return 'wpn_bio_acid';
    if (id === 'wpn_side_myth_04') return 'wpn_cryo';
    if (id === 'drn_myth_03') return 'wpn_laser'; // درون ليزر السديم!

    // Trust explicit weapon profile family FIRST, then patternId bucket (1..100)!
    const validFams = new Set(['ballistic', 'incendiary', 'cryo', 'volt', 'laser', 'plasma', 'bio_acid', 'sonic', 'void', 'cosmic_omega']);
    const cleanFam = validFams.has(String(fam || '').toLowerCase())
      ? String(fam).toLowerCase()
      : (this._familyFromPatternId(patternId) || this._resolveImpactFamily(fam, id));

    if (slot === 'drone') {
      if (cleanFam && cleanFam !== 'ballistic' && this.buffers.has(`wpn_${cleanFam}`)) return `wpn_${cleanFam}`;
      return 'wpn_drone_pulse';
    }
    if (slot === 'side') {
      if (cleanFam && cleanFam !== 'ballistic' && this.buffers.has(`wpn_${cleanFam}`)) return `wpn_${cleanFam}`;
      return 'wpn_side_missile';
    }
    const cand = `wpn_${cleanFam || 'ballistic'}`;
    return this.buffers.has(cand) ? cand : 'wpn_ballistic';
  }

  _playUniqueWeaponFireDSP() {
    // v5.3.1: Purged raw synth oscillators — replaced by pure studio sample playback.
  }

  playProjectileImpact(familyHint = 'ballistic', { armored = false, boss = false, crit = false, weaponId = '', beamHit = false, slot = '' } = {}) {
    if (!this.sfxEnabled || this.appInBackground) return;
    const tNow = performance.now();
    const fam = this._resolveImpactFamily(familyHint, weaponId);

    // v5.4.2 ZERO LASER MACHINE-GUN RATTLE:
    // While continuous laser hits enemies, NEVER spam percussive imp_metal/imp_crit every 58ms!
    const isBeamTick = Boolean(beamHit || fam === 'laser' || (this.laserSrc && slot !== 'side' && slot !== 'drone'));
    if (isBeamTick) {
      if (tNow - (this._lastLaserHitAt || 0) < 280) return;
      this._lastLaserHitAt = tNow;
      this._playStudioSfx('imp_plasma', { volume: boss ? 0.20 : 0.14, rate: 1.18, jitter: 0.05 });
      return;
    }

    const minGap = fam === 'incendiary' ? 92 : (fam === 'cryo' ? 78 : 64);
    if (tNow - (this._lastImpactAt || 0) < minGap) return;
    this._lastImpactAt = tNow;
    const impMap = {
      cryo: 'imp_cryo',
      incendiary: 'imp_magma',
      volt: 'imp_volt',
      bio_acid: 'imp_acid',
      plasma: 'imp_plasma',
      sonic: 'imp_plasma',
      void: 'imp_void',
      cosmic_omega: 'imp_void',
      ballistic: 'imp_metal'
    };
    const stem = impMap[fam] || 'imp_metal';
    const baseVol = stem === 'imp_magma' ? 0.58 : (stem === 'imp_cryo' ? 0.34 : (stem === 'imp_acid' ? 0.40 : 0.34));
    const vol = (boss ? baseVol + 0.08 : baseVol) * (crit ? 1.12 : 1.0);
    const rate = boss ? 0.94 : 1.02;
    if (!this._playStudioSfx(stem, { volume: vol, rate, jitter: 0.06 })) {
      this._playSfx('hit', 0.24, rate, 0.06);
    }
    if (crit) {
      this._playStudioSfx('imp_crit', { volume: 0.32, rate: 1.04, jitter: 0.04 });
    } else if ((boss || armored) && stem !== 'imp_metal' && stem !== 'imp_magma') {
      this._playStudioSfx('imp_metal', { volume: 0.18, rate: 0.90, jitter: 0.05 });
    }
  }

  previewWeaponAudio(weaponId = '', fam = 'ballistic', slot = 'primary') {
    this.unlock();
    if (weaponId === 'wpn_pri_myth_01') {
      this.playShot(1, 'cryo', 'balanced', 1, weaponId, 'cryo');
      setTimeout(() => this.playProjectileImpact('cryo', { weaponId, crit: true }), 200);
      setTimeout(() => this.playShot(1, 'incendiary', 'balanced', 1, weaponId, 'magma'), 520);
      setTimeout(() => this.playProjectileImpact('incendiary', { weaponId, crit: true }), 740);
      return;
    }
    if (fam === 'laser' || weaponId === 'drn_myth_03') {
      this.pulseLaserBeam(0.62, 850, 1.0);
      return;
    }
    if (slot === 'side') this.playSideShot(weaponId, fam);
    else if (slot === 'drone') this.playDroneShot(weaponId, fam);
    else this.playShot(1, fam, 'balanced', 1, weaponId);
    setTimeout(() => this.playProjectileImpact(fam, { weaponId, crit: true, slot }), 210);
  }

  playDroneShot(weaponId = '', familyId = 'volt') {
    if (!this.sfxEnabled || this.appInBackground) return;
    const tNow = performance.now();
    if (tNow - (this._lastDroneShotAt || 0) < 140) return;
    this._lastDroneShotAt = tNow;
    const idSeed = weaponId || 'drn_std';
    const stem = this._resolveWeaponFireStem(idSeed, familyId, 'drone');
    if (stem === 'wpn_laser') {
      this.pulseLaserBeam(0.28, 220, 1.14);
      return;
    }
    const h = this._hashStr(idSeed);
    const rate = (stem === 'wpn_drone_pulse' ? 0.96 : 1.10) + ((h % 10) / 100);
    this._playStudioSfx(stem, { volume: 0.27, rate, jitter: 0.04 });
  }

  setMusicEnabled(flag) {
    this.musicEnabled = Boolean(flag);
    localStorage.setItem('ie_music', this.musicEnabled ? '1' : '0');
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicEnabled ? 0.30 : 0, this.ctx.currentTime, 0.08);
    }
    if (!this.musicEnabled) {
      this._stopMusicNode();
    } else if (this.desiredMusicKey && !this.appInBackground) {
      this._ensureCtx();
      this._startMusicBuffer(this.desiredMusicKey);
    }
  }

  _duckMusic(durationSec = 2.0) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.musicEnabled && this.musicGain) {
      this.musicGain.gain.setTargetAtTime(0.11, now, 0.05);
    }
    if (this.sfxEnabled && this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(0.56, now, 0.05);
    }
    if (this.voiceDuckTimer) clearTimeout(this.voiceDuckTimer);
    this.voiceDuckTimer = setTimeout(() => {
      if (!this.ctx) return;
      const tEnd = this.ctx.currentTime;
      if (this.musicEnabled && this.musicGain) {
        this.musicGain.gain.setTargetAtTime(0.30, tEnd, 0.25);
      }
      if (this.sfxEnabled && this.sfxGain) {
        this.sfxGain.gain.setTargetAtTime(0.84, tEnd, 0.22);
      }
    }, Math.max(450, Math.round(durationSec * 1000)));
  }

  _stopMusicNode() {
    if (this.activeMusicSrc) {
      const oldSrc = this.activeMusicSrc;
      const oldGain = this.activeMusicGain;
      this.activeMusicSrc = null;
      this.activeMusicGain = null;
      this.activeMusicKey = null;
      try {
        if (oldGain && this.ctx) oldGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
        setTimeout(() => { try { oldSrc.stop(); } catch { /* ignore */ } }, 240);
      } catch { /* ignore */ }
    }
  }

  _startMusicBuffer(key) {
    if (this.appInBackground || !this.musicEnabled || !this.ctx || !this.musicGain) return;
    if (this.activeMusicKey === key && this.activeMusicSrc) return;
    const buf = this.buffers.get(key);
    if (!buf) return;

    this._stopMusicNode();
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.playbackRate.value = (key === 'bgm_combat' && this.bossMusicMode) ? 1.06 : 1.0;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, this.ctx.currentTime);
      g.gain.linearRampToValueAtTime(key === 'bgm_menu' ? 0.72 : 0.86, this.ctx.currentTime + 0.5);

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
    this.stopEngine();
    if (!this.musicEnabled || this.appInBackground) return;
    this._ensureCtx();
    this._startMusicBuffer('bgm_menu');
  }

  startCombatMusic(bossMode = false) {
    this.desiredMusicKey = 'bgm_combat';
    this.bossMusicMode = Boolean(bossMode);
    if (!this.musicEnabled || this.appInBackground) return;
    this._ensureCtx();
    this._startMusicBuffer('bgm_combat');
    if (this.activeMusicSrc && this.activeMusicKey === 'bgm_combat' && this.ctx) {
      this.activeMusicSrc.playbackRate.setTargetAtTime(this.bossMusicMode ? 1.06 : 1.0, this.ctx.currentTime, 0.3);
    }
  }

  setBossMusic(flag) {
    this.bossMusicMode = Boolean(flag);
    if (this.bossMusicMode && this.buffers.has('bgm_boss') && this.activeMusicKey !== 'bgm_boss') {
      this.desiredMusicKey = 'bgm_boss';
      this._startMusicBuffer(this.buffers.has('bgm_boss') ? 'bgm_boss' : 'bgm_combat');
      return;
    }
    if (this.activeMusicSrc && this.activeMusicKey === 'bgm_combat' && this.ctx) {
      this.activeMusicSrc.playbackRate.setTargetAtTime(this.bossMusicMode ? 1.06 : 1.0, this.ctx.currentTime, 0.25);
    }
  }

  setBossPhase(phaseNum = 1) {
    if (phaseNum >= 2 && this._lastBossPhaseNotified !== phaseNum) { this._lastBossPhaseNotified = phaseNum; this._playBossPhaseStinger(phaseNum); }
    if (phaseNum <= 1) this._lastBossPhaseNotified = 1;
    this.bossPhaseAudio = Math.max(1, Math.min(3, Math.floor(Number(phaseNum) || 1)));
    if (this.activeMusicSrc && this.ctx && this.activeMusicKey && this.activeMusicKey !== 'bgm_menu') {
      const rate = this.bossPhaseAudio >= 3 ? 1.14 : (this.bossPhaseAudio === 2 ? 1.09 : 1.04);
      this.activeMusicSrc.playbackRate.setTargetAtTime(rate, this.ctx.currentTime, 0.25);
    }
  }

  playTurretBreak() {
    this.playExplosion(true);
    if (!this.sfxEnabled || this.appInBackground || !this.ctx || !this.sfxGain) return;
    try {
      const now = this.ctx.currentTime;
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = 'sawtooth';
      sub.frequency.setValueAtTime(165, now);
      sub.frequency.exponentialRampToValueAtTime(38, now + 0.34);
      sg.gain.setValueAtTime(0.001, now);
      sg.gain.linearRampToValueAtTime(0.24, now + 0.015);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      sub.connect(sg); sg.connect(this.sfxGain);
      sub.start(now); sub.stop(now + 0.38);

      const clank = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      clank.type = 'triangle';
      clank.frequency.setValueAtTime(1420, now + 0.02);
      clank.frequency.exponentialRampToValueAtTime(320, now + 0.19);
      cg.gain.setValueAtTime(0.001, now + 0.02);
      cg.gain.linearRampToValueAtTime(0.14, now + 0.03);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
      clank.connect(cg); cg.connect(this.sfxGain);
      clank.start(now + 0.02); clank.stop(now + 0.22);
    } catch {}
  }

  stopCombatMusic() {
    this._stopMusicNode();
    this.stopEngine();
  }

  startEngine(tier = 'std') {
    if (!this.sfxEnabled || this.appInBackground) return;
    const ctx = this._ensureCtx();
    if (!ctx || !this.engineGain) return;
    const normTier = tier === 'leg' ? 'leg' : (tier === 'vip' ? 'vip' : 'std');
    const key = `eng_${normTier}`;
    if (this.engineSrc && this.engineTier === normTier) return;

    this.stopEngine();
    const buf = this.buffers.get(key);
    if (!buf) return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.playbackRate.value = 1.0;
      src.connect(this.engineGain);
      src.start();
      this.engineSrc = src;
      this.engineTier = normTier;
    } catch { /* ignore */ }
  }

  updateEngine(nitroActive = false, timeSlowFactor = 1.0, strafeMag = 0, isMech = false, isMythic = false) {
    if (!this.engineSrc || !this.ctx || !this.engineGain) return;
    const now = this.ctx.currentTime;
    const baseRate = isMech ? (isMythic ? 0.86 : 0.80) : (isMythic ? 1.12 : 1.0);
    const rate = Math.max(0.42, (baseRate + (nitroActive ? 0.34 : 0) + Math.min(0.16, strafeMag * 0.14)) * (timeSlowFactor || 1.0));
    const vol = this.sfxEnabled ? ((nitroActive ? 0.23 : 0.16) + Math.min(0.05, strafeMag * 0.05)) : 0;
    try {
      this.engineSrc.playbackRate.setTargetAtTime(rate, now, 0.08);
      this.engineGain.gain.setTargetAtTime(vol, now, 0.10);
    } catch {}
  }

  stopEngine() {
    this.stopLaserBeam?.(true); this.stopFlameStream?.(true);
    if (this.engineSrc) {
      try { this.engineSrc.stop(); } catch { /* ignore */ }
      this.engineSrc = null;
      this.engineTier = null;
    }
  }

  _playSfx(key, volume = 0.8, rate = 1.0, jitter = 0.0) {
    if (!this.sfxEnabled || this.appInBackground || document.hidden) return false;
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

  /** v5.2.0 AAA Synthesized Sub-Bass Punch (clean weight on mobile speakers via masterComp) */
  _playSubThump(startHz = 95, endHz = 28, durSec = 0.22, peakGain = 0.34) {
    if (!this.sfxEnabled || this.appInBackground || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    try {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startHz, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endHz), now + durSec);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(peakGain, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + durSec);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + durSec + 0.02);
    } catch {}
  }

  /** v5.2.0 Dramatic Boss Phase Escalation Stinger (Phase 2 / Enrage Phase 3) */
  _playBossPhaseStinger(phaseNum = 2) {
    if (!this.sfxEnabled || this.appInBackground || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    try {
      this._playSubThump(phaseNum >= 3 ? 115 : 88, 24, 0.45, 0.44);
      const freqs = phaseNum >= 3 ? [110, 165, 220] : [98, 147];
      for (const f of freqs) {
        const osc = this.ctx.createOscillator();
        const flt = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * (phaseNum >= 3 ? 1.18 : 1.08), now + 0.36);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(1400, now);
        flt.frequency.exponentialRampToValueAtTime(320, now + 0.42);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.11, now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
        osc.connect(flt);
        flt.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.46);
      }
    } catch {}
  }

  playClick() { this._playSfx('click', 0.45, 1.0, 0.04); }

  _playWeaponSignatureLayer() {
    // v5.3.1: Purged legacy WebAudio synth oscillators in favor of 22 real AAA studio .mp3 stems.
  }

  playShot(patternId = 1, familyId = '', cadence = 'balanced', evoRank = 0, weaponId = '', variant = '') {
    if (!this.sfxEnabled || this.appInBackground) return;
    const now = performance.now();
    const idSeed = weaponId || `pat_${patternId}_${familyId || 'ballistic'}`;
    const stem = this._resolveWeaponFireStem(idSeed, familyId, 'primary', variant, patternId);
    const h = this._hashStr(idSeed);

    // 1) Continuous Laser Beam Mode (Silky smooth 1.20s hum, zero machine-gun ticks!)
    if (cadence === 'beam' || stem === 'wpn_laser' || familyId === 'laser') {
      const famPitch = familyId === 'void' ? 0.80 : (familyId === 'plasma' ? 0.90 : (familyId === 'cryo' ? 1.12 : (familyId === 'volt' ? 1.08 : 1.0)));
      const beamRate = famPitch * (0.96 + ((h % 9) / 100));
      this.pulseLaserBeam(cadence === 'heavy' ? 0.68 : 0.60, 320, beamRate);
      return;
    }

    // 2) Continuous Flamethrower Stream Mode (Unmistakable roaring blazing fire!)
    if (cadence === 'stream' || variant === 'flame') {
      const flameRate = 0.96 + ((h % 9) / 100);
      this.pulseFlameStream(0.84, 320, flameRate);
      return;
    }

    // 3) Discrete Projectile Weapons (Fireballs, Cryo, Volt, Ballistic, Acid, Plasma, Void)
    const minGap = stem === 'wpn_incendiary' ? 115 : (stem === 'wpn_void' ? 110 : (stem === 'wpn_cryo' ? 82 : 62));
    if (now - this.lastShotAt < minGap) return;
    this.lastShotAt = now;

    const baseRate = cadence === 'heavy' ? 0.92 : (cadence === 'rapid' ? 1.06 : 1.0);
    const idPitch = stem === 'wpn_incendiary'
      ? (0.96 + ((h % 9) / 100))
      : baseRate * (0.94 + ((h % 13) / 100));
    const eqFreq = 350 + ((h >>> 5) % 9) * 320;
    const eqGainDb = (stem === 'wpn_incendiary' || stem === 'wpn_cryo') ? 0 : ((h >>> 10) % 2 === 0 ? 2.0 : -1.5);
    const vol = stem === 'wpn_incendiary' ? 0.78 : (stem === 'wpn_cryo' ? 0.48 : (cadence === 'heavy' ? 0.56 : 0.45));
    if (!this._playStudioSfx(stem, { volume: vol, rate: idPitch, jitter: 0.035, eqFreq, eqGainDb })) {
      this._playSfx('wpn_ballistic', 0.40, idPitch, 0.03);
    }
  }

  playSideShot(weaponId = '', familyId = '') {
    if (!this.sfxEnabled || this.appInBackground) return;
    const idSeed = weaponId || 'side_default';
    const stem = this._resolveWeaponFireStem(idSeed, familyId, 'side');
    const h = this._hashStr(idSeed);
    const rate = 0.94 + ((h % 14) / 100);
    this._playStudioSfx(stem, { volume: 0.40, rate, jitter: 0.04 });
    // Layer tight pneumatic missile whoosh under mythic launchers (non-saw/non-neon)
    if (stem !== 'wpn_side_missile' && stem !== 'wpn_solar_saw' && stem !== 'wpn_neon_slicer') {
      this._playStudioSfx('wpn_side_missile', { volume: 0.20, rate: 1.04, jitter: 0.04 });
    }
  }
  playOvercharge() { this._playSfx('overcharge', 0.94, 1.0, 0.04); this._playSubThump(105, 26, 0.38, 0.46); }

  playHit(armored = false, familyHint = 'ballistic', opts = {}) {
    if (!this.sfxEnabled || this.appInBackground) return;
    const now = performance.now();
    if (now - this.lastHitAt < 58) return;
    this.lastHitAt = now;
    this.playProjectileImpact(familyHint, { armored, ...(opts || {}) });
  }

  playRicochet() { this._playSfx('hit', 0.20, 1.42, 0.12); }

  playGuardrailScrape() {
    if (!this.sfxEnabled || this.appInBackground) return;
    const now = performance.now();
    if (now - this.lastScrapeAt < 180) return;
    this.lastScrapeAt = now;
    this._playSfx('shield_hit', 0.18, 1.32, 0.1);
  }

  playShieldImpact() { this._playSfx('shield_hit', 0.68, 1.0, 0.06); }
  playNearMiss() { this._playSfx('nearmiss', 0.58, 1.0, 0.06); }
  playCombo(comboCount = 2) { this._playSfx('coin', 0.20, 0.92 + Math.min(comboCount, 8) * 0.035, 0.02); }
  playExplosion(large = false) {
    if (large) this._playSubThump(86, 24, 0.30, 0.42);
    if (large) this._playSfx('exp_lg', 0.96, 0.96, 0.07);
    else this._playSfx('exp_sm', 0.76, 1.02, 0.09);
  }
  playCoin() {
    if (!this.sfxEnabled || this.appInBackground) return;
    const now = performance.now();
    if (now - this.lastCoinAt < 48) return;
    if (now - this.lastCoinAt < 850) this.coinCombo = Math.min(6, this.coinCombo + 1);
    else this.coinCombo = 0;
    this.lastCoinAt = now;
    this._playSfx('coin', 0.21, 0.90 + this.coinCombo * 0.035, 0.02);
  }
  playCrateOpen() { this._playSfx('upgrade', 0.80, 1.12, 0); }
  playNitro() { this._playSfx('nitro', 0.78, 1.0, 0.04); }
  playUpgrade() { this._playSfx('upgrade', 0.72, 1.0, 0.02); }
  playEvoBreakthrough() { this._playSfx('upgrade', 0.82, 0.92, 0); setTimeout(() => this._playSfx('star', 0.88, 1.18, 0), 170); }
  playSalvage() { this._playSfx('upgrade', 0.60, 0.84, 0.02); }
  playBossWarning() { this._playSfx('boss_alarm', 0.82, 1.0, 0); }
  playUltimate() { this._playSfx('ultimate', 0.86, 1.0, 0.03); }
  playStarSlam(idx = 0) { this._playSfx('star', 0.76, 0.94 + idx * 0.11, 0); }
  playReferralCelebration() { this._playSfx('upgrade', 0.84, 1.08, 0); }

  // ============================================================================
  // OFFLINE GEMINI 2.5 TTS VOICE BANK (STRICT ANTI-OVERLAP + PRIORITY LOCK)
  // ============================================================================
  stopVoice() {
    this.stopStoryVoice();

    this._voiceReqSeq += 1;
    this._stopVoiceNode(true);
  }

  _stopVoiceNode(clearQueue = true) {
    this.stopStoryVoice();

    if (this.voiceDelayTimer) { clearTimeout(this.voiceDelayTimer); this.voiceDelayTimer = null; }
    if (clearQueue) this._queuedVoice = null;
    this._voiceActiveUntil = 0;
    if (this.activeVoiceSrc) {
      try { this.activeVoiceSrc.onended = null; this.activeVoiceSrc.stop(); } catch { /* ignore */ }
      this.activeVoiceSrc = null;
    }
  }

  async _fetchVoiceBuffer(url) {
    if (this.voiceCache.has(url)) return this.voiceCache.get(url);
    if (this.voiceMissing.has(url)) return null;
    const ctx = this._ensureCtx();
    if (!ctx) return null;
    const cleanRel = String(url || '').replace(/^\.?\//, '');
    const resolved = await assetStreamer.resolveModelUrl(cleanRel).catch(() => url);
    const candidates = [
      resolved,
      url,
      `https://cdn.jsdelivr.net/gh/moaathallii-commits/moaath-arena@main/${cleanRel}`,
      `https://raw.githubusercontent.com/moaathallii-commits/moaath-arena/main/${cleanRel}`
    ].filter((u, idx, arr) => Boolean(u) && arr.indexOf(u) === idx);
    for (const u of candidates) {
      try {
        const res = await fetch(u);
        if (!res.ok) continue;
        const ab = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(ab);
        this.voiceCache.set(url, decoded);
        return decoded;
      } catch {
        // try next fallback URL
      }
    }
    if (typeof navigator === 'undefined' || navigator.onLine !== false) {
      this.voiceMissing.add(url);
    }
    return null;
  }

  async _playVoiceFile(relFilename, { priority = false, lockMs = 0, delayMs = 0, volume = 1.0, queueable = true } = {}) {
    if (!this.sfxEnabled || this.appInBackground || document.hidden) return false;
    const now = performance.now();
    if (!priority && now < this.voicePriorityUntil) return false;
    if (!priority && (now - this.lastVoiceAt) < 1400) return false;

    // Smart Anti-Cutoff Queue: if a priority voice is mid-sentence with <2.4s left, queue this line instead of slicing it!
    if (priority && queueable && this.activeVoiceSrc && now < this._voiceActiveUntil && (this._voiceActiveUntil - now) <= 2400) {
      this._queuedVoice = { relFilename, opts: { priority, lockMs, delayMs: 120, volume, queueable: false } };
      return true;
    }

    const ctx = this._ensureCtx();
    if (!ctx || !this.voiceGain) return false;

    const reqId = ++this._voiceReqSeq;
    const lang = getLang() === 'en' ? 'en' : 'ar';
    const primaryUrl = `assets/audio/voices/${lang}/${relFilename}`;
    let buf = await this._fetchVoiceBuffer(primaryUrl);
    if (!buf && lang !== 'ar') {
      buf = await this._fetchVoiceBuffer(`assets/audio/voices/ar/${relFilename}`);
    }
    if (!buf && relFilename.startsWith('boss_') && !relFilename.startsWith('boss_default')) {
      const phTail = relFilename.includes('enrage') ? 'enrage' : 'intro';
      buf = await this._fetchVoiceBuffer(`assets/audio/voices/${lang}/boss_default__${phTail}.mp3`);
      if (!buf && lang !== 'ar') buf = await this._fetchVoiceBuffer(`assets/audio/voices/ar/boss_default__${phTail}.mp3`);
    }
    if (!buf || !this.sfxEnabled || this.appInBackground) return false;
    if (reqId !== this._voiceReqSeq) return false;

    const startNow = () => {
      if (reqId !== this._voiceReqSeq || !this.sfxEnabled || this.appInBackground) return;
      const tNow = performance.now();
      if (!priority && tNow < this.voicePriorityUntil) return;
      this._stopVoiceNode(false);
      try {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        // Crisp arcade radio pacing: tighten overly long 3s-6s lines cleanly without clipping!
        const voiceRate = 1.0;
        src.playbackRate.value = voiceRate;
        const g = ctx.createGain();
        g.gain.value = volume;
        src.connect(g);
        g.connect(this.voiceGain);
        const durMs = Math.round((buf.duration / voiceRate) * 1000);
        this._voiceActiveUntil = tNow + durMs;
        src.onended = () => {
          if (this.activeVoiceSrc === src) {
            this.activeVoiceSrc = null;
            this._voiceActiveUntil = 0;
            if (this._queuedVoice) {
              const nextQ = this._queuedVoice;
              this._queuedVoice = null;
              this._playVoiceFile(nextQ.relFilename, nextQ.opts);
            }
          }
        };
        src.start();
        this.activeVoiceSrc = src;
        this.lastVoiceAt = tNow;
        if (priority) {
          this.voicePriorityUntil = tNow + Math.max(lockMs, durMs + 220);
        }
        this._duckMusic(Math.min(4.0, (durMs / 1000) + 0.22));
      } catch { /* ignore */ }
    };

    if (delayMs > 0) {
      if (this.voiceDelayTimer) clearTimeout(this.voiceDelayTimer);
      this.voiceDelayTimer = setTimeout(startNow, delayMs);
    } else {
      startNow();
    }
    return true;
  }

  playRadioCue(cue = 'overcharge') {
    if (!this.radioEnabled || !this.sfxEnabled || this.appInBackground) return;
    const valid = ['overcharge', 'boss_incoming', 'boss_enrage', 'low_shield', 'turret_down', 'victory'];
    if (!valid.includes(cue)) return;
    const now = performance.now();
    if (cue === 'low_shield') {
      if (now - (this._lastLowShieldRadioAt || 0) < 22000) return;
      this._lastLowShieldRadioAt = now;
    } else if (now - (this._lastRadioAt || 0) < 1600 && cue !== 'victory') {
      return;
    }
    this._lastRadioAt = now;
    this._playRadioSquelch(false);
    const priority = cue === 'boss_incoming' || cue === 'boss_enrage' || cue === 'victory' || cue === 'turret_down';
    this._playVoiceFile(`radio_${cue}.mp3`, { priority, lockMs: 1700, delayMs: 45, volume: 1.0 });
  }

  playRadioCue(cue = 'overcharge') {
    if (!this.radioEnabled || !this.sfxEnabled || this.appInBackground) return;
    const valid = ['overcharge', 'boss_incoming', 'boss_enrage', 'low_shield', 'turret_down', 'victory'];
    if (!valid.includes(cue)) return;
    const now = performance.now();
    if (cue === 'low_shield') {
      if (now - (this._lastLowShieldRadioAt || 0) < 22000) return;
      this._lastLowShieldRadioAt = now;
    } else if (now - (this._lastRadioAt || 0) < 1600 && cue !== 'victory') {
      return;
    }
    this._lastRadioAt = now;
    this._playRadioSquelch(false);
    const priority = cue === 'boss_incoming' || cue === 'boss_enrage' || cue === 'victory' || cue === 'turret_down';
    this._playVoiceFile(`radio_${cue}.mp3`, { priority, lockMs: 1700, delayMs: 45, volume: 1.0 });
  }

  speakCommander(cue = '') {
    if (cue) this.playRadioCue(cue);
  }

  playAnnouncer(cue = 'streak') {
    // v5.3.1: Restore original powerful "ضربة خارقة!" (ann_overcharge.mp3) + original Boss/Victory/Streak announcer!
    const valid = ['double', 'streak', 'unstoppable', 'boss', 'overcharge', 'victory'];
    if (!valid.includes(cue)) return;
    const isComboCue = cue === 'double' || cue === 'streak' || cue === 'unstoppable';
    const now = performance.now();
    if (isComboCue && (now - this.lastAnnouncerAt < 14500)) return;
    if (isComboCue) this.lastAnnouncerAt = now;
    const priority = cue === 'boss' || cue === 'victory' || cue === 'overcharge';
    this._playVoiceFile(`ann_${cue}.mp3`, {
      priority,
      lockMs: cue === 'boss' ? 3000 : 2100,
      delayMs: cue === 'boss' ? 180 : 0,
      volume: 1.0
    });
  }

  stopStoryVoice() {
    this._storyVoSeq = (this._storyVoSeq || 0) + 1;
    if (this._storyVoiceSrc) {
      try { this._storyVoiceSrc.onended = null; } catch {}
      try { this._storyVoiceSrc.stop(0); } catch {}
      try { this._storyVoiceSrc.disconnect(); } catch {}
      this._storyVoiceSrc = null;
    }
    if (this._storyVoiceGain) {
      try { this._storyVoiceGain.disconnect(); } catch {}
      this._storyVoiceGain = null;
    }
  }

  async speakStoryNarration(key = 'opening') {
    if (!this.sfxEnabled || this.appInBackground) return false;
    this.stopStoryVoice();
    this._stopVoiceNode(true);
    const mySeq = (this._storyVoSeq = (this._storyVoSeq || 0) + 1);
    const rel = key === 'opening'
      ? 'story_opening_intro.mp3'
      : `story_ch_${String(Math.max(1, Math.min(25, Number(key) || 1))).padStart(2, '0')}.mp3`;
    const localUrl = `assets/audio/voices/ar/${rel}`;
    try {
      if (this.ctx && this.ctx.state === 'suspended') {
        try { await this.ctx.resume(); } catch {}
      }
      if (mySeq !== this._storyVoSeq || this.appInBackground) return false;
      const buf = await this._fetchVoiceBuffer(localUrl);
      if (!buf || !this.ctx || mySeq !== this._storyVoSeq || this.appInBackground) return false;
      this.stopStoryVoice();
      this._storyVoSeq = mySeq;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const g = this.ctx.createGain();
      g.gain.value = 1.0;
      src.connect(g);
      g.connect(this.voiceGain || this.sfxGain || this.ctx.destination);
      this._storyVoiceSrc = src;
      this._storyVoiceGain = g;
      src.onended = () => {
        if (this._storyVoiceSrc === src) {
          this._storyVoiceSrc = null;
          this._storyVoiceGain = null;
        }
      };
      src.start(0);
      return true;
    } catch {
      return false;
    }
  }

  speakBoss(bossId = '', phase = 'intro') {
    if (!this.radioEnabled || !this.sfxEnabled || this.appInBackground) return;
    const ph = (phase === 'enrage' || phase === 'turret' || phase === 'defeat') ? phase : 'intro';
    this._lastBossVoPick = this._lastBossVoPick || {};
    const prevIdx = this._lastBossVoPick[ph] || 0;
    let pick = 1 + Math.floor(Math.random() * 5);
    if (pick === prevIdx) pick = (pick % 5) + 1;
    this._lastBossVoPick[ph] = pick;
    const file = `boss_${ph}_0${pick}.mp3`;
    this._playRadioSquelch(false);
    this._playVoiceFile(file, { priority: true, lockMs: ph === 'defeat' ? 2400 : 1950, delayMs: 45, volume: 1.0 });
  }

  playChargePulse(ratio = 0.5) {
    if (!this.sfxEnabled || this.appInBackground || !this.ctx || !this.sfxGain) return;
    try {
      const now = this.ctx.currentTime;
      const r = Math.max(0, Math.min(1, Number(ratio) || 0));
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = r >= 0.92 ? 'triangle' : 'sine';
      const f0 = 260 + r * 620;
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f0 * 1.24, now + 0.14);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.045 + r * 0.055, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.17);
    } catch {}
  }
  playTelegraphCharge(kind = 'laser') {
    if (!this.sfxEnabled) return;
    this.unlock();
    const ctx = this.ctx;
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'cryo' ? 'sine' : (kind === 'acid' ? 'triangle' : 'sawtooth');
      const f0 = kind === 'cryo' ? 520 : (kind === 'acid' ? 280 : 340);
      const f1 = kind === 'cryo' ? 1180 : (kind === 'acid' ? 640 : 960);
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f1, now + 0.24);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.085, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(this.sfxGain || this.masterComp || ctx.destination);
      osc.start(now);
      osc.stop(now + 0.27);
    } catch {}
  }

  playGrazeTick(tier = 1) {
    if (!this.sfxEnabled) return;
    this.unlock();
    const ctx = this.ctx;
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const baseF = 740 + Math.min(4, Math.max(0, tier)) * 145;
      osc.frequency.setValueAtTime(baseF, now);
      osc.frequency.exponentialRampToValueAtTime(baseF * 1.38, now + 0.075);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      osc.connect(gain);
      gain.connect(this.sfxGain || this.masterComp || ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } catch {}
  }

  _playLowHpHeartbeat() {
    if (!this.sfxEnabled || this.appInBackground || !this.ctx || !this.sfxGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(54, now + 0.16);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.21);

      const ping = this.ctx.createOscillator();
      const pg = this.ctx.createGain();
      ping.type = 'triangle';
      ping.frequency.setValueAtTime(880, now + 0.14);
      ping.frequency.exponentialRampToValueAtTime(620, now + 0.26);
      pg.gain.setValueAtTime(0.001, now + 0.14);
      pg.gain.linearRampToValueAtTime(0.055, now + 0.16);
      pg.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      ping.connect(pg);
      pg.connect(this.sfxGain);
      ping.start(now + 0.14);
      ping.stop(now + 0.29);
    } catch {}
  }

  _playAdaptiveFeverPulse(tier = 2) {
    if (!this.musicEnabled || this.appInBackground || !this.ctx || !this.musicGain) return;
    try {
      const now = this.ctx.currentTime;
      const step = (this._rhythmStep++) % 4;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = step === 0 ? 'triangle' : 'sine';
      const notes = tier >= 3 ? [110, 146.8, 164.8, 220] : [98, 130.8, 146.8, 196];
      const freq = notes[step];
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.85, now + 0.11);
      const peak = tier >= 3 ? 0.12 : 0.075;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.13);
    } catch {}
  }

  updateCombatIntensity({ feverTier = 0, combo = 0, hpRatio = 1, bossActive = false, slowMo = false, boostTunnel = false, dt = 0.016 } = {}) {
    if (this.appInBackground || !this.ctx) return;
    const now = this.ctx.currentTime;
    const tier = Math.max(Number(feverTier || 0), combo >= 8 ? 3 : (combo >= 5 ? 2 : (combo >= 3 ? 1 : 0)));
    this.intensityTier = tier;

    if (this.musicFilter) {
      const targetHz = slowMo ? 1150 : 18500;
      this.musicFilter.frequency.setTargetAtTime(targetHz, now, 0.14);
    }
    if (this.activeMusicSrc && this.activeMusicKey && this.activeMusicKey !== 'bgm_menu') {
      const baseRate = bossActive ? (this.bossPhaseAudio >= 3 ? 1.13 : (this.bossPhaseAudio === 2 ? 1.08 : 1.04)) : 1.0;
      const feverBoost = Math.min(0.07, tier * 0.016) + (boostTunnel ? 0.04 : 0);
      const targetRate = slowMo ? 0.84 : (baseRate + feverBoost);
      this.activeMusicSrc.playbackRate.setTargetAtTime(targetRate, now, 0.22);
    }

    if (this.musicEnabled && !slowMo && tier >= 2) {
      this._rhythmPulseCd -= dt;
      if (this._rhythmPulseCd <= 0) {
        this._rhythmPulseCd = tier >= 3 ? 0.22 : 0.28;
        this._playAdaptiveFeverPulse(tier);
      }
    }

    if (this.sfxEnabled && hpRatio > 0 && hpRatio <= 0.2) {
      this._lowHpPulseCd -= dt;
      if (this._lowHpPulseCd <= 0) {
        this._lowHpPulseCd = 0.92;
        this._playLowHpHeartbeat();
      }
    } else {
      this._lowHpPulseCd = Math.min(this._lowHpPulseCd, 0.25);
    }
  }

}

export const audio = new AudioEngine();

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

  _playUniqueWeaponFireDSP(weaponId = '', fam = 'ballistic', slot = 'primary', variant = '') {
    if (!this.sfxEnabled || this.appInBackground || !this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const id = String(weaponId || `${slot}_${fam}`);
    const h = this._hashStr(id);
    const toneScale = 0.80 + ((h % 45) / 100);
    const effFam = variant || this._resolveImpactFamily(fam, id);
    const volBase = slot === 'drone' ? 0.085 : (slot === 'side' ? 0.13 : 0.15);

    try {
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      let dur = 0.085;

      if (id === 'wpn_pri_myth_01') {
        if (variant === 'magma') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(175, now);
          osc.frequency.exponentialRampToValueAtTime(48, now + 0.11);
          flt.type = 'lowpass'; flt.frequency.setValueAtTime(980, now);
          dur = 0.115;
          this._playSubThump(125, 42, 0.08, 0.19);
        } else {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(1680, now);
          osc.frequency.exponentialRampToValueAtTime(620, now + 0.09);
          flt.type = 'bandpass'; flt.frequency.setValueAtTime(2200, now); flt.Q.value = 3.2;
          dur = 0.095;
        }
      } else if (id === 'wpn_pri_myth_03') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1950, now);
        osc.frequency.exponentialRampToValueAtTime(190, now + 0.10);
        flt.type = 'bandpass'; flt.frequency.setValueAtTime(2400, now); flt.Q.value = 2.6;
        dur = 0.105;
        this._playSubThump(145, 50, 0.06, 0.16);
      } else if (id === 'wpn_pri_myth_04') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(740, now + 0.045);
        osc.frequency.exponentialRampToValueAtTime(210, now + 0.10);
        flt.type = 'bandpass'; flt.frequency.setValueAtTime(1150, now); flt.Q.value = 4.5;
        dur = 0.105;
      } else if (id === 'wpn_pri_myth_05') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(980, now + 0.055);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.12);
        flt.type = 'bandpass'; flt.frequency.setValueAtTime(1650, now); flt.Q.value = 3.6;
        dur = 0.125;
        this._playSubThump(110, 44, 0.075, 0.18);
      } else if (id === 'wpn_pri_myth_02') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(62, now + 0.15);
        flt.type = 'lowpass'; flt.frequency.setValueAtTime(1200, now);
        dur = 0.155;
        this._playSubThump(92, 28, 0.13, 0.24);
      } else if (id === 'wpn_side_myth_03') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1540, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.07);
        flt.type = 'highpass'; flt.frequency.setValueAtTime(700, now);
        dur = 0.075;
      } else if (id === 'wpn_side_myth_04') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1120, now);
        osc.frequency.exponentialRampToValueAtTime(1780, now + 0.05);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.11);
        flt.type = 'bandpass'; flt.frequency.setValueAtTime(1900, now); flt.Q.value = 2.5;
        dur = 0.11;
      } else if (id === 'wpn_side_myth_05') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(290, now);
        osc.frequency.exponentialRampToValueAtTime(72, now + 0.13);
        flt.type = 'lowpass'; flt.frequency.setValueAtTime(860, now);
        dur = 0.135;
        this._playSubThump(100, 36, 0.09, 0.18);
      } else if (id === 'wpn_side_myth_02') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(840, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.11);
        flt.type = 'bandpass'; flt.frequency.setValueAtTime(1400, now); flt.Q.value = 2.4;
        dur = 0.115;
      } else {
        const waves = ['sawtooth', 'triangle', 'square', 'sine'];
        const famBase = {
          ballistic: [260, 82, 'lowpass', 1200, 0.068],
          incendiary: [210, 62, 'lowpass', 960, 0.095],
          cryo: [1380, 560, 'bandpass', 2100, 0.082],
          volt: [1520, 290, 'bandpass', 2200, 0.080],
          laser: [1780, 920, 'highpass', 950, 0.072],
          plasma: [690, 240, 'bandpass', 1450, 0.090],
          bio_acid: [380, 620, 'bandpass', 1050, 0.088],
          sonic: [460, 220, 'bandpass', 900, 0.100],
          void: [310, 68, 'lowpass', 820, 0.115],
          cosmic_omega: [920, 190, 'bandpass', 1800, 0.110]
        }[effFam] || [320, 95, 'lowpass', 1300, 0.075];

        osc.type = waves[(h >>> 3) % waves.length];
        osc.frequency.setValueAtTime(famBase[0] * toneScale, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(35, famBase[1] * toneScale), now + famBase[4]);
        flt.type = famBase[2];
        flt.frequency.setValueAtTime(famBase[3] * (0.85 + ((h >>> 7) % 35) / 100), now);
        flt.Q.value = 1.4 + ((h >>> 11) % 30) / 10;
        dur = famBase[4];
      }

      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(volBase, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + dur + 0.015);
    } catch {}
  }

  playProjectileImpact(familyHint = 'ballistic', { armored = false, boss = false, crit = false, weaponId = '' } = {}) {
    if (!this.sfxEnabled || this.appInBackground || !this.ctx || !this.sfxGain) return;
    const tNow = performance.now();
    if (tNow - (this._lastImpactAt || 0) < 58) return;
    this._lastImpactAt = tNow;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const fam = this._resolveImpactFamily(familyHint, weaponId);
    const vol = (boss ? 0.22 : 0.17) * (crit ? 1.24 : 1.0);

    try {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      let dur = 0.068;

      if (fam === 'cryo') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(2600 + Math.random() * 450, now);
        osc.frequency.exponentialRampToValueAtTime(1150, now + 0.065);
        dur = 0.070;
      } else if (fam === 'incendiary') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.085);
        dur = 0.090;
      } else if (fam === 'volt') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(1850, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.055);
        dur = 0.060;
      } else if (fam === 'bio_acid') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(980, now + 0.055);
        dur = 0.065;
      } else if (fam === 'void' || fam === 'cosmic_omega') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(36, now + 0.10);
        dur = 0.105;
      } else if (fam === 'plasma' || fam === 'laser') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1180, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.062);
        dur = 0.066;
      } else if (fam === 'sonic') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(210, now + 0.085);
        dur = 0.090;
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(armored || boss ? 760 : 320, now);
        osc.frequency.exponentialRampToValueAtTime(armored || boss ? 290 : 95, now + 0.055);
        dur = 0.060;
      }

      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + dur + 0.012);

      const nBuf = this._ensureNoiseBuffer();
      if (nBuf) {
        const nSrc = ctx.createBufferSource();
        nSrc.buffer = nBuf;
        const flt = ctx.createBiquadFilter();
        flt.type = fam === 'incendiary' || fam === 'void' ? 'lowpass' : 'bandpass';
        flt.frequency.setValueAtTime(
          fam === 'cryo' ? 4200 : fam === 'volt' ? 3100 : fam === 'bio_acid' ? 1900 : fam === 'incendiary' ? 950 : 1600,
          now
        );
        flt.Q.value = fam === 'cryo' || fam === 'volt' ? 2.4 : 1.2;
        const ng = ctx.createGain();
        const nDur = fam === 'bio_acid' || fam === 'incendiary' ? 0.085 : 0.048;
        ng.gain.setValueAtTime(0.001, now);
        ng.gain.linearRampToValueAtTime(vol * 0.62, now + 0.005);
        ng.gain.exponentialRampToValueAtTime(0.001, now + nDur);
        nSrc.connect(flt);
        flt.connect(ng);
        ng.connect(this.sfxGain);
        nSrc.start(now);
        nSrc.stop(now + nDur + 0.01);
      }

      if (crit || boss) {
        const pOsc = ctx.createOscillator();
        const pg = ctx.createGain();
        pOsc.type = 'sine';
        pOsc.frequency.setValueAtTime(crit ? 2280 : 1080, now);
        pOsc.frequency.exponentialRampToValueAtTime(crit ? 1420 : 620, now + 0.055);
        pg.gain.setValueAtTime(0.001, now);
        pg.gain.linearRampToValueAtTime(crit ? 0.12 : 0.08, now + 0.004);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 0.060);
        pOsc.connect(pg);
        pg.connect(this.sfxGain);
        pOsc.start(now);
        pOsc.stop(now + 0.068);
      }
    } catch {}
  }

  previewWeaponAudio(weaponId = '', fam = 'ballistic', slot = 'primary') {
    this.unlock();
    if (weaponId === 'wpn_pri_myth_01') {
      this._playUniqueWeaponFireDSP(weaponId, 'cryo', slot, 'cryo');
      setTimeout(() => this.playProjectileImpact('cryo', { weaponId, crit: true }), 160);
      setTimeout(() => this._playUniqueWeaponFireDSP(weaponId, 'incendiary', slot, 'magma'), 340);
      setTimeout(() => this.playProjectileImpact('incendiary', { weaponId, crit: true }), 500);
      return;
    }
    if (slot === 'side') this.playSideShot(weaponId, fam);
    else if (slot === 'drone') this.playDroneShot(weaponId, fam);
    else this.playShot(1, fam, 'balanced', 1, weaponId);
    setTimeout(() => this.playProjectileImpact(fam, { weaponId, crit: true }), 175);
  }

  playDroneShot(weaponId = '', familyId = 'volt') {
    if (!this.sfxEnabled || this.appInBackground) return;
    const tNow = performance.now();
    if (tNow - (this._lastDroneShotAt || 0) < 135) return;
    this._lastDroneShotAt = tNow;
    this._playUniqueWeaponFireDSP(weaponId || 'drn_std', familyId || 'volt', 'drone');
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

  _playWeaponSignatureLayer(fam = 'ballistic', cadence = 'balanced', evoRank = 0) {
    if (!this.sfxEnabled || this.appInBackground || !this.ctx || !this.sfxGain) return;
    try {
      const now = this.ctx.currentTime;
      const evoPitch = 1 + Math.min(5, Math.max(0, Number(evoRank) || 0)) * 0.025;
      const heavyBoost = (cadence === 'heavy' || cadence === 'sniper') ? 1.25 : 1.0;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      let dur = 0.058;
      let peak = 0.062 * heavyBoost;
      if (fam === 'ballistic') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(195 * evoPitch, now);
        osc.frequency.exponentialRampToValueAtTime(58, now + 0.048);
        dur = 0.052; peak = 0.072 * heavyBoost;
      } else if (fam === 'incendiary') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(240 * evoPitch, now);
        osc.frequency.exponentialRampToValueAtTime(92, now + 0.075);
        dur = 0.078; peak = 0.055 * heavyBoost;
      } else if (fam === 'cryo') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1520 * evoPitch, now);
        osc.frequency.exponentialRampToValueAtTime(2180 * evoPitch, now + 0.065);
        dur = 0.068; peak = 0.048 * heavyBoost;
      } else if (fam === 'volt') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(940 * evoPitch, now);
        osc.frequency.setValueAtTime(1680 * evoPitch, now + 0.018);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.062);
        dur = 0.066; peak = 0.056 * heavyBoost;
      } else if (fam === 'laser') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(760 * evoPitch, now);
        osc.frequency.exponentialRampToValueAtTime(540 * evoPitch, now + 0.075);
        dur = 0.080; peak = 0.045;
      } else if (fam === 'plasma') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(480 * evoPitch, now);
        osc.frequency.exponentialRampToValueAtTime(210 * evoPitch, now + 0.072);
        dur = 0.076; peak = 0.062 * heavyBoost;
      } else if (fam === 'bio_acid') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(540 * evoPitch, now);
        osc.frequency.exponentialRampToValueAtTime(185, now + 0.072);
        dur = 0.076; peak = 0.058 * heavyBoost;
      } else if (fam === 'sonic') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(165 * evoPitch, now);
        osc.frequency.exponentialRampToValueAtTime(44, now + 0.088);
        dur = 0.092; peak = 0.095 * heavyBoost;
      } else if (fam === 'void') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220 * evoPitch, now);
        osc.frequency.exponentialRampToValueAtTime(86, now + 0.085);
        dur = 0.090; peak = 0.080 * heavyBoost;
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(660 * evoPitch, now);
        osc.frequency.exponentialRampToValueAtTime(990 * evoPitch, now + 0.078);
        dur = 0.082; peak = 0.062 * heavyBoost;
      }
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(Math.min(0.12, peak), now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    } catch {}
  }

  playShot(patternId = 1, familyId = '', cadence = 'balanced', evoRank = 0, weaponId = '', variant = '') {
    if (!this.sfxEnabled || this.appInBackground) return;
    const now = performance.now();
    if (now - this.lastShotAt < 58) return;
    this.lastShotAt = now;
    const fam = familyId || 'ballistic';
    const wKey = `wpn_${fam}`;
    const idSeed = weaponId || `pat_${patternId}_${fam}`;
    const h = this._hashStr(idSeed);
    const uniqRate = 0.84 + ((h % 34) / 100);
    if (this.buffers.has(wKey)) {
      this._playSfx(wKey, cadence === 'heavy' ? 0.34 : 0.25, uniqRate, 0.03);
    } else {
      this._playSfx('wpn_ballistic', 0.24, uniqRate, 0.03);
    }
    this._playUniqueWeaponFireDSP(idSeed, fam, 'primary', variant);
    if (cadence === 'heavy' || fam === 'void' || fam === 'cosmic_omega' || fam === 'incendiary') {
      if (now - (this._lastSubShotAt || 0) > 120) {
        this._lastSubShotAt = now;
        this._playSubThump(fam === 'void' ? 88 : 118, 38, 0.075, 0.17);
      }
    }
  }

  playSideShot(weaponId = '', familyId = '') {
    if (!this.sfxEnabled || this.appInBackground) return;
    const idSeed = weaponId || 'side_default';
    const h = this._hashStr(idSeed);
    const rate = 0.86 + ((h % 32) / 100);
    this._playSfx('missile', 0.28, rate, 0.04);
    this._playUniqueWeaponFireDSP(idSeed, familyId || this._resolveImpactFamily('', idSeed), 'side');
    this._playSubThump(128, 48, 0.065, 0.13);
  }
  playOvercharge() { this._playSfx('overcharge', 0.94, 1.0, 0.04); this._playSubThump(105, 26, 0.38, 0.46); }

  playHit(armored = false, familyHint = 'ballistic', opts = {}) {
    if (!this.sfxEnabled || this.appInBackground) return;
    const now = performance.now();
    if (now - this.lastHitAt < 58) return;
    this.lastHitAt = now;
    this._playSfx('hit', armored ? 0.22 : 0.16, armored ? 0.82 : 1.06, 0.08);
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
    this._voiceReqSeq += 1;
    this._stopVoiceNode(true);
  }

  _stopVoiceNode(clearQueue = true) {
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
    if (!this.radioEnabled) return;
    if (cue === 'overcharge') return this.playRadioCue('overcharge');
    if (cue === 'boss') return this.playRadioCue('boss_incoming');
    if (cue === 'victory') return this.playRadioCue('victory');
    const valid = ['double', 'streak', 'unstoppable'];
    if (!valid.includes(cue)) return;
    const now = performance.now();
    if (now - this.lastAnnouncerAt < 14500) return;
    this.lastAnnouncerAt = now;
    this._playVoiceFile(`ann_${cue}.mp3`, { priority: false, lockMs: 1800, delayMs: 0, volume: 0.96 });
  }

  speakBoss(bossId = '', phase = 'intro') {
    if (!this.radioEnabled || !this.sfxEnabled || this.appInBackground) return;
    const id = String(bossId || '').toLowerCase();
    let file = 'boss_intro_steel.mp3';
    if (phase === 'enrage') {
      const idx = (this._hashStr(id || String(Date.now())) % 3) + 1;
      file = `boss_enrage_${idx}.mp3`;
    } else if (id.includes('cryo') || id.includes('zero') || id.includes('hydro') || id.includes('arctic')) {
      file = 'boss_intro_frost.mp3';
    } else if (id.includes('void') || id.includes('omega') || id.includes('rift') || id.includes('quantum') || id.includes('singularity') || id.includes('chrono') || id.includes('prism') || id.includes('gravity')) {
      file = 'boss_intro_void.mp3';
    }
    this._playRadioSquelch(false);
    this._playVoiceFile(file, { priority: true, lockMs: 1750, delayMs: 55, volume: 1.0 });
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

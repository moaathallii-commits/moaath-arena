// Anvil Towers (أبراج السندان) — Procedural Fantasy Music & Layered Foley SFX Studio v3.3.0
// Zero MP3 bundle bloat: synthesizes per-tower dark-fantasy music loops & crisp metallic/crystal foley via Web Audio API.
(function (global) {
  "use strict";

  const LS_MUSIC = "anvil_music_muted_v330";
  const LS_SFX = "anvil_sfx_muted_v330";

  const THEME_SCALES = {
    valley:             { tempoMs: 460, bass: [110, 130.8, 146.8, 130.8], notes: [220, 261.6, 293.7, 329.6, 392, 440], wave: "triangle", gain: 0.045 },
    tower_flame_ash:    { tempoMs: 360, bass: [98, 98, 110, 87.3],        notes: [196, 220, 261.6, 293.7, 349.2],       wave: "sawtooth", gain: 0.032 },
    tower_frost_storm:  { tempoMs: 420, bass: [130.8, 146.8, 116.5, 130.8], notes: [523.3, 587.3, 659.3, 784, 880],     wave: "sine",     gain: 0.038 },
    tower_roots_venom:  { tempoMs: 380, bass: [103.8, 123.5, 98, 116.5],  notes: [207.7, 246.9, 277.2, 311.1, 370],     wave: "triangle", gain: 0.036 },
    tower_dawn_eclipse: { tempoMs: 440, bass: [92.5, 110, 123.5, 82.4],   notes: [277.2, 329.6, 370, 440, 493.9],       wave: "sine",     gain: 0.040 },
    tower_four_legends: { tempoMs: 310, bass: [110, 130.8, 164.8, 146.8], notes: [220, 293.7, 329.6, 440, 523.3, 659.3], wave: "triangle", gain: 0.042 }
  };
  THEME_SCALES.tower_plague_roots = THEME_SCALES.tower_roots_venom;

  const COMBO_PITCHES = [392, 440, 493.9, 523.3, 587.3, 659.3, 784, 880, 1046.5];

  const AudioStudio = {
    version: "3.3.0",
    ctx: null,
    musicMuted: localStorage.getItem(LS_MUSIC) === "1",
    sfxMuted: localStorage.getItem(LS_SFX) === "1",
    currentTheme: "valley",
    _loopTimer: null,
    _step: 0,
    _unlocked: false,

    _ensureCtx() {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) {
        try { this.ctx = new AC(); } catch (_) { return null; }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    unlock() {
      if (this._unlocked) return;
      const c = this._ensureCtx();
      if (!c) return;
      this._unlocked = true;
      if (!this.musicMuted && !document.hidden) {
        this.startMusic(this.currentTheme);
      }
      this._syncButtons();
    },

    _syncButtons() {
      const mBtn = document.getElementById("hdrMusicBtn330");
      const sBtn = document.getElementById("hdrSfxBtn330");
      const isEn = global.AnvilI18n && global.AnvilI18n.lang === "en";
      if (mBtn) {
        mBtn.textContent = this.musicMuted
          ? (isEn ? "🔇 Music: Off" : "🔇 الموسيقى: إيقاف")
          : (isEn ? "🎵 Music: On" : "🎵 الموسيقى: تشغيل");
        mBtn.style.opacity = this.musicMuted ? "0.62" : "1";
      }
      if (sBtn) {
        sBtn.textContent = this.sfxMuted
          ? (isEn ? "🔇 SFX: Off" : "🔇 المؤثرات: إيقاف")
          : (isEn ? "🔊 SFX: On" : "🔊 المؤثرات: تشغيل");
        sBtn.style.opacity = this.sfxMuted ? "0.62" : "1";
      }
    },

    toggleMusic() {
      this.musicMuted = !this.musicMuted;
      try { localStorage.setItem(LS_MUSIC, this.musicMuted ? "1" : "0"); } catch (_) {}
      if (this.musicMuted) this.stopMusic();
      else { this._ensureCtx(); this.startMusic(this.currentTheme); }
      this._syncButtons();
    },

    toggleSfx() {
      this.sfxMuted = !this.sfxMuted;
      try { localStorage.setItem(LS_SFX, this.sfxMuted ? "1" : "0"); } catch (_) {}
      if (!this.sfxMuted) this.playCrystalPop(2);
      this._syncButtons();
    },

    startMusic(themeKey = "valley") {
      this.currentTheme = THEME_SCALES[themeKey] ? themeKey : "valley";
      this.stopMusic();
      if (this.musicMuted || document.hidden) return;
      const c = this._ensureCtx();
      if (!c || c.state !== "running") return;
      const cfg = THEME_SCALES[this.currentTheme];
      this._step = 0;

      const tick = () => {
        if (this.musicMuted || document.hidden || !this.ctx || this.ctx.state !== "running") return;
        if (this._step % 4 === 0) {
          const bFreq = cfg.bass[Math.floor(this._step / 4) % cfg.bass.length];
          this._playTone(bFreq, 1.35, "sine", cfg.gain * 0.95, 0.08, 420);
        }
        if (this._step % 2 === 0 || (this._step % 7 === 0)) {
          const nIdx = (this._step * 3 + Math.floor(this._step / 4)) % cfg.notes.length;
          const nFreq = cfg.notes[nIdx];
          this._playTone(nFreq, 0.36, cfg.wave, cfg.gain * 0.58, 0.02, 1800);
        }
        this._step = (this._step + 1) % 64;
      };
      tick();
      this._loopTimer = setInterval(tick, cfg.tempoMs);
    },

    stopMusic() {
      if (this._loopTimer) {
        clearInterval(this._loopTimer);
        this._loopTimer = null;
      }
    },

    _playTone(freq, durSec, type, vol, attack = 0.01, lpCutoff = 2600) {
      const c = this._ensureCtx();
      if (!c) return;
      try {
        const now = c.currentTime;
        const osc = c.createOscillator();
        const filt = c.createBiquadFilter();
        const g = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        filt.type = "lowpass";
        filt.frequency.setValueAtTime(lpCutoff, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(vol, now + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
        osc.connect(filt);
        filt.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + durSec + 0.03);
      } catch (_) {}
    },

    playCrystalPop(combo = 1) {
      if (this.sfxMuted) return;
      const idx = Math.max(0, Math.min(COMBO_PITCHES.length - 1, Math.floor(Number(combo || 1)) - 1));
      const base = COMBO_PITCHES[idx];
      this._playTone(base, 0.13, "triangle", 0.11, 0.005, 3600);
      this._playTone(base * 1.5, 0.09, "sine", 0.06, 0.004, 4800);
    },

    playAnvilClang(success = true) {
      if (this.sfxMuted) return;
      const ratios = [1, 1.47, 2.09, 2.84];
      ratios.forEach((r, i) => {
        this._playTone(320 * r, 0.32 - i * 0.05, i === 0 ? "triangle" : "sine", 0.09 / (i + 1), 0.003, 4500);
      });
      if (success) {
        setTimeout(() => {
          this._playTone(587.3, 0.18, "triangle", 0.09, 0.01, 3200);
          setTimeout(() => this._playTone(880, 0.28, "triangle", 0.10, 0.01, 3800), 90);
        }, 120);
      }
    },

    playSlashStrike(isCrit = false) {
      if (this.sfxMuted) return;
      const c = this._ensureCtx();
      if (!c) return;
      try {
        const now = c.currentTime;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(isCrit ? 190 : 140, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
        g.gain.setValueAtTime(isCrit ? 0.18 : 0.12, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(g); g.connect(c.destination);
        osc.start(now); osc.stop(now + 0.18);
        if (isCrit) {
          this._playTone(784, 0.16, "sawtooth", 0.07, 0.004, 3400);
        }
      } catch (_) {}
    }
  };

  const firstGesture = () => {
    AudioStudio.unlock();
    document.removeEventListener("pointerdown", firstGesture);
    document.removeEventListener("keydown", firstGesture);
  };
  document.addEventListener("pointerdown", firstGesture, { passive: true });
  document.addEventListener("keydown", firstGesture, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) AudioStudio.stopMusic();
    else if (AudioStudio._unlocked && !AudioStudio.musicMuted) AudioStudio.startMusic(AudioStudio.currentTheme);
  });

  global.AnvilAudioStudio = AudioStudio;
})(typeof window !== "undefined" ? window : globalThis);

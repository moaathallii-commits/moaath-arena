/**
 * Moaath Arena World — Pro Pre-Baked AudioBuffers & Haptics Engine v89 (Batch 5: Dynamic Layers + Reward Fanfare)
 * المسار في GitHub: js/arena_audio_pro.js
 * الترقية الشاملة في المرحلة 4:
 * 1. توليد وتخزين عينات صوتية مسبقة في الذاكرة (Pre-Baked AudioBuffers) لصفر تأخير (Zero Latency)
 * 2. مؤثرات صوتية غنية: شعاع ليزر بلازمي، انفجار عميق (Sub-Bass Explosion)، تكسّر كريستالي،
 *    كسر الأقفال، ولحن انتصار متعدد الطبقات
 * 3. تصاعد نغمي موسيقي مع الكومبو (C4 -> D4 -> E4 -> G4 -> A4 -> C5 -> D5 -> E5)
 * 4. اهتزاز لمسي ذكي متزامن (Haptic Feedback via navigator.vibrate)
 */
(function initArenaAudioProV81() {
  if (window.__ARENA_AUDIO_PRO_V81__) return;
  window.__ARENA_AUDIO_PRO_V81__ = true;

  let ctx = null;
  const buffers = new Map();
  let buffersBaked = false;
  let comboStep = 0;
  let comboResetTimer = null;

  const COMBO_SCALE = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99];

  function isMuted() {
    if (window.MythicFX && window.MythicFX.muted) return true;
    if (localStorage.getItem('moaath_audio_muted') === '1') return true;
    return false;
  }

  function vibrate(pattern) {
    if (isMuted()) return;
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (_) {}
  }

  function ensureCtx() {
    if (isMuted()) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (ctx && !buffersBaked) {
      bakeAllAudioBuffers(ctx);
    }
    return ctx;
  }

  // Pre-bake complex sound effects into RAM AudioBuffers for instant zero-latency playback
  function bakeBuffer(c, durationSec, renderFn) {
    const rate = c.sampleRate || 44100;
    const len = Math.floor(rate * durationSec);
    const buf = c.createBuffer(1, len, rate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / rate;
      data[i] = renderFn(t, durationSec);
    }
    return buf;
  }

  function bakeAllAudioBuffers(c) {
    if (buffersBaked) return;
    buffersBaked = true;
    try {
      // 1. Plasma Laser Zap (sweep + harmonic buzz)
      buffers.set('laser', bakeBuffer(c, 0.22, (t, d) => {
        const env = Math.pow(1 - t / d, 1.6);
        const freq = 1450 * Math.pow(0.14, t / d);
        const s1 = Math.sin(2 * Math.PI * freq * t);
        const s2 = Math.sin(2 * Math.PI * freq * 1.5 * t) * 0.4;
        return (s1 + s2) * env * 0.26;
      }));

      // 2. Heavy Explosion (sub-bass punch + filtered noise burst)
      buffers.set('explosion', bakeBuffer(c, 0.34, (t, d) => {
        const env = Math.pow(1 - t / d, 1.8);
        const subFreq = 125 * Math.pow(0.28, t / d);
        const sub = Math.sin(2 * Math.PI * subFreq * t) * 0.75;
        const noise = (Math.random() * 2 - 1) * Math.exp(-t * 16) * 0.55;
        return Math.max(-0.95, Math.min(0.95, (sub + noise) * env * 0.42));
      }));

      // 3. Crystal Shatter (high metallic sparkles)
      buffers.set('shatter', bakeBuffer(c, 0.16, (t, d) => {
        const env = Math.pow(1 - t / d, 2.1);
        const w1 = Math.sin(2 * Math.PI * 1980 * t);
        const w2 = Math.sin(2 * Math.PI * 2840 * t) * 0.6;
        const grit = (Math.random() * 2 - 1) * 0.35;
        return (w1 + w2 + grit) * env * 0.2;
      }));

      // 4. Chain / Lock Break
      buffers.set('lockBreak', bakeBuffer(c, 0.18, (t, d) => {
        const env = Math.pow(1 - t / d, 1.7);
        const f = t < 0.06 ? 1120 : 1640;
        return Math.sin(2 * Math.PI * f * t) * env * 0.25;
      }));
    } catch (_) {}
  }

  function playBaked(name, gainVal = 0.85) {
    const c = ensureCtx();
    if (!c) return false;
    const buf = buffers.get(name);
    if (!buf) return false;
    try {
      const src = c.createBufferSource();
      const g = c.createGain();
      src.buffer = buf;
      g.gain.setValueAtTime(gainVal, c.currentTime);
      src.connect(g);
      g.connect(c.destination);
      src.start();
      return true;
    } catch (_) {
      return false;
    }
  }

  function playTone(freq, duration, type = 'sine', gainPeak = 0.14, delay = 0, slideTo = null) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const unlockOnce = () => {
    ensureCtx();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('touchstart', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('touchstart', unlockOnce, { passive: true });

  const AudioPro81 = {
    playMatch(count = 3, explicitCombo = 0) {
      if (isMuted()) return;
      if (explicitCombo > 0) {
        comboStep = Math.min(COMBO_SCALE.length - 1, explicitCombo - 1);
      } else {
        comboStep = Math.min(COMBO_SCALE.length - 1, comboStep + 1);
      }
      clearTimeout(comboResetTimer);
      comboResetTimer = setTimeout(() => { comboStep = 0; }, 2400);

      const baseFreq = COMBO_SCALE[comboStep];
      playBaked('shatter', 0.65);
      playTone(baseFreq, 0.13, 'triangle', 0.14, 0, baseFreq * 1.08);
      playTone(baseFreq * 1.5, 0.1, 'sine', 0.07, 0.025);

      if (count >= 4 || comboStep >= 2) {
        playBaked('laser', 0.72);
        playBaked('explosion', 0.78);
        vibrate([18, 22, 28]);
      } else {
        vibrate(10);
      }
    },

    playLaserExplosion() {
      if (isMuted()) return;
      playBaked('laser', 0.9);
      playBaked('explosion', 0.95);
      vibrate([25, 20, 35]);
    },

    playLockBreak() {
      if (isMuted()) return;
      playBaked('lockBreak', 0.85);
      vibrate(16);
    },

    playSkillCast() {
      if (isMuted()) return;
      playBaked('laser', 0.95);
      playBaked('explosion', 0.9);
      playTone(523.25, 0.22, 'triangle', 0.13, 0.04, 1046.5);
      vibrate([30, 25, 45]);
    },

    playBossDefeat() {
      if (isMuted()) return;
      playBaked('explosion', 0.85);
      const notes = [392.00, 493.88, 587.33, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        playTone(f, 0.24, 'triangle', 0.14, idx * 0.075);
      });
      vibrate([40, 30, 40, 30, 60]);
    },

    playUrgencyTick(secLeft = 5) {
      if (isMuted()) return;
      playTone(secLeft <= 3 ? 920 : 680, 0.055, 'sine', 0.08, 0);
    },

    playUiClick() {
      if (isMuted()) return;
      playTone(540, 0.035, 'sine', 0.05, 0, 640);
    },

    playRewardFanfare() {
      if (isMuted()) return;
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chord.forEach((f, idx) => {
        playTone(f, 0.28, 'triangle', 0.13, idx * 0.075);
        playTone(f * 0.5, 0.22, 'sine', 0.06, idx * 0.075);
      });
      vibrate([22, 24, 34, 24, 48]);
    },

    setDynamicLayer(level = 0) {
      DynamicLayerEngine89.setIntensity(level);
    },
    stopDynamicLayers() {
      DynamicLayerEngine89.stop();
    }
  };

  const DynamicLayerEngine89 = {
    timerId: null,
    intensity: 0,
    step: 0,
    decayTimer: null,
    bossBass: [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83],
    bossArp:  [440, 523.25, 659.25, 587.33, 440, 659.25, 783.99, 659.25],

    setIntensity(lvl, holdMs = 0) {
      const next = Math.max(0, Math.min(2, Number(lvl || 0)));
      if (isMuted() || next === 0) {
        this.stop();
        return;
      }
      const changed = next !== this.intensity;
      this.intensity = next;
      if (holdMs > 0 && next === 1) {
        clearTimeout(this.decayTimer);
        this.decayTimer = setTimeout(() => {
          if (this.intensity === 1) this.stop();
        }, holdMs);
      } else {
        clearTimeout(this.decayTimer);
      }
      if (!this.timerId || changed) {
        if (this.timerId) clearInterval(this.timerId);
        const intervalMs = next === 2 ? 210 : 235;
        this.timerId = setInterval(() => this.tick(), intervalMs);
      }
    },

    tick() {
      if (isMuted() || document.hidden || this.intensity <= 0) {
        this.stop();
        return;
      }
      const idx = this.step++ % 8;
      if (idx % 2 === 0) {
        playTone(this.intensity === 2 ? this.bossBass[idx] : 98, 0.11, 'triangle', 0.055, 0, 62);
      } else {
        playTone(1480, 0.025, 'sine', 0.018, 0);
      }
      if (this.intensity === 2) {
        playTone(this.bossArp[idx], 0.14, 'sine', 0.036, 0.02);
      }
    },

    stop() {
      this.intensity = 0;
      this.step = 0;
      clearTimeout(this.decayTimer);
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) DynamicLayerEngine89.stop();
  });

  window.ArenaAudioPro89 = AudioPro81;
  window.ArenaAudioPro81 = AudioPro81;
  window.ArenaAudioPro72 = AudioPro81;

  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest('.dock-btn, .sb-tab50, .sb-fbtn56, #magicSkillBookBtn50, .btn-gold');
    if (btn) AudioPro81.playUiClick();
  }, { passive: true });

  function attachEngineAudioHooks() {
    if (!window.MoaathTowerEngine || !window.MoaathTowerEngine.TowerEngine) {
      setTimeout(attachEngineAudioHooks, 280);
      return;
    }
    const proto = window.MoaathTowerEngine.TowerEngine.prototype;
    if (proto.__audioPro81Hooked) return;
    proto.__audioPro81Hooked = true;

    const origEmit = proto._emit;
    let lastTickSec = -1;

    proto._emit = function(ev, payload) {
      try {
        if (ev === 'move' && payload) {
          const totals = payload.totals || {};
          const maxC = Number(totals.maxCombo || 1);
          const specials = Number(totals.specialsTriggered || 0);
          if (specials > 0) AudioPro81.playLaserExplosion();
          else AudioPro81.playMatch(maxC >= 2 ? 4 : 3, maxC);
          if (this.isBossFloor || (payload.feverTier || 0) >= 2 || (window.ArenaGuardian38 && window.ArenaGuardian38.active)) {
            DynamicLayerEngine89.setIntensity(2);
          } else if (maxC >= 3) {
            DynamicLayerEngine89.setIntensity(1, 6500);
          }
        } else if (ev === 'floorCleared' && payload) {
          if (payload.isBossFloor) DynamicLayerEngine89.setIntensity(2);
          else if (!(window.ArenaGuardian38 && window.ArenaGuardian38.active)) DynamicLayerEngine89.stop();
        } else if (ev === 'feverStart' && payload) {
          DynamicLayerEngine89.setIntensity((payload.tier || 1) >= 2 ? 2 : 1, 7000);
        } else if (ev === 'paused' || ev === 'gameOver') {
          DynamicLayerEngine89.stop();
        } else if (ev === 'lockBroken') {
          AudioPro81.playLockBreak();
        } else if (ev === 'skillUsed') {
          AudioPro81.playSkillCast();
        } else if (ev === 'bossDefeated' || ev === 'bossDecision') {
          DynamicLayerEngine89.stop();
          AudioPro81.playBossDefeat();
        } else if (ev === 'tick' && payload && typeof payload.timeLeftSec === 'number') {
          const sec = Math.ceil(payload.timeLeftSec);
          if (sec <= 8 && sec > 0 && sec !== lastTickSec) {
            lastTickSec = sec;
            AudioPro81.playUrgencyTick(sec);
          } else if (sec > 8) {
            lastTickSec = -1;
          }
        }
      } catch (_) {}
      return origEmit.apply(this, arguments);
    };
  }

  attachEngineAudioHooks();
})();

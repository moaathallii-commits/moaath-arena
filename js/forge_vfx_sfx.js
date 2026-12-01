// Moaath Arena — 60 FPS VFX & WebAudio SFX Engine (Lite Mode ready)
(function (global) {
  "use strict";
  const ForgeVfxSfx = {
    liteMode: false,
    muted: false,
    ctx: null,
    init(options = {}) {
      this.liteMode = Boolean(options.liteMode || localStorage.getItem("ma_lite_mode") === "1");
      this.muted = Boolean(options.muted || localStorage.getItem("ma_sfx_muted") === "1");
    },
    _audio() {
      if (this.muted) return null;
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx;
    },
    playTone(freq = 440, duration = 0.14, type = "triangle", gainVal = 0.12) {
      const ctx = this._audio();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    },
    playAnvilHit() {
      this.playTone(220, 0.1, "sawtooth", 0.14);
      setTimeout(() => this.playTone(680, 0.18, "sine", 0.12), 45);
    },
    playSuccess() {
      this.playTone(523.25, 0.12, "triangle", 0.12);
      setTimeout(() => this.playTone(659.25, 0.14, "triangle", 0.12), 90);
      setTimeout(() => this.playTone(783.99, 0.22, "sine", 0.14), 180);
    },
    playFail() {
      this.playTone(210, 0.18, "sawtooth", 0.12);
      setTimeout(() => this.playTone(155, 0.24, "sawtooth", 0.12), 130);
    },
    pulseElement(el, color = "#facc15") {
      if (!el || this.liteMode) return;
      el.style.transition = "transform 180ms ease, box-shadow 220ms ease";
      el.style.transform = "scale(1.04)";
      el.style.boxShadow = `0 0 18px ${color}`;
      setTimeout(() => { el.style.transform = "scale(1)"; el.style.boxShadow = ""; }, 220);
    }
  };
  global.MoaathForgeVfxSfx = ForgeVfxSfx;
})(typeof window !== "undefined" ? window : globalThis);

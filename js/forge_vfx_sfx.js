// Anvil Towers — Procedural Web Audio Forge SFX & Micro-VFX v2.5.1
(function (global) {
  "use strict";
  let ctx = null;

  function getCtx() {
    try {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) ctx = new AC();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    } catch (_) {
      return null;
    }
  }

  function tone(freq, dur, type, vol, slideTo) {
    const ac = getCtx();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
      gain.gain.setValueAtTime(vol || 0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (_) {}
  }

  const ForgeVfxSfx = {
    ready: false,
    init() {
      this.ready = true;
    },
    playAnvilHit() {
      tone(520, 0.09, "square", 0.12, 180);
      setTimeout(() => tone(980, 0.16, "triangle", 0.11, 640), 25);
    },
    playSuccess() {
      tone(523.25, 0.12, "triangle", 0.12);
      setTimeout(() => tone(659.25, 0.12, "triangle", 0.12), 80);
      setTimeout(() => tone(783.99, 0.22, "sine", 0.14), 160);
    },
    playFail() {
      tone(280, 0.14, "sawtooth", 0.10, 190);
      setTimeout(() => tone(175, 0.22, "sawtooth", 0.10, 110), 110);
    }
  };

  global.MoaathForgeVfxSfx = ForgeVfxSfx;
})(typeof window !== "undefined" ? window : globalThis);

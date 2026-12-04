// Anvil Towers (أبراج السندان) — Majestic Living 2.5D Blacksmith Stage v2.4.2
// Replaces primitive blocky Three.js cubes with AAA Illustrated Goron + 60fps Sparks + Hammer Shockwave
// Zero-WebGL architecture: 100% eliminates GPU context conflict with PixiJS tower boards!
(function (global) {
  "use strict";

  const GORON_SVG_FALLBACK = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">' +
    '<defs>' +
    '<radialGradient id="fg" cx="50%" cy="62%" r="65%"><stop offset="0%" stop-color="#f97316" stop-opacity="0.72"/><stop offset="52%" stop-color="#431407" stop-opacity="0.9"/><stop offset="100%" stop-color="#090d1a"/></radialGradient>' +
    '<linearGradient id="arm" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#475569"/><stop offset="50%" stop-color="#1e293b"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>' +
    '<linearGradient id="gld" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient>' +
    '</defs>' +
    '<rect width="640" height="360" fill="url(#fg)"/>' +
    '<path d="M120 360 L190 190 L260 155 L380 155 L450 190 L520 360 Z" fill="url(#arm)" stroke="url(#gld)" stroke-width="5"/>' +
    '<circle cx="215" cy="215" r="46" fill="#1e293b" stroke="url(#gld)" stroke-width="5"/>' +
    '<circle cx="425" cy="215" r="46" fill="#1e293b" stroke="url(#gld)" stroke-width="5"/>' +
    '<circle cx="320" cy="118" r="54" fill="#d6a27e" stroke="#78350f" stroke-width="3"/>' +
    '<path d="M266 105 Q320 52 374 105 L368 92 Q320 42 272 92 Z" fill="#334155" stroke="url(#gld)" stroke-width="3"/>' +
    '<path d="M270 130 Q320 218 370 130 Q345 148 320 146 Q295 148 270 130 Z" fill="#94a3b8" stroke="#475569" stroke-width="2"/>' +
    '<circle cx="301" cy="112" r="5" fill="#fde047"/><circle cx="339" cy="112" r="5" fill="#fde047"/>' +
    '<rect x="448" y="88" width="18" height="210" rx="6" fill="#78350f" stroke="#d97706" stroke-width="2"/>' +
    '<rect x="405" y="54" width="104" height="58" rx="10" fill="#1e293b" stroke="url(#gld)" stroke-width="4"/>' +
    '<path d="M200 300 L440 300 L465 325 L410 355 L230 355 L175 325 Z" fill="#0f172a" stroke="url(#gld)" stroke-width="4"/>' +
    '<ellipse cx="320" cy="300" rx="105" ry="12" fill="#f97316" opacity="0.65"/>' +
    '</svg>'
  );

  function injectStageStyles() {
    if (document.getElementById("ma-goron-stage-242-css")) return;
    const st = document.createElement("style");
    st.id = "ma-goron-stage-242-css";
    st.textContent = `
      .ma-goron-stage-242 {
        position: relative;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: radial-gradient(circle at 50% 72%, #451a03 0%, #140d18 60%, #050811 100%);
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
      }
      .ma-goron-art {
        position: absolute;
        inset: -4%;
        width: 108%;
        height: 108%;
        object-fit: cover;
        object-position: center 22%;
        transform-origin: center 55%;
        animation: maGoronBreath 4.2s ease-in-out infinite;
        transition: filter 0.25s ease, transform 0.22s ease;
        will-change: transform;
      }
      .ma-goron-stage-242.mood-talking .ma-goron-art {
        filter: brightness(1.12) saturate(1.18) drop-shadow(0 0 18px rgba(250, 204, 21, 0.45));
      }
      .ma-goron-stage-242.mood-celebrate .ma-goron-art {
        filter: brightness(1.22) saturate(1.25);
      }
      .ma-goron-stage-242.mood-stern .ma-goron-art {
        filter: contrast(1.14) saturate(1.15) brightness(0.96);
      }
      .ma-goron-stage-242.is-striking {
        animation: maGoronImpact 0.34s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .ma-goron-furnace-glow {
        position: absolute;
        inset: 0;
        background:
          radial-gradient(circle at 50% 92%, rgba(249, 115, 22, 0.44) 0%, rgba(234, 88, 12, 0.14) 40%, transparent 72%),
          linear-gradient(180deg, rgba(2, 6, 23, 0.35) 0%, transparent 25%, transparent 66%, rgba(2, 6, 23, 0.88) 100%);
        animation: maFurnacePulse 3.2s ease-in-out infinite;
        pointer-events: none;
        z-index: 2;
      }
      .ma-goron-shockwave {
        position: absolute;
        left: 50%;
        top: 66%;
        width: 24px;
        height: 24px;
        margin-left: -12px;
        margin-top: -12px;
        border-radius: 50%;
        border: 4px solid #fef08a;
        box-shadow: 0 0 28px #f97316, inset 0 0 14px #facc15;
        pointer-events: none;
        z-index: 5;
        animation: maGoronRing 0.48s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      .ma-goron-sparks {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 4;
      }
      .ma-goron-talk-bars {
        position: absolute;
        top: 10px;
        left: 10px;
        z-index: 6;
        display: none;
        align-items: flex-end;
        gap: 3px;
        height: 18px;
        padding: 3px 7px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.82);
        border: 1px solid #f59e0b;
      }
      .ma-goron-stage-242.mood-talking .ma-goron-talk-bars { display: inline-flex; }
      .ma-goron-talk-bars span {
        width: 3px;
        background: #fde047;
        border-radius: 3px;
        animation: maTalkEq 0.55s ease-in-out infinite alternate;
      }
      .ma-goron-talk-bars span:nth-child(2) { animation-delay: 0.14s; }
      .ma-goron-talk-bars span:nth-child(3) { animation-delay: 0.28s; }
      .ma-goron-talk-bars span:nth-child(4) { animation-delay: 0.08s; }
      @keyframes maGoronBreath {
        0%, 100% { transform: scale(1.01) translateY(0px); }
        50% { transform: scale(1.038) translateY(-3px); }
      }
      @keyframes maFurnacePulse {
        0%, 100% { opacity: 0.82; }
        50% { opacity: 1; }
      }
      @keyframes maGoronImpact {
        0% { transform: scale(1); filter: brightness(1); }
        25% { transform: scale(1.04) translate(-3px, 3px); filter: brightness(1.42); }
        55% { transform: scale(1.01) translate(3px, -2px); filter: brightness(1.18); }
        100% { transform: scale(1) translate(0, 0); filter: brightness(1); }
      }
      @keyframes maGoronRing {
        0% { transform: scale(0.5); opacity: 1; }
        100% { transform: scale(11); opacity: 0; }
      }
      @keyframes maTalkEq {
        0% { height: 4px; }
        100% { height: 14px; }
      }
      body.lite-fx .ma-goron-art { animation: none !important; }
      body.lite-fx .ma-goron-sparks { display: none !important; }
    `;
    document.head.appendChild(st);
  }

  const Blacksmith3DStage = {
    version: "2.4.2",
    active: false,
    hostEl: null,
    stageEl: null,
    renderer: null,
    mood: "idle",
    rafId: null,
    _sparks: [],
    _onTap: null,

    async mount(containerOrId, { onTap = null } = {}) {
      this.destroy();
      injectStageStyles();

      const host = typeof containerOrId === "string"
        ? document.getElementById(containerOrId)
        : containerOrId;
      if (!host) return false;

      this.hostEl = host;
      this._onTap = typeof onTap === "function" ? onTap : null;
      this.active = true;
      this.mood = "idle";

      host.innerHTML = `
        <div class="ma-goron-stage-242" id="ma-goron-stage-inner">
          <img class="ma-goron-art" id="ma-goron-art-img" src="./assets/forge/goron_blacksmith_stage.webp?v=129" alt="غورون الحداد الأسطوري" />
          <div class="ma-goron-furnace-glow"></div>
          <canvas class="ma-goron-sparks" id="ma-goron-sparks-cvs"></canvas>
          <div class="ma-goron-talk-bars" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
          <div style="position:absolute;bottom:8px;right:10px;z-index:6;padding:3px 9px;border-radius:999px;background:rgba(7,12,24,0.84);border:1px solid rgba(250,204,21,0.55);color:#fde047;font-size:10.5px;font-weight:900;pointer-events:none;">
            ⚒️ غورون — سيد السندان (+SS)
          </div>
          <div style="position:absolute;bottom:8px;left:10px;z-index:6;padding:3px 8px;border-radius:999px;background:rgba(7,12,24,0.78);border:1px solid rgba(249,115,22,0.5);color:#fed7aa;font-size:9.5px;font-weight:800;pointer-events:none;">
            👆 انقر لطرق السندان
          </div>
        </div>
      `;

      const img = host.querySelector("#ma-goron-art-img");
      if (img) {
        const cands = [
          "./assets/forge/goron_blacksmith_stage.webp?v=129",
          "./assets/forge/goron_blacksmith_stage.jpg?v=129",
          "./assets/forge/goron_blacksmith_stage.png?v=129",
          "./assets/forge/npc_legendary_blacksmith.webp",
          GORON_SVG_FALLBACK
        ];
        let cIdx = 0;
        img.src = cands[0];
        img.onerror = () => {
          cIdx++;
          if (cIdx < cands.length) img.src = cands[cIdx];
        };
      }

      const stageEl = host.querySelector("#ma-goron-stage-inner");
      this.stageEl = stageEl;
      if (stageEl) {
        stageEl.addEventListener("click", () => {
          this.triggerHammerStrike();
          if (this._onTap) this._onTap();
        });
      }

      this._startSparks();
      return true;
    },

    setMood(nextMood = "idle") {
      this.mood = nextMood || "idle";
      if (!this.stageEl) return;
      this.stageEl.classList.remove("mood-idle", "mood-talking", "mood-hammer", "mood-celebrate", "mood-stern");
      this.stageEl.classList.add(`mood-${this.mood}`);
      if (this.mood === "hammer" || this.mood === "celebrate") {
        this.triggerHammerStrike();
      }
    },

    triggerHammerStrike() {
      if (!this.stageEl) return;
      this.stageEl.classList.remove("is-striking");
      void this.stageEl.offsetWidth;
      this.stageEl.classList.add("is-striking");
      setTimeout(() => {
        if (this.stageEl) this.stageEl.classList.remove("is-striking");
      }, 360);

      const sw = document.createElement("div");
      sw.className = "ma-goron-shockwave";
      this.stageEl.appendChild(sw);
      setTimeout(() => sw.remove(), 500);

      const cvs = this.stageEl.querySelector("#ma-goron-sparks-cvs");
      if (cvs) {
        const cx = (cvs.width || 340) * 0.5;
        const cy = (cvs.height || 200) * 0.68;
        for (let i = 0; i < 22; i++) {
          const ang = -Math.PI * (0.1 + Math.random() * 0.8);
          const spd = 2.4 + Math.random() * 4.8;
          this._sparks.push({
            x: cx + (Math.random() - 0.5) * 28,
            y: cy + (Math.random() - 0.5) * 10,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            r: 1.5 + Math.random() * 2.5,
            life: 1,
            decay: 0.024 + Math.random() * 0.02,
            burst: true,
            c: Math.random() > 0.35 ? "#fef08a" : "#f97316"
          });
        }
      }

      if (global.MoaathForgeVfxSfx && typeof global.MoaathForgeVfxSfx.playAnvilHit === "function") {
        try { global.MoaathForgeVfxSfx.playAnvilHit(); } catch (_) {}
      }
    },

    _startSparks() {
      if (document.body.classList.contains("lite-fx") || !this.stageEl) return;
      const cvs = this.stageEl.querySelector("#ma-goron-sparks-cvs");
      if (!cvs) return;
      const w = cvs.width = cvs.offsetWidth || 360;
      const h = cvs.height = cvs.offsetHeight || 220;
      const ctx = cvs.getContext("2d");

      this._sparks = Array.from({ length: 24 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -(0.45 + Math.random() * 0.9),
        r: 1.2 + Math.random() * 2.1,
        life: 0.5 + Math.random() * 0.5,
        decay: 0,
        burst: false,
        c: Math.random() > 0.35 ? "#fbbf24" : "#f97316"
      }));

      const step = () => {
        if (!this.active || !cvs.isConnected || document.hidden) {
          this.rafId = null;
          return;
        }
        ctx.clearRect(0, 0, w, h);
        for (let i = this._sparks.length - 1; i >= 0; i--) {
          const p = this._sparks[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.burst) {
            p.vy += 0.14;
            p.life -= p.decay;
            if (p.life <= 0.02) { this._sparks.splice(i, 1); continue; }
          } else {
            p.x += Math.sin(p.y * 0.03) * 0.25;
            if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; }
          }
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.c;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        this.rafId = requestAnimationFrame(step);
      };
      this.rafId = requestAnimationFrame(step);
    },

    destroy() {
      this.active = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this._sparks = [];
      this.stageEl = null;
      this.hostEl = null;
      this._onTap = null;
      this.renderer = null;
    }
  };

  global.MoaathBlacksmith3D = Blacksmith3DStage;
})(typeof window !== "undefined" ? window : globalThis);

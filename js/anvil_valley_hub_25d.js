// Anvil Towers — Living 2.5D "Anvil Valley" Parallax Diorama Hub v2.4.0
// Zero-WebGL 60fps GPU Parallax + Living Hero Pedestal + Cinematic Landmark Zoom
(function (global) {
  "use strict";

  const VIEW_MODE_KEY = "anvil_valley_view_mode_v240";
  const fmt = (n) => Number(n || 0).toLocaleString("en-US");

  const LANDMARKS = [
    {
      id: "market",
      label: "السوق الحر",
      sub: "تداول الخامات والأسلحة",
      icon: "🏪",
      xPct: 16,
      yPct: 58,
      depth: 0.95,
      accent: "#38bdf8",
      badgeFn: () => "عمولة 2%",
      action: () => global.MoaathForgeHub && global.MoaathForgeHub.open("market")
    },
    {
      id: "forge",
      label: "ورشة السندان",
      sub: "صياغة وتطوير (+SS)",
      icon: "⚒️",
      xPct: 34,
      yPct: 52,
      depth: 1.0,
      accent: "#f97316",
      sparks: true,
      badgeFn: (hub) => {
        const wCnt = Object.keys((hub && hub.playerState && hub.playerState.inventory && hub.playerState.inventory.weapons) || {}).length;
        return wCnt > 0 ? `${wCnt} سلاح` : "اصنع سلاحك";
      },
      action: () => global.MoaathForgeHub && global.MoaathForgeHub.open("forge")
    },
    {
      id: "towers",
      label: "الأبراج الخمسة",
      sub: "خريطة الصعود (ط500)",
      icon: "🗼",
      xPct: 50,
      yPct: 24,
      depth: 0.65,
      accent: "#facc15",
      featured: true,
      badgeFn: () => {
        const cl = global.MoaathForgeTowerClient;
        const pools = (cl && cl.poolsData && cl.poolsData.pools) || {};
        const flamePool = pools.tower_flame_ash ? Number(pools.tower_flame_ash.remaining_loot_pool || 0) : 100;
        return `🪙 ${fmt(flamePool)} وعاء`;
      },
      action: () => global.MoaathForgeHub && global.MoaathForgeHub.open("towers")
    },
    {
      id: "blacksmith",
      label: "الحداد غورون 3D",
      sub: "عقد يومي • حكمة • شراء",
      icon: "🧙‍♂️",
      xPct: 37,
      yPct: 74,
      depth: 1.12,
      accent: "#fbbf24",
      badgeFn: (hub) => {
        const dc = (hub && hub.playerState && hub.playerState.daily_contract) || {};
        if (!dc.claimed && Number(dc.progress || 0) >= Number(dc.target || 1)) return "🎁 جاهز!";
        return "🎙️ صوت 3D";
      },
      action: () => global.MoaathForgeHub && global.MoaathForgeHub.open("blacksmith")
    },
    {
      id: "record",
      label: "برج الرقم القياسي",
      sub: "اكسر الرقم واربح فوراً",
      icon: "👑",
      xPct: 68,
      yPct: 45,
      depth: 0.82,
      accent: "#facc15",
      badgeFn: () => {
        const rec = global.ArenaApp && global.ArenaApp.profile && global.ArenaApp.profile.records && global.ArenaApp.profile.records.tower_match;
        return rec ? `🪙 ${fmt(rec.jackpotPts)} جائزة` : "👑 جائزة فورية";
      },
      action: () => global.ArenaApp && global.ArenaApp.startRecordFlow && global.ArenaApp.startRecordFlow("tower_match")
    },
    {
      id: "weekly",
      label: "منصة الأسبوعية",
      sub: "أفضل 3 جولات (5 عملات)",
      icon: "🏆",
      xPct: 82,
      yPct: 59,
      depth: 0.98,
      accent: "#38bdf8",
      badgeFn: () => {
        const w = global.ArenaApp && global.ArenaApp.weeklyData && global.ArenaApp.weeklyData.tower_match;
        return w ? `🪙 ${fmt(w.poolPts)} الوعاء` : "🏆 5 عملات";
      },
      action: () => global.ArenaApp && global.ArenaApp.switchTab && global.ArenaApp.switchTab("weekly")
    },
    {
      id: "pvp",
      label: "ساحة PvP",
      sub: "تحدي 1 ضد 1 وصيد الجوائز",
      icon: "⚔️",
      xPct: 88,
      yPct: 34,
      depth: 0.72,
      accent: "#f43f5e",
      badgeFn: () => {
        const c = global.ArenaApp && Array.isArray(global.ArenaApp._pvpCache232) ? global.ArenaApp._pvpCache232.length : 0;
        return c > 0 ? `🔥 ${fmt(c)} مفتوح` : "⚔️ تحدَّ الآن";
      },
      action: () => global.ArenaApp && global.ArenaApp.switchTab && global.ArenaApp.switchTab("pvp")
    }
  ];

  function playForgeChime(pitch = 520) {
    try {
      if (global.MythicFX && global.MythicFX.muted) return;
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      if (!AnvilValleyHub._ac) AnvilValleyHub._ac = new AC();
      const ctx = AnvilValleyHub._ac;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(pitch, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.45, ctx.currentTime + 0.11);
      gain.gain.setValueAtTime(0.09, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.17);
      if (navigator.vibrate) navigator.vibrate(14);
    } catch (_) {}
  }

  function injectStyles() {
    if (document.getElementById("av25d-styles")) return;
    const st = document.createElement("style");
    st.id = "av25d-styles";
    st.textContent = `
      #av25d-root {
        margin: 0 0 10px;
        width: 100%;
        direction: rtl;
        font-family: system-ui, -apple-system, Tahoma, sans-serif;
      }
      .av25d-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 7px;
      }
      .av25d-title-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 0.76rem;
        font-weight: 900;
        color: #fde047;
        background: rgba(15, 23, 42, 0.9);
        border: 1px solid rgba(250, 204, 21, 0.45);
        border-radius: 999px;
        padding: 4px 10px;
      }
      .av25d-mode-toggle {
        display: inline-flex;
        background: rgba(11, 17, 32, 0.92);
        border: 1px solid rgba(56, 189, 248, 0.4);
        border-radius: 999px;
        padding: 2px;
        gap: 2px;
      }
      .av25d-mode-btn {
        border: none;
        background: transparent;
        color: #94a3b8;
        font-size: 0.68rem;
        font-weight: 800;
        padding: 4px 9px;
        border-radius: 999px;
        cursor: pointer;
        transition: background 0.2s, color 0.2s;
      }
      .av25d-mode-btn.active {
        background: linear-gradient(135deg, #f59e0b, #d97706);
        color: #0b1120;
      }
      .av25d-viewport {
        position: relative;
        width: 100%;
        height: 368px;
        border-radius: 22px;
        overflow: hidden;
        border: 1.5px solid rgba(250, 204, 21, 0.52);
        background: radial-gradient(ellipse at 50% 15%, #1e2a4a 0%, #0b1224 55%, #050811 100%);
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.65), inset 0 0 32px rgba(245, 158, 11, 0.14);
        touch-action: pan-y;
        cursor: grab;
        user-select: none;
        -webkit-user-select: none;
        transform-origin: center center;
        transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), filter 0.24s ease;
      }
      .av25d-viewport:active { cursor: grabbing; }
      .av25d-viewport.is-zooming {
        transform: scale(1.16);
        filter: brightness(1.18);
      }
      .av25d-world-canvas {
        position: absolute;
        top: 0;
        left: 0;
        width: 170%;
        height: 100%;
        will-change: transform;
      }
      .av25d-bg-photo {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0;
        transition: opacity 0.45s ease;
        pointer-events: none;
        filter: saturate(1.12) contrast(1.04) brightness(0.86);
      }
      .av25d-bg-photo.loaded { opacity: 0.94; }
      .av25d-svg-fallback {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
      }
      .av25d-vignette {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(180deg, rgba(5, 9, 20, 0.45) 0%, transparent 24%, transparent 68%, rgba(5, 9, 20, 0.88) 100%),
          radial-gradient(circle at 50% 45%, transparent 55%, rgba(2, 6, 23, 0.55) 100%);
        pointer-events: none;
        z-index: 4;
      }
      .av25d-embers {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 5;
      }
      .av25d-pin {
        position: absolute;
        transform: translate(-50%, -50%);
        z-index: 7;
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: pointer;
        border: none;
        background: transparent;
        padding: 0;
        transition: transform 0.16s ease;
        -webkit-tap-highlight-color: transparent;
      }
      .av25d-pin:active { transform: translate(-50%, -50%) scale(0.92); }
      .av25d-pin-orb {
        position: relative;
        width: 46px;
        height: 46px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.35rem;
        background: radial-gradient(circle at 35% 30%, rgba(30, 41, 59, 0.95), rgba(7, 12, 24, 0.96));
        border: 2px solid var(--pin-c, #facc15);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.7), 0 0 18px var(--pin-c, #facc15);
        animation: av25dPinFloat 3.1s ease-in-out infinite;
      }
      .av25d-pin.is-featured .av25d-pin-orb {
        width: 56px;
        height: 56px;
        font-size: 1.65rem;
        border-width: 2.5px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.78), 0 0 26px var(--pin-c, #facc15);
      }
      .av25d-pin-ring {
        position: absolute;
        inset: -5px;
        border-radius: 50%;
        border: 1.5px solid var(--pin-c, #facc15);
        opacity: 0.55;
        animation: av25dRipple 2.4s ease-out infinite;
        pointer-events: none;
      }
      .av25d-pin-label {
        margin-top: 4px;
        padding: 2px 8px;
        border-radius: 8px;
        background: rgba(7, 12, 24, 0.9);
        border: 1px solid rgba(255, 255, 255, 0.18);
        color: #f8fafc;
        font-size: 0.68rem;
        font-weight: 900;
        white-space: nowrap;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.65);
      }
      .av25d-pin-badge {
        margin-top: 2px;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.92);
        border: 1px solid var(--pin-c, #facc15);
        color: #fde047;
        font-size: 0.58rem;
        font-weight: 900;
        white-space: nowrap;
      }
      .av25d-hero-stage {
        position: absolute;
        bottom: 10px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 9;
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 6px 12px 6px 8px;
        border-radius: 999px;
        background: linear-gradient(135deg, rgba(15, 23, 42, 0.94), rgba(30, 41, 59, 0.9));
        border: 1.5px solid rgba(250, 204, 21, 0.65);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.75), 0 0 20px rgba(250, 204, 21, 0.22);
        cursor: pointer;
        max-width: 92%;
      }
      .av25d-hero-avwrap {
        position: relative;
        width: 44px;
        height: 44px;
        flex-shrink: 0;
        animation: av25dHeroBreath 2.8s ease-in-out infinite;
      }
      .av25d-hero-av {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        object-fit: cover;
        border: 2px solid #fde047;
        background: #0b1120;
      }
      .av25d-hero-wpn {
        position: absolute;
        bottom: -3px;
        left: -5px;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: #0b1120;
        border: 1.5px solid #38bdf8;
        padding: 2px;
        object-fit: contain;
        box-shadow: 0 0 8px rgba(56, 189, 248, 0.7);
      }
      .av25d-drag-hint {
        position: absolute;
        top: 8px;
        left: 10px;
        z-index: 8;
        font-size: 0.64rem;
        font-weight: 800;
        color: #bae6fd;
        background: rgba(7, 12, 24, 0.74);
        border: 1px solid rgba(56, 189, 248, 0.35);
        padding: 3px 8px;
        border-radius: 999px;
        pointer-events: none;
      }
      .av25d-quick-dock {
        display: grid;
        grid-template-columns: 1.25fr 1fr 1fr;
        gap: 6px;
        margin-top: 8px;
      }
      .av25d-qbtn {
        border-radius: 13px;
        padding: 9px 6px;
        font-size: 0.74rem;
        font-weight: 900;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        border: 1.5px solid transparent;
        transition: transform 0.1s;
      }
      .av25d-qbtn:active { transform: translateY(2px); }
      .av25d-qbtn.primary {
        background: linear-gradient(180deg, #fef08a 0%, #f59e0b 100%);
        color: #1c1002;
        border-color: #fef9c3;
        box-shadow: 0 4px 0 #92400e;
      }
      .av25d-qbtn.secondary {
        background: linear-gradient(135deg, rgba(3, 105, 161, 0.9), rgba(15, 23, 42, 0.96));
        color: #e0f2fe;
        border-color: #38bdf8;
        box-shadow: 0 4px 0 #0c4a6e;
      }
      .av25d-qbtn.mystic {
        background: linear-gradient(135deg, rgba(88, 28, 135, 0.9), rgba(30, 27, 75, 0.95));
        color: #f3e8ff;
        border-color: #c084fc;
        box-shadow: 0 4px 0 #3b0764;
      }
      body.av25d-active #tab-home .hero-game-card.tower,
      body.av25d-active #tab-home #v105ForgeQuickBar {
        display: none !important;
      }
      @keyframes av25dPinFloat {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-5px); }
      }
      @keyframes av25dRipple {
        0% { transform: scale(0.95); opacity: 0.65; }
        100% { transform: scale(1.36); opacity: 0; }
      }
      @keyframes av25dHeroBreath {
        0%, 100% { transform: translateY(0) scale(1); }
        50% { transform: translateY(-3px) scale(1.03); }
      }
      body.lite-fx .av25d-pin-orb,
      body.lite-fx .av25d-pin-ring,
      body.lite-fx .av25d-hero-avwrap { animation: none !important; }
      body.lite-fx .av25d-embers { display: none !important; }
    `;
    document.head.appendChild(st);
  }

  function buildSvgFallbackBackdrop() {
    return `
      <svg class="av25d-svg-fallback" viewBox="0 0 1200 540" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="avSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#090f24"/>
            <stop offset="48%" stop-color="#172447"/>
            <stop offset="100%" stop-color="#1e1320"/>
          </linearGradient>
          <radialGradient id="avSunGlow" cx="50%" cy="32%" r="42%">
            <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.42"/>
            <stop offset="55%" stop-color="#dc2626" stop-opacity="0.14"/>
            <stop offset="100%" stop-color="#090f24" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="avLava" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#ea580c" stop-opacity="0"/>
            <stop offset="45%" stop-color="#f97316" stop-opacity="0.85"/>
            <stop offset="55%" stop-color="#fde047" stop-opacity="0.95"/>
            <stop offset="100%" stop-color="#ea580c" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="540" fill="url(#avSky)"/>
        <rect width="1200" height="540" fill="url(#avSunGlow)"/>
        <g fill="#e0f2fe" opacity="0.65">
          <circle cx="90" cy="52" r="1.6"/><circle cx="210" cy="84" r="1.2"/><circle cx="340" cy="40" r="1.8"/>
          <circle cx="480" cy="68" r="1.4"/><circle cx="660" cy="46" r="2"/><circle cx="810" cy="74" r="1.3"/>
          <circle cx="960" cy="50" r="1.7"/><circle cx="1110" cy="82" r="1.5"/>
        </g>
        <path d="M0 320 L140 190 L270 270 L430 155 L600 240 L760 140 L920 250 L1080 175 L1200 280 L1200 540 L0 540 Z" fill="#0d152a"/>
        <g opacity="0.92">
          <path d="M235 280 L252 135 L268 115 L284 135 L300 280 Z" fill="#2b1218" stroke="#f97316" stroke-width="2"/>
          <circle cx="268" cy="118" r="14" fill="#f97316" opacity="0.5"/>
          <path d="M400 275 L418 120 L432 95 L446 120 L464 275 Z" fill="#0f233a" stroke="#38bdf8" stroke-width="2"/>
          <circle cx="432" cy="98" r="14" fill="#38bdf8" opacity="0.5"/>
          <path d="M555 280 L578 78 L600 42 L622 78 L645 280 Z" fill="#1e1b2e" stroke="#facc15" stroke-width="3"/>
          <circle cx="600" cy="52" r="24" fill="#fde047" opacity="0.38"/>
          <path d="M745 275 L762 128 L776 105 L790 128 L808 275 Z" fill="#0d261f" stroke="#22c55e" stroke-width="2"/>
          <circle cx="776" cy="108" r="14" fill="#22c55e" opacity="0.45"/>
          <path d="M915 285 L932 140 L946 118 L960 140 L978 285 Z" fill="#1d1130" stroke="#a855f7" stroke-width="2"/>
          <circle cx="946" cy="120" r="14" fill="#a855f7" opacity="0.48"/>
        </g>
        <path d="M0 365 Q240 295 490 350 T980 330 L1200 370 L1200 540 L0 540 Z" fill="#0b1120"/>
        <path d="M180 430 Q480 380 620 445 T1040 420" fill="none" stroke="url(#avLava)" stroke-width="6" opacity="0.85"/>
        <path d="M0 455 Q320 420 600 448 T1200 442 L1200 540 L0 540 Z" fill="#070c18"/>
      </svg>
    `;
  }

  const AnvilValleyHub = {
    version: "2.4.0",
    mode: localStorage.getItem(VIEW_MODE_KEY) || "25d",
    panPct: 50,
    _emberRaf: null,
    _embers: [],
    _ac: null,
    _mounted: false,

    getMode() {
      return this.mode === "classic" ? "classic" : "25d";
    },

    setMode(m) {
      this.mode = m === "classic" ? "classic" : "25d";
      try { localStorage.setItem(VIEW_MODE_KEY, this.mode); } catch (_) {}
      document.body.classList.toggle("av25d-active", this.mode === "25d");
      this.render();
    },

    _getEquippedWeaponMeta() {
      const hub = global.MoaathForgeHub;
      const wpns = Object.values((hub && hub.playerState && hub.playerState.inventory && hub.playerState.inventory.weapons) || {});
      if (!wpns.length) return null;
      wpns.sort((a, b) => Number(b.upgrade_level || 0) - Number(a.upgrade_level || 0));
      const best = wpns[0];
      const cat = (hub && hub.liveCatalog && hub.liveCatalog.weapons && hub.liveCatalog.weapons[best.template_id]) || {};
      return {
        name: cat.ar || best.template_id,
        lvl: Number(best.upgrade_level || 0),
        icon: hub && hub.resolveAssetIcon ? hub.resolveAssetIcon(best.template_id) : "./assets/forge/wpn_iron_blade.webp"
      };
    },

    mount() {
      injectStyles();
      const tabHome = document.getElementById("tab-home");
      if (!tabHome) return;
      document.body.classList.toggle("av25d-active", this.getMode() === "25d");

      let root = document.getElementById("av25d-root");
      if (!root) {
        root = document.createElement("div");
        root.id = "av25d-root";
        const compBar = tabHome.querySelector(".companion-bar");
        if (compBar && compBar.nextSibling) {
          tabHome.insertBefore(root, compBar.nextSibling);
        } else {
          tabHome.insertBefore(root, tabHome.firstChild);
        }
      }
      this._mounted = true;
      this.render();
    },

    render() {
      const root = document.getElementById("av25d-root");
      if (!root) return;
      const is25d = this.getMode() === "25d";
      const hub = global.MoaathForgeHub;
      const app = global.ArenaApp;
      const charId = (app && app.profile && app.profile.activeCharacterId) || "buddy";
      const charName = (document.getElementById("companionName") && document.getElementById("companionName").textContent) || "بطل السندان";
      const charImg = (global.ArenaVoice && global.ArenaVoice.getCharImgUrl)
        ? global.ArenaVoice.getCharImgUrl(charId)
        : `./assets/chars/${charId}.jpg`;
      const bestWpn = this._getEquippedWeaponMeta();

      const headerBar = `
        <div class="av25d-topbar">
          <span class="av25d-title-pill">🌋 وادي السندان الحيّ • 2.5D</span>
          <div class="av25d-mode-toggle">
            <button type="button" class="av25d-mode-btn ${is25d ? "active" : ""}" data-avm="25d">🗺️ الوادي 2.5D</button>
            <button type="button" class="av25d-mode-btn ${!is25d ? "active" : ""}" data-avm="classic">📋 كلاسيكي</button>
          </div>
        </div>
      `;

      if (!is25d) {
        this.stopEmbers();
        root.innerHTML = headerBar;
        this._bindToggle(root);
        return;
      }

      const pinsHtml = LANDMARKS.map((lm) => {
        const badgeText = lm.badgeFn ? lm.badgeFn(hub) : "";
        return `
          <button type="button" class="av25d-pin ${lm.featured ? "is-featured" : ""}" data-lm="${lm.id}" data-depth="${lm.depth}" style="left:${lm.xPct}%;top:${lm.yPct}%;--pin-c:${lm.accent};">
            <div class="av25d-pin-orb">
              <span class="av25d-pin-ring"></span>
              <span>${lm.icon}</span>
            </div>
            <div class="av25d-pin-label">${lm.label}</div>
            ${badgeText ? `<div class="av25d-pin-badge">${badgeText}</div>` : ""}
          </button>
        `;
      }).join("");

      root.innerHTML = `
        ${headerBar}
        <div class="av25d-viewport" id="av25d-viewport">
          <div class="av25d-drag-hint">👆 اسحب يميناً ويساراً لاستكشاف الوادي</div>
          <div class="av25d-world-canvas" id="av25d-world">
            ${buildSvgFallbackBackdrop()}
            <img id="av25d-bg-img" class="av25d-bg-photo" src="./assets/maps/anvil_valley_25d.webp" alt="وادي السندان" />
            ${pinsHtml}
          </div>
          <div class="av25d-vignette"></div>
          <canvas class="av25d-embers" id="av25d-embers"></canvas>
          <div class="av25d-hero-stage" id="av25d-hero-stage" title="تخصيص البطل والسلاح">
            <div class="av25d-hero-avwrap">
              <img class="av25d-hero-av" src="${charImg}" onerror="this.src='./assets/chars/buddy.jpg'" alt="" />
              ${bestWpn ? `<img class="av25d-hero-wpn" src="${bestWpn.icon}" onerror="this.style.display='none'" alt="" />` : ""}
            </div>
            <div style="text-align:right;min-width:0;">
              <div style="font-size:0.75rem;font-weight:900;color:#fde047;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${charName}</div>
              <div style="font-size:0.64rem;color:#7dd3fc;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                ${bestWpn ? `⚔️ ${bestWpn.name} (+${bestWpn.lvl})` : "⚒️ اصنع سلاحك الأول في الورشة"}
              </div>
            </div>
          </div>
        </div>
        <div class="av25d-quick-dock">
          <button type="button" class="av25d-qbtn primary" id="av25d-go-towers">🗼 اصعد الأبراج</button>
          <button type="button" class="av25d-qbtn secondary" id="av25d-go-forge">⚒️ الحدادة (+SS)</button>
          <button type="button" class="av25d-qbtn mystic" id="av25d-go-book">📖 المهارات</button>
        </div>
      `;

      this._bindToggle(root);
      this._tryLoadCustomBackdrop();
      this._bindPanAndLandmarks(root);
      this.startEmbers();
    },

    _bindToggle(root) {
      root.querySelectorAll(".av25d-mode-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          playForgeChime(600);
          this.setMode(btn.getAttribute("data-avm"));
        });
      });
    },

    _tryLoadCustomBackdrop() {
      const img = document.getElementById("av25d-bg-img");
      if (!img) return;
      const candidates = [
        "./assets/maps/anvil_valley_25d.webp",
        "./assets/maps/anvil_valley_25d.jpg",
        "./assets/maps/anvil_valley_25d.png"
      ];
      let idx = 0;
      img.onload = () => img.classList.add("loaded");
      img.onerror = () => {
        idx++;
        if (idx < candidates.length) {
          img.src = candidates[idx];
        } else {
          img.style.display = "none";
        }
      };
    },

    _applyPanTransform() {
      const vp = document.getElementById("av25d-viewport");
      const world = document.getElementById("av25d-world");
      if (!vp || !world) return;
      const maxShift = Math.max(0, world.offsetWidth - vp.offsetWidth);
      const tx = -Math.round((this.panPct / 100) * maxShift);
      world.style.transform = `translate3d(${tx}px, 0, 0)`;

      const centerOffset = (this.panPct - 50) / 50;
      world.querySelectorAll(".av25d-pin").forEach((pin) => {
        const d = parseFloat(pin.getAttribute("data-depth") || "1");
        const extraX = Math.round(centerOffset * (1 - d) * 34);
        pin.style.marginLeft = `${extraX}px`;
      });
    },

    _bindPanAndLandmarks(root) {
      const vp = root.querySelector("#av25d-viewport");
      if (!vp) return;
      requestAnimationFrame(() => this._applyPanTransform());

      let dragging = false;
      let startX = 0;
      let startPan = this.panPct;
      let moved = false;

      vp.addEventListener("pointerdown", (e) => {
        dragging = true;
        moved = false;
        startX = e.clientX;
        startPan = this.panPct;
      });
      vp.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 6) moved = true;
        const sensitivity = 100 / Math.max(180, vp.offsetWidth * 0.85);
        this.panPct = Math.max(0, Math.min(100, startPan - dx * sensitivity));
        this._applyPanTransform();
      });
      const endDrag = () => { dragging = false; };
      vp.addEventListener("pointerup", endDrag);
      vp.addEventListener("pointercancel", endDrag);
      vp.addEventListener("pointerleave", endDrag);

      root.querySelectorAll(".av25d-pin").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          if (moved) { e.preventDefault(); return; }
          const lmId = btn.getAttribute("data-lm");
          const lm = LANDMARKS.find((x) => x.id === lmId);
          if (!lm) return;
          playForgeChime(lm.featured ? 460 : 580);
          vp.classList.add("is-zooming");
          setTimeout(() => {
            vp.classList.remove("is-zooming");
            try { lm.action(); } catch (_) {}
          }, 210);
        });
      });

      const heroStage = root.querySelector("#av25d-hero-stage");
      if (heroStage) {
        heroStage.addEventListener("click", () => {
          playForgeChime(640);
          if (global.ArenaApp && typeof global.ArenaApp.switchTab === "function") {
            global.ArenaApp.switchTab("profile");
          }
        });
      }

      const bTowers = root.querySelector("#av25d-go-towers");
      if (bTowers) bTowers.addEventListener("click", () => {
        playForgeChime(480);
        if (global.MoaathForgeHub) global.MoaathForgeHub.open("towers");
      });
      const bForge = root.querySelector("#av25d-go-forge");
      if (bForge) bForge.addEventListener("click", () => {
        playForgeChime(540);
        if (global.MoaathForgeHub) global.MoaathForgeHub.open("forge");
      });
      const bBook = root.querySelector("#av25d-go-book");
      if (bBook) bBook.addEventListener("click", () => {
        playForgeChime(660);
        if (global.SkillBook50) global.SkillBook50.open("book");
        else if (typeof global.openSkillBookFallback58 === "function") global.openSkillBookFallback58("book");
      });
    },

    startEmbers() {
      this.stopEmbers();
      if (document.body.classList.contains("lite-fx")) return;
      const cvs = document.getElementById("av25d-embers");
      if (!cvs) return;
      const w = cvs.width = cvs.offsetWidth || 360;
      const h = cvs.height = cvs.offsetHeight || 368;
      const ctx = cvs.getContext("2d");
      this._embers = Array.from({ length: 24 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vy: 0.35 + Math.random() * 0.75,
        vx: (Math.random() - 0.5) * 0.35,
        r: 1.2 + Math.random() * 2.1,
        a: 0.35 + Math.random() * 0.55,
        c: Math.random() > 0.3 ? "#fbbf24" : "#f97316"
      }));
      const tick = () => {
        if (!document.getElementById("av25d-embers") || document.hidden || document.body.classList.contains("lite-fx")) {
          this._emberRaf = null;
          return;
        }
        ctx.clearRect(0, 0, w, h);
        for (const p of this._embers) {
          p.y -= p.vy;
          p.x += p.vx + Math.sin(p.y * 0.02) * 0.25;
          if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; }
          ctx.globalAlpha = p.a;
          ctx.fillStyle = p.c;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        this._emberRaf = requestAnimationFrame(tick);
      };
      this._emberRaf = requestAnimationFrame(tick);
    },

    stopEmbers() {
      if (this._emberRaf) {
        cancelAnimationFrame(this._emberRaf);
        this._emberRaf = null;
      }
    }
  };

  global.MoaathAnvilValley25D = AnvilValleyHub;

  function hookValley() {
    const app = global.ArenaApp;
    if (app && !app.__av25dHooked) {
      app.__av25dHooked = true;
      const origSync = typeof app.syncProfile === "function" ? app.syncProfile.bind(app) : null;
      if (origSync) {
        app.syncProfile = async function (...args) {
          const r = await origSync(...args);
          setTimeout(() => AnvilValleyHub.mount(), 80);
          return r;
        };
      }
      const origSwitch = typeof app.switchTab === "function" ? app.switchTab.bind(app) : null;
      if (origSwitch) {
        app.switchTab = function (tab) {
          const r = origSwitch(tab);
          if (tab === "home") setTimeout(() => AnvilValleyHub.mount(), 60);
          else AnvilValleyHub.stopEmbers();
          return r;
        };
      }
    }
    if (document.getElementById("tab-home") && !document.getElementById("tab-home").classList.contains("hidden")) {
      AnvilValleyHub.mount();
    }
  }

  global.addEventListener("moaath:forge:synced", () => {
    if (AnvilValleyHub._mounted) AnvilValleyHub.render();
  });
  setTimeout(hookValley, 500);
  setTimeout(hookValley, 1800);
})(window);

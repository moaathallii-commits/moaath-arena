// Anvil Towers — Living 2.5D "Anvil Valley" Hub v2.4.2 (AAA Visuals + Smart Drop-Value Motivator)
// Zero-WebGL 60fps GPU Parallax + Inertial Drag + 5-Tower Smart Loot Values + 5th-Tower Aspiration Bar
(function (global) {
  "use strict";
  try {
    const _preBg = new Image();
    _preBg.decoding = "async";
    _preBg.src = "./assets/maps/anvil_valley_25d.webp?v=133";
  } catch (_) {}

  const VIEW_MODE_KEY = "anvil_valley_view_mode_v241";
  const fmt = (n) => Number(n || 0).toLocaleString("en-US");

  const TOWER_DROP_TIERS = {
    tower_flame_ash: {
      tier: 1, icon: "🔥", shortAr: "الرماد والحديد", accent: "#f97316",
      xPct: 16, yPct: 33, depth: 0.78,
      valueRangeAr: "4–18 سبيكة (دخول: 5 / 3 مجاني)", maxSingleAr: "18 سبيكة", recommendedWpn: "+0 إلى +3",
      mats: ["mat_scrap", "mat_steel", "mat_crude_oil"],
      summitTag: "نصل الجحيم المتأجج",
      defaultMin: 4, defaultMax: 18
    },
    tower_frost_storm: {
      tier: 2, icon: "❄️", shortAr: "الصقيع الساكن", accent: "#38bdf8",
      xPct: 33, yPct: 24, depth: 0.72,
      valueRangeAr: "12–52 سبيكة (دخول: 15 / 20 🔥)", maxSingleAr: "52 سبيكة", recommendedWpn: "+3 إلى +6",
      mats: ["mat_frost_shard", "mat_steel", "mat_energy_core"],
      summitTag: "رمح الصقيع الأبدي",
      defaultMin: 12, defaultMax: 52
    },
    tower_four_legends: {
      tier: 5, icon: "👑", shortAr: "السندان المطلق (ط500)", accent: "#facc15",
      xPct: 50, yPct: 16, depth: 0.62, featured: true,
      valueRangeAr: "180–950+ سبيكة (دخول: 250)", maxSingleAr: "👑 خزينة ط500", recommendedWpn: "+8 إلى +SS",
      mats: ["mat_anvil_essence", "mat_guardian_heart", "mat_mythic_blueprint"],
      summitTag: "خزينة الأساطير + مخطوطة ط500",
      defaultMin: 180, defaultMax: 950
    },
    tower_roots_venom: {
      tier: 3, icon: "⚡", shortAr: "العاصفة المسنّنة", accent: "#22c55e",
      xPct: 68, yPct: 24, depth: 0.72,
      valueRangeAr: "30–145 سبيكة (دخول: 40)", maxSingleAr: "145 سبيكة", recommendedWpn: "+5 إلى +8",
      mats: ["mat_storm_crystal", "mat_chrono_gears", "mat_boss_shard"],
      summitTag: "صولجان شجرة العالم",
      defaultMin: 30, defaultMax: 145
    },
    tower_dawn_eclipse: {
      tier: 4, icon: "🌑", shortAr: "السموم والكسوف", accent: "#a855f7",
      xPct: 84, yPct: 33, depth: 0.78,
      valueRangeAr: "75–360 سبيكة (دخول: 100)", maxSingleAr: "360 سبيكة", recommendedWpn: "+7 إلى +10",
      mats: ["mat_crimson_venom", "mat_eclipse_dust", "mat_molten_obsidian"],
      summitTag: "سيف السماء المطلق",
      defaultMin: 75, defaultMax: 360
    }
  };

  const FOREGROUND_PINS = [
    {
      id: "market_pvp",
      label: "السوق & PvP",
      icon: "🏪",
      xPct: 19,
      yPct: 72,
      depth: 1.05,
      accent: "#38bdf8",
      badgeFn: () => {
        const c = global.ArenaApp && Array.isArray(global.ArenaApp._pvpCache232) ? global.ArenaApp._pvpCache232.length : 0;
        return c > 0 ? `⚔️ ${fmt(c)} PvP • 2%` : "تداول 2%";
      },
      action: () => global.MoaathForgeHub && global.MoaathForgeHub.open("market")
    },
    {
      id: "forge_home",
      label: "ورشة السندان (+SS)",
      icon: "⚒️",
      xPct: 50,
      yPct: 68,
      depth: 1.0,
      accent: "#f97316",
      badgeFn: (hub) => {
        const dc = (hub && hub.playerState && hub.playerState.daily_contract) || {};
        if (!dc.claimed && Number(dc.progress || 0) >= Number(dc.target || 1)) return "🎁 عقد الحداد جاهز!";
        const wCnt = Object.keys((hub && hub.playerState && hub.playerState.inventory && hub.playerState.inventory.weapons) || {}).length;
        return wCnt > 0 ? `⚔️ ${fmt(wCnt)} سلاح • 🧙‍♂️ 3D` : "اصنع سلاحك";
      },
      action: () => global.MoaathForgeHub && global.MoaathForgeHub.open("forge")
    },
    {
      id: "weekly_record",
      label: "منصة الأبطال",
      icon: "🏆",
      xPct: 82,
      yPct: 69,
      depth: 1.05,
      accent: "#facc15",
      badgeFn: () => {
        const w = global.ArenaApp && global.ArenaApp.weeklyData && global.ArenaApp.weeklyData.tower_match;
        return w ? `🪙 ${fmt(w.poolPts)} الوعاء` : "🏆 5 عملات";
      },
      action: () => global.ArenaApp && global.ArenaApp.switchTab && global.ArenaApp.switchTab("weekly")
    }
  ];

  function playForgeChime(pitch = 540) {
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
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.4, ctx.currentTime + 0.11);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.16);
      if (navigator.vibrate) navigator.vibrate(12);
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
        gap: 6px;
        font-size: 0.76rem;
        font-weight: 900;
        color: #fef08a;
        background: linear-gradient(135deg, rgba(30, 41, 59, 0.94), rgba(15, 23, 42, 0.96));
        border: 1.5px solid rgba(250, 204, 21, 0.55);
        border-radius: 999px;
        padding: 4px 11px;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
      }
      .av25d-live-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #22c55e;
        box-shadow: 0 0 8px #4ade80;
        display: inline-block;
      }
      .av25d-mode-toggle {
        display: inline-flex;
        background: rgba(11, 17, 32, 0.95);
        border: 1.5px solid rgba(250, 204, 21, 0.42);
        border-radius: 999px;
        padding: 2px;
        gap: 2px;
      }
      .av25d-mode-btn {
        border: none;
        background: transparent;
        color: #cbd5e1;
        font-size: 0.68rem;
        font-weight: 800;
        padding: 4px 10px;
        border-radius: 999px;
        cursor: pointer;
        transition: background 0.18s, color 0.18s;
      }
      .av25d-mode-btn.active {
        background: linear-gradient(135deg, #fde047, #d97706);
        color: #1c1002;
      }

      /* 2.5D Panorama Viewport */
      .av25d-viewport {
        position: relative;
        width: 100%;
        height: 332px;
        border-radius: 22px;
        overflow: hidden;
        border: 1.5px solid rgba(250, 204, 21, 0.58);
        background: radial-gradient(ellipse at 50% 18%, #1d2b4e 0%, #0a1224 58%, #040710 100%);
        box-shadow: 0 16px 38px rgba(0, 0, 0, 0.72), inset 0 0 28px rgba(245, 158, 11, 0.16);
        touch-action: none;
        cursor: grab;
        user-select: none;
        -webkit-user-select: none;
        transform-origin: center center;
        transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), filter 0.22s ease;
      }
      .av25d-viewport:active { cursor: grabbing; }
      .av25d-viewport.is-zooming {
        transform: scale(1.13);
        filter: brightness(1.15);
      }

      .av25d-world-canvas {
        position: absolute;
        top: 0;
        left: 0;
        width: 158%;
        height: 100%;
        direction: ltr;
        will-change: transform;
      }
      .av25d-bg-photo {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 46%;
        opacity: 0;
        transition: opacity 0.4s ease;
        pointer-events: none;
        filter: saturate(1.14) contrast(1.06);
      }
      .av25d-bg-photo.loaded { opacity: 1; }

      .av25d-vignette {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(180deg, rgba(5, 9, 20, 0.42) 0%, transparent 20%, transparent 74%, rgba(5, 9, 20, 0.72) 100%);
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

      /* Side Quick-Pan Arrows */
      .av25d-pan-arrow {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        z-index: 10;
        width: 28px;
        height: 44px;
        border-radius: 10px;
        border: 1px solid rgba(250, 204, 21, 0.48);
        background: rgba(7, 12, 24, 0.72);
        color: #fde047;
        font-size: 0.95rem;
        font-weight: 900;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(4px);
      }
      .av25d-pan-arrow.left { left: 6px; }
      .av25d-pan-arrow.right { right: 6px; }

      /* Gilded Dark-Glass Landmark Pills (matching approved AAA mockup!) */
      .av25d-glass-pin {
        position: absolute;
        transform: translate(-50%, -50%);
        z-index: 7;
        direction: rtl;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        padding: 4px 8px;
        border-radius: 11px;
        background: rgba(8, 14, 28, 0.84);
        backdrop-filter: blur(6px);
        border: 1.5px solid var(--pin-c, #facc15);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.72), 0 0 14px var(--pin-glow, rgba(250, 204, 21, 0.28));
        cursor: pointer;
        color: #f8fafc;
        transition: transform 0.14s ease, box-shadow 0.18s ease;
        -webkit-tap-highlight-color: transparent;
      }
      .av25d-glass-pin:active { transform: translate(-50%, -50%) scale(0.93); }
      .av25d-glass-pin.is-selected {
        transform: translate(-50%, -50%) scale(1.09);
        background: rgba(15, 23, 42, 0.96);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.85), 0 0 22px var(--pin-c, #facc15);
        z-index: 8;
      }
      .av25d-glass-pin.is-featured {
        border-width: 2px;
        background: linear-gradient(145deg, rgba(48, 30, 8, 0.9), rgba(11, 17, 32, 0.92));
      }
      .av25d-gp-title {
        font-size: 0.65rem;
        font-weight: 900;
        white-space: nowrap;
        display: flex;
        align-items: center;
        gap: 3px;
        color: #fff;
      }
      .av25d-gp-val {
        font-size: 0.6rem;
        font-weight: 900;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(250, 204, 21, 0.16);
        border: 1px solid rgba(250, 204, 21, 0.5);
        color: #fde047;
        white-space: nowrap;
      }
      .av25d-gp-locked {
        color: #94a3b8;
        border-color: rgba(148, 163, 184, 0.45);
        background: rgba(30, 41, 59, 0.65);
      }

      /* Smart Drop-Value Motivator Card (Below Valley) */
      .av25d-loot-card {
        margin-top: 8px;
        border-radius: 18px;
        padding: 10px 11px;
        background: linear-gradient(155deg, rgba(18, 28, 52, 0.96), rgba(7, 12, 24, 0.98));
        border: 1.5px solid var(--lc-c, rgba(250, 204, 21, 0.55));
        box-shadow: 0 10px 24px rgba(0, 0, 0, 0.45);
      }
      .av25d-tier-ladder {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 4px;
        margin: 7px 0 8px;
      }
      .av25d-tier-step {
        border-radius: 10px;
        padding: 5px 3px;
        text-align: center;
        background: rgba(7, 12, 24, 0.85);
        border: 1px solid rgba(148, 163, 184, 0.25);
        cursor: pointer;
        transition: transform 0.12s, border-color 0.18s;
      }
      .av25d-tier-step.active {
        border-color: var(--ts-c, #facc15);
        background: rgba(30, 41, 59, 0.92);
        box-shadow: 0 0 12px var(--ts-glow, rgba(250, 204, 21, 0.3));
        transform: translateY(-2px);
      }
      .av25d-tier-step.is-fifth {
        border-color: rgba(250, 204, 21, 0.6);
        background: linear-gradient(180deg, rgba(120, 53, 15, 0.35), rgba(7, 12, 24, 0.92));
      }
      .av25d-mats-row {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        margin: 6px 0 8px;
      }
      .av25d-mat-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 7px;
        border-radius: 9px;
        background: rgba(2, 6, 23, 0.86);
        border: 1px solid rgba(250, 204, 21, 0.28);
        font-size: 0.67rem;
        color: #e2e8f0;
      }
      .av25d-mat-pill img {
        width: 17px;
        height: 17px;
        object-fit: contain;
      }

      /* 3 Gilded Circular Action Orbs (matching approved AAA mockup!) */
      .av25d-orbs-row {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
        margin-top: 10px;
        text-align: center;
      }
      .av25d-orb-btn {
        background: transparent;
        border: none;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 5px;
        color: #f8fafc;
        font-size: 0.74rem;
        font-weight: 900;
        padding: 2px;
      }
      .av25d-orb-circle {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        background: radial-gradient(circle at 35% 30%, #243456, #090f1f);
        border: 2.5px solid #d4af37;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.65), inset 0 0 14px rgba(250, 204, 21, 0.25);
        transition: transform 0.12s ease;
      }
      .av25d-orb-btn:active .av25d-orb-circle { transform: scale(0.92); }

      /* v2.4.2 Ultra-Clean Living-World Mode: removes 4 stacked top bars so Valley shines unobstructed! */
      body.av25d-active #workspaceBar,
      body.av25d-active #tab-home .companion-bar,
      body.av25d-active #tab-home #nextMilestoneBar13,
      body.av25d-active #tab-home #dailyQuestsBox13,
      body.av25d-active #tab-home .hero-game-card.tower,
      body.av25d-active #tab-home #v105ForgeQuickBar,
      body.av25d-active #tab-home #v94QuickStrip,
      body.av25d-active #ma-forge-fab,
      body.av25d-active .support-fab22,
      body.av25d-active .quick-play-fab18 {
        display: none !important;
      }
      .av25d-hero-chip242 {
        position: absolute;
        top: 8px;
        right: 8px;
        z-index: 10;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 3px 9px 3px 5px;
        border-radius: 999px;
        background: rgba(7, 12, 24, 0.82);
        border: 1px solid rgba(250, 204, 21, 0.55);
        backdrop-filter: blur(5px);
        cursor: pointer;
      }
      .av25d-hero-chip242 img {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        object-fit: cover;
        border: 1.5px solid #fde047;
      }
      .av25d-rune-pin {
        position: absolute;
        transform: translate(-50%, -50%);
        z-index: 7;
        border: none;
        background: transparent;
        padding: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: pointer;
        transition: transform 0.14s ease;
        -webkit-tap-highlight-color: transparent;
      }
      .av25d-rune-pin:active { transform: translate(-50%, -50%) scale(0.9); }
      .av25d-rune-pin.is-selected { transform: translate(-50%, -50%) scale(1.16); z-index: 9; }
      .av25d-rune-orb {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1rem;
        background: radial-gradient(circle at 35% 30%, rgba(28, 39, 66, 0.94), rgba(6, 10, 22, 0.94));
        border: 2px solid var(--pin-c, #facc15);
        box-shadow: 0 4px 12px rgba(0,0,0,0.75), 0 0 14px var(--pin-glow, rgba(250,204,21,0.5));
      }
      .av25d-rune-pin.is-featured .av25d-rune-orb {
        width: 40px;
        height: 40px;
        font-size: 1.2rem;
        border-width: 2.5px;
      }
      .av25d-rune-val {
        margin-top: 2px;
        padding: 0 5px;
        border-radius: 999px;
        background: rgba(6, 10, 22, 0.86);
        border: 1px solid var(--pin-c, #facc15);
        color: #fde047;
        font-size: 0.56rem;
        font-weight: 900;
        direction: ltr;
        white-space: nowrap;
      }
      .av25d-ltr-num {
        direction: ltr;
        unicode-bidi: isolate;
        display: inline-block;
      }
      body.lite-fx .av25d-embers { display: none !important; }
    `;
    document.head.appendChild(st);
  }

  const AnvilValleyHub = {
    version: "2.4.1",
    mode: localStorage.getItem(VIEW_MODE_KEY) || "25d",
    selectedTowerId: "tower_flame_ash",
    panPct: 50,
    _velX: 0,
    _inertiaRaf: null,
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

    _computeTowerLootRange(tid, hub) {
      const meta = TOWER_DROP_TIERS[tid] || TOWER_DROP_TIERS.tower_flame_ash;
      const liveMats = (hub && hub.liveCatalog && hub.liveCatalog.materials) || {};
      const prices = meta.mats
        .map((mId) => Number((liveMats[mId] && liveMats[mId].refPrice) || 0))
        .filter((p) => p > 0);
      if (!prices.length) {
        return { minVal: meta.defaultMin, maxVal: meta.defaultMax, label: meta.valueRangeAr };
      }
      const minP = Math.min(...prices);
      const maxP = Math.max(...prices);
      const tierMult = meta.tier === 5 ? 4.5 : (1 + (meta.tier - 1) * 0.55);
      const estMin = Math.max(meta.defaultMin, Math.round(minP));
      const estMax = Math.max(meta.defaultMax, Math.round(maxP * tierMult));
      return {
        minVal: estMin,
        maxVal: estMax,
        label: meta.tier === 5
          ? `👑 <span class="av25d-ltr-num">${fmt(estMin)}–${fmt(estMax)}+</span> 🪙`
          : `🪙 <span class="av25d-ltr-num">${fmt(estMin)}–${fmt(estMax)}</span>`
      };
    },

    _getBestWeaponLevel() {
      const hub = global.MoaathForgeHub;
      const wpns = Object.values((hub && hub.playerState && hub.playerState.inventory && hub.playerState.inventory.weapons) || {});
      if (!wpns.length) return 0;
      return wpns.reduce((mx, w) => Math.max(mx, Number(w.upgrade_level || 0)), 0);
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
      try {
        this.render();
      } catch (renderErr) {
        console.error("[AnvilValley] render failed:", renderErr);
        document.body.classList.remove("av25d-active");
      }
    },

    render() {
      const root = document.getElementById("av25d-root");
      if (!root) return;
      const is25d = this.getMode() === "25d";
      const hub = global.MoaathForgeHub;
      const client = global.MoaathForgeTowerClient;
      const releases = (hub && hub.liveCatalog && hub.liveCatalog.catalog_releases && hub.liveCatalog.catalog_releases.towers) || {};
      const isSandbox = Boolean(hub && hub.playerState && hub.playerState.is_sandbox);
      const pools = (client && client.poolsData && client.poolsData.pools) || {};
      const fourTreasury = (client && client.poolsData && client.poolsData.four_legends_treasury) || { pool_amount: 0 };
      const liveMats = (hub && hub.liveCatalog && hub.liveCatalog.materials) || {};

      const headerBar = `
        <div class="av25d-topbar">
          <span class="av25d-title-pill"><span class="av25d-live-dot"></span> وادي السندان الحيّ • v3.0.1</span>
          <button type="button" id="av25d-thrones-top-btn" style="padding:5px 10px;border-radius:999px;border:1px solid #facc1588;background:rgba(15,23,42,0.92);color:#fde047;font-size:0.68rem;font-weight:900;cursor:pointer;">👑 العروش والدفتر</button>
        </div>
      `;

      if (!is25d) {
        this.stopEmbers();
        root.innerHTML = headerBar;
        this._bindToggle(root);
        return;
      }

      const towerOrder = ["tower_flame_ash", "tower_frost_storm", "tower_four_legends", "tower_roots_venom", "tower_dawn_eclipse"];
      const towerPinsHtml = towerOrder.map((tid) => {
        const meta = TOWER_DROP_TIERS[tid];
        const status = (releases[tid] && releases[tid].status) || (tid === "tower_flame_ash" ? "available" : "coming_soon");
        const isLocked = status !== "available" && !isSandbox;
        const lootInfo = this._computeTowerLootRange(tid, hub);
        const sel = this.selectedTowerId === tid;
        const tFourAmt = Math.floor(Number(fourTreasury.pool_amount || 0));
        const compactTag = tid === "tower_four_legends"
          ? (tFourAmt > 0 ? `👑 ${fmt(tFourAmt)}` : "👑 500")
          : `${isLocked ? "🔒" : ""}${fmt(lootInfo.maxVal)}🪙`;

        return `
          <button type="button" class="av25d-rune-pin ${meta.featured ? "is-featured" : ""} ${sel ? "is-selected" : ""}"
            data-tower-pin="${tid}" data-depth="${meta.depth}" title="${meta.shortAr}"
            style="left:${meta.xPct}%;top:${meta.yPct}%;--pin-c:${meta.accent};--pin-glow:${meta.accent}66;">
            <span class="av25d-rune-orb">${meta.icon}</span>
            <span class="av25d-rune-val" style="${isLocked ? "opacity:0.75;color:#cbd5e1;" : ""}">${compactTag}</span>
          </button>
        `;
      }).join("");

      const fgPinsHtml = FOREGROUND_PINS.map((fp) => {
        const shortLbl = fp.id === "forge_home" ? "السندان" : (fp.id === "market_pvp" ? "السوق" : "الأسبوعية");
        return `
          <button type="button" class="av25d-rune-pin" data-fg-pin="${fp.id}" data-depth="${fp.depth}" title="${fp.label}"
            style="left:${fp.xPct}%;top:${fp.yPct}%;--pin-c:${fp.accent};--pin-glow:${fp.accent}55;">
            <span class="av25d-rune-orb">${fp.icon}</span>
            <span class="av25d-rune-val" style="direction:rtl;color:#f8fafc;">${shortLbl}</span>
          </button>
        `;
      }).join("");

      const selMeta = TOWER_DROP_TIERS[this.selectedTowerId] || TOWER_DROP_TIERS.tower_flame_ash;
      const selStatus = (releases[this.selectedTowerId] && releases[this.selectedTowerId].status) || (this.selectedTowerId === "tower_flame_ash" ? "available" : "coming_soon");
      const selLocked = selStatus !== "available" && !isSandbox;
      const selLoot = this._computeTowerLootRange(this.selectedTowerId, hub);
      const bestLvl = this._getBestWeaponLevel();
      const fifthPct = Math.min(100, Math.round((bestLvl / 10) * 100));

      const ladderSteps = ["tower_flame_ash", "tower_frost_storm", "tower_roots_venom", "tower_dawn_eclipse", "tower_four_legends"].map((tid) => {
        const m = TOWER_DROP_TIERS[tid];
        const lInfo = this._computeTowerLootRange(tid, hub);
        const active = tid === this.selectedTowerId;
        return `
          <button type="button" class="av25d-tier-step ${active ? "active" : ""} ${m.tier === 5 ? "is-fifth" : ""}"
            data-step-tid="${tid}" style="--ts-c:${m.accent};--ts-glow:${m.accent}55;">
            <div style="font-size:0.86rem;line-height:1.1;">${m.icon}</div>
            <div style="font-size:0.56rem;color:#cbd5e1;font-weight:800;margin-top:2px;">برج ${m.tier}</div>
            <div style="font-size:0.58rem;color:#fde047;font-weight:900;margin-top:1px;">${m.maxSingleAr}</div>
          </button>
        `;
      }).join("");

      const matChipsHtml = selMeta.mats.map((mId) => {
        const lm = liveMats[mId] || {};
        const fallbackNames = {
          mat_scrap: ["خردة السندان", 2],
          mat_crude_oil: ["زيت خام", 4],
          mat_steel: ["فولاذ خام", 6],
          mat_volcanic_ash: ["رماد بركاني", 7],
          mat_frost_shard: ["شظايا جليد خام", 9],
          mat_energy_core: ["قلب طاقة مستقر", 22],
          mat_storm_crystal: ["بلور البرق المركّز", 28],
          mat_chrono_gears: ["مسننات الزمن", 32],
          mat_boss_shard: ["شظية زعيم", 24],
          mat_protect_stone: ["حجر حماية", 45],
          mat_blueprint: ["مخطط صياغة", 65]
        };
        const fb = fallbackNames[mId] || [mId, 20];
        const mName = lm.ar || fb[0];
        const mPrice = Number(lm.refPrice || fb[1]);
        const iconSrc = hub && hub.resolveAssetIcon ? hub.resolveAssetIcon(mId) : "./assets/forge/mat_scrap.webp";
        return `
          <span class="av25d-mat-pill">
            <img src="${iconSrc}" onerror="this.style.display='none'" alt="" />
            <span>${mName}</span>
            <b style="color:#4ade80;">🪙 ${fmt(mPrice)}</b>
          </span>
        `;
      }).join("");

      root.innerHTML = `
        ${headerBar}
        <div class="av25d-viewport" id="av25d-viewport">
          ${(() => {
            const p = (global.ArenaApp && global.ArenaApp.profile) || {};
            const cid = (global.normalizeAnvilHeroId ? global.normalizeAnvilHeroId(p.activeCharacterId) : (p.activeCharacterId || "hero_kael"));
            const avUrl = (global.ArenaVoice && global.ArenaVoice.getCharImgUrl) ? global.ArenaVoice.getCharImgUrl(cid) : `./assets/chars/${cid}.webp`;
            const xpVal = fmt(p.xp || 0);
            const myPow290 = fmt((hub && hub.playerState && hub.playerState.hero_profile && hub.playerState.hero_profile.power_score) || 100);
            const myHLvl = (hub && hub.playerState && hub.playerState.hero_profile && hub.playerState.hero_profile.level) || 1;
            return `<div class="av25d-hero-chip242" id="av25d-hero-chip-btn" title="غرفة البطل والعتاد"><img src="${avUrl}" onerror="this.src='./assets/chars/hero_kael.webp'" alt="" /><span style="font-size:0.64rem;font-weight:900;color:#fde047;">Lv.${myHLvl} • ⚡${myPow290}</span></div>`;
          })()}
          <button type="button" class="av25d-pan-arrow left" id="av25d-pan-left" aria-label="يسار">‹</button>
          <button type="button" class="av25d-pan-arrow right" id="av25d-pan-right" aria-label="يمين">›</button>
          <div class="av25d-world-canvas" id="av25d-world">
            <img id="av25d-bg-img" class="av25d-bg-photo" src="./assets/maps/anvil_valley_25d.webp?v=133" alt="وادي السندان" />
            ${towerPinsHtml}
            ${fgPinsHtml}
          </div>
          <div class="av25d-vignette"></div>
          <canvas class="av25d-embers" id="av25d-embers"></canvas>
        </div>

        <!-- Smart Drop-Value Motivator & 5th-Tower Progression Ladder -->
        <div class="av25d-loot-card" style="--lc-c:${selMeta.accent};">
          ${(() => {
            const hotOrder = ["tower_flame_ash", "tower_frost_storm", "tower_roots_venom", "tower_dawn_eclipse"];
            const hotId = (client && client.poolsData && client.poolsData.hot_tower_id) || hotOrder[Math.floor(Date.now() / (6 * 3600 * 1000)) % 4];
            const hotMeta = TOWER_DROP_TIERS[hotId] || TOWER_DROP_TIERS.tower_flame_ash;
            const remMs = (Math.floor(Date.now() / (6 * 3600 * 1000)) + 1) * 6 * 3600 * 1000 - Date.now();
            const rh = Math.floor(remMs / 3600000);
            const rm = Math.floor((remMs % 3600000) / 60000);
            return `<div id="av25d-hot-tower-bar" data-hot-tid="${hotId}" style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 8px;margin-bottom:6px;border-radius:9px;background:linear-gradient(90deg,rgba(234,88,12,0.24),rgba(15,23,42,0.88));border:1px solid #f9731688;cursor:pointer;">
              <span style="font-size:0.68rem;font-weight:900;color:#fde047;">🔥 البرج المتوهّج الآن: <b style="color:#fff;">${hotMeta.shortAr}</b> (+20% خامات نادرة)</span>
              <span style="font-size:0.63rem;color:#fdba74;font-weight:800;white-space:nowrap;">⏳ ${rh}س ${rm}د</span>
            </div>`;
          })()}
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong style="color:#fde047;font-size:0.78rem;">💎 سلّم قيمة الغنائم نحو البرج الخامس</strong>
            <span style="font-size:0.65rem;color:#7dd3fc;font-weight:800;">جاهزيتك للبرج 5: <b>${fifthPct}%</b> <span dir="ltr">(+${bestLvl}/+10)</span></span>
          </div>
          <div class="av25d-tier-ladder">${ladderSteps}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
            <div style="font-size:0.76rem;font-weight:900;color:#fff;">
              ${selMeta.icon} ${selMeta.shortAr}
              <span style="font-size:0.66rem;color:#94a3b8;font-weight:700;">(سلاح موصى: ${selMeta.recommendedWpn})</span>
            </div>
            <span style="font-size:0.72rem;font-weight:900;color:#4ade80;">${selLoot.label}</span>
          </div>
          <div class="av25d-mats-row">${matChipsHtml}</div>
          <div style="display:grid;grid-template-columns:1.35fr 1fr;gap:6px;">
            <button type="button" id="av25d-enter-sel-tower" style="padding:9px;border:none;border-radius:11px;background:linear-gradient(135deg,${selMeta.accent},#1d4ed8);color:#fff;font-size:0.76rem;font-weight:900;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.45);">
              ${selLocked ? "🗺️ معاينة خريطة البرج" : `⚔️ اصعد ${selMeta.shortAr} الآن`}
            </button>
            <button type="button" id="av25d-go-blacksmith" style="padding:9px;border:1px solid #f59e0b;border-radius:11px;background:rgba(15,23,42,0.92);color:#fde047;font-size:0.74rem;font-weight:900;cursor:pointer;">
              ⚒️ مسرح غورون الحيّ
            </button>
          </div>
          ${(() => {
            const inv = (hub && hub.playerState && hub.playerState.inventory) || {};
            const wpns = Object.values(inv.weapons || {});
            const bestWpn = wpns.sort((a, b) => Number(b.upgrade_level || 0) - Number(a.upgrade_level || 0))[0] || null;
            const cps = (hub && hub.playerState && hub.playerState.tower_checkpoints) || {};
            const t1Cps = Object.keys(cps.tower_flame_ash || {}).map(Number).filter((n) => n > 0);
            const t1Max = t1Cps.length ? Math.max(...t1Cps) : 0;
            let goalMsg = "";
            let goalBtn = "";
            let goalAction = "forge";
            const hProf = (hub && hub.playerState && hub.playerState.hero_profile) || null;
            const eqGearCnt = hProf && hProf.equipped_gear ? Object.keys(hProf.equipped_gear).length : 0;
            if (eqGearCnt < 4) {
              goalMsg = `🦸 خطوة سريعة: جهّز عتاد بطلك (${eqGearCnt}/4 خانات) من صناديق غرفة البطل لرفع قوتك!`;
              goalBtn = "غرفة البطل ←";
              goalAction = "hero";
            } else if (bestWpn && Number(bestWpn.upgrade_level || 0) < 3) {
              const nm = hub ? hub.getItemNameAr(bestWpn.template_id) : "سلاحك";
              const nxt = Number(bestWpn.upgrade_level || 0) + 1;
              goalMsg = `🎯 خطوة واحدة: طوّر «${nm}» إلى +${nxt} (نجاح مضمون 100% +12% ضرر)`;
              goalBtn = "طوّر الآن ←";
              goalAction = "forge";
            } else if (t1Max < 25) {
              goalMsg = `🎯 خطوة واحدة للهدف: ابلغ الطابق 25 في «الرماد والحديد» لفتح «برج الصقيع الساكن»!`;
              goalBtn = "اصعد ←";
              goalAction = "towers";
            } else if (bestWpn && Number(bestWpn.upgrade_level || 0) < 10) {
              const nm = hub ? hub.getItemNameAr(bestWpn.template_id) : "سلاحك";
              const nxt = Number(bestWpn.upgrade_level || 0) + 1;
              goalMsg = `🎯 هدفك التالي: رفع «${nm}» إلى +${nxt} لتعزيز جاهزيتك للبرج الخامس`;
              goalBtn = "السندان ←";
              goalAction = "forge";
            }
            if (!goalMsg) return "";
            return `<div id="av25d-nearmiss-bar" data-action="${goalAction}" style="margin-top:7px;padding:6px 9px;border-radius:9px;background:rgba(14,165,233,0.12);border:1px solid rgba(56,189,248,0.45);display:flex;align-items:center;justify-content:space-between;gap:6px;cursor:pointer;">
              <span style="font-size:0.67rem;color:#e0f2fe;font-weight:800;line-height:1.35;">${goalMsg}</span>
              <span style="flex:0 0 auto;font-size:0.66rem;padding:3px 8px;border-radius:999px;background:#0284c7;color:#fff;font-weight:900;">${goalBtn}</span>
            </div>`;
          })()}
        </div>

        <!-- 3 Gilded Circular Action Orbs (clean, zero duplication) -->
        <div class="av25d-orbs-row">
          <button type="button" class="av25d-orb-btn" id="av25d-orb-hero">
            <div class="av25d-orb-circle">🦸</div>
            <span>غرفة البطل</span>
          </button>
          <button type="button" class="av25d-orb-btn" id="av25d-orb-towers">
            <div class="av25d-orb-circle">⚔️</div>
            <span>صعود الأبراج</span>
          </button>
          <button type="button" class="av25d-orb-btn" id="av25d-orb-book">
            <div class="av25d-orb-circle">📖</div>
            <span>المهارات</span>
          </button>
          <button type="button" class="av25d-orb-btn" id="av25d-orb-streak">
            <div class="av25d-orb-circle">🏆</div>
            <span>مسار 360</span>
          </button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:7px;">
          <button type="button" id="av25d-story-btn" style="padding:8px 10px;border-radius:11px;border:1px solid #f59e0b88;background:rgba(15,23,42,0.92);color:#fde047;font-size:0.74rem;font-weight:900;cursor:pointer;">📖 قصة أبراج السندان</button>
          <button type="button" id="av25d-whispers-btn" style="padding:8px 10px;border-radius:11px;border:1px solid #a855f788;background:rgba(15,23,42,0.92);color:#e9d5ff;font-size:0.74rem;font-weight:900;cursor:pointer;">🔑 همسات الحراس (${(global.AnvilCenturyWhispersV3 ? global.AnvilCenturyWhispersV3.getUnlockedCount() : 0)}/175${(global.AnvilCenturyWhispersV3 && global.AnvilCenturyWhispersV3.getPendingKeysCount() > 0) ? ` • ${global.AnvilCenturyWhispersV3.getPendingKeysCount()} 🔑` : ""})</button>
        </div>
      `;

      this._bindToggle(root);
      this._loadBackdrop();
      this._bindInteractions(root);
      const stBtn = root.querySelector("#av25d-story-btn");
      if (stBtn) stBtn.onclick = () => { if (global.AnvilStoryIntroV3) global.AnvilStoryIntroV3.open(0); };
      const thTopBtn = root.querySelector("#av25d-thrones-top-btn");
      if (thTopBtn) thTopBtn.onclick = () => { if (global.MoaathForgeHub) global.MoaathForgeHub.open("thrones"); };
      const orbHero = root.querySelector("#av25d-orb-hero");
      if (orbHero) orbHero.onclick = () => { if (global.MoaathForgeHub) global.MoaathForgeHub.open("hero"); };
      const hotBar = root.querySelector("#av25d-hot-tower-bar");
      if (hotBar) {
        hotBar.onclick = () => {
          const hTid = hotBar.getAttribute("data-hot-tid") || "tower_flame_ash";
          if (global.MoaathForgeHub && typeof global.MoaathForgeHub.openTower === "function") {
            global.MoaathForgeHub.openTower(hTid);
          }
        };
      }
      const nmBar = root.querySelector("#av25d-nearmiss-bar");
      if (nmBar) {
        nmBar.onclick = () => {
          const act = nmBar.getAttribute("data-action") || "forge";
          if (global.MoaathForgeHub && typeof global.MoaathForgeHub.open === "function") {
            global.MoaathForgeHub.open(act);
          }
        };
      }
      const whBtn = root.querySelector("#av25d-whispers-btn");
      if (whBtn) whBtn.onclick = () => { if (global.AnvilCenturyWhispersV3) global.AnvilCenturyWhispersV3.openArchive(); };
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

    _loadBackdrop() {
      const img = document.getElementById("av25d-bg-img");
      if (!img) return;
      const cands = [
        "./assets/maps/anvil_valley_25d.webp?v=133",
        "./assets/maps/anvil_valley_25d.jpg?v=129",
        "./assets/maps/anvil_valley_25d.png"
      ];
      let idx = 0;
      img.onload = () => img.classList.add("loaded");
      img.onerror = () => {
        idx++;
        if (idx < cands.length) img.src = cands[idx];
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
      world.querySelectorAll(".av25d-rune-pin, .av25d-glass-pin").forEach((pin) => {
        const d = parseFloat(pin.getAttribute("data-depth") || "1");
        const extraX = Math.round(centerOffset * (1 - d) * 28);
        pin.style.marginLeft = `${extraX}px`;
      });
    },

    _smoothPanTo(targetPct) {
      const target = Math.max(0, Math.min(100, targetPct));
      if (this._inertiaRaf) cancelAnimationFrame(this._inertiaRaf);
      const step = () => {
        const diff = target - this.panPct;
        if (Math.abs(diff) < 0.35) {
          this.panPct = target;
          this._applyPanTransform();
          this._inertiaRaf = null;
          return;
        }
        this.panPct += diff * 0.18;
        this._applyPanTransform();
        this._inertiaRaf = requestAnimationFrame(step);
      };
      this._inertiaRaf = requestAnimationFrame(step);
    },

    _openTowerWithZoom(tid) {
      const vp = document.getElementById("av25d-viewport");
      playForgeChime(480);
      if (vp) vp.classList.add("is-zooming");
      setTimeout(() => {
        if (vp) vp.classList.remove("is-zooming");
        if (global.MoaathForgeHub && typeof global.MoaathForgeHub.openTower === "function") {
          global.MoaathForgeHub.openTower(tid);
        } else if (global.MoaathForgeHub) {
          if (global.MoaathTowerAscentMap) global.MoaathTowerAscentMap.selectedTowerId = tid;
          global.MoaathForgeHub.open("towers");
        }
      }, 190);
    },

    _bindInteractions(root) {
      const vp = root.querySelector("#av25d-viewport");
      if (!vp) return;
      requestAnimationFrame(() => this._applyPanTransform());

      let dragging = false;
      let startX = 0;
      let lastX = 0;
      let startPan = this.panPct;
      let moved = false;

      vp.addEventListener("pointerdown", (e) => {
        if (e.target && e.target.closest(".av25d-pan-arrow")) return;
        if (this._inertiaRaf) { cancelAnimationFrame(this._inertiaRaf); this._inertiaRaf = null; }
        dragging = true;
        moved = false;
        startX = e.clientX;
        lastX = e.clientX;
        startPan = this.panPct;
        this._velX = 0;
      });
      vp.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const stepDx = e.clientX - lastX;
        lastX = e.clientX;
        if (Math.abs(dx) > 6) moved = true;
        const sens = 100 / Math.max(160, vp.offsetWidth * 0.78);
        this._velX = -stepDx * sens;
        this.panPct = Math.max(0, Math.min(100, startPan - dx * sens));
        this._applyPanTransform();
      });
      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        if (Math.abs(this._velX) > 0.35) {
          const glide = () => {
            this._velX *= 0.90;
            this.panPct = Math.max(0, Math.min(100, this.panPct + this._velX));
            this._applyPanTransform();
            if (Math.abs(this._velX) > 0.12 && this.panPct > 0 && this.panPct < 100) {
              this._inertiaRaf = requestAnimationFrame(glide);
            } else {
              this._inertiaRaf = null;
            }
          };
          this._inertiaRaf = requestAnimationFrame(glide);
        }
      };
      vp.addEventListener("pointerup", endDrag);
      vp.addEventListener("pointercancel", endDrag);
      vp.addEventListener("pointerleave", endDrag);

      const pLeft = root.querySelector("#av25d-pan-left");
      const pRight = root.querySelector("#av25d-pan-right");
      if (pLeft) pLeft.addEventListener("click", (e) => { e.stopPropagation(); playForgeChime(620); this._smoothPanTo(this.panPct - 35); });
      if (pRight) pRight.addEventListener("click", (e) => { e.stopPropagation(); playForgeChime(620); this._smoothPanTo(this.panPct + 35); });

      // Tower pins: 1st tap selects & highlights its Drop Value card, 2nd tap enters its Ascent Map!
      root.querySelectorAll("[data-tower-pin]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          if (moved) { e.preventDefault(); return; }
          const tid = btn.getAttribute("data-tower-pin");
          if (this.selectedTowerId === tid) {
            this._openTowerWithZoom(tid);
          } else {
            playForgeChime(580);
            this.selectedTowerId = tid;
            this.render();
          }
        });
      });

      // Tier ladder buttons below the valley
      root.querySelectorAll("[data-step-tid]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const tid = btn.getAttribute("data-step-tid");
          const meta = TOWER_DROP_TIERS[tid];
          playForgeChime(560);
          this.selectedTowerId = tid;
          if (meta) this.panPct = Math.max(0, Math.min(100, (meta.xPct - 15) * 1.4));
          this.render();
        });
      });

      // Foreground landmark pins
      root.querySelectorAll("[data-fg-pin]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          if (moved) { e.preventDefault(); return; }
          const fid = btn.getAttribute("data-fg-pin");
          const fp = FOREGROUND_PINS.find((x) => x.id === fid);
          if (!fp) return;
          playForgeChime(540);
          vp.classList.add("is-zooming");
          setTimeout(() => {
            vp.classList.remove("is-zooming");
            try { fp.action(); } catch (_) {}
          }, 190);
        });
      });

      const heroChip = root.querySelector("#av25d-hero-chip-btn");
      if (heroChip) heroChip.addEventListener("click", (e) => { e.stopPropagation(); if (global.ArenaApp && global.ArenaApp.switchTab) global.ArenaApp.switchTab("profile"); });
      const enterBtn = root.querySelector("#av25d-enter-sel-tower");
      if (enterBtn) enterBtn.addEventListener("click", () => this._openTowerWithZoom(this.selectedTowerId));

      const bsBtn = root.querySelector("#av25d-go-blacksmith");
      if (bsBtn) bsBtn.addEventListener("click", () => {
        playForgeChime(500);
        if (global.MoaathForgeHub) global.MoaathForgeHub.open("blacksmith");
      });

      const oTow = root.querySelector("#av25d-orb-towers");
      if (oTow) oTow.addEventListener("click", () => this._openTowerWithZoom(this.selectedTowerId));

      const oBook = root.querySelector("#av25d-orb-book");
      if (oBook) oBook.addEventListener("click", () => {
        playForgeChime(650);
        if (global.SkillBook50) global.SkillBook50.open("book");
        else if (typeof global.openSkillBookFallback58 === "function") global.openSkillBookFallback58("book");
      });

      const oStr = root.querySelector("#av25d-orb-streak");
      if (oStr) oStr.addEventListener("click", () => {
        playForgeChime(610);
        if (global.ArenaApp && typeof global.ArenaApp.switchTab === "function") global.ArenaApp.switchTab("streak");
      });
    },

    startEmbers() {
      this.stopEmbers();
      if (document.body.classList.contains("lite-fx")) return;
      const cvs = document.getElementById("av25d-embers");
      if (!cvs) return;
      const w = cvs.width = cvs.offsetWidth || 360;
      const h = cvs.height = cvs.offsetHeight || 332;
      const ctx = cvs.getContext("2d");
      this._embers = Array.from({ length: 22 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vy: 0.35 + Math.random() * 0.7,
        vx: (Math.random() - 0.5) * 0.3,
        r: 1.2 + Math.random() * 2.0,
        a: 0.4 + Math.random() * 0.5,
        c: Math.random() > 0.32 ? "#fbbf24" : "#f97316"
      }));
      const tick = () => {
        if (!document.getElementById("av25d-embers") || document.hidden || document.body.classList.contains("lite-fx")) {
          this._emberRaf = null;
          return;
        }
        ctx.clearRect(0, 0, w, h);
        for (const p of this._embers) {
          p.y -= p.vy;
          p.x += p.vx + Math.sin(p.y * 0.025) * 0.22;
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
      if (this._emberRaf) { cancelAnimationFrame(this._emberRaf); this._emberRaf = null; }
      if (this._inertiaRaf) { cancelAnimationFrame(this._inertiaRaf); this._inertiaRaf = null; }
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
  setTimeout(hookValley, 450);
  setTimeout(hookValley, 1600);
})(window);

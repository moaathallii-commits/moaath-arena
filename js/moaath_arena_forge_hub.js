// Moaath Arena — Master Integration Hub v1.7.0 (Phase 2 Pro UX + Sub-Modal + Bottom Toast + Full Market)
(function (global) {
  "use strict";

  const WORKER_URL = "https://moaath-arena-forge-worker.moaathallii.workers.dev";
  const MODULE_LIST = [
    "js/forge_catalog.js",
    "js/local_cache_manager.js",
    "js/forge_vfx_sfx.js",
    "js/tower_weapon_engine.js",
    "js/tower_ascent_map.js",
    "js/anvil_story_intro_v3.js",
    "js/tower_century_whispers_v3.js",
    "js/tower_roguelike_blessings_v3.js",
    "js/anvil_share_card_v3.js",
    "js/hero_room_ui_v3.js",
    "js/anvil_thrones_ledger_v3.js",
    "js/endless_survival_battle.js",
    "js/extraction_tower_ui.js",
    "js/blacksmith_voice_engine.js",
    "js/blacksmith_3d_stage.js",
    "js/blacksmith_voice_kb.js",
    "js/forge_workshop_ui.js",
    "js/marketplace_ui.js",
    "js/anvil_valley_hub_25d.js",
    "js/blacksmith_rare_weapons_v250.js",
    "js/forge_embers_wallet_v250.js",
    "js/admin_forge_liveops.js"
  ];

  const _svgUri = (s) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  const TOOL_SVG_FALLBACKS = {
    tool_instant_extract: _svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0b1328"/><circle cx="24" cy="24" r="11" fill="none" stroke="#facc15" stroke-width="4"/><circle cx="24" cy="24" r="5" fill="#38bdf8"/><path d="M32 32 L52 52 M44 44 L50 38 M48 48 L54 42" stroke="#fde047" stroke-width="4" stroke-linecap="round"/></svg>'),
    tool_bomb_defuser:    _svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0b1328"/><circle cx="30" cy="30" r="15" fill="#0f293a" stroke="#38bdf8" stroke-width="3.5"/><circle cx="30" cy="30" r="7" fill="#22c55e"/><path d="M41 41 L54 54" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/><path d="M30 11 L30 17 M30 43 L30 49 M11 30 L17 30 M43 30 L49 30" stroke="#7dd3fc" stroke-width="2.5" stroke-linecap="round"/></svg>'),
    tool_bomb_detector:   _svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0b1328"/><circle cx="30" cy="30" r="15" fill="#0f293a" stroke="#38bdf8" stroke-width="3.5"/><circle cx="30" cy="30" r="7" fill="#22c55e"/><path d="M41 41 L54 54" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/></svg>'),
    tool_chrono_vial:     _svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0b1328"/><rect x="20" y="10" width="24" height="5" rx="2" fill="#facc15"/><rect x="20" y="49" width="24" height="5" rx="2" fill="#facc15"/><path d="M23 15 L41 15 L33 32 L41 49 L23 49 L31 32 Z" fill="#0ea5e9" fill-opacity="0.38" stroke="#7dd3fc" stroke-width="2.5"/><polygon points="27,47 37,47 32,37" fill="#38bdf8"/></svg>'),
    tool_field_oil:       _svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0b1328"/><rect x="26" y="10" width="12" height="7" rx="2" fill="#cbd5e1"/><path d="M26 17 L38 17 L48 34 A16 16 0 1 1 16 34 Z" fill="#f59e0b" fill-opacity="0.82" stroke="#fef08a" stroke-width="2.5"/><circle cx="28" cy="40" r="4" fill="#fef08a" opacity="0.7"/></svg>'),
    tool_arcane_charge:   _svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0b1328"/><polygon points="36,8 16,35 30,35 24,56 48,28 34,28" fill="#c084fc" stroke="#fef08a" stroke-width="2.5" stroke-linejoin="round"/></svg>'),
    tool_master_temper:   _svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0b1328"/><rect x="29" y="24" width="7" height="30" rx="3" fill="#b45309"/><rect x="16" y="12" width="32" height="16" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="3"/><path d="M46 10 L54 18 M12 10 L18 16" stroke="#fde047" stroke-width="2.5" stroke-linecap="round"/></svg>')
  };

  const ICON_ALIAS_MAP = {
    wpn_brass_hourglass: "assets/forge/wpn_brass_hourglass.webp?v=157",
    wpn_combo_spark: "assets/forge/wpn_spark_sword.webp",
    wpn_silver_harvester: "assets/forge/wpn_hunter_dagger.webp",
    wpn_crimson_staff: "assets/forge/wpn_tome_scepter.webp",
    wpn_abyssal_cleaver: "assets/forge/wpn_guardian_axe.webp",
    wpn_chrono_frost: "assets/forge/wpn_chrono_blade.webp?v=157",
    wpn_phantom_relic: "assets/forge/wpn_survivor_amulet.webp?v=157",
    wpn_mythic_tempest: "assets/forge/wpn_mythic_glacier.webp",
    wpn_mythic_plague: "assets/forge/wpn_mythic_worldtree.webp",
    wpn_mythic_eclipse: "assets/forge/wpn_mythic_celestial.webp",
    bp_mythic_inferno: "assets/forge/mat_mythic_blueprint.webp",
    bp_mythic_tempest: "assets/forge/mat_mythic_blueprint.webp",
    bp_mythic_plague: "assets/forge/mat_mythic_blueprint.webp",
    bp_mythic_eclipse: "assets/forge/mat_mythic_blueprint.webp",
    tool_instant_extract: "assets/forge/tool_instant_extract.webp",
    tool_bomb_defuser: "assets/forge/tool_bomb_defuser.webp",
    tool_bomb_detector: "assets/forge/tool_bomb_defuser.webp",
    tool_chrono_vial: "assets/forge/tool_chrono_vial.webp",
    tool_purify_bomb: "assets/forge/tool_purify_bomb.webp",
    tool_fury_draught: "assets/forge/tool_fury_draught.webp",
    tool_runic_aegis: "assets/forge/tool_runic_aegis.webp",
    tool_safe_pouch: "assets/forge/tool_safe_pouch.webp",
    tool_hunter_charm: "assets/forge/tool_hunter_charm.webp",
    tool_warp_scroll: "assets/forge/tool_warp_scroll.webp",
    tool_overforge_elixir: "assets/forge/tool_overforge_elixir.webp",
    tool_golden_surge: "assets/forge/tool_golden_surge.webp",
    tool_guild_elixir: "assets/forge/tool_golden_surge.webp",
    tool_field_oil: "assets/forge/tool_overforge_elixir.webp",
    tool_master_temper: "assets/forge/tool_master_temper.webp",
    tool_protect_stone: "assets/forge/tool_protect_stone.webp",
    mat_protect_stone: "assets/forge/tool_protect_stone.webp",
    tool_celestial_elixir: "assets/forge/tool_celestial_elixir.webp",
    mat_crude_oil: "assets/forge/mat_crude_oil.webp",
    mat_volcanic_ash: "assets/forge/mat_volcanic_ash.webp",
    mat_frost_shard: "assets/forge/mat_frost_shard.webp",
    mat_storm_crystal: "assets/forge/mat_storm_crystal.webp",
    mat_crimson_venom: "assets/forge/mat_crimson_venom.webp",
    mat_eclipse_dust: "assets/forge/mat_eclipse_dust.webp",
    mat_molten_obsidian: "assets/forge/mat_molten_obsidian.webp",
    mat_chrono_gears: "assets/forge/mat_chrono_gears.webp",
    mat_anvil_essence: "assets/forge/mat_anvil_essence.webp",
    mat_guardian_heart: "assets/forge/mat_guardian_heart.webp",
    mat_blueprint: "assets/forge/mat_goron_blueprint.webp",
    mat_boss_shard: "assets/forge/mat_guardian_heart.webp",
    mat_goron_blueprint: "assets/forge/mat_goron_blueprint.webp",
    mat_mythic_blueprint: "assets/forge/mat_mythic_blueprint.webp",
    mat_blank_rune: "assets/forge/mat_blank_rune.webp",
    rune_crit: "assets/forge/rune_crit.webp",
    rune_luck: "assets/forge/rune_luck.webp",
    rune_durability: "assets/forge/rune_durability.webp",
    rune_chrono: "assets/forge/rune_chrono.webp",
    rune_pierce: "assets/forge/rune_pierce.webp"
  };

  const TOOL_DESC_FALLBACK = {
    tool_instant_extract: "خروج فوري آمن بجميع غنائمك من أي طابق عند الخطر.",
    tool_bomb_defuser: "يكشف القنابل الموقوتة للزعماء ويُبطلها فوراً مع كشف المكعبات المخفية.",
    tool_bomb_detector: "يكشف القنابل الموقوتة للزعماء ويُبطلها فوراً مع كشف المكعبات المخفية.",
    tool_chrono_vial: "يجمّد مؤقت القتال مؤقتاً لتنفيذ كومبو قاتل.",
    tool_field_oil: "يُصلح +50% من متانة سلاحك ميدانياً داخل البرج.",
    tool_arcane_charge: "يشحن طاقة كتاب المهارات السحري فوراً.",
    tool_master_temper: "يرفع نسبة نجاح تطوير السلاح في السندان بنسبة +15%."
  };

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src^="${src}"]`)) return resolve();
      const s = document.createElement("script");
      s.src = src + "?v=157";
      s.async = false;
      s.onload = resolve;
      s.onerror = () => reject(new Error("Failed to load " + src));
      document.head.appendChild(s);
    });
  }

  function injectStyles() {
    if (document.getElementById("ma-forge-hub-styles")) return;
    const style = document.createElement("style");
    style.id = "ma-forge-hub-styles";
    style.textContent = `
      #ma-forge-fab {
        position: fixed; bottom: 84px; right: 12px; z-index: 625;
        display: flex; align-items: center; gap: 7px; padding: 8px 13px;
        border-radius: 999px; border: 2px solid #f59e0b;
        background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
        color: #fef3c7; font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
        font-size: 13px; font-weight: 800; box-shadow: 0 8px 24px rgba(0,0,0,0.55);
        cursor: pointer; direction: rtl;
      }
      #ma-forge-fab img { width: 24px; height: 24px; object-fit: contain; }
      #ma-forge-modal {
        position: fixed; top: 54px; left: 0; right: 0; bottom: 72px; z-index: 99980; display: none; flex-direction: column;
        background: radial-gradient(circle at top, #131f3a 0%, #060a16 62%);
        color: #f8fafc; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; direction: rtl;
      }
      #ma-forge-modal .ma-hub-header { display: none !important; }
      #ma-forge-modal .ma-hub-status { display: none !important; }
      #ma-forge-modal.open { display: flex; }
      .ma-hub-header {
        display: flex; align-items: center; justify-content: space-between;
        padding: 12px 14px; background: rgba(15, 23, 42, 0.96);
        border-bottom: 1px solid rgba(245, 158, 11, 0.35);
      }
      .ma-hub-title { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 900; color: #fbbf24; }
      .ma-hub-close {
        padding: 6px 12px; border-radius: 8px; border: 1px solid #475569;
        background: #1e293b; color: #f8fafc; font-weight: 700; cursor: pointer;
      }
      .ma-hub-tabs {
        display: flex; gap: 6px; overflow-x: auto; padding: 7px 10px; justify-content: center;
        background: rgba(11, 17, 32, 0.96); border-bottom: 1px solid #1e293b;
      }
      .ma-hub-tab {
        flex: 0 0 auto; padding: 8px 12px; border-radius: 10px; border: 1px solid #334155;
        background: #131c31; color: #cbd5e1; font-size: 12.5px; font-weight: 700; cursor: pointer;
      }
      .ma-hub-tab.active {
        background: linear-gradient(135deg, #f59e0b, #b45309); border-color: #fde047; color: #fff;
        box-shadow: 0 4px 12px rgba(245, 158, 11, 0.28);
      }
      .ma-hub-body { flex: 1; overflow-y: auto; padding: 10px 11px 26px; -webkit-overflow-scrolling: touch; }
      .ma-hub-status {
        margin-bottom: 10px; padding: 9px 12px; border-radius: 11px;
        background: linear-gradient(135deg, #131c31, #0b1120);
        border: 1px solid rgba(245, 158, 11, 0.32); font-size: 12px; color: #7dd3fc;
        display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px;
      }
      .ma-hub-card {
        background: rgba(19, 28, 49, 0.92); border: 1px solid #24324d; border-radius: 14px;
        padding: 12px; margin-bottom: 12px; box-shadow: 0 6px 18px rgba(0,0,0,0.3); contain: layout style;
      }
      .ma-hub-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(138px, 1fr)); gap: 9px;
      }
      .ma-hub-item {
        background: #0b1120; border: 1px solid #334155; border-radius: 11px;
        padding: 9px; text-align: center; display: flex; flex-direction: column; justify-content: space-between;
      }
      .ma-hub-item img {
        width: 60px; height: 60px; object-fit: contain; display: block; margin: 0 auto 6px;
      }
      /* Bottom-docked Toast: never overlaps header, close button, or tab bar */
      .ma-hub-toast {
        position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); z-index: 100060;
        padding: 10px 16px; border-radius: 12px; background: rgba(10, 16, 32, 0.98); border: 1.5px solid #38bdf8;
        color: #f8fafc; font-size: 12.5px; font-weight: 800; box-shadow: 0 10px 30px rgba(0,0,0,0.85);
        display: none; direction: rtl; max-width: 92vw; text-align: center; line-height: 1.5;
      }
      /* Dedicated RPG Sub-Modal (Anvil, Extraction Report, Dismantle) */
      #ma-sub-modal {
        position: fixed; inset: 0; z-index: 100020; display: none; align-items: center; justify-content: center;
        padding: 14px; background: rgba(2, 6, 23, 0.86);  direction: rtl;
        font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
      }
      #ma-sub-modal.open { display: flex; }
      .ma-sub-card {
        width: 100%; max-width: 440px; max-height: 88vh; overflow-y: auto;
        background: linear-gradient(160deg, #131f3a, #080e1d);
        border: 1.5px solid #f59e0b; border-radius: 18px; padding: 15px; color: #f8fafc;
        box-shadow: 0 20px 50px rgba(0,0,0,0.8), 0 0 24px rgba(245, 158, 11, 0.22);
      }
      @keyframes maAnvilPulse {
        0% { transform: scale(1); filter: brightness(1); }
        35% { transform: scale(1.12); filter: brightness(1.45) drop-shadow(0 0 18px #facc15); }
        100% { transform: scale(1); filter: brightness(1); }
      }
      .ma-anvil-hit { animation: maAnvilPulse 0.42s ease-out; }
      @keyframes maOmegaPulse {
        0%, 100% { box-shadow: 0 0 18px rgba(239,68,68,0.45), inset 0 0 16px rgba(147,51,234,0.28); }
        50% { box-shadow: 0 0 34px rgba(239,68,68,0.85), inset 0 0 26px rgba(220,38,38,0.45); }
      }

      /* Extraction Mode: hide 9,999,999 record chase overlays & legacy end modals */
      body.ma-in-extraction-mode #tmPhase10Hud,
      body.ma-in-extraction-mode #tm10Chase,
      body.ma-in-extraction-mode #resultOverlay,
      body.ma-in-extraction-mode #tmEndModal,
      body.ma-in-extraction-mode [id*="recordChase"],
      body.ma-in-extraction-mode [class*="record-bar"] {
        display: none !important;
      }
      body.ma-in-extraction-mode #moaathTowerOverlay {
        padding-bottom: 58px !important;
        box-sizing: border-box !important;
      }
      body:not(.ma-in-extraction-mode) #ma-extraction-hud,
      #moaathTowerOverlay.hidden #ma-extraction-hud,
      #moaathTowerOverlay[style*="display: none"] #ma-extraction-hud,
      #moaathTowerOverlay[style*="display:none"] #ma-extraction-hud {
        display: none !important;
      }
      body.ma-in-extraction-mode .ma-ext-hidden {
        display: none !important;
      }
      /* Prevent Fever/Hype banner from jumping the 8x8 board up & down */
      /* v2.4.2: keep overkill / floor-clear banners above board and NEVER covering bottom skill button */
      body.ma-in-extraction-mode #tmOverkillBanner941,
      body.ma-in-extraction-mode [id*="OverkillBanner"],
      body.ma-in-extraction-mode [id*="CombatBanner"],
      .tm-combat-banner941,
      body.ma-in-extraction-mode .tm-combat-banner941,
      body.ma-in-extraction-mode [id*="overkill"],
      body.ma-in-extraction-mode [class*="overkill"] {
        top: 52px !important;
        bottom: auto !important;
        z-index: 99992 !important;
        pointer-events: none !important;
      }
      body.ma-in-extraction-mode [id*="fever"],
      body.ma-in-extraction-mode [class*="fever"] {
        transition: opacity 0.15s ease !important;
      }
      /* Neutralize violent screen-shake classes across Tower gameplay for rock-solid smoothness */
      .tm11-shaking,
      .juice20-shake-soft,
      .juice20-shake-hard,
      .vfx81-shake-sm,
      .vfx81-shake-md,
      .vfx81-shake-lg,
      .tm-shake,
      .tm-shaking,
      .screen-shake,
      .board-shake,
      #moaathTowerOverlay.tm11-shaking,
      #moaathTowerOverlay .tm11-shaking,
      #moaathTowerOverlay .juice20-shake-soft,
      #moaathTowerOverlay .juice20-shake-hard,
      #moaathTowerOverlay [class*="shake"] {
        animation: none !important;
        transform: none !important;
      }
    `;
    document.head.appendChild(style);
  }

  function showToast(msg, isError = false) {
    let el = document.getElementById("ma-hub-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "ma-hub-toast";
      el.className = "ma-hub-toast";
      document.body.appendChild(el);
    }
    el.style.borderColor = isError ? "#ef4444" : "#22c55e";
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(el._timer);
    el._timer = setTimeout(() => { el.style.display = "none"; }, 3600);
  }

  const MoaathForgeHub = {
    version: "4.1.1",
    build: 157,
    catalogVersion: "4.1.1",
    workerUrl: WORKER_URL,
    ready: false,
    mounted: false,
    activeTab: "forge",
    liveCatalog: null,
    playerState: null,
    _idTokenProvider: null,

    pushStatus: "unknown", // "granted" | "prompt" | "denied" | "web"
    fcmToken: localStorage.getItem("moaath_fcm_token") || "",
    _pendingPushTab: null,

    async syncFcmTokenNow(tokenStr) {
      const tok = String(tokenStr || this.fcmToken || "").trim();
      if (!tok || tok.length < 20) return false;
      this.fcmToken = tok;
      try { localStorage.setItem("moaath_fcm_token", tok); } catch (_) {}
      try {
        const res = await this.apiPost("/api/push/register", {
          fcmToken: tok,
          platform: "android",
          appVersion: this.version,
          buildCode: this.build,
          phone: (global.ArenaApp && global.ArenaApp.profile && global.ArenaApp.profile.phone) || "",
          deviceId: localStorage.getItem("arena_device_fp") || ""
        });
        if (res && res.ok) {
          this.pushStatus = "granted";
          this._refreshHeaderStatus();
          return true;
        }
      } catch (_) {}
      return false;
    },

    async initFcmPush(forcePrompt = false) {
      const cap = global.Capacitor;
      const PushPlugin = cap && cap.Plugins && cap.Plugins.PushNotifications;
      if (!PushPlugin) {
        this.pushStatus = "web";
        return;
      }
      try {
        if (typeof PushPlugin.createChannel === "function") {
          await PushPlugin.createChannel({
            id: "moaath_arena_alerts",
            name: "تنبيهات عالم تحديات معاذ",
            description: "إشعارات وعاء الـ 6 ساعات ومبيعات السوق والأبراج",
            importance: 5,
            visibility: 1,
            sound: "default",
            vibration: true
          }).catch(() => {});
        }

        let perm = await PushPlugin.checkPermissions();
        const state = perm && perm.receive;
        if (state === "prompt" || state === "prompt-with-rationale" || (forcePrompt && state !== "granted")) {
          perm = await PushPlugin.requestPermissions();
        }
        const finalState = (perm && perm.receive) || "denied";
        this.pushStatus = finalState;
        this._refreshHeaderStatus();
        if (finalState !== "granted") {
          if (forcePrompt) showToast("يرجى السماح بالإشعارات من إعدادات الهاتف لتصلك تنبيهات الأبراج والسوق.", true);
          return;
        }

        if (!this._pushListenersBound) {
          this._pushListenersBound = true;
          PushPlugin.addListener("registration", (tok) => {
            if (tok && tok.value) this.syncFcmTokenNow(tok.value);
          });
          PushPlugin.addListener("registrationError", (err) => {
            console.warn("FCM registrationError:", err);
          });
          PushPlugin.addListener("pushNotificationReceived", (notif) => {
            const msg = [notif && notif.title, notif && notif.body].filter(Boolean).join(" — ");
            if (msg) showToast("🔔 " + msg);
          });
          PushPlugin.addListener("pushNotificationActionPerformed", (action) => {
            const data = (action && action.notification && action.notification.data) || {};
            const target = String(data.openTab || data.route || "").trim();
            if (!target) return;
            if (target === "forge" || target === "towers" || target === "market" || target === "blacksmith" || target === "tools") {
              if (this.ready) this.open(target);
              else this._pendingPushTab = target;
            } else if (global.ArenaApp && typeof global.ArenaApp.switchTab === "function") {
              global.ArenaApp.switchTab(target);
            }
          });
        }

        await PushPlugin.register();
        if (this.fcmToken) {
          await this.syncFcmTokenNow(this.fcmToken);
        }
      } catch (e) {
        console.warn("initFcmPush error:", e);
      }
    },

    setTokenProvider(fn) {
      this._idTokenProvider = fn;
    },

    showToast,

    showModal(innerHtml) {
      injectStyles();
      let wrap = document.getElementById("ma-sub-modal");
      if (!wrap) {
        wrap = document.createElement("div");
        wrap.id = "ma-sub-modal";
        wrap.addEventListener("click", (e) => {
          if (e.target === wrap) this.closeModal();
        });
        document.body.appendChild(wrap);
      }
      wrap.innerHTML = `<div class="ma-sub-card">${innerHtml}</div>`;
      wrap.classList.add("open");
      return wrap.querySelector(".ma-sub-card");
    },

    closeModal() {
      const wrap = document.getElementById("ma-sub-modal");
      if (wrap) {
        wrap.classList.remove("open");
        wrap.innerHTML = "";
      }
    },

    resolveAssetIcon(itemId) {
      const clean = String(itemId || "").replace(/[^a-zA-Z0-9_-]/g, "");
      if (!clean) return "assets/forge/mat_scrap.webp";
      if (ICON_ALIAS_MAP[clean]) {
        const aliased = ICON_ALIAS_MAP[clean];
        return (clean.startsWith("wpn_") && !aliased.includes("?v=")) ? `${aliased}?v=157` : aliased;
      }
      if (TOOL_SVG_FALLBACKS[clean]) return TOOL_SVG_FALLBACKS[clean];
      if (clean.startsWith("bp_")) return "assets/forge/mat_mythic_blueprint.webp";
      return clean.startsWith("wpn_") ? `assets/forge/${clean}.webp?v=157` : `assets/forge/${clean}.webp`;
    },

    resolveAssetFallback(itemId) {
      const clean = String(itemId || "").replace(/[^a-zA-Z0-9_-]/g, "");
      if (TOOL_SVG_FALLBACKS[clean]) return TOOL_SVG_FALLBACKS[clean];
      if (clean.startsWith("wpn_")) return "assets/forge/wpn_iron_blade.webp";
      return "assets/forge/mat_scrap.webp";
    },

    getItemNameAr(itemId) {
      const live = this.liveCatalog;
      if (live) {
        const found = (live.materials && live.materials[itemId]) ||
          (live.weapons && live.weapons[itemId]) ||
          (live.limited_tools && live.limited_tools[itemId]);
        if (found && (found.ar || found.nameAr)) return found.ar || found.nameAr;
      }
      const fallback = global.FORGE_CATALOG && global.FORGE_CATALOG.getItem && global.FORGE_CATALOG.getItem(itemId);
      return (fallback && (fallback.nameAr || fallback.ar)) || itemId;
    },

    getBlacksmithPrice(item) {
      if (!item) return 0;
      const bp = this.liveCatalog && this.liveCatalog.blacksmith_prices && this.liveCatalog.blacksmith_prices[item.id];
      if (bp && Number.isFinite(Number(bp.sellPrice))) return Number(bp.sellPrice);
      return this.calcBlacksmithPrice(item);
    },

    calcBlacksmithPrice(item) {
      if (!item) return 0;
      const live = this.liveCatalog;
      const mats = (live && live.materials) || {};
      const markup = (live && live.catalog_releases && live.catalog_releases.blacksmith && live.catalog_releases.blacksmith.sell_markup) || 1.20;
      const recipe = item.blacksmithRecipe || item.recipe || {};
      let base = Number(item.baseGoldCost || item.craftGold || 0);
      Object.entries(recipe).forEach(([mId, q]) => {
        const m = mats[mId];
        base += Number((m && m.refPrice) || 10) * Number(q || 0);
      });
      if (base <= 0) base = Number(item.refPrice || 50);
      return Math.ceil(base * markup);
    },

    async _getAuthHeaders(extra = {}) {
      const headers = Object.assign({ "Content-Type": "application/json" }, extra);
      const raceToken = (p) => Promise.race([
        Promise.resolve(p).catch(() => ""),
        new Promise((resolve) => setTimeout(() => resolve(""), 2500))
      ]);
      try {
        // Prefer fast local ArenaApp device token first to avoid slow Firebase Auth token refresh stalls on mobile networks!
        let token = (global.ArenaApp && global.ArenaApp.token) || localStorage.getItem("arena_device_token") || "";
        if (!token && typeof this._idTokenProvider === "function") {
          token = (await raceToken(this._idTokenProvider())) || "";
        }
        if (!token && global.firebase && global.firebase.auth && global.firebase.auth().currentUser) {
          token = (await raceToken(global.firebase.auth().currentUser.getIdToken())) || "";
        }
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const devId = localStorage.getItem("arena_device_fp") || "";
        if (devId) headers["X-Device-Id"] = devId;

        const phone = (global.ArenaApp && global.ArenaApp.profile && global.ArenaApp.profile.phone) || "";
        if (phone) headers["X-Player-Phone"] = String(phone);
      } catch (_) {}
      return headers;
    },

    async apiGet(path, timeoutMs = 15000) {
      const headers = await this._getAuthHeaders();
      delete headers["Content-Type"];
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
      try {
        const res = await fetch(`${this.workerUrl}${path}`, {
          method: "GET",
          headers,
          signal: ctrl ? ctrl.signal : undefined
        });
        if (timer) clearTimeout(timer);
        return await res.json().catch(() => ({ ok: false, messageAr: `استجابة غير صالحة (${res.status})` }));
      } catch (err) {
        if (timer) clearTimeout(timer);
        return { ok: false, code: "NETWORK_TIMEOUT", messageAr: err && err.name === "AbortError" ? "انتهت مهلة الاتصال بالخادم — تحقق من الإنترنت وأعد المحاولة." : "تعذّر الاتصال بخادم الأبراج." };
      }
    },

    async apiPost(path, body = {}, opts = {}) {
      const extra = {};
      if (opts && opts.idempotent) {
        extra["Idempotency-Key"] = opts.idempotencyKey
          ? String(opts.idempotencyKey).slice(0, 80)
          : `ma_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      }
      const timeoutMs = Number((opts && opts.timeoutMs) || 15000);
      const headers = await this._getAuthHeaders(extra);
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
      try {
        const res = await fetch(`${this.workerUrl}${path}`, {
          method: "POST",
          headers,
          body: JSON.stringify(body),
          signal: ctrl ? ctrl.signal : undefined
        });
        if (timer) clearTimeout(timer);
        return await res.json().catch(() => ({ ok: false, messageAr: `استجابة غير صالحة (${res.status})` }));
      } catch (err) {
        if (timer) clearTimeout(timer);
        return { ok: false, code: "NETWORK_TIMEOUT", messageAr: err && err.name === "AbortError" ? "انتهت مهلة فتح البوابة (15ث) — تحقق من الشبكة واضغط مجدداً." : "تعذّر الاتصال بخادم الأبراج — أعد المحاولة." };
      }
    },

    async checkHealth() {
      const res = await fetch(`${this.workerUrl}/api/health`);
      return res.json();
    },

    async syncLiveData() {
      try {
        const [catRes, stateRes] = await Promise.all([
          fetch(`${this.workerUrl}/api/catalog`).then((r) => r.json()).catch(() => null),
          this.apiPost("/api/player/state", {}).catch(() => null)
        ]);
        if (catRes && catRes.ok) this.liveCatalog = catRes;
        if (stateRes && stateRes.ok) {
          this.playerState = stateRes;
          const mainBal = Math.max(Number((stateRes.wallet && stateRes.wallet.withdrawable_balance) || 0), Number(stateRes.arena_points || 0), Number((global.ArenaApp && global.ArenaApp.profile && global.ArenaApp.profile.points) || 0));
          const coinsEl = document.getElementById("coinsDisplay");
          if (coinsEl) coinsEl.textContent = Math.floor(mainBal).toLocaleString("en-US");
          const embEl = document.getElementById("hdrEmbersDisplay");
          const embBal = Number((stateRes.wallet && stateRes.wallet.bonus_balance) || 0);
          if (embEl) embEl.textContent = Math.floor(embBal).toLocaleString("en-US");
          if (this.fcmToken && !this._fcmSyncedOnce) {
            this._fcmSyncedOnce = true;
            this.syncFcmTokenNow(this.fcmToken).catch(() => {});
          }
          if (global.MoaathForgeTowerClient && !global.MoaathForgeTowerClient.activeRun && stateRes.active_run) {
            global.MoaathForgeTowerClient.activeRun = stateRes.active_run;
            global.MoaathForgeTowerClient.lastReportedCheckpoint = Number(stateRes.active_run.current_checkpoint || 0);
          }
        }
      } catch (_) {}
      this._refreshHeaderStatus();
      this._updateSmartActionDots();
      const modalOpenNow = Boolean(document.getElementById("ma-forge-modal") && document.getElementById("ma-forge-modal").classList.contains("open"));
      if (!modalOpenNow && global.MoaathAnvilValley25D && typeof global.MoaathAnvilValley25D.render === "function") {
        try { global.MoaathAnvilValley25D.render(); } catch (_) {}
      }
    },

    _refreshHeaderStatus() {
      const badge = document.getElementById("ma-hub-status");
      if (!badge) return;
      const st = this.playerState;
      if (st && st.ok) {
        const w = st.wallet || {};
        const mainBal = Number(w.withdrawable_balance || 0);
        const bonusBal = Number(w.bonus_balance || 0);
        const wpnCount = Object.keys((st.inventory && st.inventory.weapons) || {}).length;
        const tk = st.daily_tickets || { remaining: 3, max: 3 };
        const embersBal = Number(bonusBal || (global.ArenaApp && global.ArenaApp.profile && global.ArenaApp.profile.bonusPoints) || 0);
        const showUid = Boolean(st.is_admin || st.is_sandbox);
        badge.style.color = "#4ade80";
        badge.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <span style="color:#fde047;font-weight:900;">🪙 ${mainBal.toLocaleString("en-US")} سبيكة</span>
            <button type="button" id="ma-hub-embers-btn" style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;border:1px solid #f97316;background:rgba(249,115,22,0.16);color:#fdba74;font-size:11px;font-weight:900;cursor:pointer;">🔥 ${embersBal.toLocaleString("en-US")} جمر <span style="color:#4ade80;font-size:9.5px;">+20%</span></button>
            <span style="color:#cbd5e1;">⚔️ ${wpnCount}</span>
            <span style="color:#86efac;">🎫 ${tk.remaining}/${tk.max}</span>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            ${this.pushStatus === "granted"
              ? `<span style="font-size:10.5px;padding:2px 7px;border-radius:999px;background:rgba(34,197,94,0.16);border:1px solid #22c55e;color:#86efac;">🔔 الإشعارات مفعّلة</span>`
              : (this.pushStatus !== "web"
                ? `<button type="button" id="ma-enable-push-btn" style="padding:3px 8px;border-radius:999px;border:1px solid #f59e0b;background:#0b1120;color:#fde047;font-size:10.5px;font-weight:700;cursor:pointer;">🔔 تفعيل الإشعارات</button>`
                : "")}
            ${showUid ? `<button type="button" id="ma-copy-uid-btn" style="padding:3px 8px;border-radius:6px;border:1px solid #38bdf8;background:#0b1120;color:#7dd3fc;font-size:11px;cursor:pointer;">UID: ${st.uid} 📋</button>` : ""}
          </div>
        `;
        const embBtn = document.getElementById("ma-hub-embers-btn");
        if (embBtn) {
          embBtn.onclick = () => {
            if (global.ForgeEmbers250 && typeof global.ForgeEmbers250.openModal === "function") {
              global.ForgeEmbers250.openModal();
            } else {
              showToast("افتح المحفظة لتحويل السبائك إلى جمر السندان (+20% مكافأة).");
            }
          };
        }
        const pushBtn = document.getElementById("ma-enable-push-btn");
        if (pushBtn) pushBtn.onclick = () => this.initFcmPush(true);
        const copyBtn = document.getElementById("ma-copy-uid-btn");
        if (copyBtn) {
          copyBtn.onclick = () => {
            if (navigator.clipboard) navigator.clipboard.writeText(st.uid).catch(() => {});
            showToast(`تم نسخ معرّف الحدادة: ${st.uid}`);
          };
        }
        const bsTab = document.querySelector('#ma-forge-modal .ma-hub-tab[data-tab="blacksmith"]');
        if (bsTab) {
          const dc = st.daily_contract || {};
          const dcReady = !dc.claimed && Number(dc.progress || 0) >= Number(dc.target || 1);
          bsTab.innerHTML = dcReady
            ? `🧙‍♂️ الحداد الأسطوري <span style="display:inline-block;padding:0 5px;border-radius:999px;background:#22c55e;color:#052e16;font-size:9.5px;font-weight:900;">🎁</span>`
            : `🧙‍♂️ الحداد الأسطوري`;
        }
      } else {
        badge.style.color = "#fbbf24";
        badge.textContent = "متصل بخادم الحدادة ✓ — سجّل دخولك داخل اللعبة لتفعيل المحفظة والمخزون.";
      }
    },

    async openTower(towerId) {
      if (towerId && global.MoaathTowerAscentMap) {
        global.MoaathTowerAscentMap.selectedTowerId = towerId;
        global.MoaathTowerAscentMap._savedScrollTop = null;
      }
      if (global.MoaathExtractionTowerUI) {
        global.MoaathExtractionTowerUI.towerViewMode = "ascent";
        global.MoaathExtractionTowerUI.soloTowerId = towerId || "tower_flame_ash";
      }
      return this.open("towers", null, { soloTowerId: towerId || "tower_flame_ash" });
    },

    _configureRoomChrome(tabName, opts = {}) {
      const tabsBar = document.getElementById("ma-hub-tabs");
      const titleSpan = document.getElementById("ma-hub-room-title");
      const closeBtn = document.getElementById("ma-hub-close-btn");
      if (!tabsBar) return;
      const isSoloTower = tabName === "towers" && Boolean(opts.soloTowerId || (global.MoaathExtractionTowerUI && global.MoaathExtractionTowerUI.soloTowerId));
      if (closeBtn) closeBtn.textContent = isSoloTower ? "← الوادي" : "إغلاق ✕";

      const allBtns = Array.from(tabsBar.querySelectorAll(".ma-hub-tab"));
      const subBar310 = document.getElementById("arenaRoomSubBar300");
      const inArenaHubRoom = (tabName === "market" || tabName === "thrones");
      if (subBar310) {
        subBar310.classList.toggle("hidden", !inArenaHubRoom);
        if (inArenaHubRoom) {
          subBar310.querySelectorAll("[data-subtab]").forEach((sb) => {
            const act = sb.getAttribute("data-subtab") === tabName;
            sb.style.background = act ? "linear-gradient(135deg,rgba(250,204,21,0.28),rgba(245,158,11,0.18))" : "";
            sb.style.borderColor = act ? "#facc15" : "";
            sb.style.color = act ? "#fde047" : "";
          });
        }
      }
      const dockKey = tabName === "hero" ? "hero" : ((tabName === "forge" || tabName === "blacksmith") ? "forge" : (inArenaHubRoom ? "arena" : "home"));
      document.querySelectorAll("#bottomDock .dock-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.tab === dockKey);
      });
      const modalEl310 = document.getElementById("ma-forge-modal");
      if (modalEl310) modalEl310.style.top = inArenaHubRoom ? "104px" : "54px";

      if (isSoloTower || tabName === "hero" || inArenaHubRoom) {
        tabsBar.style.display = "none";
        if (titleSpan) titleSpan.textContent = tabName === "hero" ? "🦸 غرفة البطل والعتاد • v4.1.1" : "🗼 غرفة البرج المستقلة • v4.1.1";
      } else if (tabName === "forge" || tabName === "blacksmith") {
        tabsBar.style.display = "flex";
        allBtns.forEach((b) => {
          const dt = b.getAttribute("data-tab");
          b.style.display = (dt === "forge" || dt === "blacksmith") ? "" : "none";
        });
        if (titleSpan) titleSpan.textContent = "⚒️ غرفة الحدادة والأدوات • v4.1.1";
      } else if (tabName === "market" || tabName === "thrones") {
        tabsBar.style.display = "flex";
        allBtns.forEach((b) => {
          const dt = b.getAttribute("data-tab");
          b.style.display = (dt === "market" || dt === "thrones") ? "" : "none";
        });
        if (titleSpan) titleSpan.textContent = "🏪 السوق والعروش والدفتر الحي • v4.1.1";
      } else {
        tabsBar.style.display = "flex";
        allBtns.forEach((b) => {
          const dt = b.getAttribute("data-tab");
          b.style.display = (dt === "towers" || dt === "thrones") ? "" : "none";
        });
        if (titleSpan) titleSpan.textContent = "🗼 الأبراج الخمسة والعروش • v4.1.1";
      }
    },

    _updateSmartActionDots() {
      try {
        const ps = this.playerState;
        if (!ps) return;
        const ingots = Number((ps.wallet && ps.wallet.withdrawable_balance) || ps.arena_points || 0);
        const embers = Number((ps.wallet && ps.wallet.bonus_balance) || 0);
        const hp = ps.hero_profile || {};
        const heroReady = (hp.level < 50 && ingots >= Number(hp.next_level_ingots || 10)) || embers >= 25 || Number(hp.rare_chest_keys || 0) > 0;
        const now = Date.now();
        const forgeReady = Array.isArray(ps.forge_queue) && ps.forge_queue.some((j) => j && !j.claimed && Number(j.finish_at || 0) <= now);
        const dotH = document.getElementById("dockDotHero");
        const dotF = document.getElementById("dockDotForge");
        if (dotH) dotH.style.display = heroReady ? "block" : "none";
        if (dotF) dotF.style.display = forgeReady ? "block" : "none";
      } catch (_) {}
    },

    async open(tabName, subWing = null, opts = {}) {
      if (tabName !== "towers" && global.MoaathExtractionTowerUI) {
        global.MoaathExtractionTowerUI.soloTowerId = null;
      } else if (tabName === "towers" && !opts.soloTowerId && global.MoaathExtractionTowerUI) {
        global.MoaathExtractionTowerUI.soloTowerId = null;
      }
      if (!this.mounted) this.mount();
      if (tabName) this.activeTab = tabName;
      if (tabName === "blacksmith" && subWing && global.MoaathBlacksmithKB && typeof global.MoaathBlacksmithKB.setWing === "function") {
        global.MoaathBlacksmithKB.setWing(subWing);
      }
      const modal = document.getElementById("ma-forge-modal");
      if (modal) {
        if (!modal.classList.contains("open")) {
        try { window.history.pushState({ maForgeOpen: true }, ""); } catch (_) {}
      }
      modal.style.display = "";
      modal.classList.add("open");
      if (global.MoaathAnvilValley25D && typeof global.MoaathAnvilValley25D.stopEmbers === "function") global.MoaathAnvilValley25D.stopEmbers();
        // v2.4.2: Immediately sync freshest wallet coins from ArenaApp to prevent stale balance flash
        if (global.ArenaApp && global.ArenaApp.profile && typeof global.ArenaApp.profile.points === "number") {
          if (this.playerState && typeof this.playerState === "object") {
            this.playerState.arena_points = Number(global.ArenaApp.profile.points);
          }
          this._refreshHeaderStatus();
        }
        this._configureRoomChrome(this.activeTab, opts);
        this.renderTab(this.activeTab);
        await this.syncLiveData();
        // v2.8.2 (P0 #3): Never re-render or disturb DOM if user already launched an Extraction Tower run!
        if (global.__MOAATH_EXTRACTION_ACTIVE__ || !modal.classList.contains("open")) return;
        this.renderTab(this.activeTab);
      }
    },

    close(silent = false) {
      const modal = document.getElementById("ma-forge-modal");
      if (modal) {
        modal.classList.remove("open");
        modal.style.display = "none";
      }
      if (!silent) {
        const subBar310 = document.getElementById("arenaRoomSubBar300");
        if (subBar310) subBar310.classList.add("hidden");
        document.querySelectorAll("#bottomDock .dock-btn").forEach((b) => {
          b.classList.toggle("active", b.dataset.tab === "home");
        });
      }
      if (global.MoaathBlacksmith3D && typeof global.MoaathBlacksmith3D.destroy === "function") global.MoaathBlacksmith3D.destroy();
      if (global.MoaathBlacksmithVoice && typeof global.MoaathBlacksmithVoice.stop === "function") global.MoaathBlacksmithVoice.stop();
      if (global.MoaathTowerAscentMap && typeof global.MoaathTowerAscentMap.stopWeather === "function") global.MoaathTowerAscentMap.stopWeather();
      if (global.MoaathAnvilValley25D && typeof global.MoaathAnvilValley25D.render === "function") { try { global.MoaathAnvilValley25D.render(); } catch (_) {} }
      if (global.ArenaApp && typeof global.ArenaApp.syncProfile === "function") {
        global.ArenaApp.syncProfile().catch(() => {});
      }
    },

    mount(rootId = "moaath-forge-hub-root") {
      if (this.mounted) return;
      injectStyles();

      let root = document.getElementById(rootId);
      if (!root) {
        root = document.createElement("div");
        root.id = rootId;
        document.body.appendChild(root);
      }

      const hasInlineBar = Boolean(document.getElementById("v105ForgeQuickBar"));
      if (!hasInlineBar && !document.getElementById("ma-forge-fab")) {
        const fab = document.createElement("button");
        fab.id = "ma-forge-fab";
        fab.type = "button";
        fab.innerHTML = `<img src="assets/forge/wpn_mythic_inferno.webp" alt="الحدادة" onerror="this.style.display='none'" /><span>الحدادة والأبراج</span>`;
        fab.addEventListener("click", () => this.open(this.activeTab));
        root.appendChild(fab);
      }

      if (!document.getElementById("ma-forge-modal")) {
        const modal = document.createElement("div");
        modal.id = "ma-forge-modal";
        modal.innerHTML = `
          <div class="ma-hub-header">
            <div class="ma-hub-title">
              <img src="assets/forge/npc_legendary_blacksmith.webp" alt="" style="width:28px;height:28px;object-fit:contain;" onerror="this.style.display='none'" />
              <span id="ma-hub-room-title">أبراج السندان — Anvil Towers • v${this.version}</span>
            </div>
            <button type="button" class="ma-hub-close" id="ma-hub-close-btn">إغلاق ✕</button>
          </div>
          <div class="ma-hub-tabs" id="ma-hub-tabs">
            <button type="button" class="ma-hub-tab active" data-tab="forge">⚒️ الأسلحة والخامات</button>
            <button type="button" class="ma-hub-tab" data-tab="blacksmith">🧪 الأدوات وغورون</button>
            <button type="button" class="ma-hub-tab" data-tab="hero">🦸 غرفة البطل</button>
            <button type="button" class="ma-hub-tab" data-tab="towers">🗼 الأبراج</button>
            <button type="button" class="ma-hub-tab" data-tab="market">🏪 السوق الحر</button>
            <button type="button" class="ma-hub-tab" data-tab="thrones">👑 العروش والدفتر</button>
          </div>
          <div class="ma-hub-body">
            <div class="ma-hub-status" id="ma-hub-status">جاري مزامنة رصيدك ومخزونك...</div>
            <div id="ma-hub-content"></div>
          </div>
        `;
        root.appendChild(modal);

        modal.querySelector("#ma-hub-close-btn").addEventListener("click", () => this.close());
        modal.querySelectorAll(".ma-hub-tab").forEach((btn) => {
          btn.addEventListener("click", () => {
            this.activeTab = btn.getAttribute("data-tab");
            this.renderTab(this.activeTab);
          });
        });
      }

      global.addEventListener("moaath:forge:craft", async (ev) => {
        const d = ev.detail || {};
        showToast(d.messageAr || (d.ok ? "تمت العملية بنجاح!" : "تعذّرت العملية."), !d.ok);
        if (d.ok) {
          await this.syncLiveData();
          this.renderTab(this.activeTab);
        }
      });

      global.addEventListener("moaath:tower:result", async (ev) => {
        const d = ev.detail || {};
        showToast(d.messageAr || (d.ok ? "تم تحديث حالة البرج بنجاح!" : "تعذّر دخول البرج."), !d.ok);
        if (d.ok) {
          await this.syncLiveData();
          this.renderTab(this.activeTab);
        }
      });

      this.mounted = true;
      this.syncLiveData();
    },

    renderTab(tab) {
      document.querySelectorAll("#ma-hub-tabs .ma-hub-tab").forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-tab") === tab);
      });
      const content = document.getElementById("ma-hub-content");
      if (!content) return;
      if (tab !== "blacksmith") {
        if (global.MoaathBlacksmith3D && typeof global.MoaathBlacksmith3D.destroy === "function") global.MoaathBlacksmith3D.destroy();
        if (global.MoaathBlacksmithVoice && typeof global.MoaathBlacksmithVoice.stop === "function") global.MoaathBlacksmithVoice.stop();
      }
      content.innerHTML = "";

      if (tab !== "towers" && global.MoaathTowerAscentMap && typeof global.MoaathTowerAscentMap.stopWeather === "function") {
        global.MoaathTowerAscentMap.stopWeather();
      }
      if (tab === "forge") {
        if (global.MoaathForgeWorkshopUI) {
          global.MoaathForgeWorkshopUI.mount("ma-hub-content");
        } else {
          content.innerHTML = `<div class="ma-hub-card" style="text-align:center;color:#fde047;">🔥 جاري تحميل ورشة الحدادة...</div>`;
          loadScript("js/forge_workshop_ui.js").then(() => {
            if (this.activeTab === "forge" && global.MoaathForgeWorkshopUI) global.MoaathForgeWorkshopUI.mount("ma-hub-content");
          }).catch(() => {});
        }
      } else if (tab === "towers") {
        if (global.MoaathExtractionTowerUI) global.MoaathExtractionTowerUI.mount("ma-hub-content");
      } else if (tab === "tools") {
        const live = this.liveCatalog;
        const mats = live && live.materials
          ? Object.values(live.materials)
          : Object.values((global.FORGE_CATALOG && global.FORGE_CATALOG.MATERIALS) || {});
        const myMats = (this.playerState && this.playerState.inventory && this.playerState.inventory.materials) || {};
        const myTools = Object.values((this.playerState && this.playerState.inventory && this.playerState.inventory.tools) || {})
          .filter((t) => Number(t.uses_remaining || 0) > 0);

        let totalSellableValue = 0;
        mats.forEach((m) => {
          if (!m || String(m.id || "").startsWith("bp_mythic_")) return;
          const b = myMats[m.id] || {};
          totalSellableValue += Number(b.standard || 0) * Number(m.refPrice || 0);
        });

        const ownedToolsHtml = myTools.length ? `
          <div class="ma-hub-card" style="border-color:#22c55e;">
            <h3 style="margin:0 0 8px;color:#4ade80;font-size:14px;">🎒 أدواتك التكتيكية المملوكة (${myTools.length})</h3>
            <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;">
              ${myTools.map((mt) => `
                <div style="flex:0 0 auto;background:#0b1120;border:1px solid #22c55e66;border-radius:10px;padding:7px 10px;display:flex;align-items:center;gap:7px;">
                  <img src="${this.resolveAssetIcon(mt.template_id)}" style="width:30px;height:30px;object-fit:contain;border-radius:6px;" onerror="this.onerror=null;this.src=window.MoaathForgeHub.resolveAssetFallback('${mt.template_id}');" />
                  <div>
                    <div style="font-size:11px;font-weight:800;color:#fff;">${this.getItemNameAr(mt.template_id)}</div>
                    <div style="font-size:10px;color:#fde047;">شحنات متبقية: ${mt.uses_remaining}/${mt.max_uses}</div>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        ` : `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 10px;border-radius:11px;background:rgba(19,28,49,0.92);border:1px solid #334155;margin-bottom:9px;flex-wrap:wrap;">
            <span style="font-size:11px;color:#94a3b8;">🎒 لا توجد أدوات تكتيكية حالياً</span>
            <div style="display:flex;gap:5px;">
              <button type="button" id="ma-inv-go-bs-tools" style="padding:5px 9px;border:none;border-radius:7px;background:linear-gradient(135deg,#f59e0b,#b45309);color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">🧰 متجر الأدوات</button>
              <button type="button" id="ma-inv-go-bs-sell" style="padding:5px 9px;border:none;border-radius:7px;background:#059669;color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">💰 بيع 100%</button>
            </div>
          </div>
        `;

        const sortedMats = [...mats].sort((a, b) => {
          const ba = myMats[a.id] || {};
          const bb = myMats[b.id] || {};
          const qa = Number(ba.standard || 0) + Number(ba.low_grade || 0);
          const qb = Number(bb.standard || 0) + Number(bb.low_grade || 0);
          return (qb > 0 ? 1 : 0) - (qa > 0 ? 1 : 0) || qb - qa;
        });
        const ownedMatsCount = sortedMats.filter((m) => {
          const b = myMats[m.id] || {};
          return (Number(b.standard || 0) + Number(b.low_grade || 0)) > 0;
        }).length;
        if (this.invOwnedOnly === undefined) this.invOwnedOnly = ownedMatsCount > 0;
        const visibleMats = (this.invOwnedOnly && ownedMatsCount > 0)
          ? sortedMats.filter((m) => {
              const b = myMats[m.id] || {};
              return (Number(b.standard || 0) + Number(b.low_grade || 0)) > 0;
            })
          : sortedMats;

        content.innerHTML = `
          ${ownedToolsHtml}
          <div class="ma-hub-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
              <h3 style="margin:0;color:#38bdf8;font-size:14.5px;">💎 حقيبة الخامات والمخططات</h3>
              <span style="font-size:11px;padding:3px 9px;border-radius:999px;background:#0b1120;border:1px solid #22c55e;color:#4ade80;font-weight:800;">القابل للبيع: ${totalSellableValue.toLocaleString("en-US")} سبيكة</span>
            </div>
            <div style="display:flex;gap:6px;margin-bottom:9px;">
              <button type="button" class="ma-inv-flt-btn" data-flt="owned" style="flex:1;padding:6px;border-radius:8px;border:1.5px solid ${this.invOwnedOnly ? "#22c55e" : "#334155"};background:${this.invOwnedOnly ? "rgba(34,197,94,0.16)" : "#0b1120"};color:${this.invOwnedOnly ? "#86efac" : "#94a3b8"};font-size:11px;font-weight:900;cursor:pointer;">📦 المملوك فقط (${ownedMatsCount})</button>
              <button type="button" class="ma-inv-flt-btn" data-flt="all" style="flex:1;padding:6px;border-radius:8px;border:1.5px solid ${!this.invOwnedOnly ? "#38bdf8" : "#334155"};background:${!this.invOwnedOnly ? "rgba(56,189,248,0.16)" : "#0b1120"};color:${!this.invOwnedOnly ? "#7dd3fc" : "#94a3b8"};font-size:11px;font-weight:900;cursor:pointer;">📋 الكل (خامات + مخططات: ${sortedMats.length})</button>
            </div>
            <div class="ma-hub-grid">
              ${visibleMats.map((m) => {
                const id = m.id;
                const name = m.ar || m.nameAr || id;
                const icon = this.resolveAssetIcon(id);
                const refP = Number(m.refPrice || 0);
                const invBucket = myMats[id] || { standard: 0, low_grade: 0 };
                const stdQty = Number(invBucket.standard || 0);
                const lowQty = Number(invBucket.low_grade || 0);
                const hasAny = (stdQty + lowQty) > 0;
                return `
                  <div class="ma-hub-item" style="border-color:${stdQty > 0 ? "#f59e0b88" : (hasAny ? "#38bdf866" : "#1e293b")};opacity:${hasAny ? "1" : "0.62"};">
                    <div>
                      <img src="${icon}" alt="${name}" onerror="this.src='assets/forge/mat_scrap.webp'" />
                      <div style="font-size:12px;font-weight:800;color:#fff;">${name}</div>
                      ${id.startsWith("bp_mythic_")
                        ? `<div style="font-size:9.5px;color:#c084fc;margin:3px 0;">👑 لصياغة السلاح الخارق أو السوق فقط</div>`
                        : `<div style="font-size:10px;color:#fbbf24;margin:3px 0;">السعر عند الحداد: ${refP} سبيكة</div>`}
                      <div style="font-size:10px;color:#86efac;">✦ أصلي${id.startsWith("bp_mythic_") ? "" : " (للبيع)"}: ${stdQty}</div>
                      <div style="font-size:10px;color:#94a3b8;">⚒️ تذكرة (للتصنيع): ${lowQty}</div>
                    </div>
                    ${stdQty > 0 && !id.startsWith("bp_mythic_") ? `<button type="button" class="ma-sell-mat-btn" data-mat="${id}" style="width:100%;margin-top:6px;padding:5px;border:none;border-radius:6px;background:#059669;color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">بيع 1 (+${refP} سبيكة)</button>` : ""}
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;
        content.querySelectorAll(".ma-inv-flt-btn").forEach((b) => {
          b.addEventListener("click", () => {
            this.invOwnedOnly = b.getAttribute("data-flt") === "owned";
            this.renderTab("tools");
          });
        });
        const goTools = content.querySelector("#ma-inv-go-bs-tools");
        if (goTools) goTools.addEventListener("click", () => this.open("blacksmith", "tools"));
        const goSell = content.querySelector("#ma-inv-go-bs-sell");
        if (goSell) goSell.addEventListener("click", () => this.open("blacksmith", "buyback"));
        content.querySelectorAll(".ma-sell-mat-btn").forEach((btn) => {
          btn.addEventListener("click", async () => {
            const res = await this.apiPost("/api/blacksmith/sell-materials", { item_id: btn.getAttribute("data-mat"), qty: 1, quality: "standard" }, { idempotent: true });
            showToast((res && (res.quoteAr || res.messageAr)) || (res && res.ok ? "تم البيع للحداد الأسطوري!" : "تعذّر البيع."), !(res && res.ok));
            if (res && res.ok) { await this.syncLiveData(); this.renderTab("tools"); }
          });
        });
      } else if (tab === "market") {
        content.innerHTML = `<div id="ma-caravan-host410"></div><div id="ma-p2p-market-host410"></div>`;
        if (global.AnvilJourneyV410) {
          const cvHost = content.querySelector("#ma-caravan-host410");
          if (cvHost) {
            cvHost.innerHTML = global.AnvilJourneyV410.renderCaravanSectionHtml(this);
            global.AnvilJourneyV410.bindCaravanButtons(cvHost, () => this.renderTab("market"));
          }
        }
        if (global.MoaathMarketplaceUI && typeof global.MoaathMarketplaceUI.mount === "function") {
          global.MoaathMarketplaceUI.mount("ma-p2p-market-host410");
        } else {
          const mHost = content.querySelector("#ma-p2p-market-host410");
          if (mHost) mHost.textContent = "جاري تحميل سوق اللاعبين...";
        }
      } else if (tab === "hero") {
        if (global.MoaathHeroRoomUI) global.MoaathHeroRoomUI.mount("ma-hub-content");
        else content.textContent = "جاري تحميل غرفة البطل...";
      } else if (tab === "thrones") {
        if (global.AnvilThronesLedgerV3) global.AnvilThronesLedgerV3.mount("ma-hub-content");
        else content.textContent = "جاري تحميل عروش الأبراج والدفتر الحي...";
      } else if (tab === "blacksmith") {
        if (global.MoaathBlacksmithKB) global.MoaathBlacksmithKB.mount("ma-hub-content");
      }
      this._updateSmartActionDots();
    },

    async init() {
      if (this.ready) return true;
      for (const mod of MODULE_LIST) { try { await loadScript(mod); } catch (modErr) { console.warn("[ForgeHub] Module skipped:", mod, modErr); } }
      if (global.MoaathForgeVfxSfx) global.MoaathForgeVfxSfx.init();
      if (global.MoaathLocalCache && global.FORGE_CATALOG) {
        global.MoaathLocalCache.preloadIcons(global.FORGE_CATALOG.getAllAssetPaths());
      }
      this.ready = true;
      this.mount();

      // v2.4.2: Seamless Runtime Rebrand -> "أبراج السندان — Anvil Towers"
      const applyBranding = () => {
        try {
          if (document.title && (document.title.includes("معاذ") || document.title.includes("Moaath"))) {
            document.title = "أبراج السندان — Anvil Towers";
          }
          document.querySelectorAll("h1, h2, h3, strong, span, div, a, button").forEach((el) => {
            if (el.children && el.children.length > 0) return;
            const txt = (el.textContent || "").trim();
            if (!txt) return;
            if (txt.includes("عالم تحديات معاذ")) {
              el.textContent = txt.replace(/عالم تحديات معاذ/g, "أبراج السندان");
            } else if (txt.includes("عالم التحديات")) {
              el.textContent = txt.replace(/عالم التحديات/g, "أبراج السندان");
            } else if (txt.includes("عالم معاذ")) {
              el.textContent = txt.replace(/عالم معاذ/g, "أبراج السندان");
            } else if (txt.includes("عملة معاذ")) {
              el.textContent = txt.replace(/عملة معاذ/g, "سبيكة السندان");
            } else if (txt.includes("999999") && txt.includes("XP")) {
              el.textContent = "👑 يُفتح حصراً بهزيمة الحارس المطلق";
            }
          });
          let fav = document.querySelector("link[rel*='icon']");
          if (fav && !String(fav.href || "").includes("anvil_towers_icon")) {
            fav.href = "./assets/branding/anvil_towers_icon_192.png";
          }
        } catch (_) {}
      };
      applyBranding();
      setTimeout(applyBranding, 900);
      setTimeout(applyBranding, 2600);

      // v2.4.2: Clean Hardware Back Button handling when Forge Modal is open
      window.addEventListener("popstate", (ev) => {
        const subModal = document.getElementById("ma-sub-modal");
        const forgeModal = document.getElementById("ma-forge-modal");
        if (subModal && subModal.classList.contains("open")) {
          this.closeModal();
          if (ev && typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
          return;
        }
        if (forgeModal && forgeModal.classList.contains("open")) {
          this.close();
          if (ev && typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
        }
      }, true);
      setInterval(() => {
        const hud = document.getElementById("ma-extraction-hud");
        if (!hud) return;
        const ov = document.getElementById("moaathTowerOverlay");
        const ovVisible = Boolean(
          ov &&
          !ov.classList.contains("hidden") &&
          ov.style.display !== "none" &&
          ov.getBoundingClientRect().width > 120
        );
        if (!ovVisible || !global.__MOAATH_EXTRACTION_ACTIVE__) {
          hud.remove();
        }
      }, 400);
      this.initFcmPush(false).catch(() => {});
      if (this._pendingPushTab) {
        const pt = this._pendingPushTab;
        this._pendingPushTab = null;
        setTimeout(() => this.open(pt), 350);
      }
      global.dispatchEvent(new CustomEvent("moaath:forge:ready", {
        detail: { version: this.version, build: this.build, workerUrl: this.workerUrl }
      }));
      return true;
    }
  };

  global.MoaathForgeHub = MoaathForgeHub;
  global.MoaathArenaForgeHub = MoaathForgeHub;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => MoaathForgeHub.init().catch(console.error));
  } else {
    MoaathForgeHub.init().catch(console.error);
  }
})(typeof window !== "undefined" ? window : globalThis);

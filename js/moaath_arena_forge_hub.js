// Moaath Arena — Master Integration Hub v1.7.0 (Phase 2 Pro UX + Sub-Modal + Bottom Toast + Full Market)
(function (global) {
  "use strict";

  const WORKER_URL = "https://moaath-arena-forge-worker.moaathallii.workers.dev";
  const MODULE_LIST = [
    "js/forge_catalog.js",
    "js/local_cache_manager.js",
    "js/forge_vfx_sfx.js",
    "js/tower_weapon_engine.js",
    "js/extraction_tower_ui.js",
    "js/blacksmith_voice_kb.js",
    "js/forge_workshop_ui.js",
    "js/marketplace_ui.js",
    "js/admin_forge_liveops.js"
  ];

  const ICON_ALIAS_MAP = {
    wpn_brass_hourglass: "assets/forge/wpn_copper_watch.webp",
    wpn_combo_spark: "assets/forge/wpn_spark_sword.webp",
    wpn_silver_harvester: "assets/forge/wpn_hunter_dagger.webp",
    wpn_crimson_staff: "assets/forge/wpn_tome_scepter.webp",
    wpn_abyssal_cleaver: "assets/forge/wpn_guardian_axe.webp",
    wpn_chrono_frost: "assets/forge/wpn_chrono_blade.webp",
    wpn_phantom_relic: "assets/forge/wpn_survivor_amulet.webp",
    wpn_mythic_tempest: "assets/forge/wpn_mythic_glacier.webp",
    wpn_mythic_plague: "assets/forge/wpn_mythic_worldtree.webp",
    wpn_mythic_eclipse: "assets/forge/wpn_mythic_celestial.webp",
    bp_mythic_inferno: "assets/forge/mat_blueprint.webp",
    bp_mythic_tempest: "assets/forge/mat_blueprint.webp",
    bp_mythic_plague: "assets/forge/mat_blueprint.webp",
    bp_mythic_eclipse: "assets/forge/mat_blueprint.webp"
  };

  const TOOL_DESC_FALLBACK = {
    tool_instant_extract: "خروج فوري آمن بجميع غنائمك من أي طابق عند الخطر.",
    tool_bomb_detector: "يكشف قنابل البرج والفخاخ المخفية قبل انفجارها.",
    tool_chrono_vial: "يجمّد مؤقت القتال مؤقتاً لتنفيذ كومبو قاتل.",
    tool_field_oil: "يُصلح +40% من متانة سلاحك ميدانياً داخل البرج.",
    tool_arcane_charge: "يشحن طاقة كتاب المهارات السحري فوراً.",
    tool_master_temper: "يرفع نسبة نجاح تطوير السلاح في السندان بنسبة +15%."
  };

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src^="${src}"]`)) return resolve();
      const s = document.createElement("script");
      s.src = src + "?v=113";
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
        position: fixed; inset: 0; z-index: 99999; display: none; flex-direction: column;
        background: radial-gradient(circle at top, #131f3a 0%, #060a16 62%);
        color: #f8fafc; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; direction: rtl;
      }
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
        display: flex; gap: 6px; overflow-x: auto; padding: 9px 12px;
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
      .ma-hub-body { flex: 1; overflow-y: auto; padding: 12px 12px 76px; }
      .ma-hub-status {
        margin-bottom: 10px; padding: 9px 12px; border-radius: 11px;
        background: linear-gradient(135deg, #131c31, #0b1120);
        border: 1px solid rgba(245, 158, 11, 0.32); font-size: 12px; color: #7dd3fc;
        display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px;
      }
      .ma-hub-card {
        background: rgba(19, 28, 49, 0.92); border: 1px solid #24324d; border-radius: 14px;
        padding: 12px; margin-bottom: 12px; box-shadow: 0 6px 18px rgba(0,0,0,0.3);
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
        position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); z-index: 100020;
        padding: 10px 16px; border-radius: 12px; background: rgba(10, 16, 32, 0.98); border: 1.5px solid #38bdf8;
        color: #f8fafc; font-size: 12.5px; font-weight: 800; box-shadow: 0 10px 30px rgba(0,0,0,0.85);
        display: none; direction: rtl; max-width: 92vw; text-align: center; line-height: 1.5;
      }
      /* Dedicated RPG Sub-Modal (Anvil, Extraction Report, Dismantle) */
      #ma-sub-modal {
        position: fixed; inset: 0; z-index: 100010; display: none; align-items: center; justify-content: center;
        padding: 14px; background: rgba(2, 6, 23, 0.86); backdrop-filter: blur(5px); direction: rtl;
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
    version: "1.9.0",
    build: 113,
    catalogVersion: "2.0.0",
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
      if (ICON_ALIAS_MAP[clean]) return ICON_ALIAS_MAP[clean];
      if (clean.startsWith("bp_")) return "assets/forge/mat_blueprint.webp";
      return `assets/forge/${clean}.webp`;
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
      try {
        let token = "";
        if (typeof this._idTokenProvider === "function") token = (await this._idTokenProvider()) || "";
        if (!token && global.firebase && global.firebase.auth && global.firebase.auth().currentUser) {
          token = await global.firebase.auth().currentUser.getIdToken();
        }
        if (!token && global.ArenaApp && global.ArenaApp.token) token = global.ArenaApp.token;
        if (!token) token = localStorage.getItem("arena_device_token") || "";
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const devId = localStorage.getItem("arena_device_fp") || "";
        if (devId) headers["X-Device-Id"] = devId;

        const phone = (global.ArenaApp && global.ArenaApp.profile && global.ArenaApp.profile.phone) || "";
        if (phone) headers["X-Player-Phone"] = String(phone);
      } catch (_) {}
      return headers;
    },

    async apiGet(path) {
      const headers = await this._getAuthHeaders();
      delete headers["Content-Type"];
      const res = await fetch(`${this.workerUrl}${path}`, { method: "GET", headers });
      return res.json();
    },

    async apiPost(path, body = {}, opts = {}) {
      const extra = {};
      if (opts && opts.idempotent) {
        extra["Idempotency-Key"] = `ma_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      }
      const headers = await this._getAuthHeaders(extra);
      const res = await fetch(`${this.workerUrl}${path}`, {
        method: "POST",
        headers,
        body: JSON.stringify(body)
      });
      return res.json();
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
          const mainBal = Number((stateRes.wallet && stateRes.wallet.withdrawable_balance) || 0);
          const coinsEl = document.getElementById("coinsDisplay");
          if (coinsEl) coinsEl.textContent = Math.floor(mainBal);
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
        const tk = st.daily_tickets || { remaining: 2, max: 2 };
        const showUid = Boolean(st.is_admin || st.is_sandbox);
        badge.style.color = "#4ade80";
        badge.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
            <span style="color:#fde047;font-weight:900;">🪙 ${mainBal.toLocaleString()} عملة</span>
            ${bonusBal > 0 ? `<span style="color:#38bdf8;">🧪 تجربة: ${bonusBal.toLocaleString()}</span>` : ""}
            <span style="color:#cbd5e1;">⚔️ أسلحة: ${wpnCount}</span>
            <span style="color:#86efac;">🎫 تذاكر: ${tk.remaining}/${tk.max}</span>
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
        const pushBtn = document.getElementById("ma-enable-push-btn");
        if (pushBtn) pushBtn.onclick = () => this.initFcmPush(true);
        const copyBtn = document.getElementById("ma-copy-uid-btn");
        if (copyBtn) {
          copyBtn.onclick = () => {
            if (navigator.clipboard) navigator.clipboard.writeText(st.uid).catch(() => {});
            showToast(`تم نسخ معرّف الحدادة: ${st.uid}`);
          };
        }
      } else {
        badge.style.color = "#fbbf24";
        badge.textContent = "متصل بخادم الحدادة ✓ — سجّل دخولك داخل اللعبة لتفعيل المحفظة والمخزون.";
      }
    },

    async open(tabName, subWing = null) {
      if (!this.mounted) this.mount();
      if (tabName) this.activeTab = tabName;
      if (tabName === "blacksmith" && subWing && global.MoaathBlacksmithKB && typeof global.MoaathBlacksmithKB.setWing === "function") {
        global.MoaathBlacksmithKB.setWing(subWing);
      }
      const modal = document.getElementById("ma-forge-modal");
      if (modal) {
        modal.classList.add("open");
        this.renderTab(this.activeTab);
        await this.syncLiveData();
        this.renderTab(this.activeTab);
      }
    },

    close() {
      const modal = document.getElementById("ma-forge-modal");
      if (modal) modal.classList.remove("open");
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
              <span>قلعة الحدادة والأبراج الخمسة • v${this.version}</span>
            </div>
            <button type="button" class="ma-hub-close" id="ma-hub-close-btn">إغلاق ✕</button>
          </div>
          <div class="ma-hub-tabs" id="ma-hub-tabs">
            <button type="button" class="ma-hub-tab active" data-tab="forge">⚒️ ورشة الحدادة</button>
            <button type="button" class="ma-hub-tab" data-tab="towers">🗼 الأبراج الخمسة</button>
            <button type="button" class="ma-hub-tab" data-tab="tools">🎒 حقيبتي</button>
            <button type="button" class="ma-hub-tab" data-tab="market">🏪 السوق</button>
            <button type="button" class="ma-hub-tab" data-tab="blacksmith">🧙‍♂️ الحداد الأسطوري</button>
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
      content.innerHTML = "";

      if (tab === "forge") {
        if (global.MoaathForgeWorkshopUI) global.MoaathForgeWorkshopUI.mount("ma-hub-content");
      } else if (tab === "towers") {
        if (global.MoaathExtractionTowerUI) global.MoaathExtractionTowerUI.mount("ma-hub-content");
      } else if (tab === "tools") {
        const live = this.liveCatalog;
        const tools = live && live.limited_tools
          ? Object.values(live.limited_tools)
          : Object.values((global.FORGE_CATALOG && global.FORGE_CATALOG.LIMITED_TOOLS) || {});
        const mats = live && live.materials
          ? Object.values(live.materials)
          : Object.values((global.FORGE_CATALOG && global.FORGE_CATALOG.MATERIALS) || {});
        const myMats = (this.playerState && this.playerState.inventory && this.playerState.inventory.materials) || {};
        const myTools = Object.values((this.playerState && this.playerState.inventory && this.playerState.inventory.tools) || {})
          .filter((t) => Number(t.uses_remaining || 0) > 0);

        let totalSellableValue = 0;
        mats.forEach((m) => {
          const b = myMats[m.id] || {};
          totalSellableValue += Number(b.standard || 0) * Number(m.refPrice || 0);
        });

        const ownedToolsHtml = myTools.length ? `
          <div class="ma-hub-card" style="border-color:#22c55e;">
            <h3 style="margin:0 0 8px;color:#4ade80;font-size:14px;">🎒 أدواتك المملوكة الجاهزة (${myTools.length})</h3>
            <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;">
              ${myTools.map((mt) => `
                <div style="flex:0 0 auto;background:#0b1120;border:1px solid #22c55e66;border-radius:10px;padding:7px 10px;display:flex;align-items:center;gap:7px;">
                  <img src="${this.resolveAssetIcon(mt.template_id)}" style="width:30px;height:30px;object-fit:contain;" />
                  <div>
                    <div style="font-size:11px;font-weight:800;color:#fff;">${this.getItemNameAr(mt.template_id)}</div>
                    <div style="font-size:10px;color:#fde047;">شحنات متبقية: ${mt.uses_remaining}/${mt.max_uses}</div>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        ` : "";

        content.innerHTML = `
          ${ownedToolsHtml}
          <div class="ma-hub-card">
            <h3 style="margin:0 0 10px;color:#fbbf24;font-size:15px;">🧰 متجر أدوات الحداد الأسطوري (+SS)</h3>
            <div class="ma-hub-grid">
              ${tools.map((t) => {
                const id = t.id;
                const name = t.ar || t.nameAr || id;
                const desc = t.descAr || t.descriptionAr || TOOL_DESC_FALLBACK[id] || "أداة تكتيكية نادرة محدودة الاستخدام.";
                const icon = this.resolveAssetIcon(id);
                const uses = t.maxUses || t.maxStack || 3;
                const price = this.getBlacksmithPrice(t);
                const scopeTag = t.usableIn === "forge_upgrade" ? "⚒️ للسندان" : "🗼 للبرج";
                return `
                  <div class="ma-hub-item">
                    <div>
                      <img src="${icon}" alt="${name}" onerror="this.src='assets/forge/mat_scrap.webp'" />
                      <div style="font-size:12px;font-weight:800;color:#fff;">${name}</div>
                      <div style="font-size:9.5px;color:#7dd3fc;margin-top:2px;">${scopeTag} • شحنات: ${uses}</div>
                      <div style="font-size:10px;color:#94a3b8;margin:4px 0;line-height:1.45;">${desc}</div>
                      <div style="font-size:11px;color:#fbbf24;font-weight:800;">🪙 ${price} عملة</div>
                    </div>
                    <button type="button" class="ma-buy-tool-btn" data-tool="${id}" style="width:100%;margin-top:7px;padding:6px;border:none;border-radius:7px;background:#d97706;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">شراء (${price} عملة)</button>
                  </div>
                `;
              }).join("")}
            </div>
          </div>

          <div class="ma-hub-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:6px;">
              <h3 style="margin:0;color:#38bdf8;font-size:15px;">💎 حقيبة الخامات وقيمتها عند الحداد</h3>
              <span style="font-size:11px;padding:3px 9px;border-radius:999px;background:#0b1120;border:1px solid #22c55e;color:#4ade80;font-weight:800;">قيمة القابل للبيع: ${totalSellableValue.toLocaleString()} عملة</span>
            </div>
            <div class="ma-hub-grid">
              ${mats.map((m) => {
                const id = m.id;
                const name = m.ar || m.nameAr || id;
                const icon = this.resolveAssetIcon(id);
                const refP = Number(m.refPrice || 0);
                const invBucket = myMats[id] || { standard: 0, low_grade: 0 };
                const stdQty = Number(invBucket.standard || 0);
                const lowQty = Number(invBucket.low_grade || 0);
                return `
                  <div class="ma-hub-item" style="border-color:${stdQty > 0 ? "#f59e0b88" : "#334155"};">
                    <div>
                      <img src="${icon}" alt="${name}" onerror="this.src='assets/forge/mat_scrap.webp'" />
                      <div style="font-size:12px;font-weight:800;color:#fff;">${name}</div>
                      <div style="font-size:10px;color:#fbbf24;margin:3px 0;">السعر المرجعي: ${refP} عملة</div>
                      <div style="font-size:10px;color:#86efac;">✦ أصلي (قابل للبيع): ${stdQty}</div>
                      <div style="font-size:10px;color:#94a3b8;">⚒️ تذكرة (للتصنيع): ${lowQty}</div>
                    </div>
                    ${stdQty > 0 ? `<button type="button" class="ma-sell-mat-btn" data-mat="${id}" style="width:100%;margin-top:6px;padding:5px;border:none;border-radius:6px;background:#059669;color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">بيع 1 للحداد (+${refP})</button>` : ""}
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;
        content.querySelectorAll(".ma-buy-tool-btn").forEach((btn) => {
          btn.addEventListener("click", async () => {
            const res = await this.apiPost("/api/blacksmith/buy-item", { item_id: btn.getAttribute("data-tool") }, { idempotent: true });
            showToast((res && (res.quoteAr || res.messageAr)) || (res && res.ok ? "تم الشراء من الحداد الأسطوري بنجاح!" : "تعذّر الشراء."), !(res && res.ok));
            if (res && res.ok) { await this.syncLiveData(); this.renderTab("tools"); }
          });
        });
        content.querySelectorAll(".ma-sell-mat-btn").forEach((btn) => {
          btn.addEventListener("click", async () => {
            const res = await this.apiPost("/api/blacksmith/sell-materials", { item_id: btn.getAttribute("data-mat"), qty: 1, quality: "standard" }, { idempotent: true });
            showToast((res && (res.quoteAr || res.messageAr)) || (res && res.ok ? "تم البيع للحداد الأسطوري!" : "تعذّر البيع."), !(res && res.ok));
            if (res && res.ok) { await this.syncLiveData(); this.renderTab("tools"); }
          });
        });
      } else if (tab === "market") {
        const liveMats = (this.liveCatalog && this.liveCatalog.materials) || {};
        const myMats = (this.playerState && this.playerState.inventory && this.playerState.inventory.materials) || {};
        const myUid = (this.playerState && this.playerState.uid) || "";
        const sellableMats = Object.entries(myMats).filter(([, b]) => Number((b && b.standard) || 0) > 0);

        content.innerHTML = `
          <div class="ma-hub-card">
            <h3 style="margin:0 0 8px;color:#fbbf24;font-size:14px;">📤 اعرض خاماتك الأصلية للبيع في السوق</h3>
            ${sellableMats.length ? `
              <div style="display:grid;grid-template-columns:1fr 90px;gap:6px;margin-bottom:6px;">
                <select id="ma-sell-item-sel" style="padding:8px;border-radius:8px;border:1px solid #334155;background:#0b1120;color:#fff;font-size:12px;">
                  ${sellableMats.map(([mId, b]) => {
                    const m = liveMats[mId] || {};
                    return `<option value="${mId}">${m.ar || mId} (متوفر: ${b.standard} • مرجعي: ${m.refPrice || 10})</option>`;
                  }).join("")}
                </select>
                <input id="ma-sell-price-inp" type="number" min="1" value="15" placeholder="السعر" style="padding:8px;border-radius:8px;border:1px solid #334155;background:#0b1120;color:#fff;font-size:12px;" />
              </div>
              <button type="button" id="ma-list-market-btn" style="width:100%;padding:8px;border:none;border-radius:8px;background:#d97706;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">عرض قطعة واحدة للبيع (رسوم إدراج 2%)</button>
            ` : `<div style="font-size:12px;color:#94a3b8;line-height:1.6;">لا تملك خامات أصلية قابلة للبيع حالياً — استخرج خامات من الدخول المدفوع للأبراج لعرضها هنا أو بيعها للحداد!</div>`}
          </div>

          <div class="ma-hub-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <h3 style="margin:0;color:#38bdf8;font-size:15px;">🏪 عروض سوق اللاعبين المباشر</h3>
              <button type="button" id="ma-market-refresh" style="padding:6px 12px;border:none;border-radius:8px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">🔄 تحديث</button>
            </div>
            <div id="ma-market-list" style="font-size:13px;color:#cbd5e1;">جاري جلب عروض السوق...</div>
          </div>
        `;

        const listBtn = document.getElementById("ma-list-market-btn");
        if (listBtn) {
          listBtn.addEventListener("click", async () => {
            const itemId = document.getElementById("ma-sell-item-sel").value;
            const price = Number(document.getElementById("ma-sell-price-inp").value || 0);
            const res = await global.MoaathMarketplaceUI.createListing({
              item_kind: "material",
              item_id: itemId,
              qty: 1,
              price
            });
            showToast((res && res.messageAr) || (res && res.ok ? "تم إدراج العرض في السوق بنجاح!" : "تعذّر إدراج العرض."), !(res && res.ok));
            if (res && res.ok) { await this.syncLiveData(); this.renderTab("market"); }
          });
        }

        const loadMarket = async () => {
          const box = document.getElementById("ma-market-list");
          if (!box || !global.MoaathMarketplaceUI) return;
          try {
            const data = await global.MoaathMarketplaceUI.listMarket();
            const list = (data && data.listings) || [];
            if (!list.length) {
              box.textContent = (data && data.messageAr) || "لا توجد عروض نشطة في السوق حالياً — كن أول من يعرض خاماته أو أسلحته!";
              return;
            }
            box.innerHTML = list.map((item) => {
              const isMine = myUid && item.seller_uid === myUid;
              return `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px;margin-bottom:7px;background:#0b1120;border:1px solid ${isMine ? "#f59e0b" : "#334155"};border-radius:10px;">
                  <div style="display:flex;align-items:center;gap:8px;">
                    <img src="${this.resolveAssetIcon(item.item_id)}" style="width:38px;height:38px;object-fit:contain;" onerror="this.src='assets/forge/mat_scrap.webp'" />
                    <div>
                      <div style="font-weight:800;font-size:12px;color:#fff;">${this.getItemNameAr(item.item_id)} ×${item.qty || 1}</div>
                      <div style="font-size:11px;color:#fde047;">🪙 ${item.price || 0} عملة ${isMine ? "• عرضك" : ""}</div>
                    </div>
                  </div>
                  ${isMine
                    ? `<button type="button" data-cancel="${item.listing_id}" class="ma-cancel-btn" style="padding:6px 10px;border:none;border-radius:7px;background:#dc2626;color:#fff;font-weight:800;font-size:11px;cursor:pointer;">إلغاء</button>`
                    : `<button type="button" data-buy="${item.listing_id}" class="ma-buy-btn" style="padding:6px 12px;border:none;border-radius:7px;background:#059669;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">شراء</button>`}
                </div>
              `;
            }).join("");
            box.querySelectorAll(".ma-buy-btn").forEach((buyBtn) => {
              buyBtn.addEventListener("click", async () => {
                const res = await global.MoaathMarketplaceUI.buyListing(buyBtn.getAttribute("data-buy"));
                showToast((res && res.messageAr) || (res && res.ok ? "تم الشراء بنجاح!" : "تعذّر الشراء."), !(res && res.ok));
                if (res && res.ok) { await this.syncLiveData(); loadMarket(); }
              });
            });
            box.querySelectorAll(".ma-cancel-btn").forEach((cBtn) => {
              cBtn.addEventListener("click", async () => {
                const res = await global.MoaathMarketplaceUI.cancelListing(cBtn.getAttribute("data-cancel"));
                showToast((res && res.messageAr) || (res && res.ok ? "تم إلغاء العرض واسترجاع العنصر!" : "تعذّر الإلغاء."), !(res && res.ok));
                if (res && res.ok) { await this.syncLiveData(); this.renderTab("market"); }
              });
            });
          } catch (e) {
            box.textContent = "تعذّر جلب عروض السوق حالياً.";
          }
        };
        const btn = document.getElementById("ma-market-refresh");
        if (btn) btn.addEventListener("click", loadMarket);
        loadMarket();
      } else if (tab === "blacksmith") {
        if (global.MoaathBlacksmithKB) global.MoaathBlacksmithKB.mount("ma-hub-content");
      }
    },

    async init() {
      if (this.ready) return true;
      for (const mod of MODULE_LIST) await loadScript(mod);
      if (global.MoaathForgeVfxSfx) global.MoaathForgeVfxSfx.init();
      if (global.MoaathLocalCache && global.FORGE_CATALOG) {
        global.MoaathLocalCache.preloadIcons(global.FORGE_CATALOG.getAllAssetPaths());
      }
      this.ready = true;
      this.mount();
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

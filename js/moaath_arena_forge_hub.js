// Moaath Arena — Master Integration Hub v1.6.2 (Direct RTDB Auth + Full 37 Pro Icon Mapping)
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

  // Exact mapping from server forge_catalog.js IDs -> 37 transparent pro WebP files in assets/forge/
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

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src^="${src}"]`)) return resolve();
      const s = document.createElement("script");
      s.src = src + "?v=107";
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
        background: rgba(6, 10, 22, 0.98); color: #f8fafc;
        font-family: system-ui, -apple-system, "Segoe UI", sans-serif; direction: rtl;
      }
      #ma-forge-modal.open { display: flex; }
      .ma-hub-header {
        display: flex; align-items: center; justify-content: space-between;
        padding: 12px 14px; background: #0f172a; border-bottom: 1px solid #334155;
      }
      .ma-hub-title { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 800; color: #fbbf24; }
      .ma-hub-close {
        padding: 6px 12px; border-radius: 8px; border: 1px solid #475569;
        background: #1e293b; color: #f8fafc; font-weight: 700; cursor: pointer;
      }
      .ma-hub-tabs {
        display: flex; gap: 6px; overflow-x: auto; padding: 10px 12px;
        background: #0b1120; border-bottom: 1px solid #1e293b;
      }
      .ma-hub-tab {
        flex: 0 0 auto; padding: 8px 12px; border-radius: 10px; border: 1px solid #334155;
        background: #131c31; color: #cbd5e1; font-size: 13px; font-weight: 700; cursor: pointer;
      }
      .ma-hub-tab.active {
        background: linear-gradient(135deg, #d97706, #b45309); border-color: #fbbf24; color: #fff;
      }
      .ma-hub-body { flex: 1; overflow-y: auto; padding: 12px; }
      .ma-hub-status {
        margin-bottom: 10px; padding: 9px 12px; border-radius: 10px;
        background: #131c31; border: 1px solid #24324d; font-size: 12px; color: #7dd3fc;
        display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px;
      }
      .ma-hub-card {
        background: #131c31; border: 1px solid #24324d; border-radius: 12px;
        padding: 12px; margin-bottom: 12px;
      }
      .ma-hub-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 8px;
      }
      .ma-hub-item {
        background: #0b1120; border: 1px solid #334155; border-radius: 10px;
        padding: 8px; text-align: center;
      }
      .ma-hub-item img {
        width: 64px; height: 64px; object-fit: contain; display: block; margin: 0 auto 6px;
      }
      .ma-hub-toast {
        position: fixed; top: 16px; left: 50%; transform: translateX(-50%); z-index: 100000;
        padding: 10px 16px; border-radius: 10px; background: #0f172a; border: 1.5px solid #38bdf8;
        color: #f8fafc; font-size: 13px; font-weight: 700; box-shadow: 0 8px 24px rgba(0,0,0,0.65);
        display: none; direction: rtl; max-width: 92vw; text-align: center;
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
    version: "1.6.2",
    build: 107,
    catalogVersion: "2.0.0",
    workerUrl: WORKER_URL,
    ready: false,
    mounted: false,
    activeTab: "forge",
    liveCatalog: null,
    playerState: null,
    _idTokenProvider: null,

    setTokenProvider(fn) {
      this._idTokenProvider = fn;
    },

    showToast,

    resolveAssetIcon(itemId) {
      const clean = String(itemId || "").replace(/[^a-zA-Z0-9_-]/g, "");
      if (!clean) return "assets/forge/mat_scrap.webp";
      if (ICON_ALIAS_MAP[clean]) return ICON_ALIAS_MAP[clean];
      if (clean.startsWith("bp_")) return "assets/forge/mat_blueprint.webp";
      return `assets/forge/${clean}.webp`;
    },

    async _getAuthHeaders(extra = {}) {
      const headers = Object.assign({ "Content-Type": "application/json" }, extra);
      try {
        let token = "";
        if (typeof this._idTokenProvider === "function") {
          token = (await this._idTokenProvider()) || "";
        }
        if (!token && global.firebase && global.firebase.auth && global.firebase.auth().currentUser) {
          token = await global.firebase.auth().currentUser.getIdToken();
        }
        if (!token && global.ArenaApp && global.ArenaApp.token) {
          token = global.ArenaApp.token;
        }
        if (!token) {
          token = localStorage.getItem("arena_device_token") || "";
        }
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
        if (stateRes && stateRes.ok) this.playerState = stateRes;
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
        badge.style.color = "#4ade80";
        badge.innerHTML = `
          <div>
            <span>✓ متصل (${st.is_sandbox ? "حساب تجربة معزول" : "حساب لاعب"})</span>
            <span style="color:#fbbf24;margin-right:8px;">الرصيد: ${mainBal} | تجربة: ${bonusBal} | أسلحة: ${wpnCount}</span>
          </div>
          <button type="button" id="ma-copy-uid-btn" style="padding:3px 8px;border-radius:6px;border:1px solid #38bdf8;background:#0b1120;color:#7dd3fc;font-size:11px;cursor:pointer;">UID: ${st.uid} 📋</button>
        `;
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

    async open(tabName) {
      if (!this.mounted) this.mount();
      if (tabName) this.activeTab = tabName;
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
              <span>ورشة الحدادة والأبراج الخمسة • v${this.version}</span>
            </div>
            <button type="button" class="ma-hub-close" id="ma-hub-close-btn">إغلاق ✕</button>
          </div>
          <div class="ma-hub-tabs" id="ma-hub-tabs">
            <button type="button" class="ma-hub-tab active" data-tab="forge">⚒️ ورشة الحدادة</button>
            <button type="button" class="ma-hub-tab" data-tab="towers">🗼 الأبراج الخمسة</button>
            <button type="button" class="ma-hub-tab" data-tab="tools">🧰 الأدوات والخامات</button>
            <button type="button" class="ma-hub-tab" data-tab="market">🏪 السوق</button>
            <button type="button" class="ma-hub-tab" data-tab="blacksmith">🧙‍♂️ الحداد الأسطوري</button>
          </div>
          <div class="ma-hub-body">
            <div class="ma-hub-status" id="ma-hub-status">جاري مزامنة حسابك مع خادم الحدادة...</div>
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
        showToast(d.messageAr || (d.ok ? "بدأت الجولة داخل البرج بنجاح!" : "تعذّر دخول البرج."), !d.ok);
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

        content.innerHTML = `
          <div class="ma-hub-card">
            <h3 style="margin:0 0 10px;color:#fbbf24;font-size:15px;">أدوات الحداد الأسطوري (+SS)</h3>
            <div class="ma-hub-grid">
              ${tools.map((t) => {
                const id = t.id;
                const name = t.ar || t.nameAr || id;
                const icon = this.resolveAssetIcon(id);
                const uses = t.maxUses || t.maxStack || 3;
                return `
                  <div class="ma-hub-item">
                    <img src="${icon}" alt="${name}" onerror="this.src='assets/forge/mat_scrap.webp'" />
                    <div style="font-size:12px;font-weight:700;">${name}</div>
                    <div style="font-size:11px;color:#fbbf24;">شحنات: ${uses}</div>
                    <button type="button" class="ma-buy-tool-btn" data-tool="${id}" style="width:100%;margin-top:6px;padding:5px;border:none;border-radius:6px;background:#d97706;color:#fff;font-size:11px;font-weight:700;cursor:pointer;">شراء من الحداد</button>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
          <div class="ma-hub-card">
            <h3 style="margin:0 0 10px;color:#38bdf8;font-size:15px;">خامات الحدادة والمخزون</h3>
            <div class="ma-hub-grid">
              ${mats.map((m) => {
                const id = m.id;
                const name = m.ar || m.nameAr || id;
                const icon = this.resolveAssetIcon(id);
                const invBucket = myMats[id] || { standard: 0, low_grade: 0 };
                const stdQty = Number(invBucket.standard || 0);
                const lowQty = Number(invBucket.low_grade || 0);
                return `
                  <div class="ma-hub-item">
                    <img src="${icon}" alt="${name}" onerror="this.src='assets/forge/mat_scrap.webp'" />
                    <div style="font-size:12px;font-weight:700;">${name}</div>
                    <div style="font-size:10px;color:#94a3b8;">أصلي: ${stdQty} | تذكرة: ${lowQty}</div>
                    ${stdQty > 0 ? `<button type="button" class="ma-sell-mat-btn" data-mat="${id}" style="width:100%;margin-top:5px;padding:4px;border:none;border-radius:6px;background:#059669;color:#fff;font-size:10px;font-weight:700;cursor:pointer;">بيع 1 للحداد</button>` : ""}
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
        content.innerHTML = `
          <div class="ma-hub-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <h3 style="margin:0;color:#38bdf8;font-size:15px;">سوق اللاعبين المباشر</h3>
              <button type="button" id="ma-market-refresh" style="padding:6px 12px;border:none;border-radius:8px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">تحديث السوق</button>
            </div>
            <div id="ma-market-list" style="font-size:13px;color:#cbd5e1;">جاري جلب عروض السوق...</div>
          </div>
        `;
        const loadMarket = async () => {
          const box = document.getElementById("ma-market-list");
          if (!box || !global.MoaathMarketplaceUI) return;
          try {
            const data = await global.MoaathMarketplaceUI.listMarket();
            const list = (data && data.listings) || [];
            if (!list.length) {
              box.textContent = (data && data.messageAr) || "لا توجد عروض نشطة في السوق حالياً.";
              return;
            }
            box.innerHTML = list.map((item) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;margin-bottom:6px;background:#0b1120;border:1px solid #334155;border-radius:8px;">
                <span>${item.item_id || "عنصر"} ×${item.qty || 1} — السعر: ${item.price || 0}</span>
                <button type="button" data-buy="${item.listing_id}" class="ma-buy-btn" style="padding:5px 10px;border:none;border-radius:6px;background:#059669;color:#fff;font-weight:700;cursor:pointer;">شراء</button>
              </div>
            `).join("");
            box.querySelectorAll(".ma-buy-btn").forEach((buyBtn) => {
              buyBtn.addEventListener("click", async () => {
                const res = await global.MoaathMarketplaceUI.buyListing(buyBtn.getAttribute("data-buy"));
                showToast((res && res.messageAr) || (res && res.ok ? "تم الشراء بنجاح!" : "تعذّر الشراء."), !(res && res.ok));
                if (res && res.ok) { await this.syncLiveData(); loadMarket(); }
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

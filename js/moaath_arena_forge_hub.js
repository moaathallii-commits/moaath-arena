// Moaath Arena — Master Integration Hub v1.6.0 (Build #105)
// Auto-mounts floating RPG launcher button + full 5-tab Forge/Towers/Pool/Market/Blacksmith overlay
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

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve();
      const s = document.createElement("script");
      s.src = src;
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
        position: fixed;
        bottom: 18px;
        left: 16px;
        z-index: 99998;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 16px;
        border-radius: 999px;
        border: 2px solid #f59e0b;
        background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
        color: #fef3c7;
        font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
        font-size: 14px;
        font-weight: 800;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55), 0 0 14px rgba(245, 158, 11, 0.35);
        cursor: pointer;
        direction: rtl;
        -webkit-tap-highlight-color: transparent;
      }
      #ma-forge-fab img {
        width: 28px;
        height: 28px;
        object-fit: contain;
        border-radius: 6px;
      }
      #ma-forge-modal {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: none;
        flex-direction: column;
        background: rgba(6, 10, 22, 0.97);
        color: #f8fafc;
        font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
        direction: rtl;
      }
      #ma-forge-modal.open {
        display: flex;
      }
      .ma-hub-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 14px;
        background: #0f172a;
        border-bottom: 1px solid #334155;
      }
      .ma-hub-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 16px;
        font-weight: 800;
        color: #fbbf24;
      }
      .ma-hub-close {
        padding: 6px 12px;
        border-radius: 8px;
        border: 1px solid #475569;
        background: #1e293b;
        color: #f8fafc;
        font-weight: 700;
        cursor: pointer;
      }
      .ma-hub-tabs {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        padding: 10px 12px;
        background: #0b1120;
        border-bottom: 1px solid #1e293b;
      }
      .ma-hub-tab {
        flex: 0 0 auto;
        padding: 8px 12px;
        border-radius: 10px;
        border: 1px solid #334155;
        background: #131c31;
        color: #cbd5e1;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
      }
      .ma-hub-tab.active {
        background: linear-gradient(135deg, #d97706, #b45309);
        border-color: #fbbf24;
        color: #ffffff;
      }
      .ma-hub-body {
        flex: 1;
        overflow-y: auto;
        padding: 12px;
      }
      .ma-hub-status {
        margin-bottom: 10px;
        padding: 8px 12px;
        border-radius: 8px;
        background: #131c31;
        border: 1px solid #24324d;
        font-size: 12px;
        color: #7dd3fc;
      }
      .ma-hub-card {
        background: #131c31;
        border: 1px solid #24324d;
        border-radius: 12px;
        padding: 12px;
        margin-bottom: 12px;
      }
      .ma-hub-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
        gap: 8px;
      }
      .ma-hub-item {
        background: #0b1120;
        border: 1px solid #334155;
        border-radius: 10px;
        padding: 8px;
        text-align: center;
      }
      .ma-hub-item img {
        width: 64px;
        height: 64px;
        object-fit: contain;
        display: block;
        margin: 0 auto 6px;
      }
      .ma-hub-toast {
        position: fixed;
        top: 16px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 100000;
        padding: 10px 16px;
        border-radius: 10px;
        background: #0f172a;
        border: 1px solid #38bdf8;
        color: #f8fafc;
        font-size: 13px;
        font-weight: 700;
        box-shadow: 0 8px 24px rgba(0,0,0,0.6);
        display: none;
        direction: rtl;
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
    el._timer = setTimeout(() => { el.style.display = "none"; }, 3200);
  }

  const MoaathForgeHub = {
    version: "1.6.0",
    build: 105,
    catalogVersion: "2.0.0",
    workerUrl: WORKER_URL,
    ready: false,
    mounted: false,
    activeTab: "forge",
    _idTokenProvider: null,

    setTokenProvider(fn) {
      this._idTokenProvider = fn;
    },

    async _getAuthHeaders() {
      const headers = { "Content-Type": "application/json" };
      try {
        if (typeof this._idTokenProvider === "function") {
          const token = await this._idTokenProvider();
          if (token) headers["Authorization"] = `Bearer ${token}`;
        } else if (global.firebase && global.firebase.auth && global.firebase.auth().currentUser) {
          const token = await global.firebase.auth().currentUser.getIdToken();
          if (token) headers["Authorization"] = `Bearer ${token}`;
        }
      } catch (_) {}
      return headers;
    },

    async apiGet(path) {
      const headers = await this._getAuthHeaders();
      const res = await fetch(`${this.workerUrl}${path}`, { method: "GET", headers });
      return res.json();
    },

    async apiPost(path, body = {}) {
      const headers = await this._getAuthHeaders();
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

    open(tabName) {
      if (!this.mounted) this.mount();
      if (tabName) this.activeTab = tabName;
      const modal = document.getElementById("ma-forge-modal");
      if (modal) {
        modal.classList.add("open");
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

      if (!document.getElementById("ma-forge-fab")) {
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
              <img src="assets/forge/npc_legendary_blacksmith.webp" alt="" style="width:28px;height:28px;border-radius:6px;object-fit:contain;" onerror="this.style.display='none'" />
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
            <div class="ma-hub-status" id="ma-hub-status">جاري التحقق من اتصال خادم الحدادة...</div>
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

      global.addEventListener("moaath:forge:craft", (ev) => {
        const d = ev.detail || {};
        showToast(d.messageAr || (d.ok ? "تمت العملية بنجاح!" : "تعذّرت العملية — تحقق من الخامات أو تسجيل الدخول."), !d.ok);
      });

      global.addEventListener("moaath:tower:result", (ev) => {
        const d = ev.detail || {};
        showToast(d.messageAr || (d.ok ? "تم دخول البرج بنجاح!" : "تعذّر دخول البرج — تحقق من تسجيل الدخول."), !d.ok);
      });

      this.mounted = true;
      this._refreshHealthBadge();
    },

    async _refreshHealthBadge() {
      const badge = document.getElementById("ma-hub-status");
      if (!badge) return;
      try {
        const h = await this.checkHealth();
        if (h && h.ok) {
          badge.style.color = "#4ade80";
          badge.textContent = `متصل بخادم الحدادة ✓ • الكتالوج v${h.catalog_version || this.catalogVersion} • Build #${this.build}`;
        } else {
          badge.style.color = "#fbbf24";
          badge.textContent = "الخادم استجاب بحالة غير مكتملة.";
        }
      } catch (e) {
        badge.style.color = "#f87171";
        badge.textContent = "تعذّر الاتصال بخادم الحدادة — تحقق من الإنترنت.";
      }
    },

    renderTab(tab) {
      document.querySelectorAll("#ma-hub-tabs .ma-hub-tab").forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-tab") === tab);
      });
      const content = document.getElementById("ma-hub-content");
      if (!content) return;
      content.innerHTML = "";

      if (tab === "forge") {
        if (global.MoaathForgeWorkshopUI) {
          global.MoaathForgeWorkshopUI.mount("ma-hub-content");
        } else {
          content.textContent = "جاري تحميل ورشة الحدادة...";
        }
      } else if (tab === "towers") {
        if (global.MoaathExtractionTowerUI) {
          global.MoaathExtractionTowerUI.mount("ma-hub-content");
        } else {
          content.textContent = "جاري تحميل الأبراج الخمسة...";
        }
      } else if (tab === "tools") {
        const cat = global.FORGE_CATALOG;
        if (!cat) {
          content.textContent = "الكتالوج غير محمّل بعد.";
          return;
        }
        const tools = Object.values(cat.LIMITED_TOOLS || {});
        const mats = Object.values(cat.MATERIALS || {});
        content.innerHTML = `
          <div class="ma-hub-card">
            <h3 style="margin:0 0 10px;color:#fbbf24;font-size:15px;">أدوات الحداد الأسطوري (+SS)</h3>
            <div class="ma-hub-grid">
              ${tools.map((t) => `
                <div class="ma-hub-item">
                  <img src="${t.icon}" alt="${t.nameAr}" />
                  <div style="font-size:12px;font-weight:700;">${t.nameAr}</div>
                  <div style="font-size:11px;color:#fbbf24;">حد أقصى: ${t.maxStack}</div>
                </div>
              `).join("")}
            </div>
          </div>
          <div class="ma-hub-card">
            <h3 style="margin:0 0 10px;color:#38bdf8;font-size:15px;">خامات الحدادة الأساسية</h3>
            <div class="ma-hub-grid">
              ${mats.map((m) => `
                <div class="ma-hub-item">
                  <img src="${m.icon}" alt="${m.nameAr}" />
                  <div style="font-size:12px;font-weight:700;">${m.nameAr}</div>
                  <div style="font-size:11px;color:#94a3b8;">${m.rarity}</div>
                </div>
              `).join("")}
            </div>
          </div>
        `;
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
            const list = (data && (data.listings || data.items)) || [];
            if (!list.length) {
              box.textContent = (data && data.messageAr) || "لا توجد عروض نشطة في السوق حالياً.";
              return;
            }
            box.innerHTML = list.map((item) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;margin-bottom:6px;background:#0b1120;border:1px solid #334155;border-radius:8px;">
                <span>${item.itemId || "عنصر"} — السعر: ${item.price || 0}</span>
                <button type="button" data-buy="${item.id}" class="ma-buy-btn" style="padding:5px 10px;border:none;border-radius:6px;background:#059669;color:#fff;font-weight:700;cursor:pointer;">شراء</button>
              </div>
            `).join("");
            box.querySelectorAll(".ma-buy-btn").forEach((buyBtn) => {
              buyBtn.addEventListener("click", async () => {
                const res = await global.MoaathMarketplaceUI.buyListing(buyBtn.getAttribute("data-buy"));
                showToast((res && res.messageAr) || (res && res.ok ? "تم الشراء بنجاح!" : "تعذّر إتمام الشراء."), !(res && res.ok));
                if (res && res.ok) loadMarket();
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
        if (global.MoaathBlacksmithKB) {
          global.MoaathBlacksmithKB.mount("ma-hub-content");
        } else {
          content.textContent = "جاري تحميل الحداد الأسطوري...";
        }
      }
    },

    async init() {
      if (this.ready) return true;
      for (const mod of MODULE_LIST) {
        await loadScript(mod);
      }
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

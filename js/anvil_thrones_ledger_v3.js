// Anvil Towers (أبراج السندان) — 5 Tower Thrones (1% Midnight Payout) & Live Transparent Ledger v3.0.0
(function (global) {
  "use strict";

  const TOWER_META_V3 = [
    { id: "tower_flame_ash",    ar: "برج الرماد والحديد",   icon: "🔥", img: "assets/thrones/throne_flame.webp?v=152",   color: "#f97316", throneAr: "عرش الرماد والحديد" },
    { id: "tower_frost_storm",  ar: "برج الصقيع الساكن",    icon: "❄️", img: "assets/thrones/throne_frost.webp?v=152",   color: "#38bdf8", throneAr: "عرش الصقيع الساكن" },
    { id: "tower_roots_venom",  ar: "برج العاصفة المسنّنة", icon: "⚡", img: "assets/thrones/throne_storm.webp?v=152",   color: "#22c55e", throneAr: "عرش العاصفة المسنّنة" },
    { id: "tower_dawn_eclipse", ar: "برج السموم والكسوف",   icon: "🌑", img: "assets/thrones/throne_eclipse.webp?v=152", color: "#a855f7", throneAr: "عرش السموم والكسوف" },
    { id: "tower_four_legends", ar: "برج السندان المطلق",   icon: "👑", img: "assets/thrones/throne_omega.webp?v=152",   color: "#facc15", throneAr: "عرش السندان المطلق" }
  ];

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }

  function fmt(n) {
    return Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
  }

  function timeUntilMidnightSyria() {
    const now = Date.now();
    const syriaMs = now + 3 * 3600 * 1000;
    const d = new Date(syriaMs);
    const secPassed = d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds();
    const remSec = Math.max(0, 86400 - secPassed);
    const h = Math.floor(remSec / 3600);
    const m = Math.floor((remSec % 3600) / 60);
    return `${h}س ${m}د`;
  }

  const ThronesLedgerUI = {
    version: "3.0.0",
    _lastData: null,

    async fetchAll(hub) {
      if (!hub) return null;
      const [thRes, ledRes] = await Promise.all([
        hub.apiGet("/api/towers/thrones").catch(() => null),
        hub.apiGet("/api/economy/live-ledger").catch(() => null)
      ]);
      this._lastData = {
        thrones: (thRes && thRes.thrones) || (ledRes && ledRes.thrones) || {},
        recent_payouts: (thRes && thRes.recent_payouts) || [],
        pools: (ledRes && ledRes.pools) || {},
        four_legends_treasury: (ledRes && ledRes.four_legends_treasury) || { pool_amount: 0 },
        stabilization_reserve: (ledRes && ledRes.stabilization_reserve) || { balance: 0 },
        hot_tower_id: (ledRes && ledRes.hot_tower_id) || "tower_flame_ash",
        recent_sales: (ledRes && ledRes.recent_sales) || [],
        recent_extracts: (ledRes && ledRes.recent_extracts) || []
      };
      return this._lastData;
    },

    _loadCachedData() {
      if (this._lastData) return this._lastData;
      try {
        const raw = localStorage.getItem("anvil_thrones_ledger_cache_v303");
        if (raw) this._lastData = JSON.parse(raw);
      } catch (_) {}
      return this._lastData;
    },

    async mount(containerId) {
      const host = document.getElementById(containerId);
      const hub = global.MoaathForgeHub;
      if (!host || !hub) return;
      const myToken = (this._renderToken = (this._renderToken || 0) + 1);

      const cached = this._loadCachedData();
      if (cached) {
        this._paint(host, hub, containerId, cached);
      } else {
        host.innerHTML = `<div class="ma-hub-card" style="text-align:center;color:#94a3b8;padding:18px;">⏳ جاري جلب عروش الأبراج والدفتر الشفاف الحي...</div>`;
      }
      const data = await this.fetchAll(hub);
      if (data) {
        try { localStorage.setItem("anvil_thrones_ledger_cache_v303", JSON.stringify(data)); } catch (_) {}
      }
      const modalEl = document.getElementById("ma-forge-modal");
      if (this._renderToken !== myToken || hub.activeTab !== "thrones" || (modalEl && !modalEl.classList.contains("open"))) {
        return;
      }
      if (!data && !cached) {
        host.innerHTML = `<div class="ma-hub-card" style="text-align:center;color:#fca5a5;">تعذّر تحميل بيانات العروش والدفتر الحي.</div>`;
        return;
      }
      if (data) this._paint(host, hub, containerId, data);
    },

    _paint(host, hub, containerId, data) {

      const myUid = (hub.playerState && hub.playerState.uid) || "";
      const myHighestMap = (hub.playerState && hub.playerState.tower_highest) || {};

      const thronesHtml = TOWER_META_V3.map((tm) => {
        const th = data.thrones[tm.id] || null;
        const poolAmt = tm.id === "tower_four_legends"
          ? Number((data.four_legends_treasury && data.four_legends_treasury.pool_amount) || 0)
          : Number((data.pools[tm.id] && data.pools[tm.id].remaining_loot_pool) || 0);
        const dailyOnePct = poolAmt >= 100 ? Number((poolAmt * 0.01).toFixed(2)) : 0;
        const isMe = Boolean(th && th.king_uid && th.king_uid === myUid);
        const myHi = Number(myHighestMap[tm.id] || 0);
        const canChallengeEndless = myHi >= 500;

        return `
          <div style="background:linear-gradient(145deg,rgba(15,23,42,0.95),rgba(7,12,24,0.98));border:1.5px solid ${isMe ? "#facc15" : tm.color + "88"};border-radius:13px;padding:10px;margin-bottom:8px;">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:7px;">
              <div style="position:relative;width:54px;height:54px;flex-shrink:0;">
                <img src="${tm.img}" alt="${tm.throneAr}" style="width:54px;height:54px;border-radius:11px;object-fit:cover;border:1.5px solid ${tm.color};box-shadow:0 4px 14px ${tm.color}44;" onerror="this.style.display='none'" />
                ${th ? `<img src="assets/frames/frame_tower_throne.webp?v=152" alt="" style="position:absolute;inset:-6px;width:66px;height:66px;object-fit:contain;pointer-events:none;" onerror="this.style.display='none'" />` : ""}
              </div>
              <div style="flex:1;min-width:0;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
                  <strong style="color:${tm.color};font-size:12.5px;">${tm.throneAr}</strong>
                  <span style="font-size:10px;padding:2px 8px;border-radius:999px;background:rgba(250,204,21,0.16);border:1px solid #facc1566;color:#fde047;font-weight:900;">
                    1% الليلة: ${dailyOnePct > 0 ? `${fmt(dailyOnePct)} 🪙` : "أقل من 100"}
                  </span>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11px;color:#e2e8f0;">
                  <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${th ? `👑 الملك: <b style="color:#fde047;">${escHtml(th.king_name || "بطل السندان")}</b>${isMe ? " (أنت!)" : ""} • ط${th.floor}` : "العرش شاغر — اختم ط500!"}</span>
                  <span style="color:#4ade80;font-weight:900;flex-shrink:0;">${fmt(poolAmt)} 🪙</span>
                </div>
              </div>
            </div>
            <button type="button" class="ma-throne-go-btn" data-tid="${tm.id}" style="width:100%;padding:7px;border:none;border-radius:8px;background:${canChallengeEndless ? "linear-gradient(135deg,#f59e0b,#dc2626)" : "#1e293b"};color:#fff;font-size:11px;font-weight:900;cursor:pointer;">
              ${canChallengeEndless ? `⚔️ معركة البقاء اللانهائي (ط501+ — ساحة العرش القادمة)` : `🗼 دخول ${tm.ar} (أعلى طابق لك: ${myHi}/500)`}
            </button>
          </div>
        `;
      }).join("");

      const payoutsHtml = data.recent_payouts.length
        ? data.recent_payouts.slice(0, 6).map((p) => `
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:10.5px;padding:5px 0;border-bottom:1px solid #1e293b;color:#cbd5e1;">
              <span>👑 ${escHtml(p.king_name || "ملك")} • ${escHtml(p.throne_name_ar || p.tower_id)} (ط${p.floor || 500})</span>
              <b style="color:#4ade80;">+${fmt(p.payout_ingots)} 🪙</b>
            </div>
          `).join("")
        : `<div style="font-size:11px;color:#94a3b8;text-align:center;padding:8px;">لم يُصرف عائد منتصف الليل بعد — الصرف القادم بعد ${timeUntilMidnightSyria()}.</div>`;

      const salesHtml = data.recent_sales.length
        ? data.recent_sales.slice(0, 5).map((s) => `
            <div style="display:flex;justify-content:space-between;font-size:10.5px;padding:4px 0;border-bottom:1px solid #1e293b;color:#cbd5e1;">
              <span>🏪 ${hub.getItemNameAr(s.item_id)} ×${s.qty}</span>
              <b style="color:#fde047;">${fmt(s.price)} سبيكة</b>
            </div>
          `).join("")
        : `<div style="font-size:10.5px;color:#94a3b8;text-align:center;padding:6px;">لا توجد صفقات مسجلة بعد.</div>`;

      const totalPoolsSum = TOWER_META_V3.reduce((sum, tm) => {
        const v = tm.id === "tower_four_legends"
          ? Number((data.four_legends_treasury && data.four_legends_treasury.pool_amount) || 0)
          : Number((data.pools[tm.id] && data.pools[tm.id].remaining_loot_pool) || 0);
        return sum + v;
      }, 0);
      const resBal = Number((data.stabilization_reserve && data.stabilization_reserve.balance) || 0);

      host.innerHTML = `
        <div class="ma-hub-card" style="border-color:#facc1588;background:linear-gradient(155deg,rgba(120,53,15,0.28),rgba(11,17,32,0.96));">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:4px;">
            <strong style="color:#fde047;font-size:13.5px;">👑 عروش الأبراج الخمسة الخاصة</strong>
            <span style="font-size:10.5px;color:#7dd3fc;font-weight:900;">🕛 صرف 1% القادم خلال: ${timeUntilMidnightSyria()}</span>
          </div>
          <p style="font-size:10.5px;color:#cbd5e1;margin:0 0 9px;line-height:1.5;">
            بعد ختم <b>الطابق 500</b> في أي برج تُفتح لك طوابق <b>البرج اللانهائي (ط501+)</b> للتنافس على عرش البرج. ينال الملك لقباً وإطاراً حصريين + <b>1% من خزينة البرج</b> في تمام 12:00 ليلاً يومياً!
          </p>
          ${thronesHtml}
        </div>

        <div class="ma-hub-card" style="border-color:#38bdf866;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="color:#38bdf8;font-size:13px;">📊 الدفتر الشفاف الحي (Live Economy Pulse)</strong>
            <button type="button" id="ma-ledger-refresh" style="padding:4px 9px;border:1px solid #38bdf866;border-radius:7px;background:#0b1120;color:#7dd3fc;font-size:10px;font-weight:800;cursor:pointer;">🔄 تحديث</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:9px;">
            <div style="background:#0b1120;border:1px solid #22c55e66;border-radius:10px;padding:8px;text-align:center;">
              <div style="font-size:10px;color:#94a3b8;">إجمالي خزائن الأبراج الـ 5</div>
              <div style="font-size:14px;font-weight:900;color:#4ade80;">🪙 ${fmt(totalPoolsSum)}</div>
            </div>
            <div style="background:#0b1120;border:1px solid #38bdf866;border-radius:10px;padding:8px;text-align:center;">
              <div style="font-size:10px;color:#94a3b8;">احتياطي تثبيت الأبراج</div>
              <div style="font-size:14px;font-weight:900;color:#7dd3fc;">🛡️ ${fmt(resBal)}</div>
            </div>
          </div>
          <div style="font-size:10px;color:#94a3b8;margin-bottom:8px;line-height:1.5;">
            التوزيع المعتمد: <b>75%</b> لنفس البرج • <b>8%</b> للبرج الخامس • <b>7%</b> احتياطي • <b>10%</b> إدارة + <b>80%</b> من أرباح غورون بالتساوي على الأبراج الـ 5.
          </div>
          <div style="margin-bottom:8px;">
            <div style="font-size:11px;font-weight:900;color:#fde047;margin-bottom:4px;">🕛 آخر مكافآت عروش منتصف الليل (1%)</div>
            ${payoutsHtml}
          </div>
          <div>
            <div style="font-size:11px;font-weight:900;color:#7dd3fc;margin-bottom:4px;">🏪 آخر صفقات السوق الحر</div>
            ${salesHtml}
          </div>
        </div>
      `;

      const refBtn = host.querySelector("#ma-ledger-refresh");
      if (refBtn) refBtn.onclick = () => this.mount(containerId);
      host.querySelectorAll(".ma-throne-go-btn").forEach((b) => {
        b.onclick = () => {
          const tid = b.getAttribute("data-tid");
          const hi = Number((myHighestMap && myHighestMap[tid]) || 0);
          if (hi >= 500 && global.AnvilEndlessSurvivalBattle) {
            global.AnvilEndlessSurvivalBattle.openArenaPreviewModal(tid);
            return;
          }
          if (tid && typeof hub.openTower === "function") hub.openTower(tid);
        };
      });
    }
  };

  global.AnvilThronesLedgerV3 = ThronesLedgerUI;
})(typeof window !== "undefined" ? window : globalThis);

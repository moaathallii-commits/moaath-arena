// Anvil Towers (أبراج السندان) — Endless Survival Battle Foundation («معركة البقاء اللانهائي») v3.0.1
// Dedicated standalone arena module for Floors 501+.
// Ruleset Foundation:
//   1. Unlocks per tower only after defeating the Floor 500 Summit Boss.
//   2. Every attempt starts fresh from Floor 501 in a single continuous push.
//   3. Escalating tower intensity, faster timer pressure, and exclusive Abyssal Bosses (upcoming update).
//   4. Upon retreat or defeat, the player ALWAYS returns to Floor 500 (no mid-endless checkpoint resume).
//   5. Highest floor reached in a single push competes for the Tower's Throne (1% midnight pool share).
(function (global) {
  "use strict";

  const TOWER_LABELS = {
    tower_flame_ash:    { ar: "برج الرماد والحديد",   icon: "🔥", color: "#f97316", throneAr: "عرش الرماد والحديد" },
    tower_frost_storm:  { ar: "برج الصقيع الساكن",    icon: "❄️", color: "#38bdf8", throneAr: "عرش الصقيع الساكن" },
    tower_roots_venom:  { ar: "برج العاصفة المسنّنة", icon: "⚡", color: "#22c55e", throneAr: "عرش العاصفة المسنّنة" },
    tower_dawn_eclipse: { ar: "برج السموم والكسوف",   icon: "🌑", color: "#a855f7", throneAr: "عرش السموم والكسوف" },
    tower_four_legends: { ar: "برج السندان المطلق",   icon: "👑", color: "#facc15", throneAr: "عرش السندان المطلق" }
  };

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }

  const EndlessSurvivalBattle = {
    version: "3.0.1-foundation",
    enabled: false, // Will be toggled to true in the upcoming Endless Survival Arena release
    startFloor: 501,
    resetFloorOnEnd: 500,
    singlePushOnly: true,

    getConfig() {
      const liveCfg = global.MoaathForgeHub && global.MoaathForgeHub.liveCatalog && global.MoaathForgeHub.liveCatalog.endless_survival_config;
      const catCfg = global.FORGE_CATALOG && global.FORGE_CATALOG.ENDLESS_SURVIVAL_CONFIG;
      return Object.assign({
        enabled: this.enabled,
        status: "coming_soon_foundation",
        titleAr: "معركة البقاء اللانهائي",
        startFloor: this.startFloor,
        resetFloorOnExitOrDefeat: this.resetFloorOnEnd,
        singlePushOnly: true
      }, catCfg || {}, liveCfg || {});
    },

    isUnlockedForTower(towerId) {
      const hub = global.MoaathForgeHub;
      const ps = hub && hub.playerState;
      if (!ps) return false;
      if (ps.is_sandbox) return true;
      const hi = Number((ps.tower_highest && ps.tower_highest[towerId]) || 0);
      return hi >= 500;
    },

    // Placeholder scaling hook for upcoming Endless Survival Arena update
    calcEndlessIntensity(floorNum) {
      const ex = Math.max(1, Math.floor(Number(floorNum || 501)) - 500);
      return {
        endlessFloor: 500 + ex,
        hpMultiplier: Number((1 + ex * 0.065 + Math.pow(ex, 1.25) * 0.012).toFixed(2)),
        drainAdd: Number(Math.min(1.65, 1.10 + (ex / 80) * 0.35).toFixed(2)),
        isAbyssalBoss: ex % 5 === 0
      };
    },

    openArenaPreviewModal(towerId) {
      const hub = global.MoaathForgeHub;
      if (!hub || typeof hub.showModal !== "function") return;
      const tid = towerId || "tower_flame_ash";
      const tm = TOWER_LABELS[tid] || TOWER_LABELS.tower_flame_ash;
      const cfg = this.getConfig();
      const ps = hub.playerState || {};
      const myHi = Math.max(0, Math.floor(Number((ps.tower_highest && ps.tower_highest[tid]) || 0)));
      const unlocked = myHi >= 500 || Boolean(ps.is_sandbox);
      const throne = (ps.tower_thrones && ps.tower_thrones[tid]) || null;

      const card = hub.showModal(`
        <div style="text-align:center;margin-bottom:10px;">
          <div style="font-size:11px;font-weight:900;color:#c084fc;margin-bottom:3px;">⚔️ ساحة خاصة فوق الطابق 500</div>
          <div style="font-size:16px;font-weight:900;color:#fde047;">👑 ${escHtml(cfg.titleAr || "معركة البقاء اللانهائي")}</div>
          <div style="font-size:11.5px;color:${tm.color};font-weight:800;margin-top:2px;">${tm.icon} ${escHtml(tm.ar)} — ${escHtml(tm.throneAr)}</div>
        </div>

        <div style="background:#0b1120;border:1.5px solid #a855f766;border-radius:12px;padding:10px;font-size:11.5px;color:#e2e8f0;line-height:1.65;margin-bottom:10px;text-align:right;">
          <div style="margin-bottom:5px;"><b style="color:#fde047;">قوانين معركة البقاء اللانهائي:</b></div>
          <div>• تبدأ كل محاولة مباشرةً من <b>الطابق 501</b> دفعة واحدة بلا توقف.</div>
          <div>• تتصاعد حدة البرج وقوة الحراس مع ظهور <b>زعماء لانهائيين جدد</b> في ساحة قتال مخصّصة.</div>
          <div>• عند <b>الانسحاب أو الخسارة يعود اللاعب دائماً إلى الطابق 500</b> مع تسجيل أعلى طابق حققه للمنافسة على <b>عرش البرج و1% من خزينته الساعة 12 ليلاً</b>.</div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.9);border:1px solid #334155;font-size:11px;margin-bottom:10px;">
          <span style="color:#cbd5e1;">حالتك: <b style="color:${unlocked ? "#4ade80" : "#fbbf24"};">${unlocked ? "مؤهّل (ختمت ط500 ✓)" : `تقدّمك ط${myHi}/500`}</b></span>
          <span style="color:#fde047;font-weight:800;">${throne ? `👑 ${escHtml(throne.king_name || "ملك")} (ط${Number(throne.floor || 500)})` : "🪑 العرش شاغر"}</span>
        </div>

        <div style="padding:8px 10px;border-radius:10px;background:rgba(245,158,11,0.16);border:1px solid #f59e0b88;color:#fde68a;font-size:11px;font-weight:800;text-align:center;margin-bottom:10px;">
          🚧 جاري تجهيز الساحة الخاصة والزعماء الجدد — ستُفتح «معركة البقاء اللانهائي» في التحديث القادم!
        </div>

        <button type="button" id="ma-endless-close-btn" style="width:100%;padding:10px;border:none;border-radius:10px;background:linear-gradient(135deg,#2563eb,#4f46e5);color:#fff;font-weight:900;font-size:12.5px;cursor:pointer;">حسناً — العودة للبرج</button>
      `);

      const cls = card.querySelector("#ma-endless-close-btn");
      if (cls) cls.onclick = () => hub.closeModal();
    },

    async launch(towerId) {
      const cfg = this.getConfig();
      if (!cfg.enabled) {
        this.openArenaPreviewModal(towerId);
        return { ok: false, code: "ENDLESS_SURVIVAL_COMING_SOON" };
      }
      // Future dedicated Endless Arena launcher hooks here cleanly
      return { ok: false, code: "NOT_IMPLEMENTED_YET" };
    }
  };

  global.AnvilEndlessSurvivalBattle = EndlessSurvivalBattle;
})(typeof window !== "undefined" ? window : globalThis);

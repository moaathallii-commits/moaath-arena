// Anvil Towers (أبراج السندان) — Interactive FTUE & Progressive Room Disclosure v3.3.0
(function (global) {
  "use strict";

  const LS_FTUE_DONE = "anvil_ftue_done_v330";
  const LS_FTUE_WELCOMED = "anvil_ftue_welcomed_v330";

  const FTUE = {
    version: "3.4.0",
    _shownThisSession: false,

    getProgressSnapshot() {
      const hub = global.MoaathForgeHub;
      const ps = (hub && hub.playerState) || null;
      const appProf = (global.ArenaApp && global.ArenaApp.profile) || null;
      const skipped = localStorage.getItem(LS_FTUE_DONE) === "1";
      // v3.4.0 Bug #2 Fix: Do NOT lock dock buttons before playerState has actually synced from server!
      if (!ps || !ps.uid) {
        const appVet = Boolean(
          skipped ||
          (appProf && (Number(appProf.wins || 0) > 0 || Number(appProf.totalRoundsPlayed || 0) >= 2 || Number(appProf.xp || 0) >= 80))
        );
        return {
          synced: false,
          veteran: appVet,
          maxFloor: 0,
          forgeUnlocked: true,
          heroUnlocked: true,
          arenaUnlocked: true
        };
      }
      const hiMap = ps.tower_highest || {};
      const maxFloor = Math.max(0, ...Object.values(hiMap).map((v) => Number(v || 0)));
      const inv = ps.inventory || {};
      const wpnCount = Object.keys(inv.weapons || {}).length;
      const matCount = Object.keys(inv.materials || {}).length;
      const heroLvl = Number((ps.hero_profile && ps.hero_profile.level) || 1);
      const isSandbox = Boolean(ps.is_sandbox);
      const appVet = Boolean(appProf && (Number(appProf.wins || 0) > 0 || Number(appProf.totalRoundsPlayed || 0) >= 2 || Number(appProf.xp || 0) >= 80));
      const veteran = skipped || isSandbox || appVet || maxFloor >= 10 || wpnCount > 1 || heroLvl > 1;
      if (veteran && !skipped) {
        try { localStorage.setItem(LS_FTUE_DONE, "1"); localStorage.setItem(LS_FTUE_WELCOMED, "1"); } catch (_) {}
      }
      return {
        synced: true,
        veteran,
        maxFloor,
        forgeUnlocked: veteran || maxFloor >= 3 || matCount > 0,
        heroUnlocked: veteran || maxFloor >= 5 || heroLvl > 1,
        arenaUnlocked: veteran || maxFloor >= 10
      };
    },

    unlockAllAndDismiss() {
      try {
        localStorage.setItem(LS_FTUE_DONE, "1");
        localStorage.setItem(LS_FTUE_WELCOMED, "1");
      } catch (_) {}
      this.closeOverlay();
      this.applyDockDisclosure();
      if (global.ArenaApp && typeof global.ArenaApp.toast === "function") {
        const isEn = global.AnvilI18n && global.AnvilI18n.lang === "en";
        global.ArenaApp.toast(isEn ? "All rooms unlocked!" : "✅ تم فتح جميع الغرف بالكامل!");
      }
    },

    closeOverlay() {
      const ov = document.getElementById("anvilFtueOverlay330");
      if (ov) ov.remove();
      document.querySelectorAll(".anvil-ftue-pulse330").forEach((el) => el.classList.remove("anvil-ftue-pulse330"));
    },

    applyDockDisclosure() {
      const snap = this.getProgressSnapshot();
      const map = {
        forge: { ok: snap.forgeUnlocked, msgKey: "ftue_lock_forge" },
        hero:  { ok: snap.heroUnlocked,  msgKey: "ftue_lock_hero" },
        arena: { ok: snap.arenaUnlocked, msgKey: "ftue_lock_arena" }
      };
      document.querySelectorAll("#bottomDock .dock-btn").forEach((btn) => {
        const t = btn.dataset.tab;
        const rule = map[t];
        if (!rule) return;
        btn.classList.toggle("is-ftue-locked", !rule.ok);
        if (!rule.ok && !btn.__ftueGuardBound) {
          btn.__ftueGuardBound = true;
          btn.addEventListener("click", (ev) => {
            const cur = this.getProgressSnapshot();
            const isNowOk = t === "forge" ? cur.forgeUnlocked : (t === "hero" ? cur.heroUnlocked : cur.arenaUnlocked);
            if (isNowOk) return;
            ev.preventDefault();
            ev.stopImmediatePropagation();
            const txt = (global.AnvilI18n && global.AnvilI18n.t(rule.msgKey)) || "تُفتح هذه الغرفة مع تقدّمك في البرج الأول.";
            this.showUnlockPromptModal(txt);
          }, true);
        }
      });
    },

    showUnlockPromptModal(reasonTxt) {
      this.closeOverlay();
      const t = (k, fb) => (global.AnvilI18n ? global.AnvilI18n.t(k, fb) : fb);
      const ov = document.createElement("div");
      ov.id = "anvilFtueOverlay330";
      ov.onclick = (e) => { if (e.target === ov) this.closeOverlay(); };
      ov.innerHTML = `
        <div class="anvil-ftue-card330">
          <div style="font-size:15px;font-weight:900;color:#fde047;margin-bottom:6px;">${reasonTxt}</div>
          <div style="display:grid;grid-template-columns:1fr;gap:8px;margin-top:12px;">
            <button type="button" id="ftueGoT1Btn" style="padding:11px;border:none;border-radius:11px;background:linear-gradient(135deg,#f97316,#dc2626);color:#fff;font-weight:900;font-size:13px;cursor:pointer;">${t("ftue_start_btn", "⚔️ ابدأ معركتي الأولى الآن")}</button>
            <button type="button" id="ftueSkipAllBtn" style="padding:9px;border:1px solid #475569;border-radius:10px;background:#0b1120;color:#cbd5e1;font-weight:800;font-size:12px;cursor:pointer;">${t("ftue_skip_btn", "تخطي الجولة وفتح جميع الغرف")}</button>
          </div>
        </div>
      `;
      document.body.appendChild(ov);
      ov.querySelector("#ftueGoT1Btn").onclick = () => {
        this.closeOverlay();
        if (global.MoaathForgeHub && typeof global.MoaathForgeHub.openTower === "function") {
          global.MoaathForgeHub.openTower("tower_flame_ash");
        }
      };
      ov.querySelector("#ftueSkipAllBtn").onclick = () => this.unlockAllAndDismiss();
    },

    showWelcomeTour(force = false) {
      if (!force) {
        if (this._shownThisSession) return;
        if (localStorage.getItem(LS_FTUE_WELCOMED) === "1") return;
        const snap = this.getProgressSnapshot();
        if (!snap.synced || snap.veteran) {
          try { localStorage.setItem(LS_FTUE_DONE, "1"); localStorage.setItem(LS_FTUE_WELCOMED, "1"); } catch (_) {}
          return;
        }
      }
      const lobby = document.getElementById("lobbyScreen");
      if (!lobby || lobby.classList.contains("hidden")) return;

      this._shownThisSession = true;
      this.closeOverlay();
      const t = (k, fb) => (global.AnvilI18n ? global.AnvilI18n.t(k, fb) : fb);
      const targetBtn = document.getElementById("av25d-enter-sel-tower");
      if (targetBtn) targetBtn.classList.add("anvil-ftue-pulse330");

      const ov = document.createElement("div");
      ov.id = "anvilFtueOverlay330";
      ov.innerHTML = `
        <div class="anvil-ftue-card330">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
            <img src="./assets/branding/anvil_towers_icon.webp" alt="" style="width:44px;height:44px;border-radius:12px;border:1.5px solid #facc15;" onerror="this.style.display='none'" />
            <div>
              <div style="font-size:15.5px;font-weight:900;color:#fde047;">${t("ftue_welcome_title", "أهلاً بك في وادي السندان!")}</div>
              <div style="font-size:11px;color:#7dd3fc;font-weight:800;">Anvil Towers • v3.3.0</div>
            </div>
          </div>
          <p style="font-size:12.5px;color:#e2e8f0;line-height:1.65;margin:0 0 12px;">${t("ftue_welcome_body")}</p>
          <button type="button" id="ftuePlayNow330" style="width:100%;padding:12px;border:none;border-radius:12px;background:linear-gradient(135deg,#f97316,#dc2626);color:#fff;font-weight:900;font-size:13.5px;cursor:pointer;box-shadow:0 6px 18px rgba(220,38,38,0.45);">${t("ftue_start_btn")}</button>
          <button type="button" id="ftueSkipNow330" style="width:100%;margin-top:8px;padding:8px;border:1px solid #475569;border-radius:10px;background:transparent;color:#94a3b8;font-weight:800;font-size:11.5px;cursor:pointer;">${t("ftue_skip_btn")}</button>
        </div>
      `;
      document.body.appendChild(ov);
      ov.querySelector("#ftuePlayNow330").onclick = () => {
        try { localStorage.setItem(LS_FTUE_WELCOMED, "1"); } catch (_) {}
        this.closeOverlay();
        if (global.MoaathForgeHub && typeof global.MoaathForgeHub.openTower === "function") {
          global.MoaathForgeHub.openTower("tower_flame_ash");
        }
      };
      ov.querySelector("#ftueSkipNow330").onclick = () => this.unlockAllAndDismiss();
    },

    restartTour() {
      this.showWelcomeTour(true);
    }
  };

  global.AnvilFTUE = FTUE;

  global.addEventListener("moaath:forge:synced", () => {
    FTUE.applyDockDisclosure();
    setTimeout(() => FTUE.showWelcomeTour(false), 700);
  });
  setTimeout(() => FTUE.applyDockDisclosure(), 1500);
})(typeof window !== "undefined" ? window : globalThis);

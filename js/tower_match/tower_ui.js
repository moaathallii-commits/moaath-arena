/**
 * ============================================================================
 * واجهة اللعب الطولية بيد واحدة v3.1 Ultra-Smooth 60fps — «برج التحدي اللانهائي»
 * المسار: js/tower_match/tower_ui.js
 * تحسينات الأداء الجذرية (v3.1):
 * - إلغاء إعادة الحساب (Zero-Reflow): تخزين أبعاد اللوحة والأهداف مسبقاً في الذاكرة
 * - تسريع الاستجابة (135ms حركة، 115ms تتابع كومبو، حساسية سحب 16px)
 * - إصلاح اختفاء الأحجار نهائياً (Web Animations API للهبوط بحيث يبقى الموقع النهائي مضموناً)
 * - إصلاح قفز القطع المتفجرة نحو الزاوية (الحفاظ على إحداثيات القطعة أثناء التلاشي)
 * ============================================================================
 */
(function () {
  const TUTORIAL_KEY = "moaath_tower_tutorial_seen_v1";

  const SFX = {
    ctx: null, muted: false, beatTimer: null,
    _ensure() {
      if (this.muted) return null;
      if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) this.ctx = new AC(); }
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx;
    },
    tone(freq, dur = 0.09, type = "sine", vol = 0.14, slideTo = null) {
      const ctx = this._ensure(); if (!ctx) return;
      try {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = type; osc.frequency.setValueAtTime(freq, ctx.currentTime);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + dur + 0.01);
      } catch (_) {}
    },
    haptic(ms = 12) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (_) {} },
    invalid() { this.tone(180, 0.11, "sawtooth", 0.08, 120); this.haptic([15, 20, 15]); },
    match(combo = 1) {
      // v2.8.3: Musical Ascending Combo Pitch (semitone rise + fifth harmonic sparkle on x3+ + octave shimmer on x5+)
      const c = Math.max(1, Math.min(12, Math.floor(Number(combo || 1))));
      const semitones = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19][c - 1] || 0;
      const f = 440 * Math.pow(2, semitones / 12);
      this.tone(f, 0.11, "triangle", 0.15, f * 1.12);
      if (c >= 2) setTimeout(() => this.tone(f * 1.25, 0.08, "sine", 0.10), 28);
      if (c >= 3) setTimeout(() => this.tone(f * 1.5, 0.10, "sine", 0.12), 54);
      if (c >= 5) setTimeout(() => this.tone(f * 2.0, 0.12, "triangle", 0.11), 82);
      this.haptic(c >= 4 ? [14, 18, 22] : (c >= 2 ? 20 : 10));
    },
    special() {
      this.tone(240, 0.2, "sawtooth", 0.16, 820);
      setTimeout(() => this.tone(620, 0.16, "triangle", 0.14, 980), 60);
      this.haptic([30, 25, 40]);
    },
    fever() { [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => this.tone(f, 0.09, "triangle", 0.14), i * 40)); this.haptic(40); },
    skill() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.11, "triangle", 0.14), i * 50)); this.haptic(30); },
    floorClear() { [440, 554, 659, 880].forEach((f, i) => setTimeout(() => this.tone(f, 0.13, "sine", 0.15), i * 65)); this.haptic(35); },
    heartbeat() { this.tone(110, 0.08, "sine", 0.14, 70); setTimeout(() => this.tone(95, 0.08, "sine", 0.11, 60), 140); },
    gameOver() { [392, 349, 311, 261].forEach((f, i) => setTimeout(() => this.tone(f, 0.16, "triangle", 0.13), i * 100)); },
    startBeat(fast = false) {
      this.stopBeat();
      const ms = fast ? 380 : 620;
      this.beatTimer = setInterval(() => {
        if (!this.muted) this.tone(fast ? 150 : 120, 0.04, "triangle", 0.045, 80);
      }, ms);
    },
    stopBeat() { if (this.beatTimer) { clearInterval(this.beatTimer); this.beatTimer = null; } }
  };

  const CHAR_IMG_MAP = {
    buddy: "./assets/chars/buddy.jpg", lolo: "./assets/chars/lolo.jpg", noor: "./assets/chars/sheikh.jpg",
    chef: "./assets/chars/chef.jpg", pastry: "./assets/chars/pastry.jpg", athlete: "./assets/chars/athlete.jpg",
    sheikh: "./assets/chars/homemaker.jpg", saver: "./assets/chars/saver.jpg", homemaker: "./assets/chars/noor.jpg",
    coach_sakhr: "./assets/chars/coach_sakhr.jpg", grand_chef: "./assets/chars/grand_chef.jpg",
    princess_layla: "./assets/chars/princess_layla.jpg", butler_farid: "./assets/chars/butler_farid.jpg",
    friend_fadi: "./assets/chars/friend_fadi.jpg", anime_zain: "./assets/chars/anime_zain.jpg",
    anime_ryu: "./assets/chars/anime_ryu.jpg", anime_ritaj: "./assets/chars/anime_ritaj.jpg",
    friend_saad: "./assets/chars/friend_saad.jpg"
  };

  // v90 (v89.1 fix): بدائل SVG مضمونة 100% لجميع القطع الخارقة والعادية — تستحيل معها الخانة السوداء الفارغة!
  const makeSvgUri90 = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const SPECIAL_SVG_FALLBACKS_90 = {
    prism_core: makeSvgUri90('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="p" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff"/><stop offset="40%" stop-color="#facc15"/><stop offset="72%" stop-color="#a855f7"/><stop offset="100%" stop-color="#0ea5e9"/></radialGradient></defs><circle cx="32" cy="32" r="26" fill="url(#p)" stroke="#ffffff" stroke-width="3"/><polygon points="32,8 39,25 56,32 39,39 32,56 25,39 8,32 25,25" fill="#fff" fill-opacity="0.88"/></svg>'),
    bomb_3x3: makeSvgUri90('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="36" r="20" fill="#1e293b" stroke="#f97316" stroke-width="3.5"/><circle cx="25" cy="30" r="5" fill="#94a3b8" fill-opacity="0.55"/><path d="M32 16 Q38 6 48 10" fill="none" stroke="#fde047" stroke-width="3.5" stroke-linecap="round"/><circle cx="49" cy="10" r="6" fill="#ef4444"/><circle cx="49" cy="10" r="3" fill="#fef08a"/></svg>'),
    row_blast: makeSvgUri90('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="rb" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fde047"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#fde047"/></linearGradient></defs><rect x="5" y="19" width="54" height="26" rx="13" fill="#0b1328" stroke="#7dd3fc" stroke-width="2.6"/><polygon points="5,32 21,19 21,45" fill="#fde047" stroke="#fff" stroke-width="1.2"/><polygon points="59,32 43,19 43,45" fill="#fde047" stroke="#fff" stroke-width="1.2"/><rect x="20" y="27" width="24" height="10" rx="5" fill="url(#rb)"/></svg>'),
    col_blast: makeSvgUri90('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#fde047"/></linearGradient></defs><rect x="19" y="5" width="26" height="54" rx="13" fill="#0b1328" stroke="#7dd3fc" stroke-width="2.6"/><polygon points="32,5 19,21 45,21" fill="#fde047" stroke="#fff" stroke-width="1.2"/><polygon points="32,59 19,43 45,43" fill="#fde047" stroke="#fff" stroke-width="1.2"/><rect x="27" y="20" width="10" height="24" rx="5" fill="url(#cb)"/></svg>')
  };
  const TILE_SVG_FALLBACKS_90 = {
    sword:   makeSvgUri90('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M48 10 L54 16 L26 44 L20 38 Z" fill="#f87171" stroke="#fff" stroke-width="2"/><path d="M16 34 L30 48 M12 52 L22 42" stroke="#fde047" stroke-width="4.5" stroke-linecap="round"/></svg>'),
    clock:   makeSvgUri90('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="34" r="21" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="3"/><path d="M32 22 L32 34 L42 38" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>'),
    coin:    makeSvgUri90('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="#facc15" stroke="#fef08a" stroke-width="3.5"/><circle cx="32" cy="32" r="14" fill="none" stroke="#b45309" stroke-width="2.5"/></svg>'),
    star:    makeSvgUri90('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><polygon points="32,8 39,24 56,26 43,38 46,55 32,46 18,55 21,38 8,26 25,24" fill="#c084fc" stroke="#f5d0fe" stroke-width="2.5"/></svg>'),
    emerald: makeSvgUri90('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><polygon points="32,8 52,26 44,54 20,54 12,26" fill="#22c55e" stroke="#bbf7d0" stroke-width="2.5"/></svg>'),
    bolt:    makeSvgUri90('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="blt" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="52%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#ea580c"/></linearGradient></defs><circle cx="32" cy="32" r="26" fill="#431407" fill-opacity="0.7" stroke="#f97316" stroke-width="2"/><polygon points="38,6 14,35 29,35 22,58 51,26 35,26" fill="url(#blt)" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/></svg>')
  };

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function injectStyles() {
    if (document.getElementById("moaathTowerUiStyles")) return;
    const st = document.createElement("style");
    st.id = "moaathTowerUiStyles";
    st.textContent = `
      #moaathTowerOverlay {
        position: fixed; inset: 0; z-index: 99990;
        display: none; flex-direction: column;
        background: radial-gradient(circle at 50% 18%, #1e293b 0%, #0b1120 65%, #050811 100%);
        color: #f8fafc; direction: rtl; font-family: system-ui, -apple-system, Tahoma, sans-serif;
        user-select: none; -webkit-user-select: none; touch-action: manipulation; overflow: hidden;
        transition: background 0.4s ease;
      }
      #moaathTowerOverlay.is-shake-screen #tmBoardBox { animation: none !important; }
      .tm-hp-trail310 { position: absolute; inset: 0; width: 100%; background: linear-gradient(90deg, #ffffff, #fde047); opacity: 0.88; transition: width 0.48s cubic-bezier(0.22, 1, 0.36, 1); z-index: 1; }
      .tm-hp-fill { position: relative; z-index: 2; }
      .tm-hp-text { z-index: 3; }
      .tm-avatar.is-hit { transform: scale(0.92) translateX(-4px); filter: brightness(2.2) contrast(1.2) drop-shadow(0 0 12px #ffffff) !important; }
      #tmBigCombo310 { position: absolute; left: 50%; top: 36%; transform: translate(-50%, -50%) scale(0.6); z-index: 40; pointer-events: none; padding: 6px 16px; border-radius: 999px; background: linear-gradient(135deg, rgba(234,88,12,0.92), rgba(185,28,28,0.92)); border: 2px solid #fde047; color: #fff; font-size: 16px; font-weight: 900; text-shadow: 0 2px 8px #000; box-shadow: 0 8px 26px rgba(249,115,22,0.65); opacity: 0; transition: transform 0.18s cubic-bezier(0.22, 1.35, 0.36, 1), opacity 0.22s ease; white-space: nowrap; }
      #tmBigCombo310.show { opacity: 1; transform: translate(-50%, -50%) scale(1.06); }
      #moaathTowerOverlay.is-fever { box-shadow: inset 0 0 38px rgba(250, 204, 21, 0.58); }
      #moaathTowerOverlay.is-overdrive { box-shadow: inset 0 0 52px rgba(249, 115, 22, 0.82); }
      #moaathTowerOverlay.is-last-stand { box-shadow: inset 0 0 54px rgba(239, 68, 68, 0.78); }

      .tm-shell { width: 100%; max-width: 460px; height: 100%; margin: 0 auto; display: flex; flex-direction: column; padding: 5px 8px 7px 8px; box-sizing: border-box; }
      .tm-hud { display: flex; align-items: center; justify-content: space-between; gap: 5px; margin-bottom: 4px; }
      .tm-pill { background: rgba(15, 23, 42, 0.88); border: 1px solid rgba(212, 175, 55, 0.45); border-radius: 999px; padding: 3px 9px; font-size: 10.5px; font-weight: 800; display: inline-flex; align-items: center; gap: 4px; color: #f8fafc; }
      .tm-pill-gold { color: #facc15; border-color: #d4af37; }
      .tm-pill-btn { cursor: pointer; background: rgba(255,255,255,0.08); }
      .tm-pill-exit { border-color: rgba(239,68,68,0.65); color: #fecaca; background: rgba(239,68,68,0.18); cursor: pointer; }

      .tm-map-row { display: flex; align-items: center; justify-content: center; gap: 6px; margin-bottom: 4px; }
      .tm-map-dot { width: 22px; height: 7px; border-radius: 999px; background: rgba(148,163,184,0.25); border: 1px solid rgba(255,255,255,0.15); }
      .tm-map-dot.is-done { background: #22c55e; border-color: #4ade80; }
      .tm-map-dot.is-now { background: #facc15; border-color: #fff; transform: scale(1.15); }
      .tm-map-boss { font-size: 13px; opacity: 0.55; }
      .tm-map-boss.is-now { opacity: 1; transform: scale(1.2); }

      .tm-timer-wrap { position: relative; height: 17px; border-radius: 999px; background: rgba(15, 23, 42, 0.9); border: 1px solid rgba(56, 189, 248, 0.45); overflow: hidden; margin-bottom: 4px; }
      .tm-timer-fill { height: 100%; width: 80%; border-radius: 999px; background: linear-gradient(90deg, #0ea5e9, #22c55e); transition: width 0.1s linear; will-change: width; }
      .tm-timer-fill.is-warn { background: linear-gradient(90deg, #ef4444, #f97316); animation: tmPulseWarn 0.45s ease-in-out infinite alternate; }
      .tm-timer-fill.is-frozen { background: linear-gradient(90deg, #38bdf8, #e0f2fe); }
      .tm-timer-fill.is-treasure88 { background: linear-gradient(90deg, #f59e0b, #fde047, #fb923c) !important; box-shadow: 0 0 14px rgba(250, 204, 21, 0.85); }
      .tm-buff-chip.is-synergy88 { background: linear-gradient(135deg, rgba(250,204,21,0.32), rgba(234,88,12,0.32)); border-color: #fde047; color: #fef08a; box-shadow: 0 0 8px rgba(250,204,21,0.45); }
      .tm-timer-label { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 900; text-shadow: 0 1px 3px rgba(0,0,0,0.85); }

      /* v93: Zero Layout Shift — تثبيت ارتفاع الشريط العلوي لمنع اهتزاز الرقعة أثناء اللعب */
      .tm-buffs-row { display: flex; gap: 4px; flex-wrap: nowrap; align-items: center; justify-content: flex-start; height: 22px; min-height: 22px; max-height: 22px; margin-bottom: 4px; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
      .tm-buffs-row::-webkit-scrollbar { display: none; }
      .tm-buff-chip { font-size: 9px; font-weight: 800; padding: 1px 7px; border-radius: 999px; background: rgba(250,204,21,0.18); border: 1px solid #facc15; color: #fde047; white-space: nowrap; flex-shrink: 0; line-height: 1.5; }
      .tm-ghost-bar { display: none; height: 24px; box-sizing: border-box; font-size: 10px; background: rgba(56,189,248,0.12); border: 1px solid rgba(56,189,248,0.4); border-radius: 8px; padding: 0 8px; margin-bottom: 4px; justify-content: space-between; align-items: center; color: #7dd3fc; font-weight: 800; white-space: nowrap; overflow: hidden; gap: 6px; }
      .tm-ghost-bar > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

      .tm-stage { position: relative; border-radius: 14px; border: 1.5px solid rgba(212, 175, 55, 0.45); background: linear-gradient(180deg, rgba(30,41,59,0.85), rgba(15,23,42,0.95)); padding: 6px 9px; margin-bottom: 4px; min-height: 86px; max-height: 98px; box-sizing: border-box; overflow: hidden; box-shadow: 0 8px 20px rgba(0,0,0,0.42); }
      .tm-stage.is-scroll-up { animation: tmTowerClimb 0.36s ease; }
      .tm-stage.is-boss { border-color: #facc15; box-shadow: 0 0 18px rgba(250, 204, 21, 0.28); }
      .tm-stage.is-supreme-boss851 { border-color: #f43f5e !important; background: linear-gradient(180deg, rgba(88, 12, 36, 0.94), rgba(15, 10, 28, 0.98)) !important; box-shadow: 0 0 28px rgba(244, 63, 94, 0.55), inset 0 0 18px rgba(250, 204, 21, 0.22) !important; }
      .tm-stage.is-supreme-boss851 #tmBossImg { border-color: #f43f5e !important; box-shadow: 0 0 18px rgba(244, 63, 94, 0.85), 0 0 8px rgba(250, 204, 21, 0.65); }
      .tm-stage.is-supreme-boss851 #tmHpFill { background: linear-gradient(90deg, #991b1b, #e11d48, #facc15) !important; }
      .tm-arena-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .tm-fighter { display: flex; flex-direction: column; align-items: center; width: 31%; position: relative; }
      .tm-avatar { width: 46px; height: 46px; border-radius: 50%; object-fit: cover; border: 2.5px solid #d4af37; background: #0f172a; transition: transform 0.12s ease; will-change: transform; }
      .tm-avatar.is-hit { transform: scale(0.9) translateX(-5px); filter: brightness(1.5); }
      .tm-avatar.is-attack { transform: scale(1.08) translateX(-6px); }
      .tm-fighter-name { font-size: 9.5px; font-weight: 800; color: #e2e8f0; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 105px; }

      .tm-boss-atk-bar { width: 92%; height: 6px; background: rgba(0,0,0,0.55); border-radius: 999px; margin-top: 2px; overflow: hidden; display: none; border: 1px solid rgba(250,204,21,0.35); }
      .tm-boss-atk-fill { height: 100%; width: 0%; background: linear-gradient(90deg, #facc15, #f97316); transition: width 0.1s linear; }
      .tm-boss-atk-fill.is-danger { background: linear-gradient(90deg, #ef4444, #facc15); animation: tmPulseWarn 0.3s infinite alternate; }
      .tm-boss-atk-txt94 { display: none; font-size: 8.5px; font-weight: 900; color: #fde047; margin-top: 2px; padding: 1px 5px; border-radius: 999px; background: rgba(15, 23, 42, 0.86); border: 1px solid rgba(250, 204, 21, 0.45); white-space: nowrap; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
      .tm-boss-atk-txt94.is-stun-window94 { color: #fef08a; background: rgba(185, 28, 28, 0.92); border-color: #fde047; box-shadow: 0 0 10px rgba(239, 68, 68, 0.85); animation: tmPulseWarn 0.35s ease-in-out infinite alternate; }

      .tm-center-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; }
      .tm-hp-wrap { width: 100%; height: 13px; border-radius: 999px; background: rgba(0,0,0,0.55); border: 1px solid rgba(239,68,68,0.55); overflow: hidden; position: relative; }
      .tm-hp-fill { height: 100%; width: 100%; background: linear-gradient(90deg, #dc2626, #f97316); transition: width 0.15s ease; }
      .tm-hp-text { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 9.5px; font-weight: 900; color: #fff; text-shadow: 0 1px 2px #000; direction: ltr; unicode-bidi: isolate; font-variant-numeric: tabular-nums; }
      .tm-combo-badge { font-size: 10.5px; font-weight: 900; color: #fde047; min-height: 15px; text-align: center; }

      .tm-float-fx { position: absolute; transform: translate(-50%, -50%); font-size: 12px; font-weight: 900; pointer-events: none; text-shadow: 0 2px 5px rgba(0,0,0,0.98), 0 0 8px rgba(0,0,0,0.85); animation: tmFloatUp 0.72s ease-out forwards; z-index: 8; white-space: nowrap; max-width: 56%; overflow: hidden; text-overflow: ellipsis; }
      .tm-float-fx.lane-dmg { left: 36%; top: 24%; }
      .tm-float-fx.lane-aux { left: 64%; top: 24%; }
      .tm-proj { position: fixed; width: 11px; height: 11px; border-radius: 50%; pointer-events: none; z-index: 99999; will-change: transform, opacity; transition: transform 0.26s cubic-bezier(0.2, 0.85, 0.25, 1), opacity 0.26s ease; }

      /* اللوحة السلسة 60fps بـ Persistent Absolute Tiles + Zero-Reflow */
      .tm-board-wrap { flex: 1; display: flex; align-items: center; justify-content: center; min-height: 0; width: 100%; padding: 2px 0; position: relative; overflow: hidden; }
      /* v2.7.0: Spacious Board Restoration in Extraction Mode + Compact Top/Bottom Chrome */
      body.ma-in-extraction-mode .tm-shell { padding: 3px 6px 52px 6px !important; box-sizing: border-box !important; }
      body.ma-in-extraction-mode .tm-hud { margin-bottom: 2px !important; }
      body.ma-in-extraction-mode .tm-map-row { margin-bottom: 2px !important; }
      body.ma-in-extraction-mode .tm-buffs-row { height: 22px !important; min-height: 22px !important; overflow: hidden !important; }
      body.ma-in-extraction-mode #tmGhostBar { display: none !important; height: 0 !important; margin: 0 !important; padding: 0 !important; border: none !important; }
      .tm-stage.is-boss-rage320 { border-color: #ef4444 !important; box-shadow: 0 0 28px rgba(239,68,68,0.75), inset 0 0 18px rgba(220,38,38,0.35) !important; }
      .tm-stage.is-boss-rage320 #tmBossImg { border-color: #ef4444 !important; box-shadow: 0 0 20px rgba(239,68,68,0.95), 0 0 10px rgba(250,204,21,0.7) !important; }
      /* v3.4.1 Visual Tactical Feedback: Emerald Weakness Halo (+25%) & Universal Clutch Golden Frame */
      .tm-hp-wrap.is-emerald-marked341 { border-color: #4ade80 !important; box-shadow: 0 0 16px rgba(34,197,94,0.88), inset 0 0 8px rgba(74,222,128,0.45) !important; }
      .tm-stage.is-emerald-marked341 { box-shadow: 0 0 22px rgba(34,197,94,0.52), inset 0 0 14px rgba(34,197,94,0.22) !important; }
      #moaathTowerOverlay.is-clutch341 { box-shadow: inset 0 0 60px rgba(250,204,21,0.78) !important; }
      #tmEndSubmitBanner93.is-offline341 { background: rgba(120,53,15,0.42) !important; border-color: #f59e0b !important; color: #fef3c7 !important; padding: 10px !important; }
      /* v4.0.0 LIVING BATTLE STAGE + 3-HERO COLOR MANA SQUAD + COLUMN LANES + ICON-ONLY BUFFS */
      body.ma-in-extraction-mode .tm-shell { padding: 3px 6px 46px 6px !important; }
      body.ma-in-extraction-mode .tm-stage {
        position: relative;
        min-height: 126px !important;
        max-height: 138px !important;
        padding: 8px 10px 6px !important;
        margin-bottom: 3px !important;
        background-size: cover !important;
        background-position: center 35% !important;
        overflow: hidden !important;
        border-radius: 16px !important;
      }
      body.ma-in-extraction-mode .tm-stage::before {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(6,10,22,0.52) 0%, rgba(7,12,24,0.88) 100%);
        pointer-events: none;
        z-index: 0;
      }
      body.ma-in-extraction-mode .tm-stage > * { position: relative; z-index: 2; }
      body.ma-in-extraction-mode .tm-arena-row {
        flex-direction: column !important;
        align-items: center !important;
        gap: 4px !important;
      }
      body.ma-in-extraction-mode .tm-arena-row > .tm-fighter:first-child { display: none !important; }
      body.ma-in-extraction-mode .tm-arena-row > .tm-fighter:last-child {
        order: -1;
        width: 100% !important;
        flex-direction: row !important;
        justify-content: center !important;
        align-items: center !important;
        gap: 10px !important;
      }
      @keyframes tmBossBreathe400 {
        0%, 100% { transform: translateY(0) scale(1); }
        50% { transform: translateY(-3px) scale(1.03); }
      }
      body.ma-in-extraction-mode #tmBossImg {
        width: 68px !important;
        height: 68px !important;
        min-width: 68px !important;
        min-height: 68px !important;
        border-width: 2.5px !important;
        border-radius: 16px !important;
        animation: tmBossBreathe400 2.6s ease-in-out infinite;
        box-shadow: 0 6px 20px rgba(0,0,0,0.75), 0 0 18px rgba(249,115,22,0.45) !important;
      }
      body.ma-in-extraction-mode .tm-center-col { width: 100% !important; gap: 3px !important; }
      body.ma-in-extraction-mode .tm-hp-wrap { height: 18px !important; }
      body.ma-in-extraction-mode .tm-hp-text { font-size: 11px !important; }
      body.ma-in-extraction-mode .tm-board-box { width: min(95vw, 396px, 42vh) !important; height: min(126vw, 528px, 55.5vh) !important; }

      #tmColLanes400 {
        display: none;
        grid-template-columns: repeat(6, 1fr);
        gap: 4px;
        width: min(95vw, 396px, 42vh);
        margin: 0 auto 2px;
        padding: 0 5px;
        box-sizing: border-box;
      }
      body.ma-in-extraction-mode #tmColLanes400 { display: grid; }
      .tm-col-lane400 {
        height: 17px;
        border-radius: 6px;
        background: rgba(15,23,42,0.55);
        border: 1px solid rgba(148,163,184,0.16);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 9px;
        font-weight: 900;
        color: #64748b;
        transition: all 0.2s ease;
      }
      .tm-col-lane400.is-weak400 {
        background: linear-gradient(180deg, rgba(250,204,21,0.34), rgba(234,88,12,0.22));
        border-color: #fde047;
        color: #fef08a;
        box-shadow: 0 0 12px rgba(250,204,21,0.55);
      }

      #tmSquadBar400 {
        display: none;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 6px;
        width: 100%;
        margin: 3px 0 2px;
        position: relative;
        z-index: 2150008;
      }
      body.ma-in-extraction-mode #tmSquadBar400 { display: grid; }
      body.ma-in-extraction-mode .tm-skill-bar { display: none !important; }
      .tm-sq-btn400 {
        position: relative;
        display: flex;
        align-items: center;
        gap: 5px;
        padding: 4px 6px;
        border-radius: 11px;
        border: 1.5px solid #334155;
        background: linear-gradient(155deg, rgba(15,23,42,0.96), rgba(7,12,24,0.98));
        color: #f8fafc;
        cursor: pointer;
        overflow: hidden;
        text-align: right;
        transition: transform 0.12s ease, border-color 0.2s ease, box-shadow 0.2s ease;
      }
      .tm-sq-btn400:active { transform: scale(0.96); }
      .tm-sq-btn400.is-ready400 {
        border-color: #fde047;
        box-shadow: 0 0 16px rgba(250,204,21,0.65);
        animation: tmPulseWarn 0.7s ease-in-out infinite alternate;
      }
      .tm-sq-btn400 img {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        object-fit: cover;
        border: 1.5px solid var(--sq-c, #f97316);
        flex-shrink: 0;
        position: relative;
        z-index: 2;
      }
      .tm-sq-meta400 { flex: 1; min-width: 0; position: relative; z-index: 2; }
      .tm-sq-nm400 { font-size: 9.5px; font-weight: 900; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.2; }
      .tm-sq-sub400 { font-size: 8.5px; font-weight: 800; color: #cbd5e1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .tm-sq-bar400 { width: 100%; height: 4px; background: rgba(2,6,23,0.9); border-radius: 999px; overflow: hidden; margin-top: 2px; }
      .tm-sq-fill400 { height: 100%; width: 0%; background: var(--sq-c, #f97316); transition: width 0.2s ease; }

      body.ma-in-extraction-mode .tm-buff-chip {
        padding: 1px 6px !important;
        font-size: 9.5px !important;
        border-radius: 7px !important;
        font-weight: 900 !important;
      }

      body.ma-in-extraction-mode .tm-stage { padding: 6px 9px !important; margin-bottom: 4px !important; min-height: 104px !important; max-height: 112px !important; overflow: visible !important; }
      body.ma-in-extraction-mode .tm-avatar { width: 50px !important; height: 50px !important; min-width: 50px !important; min-height: 50px !important; flex-shrink: 0 !important; aspect-ratio: 1 / 1 !important; box-shadow: 0 4px 14px rgba(0,0,0,0.65); }
      body.ma-in-extraction-mode #tmBossImg { width: 52px !important; height: 52px !important; min-width: 52px !important; min-height: 52px !important; flex-shrink: 0 !important; aspect-ratio: 1 / 1 !important; border-width: 2.5px !important; }
      body.ma-in-extraction-mode .tm-hp-wrap { height: 16px !important; border-width: 1.5px !important; box-shadow: 0 2px 10px rgba(220,38,38,0.35); }
      body.ma-in-extraction-mode .tm-hp-text { font-size: 10.5px !important; }
      #moaathTowerOverlay.tower-theme-flame .tm-stage { background: radial-gradient(circle at 80% 35%, rgba(234,88,12,0.36), rgba(15,23,42,0.96) 72%) !important; border-color: rgba(249,115,22,0.75) !important; }
      #moaathTowerOverlay.tower-theme-frost .tm-stage { background: radial-gradient(circle at 80% 35%, rgba(56,189,248,0.34), rgba(15,23,42,0.96) 72%) !important; border-color: rgba(56,189,248,0.75) !important; }
      #moaathTowerOverlay.tower-theme-storm .tm-stage { background: radial-gradient(circle at 80% 35%, rgba(34,197,94,0.34), rgba(15,23,42,0.96) 72%) !important; border-color: rgba(34,197,94,0.75) !important; }
      #moaathTowerOverlay.tower-theme-eclipse .tm-stage { background: radial-gradient(circle at 80% 35%, rgba(168,85,247,0.38), rgba(15,23,42,0.96) 72%) !important; border-color: rgba(168,85,247,0.75) !important; }
      #moaathTowerOverlay.tower-theme-omega .tm-stage { background: radial-gradient(circle at 80% 35%, rgba(250,204,21,0.38), rgba(30,10,45,0.97) 72%) !important; border-color: rgba(250,204,21,0.85) !important; }
      body.pixi-board-active99 .tm-board-box canvas { filter: brightness(1.09) saturate(1.16) contrast(1.05); }
      #tmFxOverlayCanvas311 { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 2150040; }
      .tm-boss-dmg-pop311 { position: fixed; z-index: 2150045; pointer-events: none; font-weight: 900; transform: translate(-50%, -50%) scale(0.5); text-shadow: 0 3px 10px rgba(0,0,0,0.95), 0 0 12px rgba(0,0,0,0.9); animation: tmBossDmgPop311 0.72s cubic-bezier(0.18, 1.32, 0.32, 1) forwards; white-space: nowrap; direction: ltr; }
      @keyframes tmBossDmgPop311 { 0% { opacity: 0; transform: translate(-50%, -20%) scale(0.55); } 18% { opacity: 1; transform: translate(-50%, -62%) scale(1.18); } 65% { opacity: 1; transform: translate(-50%, -95%) scale(1.02); } 100% { opacity: 0; transform: translate(-50%, -135%) scale(0.88); } }
      #tmFloorWipe311 { position: absolute; left: 50%; top: 46%; transform: translate(-50%, -50%) scale(0.75); z-index: 42; pointer-events: none; padding: 7px 20px; border-radius: 999px; background: linear-gradient(90deg, rgba(15,23,42,0.2), rgba(15,23,42,0.88), rgba(15,23,42,0.2)); border-top: 1.5px solid #4ade80; border-bottom: 1.5px solid #4ade80; color: #86efac; font-size: 16px; font-weight: 900; text-shadow: 0 2px 10px #000; opacity: 0; transition: transform 0.22s ease, opacity 0.25s ease; white-space: nowrap; }
      #tmFloorWipe311.show { opacity: 1; transform: translate(-50%, -50%) scale(1.04); }
      /* v3.1.2 Hero Skill Cut-In Banner & Freeze Crystalline Frame */
      #tmSkillCutIn312 { position: fixed; left: 50%; top: 27%; transform: translate(-50%, -50%) scale(0.75); z-index: 2150050; pointer-events: none; display: flex; align-items: center; gap: 9px; padding: 7px 16px 7px 10px; border-radius: 999px; background: linear-gradient(135deg, rgba(11,17,32,0.96), rgba(30,41,59,0.94)); border: 2px solid #facc15; box-shadow: 0 10px 30px rgba(0,0,0,0.85), 0 0 22px rgba(250,204,21,0.5); opacity: 0; transition: transform 0.2s cubic-bezier(0.2, 1.35, 0.35, 1), opacity 0.22s ease; direction: rtl; }
      #tmSkillCutIn312.show { opacity: 1; transform: translate(-50%, -50%) scale(1.04); }
      #tmSkillCutIn312 img { width: 38px; height: 38px; border-radius: 50%; object-fit: cover; border: 2px solid #fde047; flex-shrink: 0; }
      #moaathTowerOverlay.is-frost-skill312 .tm-board-box { border-color: #38bdf8 !important; box-shadow: 0 0 36px rgba(56,189,248,0.82), inset 0 0 28px rgba(186,230,253,0.45) !important; }
      #tmCombatBanner941, .tm-combat-banner941 { top: auto !important; bottom: 96px !important; opacity: 0.92 !important; pointer-events: none !important; }
      body.ma-in-extraction-mode .tm-board-wrap { padding: 1px 0 !important; }
      body.ma-in-extraction-mode .tm-board-box { width: min(96vw, 412px, 46vh) !important; height: min(128vw, 548px, 61vh) !important; max-height: 100% !important; }
      body.ma-in-extraction-mode .tm-skill-bar { position: relative; z-index: 2150008; margin: 2px 0 2px !important; }
      body.ma-in-extraction-mode .ma-hub-toast { bottom: auto !important; top: 52px !important; z-index: 2150099 !important; }

      /* v2.7.0: Per-Tower Visual Board/Tile Frame Identity (Preserves 6-Tile Muscle Memory + 5 Distinct Worlds) */
      #moaathTowerOverlay.tower-theme-flame .tm-board-box { border: 2px solid #f97316 !important; box-shadow: 0 0 24px rgba(249,115,22,0.34), inset 0 0 22px rgba(220,38,38,0.22) !important; background: radial-gradient(circle at 50% 35%, rgba(69,10,10,0.92), rgba(15,23,42,0.96)) !important; }
      #moaathTowerOverlay.tower-theme-frost .tm-board-box { border: 2px solid #38bdf8 !important; box-shadow: 0 0 24px rgba(56,189,248,0.34), inset 0 0 22px rgba(14,165,233,0.22) !important; background: radial-gradient(circle at 50% 35%, rgba(8,47,73,0.92), rgba(15,23,42,0.96)) !important; }
      #moaathTowerOverlay.tower-theme-storm .tm-board-box { border: 2px solid #22c55e !important; box-shadow: 0 0 24px rgba(34,197,94,0.34), inset 0 0 22px rgba(16,185,129,0.22) !important; background: radial-gradient(circle at 50% 35%, rgba(6,46,28,0.92), rgba(15,23,42,0.96)) !important; }
      #moaathTowerOverlay.tower-theme-eclipse .tm-board-box { border: 2px solid #a855f7 !important; box-shadow: 0 0 24px rgba(168,85,247,0.38), inset 0 0 22px rgba(126,34,206,0.24) !important; background: radial-gradient(circle at 50% 35%, rgba(36,12,68,0.92), rgba(15,23,42,0.96)) !important; }
      #moaathTowerOverlay.tower-theme-omega .tm-board-box { border: 2px solid #facc15 !important; box-shadow: 0 0 30px rgba(250,204,21,0.48), inset 0 0 26px rgba(239,68,68,0.25) !important; background: radial-gradient(circle at 50% 35%, rgba(56,28,6,0.92), rgba(10,12,24,0.97)) !important; }

      /* v2.7.0: Rising Century Prestige Glow on Board & Tiles every 100 Floors (100/200/300/400/500) */
      #moaathTowerOverlay.century-tier-1 .tm-board-box { box-shadow: 0 0 26px rgba(251,146,60,0.42), inset 0 0 18px rgba(251,146,60,0.22) !important; }
      #moaathTowerOverlay.century-tier-2 .tm-board-box { box-shadow: 0 0 30px rgba(56,189,248,0.50), inset 0 0 22px rgba(56,189,248,0.26) !important; }
      #moaathTowerOverlay.century-tier-3 .tm-board-box { box-shadow: 0 0 34px rgba(168,85,247,0.55), inset 0 0 26px rgba(168,85,247,0.28) !important; }
      #moaathTowerOverlay.century-tier-4 .tm-board-box { box-shadow: 0 0 38px rgba(250,204,21,0.62), inset 0 0 28px rgba(250,204,21,0.30) !important; }
      #moaathTowerOverlay.century-tier-5 .tm-board-box { box-shadow: 0 0 44px rgba(244,63,94,0.72), inset 0 0 34px rgba(250,204,21,0.36) !important; }
      .tm-board-box { position: relative; width: min(94vw, 390px, 44vh); height: min(125vw, 520px, 59vh); background: rgba(15, 23, 42, 0.86); border: 2px solid rgba(212, 175, 55, 0.4); border-radius: 16px; padding: 5px; box-sizing: border-box; touch-action: none; box-shadow: inset 0 0 20px rgba(0,0,0,0.6); overflow: hidden; contain: layout style paint; }
      .tm-board-layer { position: relative; width: 100%; height: 100%; transform: translateZ(0); }
      /* v99 Level 3: عند عمل محرك PixiJS/WebGL تصبح أحجار DOM شفافة للمس فقط بصفر تكلفة رسم مكرر */
      body.pixi-board-active99 #tmBoard .tm-tile { opacity: 0 !important; animation: none !important; box-shadow: none !important; }
      body.pixi-board-active99 #tmBoard .tm-tile::before,
      body.pixi-board-active99 #tmBoard .tm-tile::after { display: none !important; }
      #tmParticleCanvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 10; }
      .tm-shockwave { position: absolute; inset: 0; border-radius: 16px; border: 3px solid #facc15; pointer-events: none; animation: tmShock 0.34s ease-out forwards; z-index: 9; }

      .tm-tile {
        position: absolute; top: 0; left: 0; border-radius: 11px;
        background: rgba(30, 41, 59, 0.58); display: flex; align-items: center; justify-content: center;
        cursor: pointer; will-change: transform, opacity;
        backface-visibility: hidden; -webkit-backface-visibility: hidden;
        transition: transform 0.135s cubic-bezier(0.2, 1.15, 0.32, 1), opacity 0.12s ease;
        box-sizing: border-box; overflow: hidden;
      }
      .tm-tile.is-dragging { transition: none !important; z-index: 6; }
      .tm-tile.is-popping { pointer-events: none; opacity: 0 !important; transition: transform 0.13s ease-out, opacity 0.13s ease-out !important; }
      .tm-tile img { width: 90%; height: 90%; object-fit: contain; pointer-events: none; }
      .tm-tile.is-col-blast img { transform: none; }
      .tm-tile.is-sp-prism90 { background: radial-gradient(circle, rgba(250,204,21,0.45), rgba(147,51,234,0.65)) !important; border: 2px solid #fef08a !important; box-shadow: 0 0 14px rgba(192,132,252,0.9), inset 0 0 10px rgba(255,255,255,0.45); }
      .tm-tile.is-sp-bomb90  { background: radial-gradient(circle, rgba(239,68,68,0.42), rgba(30,41,59,0.9)) !important; border: 2px solid #fb923c !important; box-shadow: 0 0 12px rgba(249,115,22,0.8); }
      .tm-tile.is-sp-line90  { background: radial-gradient(circle, rgba(56,189,248,0.4), rgba(15,23,42,0.9)) !important; border: 2px solid #7dd3fc !important; box-shadow: 0 0 12px rgba(56,189,248,0.8); }
      .tm-tile.is-golden { box-shadow: 0 0 0 2px #facc15, inset 0 0 10px rgba(250,204,21,0.5); }
      .tm-tile.is-golden::before { content: "✨"; position: absolute; top: 1px; right: 2px; font-size: 10px; z-index: 2; }
      .tm-tile.is-wildcard {
        background: radial-gradient(circle at 50% 45%, rgba(255,255,255,0.28), rgba(168,85,247,0.55) 55%, rgba(14,165,233,0.75)) !important;
        border: 2px solid #fef08a !important;
        box-shadow: 0 0 14px rgba(250,204,21,0.85), inset 0 0 10px rgba(255,255,255,0.45);
      }
      .tm-tile.is-wildcard::before {
        content: "";
        position: absolute;
        inset: 4px;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='w' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23fef08a'/%3E%3Cstop offset='33%25' stop-color='%2338bdf8'/%3E%3Cstop offset='66%25' stop-color='%23c084fc'/%3E%3Cstop offset='100%25' stop-color='%234ade80'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpolygon points='32,4 54,24 44,58 20,58 10,24' fill='url(%23w)' stroke='%23ffffff' stroke-width='2.5'/%3E%3Cpolygon points='32,12 43,26 32,48 21,26' fill='%23ffffff' fill-opacity='0.52'/%3E%3C/svg%3E");
        background-size: contain;
        background-repeat: no-repeat;
        background-position: center;
      }
      .tm-tile.is-barrel { background: #450a0a; border: 2px solid #f97316; }
      .tm-tile.is-barrel::before { content: "🛢️"; font-size: 24px; }
      .tm-tile.is-chest { background: #422006; border: 2px solid #facc15; animation: tmPulseHint 0.5s infinite alternate; }
      .tm-tile.is-chest::before { content: "🎁"; font-size: 24px; }
      /* v93: صخور كريستالية ثلاثية الأبعاد متناسقة مع الرقعة */
      .tm-tile.is-stone {
        background: radial-gradient(circle at 35% 30%, #475569, #1e293b 58%, #090e1a 100%) !important;
        border: 2px solid #64748b !important;
        box-shadow: inset 0 2px 5px rgba(226,232,240,0.28), inset 0 -4px 8px rgba(0,0,0,0.78);
        cursor: not-allowed;
      }
      .tm-tile.is-stone::before {
        content: "";
        position: absolute;
        inset: 4px;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cpolygon points='18,8 48,10 58,28 50,54 16,56 6,34' fill='%23334155' stroke='%2394a3b8' stroke-width='2.4' stroke-linejoin='round'/%3E%3Cpolygon points='18,8 34,26 6,34' fill='%2364748b' fill-opacity='0.65'/%3E%3Cpolygon points='48,10 58,28 34,26' fill='%23475569' fill-opacity='0.75'/%3E%3Cpolygon points='34,26 50,54 16,56' fill='%231e293b' fill-opacity='0.85'/%3E%3Cpath d='M22 24 L36 34 L30 46' fill='none' stroke='%230f172a' stroke-width='2.2' stroke-linecap='round'/%3E%3C/svg%3E");
        background-size: contain;
        background-repeat: no-repeat;
        background-position: center;
      }

      @keyframes tm93HintPulse {
        0%, 100% { box-shadow: 0 0 0 2.5px #38bdf8, 0 0 14px rgba(56, 189, 248, 0.9); filter: brightness(1.06); }
        50% { box-shadow: 0 0 0 3.5px #fde047, 0 0 22px rgba(250, 204, 21, 0.98); filter: brightness(1.26); }
      }
      @keyframes tm93InvalidBounce {
        0%, 100% { filter: none; }
        25% { box-shadow: 0 0 0 2.5px #ef4444, 0 0 14px rgba(239,68,68,0.85); filter: brightness(1.2); }
        75% { box-shadow: 0 0 0 2px #f87171; }
      }
      /* v98 Level 2: فيزياء الارتداد المرن (Squash & Stretch) عند هبوط الأحجار الجديدة */
      @keyframes tm98SquashLand {
        0%   { scale: 0.90 1.12; }
        55%  { scale: 1.09 0.91; }
        82%  { scale: 0.97 1.03; }
        100% { scale: 1 1; }
      }
      body:not(.lite-fx) .tm-tile.is-land-squash98 {
        animation: tm98SquashLand 0.24s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .tm-tile.is-selected { box-shadow: 0 0 0 2.5px #facc15, 0 0 12px rgba(250, 204, 21, 0.78); z-index: 4; }
      .tm-tile.is-hint { animation: tm93HintPulse 0.75s ease-in-out infinite; z-index: 5; }
      .tm-tile.is-invalid-shake93 { animation: tm93InvalidBounce 0.24s ease; }
      /* v89: رفع التباين اللوني للأحجار المتشابهة */
      .tm-tile[data-type="sword"]   { border: 1.5px solid rgba(239, 68, 68, 0.72); background: radial-gradient(circle at 50% 45%, rgba(239,68,68,0.22), rgba(30,41,59,0.72)); }
      .tm-tile[data-type="clock"]   { border: 1.5px solid rgba(56, 189, 248, 0.8); background: radial-gradient(circle at 50% 45%, rgba(56,189,248,0.24), rgba(15,23,42,0.78)); }
      .tm-tile[data-type="coin"]    { border: 1.5px solid rgba(250, 204, 21, 0.8); background: radial-gradient(circle at 50% 45%, rgba(250,204,21,0.22), rgba(30,41,59,0.72)); }
      .tm-tile[data-type="star"]    { border: 1.5px solid rgba(192, 132, 252, 0.85); background: radial-gradient(circle at 50% 45%, rgba(168,85,247,0.28), rgba(24,16,48,0.8)); }
      .tm-tile[data-type="emerald"] { border: 1.5px solid rgba(34, 197, 94, 0.82); background: radial-gradient(circle at 50% 45%, rgba(34,197,94,0.24), rgba(12,34,28,0.78)); }
      .tm-tile[data-type="bolt"]    { border: 1.8px solid rgba(251, 191, 36, 0.92); background: radial-gradient(circle at 50% 45%, rgba(245,158,11,0.34), rgba(67,20,7,0.86)); }

      /* v89: توهّج معاينة السحب (Drag Target Halo) قبل الإفلات */
      .tm-tile.is-drag-source89 {
        box-shadow: 0 0 0 2.5px #38bdf8, 0 0 18px rgba(56, 189, 248, 0.9) !important;
        z-index: 7 !important;
      }
      .tm-tile.is-drag-target89 {
        box-shadow: 0 0 0 2.5px #4ade80, 0 0 16px rgba(74, 222, 128, 0.85), inset 0 0 12px rgba(74, 222, 128, 0.35) !important;
        z-index: 5 !important;
      }

      /* v89: مراحل تشقّق الجليد والأقفال (Crack Stages) */
      .tm-tile.is-locked::after {
        content: "🔒";
        position: absolute;
        inset: 0;
        background:
          linear-gradient(45deg, transparent 44%, rgba(148,163,184,0.55) 47%, rgba(226,232,240,0.8) 50%, rgba(148,163,184,0.55) 53%, transparent 56%),
          linear-gradient(-45deg, transparent 44%, rgba(148,163,184,0.55) 47%, rgba(226,232,240,0.8) 50%, rgba(148,163,184,0.55) 53%, transparent 56%),
          rgba(15, 23, 42, 0.62);
        border: 2px solid #cbd5e1;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        text-shadow: 0 2px 5px #000;
      }
      .tm-tile.is-ice-2::after {
        content: "❄️";
        position: absolute;
        inset: 0;
        background: linear-gradient(135deg, rgba(186,230,253,0.56), rgba(56,189,248,0.42) 55%, rgba(14,116,144,0.55));
        border: 2.5px solid #e0f2fe;
        box-shadow: inset 0 0 12px rgba(255,255,255,0.65);
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
      }
      .tm-tile.is-ice-1::after {
        content: "";
        position: absolute;
        inset: 0;
        background-color: rgba(56, 189, 248, 0.22);
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cpath d='M8 10 L26 24 L18 42 L6 54 M34 6 L26 24 L44 32 L58 22 M44 32 L40 58 M26 24 L36 46' fill='none' stroke='%23e0f2fe' stroke-width='2.4' stroke-linecap='round'/%3E%3C/svg%3E");
        background-size: cover;
        border: 2px dashed #bae6fd;
        border-radius: 10px;
        pointer-events: none;
      }

      /* v89: وميض التحذير الأحمر الهادئ على الحواف في آخر 7 ثوانٍ */
      @keyframes tm89CalmEdgePulse {
        0%, 100% { opacity: 0.35; }
        50% { opacity: 0.88; }
      }
      #tm89UrgencyVignette {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 22;
        opacity: 0;
        background: radial-gradient(circle at 50% 52%, transparent 56%, rgba(220, 38, 38, 0.32) 84%, rgba(185, 28, 28, 0.62) 100%);
        transition: opacity 0.25s ease;
      }
      #tm89UrgencyVignette.is-warn7 { animation: tm89CalmEdgePulse 1.05s ease-in-out infinite; }
      #tm89UrgencyVignette.is-crit3 { animation: tm89CalmEdgePulse 0.55s ease-in-out infinite; }
      body.lite-fx #tm89UrgencyVignette { display: none !important; }
      .tm-tile.is-ticking-bomb { box-shadow: 0 0 0 2px #ef4444, inset 0 0 12px rgba(239,68,68,0.55); }
      .tm-tile.is-bomb-urgent { animation: tmPulseWarn 0.35s ease-in-out infinite alternate; box-shadow: 0 0 0 2.5px #facc15, 0 0 14px rgba(239,68,68,0.95); }
      .tm-bomb-badge87 { position: absolute; top: 1px; left: 1px; z-index: 4; background: linear-gradient(135deg, #dc2626, #991b1b); color: #fef08a; border: 1px solid #facc15; border-radius: 7px; padding: 0 4px; font-size: 10px; font-weight: 900; line-height: 1.35; box-shadow: 0 2px 5px rgba(0,0,0,0.85); pointer-events: none; }
      #moaathTowerOverlay.is-grace-active87 { box-shadow: inset 0 0 65px rgba(250, 204, 21, 0.9), inset 0 0 30px rgba(239, 68, 68, 0.85) !important; }

      .tm-skill-bar { margin-top: 6px; display: flex; gap: 6px; align-items: center; }
      .tm-skill-btn { flex: 1; position: relative; overflow: hidden; border: 1.5px solid rgba(192, 132, 252, 0.55); background: rgba(30, 27, 75, 0.9); color: #e2e8f0; border-radius: 12px; padding: 9px 10px; font-size: 11.5px; font-weight: 900; cursor: pointer; }
      .tm-skill-btn.is-ready { border-color: #facc15; color: #0b1120; background: linear-gradient(135deg, #facc15, #f59e0b); box-shadow: 0 0 16px rgba(250, 204, 21, 0.55); animation: tmPulseWarn 0.75s ease-in-out infinite alternate; }
      .tm-skill-fill { position: absolute; top: 0; right: 0; bottom: 0; width: 0%; background: rgba(168, 85, 247, 0.35); pointer-events: none; transition: width 0.16s ease; }
      .tm-skill-txt { position: relative; z-index: 2; }
      .tm-shuffle-btn { padding: 9px 11px; border-radius: 12px; border: 1.5px solid rgba(56,189,248,0.55); background: rgba(14,116,144,0.3); color: #bae6fd; font-size: 11px; font-weight: 800; cursor: pointer; white-space: nowrap; }
      .tm-shuffle-btn:disabled { opacity: 0.4; cursor: not-allowed; }
      .tm-book-skill-btn92 { display: none; padding: 9px 9px; border-radius: 12px; border: 1.5px solid #c084fc; background: linear-gradient(135deg, rgba(126,34,206,0.9), rgba(37,99,235,0.86)); color: #fef08a; font-size: 10.5px; font-weight: 900; cursor: pointer; white-space: nowrap; max-width: 112px; overflow: hidden; text-overflow: ellipsis; box-shadow: 0 0 12px rgba(168,85,247,0.55); flex-shrink: 0; }
      #tmEndSubmitBanner93 { display: none; margin: 0 0 10px; padding: 8px 10px; border-radius: 11px; font-size: 11.5px; font-weight: 800; line-height: 1.5; background: rgba(56, 189, 248, 0.14); border: 1px solid rgba(56, 189, 248, 0.45); color: #bae6fd; text-align: center; }
      #tmEndSubmitBanner93.is-ok93 { background: rgba(34, 197, 94, 0.16); border-color: rgba(74, 222, 128, 0.6); color: #bbf7d0; }
      .tm-book-skill-btn92.is-shown92 { display: inline-flex; align-items: center; justify-content: center; gap: 3px; }
      .tm-book-skill-btn92:disabled { opacity: 0.42; background: rgba(30,41,59,0.7); border-color: #64748b; color: #94a3b8; box-shadow: none; cursor: not-allowed; }

      .tm-modal-backdrop { position: absolute; inset: 0; z-index: 25; background: rgba(5, 8, 17, 0.88); backdrop-filter: blur(4px); display: none; align-items: center; justify-content: center; padding: 16px; }
      .tm-modal-card { width: 100%; max-width: 360px; background: #151f32; border: 2px solid #d4af37; border-radius: 18px; padding: 16px; text-align: center; box-shadow: 0 14px 36px rgba(0,0,0,0.65); }
      .tm-modal-title { font-size: 16.5px; font-weight: 900; color: #facc15; margin-bottom: 8px; }
      .tm-modal-sub { font-size: 12px; color: #cbd5e1; line-height: 1.6; margin-bottom: 10px; }
      .tm-modal-stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 12px; }
      .tm-stat-box { background: #0b1120; border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 7px; }
      .tm-stat-val { font-size: 15px; font-weight: 900; color: #4ade80; }
      .tm-stat-lbl { font-size: 10px; color: #94a3b8; }
      .tm-perk-btn { width: 100%; text-align: right; background: #0b1120; border: 1.5px solid rgba(212,175,55,0.45); border-radius: 10px; padding: 8px 10px; color: #f8fafc; margin-bottom: 6px; cursor: pointer; }
      .tm-perk-btn:hover { border-color: #facc15; background: #1e293b; }
      .tm-btn { width: 100%; padding: 10px; border-radius: 10px; border: none; font-size: 12.5px; font-weight: 900; cursor: pointer; margin-top: 6px; }
      .tm-btn-gold { background: linear-gradient(135deg, #facc15, #d4af37); color: #0b1120; }
      .tm-btn-green { background: #16a34a; color: #fff; }
      .tm-btn-outline { background: transparent; border: 1px solid #64748b; color: #cbd5e1; }

      @keyframes tmPulseWarn { from { transform: scale(1); } to { transform: scale(1.025); } }
      @keyframes tmPulseHint { from { filter: brightness(1); } to { filter: brightness(1.3); } }
      @keyframes tmFloatUp { 0% { opacity: 1; transform: translate(-50%, -15%) scale(0.92); } 100% { opacity: 0; transform: translate(-50%, -135%) scale(1.12); } }
      @keyframes tmScreenShake { 0%,100% { transform: translate3d(0,0,0); } 25% { transform: translate3d(-4px, 2px, 0); } 50% { transform: translate3d(4px, -2px, 0); } 75% { transform: translate3d(-2px, -1px, 0); } }
      @keyframes tmTowerClimb { 0% { opacity: 0.55; filter: brightness(1.35); } 100% { opacity: 1; filter: brightness(1); } }
      @keyframes tmShock { from { transform: scale(0.86); opacity: 0.9; } to { transform: scale(1.05); opacity: 0; } }
    `;
    document.head.appendChild(st);
  }

  // --------------------------------------------------------------------------
  // تخزين الأبعاد مسبقاً لمنع الـ Reflow أثناء اللعب (Zero-Reflow Cache)
  // --------------------------------------------------------------------------
  let cachedMetrics = { boardW: 0, boardH: 0, cellW: 0, gap: 4, cols: 0, rows: 0 };
  let cachedRects = { board: null, boss: null, timer: null, skill: null };

  function refreshCachedMetrics(cols, rows) {
    const boardEl = document.getElementById("tmBoard");
    const boxEl = document.querySelector(".tm-board-box");
    const wrapEl = document.querySelector(".tm-board-wrap");
    if (!boardEl) return cachedMetrics;

    const c = cols || (engine && engine.board && engine.board.cols) || cachedMetrics.cols || 6;
    const r = rows || (engine && engine.board && engine.board.rows) || cachedMetrics.rows || 8;
    const gap = 4;
    const chromePad = 14; // 5px padding * 2 + 2px border * 2

    if (boxEl && wrapEl) {
      const availW = Math.max(220, (wrapEl.clientWidth || Math.min(window.innerWidth - 16, 444)) - 2);
      const availH = Math.max(280, (wrapEl.clientHeight || Math.floor(window.innerHeight * 0.58)) - 4);
      const maxFromW = Math.floor((availW - chromePad - gap * (c - 1)) / c);
      const maxFromH = Math.floor((availH - chromePad - gap * (r - 1)) / r);
      const cellW = Math.max(28, Math.min(maxFromW, maxFromH, 60));
      const innerW = cellW * c + gap * (c - 1);
      const innerH = cellW * r + gap * (r - 1);
      boxEl.style.width = `${innerW + chromePad}px`;
      boxEl.style.height = `${innerH + chromePad}px`;
      cachedMetrics = { boardW: innerW, boardH: innerH, cellW, gap, cols: c, rows: r };
    } else {
      const w = boardEl.clientWidth || 340;
      const cellW = (w - gap * (c - 1)) / c;
      cachedMetrics = { boardW: w, boardH: cellW * r + gap * (r - 1), cellW, gap, cols: c, rows: r };
    }

    cachedRects.board = boardEl.getBoundingClientRect();
    const bImg = document.getElementById("tmBossImg");
    const tFill = document.getElementById("tmTimerFill");
    const sBtn = document.getElementById("tmSkillBtn");
    if (bImg) cachedRects.boss = bImg.getBoundingClientRect();
    if (tFill) cachedRects.timer = tFill.getBoundingClientRect();
    if (sBtn) cachedRects.skill = sBtn.getBoundingClientRect();
    return cachedMetrics;
  }

  window.addEventListener("resize", () => {
    if (engine && engine.board) {
      refreshCachedMetrics(engine.board.cols, engine.board.rows);
      renderBoard(engine.board.getSnapshot(), false);
    }
  });

  // --------------------------------------------------------------------------
  // طبقة جزيئات Canvas الخفيفة
  // --------------------------------------------------------------------------
  let particles = [], particleRaf = null;
  function spawnParticles(count = 12, color = "#facc15") {
    if (document.body.classList.contains("lite-fx")) return;
    const cvs = document.getElementById("tmParticleCanvas");
    if (!cvs) return;
    if (cvs.width !== cvs.clientWidth) { cvs.width = cvs.clientWidth; cvs.height = cvs.clientHeight; }
    const cx = cvs.width / 2, cy = cvs.height / 2;
    const n = Math.min(count, Math.max(0, 40 - particles.length));
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2, spd = 1.6 + Math.random() * 4.0;
      particles.push({
        x: cx + (Math.random() - 0.5) * cvs.width * 0.55,
        y: cy + (Math.random() - 0.5) * cvs.height * 0.55,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1,
        life: 1, color, size: 2.5 + Math.random() * 3.2
      });
    }
    if (!particleRaf) runParticles();
  }

  function runParticles() {
    const cvs = document.getElementById("tmParticleCanvas");
    if (!cvs || !particles.length) { particleRaf = null; return; }
    const ctx = cvs.getContext("2d");
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.life -= 0.05;
      if (p.life <= 0.04) { particles.splice(i, 1); continue; }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (particles.length) particleRaf = requestAnimationFrame(runParticles);
    else particleRaf = null;
  }

  function launchProjectile(targetKey, color = "#ef4444") {
    if (document.body.classList.contains("lite-fx")) return;
    const r1 = cachedRects.board;
    const r2 = cachedRects[targetKey];
    if (!r1 || !r2) return;
    const sx = r1.left + r1.width / 2, sy = r1.top + r1.height / 2;
    const dx = (r2.left + r2.width / 2) - sx, dy = (r2.top + r2.height / 2) - sy;
    const dot = document.createElement("div");
    dot.className = "tm-proj";
    dot.style.background = color;
    dot.style.boxShadow = `0 0 10px ${color}`;
    dot.style.left = `${sx}px`;
    dot.style.top = `${sy}px`;
    document.body.appendChild(dot);
    requestAnimationFrame(() => {
      dot.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.4)`;
      dot.style.opacity = "0";
    });
    setTimeout(() => dot.remove(), 280);
  }

  let engine = null, onCompleteCb = null, selectedCell = null, hintPair = null;
  let pointerStart = null, lastWarnSec = -1, idleHintTimer = null;
  let isAnimating = false, bufferedMove = null;
  const tileDomMap = new Map();

  function resetIdleHintTimer() {
    clearTimeout(idleHintTimer);
    if (!engine || engine.status !== "playing") return;
    const delayMs = (Number(engine.timeLeftSec || 20) < 9.0) ? 1700 : 2500;
    idleHintTimer = setTimeout(() => {
      if (!engine || engine.status !== "playing" || isAnimating) return;
      hintPair = engine.board.findBestHint();
      if (hintPair) renderBoard(engine.board.getSnapshot(), false);
    }, delayMs);
  }


  // ============================================================================
  // v3.1.1 AAA+ FULL-OVERLAY COMBAT FX ENGINE (Projectiles + Diagonal Slash + Sparks)
  // ============================================================================
  const __fx311 = { raf: null, projs: [], slashes: [], sparks: [], beams: [], rings: [], clocks: [], lastTs: 0 };

  function ensureFxOverlayCanvas311() {
    const cv = document.getElementById("tmFxOverlayCanvas311");
    if (!cv) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(window.innerWidth));
    const h = Math.max(1, Math.round(window.innerHeight));
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    const ctx = cv.getContext("2d");
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { cv, ctx, w, h };
  }

  function spawnBossDamagePop311(dmg, isCrit, bossStunned) {
    const bEl = document.getElementById("tmBossImg");
    const ov = document.getElementById("moaathTowerOverlay");
    if (!bEl || !ov || !dmg || dmg <= 0) return;
    const br = bEl.getBoundingClientRect();
    const pop = document.createElement("div");
    pop.className = "tm-boss-dmg-pop311";
    const rawPopX = Math.round(br.left + br.width * 0.5 + (Math.random() - 0.5) * 22);
    pop.style.left = `${Math.max(54, Math.min((window.innerWidth || 360) - 54, rawPopX))}px`;
    pop.style.top = `${Math.round(br.top + br.height * 0.35)}px`;
    pop.style.fontSize = isCrit ? "22px" : (bossStunned ? "20px" : "17px");
    pop.style.color = isCrit ? "#fde047" : (bossStunned ? "#38bdf8" : "#ff8a8a");
    pop.textContent = isCrit ? `💥 -${dmg}!` : `-${dmg}`;
    ov.appendChild(pop);
    setTimeout(() => pop.remove(), 740);
  }

  function spawnBossSlash311(tx, ty, color, isCrit) {
    __fx311.slashes.push({
      x: tx, y: ty,
      angle: (-38 + (Math.random() - 0.5) * 26) * (Math.PI / 180),
      len: isCrit ? 76 : 56,
      color: isCrit ? "#fde047" : color,
      life: 0, maxLife: 0.22
    });
    if (isCrit) {
      __fx311.slashes.push({
        x: tx, y: ty,
        angle: (38 + (Math.random() - 0.5) * 20) * (Math.PI / 180),
        len: 70,
        color: "#ffffff",
        life: -0.04, maxLife: 0.22
      });
    }
    const spCnt = isCrit ? 14 : 8;
    for (let i = 0; i < spCnt; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 75 + Math.random() * (isCrit ? 190 : 120);
      __fx311.sparks.push({
        x: tx, y: ty,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: isCrit ? 3.2 : 2.3,
        color: i % 2 === 0 ? "#ffffff" : (isCrit ? "#fde047" : color),
        life: 0, maxLife: 0.28 + Math.random() * 0.14
      });
    }
    const bImg = document.getElementById("tmBossImg");
    if (bImg) {
      bImg.classList.add("is-hit");
      setTimeout(() => bImg.classList.remove("is-hit"), isCrit ? 190 : 130);
    }
  }

  function stepFxOverlay311(ts) {
    const res = ensureFxOverlayCanvas311();
    if (!res || !res.ctx) { __fx311.raf = null; return; }
    const dt = __fx311.lastTs ? Math.min(0.033, Math.max(0.004, (ts - __fx311.lastTs) / 1000)) : 0.016;
    __fx311.lastTs = ts;
    const { ctx, w, h } = res;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (let i = __fx311.projs.length - 1; i >= 0; i--) {
      const p = __fx311.projs[i];
      p.t += dt / p.dur;
      if (p.t < 0) continue;
      if (p.t >= 1) {
        if (!p.hitDone) {
          p.hitDone = true;
          if (p.onHit) p.onHit(p.tx, p.ty);
        }
        __fx311.projs.splice(i, 1);
        continue;
      }
      const u = p.t;
      const inv = 1 - u;
      const x = inv * inv * p.sx + 2 * inv * u * p.cx + u * u * p.tx;
      const y = inv * inv * p.sy + 2 * inv * u * p.cy + u * u * p.ty;
      const uPrev = Math.max(0, u - 0.14);
      const invP = 1 - uPrev;
      const px = invP * invP * p.sx + 2 * invP * uPrev * p.cx + uPrev * uPrev * p.tx;
      const py = invP * invP * p.sy + 2 * invP * uPrev * p.cy + uPrev * uPrev * p.ty;

      const grad = ctx.createLinearGradient(px, py, x, y);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(1, p.color);
      ctx.strokeStyle = grad;
      ctx.lineWidth = p.isCrit ? 6.5 : 4.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(x, y);
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(x, y, p.isCrit ? 4.5 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = __fx311.slashes.length - 1; i >= 0; i--) {
      const s = __fx311.slashes[i];
      s.life += dt;
      if (s.life < 0) continue;
      const u = s.life / s.maxLife;
      if (u >= 1) { __fx311.slashes.splice(i, 1); continue; }
      const alpha = u < 0.25 ? (u / 0.25) : (1 - (u - 0.25) / 0.75);
      const halfLen = s.len * (0.45 + 0.55 * Math.min(1, u * 2.2));
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.strokeStyle = s.color;
      ctx.lineWidth = (1 - u * 0.65) * 9;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-halfLen, 0);
      ctx.lineTo(halfLen, 0);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = (1 - u * 0.7) * 3.5;
      ctx.beginPath();
      ctx.moveTo(-halfLen * 0.88, 0);
      ctx.lineTo(halfLen * 0.88, 0);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = __fx311.sparks.length - 1; i >= 0; i--) {
      const sp = __fx311.sparks[i];
      sp.life += dt;
      const u = sp.life / sp.maxLife;
      if (u >= 1) { __fx311.sparks.splice(i, 1); continue; }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 260 * dt;
      ctx.globalAlpha = Math.max(0, 1 - u);
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r * (1 - u * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 4. Full-Row Beams / Jagged Lightning Bolts (blast_row skills)
    for (let i = __fx311.beams.length - 1; i >= 0; i--) {
      const bm = __fx311.beams[i];
      bm.life += dt;
      if (bm.life < 0) continue;
      const u = bm.life / bm.maxLife;
      if (u >= 1) { __fx311.beams.splice(i, 1); continue; }
      const alpha = u < 0.2 ? (u / 0.2) : (1 - (u - 0.2) / 0.8);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const pts = [];
      const segs = bm.jagged ? 9 : 2;
      for (let s = 0; s <= segs; s++) {
        const f = s / segs;
        const px = bm.x1 + (bm.x2 - bm.x1) * f;
        const py = bm.y1 + (bm.y2 - bm.y1) * f;
        const jitter = (bm.jagged && s > 0 && s < segs) ? ((Math.sin(s * 17.3 + bm.seed + u * 24) * 14)) : 0;
        pts.push([px + (bm.vertical ? jitter : 0), py + (bm.vertical ? 0 : jitter)]);
      }
      ctx.strokeStyle = bm.color;
      ctx.lineWidth = bm.width * (1 - u * 0.55);
      ctx.beginPath();
      pts.forEach(([x, y], idxP) => idxP === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(2, bm.width * 0.36 * (1 - u * 0.6));
      ctx.beginPath();
      pts.forEach(([x, y], idxP) => idxP === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
      ctx.stroke();
      ctx.restore();
    }

    // 5. Expanding Runic Rings (convert_swords / orbital insight / shield pulse)
    for (let i = __fx311.rings.length - 1; i >= 0; i--) {
      const rg = __fx311.rings[i];
      rg.life += dt;
      if (rg.life < 0) continue;
      const u = rg.life / rg.maxLife;
      if (u >= 1) { __fx311.rings.splice(i, 1); continue; }
      const rad = rg.r0 + (rg.r1 - rg.r0) * (1 - Math.pow(1 - u, 2.2));
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - u) * 0.95);
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = Math.max(1.5, rg.lw * (1 - u * 0.6));
      if (rg.dashed) ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Giant Runic Time-Freeze Clock (freeze_and_dmg skills)
    for (let i = __fx311.clocks.length - 1; i >= 0; i--) {
      const cl = __fx311.clocks[i];
      cl.life += dt;
      const u = cl.life / cl.maxLife;
      if (u >= 1) { __fx311.clocks.splice(i, 1); continue; }
      const alpha = u < 0.2 ? (u / 0.2) : (u > 0.72 ? (1 - (u - 0.72) / 0.28) : 1);
      const sc = 0.72 + 0.32 * Math.min(1, u * 3.5);
      ctx.save();
      ctx.translate(cl.x, cl.y);
      ctx.scale(sc, sc);
      ctx.globalAlpha = Math.max(0, alpha * 0.92);
      ctx.strokeStyle = cl.color;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
      for (let t = 0; t < 12; t++) {
        const a = (t / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 46, Math.sin(a) * 46);
        ctx.lineTo(Math.cos(a) * 53, Math.sin(a) * 53);
        ctx.stroke();
      }
      // Clock hands halting dramatically
      const sweep = Math.min(1, u * 2.8);
      const aMin = -Math.PI / 2 + (1 - Math.pow(1 - sweep, 3)) * 1.4;
      const aHr = -Math.PI / 2 - 0.65;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(aMin) * 38, Math.sin(aMin) * 38); ctx.stroke();
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(aHr) * 24, Math.sin(aHr) * 24); ctx.stroke();
      ctx.restore();
    }

    if (__fx311.projs.length || __fx311.slashes.length || __fx311.sparks.length || __fx311.beams.length || __fx311.rings.length || __fx311.clocks.length) {
      __fx311.raf = requestAnimationFrame(stepFxOverlay311);
    } else {
      ctx.clearRect(0, 0, w, h);
      __fx311.raf = null;
      __fx311.lastTs = 0;
    }
  }


  function playHeroSkillVfx312(sk) {
    if (!sk || !sk.persona) return;
    const p = sk.persona;
    const color = p.vfxColor || "#facc15";
    const theme = p.vfxTheme || "fire_cleave";
    const boardBox = document.querySelector(".tm-board-box");
    const bossEl = document.getElementById("tmBossImg");
    const heroEl = document.getElementById("tmHeroImg");
    const ov = document.getElementById("moaathTowerOverlay");

    // 1. Sleek Non-Blocking Hero Skill Cut-In Banner
    const cutEl = document.getElementById("tmSkillCutIn312");
    if (cutEl) {
      const cImg = document.getElementById("tmSkillCutImg312");
      const cNm = document.getElementById("tmSkillCutName312");
      const cSub = document.getElementById("tmSkillCutSub312");
      if (cImg && heroEl) cImg.src = heroEl.src;
      if (cNm) { cNm.textContent = `⚡ ${p.skillName}!`; cNm.style.color = color; }
      const subParts = [];
      if (sk.directDmg > 0) subParts.push(`-${sk.directDmg} ضرر`);
      if (sk.addedSec > 0) subParts.push(`+${sk.addedSec}ث`);
      if (sk.freezeSec > 0) subParts.push(`❄️ تجميد ${sk.freezeSec}ث`);
      if (Array.isArray(sk.convertedCells) && sk.convertedCells.length) subParts.push(`⚔️ ${sk.convertedCells.length} سيوف`);
      if (cSub) cSub.textContent = subParts.join(" • ") || p.quote || "";
      cutEl.style.borderColor = color;
      cutEl.style.boxShadow = `0 10px 30px rgba(0,0,0,0.85), 0 0 24px ${color}88`;
      cutEl.classList.add("show");
      if (window.__TM_SKILL_CUT_T312__) clearTimeout(window.__TM_SKILL_CUT_T312__);
      window.__TM_SKILL_CUT_T312__ = setTimeout(() => cutEl.classList.remove("show"), 780);
    }

    if (!boardBox || !bossEl) return;
    const br = boardBox.getBoundingClientRect();
    const tr = bossEl.getBoundingClientRect();
    const hr = heroEl ? heroEl.getBoundingClientRect() : { left: br.left + 30, top: tr.top, width: 44, height: 44 };
    const bx = tr.left + tr.width * 0.5;
    const by = tr.top + tr.height * 0.5;
    const hx = hr.left + hr.width * 0.5;
    const hy = hr.top + hr.height * 0.5;
    const cx = br.left + br.width * 0.5;
    const cy = br.top + br.height * 0.5;

    if (window.TowerPixiBoard99 && typeof window.TowerPixiBoard99.triggerBoardShake === "function") {
      window.TowerPixiBoard99.triggerBoardShake(5.0, 0.20);
    }

    // 2. Archetype + Element Specific 60fps Canvas Choreography
    if (p.skillType === "blast_row") {
      const rowIdx = typeof sk.blastRow === "number" ? sk.blastRow : 3;
      const rowY = br.top + ((rowIdx + 0.5) / 8) * br.height;
      const isStorm = theme === "storm_bolt";
      const isLava = theme === "lava_wave";
      // Horizontal blast across exact row
      __fx311.beams.push({ x1: br.left - 8, y1: rowY, x2: br.right + 8, y2: rowY, color, width: isLava ? 34 : 26, jagged: isStorm, vertical: false, seed: Math.random() * 10, life: 0, maxLife: 0.42 });
      if (isStorm) {
        // Sky thunderbolt crashing directly onto Boss!
        __fx311.beams.push({ x1: bx + (Math.random() - 0.5) * 20, y1: 0, x2: bx, y2: by + 10, color, width: 22, jagged: true, vertical: true, seed: Math.random() * 10, life: -0.06, maxLife: 0.38 });
      } else {
        // Rising elemental wave / celestial beam onto Boss
        __fx311.beams.push({ x1: cx, y1: rowY, x2: bx, y2: by, color, width: 18, jagged: false, vertical: false, seed: 1, life: -0.05, maxLife: 0.36 });
      }
      __fx311.rings.push({ x: cx, y: rowY, r0: 14, r1: br.width * 0.6, color, lw: 6, dashed: false, life: 0, maxLife: 0.38 });
      for (let i = 0; i < 18; i++) {
        __fx311.sparks.push({ x: br.left + Math.random() * br.width, y: rowY + (Math.random() - 0.5) * 16, vx: (Math.random() - 0.5) * 160, vy: -80 - Math.random() * 190, r: 3.5, color: i % 2 ? "#ffffff" : color, life: 0, maxLife: 0.45 });
      }
      setTimeout(() => {
        spawnBossSlash311(bx, by, color, true);
        if (sk.directDmg > 0) spawnBossDamagePop311(sk.directDmg, true, false);
      }, 120);
    } else if (p.skillType === "convert_swords" || p.skillType === "convert_and_dmg") {
      const cells = Array.isArray(sk.convertedCells) && sk.convertedCells.length ? sk.convertedCells : [{ r: 2, c: 1 }, { r: 3, c: 4 }, { r: 5, c: 2 }, { r: 6, c: 4 }];
      cells.forEach((cell, idxC) => {
        const tx = br.left + ((Number(cell.c || 0) + 0.5) / 6) * br.width;
        const ty = br.top + ((Number(cell.r || 0) + 0.5) / 8) * br.height;
        __fx311.projs.push({
          sx: hx, sy: hy, tx, ty,
          cx: (hx + tx) * 0.5 + (idxC % 2 === 0 ? -70 : 70),
          cy: (hy + ty) * 0.45,
          t: -idxC * 0.06, dur: 0.28, color, isCrit: true, hitDone: false,
          onHit: (rx, ry) => {
            __fx311.rings.push({ x: rx, y: ry, r0: 6, r1: 38, color, lw: 4.5, dashed: true, life: 0, maxLife: 0.36 });
            for (let k = 0; k < 6; k++) {
              const a = (k / 6) * Math.PI * 2;
              __fx311.sparks.push({ x: rx, y: ry, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, r: 2.6, color: k % 2 ? "#fff" : color, life: 0, maxLife: 0.30 });
            }
          }
        });
      });
      // Simultaneous blade strike on Boss
      launchCrossScreenBossStrike311(sk.directDmg || 55, true, false, 3);
    } else if (p.skillType === "freeze_and_dmg" || p.skillType === "freeze_time") {
      // Giant Runic Freeze Clock + Crystalline Frost Board Frame + Falling Crystals
      __fx311.clocks.push({ x: cx, y: cy, color, life: 0, maxLife: 0.85 });
      __fx311.rings.push({ x: cx, y: cy, r0: 25, r1: br.width * 0.68, color, lw: 5.5, dashed: true, life: 0, maxLife: 0.55 });
      for (let i = 0; i < 20; i++) {
        __fx311.sparks.push({ x: br.left + Math.random() * br.width, y: br.top + Math.random() * br.height * 0.6, vx: (Math.random() - 0.5) * 45, vy: 40 + Math.random() * 95, r: 3.4, color: i % 2 ? "#e0f2fe" : color, life: 0, maxLife: 0.62 });
      }
      if (ov) {
        ov.classList.add("is-frost-skill312");
        if (window.__TM_FROST_T312__) clearTimeout(window.__TM_FROST_T312__);
        window.__TM_FROST_T312__ = setTimeout(() => ov.classList.remove("is-frost-skill312"), Math.max(1500, (sk.freezeSec || 4) * 1000));
      }
      setTimeout(() => {
        spawnBossSlash311(bx, by, color, false);
        if (sk.directDmg > 0) spawnBossDamagePop311(sk.directDmg, false, true);
      }, 150);
    } else {
      // hint_and_time: Giant Fire Cleave (Kael) or Rotating Golden/Cosmic Insight Rings (Darius / Orion)
      if (theme === "fire_cleave") {
        __fx311.beams.push({ x1: br.left + 20, y1: br.bottom - 30, x2: bx, y2: by, color: "#f97316", width: 28, jagged: false, vertical: false, seed: 2, life: 0, maxLife: 0.34 });
        __fx311.rings.push({ x: bx, y: by, r0: 10, r1: 72, color: "#fde047", lw: 5, dashed: false, life: -0.05, maxLife: 0.36 });
      } else {
        __fx311.rings.push({ x: cx, y: cy, r0: 18, r1: br.width * 0.55, color, lw: 5, dashed: true, life: 0, maxLife: 0.50 });
        __fx311.rings.push({ x: cx, y: cy, r0: 36, r1: br.width * 0.42, color: "#ffffff", lw: 3, dashed: false, life: -0.08, maxLife: 0.45 });
      }
      launchCrossScreenBossStrike311(sk.directDmg || 60, true, false, 4);
    }

    if (!__fx311.raf) {
      __fx311.lastTs = 0;
      __fx311.raf = requestAnimationFrame(stepFxOverlay311);
    }
  }

  function launchCrossScreenBossStrike311(dmg, isCrit, bossStunned, comboCnt, clearedCols = null) {
    const boardBox = document.querySelector(".tm-board-box");
    const bossEl = document.getElementById("tmBossImg");
    if (!boardBox || !bossEl) return;
    const br = boardBox.getBoundingClientRect();
    const tr = bossEl.getBoundingClientRect();
    const tx = tr.left + tr.width * 0.5;
    const ty = tr.top + tr.height * 0.5;
    const count = Math.min(5, Math.max(2, Number(comboCnt || 1) + 1));
    const color = isCrit ? "#fde047" : (bossStunned ? "#38bdf8" : "#f97316");

    if (isCrit && window.TowerPixiBoard99 && typeof window.TowerPixiBoard99.triggerBoardShake === "function") {
      window.TowerPixiBoard99.triggerBoardShake(4.8, 0.16);
    }

    const colsArr400 = (Array.isArray(clearedCols) && clearedCols.length) ? clearedCols : null;
    const totalP = colsArr400 ? Math.min(6, Math.max(count, colsArr400.length)) : count;
    for (let i = 0; i < totalP; i++) {
      const colIdx = colsArr400 ? colsArr400[i % colsArr400.length] : null;
      const sx = (colIdx !== null)
        ? (br.left + ((colIdx + 0.5) / 6) * br.width)
        : (br.left + br.width * (0.22 + Math.random() * 0.56));
      const sy = br.top + br.height * (colIdx !== null ? (0.34 + (i % 3) * 0.14) : (0.28 + Math.random() * 0.44));
      __fx311.projs.push({
        sx, sy,
        tx: tx + (colIdx !== null ? (colIdx - 2.5) * 5 : (Math.random() - 0.5) * 16),
        ty: ty + (Math.random() - 0.5) * 12,
        cx: colIdx !== null ? (sx * 0.72 + tx * 0.28) : (sx + (Math.random() - 0.5) * 130),
        cy: (sy + ty) * 0.46,
        t: -i * 0.055,
        dur: 0.28 + Math.random() * 0.06,
        color,
        isCrit: Boolean(isCrit),
        hitDone: false,
        onHit: i === 0 ? (hx, hy) => {
          spawnBossSlash311(hx, hy, color, Boolean(isCrit));
          spawnBossDamagePop311(dmg, Boolean(isCrit), Boolean(bossStunned));
        } : null
      });
    }
    if (!__fx311.raf) {
      __fx311.lastTs = 0;
      __fx311.raf = requestAnimationFrame(stepFxOverlay311);
    }
  }

  function triggerShockwave() {
    const wrap = document.querySelector(".tm-board-box");
    if (window.TowerPixiBoard99 && typeof window.TowerPixiBoard99.triggerBoardShake === "function") {
      window.TowerPixiBoard99.triggerBoardShake(3.8, 0.14);
    }
    if (wrap) { const sw = document.createElement("div"); sw.className = "tm-shockwave"; wrap.appendChild(sw); setTimeout(() => sw.remove(), 350); }
    spawnParticles(14, "#facc15");
  }

  function triggerAutoPauseGuard341(reasonAr = "") {
    if (!engine || engine.status !== "playing") return;
    engine.pause();
    SFX.stopBeat();
    const pm = document.getElementById("tmPauseModal");
    if (pm) {
      const sub = pm.querySelector(".tm-modal-sub");
      if (sub && reasonAr) sub.textContent = reasonAr;
      pm.style.display = "flex";
    }
  }

  function onVisibilityChange() {
    if (document.hidden) triggerAutoPauseGuard341("⏸️ تم إيقاف المؤقت تلقائياً لحمايتك عند مغادرة الشاشة.");
  }

  function ensureDOM() {
    if (document.getElementById("moaathTowerOverlay")) return document.getElementById("moaathTowerOverlay");
    injectStyles();
    const ov = document.createElement("div");
    ov.id = "moaathTowerOverlay";
    ov.innerHTML = `
      <div id="tm89UrgencyVignette"></div>
      <div class="tm-shell">
        <div class="tm-hud">
          <div style="display:flex; gap:4px; align-items:center;">
            <span id="tmFloorPill" class="tm-pill tm-pill-gold">🏰 الطابق 1</span>
            <span id="tmScorePill" class="tm-pill">🪙 0</span>
            <span id="tmMultPill" class="tm-pill" style="color:#4ade80;">×1.0</span>
          </div>
          <div style="display:flex; gap:4px; align-items:center;">
            <button type="button" id="tmPauseBtn" class="tm-pill tm-pill-btn" title="إيقاف مؤقت">⏸️</button>
            <button type="button" id="tmQuestsBtn" class="tm-pill tm-pill-btn" title="مهام البرج اليومية">📋</button>
            <button type="button" id="tmMuteBtn" class="tm-pill tm-pill-btn">🔊</button>
            <button type="button" id="tmExitBtn" class="tm-pill tm-pill-exit">انسحاب</button>
          </div>
        </div>

        <div id="tmMapRow" class="tm-map-row"></div>

        <div class="tm-timer-wrap">
          <div id="tmTimerFill" class="tm-timer-fill"></div>
          <div id="tmTimerLabel" class="tm-timer-label">⏱️ 35.0 ثانية</div>
        </div>

        <div id="tmBuffsRow" class="tm-buffs-row"></div>
        <div id="tmGhostBar" class="tm-ghost-bar">
          <span><span id="tmGhostLabel85">👻 هدف المنافس:</span> <strong id="tmGhostTarget">0</strong></span>
          <span id="tmGhostStatus">متقارب</span>
        </div>

        <canvas id="tmFxOverlayCanvas311"></canvas>
        <div id="tmSkillCutIn312"><img id="tmSkillCutImg312" src="./assets/chars/hero_kael.webp" alt="" /><div><div id="tmSkillCutName312" style="font-size:13.5px;font-weight:900;color:#fde047;line-height:1.2;"></div><div id="tmSkillCutSub312" style="font-size:10px;font-weight:800;color:#e2e8f0;"></div></div></div>
        <div id="tmStage" class="tm-stage">
          <div class="tm-arena-row">
            <div class="tm-fighter">
              <img id="tmHeroImg" class="tm-avatar" src="./assets/chars/buddy.jpg" alt="بطل">
              <div id="tmHeroName" class="tm-fighter-name">بندق الودود</div>
            </div>
            <div class="tm-center-col">
              <div id="tmBossTitle" style="font-size:10.5px; font-weight:900; color:#facc15; text-align:center;">حارس الطابق</div>
              <div class="tm-hp-wrap" style="position:relative;">
                <div id="tmHpTrail" class="tm-hp-trail310"></div>
                <div id="tmHpFill" class="tm-hp-fill"></div>
                <div id="tmHpText" class="tm-hp-text">100 / 100</div>
              </div>
              <div id="tmComboBadge" class="tm-combo-badge"></div>
            </div>
            <div class="tm-fighter">
              <img id="tmBossImg" class="tm-avatar" src="./assets/tower_match/boss_1_gate.png" alt="زعيم">
              <div id="tmBossTag" class="tm-fighter-name">حارس البرج</div>
              <div id="tmBossAtkBar" class="tm-boss-atk-bar"><div id="tmBossAtkFill" class="tm-boss-atk-fill"></div></div>
              <div id="tmBossAtkTxt94" class="tm-boss-atk-txt94">⚔️ هجمة: 12ث</div>
            </div>
          </div>
        </div>

        <div id="tmColLanes400">
          <div class="tm-col-lane400" data-col="0">•</div>
          <div class="tm-col-lane400" data-col="1">•</div>
          <div class="tm-col-lane400" data-col="2">•</div>
          <div class="tm-col-lane400" data-col="3">•</div>
          <div class="tm-col-lane400" data-col="4">•</div>
          <div class="tm-col-lane400" data-col="5">•</div>
        </div>
        <div class="tm-board-wrap">
          <div class="tm-board-box">
            <div id="tmBoard" class="tm-board-layer"></div>
            <canvas id="tmParticleCanvas"></canvas>
            <div id="tmBigCombo310"></div>
            <div id="tmFloorWipe311"></div>
          </div>
        </div>

        <div id="tmSquadBar400"></div>
        <div class="tm-skill-bar">
          <button type="button" id="tmSkillBtn" class="tm-skill-btn">
            <div id="tmSkillFill" class="tm-skill-fill"></div>
            <span id="tmSkillTxt" class="tm-skill-txt">⭐ شحن المهارة: 0%</span>
          </button>
          <button type="button" id="tmBookSkillBtn92" class="tm-book-skill-btn92">📖 مهارة الكتاب</button>
          <button type="button" id="tmShuffleBtn" class="tm-shuffle-btn">🔀 خلط (1)</button>
        </div>
      </div>

      <div id="tmPauseModal" class="tm-modal-backdrop">
        <div class="tm-modal-card">
          <div class="tm-modal-title">⏸️ اللعبة متوقفة مؤقتاً</div>
          <div class="tm-modal-sub">تم تجميد العداد بأمان لحفظ وقتك ونقاطك.</div>
          <button type="button" id="tmResumeBtn" class="tm-btn tm-btn-gold">▶️ متابعة الصعود</button>
          <button type="button" id="tmPauseRetreatBtn" class="tm-btn tm-btn-outline">🛡️ انسحاب آمن وحفظ النقاط</button>
          <div id="tmBuildInfo1002" style="margin-top:8px; font-size:10px; color:#94a3b8; font-weight:700; text-align:center;">Anvil Towers v4.1.1 • Build #157</div>
        </div>
      </div>

      <div id="tmRetreatConfirmModal85" class="tm-modal-backdrop">
        <div class="tm-modal-card">
          <div class="tm-modal-title">🛡️ تأكيد الانسحاب الآمن</div>
          <div class="tm-modal-sub">تم تجميد المؤقت مؤقتاً. هل تريد الانسحاب الآن وحفظ نقاطك الحالية بأمان؟</div>
          <button type="button" id="tmConfirmRetreatYes85" class="tm-btn tm-btn-green">🛡️ نعم، انسحاب وحفظ النقاط</button>
          <button type="button" id="tmConfirmRetreatNo85" class="tm-btn tm-btn-gold">⚔️ لا، استكمال اللعب</button>
        </div>
      </div>

      <div id="tmTutorialModal" class="tm-modal-backdrop">
        <div class="tm-modal-card">
          <div class="tm-modal-title">🏰 برج التحدي اللانهائي</div>
          <div class="tm-modal-sub" style="text-align:right;">
            1️⃣ <b>طابق 3+ قطع:</b> السيوف ⚔️ تضرب الحارس، والساعات ⏱️ تمدّد وقتك.<br>
            2️⃣ <b>القطع الخارقة:</b> 4 قطع = مدفع، L/T = قنبلة، 5 = جوهرة الطيف (بدّلها أو انقر مرتين!).<br>
            3️⃣ <b>حماس وتكتيك:</b> 3 مطابقات سريعة تشعل <b>الحماس ×1.5 ← ×2.0</b>، والكومبو ×3 يذهل الزعيم!
          </div>
          <button type="button" id="tmTutStartBtn" class="tm-btn tm-btn-gold">🚀 فهمت، لنبدأ الصعود!</button>
        </div>
      </div>

      <div id="tmQuestsModal" class="tm-modal-backdrop">
        <div class="tm-modal-card">
          <div class="tm-modal-title">📋 مهام البرج اليومية</div>
          <div id="tmQuestsList" class="tm-modal-sub" style="text-align:right;"></div>
          <button type="button" class="tm-btn tm-btn-gold" onclick="document.getElementById('tmQuestsModal').style.display='none'">إغلاق</button>
        </div>
      </div>

      <div id="tmBossModal" class="tm-modal-backdrop">
        <div class="tm-modal-card">
          <div class="tm-modal-title">👑 هزمت زعيم الطابق!</div>
          <div id="tmBossModalSub" class="tm-modal-sub"></div>
          <div id="tmPerksBox" style="margin-bottom:8px;"></div>
          <button type="button" id="tmRetreatBtn" class="tm-btn tm-btn-green">🛡️ الانسحاب الآمن وحفظ النقاط</button>
        </div>
      </div>

      <div id="tmEndModal" class="tm-modal-backdrop">
        <div class="tm-modal-card">
          <div id="tmEndTitle" class="tm-modal-title">🏆 انتهت الجولة!</div>
          <div id="tmEndSubmitBanner93"></div>
          <div class="tm-modal-stats">
            <div class="tm-stat-box"><div id="tmEndScore" class="tm-stat-val">0</div><div class="tm-stat-lbl">النقاط النهائية</div></div>
            <div class="tm-stat-box"><div id="tmEndFloor" class="tm-stat-val">1</div><div class="tm-stat-lbl">أعلى طابق</div></div>
            <div class="tm-stat-box"><div id="tmEndBosses" class="tm-stat-val">0</div><div class="tm-stat-lbl">زعماء مهزومون</div></div>
            <div class="tm-stat-box"><div id="tmEndCombo" class="tm-stat-val">×1</div><div class="tm-stat-lbl">أعلى كومبو</div></div>
          </div>
          <button type="button" id="tmQuickRetryBtn83" class="tm-btn tm-btn-gold">🔄 إعادة المحاولة السريعة</button>
          <button type="button" id="tmShareWaBtn" class="tm-btn tm-btn-green">📲 شارك نتيجتك عبر واتساب</button>
          <button type="button" id="tmFinishCloseBtn" class="tm-btn tm-btn-outline">✅ اعتماد النتيجة والعودة</button>
        </div>
      </div>
    `;
    document.body.appendChild(ov);

    document.getElementById("tmMuteBtn").onclick = () => {
      SFX.muted = !SFX.muted;
      document.getElementById("tmMuteBtn").textContent = SFX.muted ? "🔇" : "🔊";
      if (SFX.muted) SFX.stopBeat();
    };
    document.getElementById("tmPauseBtn").onclick = () => {
      if (engine && engine.status === "playing") {
        engine.pause();
        SFX.stopBeat();
        if (window.TowerPixiBoard99) window.TowerPixiBoard99.setPaused(true);
        const bi = document.getElementById("tmBuildInfo1002");
        if (bi) {
          const isGpu = Boolean(window.TowerPixiBoard99 && window.TowerPixiBoard99.isEnabled());
          bi.textContent = isGpu ? "Build v104 • HD • PixiJS WebGL GPU ✅" : "Build v104 • HD • DOM Mode";
        }
        document.getElementById("tmPauseModal").style.display = "flex";
      }
    };
    document.getElementById("tmResumeBtn").onclick = () => {
      document.getElementById("tmPauseModal").style.display = "none";
      if (engine && engine.status === "paused") {
        engine.resume();
        if (window.TowerPixiBoard99) window.TowerPixiBoard99.setPaused(false);
        resetIdleHintTimer();
      }
    };
    document.getElementById("tmPauseRetreatBtn").onclick = () => {
      document.getElementById("tmPauseModal").style.display = "none";
      if (engine) engine.retreatSafely();
    };
    document.getElementById("tmQuestsBtn").onclick = () => {
      const qData = window.MoaathTowerEngine.loadDailyQuests();
      document.getElementById("tmQuestsList").innerHTML = qData.quests.map((q) => `
        <div style="background:#0b1120; border:1px solid ${q.done ? '#22c55e' : 'rgba(255,255,255,0.12)'}; border-radius:10px; padding:8px; margin-bottom:6px;">
          <div style="font-weight:800; color:${q.done ? '#4ade80' : '#f8fafc'};">${q.done ? '✅' : '🎯'} ${esc(q.title)}</div>
          <div style="font-size:10.5px; color:#94a3b8;">التقدم: ${q.progress}/${q.target} • المكافأة: +${q.rewardXp} XP</div>
        </div>
      `).join("");
      document.getElementById("tmQuestsModal").style.display = "flex";
    };
    document.getElementById("tmExitBtn").onclick = () => {
      if (!engine || engine.status === "ended") return closeUI();
      if (engine.mode === "practice") return engine.retreatSafely();
      if (engine.status === "playing" && typeof engine.pause === "function") {
        engine.pause();
        SFX.stopBeat();
      }
      const rcModal = document.getElementById("tmRetreatConfirmModal85");
      if (rcModal) rcModal.style.display = "flex";
    };
    document.getElementById("tmConfirmRetreatYes85").onclick = () => {
      const rcModal = document.getElementById("tmRetreatConfirmModal85");
      if (rcModal) rcModal.style.display = "none";
      if (engine) engine.retreatSafely();
    };
    document.getElementById("tmConfirmRetreatNo85").onclick = () => {
      const rcModal = document.getElementById("tmRetreatConfirmModal85");
      if (rcModal) rcModal.style.display = "none";
      if (engine && engine.status === "paused" && typeof engine.resume === "function") {
        engine.resume();
        resetIdleHintTimer();
      }
    };
    document.getElementById("tmSkillBtn").onclick = () => { if (engine && !isAnimating) engine.activateSkill(); };
    document.getElementById("tmBookSkillBtn92").onclick = () => {
      if (engine && !isAnimating && typeof engine.activateBookSkill === "function") engine.activateBookSkill();
    };
    document.getElementById("tmShuffleBtn").onclick = () => { if (engine && !isAnimating) engine.useEmergencyShuffle(); };
    document.getElementById("tmRetreatBtn").onclick = () => {
      document.getElementById("tmBossModal").style.display = "none";
      if (engine) engine.retreatSafely();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", () => {
      triggerAutoPauseGuard341("⏸️ تم إيقاف المؤقت تلقائياً لحمايتك عند ظهور إشعار نظام أو مكالمة.");
    });
    try {
      const CapApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
      if (CapApp && typeof CapApp.addListener === "function" && !window.__TM_CAP_PAUSE_341__) {
        window.__TM_CAP_PAUSE_341__ = true;
        CapApp.addListener("appStateChange", (st) => {
          if (st && st.isActive === false) triggerAutoPauseGuard341("⏸️ تم إيقاف المؤقت تلقائياً لحمايتك.");
        });
      }
    } catch (_) {}
    bindBoardInput();
    return ov;
  }

  let floatLaneToggle85 = 0;
  function spawnFloatText(text, color = "#fde047") {
    const stage = document.getElementById("tmStage");
    if (!stage) return;
    const s = String(text || "");
    const isDmgLane = s.includes("⚔️") || s.includes("CRIT") || s.includes("إذهال");
    const laneCls = isDmgLane ? "lane-dmg" : "lane-aux";
    const jitterY = (floatLaneToggle85++ % 2) * 14;
    const el = document.createElement("div");
    el.className = `tm-float-fx ${laneCls}`;
    el.style.color = color;
    el.style.top = `${18 + (jitterY ? 10 : 0)}%`;
    el.textContent = s;
    stage.appendChild(el);
    setTimeout(() => el.remove(), 720);
  }

  function renderMiniMap(floorNum) {
    const row = document.getElementById("tmMapRow");
    if (!row) return;
    const posInCycle = ((floorNum - 1) % 5) + 1;
    let html = "";
    for (let i = 1; i <= 4; i++) {
      html += `<span class="tm-map-dot ${i < posInCycle ? 'is-done' : (i === posInCycle ? 'is-now' : '')}"></span>`;
    }
    html += `<span class="tm-map-boss ${posInCycle === 5 ? 'is-now' : ''}">👑</span>`;
    row.innerHTML = html;
  }

  // --------------------------------------------------------------------------
  // رسم القطع الدائم 60fps بدون Reflow + إصلاح اختفاء الأحجار (v3.1)
  // --------------------------------------------------------------------------
  function renderBoard(snapshot, animateNewFromTop = true) {
    const boardEl = document.getElementById("tmBoard");
    if (!boardEl || !snapshot || !snapshot.length) return;
    const rows = snapshot.length, cols = snapshot[0].length;
    if (!cachedMetrics.cellW || cachedMetrics.cols !== cols || cachedMetrics.rows !== rows) {
      refreshCachedMetrics(cols, rows);
    }
    const { cellW, gap } = cachedMetrics;
    const step = cellW + gap;
    const assets = window.MoaathTowerAssets;
    const activeUids = new Set();
    let hasNullCell = false;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = snapshot[r][c];
        if (!cell) { hasNullCell = true; continue; }
        let uidKey = cell.uid;
        if (uidKey === undefined || uidKey === null || activeUids.has(uidKey)) {
          uidKey = `fix85_${r}_${c}_${cell.type ?? 0}`;
          cell.uid = uidKey;
        }
        activeUids.add(uidKey);

        let el = tileDomMap.get(uidKey);
        const targetX = c * step;
        const targetY = r * step;

        if (!el || el.parentNode !== boardEl) {
          el = document.createElement("div");
          el.className = "tm-tile";
          el.style.width = `${cellW}px`;
          el.style.height = `${cellW}px`;
          el.style.visibility = "visible";
          el._tx = targetX;
          el._ty = targetY;
          if (animateNewFromTop) {
            const dropStartY = Math.max(-cellW * 1.15, targetY - cellW * 0.95);
            el.style.transition = "none";
            el.style.transform = `translate3d(${targetX}px, ${dropStartY}px, 0)`;
            el.style.opacity = "0.82";
            boardEl.appendChild(el);
            tileDomMap.set(uidKey, el);
            // v94.2 fix: قراءة الإحداثيات الحية el._tx/el._ty داخل rAF لمنع إرجاع القطعة لموقع قديم وترك خانة سوداء!
            el._dropRaf = requestAnimationFrame(() => {
              el._dropRaf = null;
              if (!el.isConnected || el.classList.contains("is-popping")) return;
              el.style.transition = "";
              el.style.transform = `translate3d(${el._tx}px, ${el._ty}px, 0)`;
              el.style.opacity = "1";
              if (!document.body.classList.contains("lite-fx")) {
                clearTimeout(el._sqTimer98);
                el._sqTimer98 = setTimeout(() => {
                  if (!el.isConnected || el.classList.contains("is-popping")) return;
                  el.classList.remove("is-land-squash98");
                  void el.offsetWidth;
                  el.classList.add("is-land-squash98");
                  el._sqTimer98 = setTimeout(() => el.classList.remove("is-land-squash98"), 250);
                }, 115);
              }
            });
          } else {
            el.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
            el.style.opacity = "1";
            boardEl.appendChild(el);
            tileDomMap.set(uidKey, el);
          }
        } else {
          if (el._dropRaf) {
            cancelAnimationFrame(el._dropRaf);
            el._dropRaf = null;
            el.style.transition = "";
          }
          el._tx = targetX;
          el._ty = targetY;
          el.style.width = `${cellW}px`;
          el.style.height = `${cellW}px`;
          const desiredTf = `translate3d(${targetX}px, ${targetY}px, 0)`;
          if (el.style.transform !== desiredTf && !el.classList.contains("is-dragging")) {
            el.style.transform = desiredTf;
          }
          if (el.style.opacity !== "1") el.style.opacity = "1";
          if (el.style.visibility !== "visible") el.style.visibility = "visible";
        }

        el.dataset.r = r;
        el.dataset.c = c;
        el.dataset.uid = cell.uid;
        el.dataset.type = cell.type || "";

        const isSel = selectedCell && selectedCell.r === r && selectedCell.c === c;
        const isHint = hintPair && ((hintPair.r1 === r && hintPair.c1 === c) || (hintPair.r2 === r && hintPair.c2 === c));
        const nextClass = [
          "tm-tile",
          isSel ? "is-selected" : "",
          isHint ? "is-hint" : "",
          cell.special === "col_blast" ? "is-col-blast" : "",
          cell.special === "prism_core" ? "is-sp-prism90" : "",
          cell.special === "bomb_3x3" ? "is-sp-bomb90" : "",
          (cell.special === "row_blast" || cell.special === "col_blast") ? "is-sp-line90" : "",
          cell.golden ? "is-golden" : "",
          cell.wildcard ? "is-wildcard" : "",
          cell.barrel ? "is-barrel" : "",
          cell.chest ? "is-chest" : "",
          cell.stone ? "is-stone" : "",
          cell.locked > 0 ? "is-locked" : "",
          cell.ice >= 2 ? "is-ice-2" : (cell.ice === 1 ? "is-ice-1" : ""),
          cell.bombTimer > 0 ? "is-ticking-bomb" : "",
          cell.bombTimer === 1 ? "is-bomb-urgent" : ""
        ].filter(Boolean).join(" ");

        if (el.className !== nextClass) el.className = nextClass;

        let imgSrc = "";
        let fallbackSvg90 = "";
        if (!cell.wildcard && !cell.barrel && !cell.chest && !cell.stone) {
          if (cell.special) {
            fallbackSvg90 = SPECIAL_SVG_FALLBACKS_90[cell.special] || SPECIAL_SVG_FALLBACKS_90.bomb_3x3;
            // v93: استخدام أسهم اتجاهية واضحة ↔ و ↕ دائماً لمدافع الصف والعمود لسرعة القراءة التكتيكية
            if (cell.special === "row_blast" || cell.special === "col_blast") {
              imgSrc = fallbackSvg90;
            } else if (assets && assets.SPECIAL_DEFS && assets.SPECIAL_DEFS[cell.special] && assets.SPECIAL_DEFS[cell.special].src) {
              imgSrc = assets.SPECIAL_DEFS[cell.special].src;
            }
            if (!imgSrc) imgSrc = fallbackSvg90;
          } else {
            fallbackSvg90 = TILE_SVG_FALLBACKS_90[cell.type] || TILE_SVG_FALLBACKS_90.sword;
            // v93: فصل حجر البرق (أصفر-برتقالي ذهبي ناري) تماماً عن حجر الساعة (أزرق سماوي)
            if (cell.type === "bolt") {
              imgSrc = TILE_SVG_FALLBACKS_90.bolt;
            } else if (assets && assets.TILE_DEFS && assets.TILE_DEFS[cell.type] && assets.TILE_DEFS[cell.type].src) {
              imgSrc = assets.TILE_DEFS[cell.type].src;
            } else {
              imgSrc = fallbackSvg90;
            }
          }
        }

        if (imgSrc) {
          let img = el.querySelector("img");
          if (!img) {
            el.innerHTML = "";
            img = document.createElement("img");
            img.decoding = "async";
            el.appendChild(img);
          }
          const fb = fallbackSvg90 || TILE_SVG_FALLBACKS_90.sword;
          img.onerror = () => {
            img.onerror = null;
            img.src = fb;
            if (cell.special === "col_blast") img.style.transform = "none";
          };
          if (img.dataset.reqSrc !== imgSrc) {
            img.dataset.reqSrc = imgSrc;
            img.style.transform = "";
            img.src = imgSrc;
          } else if (img.complete && img.naturalWidth === 0 && img.src !== fb) {
            img.src = fb;
          }
        } else if (el.firstChild) {
          el.innerHTML = "";
        }
        let bBadge = el.querySelector(".tm-bomb-badge87");
        if (cell.bombTimer > 0) {
          if (!bBadge) {
            bBadge = document.createElement("span");
            bBadge.className = "tm-bomb-badge87";
            el.appendChild(bBadge);
          }
          const bTxt = `💣${cell.bombTimer}`;
          if (bBadge.textContent !== bTxt) bBadge.textContent = bTxt;
        } else if (bBadge) {
          bBadge.remove();
        }
      }
    }

    // إزالة القطع المتفجرة في مكانها بالضبط (بدون قفز للزاوية 0,0)
    for (const [uid, el] of tileDomMap.entries()) {
      if (!activeUids.has(uid)) {
        tileDomMap.delete(uid);
        if (el._dropRaf) { cancelAnimationFrame(el._dropRaf); el._dropRaf = null; }
        const px = el._tx || 0, py = el._ty || 0;
        el.classList.add("is-popping");
        el.style.transform = `translate3d(${px}px, ${py}px, 0) scale(1.18)`;
        setTimeout(() => el.remove(), 135);
      }
    }
    // v91 (v90.1 fix): تنظيف أي عنصر DOM يتيم خارج tileDomMap لمنع تراكب الأحجار أو توهم تطابق غير منفجر
    Array.from(boardEl.children).forEach((child) => {
      if (child.classList && child.classList.contains("tm-tile") && !child.classList.contains("is-popping")) {
        const mapped = tileDomMap.get(child.dataset.uid) || tileDomMap.get(Number(child.dataset.uid));
        if (mapped !== child) child.remove();
      }
    });
    if (window.TowerPixiBoard99 && typeof window.TowerPixiBoard99.syncSnapshot === "function") {
      window.TowerPixiBoard99.syncSnapshot(snapshot, {
        animateNewFromTop,
        selectedCell,
        hintPair,
        metrics: cachedMetrics
      });
    }
    if (hasNullCell && window.ArenaSmooth85 && typeof window.ArenaSmooth85.ensureNoEmptyCells === "function") {
      setTimeout(() => window.ArenaSmooth85.ensureNoEmptyCells(), 35);
    }
  }

  let animWatchdogTimer = null;
  let moveStepTimer942 = null;
  let moveAnimSeq942 = 0;

  function cancelMoveSteps942() {
    moveAnimSeq942++;
    clearTimeout(moveStepTimer942);
    moveStepTimer942 = null;
    if (window.TowerVisualBlessings101) window.TowerVisualBlessings101.reset();
    clearTimeout(animWatchdogTimer);
    animWatchdogTimer = null;
    isAnimating = false;
    if (engine && typeof engine.setCascadePlaying === "function") {
      engine.setCascadePlaying(false);
    }
  }

  function unlockAnimSafe() {
    cancelMoveSteps942();
    if (engine && engine.status === "playing" && window.TowerPixiBoard99 && typeof window.TowerPixiBoard99.setPaused === "function") {
      window.TowerPixiBoard99.setPaused(false);
    }
    if (engine && engine.board) {
      renderBoard(engine.board.getSnapshot(), false);
    }
    if (bufferedMove && engine && engine.status === "playing") {
      const bm = bufferedMove;
      bufferedMove = null;
      const ageMs = (typeof performance !== "undefined" ? performance.now() : Date.now()) - Number(bm.queuedAt || 0);
      if (ageMs <= 180) {
        engine.performSwap(bm.r1, bm.c1, bm.r2, bm.c2);
      }
    }
  }

  function playMoveSteps(mv) {
    cancelMoveSteps942();
    if (!engine || engine.status !== "playing") return;
    if (!mv.steps || mv.steps.length <= 1) {
      renderBoard(engine.board.getSnapshot(), true);
      return;
    }
    const mySeq = moveAnimSeq942;
    isAnimating = true;
    if (typeof engine.setCascadePlaying === "function") engine.setCascadePlaying(true);
    // v2.8.5 (P0 #1): Dynamic watchdog scales with combo steps (prevents premature unlock & board vanish during x12+ combos!)
    const dynamicWatchdogMs = Math.max(1350, (mv.steps ? mv.steps.length : 1) * 145 + 480);
    animWatchdogTimer = setTimeout(() => {
      if (mySeq === moveAnimSeq942) unlockAnimSafe();
    }, dynamicWatchdogMs);

    let idx = 0;
    const nextStep = () => {
      if (mySeq !== moveAnimSeq942) return;
      if (!engine || engine.status !== "playing" || idx >= mv.steps.length) {
        if (engine && engine.board) renderBoard(engine.board.getSnapshot(), false);
        unlockAnimSafe();
        return;
      }
      const st = mv.steps[idx];
      if (idx > 0) {
        SFX.match(st.comboLevel);
        spawnFloatText(`🔥 كومبو ×${st.comboLevel}!`, "#facc15");
      }
      const isLastStep = idx === mv.steps.length - 1;
      const snapToDraw = (isLastStep && engine && engine.board) ? engine.board.getSnapshot() : st.boardAfter;
      if (snapToDraw) renderBoard(snapToDraw, true);
      idx++;
      moveStepTimer942 = setTimeout(nextStep, 130);
    };
    nextStep();
  }

  function updateHUD(st) {
    if (!st) return;
    document.getElementById("tmFloorPill").textContent = st.isBossFloor ? `👑 زعيم ط${st.floor}` : `🏰 الطابق ${st.floor}`;
    const prevShownScore = parseInt(String(document.getElementById("tmScorePill").textContent || "0").replace(/[^0-9]/g, ""), 10) || 0;
    const safeDisplayScore = Math.max(prevShownScore, Number(st.score || 0));
    document.getElementById("tmScorePill").textContent = `🪙 ${safeDisplayScore.toLocaleString("en-US")}`;
    document.getElementById("tmMultPill").textContent = `×${st.riskMultiplier.toFixed(2)}`;
    renderMiniMap(st.floor);

    const ov = document.getElementById("moaathTowerOverlay");
    if (ov && st.bossTheme?.bgTop && st.bossTheme?.bgBot) {
      ov.style.background = `radial-gradient(circle at 50% 18%, ${st.bossTheme.bgBot} 0%, ${st.bossTheme.bgTop} 70%, #050811 100%)`;
    }

    const stage = document.getElementById("tmStage");
    const isSup = Boolean(st.bossTheme && st.bossTheme.isSupreme);
    stage.classList.toggle("is-boss", !!st.isBossFloor);
    stage.classList.toggle("is-supreme-boss851", isSup);
    const isBossRage320 = Boolean(st.isBossFloor && st.guardianMaxHp > 0 && (st.guardianHp / st.guardianMaxHp) <= 0.35);
    stage.classList.toggle("is-boss-rage320", isBossRage320);
    const hasEmMark341 = Number(st.emeraldMarkLeftSec || 0) > 0;
    stage.classList.toggle("is-emerald-marked341", hasEmMark341);
    const hpWrap341 = stage.querySelector(".tm-hp-wrap");
    if (hpWrap341) hpWrap341.classList.toggle("is-emerald-marked341", hasEmMark341);
    if (ov) ov.classList.toggle("is-clutch341", Number(st.clutchSlowLeftSec || 0) > 0);
    if (window.TowerPixiBoard99 && typeof window.TowerPixiBoard99.setHighlightType === "function") {
      const hlWeak = (st.isBossFloor && Number(st.bossAttackCooldownSec || 99) <= 4.5 && st.bossWeakness && st.bossWeakness.type) ? st.bossWeakness.type : "";
      window.TowerPixiBoard99.setHighlightType(hlWeak);
    }

    const hpPct = Math.max(0, Math.min(100, (st.guardianHp / Math.max(1, st.guardianMaxHp)) * 100));
    const hpFillEl = document.getElementById("tmHpFill");
    const hpTrailEl = document.getElementById("tmHpTrail");
    if (hpFillEl) hpFillEl.style.width = `${hpPct}%`;
    if (hpTrailEl) hpTrailEl.style.width = `${hpPct}%`;
    document.getElementById("tmHpText").textContent = `${st.guardianHp} / ${st.guardianMaxHp}`;

    document.getElementById("tmBossTitle").textContent = st.isBossFloor ? `👑 ${st.bossTheme?.name || "زعيم البرج"}` : `حارس الطابق ${st.floor}`;
    document.getElementById("tmBossTag").textContent = (st.bossTheme && st.bossTheme.tag)
      ? st.bossTheme.tag
      : (st.isBossFloor ? "زعيم البرج" : `المستوى ${st.floor}`);
    if (st.isTurnBased && st.bossTheme && st.bossTheme.bgImg) {
      const bgCss = `url("${st.bossTheme.bgImg}")`;
      if (stage.style.backgroundImage !== bgCss) stage.style.backgroundImage = bgCss;
    } else if (stage.style.backgroundImage) {
      stage.style.backgroundImage = "";
    }
    if (st.bossTheme?.src) {
      const bImg = document.getElementById("tmBossImg");
      if (bImg.getAttribute("src") !== st.bossTheme.src) {
        const fbSrc = st.bossTheme.fallbackSrc || "./assets/tower_match/boss_1_gate.png";
        bImg.onerror = () => { bImg.onerror = null; bImg.src = fbSrc; };
        bImg.src = st.bossTheme.src;
      }
    }

    const buffs = [];
    if (st.isTurnBased) {
      if (st.sovereignArmor) buffs.push(`👑 +${st.sovereignArmor.req} (-${st.sovereignArmor.penPct}%)`);
      if (st.clutchSlowLeftSec > 0) buffs.push(`⚡ رمق أخير!`);
      if (st.emeraldMarkTurns > 0) buffs.push(`💚 +25% (${st.emeraldMarkTurns})`);
      if (st.isBossFloor && st.bossWeakness) buffs.push(`🎯 ${st.bossWeakness.icon || "⚡"} +35%`);
      if (Array.isArray(st.activeBlessings) && st.activeBlessings.length && window.AnvilRoguelikeBlessingsV3) {
        const cm = window.AnvilRoguelikeBlessingsV3.CATEGORY_META || {};
        const bm = window.AnvilRoguelikeBlessingsV3.BLESSING_MAP || {};
        const iconsStr = st.activeBlessings.slice(0, 3).map((bid) => (bm[bid] && cm[bm[bid].cat] && cm[bm[bid].cat].icon) || "✨").join("");
        buffs.push(`✨${st.activeBlessings.length} ${iconsStr}`);
      }
    } else {
      if (st.sovereignArmor) buffs.push(`👑 درع السيادة (-${st.sovereignArmor.penPct}% • مطلوب +${st.sovereignArmor.req})`);
      if (st.clutchSlowLeftSec > 0) buffs.push(`⚡ الرمق الأخير!`);
      if (st.emeraldMarkLeftSec > 0) buffs.push(`💚 +25% (${Math.ceil(st.emeraldMarkLeftSec)}ث)`);
      if (st.isBossFloor && st.bossWeakness && st.bossWeakness.label) buffs.push(`🎯 ${st.bossWeakness.label}`);
      if (st.mode === "practice") buffs.push("🎓 تدريب مجاني");
    }
    if (st.mode === "daily_boss") buffs.push("📅 الزعيم اليومي");
    if (st.overforgeLeftSec > 0) buffs.push(`🔥 صهر فائق +3 (${Math.ceil(st.overforgeLeftSec)}ث)`);
    if (st.goldenSurgeLeftSec > 0) buffs.push(`⚡ اندفاع ×1.5 (${Math.ceil(st.goldenSurgeLeftSec)}ث)`);
    if (ov) {
      ov.classList.toggle("is-overforge-active", Number(st.overforgeLeftSec || 0) > 0);
      ov.classList.toggle("is-golden-surge-active", Number(st.goldenSurgeLeftSec || 0) > 0);
    }
    if (st.mode === "hardcore") buffs.push("💀 النخبة الصعب");
    if (st.feverTier === 2) buffs.push(`💥 انفجار أقصى ×2.0 (${st.feverLeftSec}ث)`);
    else if (st.feverTier === 1) buffs.push(`🔥 حماس ذهبي ×1.5 (${st.feverLeftSec}ث)`);
    if (st.freezeLeftSec > 0) buffs.push(`❄️ مجمد (${st.freezeLeftSec}ث)`);
    if (st.supremePhase === 2) buffs.push(`🔥 غضب المطلق: ${st.supremeRatePct || 1}%`);
    else if (st.supremePhase === 1) buffs.push(`👑 الحارس المطلق: ${st.supremeRatePct || 20}%`);
    if (st.globalScoreBoostPct > 0 && st.supremePhase === 0) buffs.push(`🚀 نقاط +${st.globalScoreBoostPct}%`);
    if (st.floorModifier) buffs.push(st.floorModifier.label);
    if (st.miniObjective && !st.miniObjective.done) buffs.push(`🎯 ${st.miniObjective.label} (${st.miniObjective.progress}/${st.miniObjective.target})`);
    const synChips = [];
    if (st.activeSynergies?.sword) synChips.push("✨ تآزر السيوف");
    if (st.activeSynergies?.clock) synChips.push("✨ تآزر الزمن");
    if (st.activeSynergies?.skill) synChips.push("✨ تآزر المهارة");
    const nextBuffsHtml310 =
      buffs.map((b) => `<span class="tm-buff-chip">${b}</span>`).join("") +
      synChips.map((s) => `<span class="tm-buff-chip is-synergy88">${s}</span>`).join("");
    if (nextBuffsHtml310 !== window.__TM_LAST_BUFFS_HTML_310__) {
      window.__TM_LAST_BUFFS_HTML_310__ = nextBuffsHtml310;
      const brEl = document.getElementById("tmBuffsRow");
      if (brEl) brEl.innerHTML = nextBuffsHtml310;
    }

    const ghostBar = document.getElementById("tmGhostBar");
    const recVal103 = Math.max(
      Number(st.globalRecordScore || 0),
      Number(st.opponentTargetScore || 0),
      Number(window.ArenaApp?.profile?.records?.tower_match?.currentRecord || 0)
    );
    const hasWeeklyRivals91 = Boolean(
      window.ArenaApp &&
      window.ArenaApp._activeArenaMode85 === "weekly" &&
      Array.isArray(window.__WEEKLY_RIVALS_90__) &&
      window.__WEEKLY_RIVALS_90__.length > 0 &&
      window.ArenaCompetitive90 &&
      typeof window.ArenaCompetitive90.syncLiveRival === "function"
    );
    if (hasWeeklyRivals91) {
      ghostBar.style.display = "flex";
      window.ArenaCompetitive90.syncLiveRival(st.score);
      if (recVal103 > 0) {
        const stEl = document.getElementById("tmGhostStatus");
        if (stEl && !stEl.textContent.includes("👑")) {
          stEl.textContent += ` • 👑 ${recVal103.toLocaleString("en-US")}`;
        }
      }
    } else if (window.__MOAATH_EXTRACTION_ACTIVE__) {
      if (ghostBar && ghostBar.style.display !== "none") ghostBar.style.display = "none";
    } else {
      ghostBar.style.display = "flex";
      const lbl = document.getElementById("tmGhostLabel85");
      if (lbl) lbl.textContent = st.supremePhase === 2 ? `🔥 غضب المطلق (${st.supremeRatePct || 1}%) • 👑 القياسي:` : (st.supremePhase === 1 ? `👑 الحارس المطلق (${st.supremeRatePct || 20}%) • القياسي:` : "👑 الرقم القياسي:");
      document.getElementById("tmGhostTarget").textContent = recVal103 > 0 ? recVal103.toLocaleString("en-US") : "—";
      if (recVal103 > 0) {
        const diff = st.score - recVal103;
        document.getElementById("tmGhostStatus").textContent = diff >= 0 ? `🔥 كسرته +${diff.toLocaleString("en-US")}` : `⚔️ متبقٍ ${Math.abs(diff).toLocaleString("en-US")}`;
      } else {
        document.getElementById("tmGhostStatus").textContent = `🪙 ${st.score.toLocaleString("en-US")}`;
      }
    }

    // v4.0.0: Render Turn-Based Moves Bar + Boss Turn Counter + 6-Column Weakness Lanes + 3-Hero Squad Bar
    if (st.isTurnBased) {
      const mFill = document.getElementById("tmTimerFill");
      const mLbl = document.getElementById("tmTimerLabel");
      const mLeft = Number(st.movesLeft || 0);
      const mMax = Math.max(1, Number(st.maxMoves || 22));
      if (mFill && mLbl) {
        mFill.style.width = `${Math.max(0, Math.min(100, (mLeft / mMax) * 100))}%`;
        mFill.classList.toggle("is-warn", mLeft <= 3);
        mFill.classList.remove("is-frozen");
        mLbl.textContent = mLeft <= 3
          ? `⚠️ حركات متبقية: ${mLeft} / ${mMax} (خطر!)`
          : `♟️ حركات تكتيكية: ${mLeft} / ${mMax}`;
      }
      const atkBar4 = document.getElementById("tmBossAtkBar");
      const atkFill4 = document.getElementById("tmBossAtkFill");
      const atkTxt4 = document.getElementById("tmBossAtkTxt94");
      if (atkBar4 && atkFill4) {
        atkBar4.style.display = st.isBossFloor ? "block" : "none";
        if (atkTxt4) atkTxt4.style.display = st.isBossFloor ? "inline-block" : "none";
        if (st.isBossFloor) {
          const bM = Math.max(1, Number(st.bossAttackMaxMoves || 3));
          const bL = Math.max(0, Number(st.bossAttackMovesLeft || 0));
          const inWindup4 = bL <= 1;
          atkFill4.style.width = `${Math.max(0, Math.min(100, ((bM - bL) / bM) * 100))}%`;
          atkFill4.classList.toggle("is-danger", inWindup4);
          if (atkTxt4) {
            atkTxt4.classList.toggle("is-stun-window94", inWindup4);
            atkTxt4.textContent = inWindup4 ? `⚡ يهجم التالية! 4+ / عمود` : `⚔️ هجمة بعد ${bL} حركات`;
          }
          if (window.TowerPixiBoard99 && typeof window.TowerPixiBoard99.setHighlightType === "function") {
            const wt4 = (inWindup4 && st.bossWeakness && st.bossWeakness.type) ? st.bossWeakness.type : "";
            window.TowerPixiBoard99.setHighlightType(wt4);
          }
        } else if (window.TowerPixiBoard99 && typeof window.TowerPixiBoard99.setHighlightType === "function") {
          window.TowerPixiBoard99.setHighlightType("");
        }
      }
      const lanesHost = document.getElementById("tmColLanes400");
      if (lanesHost) {
        const wSet = new Set(Array.isArray(st.weakCols) ? st.weakCols : []);
        lanesHost.querySelectorAll(".tm-col-lane400").forEach((el) => {
          const ci = Number(el.getAttribute("data-col"));
          const isW = wSet.has(ci);
          el.classList.toggle("is-weak400", isW);
          el.textContent = isW ? "🎯+35%" : "•";
        });
      }
      const sqHost = document.getElementById("tmSquadBar400");
      if (sqHost && Array.isArray(st.squadHeroes) && st.squadHeroes.length === 3) {
        const sqSig = st.squadHeroes.map((h) => `${h.id}:${h.prog}/${h.req}`).join("|");
        if (sqSig !== window.__TM_LAST_SQUAD_SIG400__) {
          window.__TM_LAST_SQUAD_SIG400__ = sqSig;
          sqHost.innerHTML = st.squadHeroes.map((h) => {
            const rdy = h.pct >= 100;
            const av = (window.ArenaVoice && window.ArenaVoice.getCharImgUrl) ? window.ArenaVoice.getCharImgUrl(h.id) : `./assets/chars/${h.id}.webp`;
            return `<button type="button" class="tm-sq-btn400 ${rdy ? "is-ready400" : ""}" data-sq-slot="${h.slot}" style="--sq-c:${h.manaColor};">
              <img src="${av}" alt="${h.name}" onerror="this.src='./assets/chars/hero_kael.webp'" />
              <div class="tm-sq-meta400">
                <div class="tm-sq-nm400">${rdy ? `⚡ ${h.skillName}!` : h.name}</div>
                <div class="tm-sq-sub400">${h.manaLabel} ${h.prog}/${h.req}</div>
                <div class="tm-sq-bar400"><div class="tm-sq-fill400" style="width:${h.pct}%;"></div></div>
              </div>
            </button>`;
          }).join("");
          sqHost.querySelectorAll(".tm-sq-btn400").forEach((btn) => {
            btn.onclick = () => {
              const sIdx = Number(btn.getAttribute("data-sq-slot") || 0);
              if (engine && !isAnimating && typeof engine.activateSquadHero === "function") {
                engine.activateSquadHero(sIdx);
              }
            };
          });
        }
      }
    }

    const skBtn = document.getElementById("tmSkillBtn");
    const ready = st.skillCharge >= 100;
    skBtn.classList.toggle("is-ready", ready);
    document.getElementById("tmSkillFill").style.width = `${st.skillCharge}%`;
    const cProg = Number(st.skillCubesProgress || 0);
    const cReq = Math.max(1, Number(st.skillCubesRequired || 30));
    const useNum = Number(st.skillUsesThisRun || 0) + 1;
    document.getElementById("tmSkillTxt").textContent = ready
      ? `⚡ فعّل «${st.persona?.skillName || "المهارة"}» الآن!`
      : `⭐ ${st.persona?.skillName || "المهارة"}: ${cProg}/${cReq} مكعب (#${useNum})`;

    const bkBtn = document.getElementById("tmBookSkillBtn92");
    if (bkBtn) {
      const hasBk = Boolean(st.equippedSkillId);
      bkBtn.classList.toggle("is-shown92", hasBk);
      if (hasBk) {
        bkBtn.disabled = Boolean(st.bookSkillUsed);
        if (window.TowerVisualBlessings101 && typeof window.TowerVisualBlessings101.renderSpellbookButton === "function") {
          window.TowerVisualBlessings101.renderSpellbookButton(bkBtn, st.equippedSkillId, st.equippedSkillName || "مهارة الكتاب", Boolean(st.bookSkillUsed), Boolean(st.isBossFloor));
        } else {
          bkBtn.textContent = st.bookSkillUsed ? "✅ استُخدمت" : `📖 ${st.equippedSkillName || "مهارة الكتاب"}`;
        }
      }
    }
    const shBtn = document.getElementById("tmShuffleBtn");
    shBtn.disabled = st.emergencyShufflesLeft <= 0;
    shBtn.textContent = `🔀 خلط (${st.emergencyShufflesLeft})`;

    updateTimerBar(st.timeLeftSec, st.maxTimeSec, st.freezeLeftSec, st.feverTier, st.isBossFloor, st.bossAttackCooldownSec, st.bossAttackMaxSec);
  }

  function updateTimerBar(timeLeftSec, maxTimeSec, freezeLeftSec, feverTier = 0, isBoss = false, bossCd = 12, bossMax = 12, graceActive = false) {
    const ov = document.getElementById("moaathTowerOverlay");
    if (ov) {
      ov.classList.toggle("is-fever", feverTier === 1);
      ov.classList.toggle("is-overdrive", feverTier === 2);
    }
    if (engine && engine.isTurnBased) return;
    const fill = document.getElementById("tmTimerFill");
    const lbl = document.getElementById("tmTimerLabel");
    if (ov) {
      const warn7 = freezeLeftSec <= 0 && timeLeftSec <= 7 && timeLeftSec > 0;
      const crit3 = warn7 && timeLeftSec <= 3;
      ov.classList.toggle("is-last-stand", crit3);
      const vig89 = document.getElementById("tm89UrgencyVignette");
      if (vig89) {
        vig89.classList.toggle("is-warn7", warn7 && !crit3);
        vig89.classList.toggle("is-crit3", crit3);
      }
    }
    if (fill && lbl) {
      const pct = Math.max(0, Math.min(100, (timeLeftSec / Math.max(1, maxTimeSec)) * 100));
      fill.style.width = `${pct}%`;
      fill.classList.toggle("is-frozen", freezeLeftSec > 0);
      fill.classList.toggle("is-warn", freezeLeftSec <= 0 && timeLeftSec <= 7);
      if (ov) ov.classList.toggle("is-grace-active87", Boolean(graceActive));
      lbl.textContent = graceActive
        ? "⏳ الفرصة الأخيرة... اكتمال الكومبو!"
        : (freezeLeftSec > 0
          ? `❄️ مجمد (${freezeLeftSec.toFixed(1)}ث) — ⏱️ ${timeLeftSec.toFixed(1)}ث`
          : `⏱️ ${timeLeftSec.toFixed(1)} ثانية`);
    }
    const atkBar = document.getElementById("tmBossAtkBar");
    const atkFill = document.getElementById("tmBossAtkFill");
    const atkTxt = document.getElementById("tmBossAtkTxt94");
    if (atkBar && atkFill) {
      atkBar.style.display = isBoss ? "block" : "none";
      if (atkTxt) atkTxt.style.display = isBoss ? "inline-block" : "none";
      if (isBoss) {
        const chargePct = Math.max(0, Math.min(100, ((bossMax - bossCd) / Math.max(1, bossMax)) * 100));
        atkFill.style.width = `${chargePct}%`;
        const inStunWin = bossCd <= 4.5;
        atkFill.classList.toggle("is-danger", inStunWin);
        if (atkTxt) {
          const secsLeft = Math.max(1, Math.ceil(bossCd));
          atkTxt.classList.toggle("is-stun-window94", inStunWin);
          atkTxt.textContent = inStunWin
            ? `⚡ ${secsLeft}ث! 4+ / خارقة / ضعف×2`
            : `⚔️ هجمة: ${secsLeft}ث`;
        }
        if (window.TowerPixiBoard99 && typeof window.TowerPixiBoard99.setHighlightType === "function") {
          const wt = (inStunWin && engine && engine.bossWeakness && engine.bossWeakness.type) ? engine.bossWeakness.type : "";
          window.TowerPixiBoard99.setHighlightType(wt);
        }
      } else if (window.TowerPixiBoard99 && typeof window.TowerPixiBoard99.setHighlightType === "function") {
        window.TowerPixiBoard99.setHighlightType("");
      }
    }
  }

  function bindBoardInput() {
    const boardEl = document.getElementById("tmBoard");
    if (!boardEl) return;
    const getTile = (ev) => {
      // v100.2: حساب الخانة (r, c) هندسياً من إحداثيات اللمس لمطابقة رقعة PixiJS بنسبة 100%
      if (cachedMetrics.cellW > 0 && cachedMetrics.cols > 0 && cachedMetrics.rows > 0) {
        const rect = boardEl.getBoundingClientRect();
        const lx = ev.clientX - rect.left;
        const ly = ev.clientY - rect.top;
        if (lx >= 0 && ly >= 0 && lx <= rect.width && ly <= rect.height) {
          const step = cachedMetrics.cellW + cachedMetrics.gap;
          const c = Math.max(0, Math.min(cachedMetrics.cols - 1, Math.floor(lx / step)));
          const r = Math.max(0, Math.min(cachedMetrics.rows - 1, Math.floor(ly / step)));
          const el = boardEl.querySelector(`.tm-tile[data-r="${r}"][data-c="${c}"]`) || ev.target.closest(".tm-tile");
          return { el, r, c };
        }
      }
      const t = ev.target.closest(".tm-tile");
      return t ? { el: t, r: parseInt(t.dataset.r, 10), c: parseInt(t.dataset.c, 10) } : null;
    };

    let dragHaloTargetEl89 = null;
    const clearDragHalo89 = () => {
      if (pointerStart && pointerStart.el) {
        pointerStart.el.classList.remove("is-dragging", "is-drag-source89");
      }
      if (dragHaloTargetEl89) {
        dragHaloTargetEl89.classList.remove("is-drag-target89");
        dragHaloTargetEl89 = null;
      }
      if (window.TowerPixiBoard99) window.TowerPixiBoard99.setDragState(null);
    };

    boardEl.addEventListener("pointerdown", (ev) => {
      if (!engine || engine.status !== "playing") return;
      const cell = getTile(ev);
      if (!cell) return;
      clearDragHalo89();
      pointerStart = { ...cell, x: ev.clientX, y: ev.clientY, swiped: false };
      if (pointerStart.el) pointerStart.el.classList.add("is-drag-source89");
    });

    boardEl.addEventListener("pointermove", (ev) => {
      if (!pointerStart || pointerStart.swiped || !engine || engine.status !== "playing") return;
      const dx = ev.clientX - pointerStart.x, dy = ev.clientY - pointerStart.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 3 && dist < 17 && !isAnimating) {
        const clampX = Math.max(-12, Math.min(12, dx));
        const clampY = Math.max(-12, Math.min(12, dy));
        const step = cachedMetrics.cellW + cachedMetrics.gap;
        if (pointerStart.el) {
          pointerStart.el.classList.add("is-dragging", "is-drag-source89");
          pointerStart.el.style.transform = `translate3d(${pointerStart.c * step + clampX}px, ${pointerStart.r * step + clampY}px, 0) scale(1.06)`;
        }

        let tr = pointerStart.r, tc = pointerStart.c;
        if (Math.abs(dx) > Math.abs(dy)) tc += dx > 0 ? 1 : -1;
        else tr += dy > 0 ? 1 : -1;
        const nextTarget = boardEl.querySelector(`.tm-tile[data-r="${tr}"][data-c="${tc}"]`);
        if (nextTarget !== dragHaloTargetEl89) {
          if (dragHaloTargetEl89) dragHaloTargetEl89.classList.remove("is-drag-target89");
          dragHaloTargetEl89 = nextTarget || null;
          if (dragHaloTargetEl89) dragHaloTargetEl89.classList.add("is-drag-target89");
        }
        if (window.TowerPixiBoard99) {
          window.TowerPixiBoard99.setDragState({
            uid: pointerStart.el ? pointerStart.el.dataset.uid : "",
            r: pointerStart.r,
            c: pointerStart.c,
            dx: clampX,
            dy: clampY,
            tr: nextTarget ? tr : null,
            tc: nextTarget ? tc : null
          });
        }
      }

      if (dist < 16) return;
      clearDragHalo89();
      pointerStart.swiped = true;
      let nr = pointerStart.r, nc = pointerStart.c;
      if (Math.abs(dx) > Math.abs(dy)) nc += dx > 0 ? 1 : -1;
      else nr += dy > 0 ? 1 : -1;

      selectedCell = null; hintPair = null;
      if (window.TowerPixiVfx100 && typeof window.TowerPixiVfx100.spawnSlashTrail === "function") {
        window.TowerPixiVfx100.spawnSlashTrail(pointerStart.r, pointerStart.c, nr, nc);
      }
      if (isAnimating) {
        bufferedMove = { r1: pointerStart.r, c1: pointerStart.c, r2: nr, c2: nc, queuedAt: (typeof performance !== "undefined" ? performance.now() : Date.now()) };
      } else {
        engine.performSwap(pointerStart.r, pointerStart.c, nr, nc);
      }
      resetIdleHintTimer();
    });

    boardEl.addEventListener("pointercancel", () => { clearDragHalo89(); pointerStart = null; });
    boardEl.addEventListener("pointerup", () => {
      if (!pointerStart) return;
      clearDragHalo89();
      const wasSwiped = pointerStart.swiped;
      const startCell = { r: pointerStart.r, c: pointerStart.c };
      pointerStart = null;
      if (wasSwiped || !engine || engine.status !== "playing") return;
      if (isAnimating) {
        if (selectedCell && engine.board && engine.board.isAdjacent(selectedCell.r, selectedCell.c, startCell.r, startCell.c)) {
          bufferedMove = { r1: selectedCell.r, c1: selectedCell.c, r2: startCell.r, c2: startCell.c, queuedAt: (typeof performance !== "undefined" ? performance.now() : Date.now()) };
          selectedCell = null;
        }
        return;
      }

      if (!selectedCell) {
        selectedCell = startCell;
        renderBoard(engine.board.getSnapshot(), false);
        return;
      }
      if (selectedCell.r === startCell.r && selectedCell.c === startCell.c) {
        const tappedTile = engine.board.grid[startCell.r]?.[startCell.c];
        selectedCell = null;
        if (tappedTile && tappedTile.special && tappedTile.locked === 0) {
          hintPair = null;
          engine.triggerSpecialTile(startCell.r, startCell.c);
          resetIdleHintTimer();
          return;
        }
        renderBoard(engine.board.getSnapshot(), false);
        return;
      }
      if (engine.board.isAdjacent(selectedCell.r, selectedCell.c, startCell.r, startCell.c)) {
        const prev = selectedCell;
        selectedCell = null; hintPair = null;
        engine.performSwap(prev.r, prev.c, startCell.r, startCell.c);
        resetIdleHintTimer();
      } else {
        selectedCell = startCell;
        renderBoard(engine.board.getSnapshot(), false);
      }
    });
  }


  // v2.8.0 (P2-3): Adaptive Guard — monitors real-time rAF FPS and auto-enables lite-fx on low-end / throttled devices
  const AdaptiveGuard280 = {
    rafId: null,
    frames: 0,
    windowStart: 0,
    lowStreak: 0,
    highStreak: 0,
    autoLiteOn: false,
    notified: false,
    start() {
      this.stop();
      this.frames = 0;
      this.lowStreak = 0;
      this.highStreak = 0;
      this.windowStart = (typeof performance !== "undefined" ? performance.now() : Date.now());
      const tick = (now) => {
        if (!engine || engine.status === "ended") { this.stop(); return; }
        this.frames++;
        const dt = now - this.windowStart;
        if (dt >= 1000) {
          const fps = (this.frames * 1000) / dt;
          this.frames = 0;
          this.windowStart = now;
          if (engine.status === "playing") {
            if (fps < 40) {
              this.lowStreak++;
              this.highStreak = 0;
              if (this.lowStreak >= 2 && !document.body.classList.contains("lite-fx")) {
                document.body.classList.add("lite-fx");
                this.autoLiteOn = true;
                if (!this.notified) {
                  this.notified = true;
                  if (window.ArenaApp && typeof window.ArenaApp.toast === "function") {
                    window.ArenaApp.toast("⚡ حارس الإطارات التلقائي: تم تفعيل الوضع السلس لحماية 60 FPS!", false);
                  }
                }
              }
            } else if (fps >= 52 && this.autoLiteOn) {
              this.highStreak++;
              this.lowStreak = 0;
              if (this.highStreak >= 4) {
                document.body.classList.remove("lite-fx");
                this.autoLiteOn = false;
              }
            } else {
              this.lowStreak = Math.max(0, this.lowStreak - 1);
            }
          }
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    },
    stop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }
  };

  function closeUI() {
    AdaptiveGuard280.stop();
    clearTimeout(idleHintTimer);
    idleHintTimer = null;
    cancelMoveSteps942();
    if (window.TowerVisualBlessings101) window.TowerVisualBlessings101.reset();
    if (window.TowerPixiBoard99) window.TowerPixiBoard99.detach();
    document.body.classList.remove("in-tower-play942");
    SFX.stopBeat();
    isAnimating = false;
    bufferedMove = null;
    selectedCell = null;
    hintPair = null;
    pointerStart = null;
    tileDomMap.clear();
    const boardEl = document.getElementById("tmBoard");
    if (boardEl) boardEl.innerHTML = "";
    if (engine) { engine.destroy(); engine = null; }
    const ov = document.getElementById("moaathTowerOverlay");
    if (ov) {
      ov.style.display = "none";
      document.getElementById("tmStage")?.classList.remove("is-supreme-boss851");
      document.getElementById("tm89UrgencyVignette")?.classList.remove("is-warn7", "is-crit3");
      ov.classList.remove("is-fever", "is-overdrive", "is-last-stand", "supreme-overlord-active82",
        "floor-theme-ice82", "floor-theme-inferno82", "floor-theme-cosmic82", "floor-theme-royal82");
    }
  }

  function launch(options = {}) {
    if (!window.MoaathTowerEngine || !window.MoaathTowerBoard) {
      if (window.ArenaApp && typeof window.ArenaApp.toast === "function") {
        window.ArenaApp.toast("⚠️ جاري تحديث ملفات البرج، أعد المحاولة بعد لحظة.", true);
      }
      return;
    }

    const ov = ensureDOM();
    cancelMoveSteps942();
    document.body.classList.add("in-tower-play942");
    ov.style.zIndex = "99990";
    ov.style.display = "flex";
    if (window.TowerPixiBoard99) {
      window.TowerPixiBoard99.attach(document.querySelector(".tm-board-box"));
      if (typeof window.TowerPixiBoard99.setLiveBoardGetter === "function") {
        window.TowerPixiBoard99.setLiveBoardGetter(() => (engine && engine.board && !isAnimating && engine.status === "playing" ? engine.board.grid : null));
      }
    }
    ["tmBossModal", "tmEndModal", "tmQuestsModal", "tmPauseModal", "tmRetreatConfirmModal85"].forEach((id) => {
      const el = document.getElementById(id); if (el) el.style.display = "none";
    });
    const gLbl85 = document.getElementById("tmGhostLabel85");
    if (gLbl85) {
      if (options.arenaMode === "weekly") gLbl85.textContent = "🏆 هدف متصدر الأسبوع:";
      else if (options.arenaMode === "record") gLbl85.textContent = "👑 هدف الرقم القياسي:";
      else gLbl85.textContent = "👻 هدف المنافس:";
    }

    clearTimeout(animWatchdogTimer);
    tileDomMap.clear();
    document.getElementById("tmBoard").innerHTML = "";
    const scPill = document.getElementById("tmScorePill");
    if (scPill) scPill.textContent = "🪙 0";
    onCompleteCb = typeof options.onComplete === "function" ? options.onComplete : null;
    selectedCell = null; hintPair = null; lastWarnSec = -1; isAnimating = false; bufferedMove = null;

    if (engine) engine.destroy();
    const applyTowerVisualTheme270 = (tId, flNum) => {
      const ovEl = document.getElementById("moaathTowerOverlay");
      if (!ovEl) return;
      ovEl.classList.remove("tower-theme-flame", "tower-theme-frost", "tower-theme-storm", "tower-theme-eclipse", "tower-theme-omega",
        "century-tier-1", "century-tier-2", "century-tier-3", "century-tier-4", "century-tier-5");
      const mapT = {
        tower_flame_ash: "tower-theme-flame",
        tower_frost_storm: "tower-theme-frost",
        tower_roots_venom: "tower-theme-storm",
        tower_plague_roots: "tower-theme-storm",
        tower_dawn_eclipse: "tower-theme-eclipse",
        tower_four_legends: "tower-theme-omega"
      };
      if (tId && mapT[tId]) ovEl.classList.add(mapT[tId]);
      const cTier = Math.min(5, Math.floor(Math.max(0, Number(flNum || 1)) / 100));
      if (cTier >= 1) ovEl.classList.add(`century-tier-${cTier}`);
    };
    applyTowerVisualTheme270(options.towerId || window.__ACTIVE_EXTRACTION_TOWER_ID__, options.startFloor || 1);

    engine = new window.MoaathTowerEngine.TowerEngine({
      mode: options.mode || "record",
      rows: options.rows || 8,
      cols: options.cols || 6,
      seed: options.seed,
      sessionId: options.sessionId || null,
      towerId: options.towerId || window.__ACTIVE_EXTRACTION_TOWER_ID__ || "tower_flame_ash",
      extractionCombat: options.extractionCombat || window.__ACTIVE_EXTRACTION_COMBAT__ || null,
      personaId: (window.normalizeAnvilHeroId ? window.normalizeAnvilHeroId(options.personaId) : (options.personaId || "hero_kael")),
      activeItem: options.activeItem || null,
      equippedSkillId: options.equippedSkillId || (window.ArenaApp && window.ArenaApp.profile && window.ArenaApp.profile.equippedSkillId) || "",
      equippedSkillName: options.equippedSkillName || "",
      opponentTargetScore: options.opponentTargetScore || 0,
      globalRecordScore: options.globalRecordScore || options.opponentTargetScore || 0,
      arenaMode: options.arenaMode || options.mode || "record",
      scoreBoostPct: Number(options.scoreBoostPct || 0),
      supremeConfig: options.supremeConfig || null
    });

    refreshCachedMetrics(engine.board.cols, engine.board.rows);
    requestAnimationFrame(() => {
      if (engine && engine.board) {
        refreshCachedMetrics(engine.board.cols, engine.board.rows);
        renderBoard(engine.board.getSnapshot(), false);
      }
    });

    const pId = engine.personaId;
    const heroImg = document.getElementById("tmHeroImg");
    const primaryHeroSrc = (window.ArenaVoice && typeof window.ArenaVoice.getCharImgUrl === "function")
      ? window.ArenaVoice.getCharImgUrl(pId)
      : (CHAR_IMG_MAP[pId] || `./assets/chars/${pId}.jpg`);
    heroImg.dataset.triedRoot103 = "";
    heroImg.src = primaryHeroSrc;
    heroImg.onerror = () => {
      if (!heroImg.dataset.triedRoot103) {
        heroImg.dataset.triedRoot103 = "1";
        const fileMatch = primaryHeroSrc.match(/([^\/]+\.jpg)/);
        if (fileMatch) { heroImg.src = `./${fileMatch[1]}`; return; }
      }
      heroImg.onerror = null;
      heroImg.src = (window.ArenaVoice && window.ArenaVoice.getCharFallbackSvg) ? window.ArenaVoice.getCharFallbackSvg(pId) : "./assets/chars/buddy.jpg";
    };
    heroImg.style.cursor = "pointer";
    heroImg.onclick = () => {
      if (engine && !isAnimating && engine.skillCharge >= 100) engine.activateSkill();
    };
    document.getElementById("tmHeroName").textContent = engine.persona.name;

    engine.on("tick", (t) => updateTimerBar(t.timeLeftSec, t.maxTimeSec, t.freezeLeftSec, t.feverTier, t.isBossFloor, t.bossAttackCooldownSec, t.bossAttackMaxSec, t.graceActive));
    engine.on("bookSkillUsed", (bk) => {
      cancelMoveSteps942();
      SFX.special(); triggerShockwave();
      spawnFloatText(`📖 -${bk.directDmg} ⚔️`, "#c084fc");
      if (window.ArenaVfxPro81) window.ArenaVfxPro81.orbToBoss();
      if (window.ArenaVoice && engine) window.ArenaVoice.speak(engine.personaId, "start");
      renderBoard(bk.boardAfter, true); updateHUD(bk.state);
    });
    engine.on("tickingBombExploded", (tb) => {
      SFX.invalid(); triggerShockwave();
      spawnFloatText(`💥 انفجرت قنبلة موقوتة! -${tb.lostSec}ث`, "#ef4444");
      if (tb.boardAfter) renderBoard(tb.boardAfter, false);
      if (tb.state) updateHUD(tb.state);
    });
    engine.on("timeWarning", ({ timeLeftSec }) => {
      const s = Math.ceil(timeLeftSec);
      if (s !== lastWarnSec && s > 0) { lastWarnSec = s; SFX.heartbeat(); }
    });
    engine.on("invalidSwap", (inv) => {
      SFX.invalid();
      if (window.TowerPixiBoard99) window.TowerPixiBoard99.triggerInvalidBounce(inv);
      if (navigator.vibrate) { try { navigator.vibrate(25); } catch (_) {} }
      const boardEl = document.getElementById("tmBoard");
      if (boardEl && inv) {
        const el1 = boardEl.querySelector(`.tm-tile[data-r="${inv.r1}"][data-c="${inv.c1}"]`);
        const el2 = boardEl.querySelector(`.tm-tile[data-r="${inv.r2}"][data-c="${inv.c2}"]`);
        [el1, el2].forEach((el) => {
          if (!el) return;
          const dx = (inv.c2 - inv.c1) * 7 * (el === el1 ? 1 : -1);
          const dy = (inv.r2 - inv.r1) * 7 * (el === el1 ? 1 : -1);
          el.classList.add("is-invalid-shake93");
          el.style.transform = `translate3d(${(el._tx || 0) + dx}px, ${(el._ty || 0) + dy}px, 0)`;
          setTimeout(() => {
            el.classList.remove("is-invalid-shake93");
            el.style.transform = `translate3d(${el._tx || 0}px, ${el._ty || 0}px, 0)`;
          }, 145);
        });
      }
      setTimeout(() => { if (engine && engine.board) renderBoard(engine.board.getSnapshot(), false); }, 160);
    });
    engine.on("feverStart", ({ tier, mult }) => {
      SFX.fever();
      SFX.startBeat(true);
      spawnFloatText(tier === 2 ? `💥 انفجار أقصى ×${mult}!` : `🔥 حماس ذهبي ×${mult}!`, "#facc15");
    });
    engine.on("chestSpawned", (cs) => {
      spawnFloatText("🎁 صندوق غنيمة (5ث)!", "#fde047");
      renderBoard(cs.boardAfter, false);
    });
    engine.on("chestExpired", (ce) => renderBoard(ce.boardAfter, false));
    engine.on("bossAttack", (ba) => {
      cancelMoveSteps942();
      SFX.invalid(); triggerShockwave();
      spawnFloatText(ba.label, "#f87171");
      renderBoard(ba.boardAfter, false); updateHUD(ba.state);
    });
    engine.on("questDone", (qs) => qs.forEach((q) => spawnFloatText(`✅ مهمة يومية: ${q.title}`, "#4ade80")));
    engine.on("shuffled", (sh) => {
      cancelMoveSteps942();
      SFX.skill(); spawnFloatText("🔀 تم خلط اللوحة!", "#7dd3fc");
      renderBoard(sh.boardAfter, true); updateHUD(sh.state); resetIdleHintTimer();
    });

    engine.on("supremeAwaken", (sa) => {
      cancelMoveSteps942();
      if (sa && sa.state) updateHUD(sa.state);
    });
    engine.on("supremeBattleStarted", (sb) => {
      if (sb && sb.state) updateHUD(sb.state);
      resetIdleHintTimer();
    });
    engine.on("supremePhaseGateBlocked", (pg) => {
      spawnFloatText(`🛡️ درع الغضب صدّ الضربة عند ${pg.rageTriggerPct || 10}%!`, "#f43f5e");
      if (pg && pg.state) updateHUD(pg.state);
    });
    engine.on("supremeRageTriggered", (sr) => {
      cancelMoveSteps942();
      if (sr && sr.state) updateHUD(sr.state);
    });
    engine.on("supremeRageHazard", (hz) => {
      if (hz && hz.boardAfter) renderBoard(hz.boardAfter, false);
      if (hz && hz.state) updateHUD(hz.state);
      const hzLabels = { fire: "🔥 إحراق!", frost: "❄️ تجميد!", shadow: "🌑 إخفاء!", lightning: "⚡ صعق!", cosmic: "🌌 صدع كوني!" };
      spawnFloatText(hzLabels[hz.elem] || "🔥 غضب!", "#f43f5e");
    });

    engine.on("move", (mv) => {
      if (mv.totals.specialsTriggered > 0) {
        SFX.special(); triggerShockwave();
        // v2.8.5 (P0 #1): Never pause PixiJS ticker mid-cascade (prevented board blanking on x12 combos when floor/modal triggered!)
        if (mv.totals.specialComboType) {
          triggerShockwave();
        }
      }
      else SFX.match(mv.totals.maxCombo);

      const bImg = document.getElementById("tmBossImg");
      const hImg = document.getElementById("tmHeroImg");
      hImg.classList.add("is-attack"); bImg.classList.add("is-hit");
      setTimeout(() => { hImg.classList.remove("is-attack"); bImg.classList.remove("is-hit"); }, 160);

      if (mv.totals.clearedByType.sword > 0 || mv.damage >= 18) {
        launchCrossScreenBossStrike311(mv.damage, mv.isCrit, mv.bossStunned, mv.totals.maxCombo, mv.clearedCols || null);
        if (window.AnvilAudioStudio) { window.AnvilAudioStudio.playCrystalPop(mv.totals.maxCombo); window.AnvilAudioStudio.playSlashStrike(mv.isCrit); }
      }
      if (mv.totals.maxCombo >= 3) {
        const bcEl = document.getElementById("tmBigCombo310");
        if (bcEl) {
          bcEl.textContent = mv.totals.maxCombo >= 5 ? `💥 خارق ×${mv.totals.maxCombo}!` : `🔥 كومبو ×${mv.totals.maxCombo}!`;
          bcEl.classList.add("show");
          if (window.__TM_COMBO_HIDE_310__) clearTimeout(window.__TM_COMBO_HIDE_310__);
          window.__TM_COMBO_HIDE_310__ = setTimeout(() => bcEl.classList.remove("show"), 650);
        }
      }
      if (mv.totals.clearedByType.clock > 0) launchProjectile("timer", "#38bdf8");
      if (mv.totals.clearedByType.star > 0) launchProjectile("skill", "#c084fc");

      let txt = `${mv.isCrit ? '💥 CRIT! ' : ''}-${mv.damage} ⚔️`;
      if (mv.bossStunned) txt = `⚡ إذهال الزعيم! -${mv.damage}`;
      if (mv.addedSec > 0) txt += ` +${mv.addedSec}ث`;
      if (mv.chestsOpened > 0) txt += ` 🎁+250`;
      if (mv.wildcardSpawned) txt += ` 🃏 جوكر!`;
      if (mv.colWeaknessHit) txt += ` 🎯عمود+35%`;
      if (mv.emeraldMarkApplied) txt += ` 💚+25%`;
      if (mv.boltCrackedHazard) {
        txt += ` ⚡فك عائق!`;
        if (mv.boltCrackedCoord && typeof __fx311 !== "undefined") {
          const bBox341 = document.querySelector(".tm-board-box");
          if (bBox341) {
            const rB = bBox341.getBoundingClientRect();
            const colsN = (engine && engine.board && engine.board.cols) || 6;
            const rowsN = (engine && engine.board && engine.board.rows) || 8;
            const tx = rB.left + ((mv.boltCrackedCoord.c + 0.5) / colsN) * rB.width;
            const ty = rB.top + ((mv.boltCrackedCoord.r + 0.5) / rowsN) * rB.height;
            __fx311.beams.push({ x1: rB.left + rB.width * 0.5, y1: rB.top + rB.height * 0.5, x2: tx, y2: ty, color: "#38bdf8", width: 14, jagged: true, vertical: false, seed: Math.random() * 10, life: 0, maxLife: 0.34 });
            __fx311.rings.push({ x: tx, y: ty, r0: 6, r1: 42, color: "#67e8f9", lw: 4, dashed: false, life: 0, maxLife: 0.34 });
            if (!__fx311.raf) { __fx311.lastTs = 0; __fx311.raf = requestAnimationFrame(stepFxOverlay311); }
          }
        }
      }
      if (mv.specialComboLabel) {
        const bcEl341 = document.getElementById("tmBigCombo310");
        if (bcEl341) {
          bcEl341.textContent = mv.specialComboLabel;
          bcEl341.classList.add("show");
          if (window.__TM_COMBO_HIDE_310__) clearTimeout(window.__TM_COMBO_HIDE_310__);
          window.__TM_COMBO_HIDE_310__ = setTimeout(() => bcEl341.classList.remove("show"), 1100);
        }
      }
      spawnFloatText(txt, mv.bossStunned || mv.isCrit ? "#facc15" : "#fca5a5");

      if (mv.miniObjCompleted) {
        if (window.ArenaCombatPro941 && typeof window.ArenaCombatPro941.showBanner === "function") {
          window.ArenaCombatPro941.showBanner("🎯 مهمة مكتملة! +1.5ث", "emerald");
        } else {
          spawnFloatText("🎯 مهمة مكتملة! +1.5ث", "#4ade80");
        }
      }
      if (mv.totals.maxCombo >= 3 && engine.persona?.quote) {
        document.getElementById("tmComboBadge").textContent = `💬 ${engine.persona.quote}`;
      } else {
        const ptsPart = mv.gainedScore > 0 ? ` (+${mv.gainedScore})` : "";
        document.getElementById("tmComboBadge").textContent = mv.totals.maxCombo >= 2
          ? `🔥 كومبو ×${mv.totals.maxCombo}!${ptsPart}`
          : (mv.gainedScore > 0 ? `+${mv.gainedScore} نقطة` : `⚔️ ضربة ${mv.damage}`);
      }

      playMoveSteps(mv);
      updateHUD(mv.state);
    });

    engine.on("skillReady", () => { SFX.skill(); spawnFloatText("⚡ المهارة جاهزة!", "#facc15"); });
    engine.on("skillUsed", (sk) => {
      cancelMoveSteps942();
      SFX.special();
      if (sk.hint) hintPair = sk.hint;
      playHeroSkillVfx312(sk);
      if (window.ArenaVoice && engine) window.ArenaVoice.speak(engine.personaId, "start");
      renderBoard(sk.boardAfter, true); updateHUD(sk.state);
    });
    function showBossIntroModal242(fc) {
      try {
        if (!engine || !fc || !fc.isBossFloor) return;
        const overlay = document.getElementById("moaathTowerOverlay");
        if (!overlay) return;
        if (typeof engine.pauseForBossIntro === "function") engine.pauseForBossIntro();
        let modal = document.getElementById("tmBossIntroModal242");
        if (!modal) {
          modal = document.createElement("div");
          modal.id = "tmBossIntroModal242";
          modal.style.cssText = "position:fixed;inset:0;z-index:2150090;background:rgba(2,6,23,0.88);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;font-family:system-ui,sans-serif;";
          overlay.appendChild(modal);
        }
        const bt = fc.bossTheme || {};
        const acc = bt.accent || "#f59e0b";
        const bossName = bt.name || `زعيم الطابق ${fc.newFloor}`;
        const bossAb = bt.ability || "استعدّ لضربات الزعيم الخاصة واستعمل الكومبو ×3 لإذهاله!";
        const bossImg = bt.src || "./assets/tower_match/boss_1_gate.png";
        const hpVal = Number((fc.state && fc.state.guardianMaxHp) || engine.guardianMaxHp || 0).toLocaleString("en-US");
        modal.innerHTML = `
          <div style="width:100%;max-width:340px;background:linear-gradient(160deg,${bt.bgTop || "#1e1b4b"},#070b14);border:2px solid ${acc};border-radius:18px;padding:16px;text-align:center;box-shadow:0 16px 44px rgba(0,0,0,0.85);color:#f8fafc;">
            <div style="font-size:11px;font-weight:900;color:${acc};letter-spacing:0.5px;margin-bottom:6px;">⚠️ مواجهة زعيم البوابة — طابق ${fc.newFloor}</div>
            <div style="width:96px;height:96px;margin:6px auto 10px;border-radius:50%;border:2.5px solid ${acc};overflow:hidden;background:#020617;box-shadow:0 0 24px ${acc}66;">
              <img src="${bossImg}" alt="" style="width:100%;height:100%;object-fit:cover;" onerror="this.onerror=null;this.src='./assets/tower_match/boss_1_gate.png';" />
            </div>
            <div style="font-size:16px;font-weight:900;color:#fde047;margin-bottom:4px;">👑 ${esc(bossName)}</div>
            <div style="display:inline-block;padding:3px 10px;border-radius:999px;background:rgba(239,68,68,0.2);border:1px solid #ef4444;color:#fca5a5;font-size:11.5px;font-weight:900;margin-bottom:8px;">❤️ HP: ${hpVal}</div>
            <div style="font-size:11.5px;color:#cbd5e1;line-height:1.5;background:rgba(2,6,23,0.65);border:1px solid rgba(148,163,184,0.22);border-radius:10px;padding:8px;margin-bottom:10px;">${esc(bossAb)}</div>
            ${(() => {
              if (!window.__MOAATH_EXTRACTION_ACTIVE__) return "";
              const uiRef = window.MoaathExtractionTowerUI;
              const cs = uiRef && uiRef._combatState;
              const ec = (engine && typeof engine.getExtractionCombatStats === "function") ? engine.getExtractionCombatStats() : null;
              let extra = "";
              if (ec && ec.voidAegisActive) {
                extra += `<div style="margin-bottom:8px;padding:7px 9px;border-radius:10px;background:rgba(127,29,29,0.34);border:1px solid #ef4444;color:#fecaca;font-size:10.5px;font-weight:800;line-height:1.45;">☠️ درع العدم الأزلي فعّال: ضرر الأسلحة غير الخارقة مُخفّض -82% مع تجدّد صحة الحارس!</div>`;
              }
              if (ec && ec.sovereignArmorActive) {
                const penP = Math.round((1 - Number(ec.sovereignArmorMult || 0.25)) * 100);
                extra += `<div style="margin-bottom:8px;padding:7px 9px;border-radius:10px;background:rgba(127,29,29,0.42);border:1.5px solid #f43f5e;color:#fecaca;font-size:10.5px;font-weight:900;line-height:1.5;">👑 درع السيادة المطلق: هذا الزعيم يتطلب سلاح <span style="color:#fde047;">+${ec.reqWeaponLvl}</span> على الأقل!<br/>سلاحك الحالي (+${ec.effUpLvl}) يتلقّى تقليص ضرر <b>-${penP}%</b> ويتجدّد الزعيم +4% صحة كل 3 حركات!</div>`;
              }
              // v2.9.0: Weapon durability permanently removed — no durability warning needed!
              return extra;
            })()}
            <button type="button" id="tmBossIntroStartBtn242" style="width:100%;padding:11px;border:none;border-radius:12px;background:linear-gradient(135deg,#f59e0b,#dc2626);color:#fff;font-size:14px;font-weight:900;cursor:pointer;box-shadow:0 6px 18px rgba(220,38,38,0.45);">⚔️ ابدأ المواجهة!</button>
          </div>
        `;
        modal.style.display = "flex";
        const oilBtn284 = document.getElementById("tmBossUseOilBtn284");
        if (oilBtn284) {
          oilBtn284.onclick = async () => {
            const instId = oilBtn284.getAttribute("data-inst");
            const client = window.MoaathForgeTowerClient;
            const uiRef = window.MoaathExtractionTowerUI;
            if (!client || !instId) return;
            oilBtn284.disabled = true;
            oilBtn284.textContent = "⏳ جاري الترميم...";
            const r = await client.useTool(instId).catch(() => null);
            if (r && r.ok && uiRef && uiRef._combatState) {
              const cs = uiRef._combatState;
              const uObj = (cs.tools || []).find((x) => x.instance_id === instId);
              if (uObj) uObj.uses_remaining = Math.max(0, Number(uObj.uses_remaining || 1) - 1);
              if (r.effect && r.effect.new_durability !== undefined) cs.durability = Number(r.effect.new_durability);
              uiRef._renderCombatHud();
              const warnBox = document.getElementById("tmBossDurWarn284");
              if (warnBox) {
                warnBox.style.background = "rgba(34,197,94,0.22)";
                warnBox.style.borderColor = "#22c55e";
                warnBox.style.color = "#86efac";
                warnBox.innerHTML = `✅ تم ترميم سلاحك إلى ${cs.durability}% — جاهز للمواجهة بكامل قوتك!`;
              }
            } else {
              oilBtn284.disabled = false;
              oilBtn284.textContent = "🔧 استخدام زيت الصيانة (+50%)";
            }
          };
        }
        const startBtn = document.getElementById("tmBossIntroStartBtn242");
        if (startBtn) {
          startBtn.onclick = () => {
            modal.style.display = "none";
            if (engine && typeof engine.resumeFromBossIntro === "function") engine.resumeFromBossIntro();
            resetIdleHintTimer();
          };
        }
      } catch (_) {
        if (engine && typeof engine.resumeFromBossIntro === "function") engine.resumeFromBossIntro();
      }
    }

    engine.on("floorCleared", (fc) => {
      cancelMoveSteps942();
      SFX.floorClear(); triggerShockwave();
      const stage = document.getElementById("tmStage");
      stage.classList.add("is-scroll-up");
      setTimeout(() => stage.classList.remove("is-scroll-up"), 380);
      if (fc.isBossFloor) SFX.startBeat(true);
      const fwEl = document.getElementById("tmFloorWipe311");
      if (fwEl) {
        const gainLbl410 = (engine && engine.isTurnBased) ? `+${fc.isBossFloor ? (fc.newFloor >= 451 ? 3 : 4) : (fc.newFloor >= 451 ? 1 : 2)} حركات` : `+${fc.timeRefill}ث`;
        fwEl.textContent = fc.isBossFloor ? `👑 زعيم الطابق ${fc.newFloor}! (${gainLbl410})` : `🏰 الطابق ${fc.newFloor} (${gainLbl410})`;
        fwEl.style.color = fc.isBossFloor ? "#fde047" : "#86efac";
        fwEl.style.borderColor = fc.isBossFloor ? "#facc15" : "#4ade80";
        fwEl.classList.add("show");
        if (window.__TM_FLOOR_WIPE_T311__) clearTimeout(window.__TM_FLOOR_WIPE_T311__);
        window.__TM_FLOOR_WIPE_T311__ = setTimeout(() => fwEl.classList.remove("show"), 620);
      }
      if (typeof applyTowerVisualTheme270 === "function") applyTowerVisualTheme270(engine && engine.towerId, fc.newFloor);
      if (window.AnvilAudioStudio && engine && engine.towerId) window.AnvilAudioStudio.startMusic(engine.towerId);
      renderBoard(fc.boardAfter, true); updateHUD(fc.state);
      if (fc.isBossFloor) {
        setTimeout(() => showBossIntroModal242(fc), 260);
      }
    });
    engine.on("blessingTriggered", (bt) => {
      if (bt && bt.label) spawnFloatText(bt.label, "#4ade80");
      if (bt && bt.state) updateHUD(bt.state);
    });
    engine.on("voidAegisRegen", (va) => {
      if (va && va.healAmt) spawnFloatText(`☠️ درع العدم (+${va.healAmt} HP)`, "#f87171");
      if (va && va.state) updateHUD(va.state);
    });
    engine.on("sovereignArmorRegen", (sa) => {
      if (sa && sa.healAmt) spawnFloatText(`👑 درع السيادة (+${sa.healAmt} HP • مطلوب +${sa.reqWeaponLvl})`, "#f43f5e");
      if (sa && sa.state) updateHUD(sa.state);
    });
    engine.on("clutchSlowMo", (cl) => {
      const msgCl = (cl && cl.bonusMove) ? "⚡ الرمق الأخير! +1 حركة حاسمة مجانية!" : "⚡ الرمق الأخير! تباطؤ الوقت 50%!";
      spawnFloatText(msgCl, "#fde047");
      const bcEl = document.getElementById("tmBigCombo310");
      if (bcEl) {
        bcEl.textContent = "⚡ الرمق الأخير! اضرب الآن!";
        bcEl.classList.add("show");
        setTimeout(() => bcEl.classList.remove("show"), 950);
      }
      if (cl && cl.state) updateHUD(cl.state);
    });
    engine.on("summitPhase2Rage", (sr) => {
      triggerShockwave();
      SFX.heartbeat();
      spawnFloatText("🔥 غضب الزعيم النهائي — المرحلة الثانية!", "#f87171");
      if (sr && sr.state) updateHUD(sr.state);
    });
    engine.on("finalFiftyEntered", () => {
      triggerShockwave();
      SFX.fever();
      spawnFloatText("☠️ دخلت الجحيم الأخير — آخر 50 طابقاً!", "#fb923c");
    });

    engine.on("bossDecision", (bd) => {
      cancelMoveSteps942();
      clearTimeout(idleHintTimer);
      SFX.stopBeat();
      SFX.floorClear();

      // v2.6.0 (P2-1): High-Tension Split Extraction Gate + 24 Roguelike Combat Blessings (replaces legacy cosmetic modal in Extraction Mode)
      if (window.__MOAATH_EXTRACTION_ACTIVE__ && window.AnvilRoguelikeBlessingsV3 && typeof window.AnvilRoguelikeBlessingsV3.renderSplitExtractionGateModal === "function") {
        const bossModalEl = document.getElementById("tmBossModal");
        const rendered = window.AnvilRoguelikeBlessingsV3.renderSplitExtractionGateModal({
          modalEl: bossModalEl,
          bd,
          engine,
          onExtractSafe: () => {
            if (window.MoaathExtractionTowerUI && window.MoaathExtractionTowerUI._combatState) {
              window.MoaathExtractionTowerUI._combatState.userClickedRetreat = true;
            }
            if (engine) engine.retreatSafely();
          },
          onContinueWithBlessing: (chosenId, chosenObj, replaceIdx = -1) => {
            if (chosenObj) spawnFloatText(`🔥 ${chosenObj.title}`, "#fde047");
            if (engine) {
              engine.continueClimbing(chosenId || null, Number.isInteger(replaceIdx) ? replaceIdx : -1);
              resetIdleHintTimer();
            }
          }
        });
        if (rendered) return;
      }

      // v101: نافذة قرار الزعيم مع 3 بطاقات بركات بصرية مرسومة فنياً (من أصل 9 — بدون أي تأثير على التوازن)
      const subEl = document.getElementById("tmBossModalSub");
      if (subEl) {
        subEl.innerHTML = `هزمت <b>${esc(bd.bossName)}</b> في الطابق <b>${bd.defeatedFloor}</b>!<br><div class="tm101-bless-note">✨ اختر بركة بصرية للجولة (1 من 3 • مؤثر أنيق بلا تأثير على التوازن)</div>`;
        let cmp = document.getElementById("tm85DecisionCompare");
        if (!cmp) {
          cmp = document.createElement("div");
          cmp.id = "tm85DecisionCompare";
          cmp.className = "tm80-decision-compare";
          subEl.parentNode.insertBefore(cmp, subEl.nextSibling);
        }
        cmp.innerHTML = `
          <div class="tm80-cmp-box safe">
            <div class="tm80-cmp-lbl">🛡️ نقاطك المضمونة الآن</div>
            <div class="tm80-cmp-val" style="color:#4ade80;">${bd.safeScore.toLocaleString("en-US")}</div>
          </div>
          <div class="tm80-cmp-box risk">
            <div class="tm80-cmp-lbl">🚀 المضاعف عند المتابعة</div>
            <div class="tm80-cmp-val" style="color:#facc15;">×${bd.nextMultiplier}</div>
          </div>
        `;
      }

      const perksBox = document.getElementById("tmPerksBox");
      if (perksBox && window.TowerVisualBlessings101 && typeof window.TowerVisualBlessings101.renderBossChoiceCards === "function") {
        window.TowerVisualBlessings101.renderBossChoiceCards(perksBox, (chosen) => {
          document.getElementById("tmBossModal").style.display = "none";
          if (chosen) {
            if (typeof window.TowerVisualBlessings101.showActivationBanner === "function") {
              window.TowerVisualBlessings101.showActivationBanner(chosen);
            } else {
              spawnFloatText(`✨ ${chosen.title}`, chosen.accent || "#facc15");
            }
          }
          // تمرير null يحافظ على عدالة التوازن 100% (نفس المضاعف وتجديد الوقت للجميع بدون عشوائية قوة)
          if (engine) { engine.continueClimbing(null); resetIdleHintTimer(); }
          if (chosen && window.TowerPixiVfx100 && typeof window.TowerPixiVfx100.celebrateBlessing === "function") {
            setTimeout(() => window.TowerPixiVfx100.celebrateBlessing(chosen.id), 140);
          }
        });
      } else if (perksBox) {
        perksBox.dataset.v941Formatted = "1";
        perksBox.innerHTML = `<button type="button" class="tm-btn tm-btn-gold" id="tm101FallbackClimb">🚀 متابعة الصعود (×${bd.nextMultiplier})</button>`;
        const fb = document.getElementById("tm101FallbackClimb");
        if (fb) fb.onclick = () => {
          document.getElementById("tmBossModal").style.display = "none";
          if (engine) { engine.continueClimbing(null); resetIdleHintTimer(); }
        };
      }
      document.getElementById("tmBossModal").style.display = "flex";
    });

    engine.on("gameOver", (summary) => {
      cancelMoveSteps942();
      clearTimeout(idleHintTimer);
      SFX.stopBeat();
      SFX.gameOver();
      document.getElementById("tmEndTitle").textContent = summary.mode === "practice"
        ? "🎓 انتهت جولة التدريب!"
        : (summary.mode === "daily_boss"
          ? "📅 انتهى التحدي اليومي!"
          : (summary.endReason === "guardian_execution" ? "👑⚡ حارس العرش ثبّت رقمك القياسي!" : (summary.endReason === "safe_retreat" ? "🛡️ انسحاب آمن ناجح!" : "⏱️ انتهى الوقت!")));
      document.getElementById("tmEndScore").textContent = summary.score.toLocaleString("en-US");
      document.getElementById("tmEndFloor").textContent = `ط${summary.highestFloor}`;
      document.getElementById("tmEndBosses").textContent = summary.bossesDefeated;
      document.getElementById("tmEndCombo").textContent = `×${Math.max(1, summary.maxCombo)}`;
      document.getElementById("tmEndModal").style.display = "flex";

      document.getElementById("tmShareWaBtn").onclick = () => {
        const shareTxt = encodeURIComponent(
          `🏰 وصلت للطابق ${summary.highestFloor} في «أبراج السندان»!\n🪙 النقاط: ${summary.score.toLocaleString("en-US")} | 👑 زعماء: ${summary.bossesDefeated} | 🔥 أعلى كومبو: ×${Math.max(1, summary.maxCombo)}\nهل تستطيع كسر رقمي؟`
        );
        window.open(`https://wa.me/?text=${shareTxt}`, "_blank");
      };
      const isPracOrDaily93 = summary.mode === "practice" || summary.mode === "daily_boss";
      const submitBanner = document.getElementById("tmEndSubmitBanner93");
      const cbRef = onCompleteCb;
      let submitPromise93 = null;

      // v93: اعتماد النتيجة تلقائياً فور ظهور نافذة النهاية (دمج نافذتي النهاية ومنع التداخل تماماً)
      if (!isPracOrDaily93 && cbRef) {
        if (submitBanner) {
          submitBanner.style.display = "block";
          submitBanner.classList.remove("is-ok93");
          submitBanner.textContent = "⏳ جاري اعتماد نتيجتك وتحديث الترتيب...";
        }
        summary._inlineEndScreen93 = true;
        submitPromise93 = Promise.resolve(cbRef(summary))
          .then((res) => {
            if (!submitBanner) return res;
            if (res && res.ok) {
              submitBanner.classList.remove("is-offline341");
              submitBanner.classList.add("is-ok93");
              submitBanner.textContent = res.message
                ? `✅ ${res.message}`
                : "✅ تم اعتماد نتيجتك وتحديث الترتيب بنجاح!";
            } else {
              submitBanner.classList.remove("is-ok93");
              submitBanner.classList.add("is-offline341");
              submitBanner.innerHTML = (window.ArenaApp && typeof window.ArenaApp.renderOfflineBannerHtml341 === "function")
                ? window.ArenaApp.renderOfflineBannerHtml341(summary.score || 0)
                : `📡 الاتصال ضعيف — نتيجتك (${Number(summary.score || 0).toLocaleString("en-US")}) محفوظة بأمان على جهازك.`;
            }
            return res;
          })
          .catch(() => {
            if (submitBanner) {
              submitBanner.classList.remove("is-ok93");
              submitBanner.classList.add("is-offline341");
              submitBanner.innerHTML = (window.ArenaApp && typeof window.ArenaApp.renderOfflineBannerHtml341 === "function")
                ? window.ArenaApp.renderOfflineBannerHtml341(summary.score || 0)
                : "📡 الاتصال ضعيف — نتيجتك محفوظة بأمان على جهازك.";
            }
            return null;
          });
      } else if (submitBanner) {
        submitBanner.style.display = "none";
        if (summary.mode === "daily_boss" && cbRef) {
          try { cbRef(summary); } catch (_) {}
        }
      }

      const retryBtn = document.getElementById("tmQuickRetryBtn83");
      if (retryBtn) {
        retryBtn.onclick = async () => {
          const prevOpts = {
            mode: summary.mode || "record",
            personaId: engine ? engine.personaId : "buddy",
            activeItem: engine ? engine.activeItem : null,
            equippedSkillId: engine ? engine.equippedSkillId : "",
            equippedSkillName: engine ? engine.equippedSkillName : "",
            opponentTargetScore: engine ? engine.opponentTargetScore : 0,
            onComplete: cbRef
          };
          if (submitPromise93) {
            retryBtn.disabled = true;
            try { await submitPromise93; } catch (_) {}
            retryBtn.disabled = false;
          }
          closeUI();
          if (isPracOrDaily93) {
            launch(prevOpts);
            return;
          }
          if (window.ArenaApp && typeof window.ArenaApp.quickRematch === "function") {
            setTimeout(() => window.ArenaApp.quickRematch(), 120);
          }
        };
      }
      const finBtn = document.getElementById("tmFinishCloseBtn");
      if (finBtn) {
        finBtn.textContent = isPracOrDaily93 ? "✅ العودة للوبي" : "⏳ جاري اعتماد النتيجة...";
        if (submitPromise93) {
          submitPromise93.finally(() => {
            if (finBtn) finBtn.textContent = "✅ العودة للوبي (تم الاعتماد)";
          });
        }
        finBtn.onclick = async () => {
          if (submitPromise93) {
            finBtn.disabled = true;
            try { await submitPromise93; } catch (_) {}
            finBtn.disabled = false;
          }
          closeUI();
        };
      }
    });

    const startNow = () => {
      const initialState = engine.start();
      AdaptiveGuard280.start();
      refreshCachedMetrics(engine.board.cols);
      renderBoard(engine.board.getSnapshot(), false);
      updateHUD(initialState);
      resetIdleHintTimer();
      // v3.4.1 First-Move Visual Spotlight: highlight first valid move gently on Floor 1
      if (engine && engine.floor === 1 && Number(engine.totalMoves || 0) === 0) {
        setTimeout(() => {
          if (engine && engine.status === "playing" && Number(engine.totalMoves || 0) === 0 && !isAnimating) {
            hintPair = engine.board.findBestHint();
            if (hintPair) renderBoard(engine.board.getSnapshot(), false);
          }
        }, 450);
      }
    };

    let seenTut = false;
    try { seenTut = localStorage.getItem(TUTORIAL_KEY) === "1"; } catch (_) {}
    if (!seenTut) {
      renderBoard(engine.board.getSnapshot(), false);
      updateHUD(engine.getPublicState());
      const tutModal = document.getElementById("tmTutorialModal");
      const tutTitle = tutModal && tutModal.querySelector(".tm-modal-title");
      if (tutTitle) {
        const isExt = Boolean((options && options.arenaMode === "extraction") || window.__MOAATH_EXTRACTION_ACTIVE__);
        tutTitle.textContent = isExt ? "🗼 قواعد برج الاستخراج" : "🏰 برج السندان اللانهائي";
      }
      tutModal.style.display = "flex";
      document.getElementById("tmTutStartBtn").onclick = () => {
        try { localStorage.setItem(TUTORIAL_KEY, "1"); } catch (_) {}
        tutModal.style.display = "none";
        startNow();
      };
    } else {
      startNow();
    }
  }

  function syncBoard() {
    if (isAnimating) return false;
    if (engine && engine.board && typeof engine.board.getSnapshot === "function") {
      if (engine.status === "playing" && typeof engine.board.findMatchGroups === "function" && engine.board.findMatchGroups().length > 0) {
        engine.board.resolvePendingMatches();
      }
      renderBoard(engine.board.getSnapshot(), false);
      return true;
    }
    return false;
  }

  setTimeout(() => {
    try {
      if (window.TowerPixiAtlas99 && typeof window.TowerPixiAtlas99.getTextures === "function") {
        window.TowerPixiAtlas99.getTextures();
      }
    } catch (_) {}
  }, 1400);

  window.MoaathTowerUI = { version: "5.4", launch, close: closeUI, syncBoard, refreshMetrics: () => { if (engine && engine.board) { refreshCachedMetrics(engine.board.cols, engine.board.rows); renderBoard(engine.board.getSnapshot(), false); } }, isAnimatingNow: () => isAnimating };
})();

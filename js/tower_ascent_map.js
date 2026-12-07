// Anvil Towers — Interactive Vertical Ascent Map + Per-Tower Animated Weather v2.4.1
// 50 Unique Floor Names + Live Weather Engine (Lava / Snow+Lightning / Toxic Fog / Eclipse / Royal Rays)
// Smart Drop-Value Estimator per Floor + Zero Scroll-Jump In-Place Updates
(function (global) {
  "use strict";

  const fmt = (n) => Number(n || 0).toLocaleString("en-US");

  const TOWER_FLOOR_NAMES = {
    tower_flame_ash: [
      "بوابة الجمر", "حارس الرماد الأول", "شرفة الصهارة", "جسر البركان الفضي", "فرن النصف المئوي",
      "حارس المئوية (كاليغور)", "معبد الحمم (فولكانوس)", "قلعة الدرع (أشين)", "قمة اللهب (سولفار)", "عرش إغناروس (ط500)"
    ],
    tower_frost_storm: [
      "بوابة الصقيع", "نفق الثلج الأول", "ممر البرق السريع", "كهف الكريستال الفضي", "قاعة العاصفة المئوية",
      "حارس الصقيع (غلاسيوس)", "دوامة الرياح (زيفير)", "عرش الصواعق (فولتار)", "ذروة القطب (بورياس)", "عرش فريغور (ط500)"
    ],
    tower_roots_venom: [
      "بوابة الجذور", "مستنقع السم الأول", "غابة الأشواك", "حديقة الأبواغ الفضية", "جذع الغابة العميق",
      "حارس الأشواك (ثورن)", "نافث التآكل (فينوماكس)", "أم الجذور (سيلفا)", "آفة الغابة (بلايت)", "عرش ميازما (ط500)"
    ],
    tower_dawn_eclipse: [
      "بوابة الغسق", "ظلال الفجر الأول", "مدار الكسوف", "مرصد النجوم الفضي", "رواق الشفق الأوسط",
      "ظل الغسق (أومبرا)", "قالب المدارات (أوربيس)", "وهج الكسوف (هيليوس)", "سادن الأفق (أسترون)", "عرش سولاريس (ط500)"
    ],
    tower_four_legends: [
      "بوابة الأساطير", "امتحان العناصر", "مفترق العواصف", "بوابة النخبة الفضية", "قاعة الخالدين",
      "صدى اللهب الأزلي", "صدى الصقيع الأزلي", "صدى السموم الأزلية", "صدى الكسوف الأزلي", "عرش الفناء المطلق (ط500)"
    ]
  };
  TOWER_FLOOR_NAMES.tower_plague_roots = TOWER_FLOOR_NAMES.tower_roots_venom;

  const MILESTONE_SKELETON = [
    { floor: 1,   xPct: 50, gate: "bronze", tag: "بداية الصعود",     boss: false, estVal: 15  },
    { floor: 5,   xPct: 26, gate: "bronze", tag: "أول استخراج آمن",  boss: true,  estVal: 25  },
    { floor: 10,  xPct: 72, gate: "bronze", tag: "مضاعف ×1.35",      boss: true,  estVal: 45  },
    { floor: 25,  xPct: 30, gate: "silver", tag: "محطة حفظ فضية",    boss: true,  estVal: 95  },
    { floor: 50,  xPct: 70, gate: "silver", tag: "خامات نادرة ×2.5", boss: true,  estVal: 165 },
    { floor: 100, xPct: 28, gate: "gold",   tag: "سحبتا غنائم ×2",   boss: true, major: true, estVal: 290 },
    { floor: 200, xPct: 72, gate: "gold",   tag: "سحبتا غنائم ×3",   boss: true, major: true, estVal: 420 },
    { floor: 300, xPct: 30, gate: "gold",   tag: "فرصة مخطط أسطوري", boss: true, major: true, estVal: 560 },
    { floor: 400, xPct: 70, gate: "gold",   tag: "ذروة الغنائم",     boss: true, major: true, estVal: 740 },
    { floor: 500, xPct: 50, gate: "gold",   tag: "مخطط +SS وخزينة",  boss: true, summit: true, estVal: 1200 }
  ];

  const TOWER_GATE_MAP = {
    tower_flame_ash:    "bronze",
    tower_frost_storm:  "silver",
    tower_roots_venom:  "gold",
    tower_plague_roots: "gold",
    tower_dawn_eclipse: "eclipse",
    tower_four_legends: "four_legends"
  };

  const TOWER_PALETTES = {
    tower_flame_ash:    { weather: "lava",    tierMult: 1.0, icon: "🔥", shortAr: "الرماد والحديد",   accent: "#f97316", glow: "rgba(249,115,22,0.4)",  bg: "linear-gradient(180deg, #1a090c 0%, #3a140a 52%, #0d0812 100%)", weatherLbl: "🌋 طقس: شرارات حمم بركانية" },
    tower_frost_storm:  { weather: "frost",   tierMult: 1.2, icon: "❄️", shortAr: "الصقيع الساكن", accent: "#38bdf8", glow: "rgba(56,189,248,0.4)",  bg: "linear-gradient(180deg, #051629 0%, #0d2c4a 52%, #060c18 100%)", weatherLbl: "⛈️ طقس: ثلوج وبروق عاصفة" },
    tower_roots_venom:  { weather: "venom",   tierMult: 1.35,icon: "🌿", shortAr: "العاصفة المسنّنة",  accent: "#22c55e", glow: "rgba(34,197,94,0.4)",   bg: "linear-gradient(180deg, #061b12 0%, #0d3622 52%, #060d12 100%)", weatherLbl: "☠️ طقس: ضباب سام وأبواغ مضيئة" },
    tower_plague_roots: { weather: "venom",   tierMult: 1.35,icon: "🌿", shortAr: "العاصفة المسنّنة",  accent: "#22c55e", glow: "rgba(34,197,94,0.4)",   bg: "linear-gradient(180deg, #061b12 0%, #0d3622 52%, #060d12 100%)", weatherLbl: "☠️ طقس: ضباب سام وأبواغ مضيئة" },
    tower_dawn_eclipse: { weather: "eclipse", tierMult: 1.5, icon: "🌑", shortAr: "السموم والكسوف",   accent: "#a855f7", glow: "rgba(168,85,247,0.42)", bg: "linear-gradient(180deg, #140826 0%, #2a124a 52%, #080916 100%)", weatherLbl: "🌌 طقس: غبار كسوف وهالات كونية" },
    tower_four_legends: { weather: "legends", tierMult: 2.0, icon: "👑", shortAr: "السندان المطلق",  accent: "#facc15", glow: "rgba(250,204,21,0.46)", bg: "linear-gradient(180deg, #211605 0%, #3b2607 52%, #0a0914 100%)", weatherLbl: "👑 طقس: أشعة العرش وشرارات العناصر" }
  };

  function injectStyles() {
    if (document.getElementById("tam-ascent-styles")) return;
    const st = document.createElement("style");
    st.id = "tam-ascent-styles";
    st.textContent = `
      .tam-tower-tabs {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        padding-bottom: 6px;
        margin-bottom: 8px;
      }
      .tam-tower-pill {
        flex: 0 0 auto;
        padding: 7px 11px;
        border-radius: 12px;
        border: 1.5px solid #334155;
        background: #0b1120;
        color: #cbd5e1;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .tam-tower-pill.active {
        border-color: var(--tp-c, #facc15);
        background: rgba(15, 23, 42, 0.96);
        color: #fff;
        box-shadow: 0 0 14px var(--tp-glow, rgba(250,204,21,0.35));
      }
      .tam-ascent-frame {
        position: relative;
        width: 100%;
        height: 400px;
        border-radius: 18px;
        overflow-y: auto;
        overflow-x: hidden;
        border: 1.5px solid var(--tp-c, #facc15);
        box-shadow: inset 0 0 36px rgba(0,0,0,0.7), 0 10px 26px rgba(0,0,0,0.5);
      }
      .tam-ascent-canvas {
        position: relative;
        width: 100%;
        height: 940px;
        overflow: hidden;
      }
      .tam-ascent-bg-img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0.88;
        transition: opacity 0.25s ease;
        pointer-events: none;
        filter: saturate(1.14) brightness(0.88);
      }
      .tam-ascent-bg-img.loaded { opacity: 0.90; }
      .tam-tint-layer {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 1;
        opacity: 0.42;
      }
      .tam-weather-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 3;
      }
      .tam-ascent-svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 2;
      }
      .tam-weather-badge {
        position: sticky;
        top: 6px;
        left: 8px;
        z-index: 9;
        display: inline-block;
        margin: 6px 8px 0;
        padding: 3px 9px;
        border-radius: 999px;
        background: rgba(7, 12, 24, 0.82);
        border: 1px solid var(--tp-c, #38bdf8);
        color: #e0f2fe;
        font-size: 10px;
        font-weight: 800;
        pointer-events: none;
      }
      .tam-node-btn {
        position: absolute;
        transform: translate(-50%, -50%);
        z-index: 5;
        border: none;
        background: transparent;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 0;
      }
      .tam-node-orb {
        position: relative;
        width: 52px;
        height: 52px;
        border-radius: 50%;
        background: radial-gradient(circle at 32% 28%, #273759, #080d1a 74%);
        border: 2.5px solid var(--gate-c, #cd7f32);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #f8fafc;
        font-size: 15px;
        font-weight: 900;
        box-shadow: 0 7px 18px rgba(0,0,0,0.82), inset 0 2px 6px rgba(255,255,255,0.22), 0 0 12px var(--gate-c, #cd7f32);
        overflow: hidden;
        transition: transform 0.14s ease, box-shadow 0.2s ease;
      }
      .tam-node-btn.is-summit .tam-node-orb {
        width: 68px;
        height: 68px;
        border-width: 3px;
        border-color: #fde047;
        box-shadow: 0 0 28px rgba(250, 204, 21, 0.85), inset 0 2px 8px rgba(255,255,255,0.35);
      }
      .tam-node-btn.is-cleared .tam-node-orb {
        border-color: #22c55e;
        box-shadow: 0 0 16px rgba(34, 197, 94, 0.65);
      }
      .tam-node-btn.is-selected .tam-node-orb {
        transform: scale(1.15);
        border-color: #fde047;
        box-shadow: 0 0 24px rgba(250, 204, 21, 0.95);
      }
      .tam-node-orb img { width: 100%; height: 100%; object-fit: cover; }
      .tam-node-floor-pill {
        margin-top: 3px;
        padding: 1px 7px;
        border-radius: 999px;
        background: rgba(7, 12, 24, 0.94);
        border: 1px solid var(--gate-c, rgba(255,255,255,0.25));
        color: #fde047;
        font-size: 10px;
        font-weight: 900;
        white-space: nowrap;
        box-shadow: 0 2px 6px rgba(0,0,0,0.7);
      }
      .tam-node-val-chip {
        margin-top: 2px;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(20, 83, 45, 0.88);
        border: 1px solid rgba(74, 222, 128, 0.55);
        color: #86efac;
        font-size: 9px;
        font-weight: 900;
        white-space: nowrap;
      }
      .tam-node-sub {
        font-size: 9px;
        font-weight: 800;
        color: #f1f5f9;
        text-shadow: 0 1px 5px #000, 0 0 8px #000;
        white-space: nowrap;
      }
      .tam-player-marker {
        position: absolute;
        top: -12px;
        right: -18px;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 2.5px solid #4ade80;
        background: #0b1120;
        box-shadow: 0 0 16px rgba(74, 222, 128, 0.95);
        object-fit: cover;
        z-index: 8;
        animation: tamHeroHop 1.8s ease-in-out infinite;
      }
      @keyframes tamHeroHop {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-5px); }
      }
      .tam-inspector {
        margin-top: 9px;
        border-radius: 14px;
        background: linear-gradient(155deg, rgba(19, 28, 49, 0.97), rgba(7, 12, 24, 0.99));
        border: 1.5px solid var(--tp-c, #38bdf8);
        padding: 11px;
        box-shadow: 0 8px 22px rgba(0,0,0,0.45);
      }
      body.lite-fx .tam-weather-canvas { display: none !important; }
    `;
    document.head.appendChild(st);
  }

  const TowerAscentMap = {
    version: "2.4.1",
    selectedTowerId: "tower_flame_ash",
    selectedFloor: 1,
    _savedScrollTop: null,
    _weatherRaf: null,
    _lastCtx: null,
    _lastHost: null,

    stopWeather() {
      if (this._weatherRaf) {
        cancelAnimationFrame(this._weatherRaf);
        this._weatherRaf = null;
      }
    },

    startWeather(canvas, weatherType) {
      this.stopWeather();
      if (!canvas || document.body.classList.contains("lite-fx")) return;
      const w = canvas.width = canvas.offsetWidth || 360;
      const h = canvas.height = canvas.offsetHeight || 940;
      const ctx = canvas.getContext("2d");

      const parts = Array.from({ length: weatherType === "venom" ? 28 : 42 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * (weatherType === "venom" ? 0.65 : 0.7),
        vy: weatherType === "frost" ? (0.8 + Math.random() * 1.4) : (0.45 + Math.random() * 1.15),
        r: weatherType === "venom" ? (2.5 + Math.random() * 4.5) : (1.4 + Math.random() * 2.5),
        a: 0.35 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2
      }));

      // Fog puffs for Venom tower
      const fogPuffs = weatherType === "venom"
        ? Array.from({ length: 7 }, (_, i) => ({
            x: (i / 7) * w,
            y: 120 + i * 115,
            r: 85 + Math.random() * 60,
            vx: (i % 2 === 0 ? 0.28 : -0.24)
          }))
        : [];

      let nextLightningAt = Date.now() + 2600;
      let boltAlpha = 0;
      let boltPts = [];

      const buildBolt = () => {
        const pts = [];
        let bx = w * (0.2 + Math.random() * 0.6);
        let by = 0;
        pts.push([bx, by]);
        for (let s = 0; s < 8; s++) {
          bx += (Math.random() - 0.5) * 44;
          by += 32 + Math.random() * 26;
          pts.push([bx, by]);
        }
        return pts;
      };

      let frameTick = 0;
      const loop = () => {
        if (!canvas.isConnected || document.hidden || document.body.classList.contains("lite-fx")) {
          this._weatherRaf = null;
          return;
        }
        frameTick++;
        ctx.clearRect(0, 0, w, h);

        if (weatherType === "lava") {
          // Bottom volcanic heat glow
          const heatAlpha = 0.16 + Math.sin(frameTick * 0.04) * 0.06;
          const grad = ctx.createLinearGradient(0, h - 180, 0, h);
          grad.addColorStop(0, "rgba(234,88,12,0)");
          grad.addColorStop(1, `rgba(249,115,22,${heatAlpha.toFixed(3)})`);
          ctx.fillStyle = grad;
          ctx.fillRect(0, h - 180, w, 180);

          for (const p of parts) {
            p.y -= p.vy * 1.1;
            p.x += Math.sin(frameTick * 0.03 + p.phase) * 0.55;
            if (p.y < -8) { p.y = h + 8; p.x = Math.random() * w; }
            ctx.globalAlpha = p.a;
            ctx.fillStyle = p.r > 2.6 ? "#fde047" : "#f97316";
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (weatherType === "frost") {
          for (const p of parts) {
            p.y += p.vy;
            p.x += Math.sin(frameTick * 0.025 + p.phase) * 0.7 + 0.2;
            if (p.y > h + 8) { p.y = -8; p.x = Math.random() * w; }
            if (p.x > w + 8) p.x = -8;
            ctx.globalAlpha = p.a;
            ctx.fillStyle = p.r > 2.6 ? "#ffffff" : "#bae6fd";
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
          // Periodic Frost Storm Lightning Bolt
          const now = Date.now();
          if (now >= nextLightningAt) {
            boltPts = buildBolt();
            boltAlpha = 0.95;
            nextLightningAt = now + 3400 + Math.random() * 2800;
          }
          if (boltAlpha > 0.03 && boltPts.length > 1) {
            ctx.save();
            ctx.globalAlpha = boltAlpha * 0.16;
            ctx.fillStyle = "#7dd3fc";
            ctx.fillRect(0, 0, w, 340);
            ctx.globalAlpha = boltAlpha;
            ctx.strokeStyle = "#e0f2fe";
            ctx.lineWidth = 2.6;
            ctx.shadowColor = "#38bdf8";
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.moveTo(boltPts[0][0], boltPts[0][1]);
            for (let k = 1; k < boltPts.length; k++) ctx.lineTo(boltPts[k][0], boltPts[k][1]);
            ctx.stroke();
            ctx.restore();
            boltAlpha *= 0.84;
          }
        } else if (weatherType === "venom") {
          for (const f of fogPuffs) {
            f.x += f.vx;
            if (f.x < -f.r) f.x = w + f.r;
            if (f.x > w + f.r) f.x = -f.r;
            const g = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, f.r);
            g.addColorStop(0, "rgba(34,197,94,0.20)");
            g.addColorStop(1, "rgba(34,197,94,0)");
            ctx.globalAlpha = 1;
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
          }
          for (const p of parts) {
            p.y -= p.vy * 0.55;
            p.x += Math.cos(frameTick * 0.02 + p.phase) * 0.45;
            if (p.y < -8) { p.y = h + 8; p.x = Math.random() * w; }
            ctx.globalAlpha = p.a * 0.85;
            ctx.fillStyle = "#4ade80";
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * 0.65, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (weatherType === "eclipse") {
          for (const p of parts) {
            p.y -= p.vy * 0.35;
            p.x += Math.sin(frameTick * 0.02 + p.phase) * 0.5;
            if (p.y < -8) { p.y = h + 8; p.x = Math.random() * w; }
            const tw = 0.45 + Math.abs(Math.sin(frameTick * 0.05 + p.phase)) * 0.55;
            ctx.globalAlpha = p.a * tw;
            ctx.fillStyle = p.r > 2.5 ? "#e9d5ff" : "#a855f7";
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // Royal Four Legends: Golden Light Shafts + 4-Element Embers
          ctx.save();
          ctx.globalAlpha = 0.10 + Math.sin(frameTick * 0.03) * 0.04;
          const rg = ctx.createLinearGradient(w * 0.5, 0, w * 0.5, 360);
          rg.addColorStop(0, "#fde047");
          rg.addColorStop(1, "rgba(250,204,21,0)");
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(w * 0.35, 0);
          ctx.lineTo(w * 0.65, 0);
          ctx.lineTo(w * 0.92, 360);
          ctx.lineTo(w * 0.08, 360);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          const elemCols = ["#f97316", "#38bdf8", "#4ade80", "#facc15"];
          parts.forEach((p, idx) => {
            p.y -= p.vy * 0.85;
            p.x += Math.sin(frameTick * 0.03 + p.phase) * 0.5;
            if (p.y < -8) { p.y = h + 8; p.x = Math.random() * w; }
            ctx.globalAlpha = p.a;
            ctx.fillStyle = elemCols[idx % 4];
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          });
        }
        ctx.globalAlpha = 1;
        this._weatherRaf = requestAnimationFrame(loop);
      };
      this._weatherRaf = requestAnimationFrame(loop);
    },

    _buildTowerNodes(towerId, pal) {
      const names = TOWER_FLOOR_NAMES[towerId] || TOWER_FLOOR_NAMES.tower_flame_ash;
      return MILESTONE_SKELETON.map((sk, idx) => ({
        ...sk,
        name: names[idx] || `طابق ${sk.floor}`,
        estCoins: Math.round(sk.estVal * (pal.tierMult || 1))
      }));
    },

    renderInto(host, ctx) {
      injectStyles();
      this._lastHost = host;
      this._lastCtx = ctx;

      const {
        hub, towers, releases, isSandbox, pools, fourTreasury,
        activeRun, liveMats, gateOptions, selectedGateId, useFreeTicket, selectedWeaponMeta, soloTowerMode, towerHighestMap, towerThronesMap,
        tickets, getSupremeBossForTower, formatCountdown, onSelectGate,
        onStartTower, onResumeRun, onOpenBossRoadmap
      } = ctx;

      if (!towers || !towers.length) return;
      if (!towers.some((t) => t.id === this.selectedTowerId)) {
        this.selectedTowerId = towers[0].id;
      }
      const tower = towers.find((t) => t.id === this.selectedTowerId) || towers[0];
      const pal = TOWER_PALETTES[tower.id] || TOWER_PALETTES.tower_flame_ash;
      const nodes = this._buildTowerNodes(tower.id, pal);
      const liveStatus = (releases[tower.id] && releases[tower.id].status) || tower.defaultStatus || "available";
      const isLocked = liveStatus !== "available" && !isSandbox;
      const isFour = tower.type === "four_legends";
      const poolInfo = pools[tower.id];
      const activePoolAmt = poolInfo ? Number(poolInfo.remaining_loot_pool || 0) : 100;
      const poolLine = isFour
        ? `👑 خزينة الأساطير: ${fmt(fourTreasury.pool_amount || 0)} سبيكة`
        : poolInfo
          ? `💎 وعاء 6س: <b style="color:#fde047;">${fmt(activePoolAmt)} سبيكة</b> • ⏳ ${formatCountdown(poolInfo.window_ends_at)}`
          : `💎 وعاء 6س: <b style="color:#fde047;">100 سبيكة</b>`;

      const cpMap = (hub.playerState && hub.playerState.checkpoints && hub.playerState.checkpoints[tower.id]) || {};
      const unlockedCps = Object.keys(cpMap).map(Number).filter((n) => n > 0).sort((a, b) => a - b);
      const maxUnlocked = unlockedCps.length ? unlockedCps[unlockedCps.length - 1] : 1;
      const activeFloorHere = (activeRun && activeRun.tower_id === tower.id)
        ? Number(activeRun.current_checkpoint || activeRun.start_floor || 1)
        : maxUnlocked;

      let heroMilestoneFloor = 1;
      for (const nd of nodes) {
        if (nd.floor <= activeFloorHere) heroMilestoneFloor = nd.floor;
      }

      const charId = (global.ArenaApp && global.ArenaApp.profile && global.ArenaApp.profile.activeCharacterId) || "buddy";
      const heroAv = (global.ArenaVoice && global.ArenaVoice.getCharImgUrl)
        ? global.ArenaVoice.getCharImgUrl(charId)
        : `./assets/chars/${charId}.jpg`;

      const supremeBoss = getSupremeBossForTower(tower.id);
      const nodeCount = nodes.length;
      const nodeCoords = nodes.map((nd, idx) => {
        const y = Math.round(880 - (idx / (nodeCount - 1)) * 805);
        return { ...nd, y };
      });

      let pathD = "";
      for (let i = 0; i < nodeCoords.length; i++) {
        const p = nodeCoords[i];
        const xPx = Math.round((p.xPct / 100) * 360);
        if (i === 0) {
          pathD += `M ${xPx} ${p.y}`;
        } else {
          const prev = nodeCoords[i - 1];
          const prevX = Math.round((prev.xPct / 100) * 360);
          const midY = Math.round((prev.y + p.y) / 2);
          pathD += ` C ${prevX} ${midY}, ${xPx} ${midY}, ${xPx} ${p.y}`;
        }
      }

      // v4.2.0: Auto-focus player's actual resume milestone on first open of each tower!
      if (!this._manualPickTower || this._manualPickTower !== tower.id) {
        const hiT = Math.max(0, Number((ctx.towerHighestMap && ctx.towerHighestMap[tower.id]) || 0));
        const resFl = (global.FORGE_CATALOG && global.FORGE_CATALOG.getResumeStartFloor) ? global.FORGE_CATALOG.getResumeStartFloor(hiT, false) : heroMilestoneFloor;
        const bestNd = nodes.reduce((best, nd) => (nd.floor <= Math.max(resFl, heroMilestoneFloor) ? nd : best), nodes[0]);
        this.selectedFloor = bestNd ? bestNd.floor : 1;
        this._manualPickTower = tower.id;
      }
      const selectedNode = nodes.find((n) => n.floor === this.selectedFloor) || nodes[0];
      const towerGateId = TOWER_GATE_MAP[tower.id] || tower.gateId || selectedGateId || "bronze";
      const activeGate = gateOptions.find((g) => g.id === towerGateId) || gateOptions[0];
      const lootChips = (activeGate.drops || []).map((mId) => {
        const m = liveMats[mId] || {};
        return `<span style="display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border-radius:8px;background:rgba(2,6,23,0.82);border:1px solid #334155;font-size:10px;color:#e2e8f0;">
          <img src="${hub.resolveAssetIcon(mId)}" style="width:16px;height:16px;object-fit:contain;" />
          <span>${m.ar || mId}</span>
          <b style="color:#fde047;">🪙${fmt(m.refPrice || 0)}</b>
        </span>`;
      }).join("");

      const hotTowerId = (ctx.client && ctx.client.poolsData && ctx.client.poolsData.hot_tower_id)
        || (["tower_flame_ash", "tower_frost_storm", "tower_roots_venom", "tower_dawn_eclipse"][Math.floor(Date.now() / (6 * 3600 * 1000)) % 4]);
      const isHotHere = tower.id === hotTowerId;
      const towerTabsHtml = towers.map((t) => {
        const tp = TOWER_PALETTES[t.id] || TOWER_PALETTES.tower_flame_ash;
        const tStat = (releases[t.id] && releases[t.id].status) || t.defaultStatus || "available";
        const tLocked = tStat !== "available" && !isSandbox;
        const active = t.id === tower.id;
        const isHot = t.id === hotTowerId;
        return `
          <button type="button" class="tam-tower-pill ${active ? "active" : ""}" data-tid="${t.id}" style="--tp-c:${tp.accent};--tp-glow:${tp.glow};opacity:${tLocked ? "0.68" : "1"};">
            <span>${isHot ? "🔥" : tp.icon}</span>
            <span>${tp.shortAr}</span>
            ${isHot ? `<span style="font-size:9px;color:#fde047;">+20%</span>` : ""}
            ${tLocked ? `<span>🔒</span>` : ""}
          </button>
        `;
      }).join("");

      const nodesHtml = nodeCoords.map((nd) => {
        const isCleared = nd.floor <= maxUnlocked && (unlockedCps.length > 0 || nd.floor === 1);
        const isSelected = nd.floor === this.selectedFloor;
        const isHeroHere = nd.floor === heroMilestoneFloor;
        const gateColor = nd.summit ? "#facc15" : (nd.major ? "#f97316" : pal.accent);
        const orbContent = nd.summit
          ? `<img src="${supremeBoss.portrait || "./assets/tower_match/boss_8_phoenix.png"}" alt="" onerror="this.remove();this.parentElement.textContent='👑';" />`
          : (nd.major ? `👑` : (nd.floor === 1 ? pal.icon : `⚔️`));
        return `
          <button type="button" class="tam-node-btn ${nd.summit ? "is-summit" : ""} ${isCleared ? "is-cleared" : ""} ${isSelected ? "is-selected" : ""}" data-floor="${nd.floor}" data-gate="${nd.gate}" style="left:${nd.xPct}%;top:${nd.y}px;--gate-c:${gateColor};">
            <div class="tam-node-orb">${orbContent}</div>
            ${isHeroHere ? `<img class="tam-player-marker" src="${heroAv}" onerror="this.src='./assets/chars/buddy.jpg'" title="موقعك الحالي" alt="" />` : ""}
            <div class="tam-node-floor-pill">ط${nd.floor} ${isCleared && nd.floor > 1 ? "✓" : ""}</div>
            <div class="tam-node-val-chip">${nd.summit ? `👑 +${fmt(nd.estCoins)} 🪙` : `~${fmt(nd.estCoins)} 🪙`}</div>
            <div class="tam-node-sub">${nd.name}</div>
          </button>
        `;
      }).join("");

      host.innerHTML = `
        ${soloTowerMode ? `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:7px;">
            <button type="button" id="tam-back-valley-btn" style="padding:6px 11px;border:1px solid #475569;border-radius:9px;background:#0b1120;color:#fde047;font-size:11px;font-weight:900;cursor:pointer;">← العودة إلى الوادي</button>
            <span style="font-size:10.5px;color:#94a3b8;font-weight:800;">غرفة البرج المستقلة • استئناف من (أعلى طابق − 10)</span>
          </div>
        ` : `<div class="tam-tower-tabs">${towerTabsHtml}</div>`}
        ${(() => {
          const th = (towerThronesMap && towerThronesMap[tower.id]) || null;
          const myHi = Math.max(0, Number((towerHighestMap && towerHighestMap[tower.id]) || 0));
          const pNow = isFour ? Number((fourTreasury && fourTreasury.pool_amount) || 0) : Number((poolInfo && poolInfo.remaining_loot_pool) || 0);
          const onePct = pNow >= 100 ? (pNow * 0.01).toFixed(1) : "0";
          return `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 9px;border-radius:10px;background:rgba(250,204,21,0.10);border:1px solid #facc1566;margin-bottom:7px;font-size:10.5px;">
            <span style="color:#fde047;font-weight:900;">${th ? `👑 ملك العرش: ${String(th.king_name || "بطل").replace(/[&<>"']/g, "")} (ط${Number(th.floor || 500)})` : "👑 عرش البرج شاغر (يُفتح بعد ط500)"}</span>
            <span style="color:#4ade80;font-weight:800;white-space:nowrap;">1% ليلاً: ${onePct} 🪙 • قمتك: ط${myHi}</span>
          </div>`;
        })()}
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:7px 10px;border-radius:11px;background:rgba(15,23,42,0.92);border:1px solid ${pal.accent}66;margin-bottom:8px;font-size:11px;">
          <div>
            <div style="font-weight:900;color:#fff;display:flex;align-items:center;gap:5px;flex-wrap:wrap;"><span>${pal.icon} ${tower.ar || tower.nameAr || tower.id}</span>${isHotHere ? `<span style="font-size:9.5px;padding:1px 7px;border-radius:999px;background:rgba(249,115,22,0.22);border:1px solid #f97316;color:#fde047;">🔥 برج متوهّج (+20% خامات نادرة)</span>` : ""}</div>
            <div style="color:#cbd5e1;font-size:10.5px;margin-top:2px;">${poolLine}</div>
          </div>
          <button type="button" id="tam-roadmap-btn" style="padding:5px 9px;border-radius:9px;border:1px solid ${pal.accent};background:#0b1120;color:#fde047;font-size:10.5px;font-weight:800;cursor:pointer;">🗺️ الزعماء</button>
        </div>

        <div class="tam-ascent-frame" id="tam-ascent-frame" style="--tp-c:${pal.accent};background:${pal.bg};">
          <div class="tam-weather-badge">${pal.weatherLbl}</div>
          <div class="tam-ascent-canvas" style="margin-top:-28px;">
            <img id="tam-bg-img" class="tam-ascent-bg-img" src="${({
              tower_flame_ash: "./assets/maps/tower_map_flame.webp?v=153",
              tower_frost_storm: "./assets/maps/tower_map_frost.webp?v=153",
              tower_roots_venom: "./assets/maps/tower_map_storm.webp?v=153",
              tower_plague_roots: "./assets/maps/tower_map_storm.webp?v=153",
              tower_dawn_eclipse: "./assets/maps/tower_map_eclipse.webp?v=153",
              tower_four_legends: "./assets/maps/tower_map_omega.webp?v=153"
            })[tower.id] || "./assets/maps/tower_map_flame.webp?v=153"}" alt="" />
            <div class="tam-tint-layer" style="background:${pal.bg};"></div>
            <svg class="tam-ascent-svg" viewBox="0 0 360 940" preserveAspectRatio="none">
              <path d="${pathD}" fill="none" stroke="rgba(15,23,42,0.88)" stroke-width="15" stroke-linecap="round"/>
              <path d="${pathD}" fill="none" stroke="${pal.accent}" stroke-width="4.5" stroke-dasharray="9 7" opacity="0.92" stroke-linecap="round"/>
            </svg>
            <canvas class="tam-weather-canvas" id="tam-weather-canvas"></canvas>
            ${nodesHtml}
          </div>
        </div>

        <div class="tam-inspector" style="--tp-c:${pal.accent};">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
            <div>
              <strong style="color:#fde047;font-size:13px;">📍 الطابق ${selectedNode.floor}: ${selectedNode.name}</strong>
              <div style="font-size:10.5px;color:#94a3b8;">${selectedNode.tag} • متوسط الغنائم: <b style="color:#4ade80;">~${fmt(selectedNode.estCoins)} سبيكة</b></div>
              ${selectedNode.floor > 1 && !(unlockedCps.includes(selectedNode.floor)) ? `<div style="font-size:10px;color:#38bdf8;margin-top:2px;">👁️ معاينة المحطة فقط — يبدأ الصعود من الطابق 1 حتى فتحها</div>` : ""}
            </div>
            <span style="font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(15,23,42,0.9);border:1px solid ${activeGate.color};color:${activeGate.color};font-weight:900;">${activeGate.name}</span>
          </div>
          <div style="font-size:10px;color:#cbd5e1;margin-bottom:5px;">🎁 المواد الساقطة (${activeGate.name}) وقيمتها عند الحداد:</div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;">${lootChips}</div>
          ${selectedNode.floor >= 100 ? `
            <div style="font-size:10.5px;color:#fca5a5;background:rgba(127,29,29,0.28);border:1px solid rgba(248,113,113,0.45);border-radius:9px;padding:6px 8px;margin-bottom:8px;">
              ☠️ زعيم القمة: <b>${supremeBoss.nameAr}</b> — ${supremeBoss.counterTipAr || ""}
            </div>
          ` : ""}
          ${isFour && selectedWeaponMeta && !selectedWeaponMeta.isMythic ? `
            <div style="font-size:10.5px;color:#fecaca;background:rgba(127,29,29,0.34);border:1.5px solid #ef4444;border-radius:10px;padding:7px 9px;margin-bottom:8px;line-height:1.45;">
              ☠️ <b>درع العدم الأزلي:</b> يمتص <b>82%</b> من ضرر الأسلحة غير الخارقة (+ تجدّد صحة الحارس). سلاحك الحالي (<b>${selectedWeaponMeta.nameAr}</b>) غير خارق — يُنصح بشدة بتجهيز أحد <b>أسلحة الأساطير الأربعة الخارقة (Mythic)</b>!
            </div>
          ` : ""}
          ${(() => {
            const recMap = { tower_flame_ash: 100, tower_frost_storm: 320, tower_roots_venom: 680, tower_plague_roots: 680, tower_dawn_eclipse: 1350, tower_four_legends: 2400 };
            const recPow = recMap[tower.id] || 100;
            const myPow = Number((selectedWeaponMeta && selectedWeaponMeta.powerScore) || 100);
            const readyPow = myPow >= recPow;
            return `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px 8px;padding:6px 10px;margin-bottom:7px;border-radius:9px;background:rgba(2,6,23,0.78);border:1px solid ${readyPow ? "#22c55e66" : "#f59e0b88"};font-size:10.5px;">
              <span style="color:#cbd5e1;white-space:nowrap;">⚡ القوة الموصى: <b style="color:#fde047;">${fmt(recPow)}</b></span>
              <span style="color:${readyPow ? "#4ade80" : "#fbbf24"};font-weight:900;white-space:nowrap;">قوتك: ⚡${fmt(myPow)} ${readyPow ? "✓" : "⬆️"}</span>
            </div>`;
          })()}
          ${(() => {
            const wm = ctx.selectedWeaponMeta || {};
            const wLbl = `${wm.nameAr || "سلاحك"} (+${Number(wm.upgradeLevel || 0)})`;
            const reqMap = {
              tower_flame_ash:    { lbl: "نادر +7 لختم ط500", ok: !wm.isMythic, warn: wm.isMythic ? "🚫 الأسطوري ممنوع هنا — بدّل سلاحك!" : "" },
              tower_frost_storm:  { lbl: "نادر +8 لختم ط500", ok: !wm.isMythic, warn: wm.isMythic ? "🚫 الأسطوري ممنوع هنا — بدّل سلاحك!" : "" },
              tower_roots_venom:  { lbl: "ملحمي +8 لختم ط500", ok: !wm.isMythic, warn: wm.isMythic ? "🚫 الأسطوري ممنوع هنا — بدّل سلاحك!" : "" },
              tower_dawn_eclipse: { lbl: "ملحمي +10 إلزامي لختم ط500", ok: !wm.isMythic && (wm.rarity === "epic" || wm.rarity === "legendary") && Number(wm.upgradeLevel || 0) >= 10, warn: wm.isMythic ? "🚫 الأسطوري للبرج 5 فقط!" : "" },
              tower_four_legends: { lbl: "سلاح أسطوري حصري (+1 = ملحمي +10)", ok: Boolean(wm.isMythic), warn: !wm.isMythic ? "👑 يتطلّب سلاحاً أسطورياً (Mythic) للدخول!" : "" }
            };
            const rq = reqMap[tower.id] || reqMap.tower_flame_ash;
            return `<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;margin-bottom:6px;border-radius:9px;background:rgba(2,6,23,0.78);border:1px solid ${rq.warn ? "#ef4444" : (rq.ok ? "#22c55e66" : "#f59e0b66")};font-size:10px;">
              <div style="min-width:0;">
                <div style="color:${rq.warn ? "#fca5a5" : "#fde047"};font-weight:900;">${rq.warn || `⚔️ سلاحك: ${wLbl}`}</div>
                <div style="color:#94a3b8;">المطلوب: <b style="color:#7dd3fc;">${rq.lbl}</b></div>
              </div>
              <button type="button" class="tam-go-forge-btn420" style="padding:5px 8px;border:1px solid #f59e0b88;border-radius:8px;background:rgba(245,158,11,0.16);color:#fde047;font-size:10px;font-weight:900;cursor:pointer;flex-shrink:0;">⚒️ ترقية</button>
            </div>`;
          })()}
          ${isLocked
            ? `<div style="padding:9px;border-radius:10px;background:rgba(15,23,42,0.85);border:1px dashed #64748b;color:#94a3b8;font-size:12px;font-weight:800;text-align:center;">🔒 هذا البرج يُفتح في الموسم القادم</div>`
            : (activeRun && activeRun.tower_id === tower.id
              ? `<button type="button" id="tam-resume-btn" style="width:100%;padding:11px;margin-top:4px;border:none;border-radius:11px;background:linear-gradient(135deg,#22c55e,#15803d);color:#fff;font-weight:900;font-size:13px;cursor:pointer;">▶️ متابعة جولتك النشطة في ${pal.shortAr} (ط${activeFloorHere})</button>`
              : `<button type="button" id="tam-start-btn" style="width:100%;padding:11px;margin-top:4px;border:none;border-radius:11px;background:linear-gradient(135deg,${pal.accent},#1d4ed8);color:#fff;font-weight:900;font-size:13px;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,0.45);">⚔️ ابدأ الصعود في ${pal.shortAr} (${useFreeTicket && tower.id === "tower_flame_ash" && activeGate.id === "bronze" && tickets.remaining > 0 ? "🎫 تذكرة مجانية" : activeGate.fee})</button>`)}
          ${(!isLocked && Number((towerHighestMap && towerHighestMap[tower.id]) || 0) >= 400) ? `
            <button type="button" id="tam-endless-btn" style="width:100%;padding:9px;margin-top:6px;border:1.5px solid #facc15;border-radius:11px;background:linear-gradient(135deg,#b45309,#7e22ce);color:#fef08a;font-weight:900;font-size:12px;cursor:pointer;">
              ⚔️ معركة البقاء اللانهائي (ط501+) — ساحة العرش القادمة
            </button>
          ` : ""}
        </div>
      `;

      const backValBtn = host.querySelector("#tam-back-valley-btn");
      if (backValBtn) backValBtn.onclick = () => { if (hub && typeof hub.close === "function") hub.close(); };
      const endlessBtn = host.querySelector("#tam-endless-btn");
      if (endlessBtn && typeof onStartTower === "function") {
        endlessBtn.onclick = () => onStartTower(Object.assign({}, tower, { forceEndless: true }), endlessBtn);
      }

      const bgImg = host.querySelector("#tam-bg-img");
      if (bgImg) {
        const towerMapImg = ({
          tower_flame_ash: "./assets/maps/tower_map_flame.webp?v=153",
          tower_frost_storm: "./assets/maps/tower_map_frost.webp?v=153",
          tower_roots_venom: "./assets/maps/tower_map_storm.webp?v=153",
          tower_plague_roots: "./assets/maps/tower_map_storm.webp?v=153",
          tower_dawn_eclipse: "./assets/maps/tower_map_eclipse.webp?v=153",
          tower_four_legends: "./assets/maps/tower_map_omega.webp?v=153"
        })[tower.id] || "./assets/maps/tower_map_flame.webp?v=153";
        const cands = [towerMapImg, "./assets/maps/tower_ascent_bg.webp?v=127", "./assets/maps/tower_ascent_bg.jpg?v=127"];
        let i = 0;
        if (bgImg.complete && bgImg.naturalWidth > 0) bgImg.classList.add("loaded");
        bgImg.onload = () => bgImg.classList.add("loaded");
        bgImg.onerror = () => {
          i++;
          if (i < cands.length) bgImg.src = cands[i];
          else bgImg.style.display = "none";
        };
      }

      // Restore exact scrollTop (Zero Scroll-Jump!) or focus selected node on first open
      const frame = host.querySelector("#tam-ascent-frame");
      const selCoord = nodeCoords.find((n) => n.floor === this.selectedFloor) || nodeCoords[0];
      if (frame) {
        requestAnimationFrame(() => {
          if (typeof this._savedScrollTop === "number") {
            frame.scrollTop = this._savedScrollTop;
          } else if (selCoord) {
            frame.scrollTop = Math.max(0, selCoord.y - frame.clientHeight * 0.55);
          }
        });
        frame.addEventListener("scroll", () => {
          this._savedScrollTop = frame.scrollTop;
        }, { passive: true });
      }

      // Start Per-Tower 60fps Weather Canvas
      const wCvs = host.querySelector("#tam-weather-canvas");
      this.startWeather(wCvs, pal.weather);
      const gfBtn = host.querySelector(".tam-go-forge-btn420");
      if (gfBtn && hub) gfBtn.onclick = () => hub.open("forge");

      host.querySelectorAll(".tam-tower-pill").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextTid = btn.getAttribute("data-tid");
          this.selectedTowerId = nextTid;
          this._manualPickTower = null;
          this._savedScrollTop = null;
          const nextGate = TOWER_GATE_MAP[nextTid] || "bronze";
          if (typeof onSelectGate === "function" && nextGate !== selectedGateId) {
            onSelectGate(nextGate);
            return;
          }
          this.renderInto(host, ctx);
        });
      });

      // v2.5.2 (P0): Clicking any floor node previews its boss & drops inside THIS tower ONLY — never switches gates/towers!
      host.querySelectorAll(".tam-node-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const fl = Number(btn.getAttribute("data-floor") || 1);
          if (frame) this._savedScrollTop = frame.scrollTop;
          this.selectedFloor = fl;
          this._manualPickTower = tower.id;
          this.renderInto(host, ctx);
        });
      });

      const rBtn = host.querySelector("#tam-roadmap-btn");
      if (rBtn && typeof onOpenBossRoadmap === "function") {
        rBtn.addEventListener("click", () => onOpenBossRoadmap(tower.id));
      }

      const resBtn = host.querySelector("#tam-resume-btn");
      if (resBtn && typeof onResumeRun === "function") {
        resBtn.addEventListener("click", () => onResumeRun(tower));
      }

      const startBtn = host.querySelector("#tam-start-btn");
      if (startBtn && typeof onStartTower === "function") {
        startBtn.addEventListener("click", () => {
          if (startBtn.disabled) return;
          startBtn.style.opacity = "0.75";
          onStartTower(tower, startBtn);
        });
      }
    }
  };

  global.MoaathTowerAscentMap = TowerAscentMap;
})(window);

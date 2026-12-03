// Anvil Towers — Interactive Vertical Ascent Map for the Five Towers v2.4.0
// Floors 1 -> 5 -> 10 -> 25 -> 50 -> 100 -> 200 -> 300 -> 400 -> 500
(function (global) {
  "use strict";

  const fmt = (n) => Number(n || 0).toLocaleString("en-US");

  const ASCENT_NODES = [
    { floor: 1,   xPct: 50, gate: "bronze", name: "بوابة القاعدة",       tag: "بداية الصعود",     boss: false },
    { floor: 5,   xPct: 26, gate: "bronze", name: "حارس العتبة الأولى",  tag: "أول استخراج آمن",  boss: true  },
    { floor: 10,  xPct: 72, gate: "bronze", name: "شرفة النيران",        tag: "زعيم ط10",         boss: true  },
    { floor: 25,  xPct: 30, gate: "silver", name: "بوابة الفضة",         tag: "خامات نادرة",      boss: true  },
    { floor: 50,  xPct: 70, gate: "silver", name: "محطة النصف المئوي",   tag: "نقطة حفظ فضية",    boss: true  },
    { floor: 100, xPct: 28, gate: "gold",   name: "حارس المئوية الأولى", tag: "زعيم ط100",        boss: true, major: true },
    { floor: 200, xPct: 72, gate: "gold",   name: "حارس المئوية الثانية",tag: "زعيم ط200",        boss: true, major: true },
    { floor: 300, xPct: 30, gate: "gold",   name: "حارس المئوية الثالثة",tag: "زعيم ط300",        boss: true, major: true },
    { floor: 400, xPct: 70, gate: "gold",   name: "حارس المئوية الرابعة",tag: "زعيم ط400",        boss: true, major: true },
    { floor: 500, xPct: 50, gate: "gold",   name: "قمة البرج (ط500)",    tag: "الزعيم المطلق 👑", boss: true, summit: true }
  ];

  const TOWER_PALETTES = {
    tower_flame_ash:    { icon: "🔥", shortAr: "اللهب والرماد",   accent: "#f97316", glow: "rgba(249,115,22,0.34)", bg: "linear-gradient(180deg, #1b0a0a 0%, #3a120a 48%, #0d0914 100%)" },
    tower_frost_storm:  { icon: "❄️", shortAr: "الصقيع والعاصفة", accent: "#38bdf8", glow: "rgba(56,189,248,0.34)", bg: "linear-gradient(180deg, #06182c 0%, #0f2c4a 48%, #070d1a 100%)" },
    tower_roots_venom:  { icon: "🌿", shortAr: "الجذور والسموم",  accent: "#22c55e", glow: "rgba(34,197,94,0.34)",  bg: "linear-gradient(180deg, #071e14 0%, #0d3622 48%, #070d14 100%)" },
    tower_plague_roots: { icon: "🌿", shortAr: "الجذور والسموم",  accent: "#22c55e", glow: "rgba(34,197,94,0.34)",  bg: "linear-gradient(180deg, #071e14 0%, #0d3622 48%, #070d14 100%)" },
    tower_dawn_eclipse: { icon: "🌑", shortAr: "الكسوف والفجر",   accent: "#a855f7", glow: "rgba(168,85,247,0.36)", bg: "linear-gradient(180deg, #16092b 0%, #2b124c 48%, #080917 100%)" },
    tower_four_legends: { icon: "👑", shortAr: "الأساطير الـ 4",  accent: "#facc15", glow: "rgba(250,204,21,0.38)", bg: "linear-gradient(180deg, #241905 0%, #3b2606 48%, #0c0a14 100%)" }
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
        height: 410px;
        border-radius: 18px;
        overflow-y: auto;
        overflow-x: hidden;
        border: 1.5px solid var(--tp-c, #facc15);
        box-shadow: inset 0 0 36px rgba(0,0,0,0.7), 0 10px 26px rgba(0,0,0,0.5);
        scroll-behavior: smooth;
      }
      .tam-ascent-canvas {
        position: relative;
        width: 100%;
        height: 920px;
        overflow: hidden;
      }
      .tam-ascent-bg-img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0;
        transition: opacity 0.45s ease;
        mix-blend-mode: luminosity;
        pointer-events: none;
      }
      .tam-ascent-bg-img.loaded { opacity: 0.34; }
      .tam-ascent-svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
      }
      .tam-node-btn {
        position: absolute;
        transform: translate(-50%, -50%);
        z-index: 4;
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
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #1e293b, #070c18);
        border: 2.5px solid #475569;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #f8fafc;
        font-size: 13px;
        font-weight: 900;
        box-shadow: 0 6px 16px rgba(0,0,0,0.7);
        overflow: hidden;
        transition: transform 0.14s ease, box-shadow 0.2s ease;
      }
      .tam-node-btn.is-summit .tam-node-orb {
        width: 66px;
        height: 66px;
        border-width: 3px;
        border-color: #fde047;
        box-shadow: 0 0 26px rgba(250, 204, 21, 0.7);
      }
      .tam-node-btn.is-cleared .tam-node-orb {
        border-color: #22c55e;
        box-shadow: 0 0 14px rgba(34, 197, 94, 0.55);
      }
      .tam-node-btn.is-selected .tam-node-orb {
        transform: scale(1.14);
        border-color: #fde047;
        box-shadow: 0 0 22px rgba(250, 204, 21, 0.85);
      }
      .tam-node-orb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .tam-node-floor-pill {
        margin-top: 3px;
        padding: 1px 7px;
        border-radius: 999px;
        background: rgba(7, 12, 24, 0.92);
        border: 1px solid rgba(255,255,255,0.2);
        color: #fde047;
        font-size: 10px;
        font-weight: 900;
        white-space: nowrap;
      }
      .tam-node-sub {
        font-size: 9px;
        color: #cbd5e1;
        text-shadow: 0 1px 4px #000;
        white-space: nowrap;
      }
      .tam-player-marker {
        position: absolute;
        top: -12px;
        right: -18px;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 2px solid #4ade80;
        background: #0b1120;
        box-shadow: 0 0 14px rgba(74, 222, 128, 0.9);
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
        background: linear-gradient(155deg, rgba(19, 28, 49, 0.96), rgba(7, 12, 24, 0.98));
        border: 1.5px solid var(--tp-c, #38bdf8);
        padding: 11px;
      }
    `;
    document.head.appendChild(st);
  }

  const TowerAscentMap = {
    version: "2.4.0",
    selectedTowerId: "tower_flame_ash",
    selectedFloor: 1,

    renderInto(host, ctx) {
      injectStyles();
      const {
        hub, towers, releases, isSandbox, pools, fourTreasury,
        activeRun, liveMats, gateOptions, selectedGateId, useFreeTicket,
        tickets, getSupremeBossForTower, formatCountdown, onSelectGate,
        onStartTower, onResumeRun, onOpenBossRoadmap
      } = ctx;

      if (!towers || !towers.length) return;
      if (!towers.some((t) => t.id === this.selectedTowerId)) {
        this.selectedTowerId = towers[0].id;
      }
      const tower = towers.find((t) => t.id === this.selectedTowerId) || towers[0];
      const pal = TOWER_PALETTES[tower.id] || TOWER_PALETTES.tower_flame_ash;
      const liveStatus = (releases[tower.id] && releases[tower.id].status) || tower.defaultStatus || "available";
      const isLocked = liveStatus !== "available" && !isSandbox;
      const isFour = tower.type === "four_legends";
      const poolInfo = pools[tower.id];
      const activePoolAmt = poolInfo ? Number(poolInfo.remaining_loot_pool || 0) : 100;
      const poolLine = isFour
        ? `👑 خزينة الأساطير: ${fmt(fourTreasury.pool_amount || 0)} عملة`
        : poolInfo
          ? `💎 وعاء 6س: <b style="color:#fde047;">${fmt(activePoolAmt)} عملة</b> • ⏳ ${formatCountdown(poolInfo.window_ends_at)}`
          : `💎 وعاء 6س: <b style="color:#fde047;">100 عملة</b>`;

      const cpMap = (hub.playerState && hub.playerState.checkpoints && hub.playerState.checkpoints[tower.id]) || {};
      const unlockedCps = Object.keys(cpMap).map(Number).filter((n) => n > 0).sort((a, b) => a - b);
      const maxUnlocked = unlockedCps.length ? unlockedCps[unlockedCps.length - 1] : 1;
      const activeFloorHere = (activeRun && activeRun.tower_id === tower.id)
        ? Number(activeRun.current_checkpoint || activeRun.start_floor || 1)
        : maxUnlocked;

      let heroMilestoneFloor = 1;
      for (const nd of ASCENT_NODES) {
        if (nd.floor <= activeFloorHere) heroMilestoneFloor = nd.floor;
      }

      const charId = (global.ArenaApp && global.ArenaApp.profile && global.ArenaApp.profile.activeCharacterId) || "buddy";
      const heroAv = (global.ArenaVoice && global.ArenaVoice.getCharImgUrl)
        ? global.ArenaVoice.getCharImgUrl(charId)
        : `./assets/chars/${charId}.jpg`;

      const supremeBoss = getSupremeBossForTower(tower.id);
      const nodeCount = ASCENT_NODES.length;

      const nodeCoords = ASCENT_NODES.map((nd, idx) => {
        const y = Math.round(865 - (idx / (nodeCount - 1)) * 795);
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

      const selectedNode = ASCENT_NODES.find((n) => n.floor === this.selectedFloor) || ASCENT_NODES[0];
      const activeGate = gateOptions.find((g) => g.id === selectedGateId) || gateOptions[0];
      const lootChips = (activeGate.drops || []).map((mId) => {
        const m = liveMats[mId] || {};
        return `<span style="display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border-radius:8px;background:rgba(2,6,23,0.8);border:1px solid #334155;font-size:10px;color:#e2e8f0;">
          <img src="${hub.resolveAssetIcon(mId)}" style="width:16px;height:16px;object-fit:contain;" />
          <span>${m.ar || mId}</span>
          <b style="color:#fde047;">🪙${fmt(m.refPrice || 0)}</b>
        </span>`;
      }).join("");

      const towerTabsHtml = towers.map((t) => {
        const tp = TOWER_PALETTES[t.id] || TOWER_PALETTES.tower_flame_ash;
        const tStat = (releases[t.id] && releases[t.id].status) || t.defaultStatus || "available";
        const tLocked = tStat !== "available" && !isSandbox;
        const active = t.id === tower.id;
        return `
          <button type="button" class="tam-tower-pill ${active ? "active" : ""}" data-tid="${t.id}" style="--tp-c:${tp.accent};--tp-glow:${tp.glow};opacity:${tLocked ? "0.62" : "1"};">
            <span>${tp.icon}</span>
            <span>${tp.shortAr}</span>
            ${tLocked ? `<span>🔒</span>` : ""}
          </button>
        `;
      }).join("");

      const nodesHtml = nodeCoords.map((nd) => {
        const isCleared = nd.floor <= maxUnlocked && (unlockedCps.length > 0 || nd.floor === 1);
        const isSelected = nd.floor === this.selectedFloor;
        const isHeroHere = nd.floor === heroMilestoneFloor;
        const gateColor = nd.gate === "gold" ? "#facc15" : (nd.gate === "silver" ? "#e2e8f0" : "#fb923c");
        const orbContent = nd.summit
          ? `<img src="${supremeBoss.portrait || "./assets/tower_match/boss_8_phoenix.png"}" alt="" onerror="this.remove();this.parentElement.textContent='👑';" />`
          : (nd.major ? `👑` : (nd.floor === 1 ? pal.icon : `⚔️`));
        return `
          <button type="button" class="tam-node-btn ${nd.summit ? "is-summit" : ""} ${isCleared ? "is-cleared" : ""} ${isSelected ? "is-selected" : ""}" data-floor="${nd.floor}" data-gate="${nd.gate}" style="left:${nd.xPct}%;top:${nd.y}px;">
            <div class="tam-node-orb">
              ${orbContent}
            </div>
            ${isHeroHere ? `<img class="tam-player-marker" src="${heroAv}" onerror="this.src='./assets/chars/buddy.jpg'" title="موقعك الحالي" alt="" />` : ""}
            <div class="tam-node-floor-pill" style="border-color:${gateColor}88;">ط${nd.floor} ${isCleared && nd.floor > 1 ? "✓" : ""}</div>
            <div class="tam-node-sub">${nd.name}</div>
          </button>
        `;
      }).join("");

      host.innerHTML = `
        <div class="tam-tower-tabs">${towerTabsHtml}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:7px 10px;border-radius:11px;background:rgba(15,23,42,0.92);border:1px solid ${pal.accent}66;margin-bottom:8px;font-size:11px;">
          <div>
            <div style="font-weight:900;color:#fff;">${pal.icon} ${tower.ar || tower.nameAr || tower.id}</div>
            <div style="color:#cbd5e1;font-size:10.5px;margin-top:2px;">${poolLine}</div>
          </div>
          <button type="button" id="tam-roadmap-btn" style="padding:5px 9px;border-radius:9px;border:1px solid ${pal.accent};background:#0b1120;color:#fde047;font-size:10.5px;font-weight:800;cursor:pointer;">🗺️ الزعماء</button>
        </div>

        <div class="tam-ascent-frame" id="tam-ascent-frame" style="--tp-c:${pal.accent};background:${pal.bg};">
          <div class="tam-ascent-canvas">
            <img id="tam-bg-img" class="tam-ascent-bg-img" src="./assets/maps/tower_ascent_bg.webp" alt="" />
            <svg class="tam-ascent-svg" viewBox="0 0 360 920" preserveAspectRatio="none">
              <path d="${pathD}" fill="none" stroke="rgba(15,23,42,0.85)" stroke-width="14" stroke-linecap="round"/>
              <path d="${pathD}" fill="none" stroke="${pal.accent}" stroke-width="4" stroke-dasharray="8 7" opacity="0.85" stroke-linecap="round"/>
            </svg>
            ${nodesHtml}
          </div>
        </div>

        <div class="tam-inspector" style="--tp-c:${pal.accent};">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
            <div>
              <strong style="color:#fde047;font-size:13px;">📍 الطابق ${selectedNode.floor}: ${selectedNode.name}</strong>
              <div style="font-size:10.5px;color:#94a3b8;">${selectedNode.tag} • البوابة المختارة: <b style="color:${activeGate.color};">${activeGate.name} (${activeGate.fee})</b></div>
            </div>
            ${selectedNode.summit ? `<span style="font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(250,204,21,0.18);border:1px solid #facc15;color:#fde047;font-weight:900;">👑 قمة 500</span>` : ""}
          </div>
          <div style="font-size:10px;color:#cbd5e1;margin-bottom:6px;">🎁 غنائم ${activeGate.name}:</div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;">${lootChips}</div>
          ${selectedNode.floor >= 100 ? `
            <div style="font-size:10.5px;color:#fca5a5;background:rgba(127,29,29,0.28);border:1px solid rgba(248,113,113,0.45);border-radius:9px;padding:6px 8px;margin-bottom:8px;">
              ☠️ زعيم القمة: <b>${supremeBoss.nameAr}</b> — ${supremeBoss.counterTipAr || ""}
            </div>
          ` : ""}
          ${isLocked
            ? `<div style="padding:9px;border-radius:10px;background:rgba(15,23,42,0.85);border:1px dashed #64748b;color:#94a3b8;font-size:12px;font-weight:800;text-align:center;">🔒 هذا البرج يُفتح في الموسم القادم</div>`
            : (activeRun && activeRun.tower_id === tower.id
              ? `<button type="button" id="tam-resume-btn" style="width:100%;padding:10px;border:none;border-radius:11px;background:linear-gradient(135deg,#22c55e,#15803d);color:#fff;font-weight:900;font-size:13px;cursor:pointer;">▶️ متابعة جولتك النشطة في ${pal.shortAr} (ط${activeFloorHere})</button>`
              : `<button type="button" id="tam-start-btn" style="width:100%;padding:10px;border:none;border-radius:11px;background:linear-gradient(135deg,${pal.accent},#1d4ed8);color:#fff;font-weight:900;font-size:13px;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,0.45);">⚔️ ابدأ الصعود في ${pal.shortAr} (${useFreeTicket && selectedGateId === "bronze" && tickets.remaining > 0 ? "🎫 تذكرة مجانية" : activeGate.fee})</button>`)}
        </div>
      `;

      const bgImg = host.querySelector("#tam-bg-img");
      if (bgImg) {
        const cands = ["./assets/maps/tower_ascent_bg.webp", "./assets/maps/tower_ascent_bg.jpg", "./assets/maps/tower_ascent_bg.png"];
        let i = 0;
        bgImg.onload = () => bgImg.classList.add("loaded");
        bgImg.onerror = () => {
          i++;
          if (i < cands.length) bgImg.src = cands[i];
          else bgImg.style.display = "none";
        };
      }

      const frame = host.querySelector("#tam-ascent-frame");
      const selCoord = nodeCoords.find((n) => n.floor === this.selectedFloor) || nodeCoords[0];
      if (frame && selCoord) {
        requestAnimationFrame(() => {
          frame.scrollTop = Math.max(0, selCoord.y - frame.clientHeight * 0.55);
        });
      }

      host.querySelectorAll(".tam-tower-pill").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.selectedTowerId = btn.getAttribute("data-tid");
          this.selectedFloor = 1;
          this.renderInto(host, ctx);
        });
      });

      host.querySelectorAll(".tam-node-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const fl = Number(btn.getAttribute("data-floor") || 1);
          const gId = btn.getAttribute("data-gate") || "bronze";
          this.selectedFloor = fl;
          if (typeof onSelectGate === "function" && gId !== selectedGateId) {
            onSelectGate(gId);
            return;
          }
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
        startBtn.addEventListener("click", () => onStartTower(tower, startBtn));
      }
    }
  };

  global.MoaathTowerAscentMap = TowerAscentMap;
})(window);

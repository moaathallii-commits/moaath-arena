/**
 * Infinite Evolution — Endgame Arena & Clans Hub UI (v2.5.2 Build #237)
 * - Clean production title (zero dev tags)
 * - Sequential Raid Boss Unlock (T1 -> T10) + Recommended CP Readiness Badge
 * - Updated Endless rewards summary (6 coins/km, +18 coins & +16% HP per boss)
 */
import { t, getLang } from '../config/i18n.js';
import {
  ENDLESS_CONFIG, RAID_BOSSES_10, ACHIEVEMENTS_20,
  CLAN_CREATE_COST, CLAN_WEEKLY_TARGET_DMG, CLAN_EMBLEMS,
  resolveLeagueTier, getAchievementMetricValue, getRaidDailyState,
  isRaidBossUnlocked, calcPlayerCombatPower, getCpReadiness, SKILL_LEAGUE_CONFIG, getSkillLeagueDailyState
} from '../config/endgame_e2.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';
import { haptics } from '../core/haptics.js';

const fmtNum = (n) => Number(n || 0).toLocaleString('en-US');

class EndgameE2UI {
  constructor() {
    this.activeTab = 'endless';
    this.leagueBoardMode = 'general';
    this.selectedEmblem = '🛡️';
    this.handlers = {};
    this.leaderboardCache = null;
    this.clansCache = null;
    this._boundClose = false;
  }

  setLaunchHandlers(handlers = {}) {
    this.handlers = { ...this.handlers, ...handlers };
  }

  open(tab = 'endless') {
    const modal = document.getElementById('modal-endgame-e2');
    if (!modal) return;
    if (!this._boundClose) {
      this._boundClose = true;
      document.getElementById('btn-e2-close')?.addEventListener('click', () => this.close());
    }
    this.activeTab = tab;
    audio.playClick();
    modal.classList.remove('hidden');
    this.render();
    if (tab === 'league') this._refreshLeaderboard();
    if (tab === 'clans') this._refreshClans();
  }

  close() {
    document.getElementById('modal-endgame-e2')?.classList.add('hidden');
  }

  async _refreshLeaderboard() {
    try {
      const res = await api.getLeagueLeaderboard();
      if (res?.ok) {
        this.leaderboardCache = res;
        if (this.activeTab === 'league') this.render();
      }
    } catch { /* fallback already rendered */ }
  }

  async _refreshClans() {
    try {
      const res = await api.getClansHub();
      if (res?.ok) {
        this.clansCache = res;
        if (this.activeTab === 'clans') this.render();
      }
    } catch { /* fallback already rendered */ }
  }

  render() {
    const body = document.getElementById('e2-modal-body');
    const titleEl = document.getElementById('e2-modal-title');
    const closeBtn = document.getElementById('btn-e2-close');
    if (!body) return;

    const isAr = getLang() !== 'en';
    if (titleEl) titleEl.textContent = isAr ? '⚔️ ساحة التحديات والعشائر' : '⚔️ Arena Challenges & Clans';
    if (closeBtn) closeBtn.textContent = t('close');

    const tabsHtml = `
      <div class="e2-tabs-row">
        <button class="e2-tab-btn ${this.activeTab === 'endless' ? 'active' : ''}" data-e2-tab="endless">∞ ${isAr ? 'اللانهائي' : 'Endless'}</button>
        <button class="e2-tab-btn ${this.activeTab === 'raids' ? 'active' : ''}" data-e2-tab="raids">👹 ${isAr ? 'الغارات' : 'Raids'}</button>
        <button class="e2-tab-btn ${this.activeTab === 'league' ? 'active' : ''}" data-e2-tab="league">🏅 ${isAr ? 'الدوري' : 'League'}</button>
        <button class="e2-tab-btn ${this.activeTab === 'clans' ? 'active' : ''}" data-e2-tab="clans">🛡️ ${isAr ? 'العشائر' : 'Clans'}</button>
      </div>
    `;

    let content = '';
    if (this.activeTab === 'endless') content = this._renderEndless(isAr);
    else if (this.activeTab === 'raids') content = this._renderRaids(isAr);
    else if (this.activeTab === 'league') content = this._renderLeagueAndAchievements(isAr);
    else content = this._renderClans(isAr);

    body.innerHTML = tabsHtml + `<div class="e2-pane-scroll">${content}</div>`;

    body.querySelectorAll('[data-e2-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playClick();
        this.activeTab = btn.dataset.e2Tab;
        this.render();
        if (this.activeTab === 'league') this._refreshLeaderboard();
        if (this.activeTab === 'clans') this._refreshClans();
      });
    });

    this._bindActiveTabEvents(body, isAr);
  }

  _renderEndless(isAr) {
    const p = api.player || {};
    const bestM = Math.floor(Number(p.bestEndlessMeters || 0));
    const lg = resolveLeagueTier(p.league?.weeklyScore || 0);
    const myCp = calcPlayerCombatPower(p);
    return `
      <div class="e2-hero-banner endless">
        <div class="e2-hero-kicker">∞ ${isAr ? 'الطريق السريع اللانهائي' : 'ENDLESS HIGHWAY'}</div>
        <h3>${isAr ? 'سباق بقاء لا ينتهي — اكسر رقمك القياسي!' : 'Infinite Survival — Break Your Record!'}</h3>
        <div class="e2-stat-grid">
          <div class="e2-stat-box">
            <small>${isAr ? 'رقمك القياسي' : 'Best Distance'}</small>
            <strong class="gold" dir="ltr">${fmtNum(bestM)} m</strong>
          </div>
          <div class="e2-stat-box">
            <small>${isAr ? 'قوة مركبتك (CP)' : 'Your Power (CP)'}</small>
            <strong class="cyan" dir="ltr">⚡ ${fmtNum(myCp)}</strong>
          </div>
        </div>
      </div>

      <div class="e2-rules-card">
        <div>🌍 ${isAr ? `تتبدّل البيئة والطريق تلقائياً كل <strong>${fmtNum(ENDLESS_CONFIG.biomeStepMeters)} متر</strong>` : `Biome & highway swap automatically every <strong>${fmtNum(ENDLESS_CONFIG.biomeStepMeters)}m</strong>`}</div>
        <div>☠ ${isAr ? `يدخل زعيم تحدٍّ كل <strong>${fmtNum(ENDLESS_CONFIG.bossStepMeters)} متر</strong> (مكافأة +${ENDLESS_CONFIG.bossKillBonusCoins} عملة وإصلاح +${Math.round(ENDLESS_CONFIG.bossKillHealPct * 100)}% درع)` : `Challenge Boss every <strong>${fmtNum(ENDLESS_CONFIG.bossStepMeters)}m</strong> (+${ENDLESS_CONFIG.bossKillBonusCoins} coins & +${Math.round(ENDLESS_CONFIG.bossKillHealPct * 100)}% heal)`}</div>
        <div>🪙 ${isAr ? `مكافآت مسافة متوازنة (${ENDLESS_CONFIG.coinsPerKm} عملة/كم) + عمولة الإحالة 2% + نقاط دوري أسبوعي` : `Balanced distance rewards (${ENDLESS_CONFIG.coinsPerKm} coins/km) + 2% referral + League pts`}</div>
      </div>

      <button class="btn-3d btn-3d-launch" style="width:100%" id="btn-e2-launch-endless">
        <span class="btn-sweep"></span>
        <span>∞ ${isAr ? 'انطلق في الطور اللانهائي' : 'LAUNCH ENDLESS RUN'}</span>
      </button>
    `;
  }

  _renderRaids(isAr) {
    const p = api.player || {};
    const st = getRaidDailyState(p, api.getTrustedNowMs());
    const kills = p.firstBossKills || {};
    const myCp = calcPlayerCombatPower(p);
    const crateLabel = (cid) => {
      if (cid === 'crate_omega') return isAr ? 'صندوق أوميغا' : 'Omega Crate';
      if (cid === 'crate_gold') return isAr ? 'صندوق ذهبي' : 'Gold Crate';
      if (cid === 'crate_silver') return isAr ? 'صندوق فضي' : 'Silver Crate';
      return isAr ? 'صندوق برونزي' : 'Bronze Crate';
    };

    const rows = RAID_BOSSES_10.map((rb) => {
      const beaten = Boolean(kills[rb.id]);
      const unlocked = isRaidBossUnlocked(rb.id, p);
      const rd = getCpReadiness(myCp, rb.recCp);
      return `
        <div class="e2-raid-card ${beaten ? 'beaten' : ''} ${unlocked ? '' : 'locked-raid'}" style="border-color:${unlocked ? rb.accentColor + '66' : 'rgba(148,163,184,0.22)'}">
          <img class="e2-raid-img" src="${rb.asset}" alt="${rb.nameAr}" />
          <div class="e2-raid-info">
            <div class="e2-raid-top">
              <span class="e2-tier-pill" style="background:${rb.accentColor}26;color:${rb.accentColor}" dir="ltr">T${rb.tier}</span>
              <strong>${isAr ? rb.nameAr : rb.nameEn}</strong>
              ${beaten ? '<span class="e2-done-tick">✓</span>' : (!unlocked ? '<span>🔒</span>' : '')}
            </div>
            <div class="e2-raid-meta" dir="ltr">
              <span style="color:${rd.color}">⚡ CP ${fmtNum(rb.recCp)}</span>
              <span class="gold">🪙 +${rb.rewardCoins}</span>
              <span class="cyan">🎁 ${crateLabel(rb.rewardCrate)}</span>
            </div>
          </div>
          ${unlocked
            ? `<button class="btn-3d btn-3d-compact ${st.left > 0 ? 'btn-3d-gold' : 'btn-3d-dark'}" data-launch-raid="${rb.id}" ${st.left <= 0 ? 'disabled' : ''}>
                 ⚔ ${isAr ? 'تحدّي' : 'Raid'}
               </button>`
            : `<button class="btn-3d btn-3d-compact btn-3d-dark" disabled>🔒 T${rb.tier - 1}</button>`
          }
        </div>
      `;
    }).join('');

    return `
      <div class="e2-raid-header-pill">
        <span>👹 ${isAr ? 'غارات العمالقة الـ 10' : '10 Titan Boss Raids'} • <strong class="cyan" dir="ltr">⚡ CP ${fmtNum(myCp)}</strong></span>
        <strong class="${st.left > 0 ? 'gold' : 'red'}" dir="ltr">${st.left}/${st.max}</strong>
      </div>
      <div class="e2-raid-list">${rows}</div>
    `;
  }

  _renderLeagueAndAchievements(isAr) {
    const p = api.player || {};
    const lg = resolveLeagueTier(p.league?.weeklyScore || 0);
    const activeTitle = p.achievements?.activeTitle || '';
    const claimed = p.achievements?.claimed || {};

    const skState = getSkillLeagueDailyState(p, api.getTrustedNowMs());
    const mySkillBest = Math.floor(Number(p.league?.skillBest || 0));
    const isSkillTab = this.leagueBoardMode === 'skill';
    const rawBoard = isSkillTab
      ? (this.leaderboardCache?.skillLeaderboard || [{ displayName: p.displayName || '\u0628\u0637\u0644 \u0627\u0644\u0637\u0631\u064a\u0642', weeklyScore: mySkillBest, title: activeTitle, isMe: true }])
      : (this.leaderboardCache?.leaderboard || [{ displayName: p.displayName || '\u0628\u0637\u0644 \u0627\u0644\u0637\u0631\u064a\u0642', weeklyScore: lg.score, bestEndlessMeters: p.bestEndlessMeters || 0, title: activeTitle, isMe: true }]);
    const boardRows = rawBoard.slice(0, 10).map((row, idx) => `
      <div class="e2-lb-row ${row.isMe ? 'me' : ''}">
        <span class="e2-lb-rank" dir="ltr">#${idx + 1}</span>
        <div class="e2-lb-name">
          <strong>${row.displayName || '\u0628\u0637\u0644'}</strong>
          ${row.title ? `<small class="gold">\u00ab${row.title}\u00bb</small>` : ''}
        </div>
        <span class="e2-lb-score gold" dir="ltr">${fmtNum(row.weeklyScore)} pt</span>
      </div>
    `).join('');
    /* v2.5.8 unified dual boardRows above */

    const readyAchIds = ACHIEVEMENTS_20
      .filter((a) => !claimed[a.id] && getAchievementMetricValue(p, a.metric) >= a.target)
      .map((a) => a.id);
    const sortedAchs = [...ACHIEVEMENTS_20].sort((a, b) => {
      const aC = Boolean(claimed[a.id]);
      const bC = Boolean(claimed[b.id]);
      const aD = !aC && getAchievementMetricValue(p, a.metric) >= a.target;
      const bD = !bC && getAchievementMetricValue(p, b.metric) >= b.target;
      const score = (done, clm) => (done ? 0 : (!clm ? 1 : 2));
      return score(aD, aC) - score(bD, bC);
    });
    const achRows = sortedAchs.map((a) => {
      const curVal = getAchievementMetricValue(p, a.metric);
      const isDone = curVal >= a.target;
      const isClaimed = Boolean(claimed[a.id]);
      const titleTxt = isAr ? a.titleAr : a.titleEn;
      const isEquipped = activeTitle && (activeTitle === a.titleAr || activeTitle === a.titleEn);
      return `
        <div class="e2-ach-row ${isClaimed ? 'claimed' : (isDone ? 'ready' : '')}">
          <div class="e2-ach-info">
            <strong>🏅 ${titleTxt}</strong>
            <small>${isAr ? a.descAr : a.descEn} (<span dir="ltr">${fmtNum(Math.min(curVal, a.target))}/${fmtNum(a.target)}</span>)</small>
            <div class="e2-ach-rew" dir="ltr">🪙 +${a.coins} • ⚡ +${a.xp} XP</div>
          </div>
          ${isClaimed
            ? `<button class="btn-3d btn-3d-compact ${isEquipped ? 'btn-3d-green' : 'btn-3d-cyan'}" data-equip-title="${titleTxt}">
                 ${isEquipped ? (isAr ? 'مُفعّل ✓' : 'Active ✓') : (isAr ? 'ارتداء' : 'Equip')}
               </button>`
            : `<button class="btn-3d btn-3d-compact ${isDone ? 'btn-3d-gold' : 'btn-3d-dark'}" data-claim-ach="${a.id}" ${isDone ? '' : 'disabled'}>
                 ${isDone ? t('loClaimBtn') : `${Math.min(99, Math.floor((curVal / a.target) * 100))}%`}
               </button>`
          }
        </div>
      `;
    }).join('');

    return `
      <div class="e2-league-card" style="border-color:${lg.current.color}">
        <div class="e2-lg-top">
          <span class="e2-lg-ico">${lg.current.icon}</span>
          <div class="e2-lg-meta">
            <strong style="color:${lg.current.color}">${isAr ? lg.current.nameAr : lg.current.nameEn}</strong>
            <small>${isAr ? 'نقاط هذا الأسبوع:' : 'Weekly Score:'} <strong class="gold" dir="ltr">${fmtNum(lg.score)}</strong> ${lg.next ? ` / ${fmtNum(lg.next.minScore)}` : 'MAX'}</small>
          </div>
          ${activeTitle ? `<span class="e2-title-chip">👑 ${activeTitle}</span>` : ''}
        </div>
        <div class="res-xp-track"><div class="res-xp-fill" style="width:${lg.pct}%;background:${lg.current.color}"></div></div>
      </div>

      <div class="e2-skill-league-card">
        <div class="e2-sk-head">
          <div>
            <strong>\u2696 ${isAr ? '\u0628\u0637\u0648\u0644\u0629 \u0627\u0644\u0645\u0647\u0627\u0631\u0629 \u0627\u0644\u0639\u0627\u062f\u0644\u0629 (CP \u0645\u0648\u062d\u0651\u062f)' : 'Fair-Play Skill League (Equal CP)'}</strong>
            <small>${isAr ? '\u0642\u0648\u0629 \u0645\u062a\u0633\u0627\u0648\u064a\u0629 \u0644\u0644\u062c\u0645\u064a\u0639 (Lv.10) \u2022 \u0627\u0644\u0645\u0647\u0627\u0631\u0629 \u0648\u0627\u0644\u062a\u0641\u0627\u062f\u064a \u0641\u0642\u0637!' : 'Equalized Lv.10 CP for all players -- pure skill!'}</small>
          </div>
          <span class="e2-sk-best" dir="ltr">\u26a1 ${fmtNum(mySkillBest)} pt</span>
        </div>
        <button class="btn-3d ${skState.left > 0 ? 'btn-3d-cyan' : 'btn-3d-dark'}" style="width:100%" id="btn-e2-launch-skill" ${skState.left <= 0 ? 'disabled' : ''}>
          \u2696 ${isAr ? ('\u0627\u0628\u062f\u0623 \u062c\u0648\u0644\u0629 \u0627\u0644\u0645\u0647\u0627\u0631\u0629 (' + skState.left + '/' + skState.max + ' \u0645\u062c\u0627\u0646\u0627\u064b)') : ('PLAY SKILL LEAGUE (' + skState.left + '/' + skState.max + ' FREE)')}
        </button>
      </div>

      <div class="e2-lb-switch">
        <button type="button" class="e2-lb-sw-btn ${!isSkillTab ? 'active' : ''}" data-lb-mode="general">${isAr ? '\u0627\u0644\u062f\u0648\u0631\u064a \u0627\u0644\u0639\u0627\u0645' : 'General League'}</button>
        <button type="button" class="e2-lb-sw-btn ${isSkillTab ? 'active' : ''}" data-lb-mode="skill">\u2696 ${isAr ? '\u0628\u0637\u0648\u0644\u0629 \u0627\u0644\u0645\u0647\u0627\u0631\u0629' : 'Skill League'}</button>
      </div>

      <div class="e2-sec-lbl">🏆 ${isAr ? 'لوحة صدارة الدوري الأسبوعي' : 'Weekly League Leaderboard'}</div>
      <div class="e2-lb-list">${boardRows}</div>

      <div class="e2-sec-lbl" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <span>\ud83c\udf96\ufe0f ${isAr ? '\u0627\u0644\u0625\u0646\u062c\u0627\u0632\u0627\u062a \u0648\u0627\u0644\u0623\u0644\u0642\u0627\u0628 (20)' : '20 Achievements & Titles'}</span>
        ${readyAchIds.length > 0 ? `<button type="button" class="btn-3d btn-3d-gold btn-3d-compact" id="btn-e2-claim-all-ach">${isAr ? ('\u2728 \u0627\u0633\u062a\u0644\u0627\u0645 \u0627\u0644\u0643\u0644 (' + readyAchIds.length + ')') : ('\u2728 Claim All (' + readyAchIds.length + ')')}</button>` : ''}
      </div>
      <div class="e2-ach-list">${achRows}</div>
    `;
  }

  _renderClans(isAr) {
    const hub = this.clansCache || api.getLocalClansFallback();
    const myClan = hub?.myClan || null;
    const topClans = hub?.clans || [];

    if (myClan) {
      const dmg = Math.floor(Number(myClan.weeklyDamage || 0));
      const pct = Math.min(100, Math.round((dmg / CLAN_WEEKLY_TARGET_DMG) * 100));
      const canClaim = dmg >= CLAN_WEEKLY_TARGET_DMG && !hub?.weeklyClaimed;
      const membersHtml = (myClan.membersList || []).slice(0, 12).map((m) => `
        <div class="e2-lb-row">
          <span class="e2-lb-rank">${m.role === 'leader' ? '👑' : '⚔️'}</span>
          <div class="e2-lb-name"><strong>${m.name}</strong></div>
          <span class="e2-lb-score cyan" dir="ltr">${fmtNum(m.contrib || 0)} dmg</span>
        </div>
      `).join('');

      return `
        <div class="e2-clan-hero">
          <div class="e2-clan-emblem">${myClan.emblem || '🛡️'}</div>
          <div class="e2-clan-meta">
            <strong>[${myClan.tag}] ${myClan.name}</strong>
            <small>${isAr ? 'الأعضاء:' : 'Members:'} <span dir="ltr">${myClan.memberCount || 1}/30</span> • ${isAr ? 'القوة:' : 'Power:'} <span dir="ltr">${fmtNum(myClan.totalScore || 0)}</span></small>
          </div>
          <button class="btn-3d btn-3d-dark btn-3d-compact" id="btn-clan-leave">${isAr ? 'مغادرة' : 'Leave'}</button>
        </div>

        <div class="e2-clan-raid-box">
          <div class="e2-lg-meta">
            <strong class="gold">🔥 ${isAr ? 'تحدي الغارة الأسبوعي الجماعي' : 'Weekly Clan Raid Chest'}</strong>
            <small dir="ltr">${fmtNum(dmg)} / ${fmtNum(CLAN_WEEKLY_TARGET_DMG)} DMG (${pct}%)</small>
          </div>
          <div class="res-xp-track" style="margin:6px 0"><div class="res-xp-fill" style="width:${pct}%"></div></div>
          <button class="btn-3d ${canClaim ? 'btn-3d-gold' : 'btn-3d-dark'}" style="width:100%" id="btn-clan-claim-weekly" ${canClaim ? '' : 'disabled'}>
            ${hub?.weeklyClaimed ? (isAr ? 'تم استلام صندوق هذا الأسبوع ✓' : 'Weekly Chest Claimed ✓') : (canClaim ? (isAr ? '🎁 استلام صندوق العشيرة (+120 عملة + صندوق فضي)' : '🎁 Claim Clan Chest (+120 Coins + Silver Crate)') : (isAr ? 'العب الغارات واللانهائي لرفع ضرر العشيرة' : 'Play Raids & Endless to build Clan Damage'))}
          </button>
        </div>

        <div class="e2-sec-lbl">👥 ${isAr ? 'أبطال العشيرة' : 'Clan Roster'}</div>
        <div class="e2-lb-list">${membersHtml || `<div class="panel-sub">${isAr ? 'أنت قائد العشيرة!' : 'You lead this clan!'}</div>`}</div>
      `;
    }

    const emblemsHtml = CLAN_EMBLEMS.map((em) => `
      <button type="button" class="e2-emblem-btn ${this.selectedEmblem === em ? 'active' : ''}" data-pick-emblem="${em}">${em}</button>
    `).join('');

    const listHtml = topClans.map((c) => `
      <div class="e2-clan-row">
        <span class="e2-clan-row-ico">${c.emblem || '🛡️'}</span>
        <div class="e2-clan-row-info">
          <strong>[${c.tag}] ${c.name}</strong>
          <small dir="ltr">👥 ${c.memberCount || 1}/30 • 🔥 ${fmtNum(c.weeklyDamage || 0)} dmg</small>
        </div>
        <button class="btn-3d btn-3d-cyan btn-3d-compact" data-join-clan="${c.id}">${isAr ? 'انضمام' : 'Join'}</button>
      </div>
    `).join('');

    return `
      <div class="e2-clan-create-card">
        <div class="e2-sec-lbl" style="margin-top:0">🛡️ ${isAr ? `إنشاء عشيرة جديدة (${CLAN_CREATE_COST} عملة)` : `Create New Clan (${CLAN_CREATE_COST} Coins)`}</div>
        <div class="e2-emblem-row">${emblemsHtml}</div>
        <div class="e2-clan-inputs">
          <input id="input-clan-name" type="text" maxlength="20" placeholder="${isAr ? 'اسم العشيرة (مثال: صقور الشام)' : 'Clan Name'}" />
          <input id="input-clan-tag" type="text" maxlength="5" placeholder="${isAr ? 'الرمز (SYR)' : 'TAG'}" dir="ltr" />
        </div>
        <div id="e2-clan-msg" class="form-msg"></div>
        <button class="btn-3d btn-3d-gold" style="width:100%" id="btn-clan-create">
          🛡️ ${isAr ? `تأسيس العشيرة — ${CLAN_CREATE_COST} عملة` : `Create Clan — ${CLAN_CREATE_COST} Coins`}
        </button>
      </div>

      <div class="e2-sec-lbl">🏆 ${isAr ? 'العشائر النشطة (انضمام فوري)' : 'Active Clans (Instant Join)'}</div>
      <div class="e2-clan-list">${listHtml || `<div class="panel-sub">${isAr ? 'كن أول من يؤسس عشيرة في السيرفر!' : 'Be the first to found a Clan!'}</div>`}</div>
    `;
  }

  _bindActiveTabEvents(body, isAr) {
    body.querySelector('#btn-e2-launch-endless')?.addEventListener('click', () => {
      audio.playClick();
      this.close();
      this.handlers.onLaunchEndless?.();
    });

    body.querySelector('#btn-e2-launch-skill')?.addEventListener('click', () => {
      audio.playClick();
      this.close();
      this.handlers.onLaunchSkillLeague?.();
    });

    body.querySelectorAll('[data-lb-mode]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.playClick();
        this.leagueBoardMode = b.dataset.lbMode;
        this.render();
      });
    });

    body.querySelectorAll('[data-launch-raid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rbId = btn.dataset.launchRaid;
        audio.playClick();
        this.close();
        this.handlers.onLaunchRaid?.(rbId);
      });
    });

    body.querySelector('#btn-e2-claim-all-ach')?.addEventListener('click', async () => {
      const pNow = api.player || {};
      const clNow = pNow.achievements?.claimed || {};
      const list = ACHIEVEMENTS_20.filter((a) => !clNow[a.id] && getAchievementMetricValue(pNow, a.metric) >= a.target);
      for (const a of list) {
        try { await api.claimAchievement(a.id); } catch {}
      }
      if (list.length) { audio.playUpgrade(); haptics.success(); this.render(); }
    });

    body.querySelectorAll('[data-claim-ach]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await api.claimAchievement(btn.dataset.claimAch);
          audio.playUpgrade();
          haptics.success();
          this.render();
        } catch (err) {
          console.warn('[E2] claimAchievement:', err.message);
        }
      });
    });

    body.querySelectorAll('[data-equip-title]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await api.equipPlayerTitle(btn.dataset.equipTitle);
          audio.playClick();
          this.render();
        } catch { /* ignore */ }
      });
    });

    body.querySelectorAll('[data-pick-emblem]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedEmblem = btn.dataset.pickEmblem;
        audio.playClick();
        this.render();
      });
    });

    body.querySelector('#btn-clan-create')?.addEventListener('click', async () => {
      const name = (body.querySelector('#input-clan-name')?.value || '').trim();
      const tag = (body.querySelector('#input-clan-tag')?.value || '').trim().toUpperCase();
      const msg = body.querySelector('#e2-clan-msg');
      if (name.length < 3 || tag.length < 2) {
        if (msg) { msg.className = 'form-msg err'; msg.textContent = isAr ? 'أدخل اسماً (3+ أحرف) ورمزاً (2–5 أحرف).' : 'Enter name (3+ chars) & tag (2-5 chars).'; }
        return;
      }
      try {
        await api.createClan({ name, tag, emblem: this.selectedEmblem });
        audio.playUpgrade();
        haptics.success();
        this.clansCache = null;
        await this._refreshClans();
        this.render();
      } catch (err) {
        if (msg) {
          msg.className = 'form-msg err';
          msg.textContent = err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message;
        }
      }
    });

    body.querySelectorAll('[data-join-clan]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await api.joinClan(btn.dataset.joinClan);
          audio.playUpgrade();
          this.clansCache = null;
          await this._refreshClans();
          this.render();
        } catch { /* ignore */ }
      });
    });

    body.querySelector('#btn-clan-leave')?.addEventListener('click', async () => {
      try {
        await api.leaveClan();
        audio.playClick();
        this.clansCache = null;
        await this._refreshClans();
        this.render();
      } catch { /* ignore */ }
    });

    body.querySelector('#btn-clan-claim-weekly')?.addEventListener('click', async () => {
      try {
        await api.claimClanWeeklyChest();
        audio.playUpgrade();
        haptics.success();
        this.clansCache = null;
        await this._refreshClans();
        this.render();
      } catch { /* ignore */ }
    });
  }
}

export const endgameE2UI = new EndgameE2UI();

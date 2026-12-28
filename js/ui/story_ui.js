/**
 * Infinite Evolution — Full-Screen 9:16 Portrait Story Cutscene & 25-Chapter Saga Map (v2.4.9 Build #235)
 * Aligned 100% with live #modal-story-briefing DOM & story_lore.js exports (SAGA_ARCS, CHAPTER_LORE_25, BOOK_TWO_TEASER).
 * - Renders vertical 9:16 key art (assets/story/story_act_01..05_portrait.webp) full-screen on mobile!
 * - Uses STAGES_PER_CHAPTER = 7 (14 Ch = 98 Stages, 25 Ch = 175 Stages) + Chapter 25 Open-Ended Core Escape Cutscene!
 */
import { t, getLang, localizeName } from '../config/i18n.js';
import { IE_REGISTRY, STAGES_PER_CHAPTER } from '../config/registry.js';
import {
  SAGA_ARCS, CHAPTER_LORE_25, BOOK_TWO_TEASER,
  getChapterStory, getSagaArcForChapter, markChapterBriefingSeen
} from '../config/story_lore.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';
import { getArcCinematic, hasSeenArcCinematic, markArcCinematicSeen } from '../config/story_cinematics.js';

const ACT_PORTRAIT_ASSETS = Object.freeze({
  1: 'assets/story/ch_01.webp',
  2: 'assets/story/ch_06.webp',
  3: 'assets/story/ch_11.webp',
  4: 'assets/story/ch_15.webp',
  5: 'assets/story/ch_21.webp',
  finale: 'assets/story/story_finale_escape_portrait.webp'
});

const ACT_FALLBACK_GRADIENTS = Object.freeze({
  1: 'radial-gradient(circle at 50% 22%, rgba(245,158,11,0.45), rgba(12,18,36,0.98) 70%)',
  2: 'radial-gradient(circle at 50% 22%, rgba(14,165,233,0.42), rgba(8,16,30,0.98) 70%)',
  3: 'radial-gradient(circle at 50% 22%, rgba(168,85,247,0.48), rgba(10,10,32,0.98) 70%)',
  4: 'radial-gradient(circle at 50% 22%, rgba(244,63,94,0.46), rgba(14,8,24,0.98) 70%)',
  5: 'radial-gradient(circle at 50% 22%, rgba(250,204,21,0.46), rgba(16,8,28,0.98) 70%)',
  finale: 'radial-gradient(circle at 50% 24%, rgba(250,204,21,0.52), rgba(59,7,100,0.92) 48%, rgba(5,7,18,0.99) 82%)'
});

class StoryUI {
  constructor() {
    this.viewMode = 'briefing'; // briefing | saga | finale
    this.currentChapter = 1;
    this.onDeployCallback = null;
    this.activeArcNum = 1;
    this.slideIdx = 0;
    this._slideTmr = null;
  }

  _getModal() {
    return document.getElementById('modal-story-briefing');
  }

  hasSeenOpeningHook() {
    try { return localStorage.getItem('ie_opening_story_seen_v1') === '1'; } catch { return false; }
  }

  openOpeningHook(onDone = null, force = false) {
    if (!force && this.hasSeenOpeningHook()) {
      if (typeof onDone === 'function') onDone();
      return false;
    }
    const modal = this._getModal();
    if (!modal) {
      if (typeof onDone === 'function') onDone();
      return false;
    }
    try { localStorage.setItem('ie_opening_story_seen_v1', '1'); } catch {}
    this.viewMode = 'opening';
    this.onDeployCallback = typeof onDone === 'function' ? onDone : null;
    this.render();
    modal.classList.remove('hidden');
    return true;
  }

  openChapterBriefing(chapterNum, onDeploy = null) {
    const modal = this._getModal();
    if (!modal) {
      if (onDeploy) onDeploy();
      return;
    }
    this.currentChapter = Math.max(1, Math.min(25, Number(chapterNum) || 1));
    this.viewMode = 'briefing';
    this.onDeployCallback = onDeploy;
    markChapterBriefingSeen(this.currentChapter);
    const arcForCh = getSagaArcForChapter(this.currentChapter);
    if (arcForCh && this.currentChapter === arcForCh.range[0] && !hasSeenArcCinematic(arcForCh.num)) {
      this.activeArcNum = arcForCh.num;
      this.slideIdx = 0;
      this.viewMode = 'cinematic';
      markArcCinematicSeen(arcForCh.num);
    }
    audio.playClick();
    this.render();
    modal.classList.remove('hidden');
  }

  openSagaMap(chapterNum = 1) {
    const modal = this._getModal();
    if (!modal) return;
    this.currentChapter = Math.max(1, Math.min(25, Number(chapterNum) || 1));
    this.viewMode = 'saga';
    this.onDeployCallback = null;
    audio.playClick();
    this.render();
    modal.classList.remove('hidden');
  }

  openArcCinematic(arcNum = 1, onDeploy = null) {
    const modal = this._getModal();
    if (!modal) { if (onDeploy) onDeploy(); return; }
    this.activeArcNum = Math.max(1, Math.min(5, Number(arcNum) || 1));
    this.slideIdx = 0;
    this.viewMode = 'cinematic';
    this.onDeployCallback = onDeploy;
    markArcCinematicSeen(this.activeArcNum);
    audio.playClick();
    this.render();
    modal.classList.remove('hidden');
  }

  openFinaleCoreEscape() {
    const modal = this._getModal();
    if (!modal) return;
    this.currentChapter = 25;
    this.viewMode = 'finale';
    this.onDeployCallback = null;
    audio.playBossWarning?.();
    this.render();
    modal.classList.remove('hidden');
  }

  close(triggerDeploy = false) {
    if (this._slideTmr) { clearTimeout(this._slideTmr); this._slideTmr = null; }
    audio.stopVoice?.();
    const modal = this._getModal();
    modal?.classList.remove('story-fs-mode');
    modal?.classList.add('hidden');
    const cb = this.onDeployCallback;
    this.onDeployCallback = null;
    if (triggerDeploy && typeof cb === 'function') cb();
  }

  render() {
    const modal = this._getModal();
    const body = document.getElementById('story-modal-body');
    const titleEl = document.getElementById('story-modal-title');
    const deployBtn = document.getElementById('btn-story-deploy');
    const closeBtn = document.getElementById('btn-story-close');
    if (!body || !modal) return;

    const isAr = getLang() !== 'en';
    const lore = getChapterStory(this.currentChapter);
    const arc = getSagaArcForChapter(this.currentChapter);
    const unlockedStage = Math.max(1, Number(api.player?.campaignStage || 1));
    const unlockedCh = Math.ceil(unlockedStage / STAGES_PER_CHAPTER);
    const playableCount = IE_REGISTRY.getAllChapters().length;

    // 1. FULL-SCREEN 9:16 PORTRAIT BRIEFING CUTSCENE
    if (this.viewMode === 'cinematic') {
      /* v563_cin_narrator */ if (this.slideIdx === 0) { const arcStartCh = [1, 1, 6, 11, 15, 21][this.activeArcNum || 1] || 1; audio.speakStoryNarration?.(this.currentChapter || arcStartCh); }
      if (this._slideTmr) { clearTimeout(this._slideTmr); this._slideTmr = null; }
      modal.classList.add('story-fs-mode');
      const cin = getArcCinematic(this.activeArcNum);
      const slide = cin.slides[this.slideIdx] || cin.slides[0];
      const cmd = IE_REGISTRY.getCommanderSafe(cin.commanderId);
      const fbGrad = ACT_FALLBACK_GRADIENTS[cin.arcNum] || ACT_FALLBACK_GRADIENTS[1];
      const hasDeploy = typeof this.onDeployCallback === 'function';
      const isLast = this.slideIdx >= cin.slides.length - 1;

      if (cmd && slide?.voiceCue) {
        audio.speakCommander?.(cmd, slide.voiceCue);
      }

      const segBars = cin.slides.map((_, i) => `<div class="cin-seg ${i < this.slideIdx ? 'done' : (i === this.slideIdx ? 'active' : '')}"><span></span></div>`).join('');
      body.innerHTML = `
        <div class="story-fs-scene cin-kenburns" style="background:${fbGrad}">
          <img class="story-fs-art cin-art-zoom" src="${cin.art}" alt="" onerror="this.style.display='none'" />
          <div class="cin-progress-bars">${segBars}</div>
          <div class="story-fs-top-bar" style="top:20px">
            <span class="story-fs-act-chip" style="border-color:${cin.color};color:${cin.color}">\ud83c\udfac ${isAr ? cin.titleAr : cin.titleEn}</span>
            <button class="story-fs-skip" id="btn-cin-skip">${isAr ? '\u062a\u062e\u0637\u064a \u23ed' : 'Skip \u23ed'}</button>
          </div>
          <div class="story-fs-overlay cin-overlay" id="cin-tap-next">
            <div class="story-fs-ch-tag" style="color:${cin.color}">${isAr ? slide.tagAr : slide.tagEn}</div>
            <div class="story-cmd-row">
              <img class="story-cmd-av" src="${cmd?.avatar || 'assets/commanders/avatars/av_cmd_01.webp'}" alt="" />
              <div class="story-cmd-meta">
                <strong>${cmd ? localizeName(cmd) : ''}</strong>
                <small class="cyan">\ud83c\udf99\ufe0f ${isAr ? '\u0633\u0631\u062f \u0627\u0644\u0645\u0639\u0644\u0651\u0642' : 'Live Voice Comms'}</small>
              </div>
            </div>
            <p class="story-brief-txt cin-txt">${isAr ? slide.textAr : slide.textEn}</p>
            <div class="story-actions-row" style="margin-top:8px">
              <button class="btn-3d btn-3d-gold" id="btn-cin-next">
                ${isLast ? (hasDeploy ? (isAr ? '\u25b6 \u0627\u0646\u0637\u0644\u0642 \u0644\u0644\u0645\u0647\u0645\u0629' : '\u25b6 Deploy Now') : ('\u2713 ' + t('close'))) : (isAr ? '\u0627\u0644\u062a\u0627\u0644\u064a \u25c0' : 'Next \u25b6')}
              </button>
            </div>
          </div>
        </div>`;

      const advance = () => {
        if (this._slideTmr) { clearTimeout(this._slideTmr); this._slideTmr = null; }
        audio.playClick();
        if (!isLast) {
          this.slideIdx += 1;
          this.render();
        } else {
          this.close(hasDeploy);
        }
      };
      document.getElementById('btn-cin-next')?.addEventListener('click', advance);
      document.getElementById('btn-cin-skip')?.addEventListener('click', () => { audio.playClick(); this.close(hasDeploy); });
      this._slideTmr = setTimeout(() => {
        if (this.viewMode === 'cinematic' && !modal.classList.contains('hidden')) {
          if (!isLast) { this.slideIdx += 1; this.render(); }
        }
      }, 4500);
      return;
    }

        if (this.viewMode === 'opening') {
      modal.classList.add('story-fs-mode');
      const hasDeploy = typeof this.onDeployCallback === 'function';
      const openArtLocal = 'assets/story/story_opening_intro.webp';
      const openArtCdn = 'https://moaathallii-commits.github.io/moaath-arena/assets/story/story_opening_intro.webp';
      const openFb = ACT_PORTRAIT_ASSETS[1] || openArtLocal;
      audio.speakStoryNarration?.('opening');
      body.innerHTML = `
        <div class="story-fs-scene" style="background:linear-gradient(180deg,#08101f,#111827)">
          <img class="story-fs-art" src="${openArtLocal}" alt=""
               onerror="if(!this.dataset.f1){this.dataset.f1='1';this.src='${openArtCdn}';}else if(!this.dataset.f2){this.dataset.f2='1';this.src='${openFb}';}else{this.style.display='none';}" />
          <div class="story-fs-top-bar">
            <span class="story-fs-act-chip" style="border-color:#38bdf8;color:#38bdf8">
              🎬 ${isAr ? 'بداية الملحمة • التطور اللانهائي' : 'THE SAGA BEGINS • INFINITE EVOLUTION'}
            </span>
            <button class="story-fs-skip" id="btn-story-open-skip">
              ${isAr ? 'تخطي ⏭' : 'Skip ⏭'}
            </button>
          </div>
          <div class="story-fs-overlay">
            <div class="story-fs-ch-tag" style="color:#facc15">
              🎙️ ${isAr ? 'سقوط الطرق — شرارة التحرير' : 'HIGHWAYS FALLEN — SPARK OF LIBERATION'}
            </div>
            <p class="story-brief-txt" style="font-size:14px;line-height:1.65">
              ${isAr
                ? 'اجتاح «فيلق الصدع الحديدي» طرق العالم وأغلق المدن بحصاره الفولاذي. لم يبقَ أمام البشرية سوى مشروع التطور اللانهائي... أمسك المقود، معركة التحرير تبدأ الآن!'
                : 'The Iron Rift Legion seized the highways of Earth and locked the cities under steel siege. Only Project Infinite Evolution remains. Grab the wheel — liberation begins now!'}
            </p>
            <div class="story-actions-row" style="margin-top:10px">
              <button class="btn-3d btn-3d-gold" id="btn-story-open-go">
                ${hasDeploy ? (isAr ? '▶ أمسك المقود — ابدأ المعركة!' : '▶ Grab the Wheel — Launch!') : `✓ ${t('close')}`}
              </button>
              <button class="btn-3d btn-3d-cyan" id="btn-story-open-replay" style="flex:0 0 auto;padding:0 14px">
                🔊
              </button>
            </div>
          </div>
        </div>
      `;
      document.getElementById('btn-story-open-go')?.addEventListener('click', () => {
        audio.playClick();
        this.close(hasDeploy);
      });
      document.getElementById('btn-story-open-skip')?.addEventListener('click', () => {
        audio.playClick();
        this.close(hasDeploy);
      });
      document.getElementById('btn-story-open-replay')?.addEventListener('click', () => {
        audio.playClick();
        audio.speakStoryNarration?.('opening');
      });
      return;
    }

    if (this.viewMode === 'briefing') {
      modal.classList.add('story-fs-mode');
      const cmd = IE_REGISTRY.getCommanderSafe(lore.speaker);
      audio.speakStoryNarration?.(lore.chapter);
      const chCfg = this.currentChapter <= playableCount ? IE_REGISTRY.getChapterSafe(this.currentChapter) : null;
      const bossCfg = chCfg ? IE_REGISTRY.getBossSafe(chCfg.bossId) : null;
      const chPad = String(Math.max(1, Math.min(25, Number(lore.chapter) || 1))).padStart(2, '0');
      const artSrc = `assets/story/ch_${chPad}.webp`;
      const artCdnSrc = `https://moaathallii-commits.github.io/moaath-arena/assets/story/ch_${chPad}.webp`;
      const artFallbackArc = ACT_PORTRAIT_ASSETS[arc.num] || ACT_PORTRAIT_ASSETS[1];
      const fbGrad = ACT_FALLBACK_GRADIENTS[arc.num] || ACT_FALLBACK_GRADIENTS[1];
      const hasDeploy = typeof this.onDeployCallback === 'function';

      body.innerHTML = `
        <div class="story-fs-scene" style="background:${fbGrad}">
          <img class="story-fs-art" src="${artSrc}" alt="" onerror="if(!this.dataset.f1){this.dataset.f1='1';this.src='${artCdnSrc}';}else if(!this.dataset.f2){this.dataset.f2='1';this.src='${artFallbackArc}';}else{this.style.display='none';}" />
          <div class="story-fs-top-bar">
            <span class="story-fs-act-chip" style="border-color:${arc.color};color:${arc.color}">
              ${isAr ? arc.titleAr : arc.titleEn}
            </span>
            <button class="story-fs-skip" id="btn-story-fs-skip">
              ${hasDeploy ? (isAr ? 'تخطي ⏭' : 'Skip ⏭') : `✕ ${t('close')}`}
            </button>
          </div>

          <div class="story-fs-overlay">
            <div class="story-fs-ch-tag">
              ${isAr ? `الفصل ${lore.chapter} / 25 • ${STAGES_PER_CHAPTER} مراحل (الزعيم في المرحلة ${lore.chapter * STAGES_PER_CHAPTER})` : `CHAPTER ${lore.chapter} / 25 • ${STAGES_PER_CHAPTER} STAGES (BOSS @ STAGE ${lore.chapter * STAGES_PER_CHAPTER})`}
            </div>
            <div class="story-cmd-row">
              <img class="story-cmd-av" src="${cmd?.avatar || 'assets/commanders/avatars/av_cmd_01.webp'}" alt="" />
              <div class="story-cmd-meta">
                <strong>${isAr ? lore.sectorAr : lore.sectorEn}</strong>
                <small class="gold">☠ ${bossCfg ? localizeName(bossCfg) : (isAr ? 'تهديد الصدع القادم' : 'Upcoming Rift Threat')}</small>
              </div>
              ${bossCfg?.asset ? `<img class="story-boss-thumb" src="${bossCfg.asset}" alt="" />` : ''}
            </div>
            <p class="story-brief-txt">${isAr ? lore.briefAr : lore.briefEn}</p>
            <div class="story-radio-quote">🎙️ ${cmd ? localizeName(cmd).split('-')[0].trim() + ': ' : ''}«${isAr ? lore.quoteAr : lore.quoteEn}»</div>

            <div class="story-actions-row" style="margin-top:8px">
              <button class="btn-3d btn-3d-gold" id="btn-story-fs-go">
                ${hasDeploy ? (isAr ? '▶ انطلق للمهمة' : '▶ Deploy Now') : `✓ ${t('close')}`}
              </button>
              <button class="btn-3d btn-3d-dark" id="btn-story-fs-voice" title="Replay" style="flex:0 0 auto;min-width:44px;padding:0 10px">🔊</button>
              <button class="btn-3d btn-3d-cyan" id="btn-story-fs-saga">
                🗺️ ${isAr ? 'خريطة 25 فصلاً' : '25-Ch Saga'}
              </button>
            </div>
          </div>
        </div>
      `;

      document.getElementById('btn-story-fs-go')?.addEventListener('click', () => {
        audio.playClick();
        this.close(hasDeploy);
      });
      document.getElementById('btn-story-fs-skip')?.addEventListener('click', () => {
        audio.playClick();
        this.close(hasDeploy);
      });
      document.getElementById('btn-story-fs-voice')?.addEventListener('click', () => { audio.playClick(); audio.speakStoryNarration?.(lore.chapter); });
      document.getElementById('btn-story-fs-saga')?.addEventListener('click', () => {
        audio.playClick();
        audio.stopStoryVoice?.();
        this.viewMode = 'saga';
        this.render();
      });
      return;
    }

    // 2. FULL-SCREEN 9:16 CHAPTER 25 CORE ESCAPE FINALE
    if (this.viewMode === 'finale') {
      modal.classList.add('story-fs-mode');
      body.innerHTML = `
        <div class="story-fs-scene" style="background:${ACT_FALLBACK_GRADIENTS.finale}">
          <img class="story-fs-art" src="${ACT_PORTRAIT_ASSETS.finale}" alt="" onerror="this.style.display='none'" />
          <div class="story-fs-top-bar">
            <span class="story-fs-act-chip" style="border-color:#facc15;color:#facc15">
              ⚡ ${isAr ? BOOK_TWO_TEASER.titleAr : BOOK_TWO_TEASER.titleEn}
            </span>
            <button class="story-fs-skip" id="btn-story-fs-skip">✕ ${t('close')}</button>
          </div>

          <div class="story-fs-overlay finale-overlay">
            <div class="sf-core-orb">⚡</div>
            <p class="climax-threat">${isAr ? BOOK_TWO_TEASER.emperorThreatAr : BOOK_TWO_TEASER.emperorThreatEn}</p>
            <p class="climax-reply">${isAr ? BOOK_TWO_TEASER.omegaReplyAr : BOOK_TWO_TEASER.omegaReplyEn}</p>
            <div class="climax-badge">👑 ${isAr ? BOOK_TWO_TEASER.rewardTitleAr : BOOK_TWO_TEASER.rewardTitleEn}</div>
            <button class="btn-3d btn-3d-gold" style="width:100%;margin-top:8px" id="btn-story-fs-go">${t('close')}</button>
          </div>
        </div>
      `;
      document.getElementById('btn-story-fs-go')?.addEventListener('click', () => this.close(false));
      document.getElementById('btn-story-fs-skip')?.addEventListener('click', () => this.close(false));
      return;
    }

    // 3. 25-CHAPTER SAGA ROADMAP MODAL CARD
    modal.classList.remove('story-fs-mode');
    if (titleEl) {
      titleEl.textContent = isAr ? '📖 ملحمة الصدع الحديدي (25 فصلاً • 175 مرحلة)' : '📖 The Iron Rift Saga (25 Ch • 175 Stages)';
    }

    const tabsHtml = `
      <div class="story-tabs-row">
        <button class="story-tab-btn" data-st-mode="briefing">
          📡 ${isAr ? `إحاطة الفصل ${this.currentChapter}` : `Chapter ${this.currentChapter} Briefing`}
        </button>
        <button class="story-tab-btn active" data-st-mode="saga">
          🗺️ ${isAr ? 'خريطة الـ 25 فصلاً' : '25-Chapter Saga'}
        </button>
      </div>
    `;

    const arcsHtml = SAGA_ARCS.map((a) => {
      const chs = CHAPTER_LORE_25.filter((c) => c.arc === a.num);
      const rows = chs.map((c) => {
        const isPlayable = c.chapter <= playableCount;
        const isDone = isPlayable && unlockedStage > c.chapter * STAGES_PER_CHAPTER;
        const isCur = isPlayable && c.chapter === unlockedCh;
        const isUnlocked = isPlayable && c.chapter <= unlockedCh;
        const status = !isPlayable
          ? (isAr ? 'قريباً' : 'Soon')
          : (isDone ? '✓' : (isCur ? (isAr ? 'الآن' : 'NOW') : '🔒'));
        const rowLabel = isUnlocked
          ? (isAr ? c.sectorAr.replace(/^القطاع \d+ — /, '') : c.sectorEn.replace(/^Sector \d+ — /, ''))
          : (isAr ? `قطاع سري — أنهِ الفصل ${c.chapter - 1}` : `Classified — Clear Ch ${c.chapter - 1}`);
        return `
          <button class="saga-ch-row ${isUnlocked ? 'playable' : 'soon locked'} ${isCur ? 'cur' : ''} ${isDone ? 'done' : ''}" data-pick-lore="${c.chapter}" data-locked="${isUnlocked ? '0' : '1'}" style="${isUnlocked ? '' : 'opacity:0.55;filter:grayscale(0.65)'}">
            <span class="sch-num" dir="ltr">${c.chapter}</span>
            <span class="sch-name">${rowLabel}</span>
            <span class="sch-st">${status}</span>
          </button>
        `;
      }).join('');
      return `
        <div class="saga-arc-box" style="border-color:${a.color}55">
          <div class="saga-arc-head" style="color:${a.color};display:flex;align-items:center;justify-content:space-between;gap:6px"><span>${isAr ? a.titleAr : a.titleEn}</span><button type="button" class="btn-arc-cin-play" data-play-arc="${a.num}">\ud83c\udfac ${isAr ? '\u0645\u0634\u0647\u062f' : 'Scene'}</button></div>
          <div class="saga-ch-list">${rows}</div>
        </div>
      `;
    }).join('');

    body.innerHTML = tabsHtml + `
      <div class="saga-roadmap-scroll">
        ${arcsHtml}
        <div class="saga-climax-card">
          ${unlockedCh >= 25 ? `
            <div class="gold" style="font-weight:900;font-size:12.5px">🌌 ${isAr ? BOOK_TWO_TEASER.titleAr : BOOK_TWO_TEASER.titleEn}</div>
            <p class="climax-threat">${isAr ? BOOK_TWO_TEASER.emperorThreatAr : BOOK_TWO_TEASER.emperorThreatEn}</p>
            <p class="climax-reply">${isAr ? BOOK_TWO_TEASER.omegaReplyAr : BOOK_TWO_TEASER.omegaReplyEn}</p>
            <div class="climax-badge">👑 ${isAr ? BOOK_TWO_TEASER.rewardTitleAr : BOOK_TWO_TEASER.rewardTitleEn}</div>
            ${unlockedStage > 175 ? `<button class="btn-3d btn-3d-gold" style="width:100%;margin-top:8px" id="btn-story-replay-finale">⚡ ${isAr ? 'إعادة مشاهدة الذروة' : 'Replay Finale'}</button>` : ''}
          ` : `
            <div class="gold" style="font-weight:900;font-size:12.5px">🔒 ${isAr ? 'ملف الذروة السري — الفصل 25' : 'Classified Finale — Chapter 25'}</div>
            <p style="font-size:11.5px;color:#94a3b8;margin:6px 0 0">${isAr ? 'تُكشف أسرار عرش الصدع الأبدي والكتاب الثاني تلقائياً عند إنهاء الفصول السابقة.' : 'Secrets of the Eternal Rift Throne unlock upon completing prior chapters.'}</p>
          `}
        </div>
      </div>
    </div>
    `;

    body.querySelectorAll('[data-st-mode]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.playClick();
        this.viewMode = b.dataset.stMode;
        this.render();
      });
    });

    document.getElementById('btn-story-replay-finale')?.addEventListener('click', () => {
      audio.playBossWarning?.();
      this.viewMode = 'finale';
      this.render();
    });

    const showStoryLockMsg = (msg) => {
      try { audio.playError?.(); } catch {}
      let tEl = document.getElementById('story-lock-toast');
      if (!tEl) {
        tEl = document.createElement('div');
        tEl.id = 'story-lock-toast';
        tEl.style.cssText = 'position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:99999;background:rgba(15,23,42,0.96);border:1px solid #f59e0b;color:#fde68a;padding:10px 16px;border-radius:12px;font-size:12.5px;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,0.55);text-align:center;max-width:86vw;';
        document.body.appendChild(tEl);
      }
      tEl.textContent = msg;
      tEl.style.display = 'block';
      clearTimeout(this._lockToastTmr);
      this._lockToastTmr = setTimeout(() => { if (tEl) tEl.style.display = 'none'; }, 2400);
    };

    body.querySelectorAll('[data-play-arc]').forEach((b) => {
      b.addEventListener('click', () => {
        const arcNum = Number(b.dataset.playArc) || 1;
        const aCfg = SAGA_ARCS.find((x) => x.num === arcNum);
        if (aCfg && unlockedCh < aCfg.range[0]) {
          showStoryLockMsg(isAr ? `🔒 أنهِ الفصل ${aCfg.range[0] - 1} أولاً لفتح مشهد هذا المحور!` : `🔒 Clear Chapter ${aCfg.range[0] - 1} first to unlock this arc!`);
          return;
        }
        this.currentChapter = aCfg ? aCfg.range[0] : 1;
        this.openArcCinematic(arcNum, null);
      });
    });

    body.querySelectorAll('[data-pick-lore]').forEach((b) => {
      b.addEventListener('click', () => {
        const chPick = Number(b.dataset.pickLore) || 1;
        if (b.dataset.locked === '1' || chPick > unlockedCh) {
          showStoryLockMsg(isAr ? `🔒 القصة سرية — أنهِ الفصل ${Math.max(1, chPick - 1)} لفتح الفصل ${chPick}!` : `🔒 Classified — Complete Chapter ${Math.max(1, chPick - 1)} first!`);
          return;
        }
        audio.playClick();
        this.currentChapter = chPick;
        this.viewMode = 'briefing';
        this.render();
      });
    });

    if (deployBtn) {
      const hasDeploy = typeof this.onDeployCallback === 'function';
      deployBtn.classList.toggle('hidden', !hasDeploy);
      deployBtn.textContent = isAr ? '▶ انطلق للمهمة' : '▶ Deploy Now';
      deployBtn.onclick = () => this.close(true);
    }
    if (closeBtn) {
      closeBtn.textContent = typeof this.onDeployCallback === 'function'
        ? (isAr ? 'تخطي وبدء فوراً' : 'Skip & Start')
        : t('close');
      closeBtn.onclick = () => this.close(Boolean(this.onDeployCallback));
    }
  }
}

export const storyUI = new StoryUI();

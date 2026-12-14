/**
 * Infinite Evolution — Story Briefing & 25-Chapter Saga Map Controller (v2.4.8 Build #234)
 */
import { t, getLang, localizeName } from '../config/i18n.js';
import { IE_REGISTRY } from '../config/registry.js';
import {
  SAGA_ARCS, CHAPTER_LORE_25, BOOK_TWO_TEASER,
  getChapterStory, getSagaArcForChapter, markChapterBriefingSeen
} from '../config/story_lore.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';

class StoryUI {
  constructor() {
    this.viewMode = 'briefing'; // briefing | saga
    this.currentChapter = 1;
    this.onDeployCallback = null;
  }

  openChapterBriefing(chapterNum, onDeploy = null) {
    const modal = document.getElementById('modal-story-briefing');
    if (!modal) {
      if (onDeploy) onDeploy();
      return;
    }
    this.currentChapter = Math.max(1, Math.min(25, Number(chapterNum) || 1));
    this.viewMode = 'briefing';
    this.onDeployCallback = onDeploy;
    markChapterBriefingSeen(this.currentChapter);
    audio.playClick();
    this.render();
    modal.classList.remove('hidden');
  }

  openSagaMap(chapterNum = 1) {
    const modal = document.getElementById('modal-story-briefing');
    if (!modal) return;
    this.currentChapter = Math.max(1, Math.min(25, Number(chapterNum) || 1));
    this.viewMode = 'saga';
    this.onDeployCallback = null;
    audio.playClick();
    this.render();
    modal.classList.remove('hidden');
  }

  close(triggerDeploy = false) {
    document.getElementById('modal-story-briefing')?.classList.add('hidden');
    const cb = this.onDeployCallback;
    this.onDeployCallback = null;
    if (triggerDeploy && typeof cb === 'function') cb();
  }

  render() {
    const body = document.getElementById('story-modal-body');
    const titleEl = document.getElementById('story-modal-title');
    const deployBtn = document.getElementById('btn-story-deploy');
    const closeBtn = document.getElementById('btn-story-close');
    if (!body) return;

    const isAr = getLang() !== 'en';
    const lore = getChapterStory(this.currentChapter);
    const arc = getSagaArcForChapter(this.currentChapter);
    const unlockedStage = Math.max(1, Number(api.player?.campaignStage || 1));
    const unlockedCh = Math.ceil(unlockedStage / 5);
    const playableCount = IE_REGISTRY.getAllChapters().length;

    if (titleEl) {
      titleEl.textContent = this.viewMode === 'saga'
        ? (isAr ? '📖 ملحمة الصدع الحديدي (25 فصلاً)' : '📖 The Iron Rift Saga (25 Chapters)')
        : `📡 ${isAr ? arc.titleAr : arc.titleEn}`;
    }

    const tabsHtml = `
      <div class="story-tabs-row">
        <button class="story-tab-btn ${this.viewMode === 'briefing' ? 'active' : ''}" data-st-mode="briefing">
          📡 ${isAr ? `إحاطة الفصل ${this.currentChapter}` : `Chapter ${this.currentChapter} Briefing`}
        </button>
        <button class="story-tab-btn ${this.viewMode === 'saga' ? 'active' : ''}" data-st-mode="saga">
          🗺️ ${isAr ? 'خريطة الـ 25 فصلاً' : '25-Chapter Saga'}
        </button>
      </div>
    `;

    let innerHtml = '';
    if (this.viewMode === 'briefing') {
      const cmd = IE_REGISTRY.getCommanderSafe(lore.speaker);
      const chCfg = this.currentChapter <= playableCount ? IE_REGISTRY.getChapterSafe(this.currentChapter) : null;
      const bossCfg = chCfg ? IE_REGISTRY.getBossSafe(chCfg.bossId) : null;
      const roadImg = chCfg?.roadAsset || 'assets/roads/road_14_orbital_highway.webp';

      innerHtml = `
        <div class="story-banner" style="background-image: linear-gradient(135deg, rgba(6,11,24,0.86), rgba(6,11,24,0.62)), url('${roadImg}'); border-color:${arc.color}">
          <span class="story-arc-pill" style="background:${arc.color}">${isAr ? `الفصل ${lore.chapter} / 25` : `Chapter ${lore.chapter} / 25`}</span>
          <h3>${isAr ? lore.sectorAr : lore.sectorEn}</h3>
          <p class="story-brief-text">${isAr ? lore.briefAr : lore.briefEn}</p>
        </div>

        <div class="story-comms-card">
          <img src="${cmd?.avatar || 'assets/commanders/avatars/av_cmd_01.webp'}" alt="" />
          <div>
            <strong class="gold">${cmd ? localizeName(cmd).split('-')[0].trim() : ''}</strong>
            <p>«${isAr ? lore.quoteAr : lore.quoteEn}»</p>
          </div>
        </div>

        ${bossCfg ? `
          <div class="story-boss-intel">
            <img src="${bossCfg.asset}" alt="" />
            <div>
              <small class="cyan">${isAr ? 'تهديد القطاع (المرحلة ' + (lore.chapter * 5) + ')' : 'Sector Threat (Stage ' + (lore.chapter * 5) + ')'}</small>
              <strong>☠ ${localizeName(bossCfg)}</strong>
            </div>
          </div>
        ` : `
          <div class="story-boss-intel soon">
            <div style="font-size:26px">🌌</div>
            <div>
              <small class="gold">${isAr ? 'توسعة قادمة — الكتاب الأول' : 'Upcoming Expansion — Book I'}</small>
              <strong>${isAr ? 'الفصول 15–25 تُفتح تدريجياً مع الزعماء الجدد' : 'Chapters 15–25 unlock progressively with new bosses'}</strong>
            </div>
          </div>
        `}
      `;
    } else {
      const arcsHtml = SAGA_ARCS.map((a) => {
        const chs = CHAPTER_LORE_25.filter((c) => c.arc === a.num);
        const rows = chs.map((c) => {
          const isPlayable = c.chapter <= playableCount;
          const isDone = isPlayable && unlockedStage > c.chapter * 5;
          const isCur = isPlayable && c.chapter === unlockedCh;
          const status = !isPlayable
            ? (isAr ? 'قريباً' : 'Soon')
            : (isDone ? '✓' : (isCur ? (isAr ? 'الآن' : 'NOW') : '🔒'));
          return `
            <button class="saga-ch-row ${isPlayable ? 'playable' : 'soon'} ${isCur ? 'cur' : ''} ${isDone ? 'done' : ''}" data-pick-lore="${c.chapter}">
              <span class="sch-num" dir="ltr">${c.chapter}</span>
              <span class="sch-name">${isAr ? c.sectorAr.replace(/^القطاع \d+ — /, '') : c.sectorEn.replace(/^Sector \d+ — /, '')}</span>
              <span class="sch-st">${status}</span>
            </button>
          `;
        }).join('');
        return `
          <div class="saga-arc-box" style="border-color:${a.color}55">
            <div class="saga-arc-head" style="color:${a.color}">${isAr ? a.titleAr : a.titleEn}</div>
            <div class="saga-ch-list">${rows}</div>
          </div>
        `;
      }).join('');

      innerHtml = `
        <div class="saga-roadmap-scroll">
          ${arcsHtml}
          <div class="saga-climax-card">
            <div class="gold" style="font-weight:900;font-size:12.5px">🌌 ${isAr ? BOOK_TWO_TEASER.titleAr : BOOK_TWO_TEASER.titleEn}</div>
            <p class="climax-threat">${isAr ? BOOK_TWO_TEASER.emperorThreatAr : BOOK_TWO_TEASER.emperorThreatEn}</p>
            <p class="climax-reply">${isAr ? BOOK_TWO_TEASER.omegaReplyAr : BOOK_TWO_TEASER.omegaReplyEn}</p>
            <div class="climax-badge">👑 ${isAr ? BOOK_TWO_TEASER.rewardTitleAr : BOOK_TWO_TEASER.rewardTitleEn}</div>
          </div>
        </div>
      `;
    }

    body.innerHTML = tabsHtml + innerHtml;

    body.querySelectorAll('[data-st-mode]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.playClick();
        this.viewMode = b.dataset.stMode;
        this.render();
      });
    });

    body.querySelectorAll('[data-pick-lore]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.playClick();
        this.currentChapter = Number(b.dataset.pickLore) || 1;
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

// Infinite Evolution v5.7.0 - AAA Tactical Encyclopedia & Live 3-Mode Camera HUD Control
import { getLang } from '../config/i18n.js';
import { audio } from '../engine/audio_synth.js';

const GUIDE_SECTIONS = [
  {
    id: 'ultimates',
    icon: '⚡',
    titleAr: 'الضربات الخارقة للقادة',
    titleEn: 'Commander Ultimates',
    badgeAr: 'تحوّل 4 ثوانٍ',
    badgeEn: '4s Overdrive',
    bulletsAr: [
      'يملك كل قائد ضربة خارقة مختلفة تستمر 4 ثوانٍ وتُشحن بالقتال والقتل والتفادي القريب.',
      'قبة الكهرومغناطيسية (EMP): تمسح طلقات العدو وتعكسها للخلف وتحمي سيارتك عند الخطر.',
      'تمدد الزمن (كرونوس): يُبطئ ساحة المعركة بالكامل ويمنحك نافذة ذهبية لإسقاط النخبة والأبراج.',
      'الثقب الأسود والقصف المداري والشعاع الكهرومغناطيسي: مثالية لتفكيك أبراج الزعماء بسرعة.'
    ],
    bulletsEn: [
      'Each Commander unleashes a unique 4-second transformation charged via combat and near-misses.',
      'EMP Dome clears and reflects incoming enemy fire for clutch survival.',
      'Time Dilation slows the arena so you can focus down elites and boss turrets safely.',
      'Supernova, Orbital Missiles & Railgun shred boss armor and dense formations.'
    ]
  },
  {
    id: 'omega',
    icon: '👑',
    titleAr: 'طقم أوميغا والعتاد السيادي',
    titleEn: 'Omega Set & Sovereign Gear',
    badgeAr: 'أقوى تآزر في اللعبة',
    badgeEn: 'Apex Synergy',
    bulletsAr: [
      'طقم أوميغا السيادي يمنحك مكافآت تآزر تصاعدية كلما جهّزت قطعاً أكثر منه (2 / 3 / 5 قطع).',
      'العتاد السيادي والأسطوري يُفتح عبر جمع «الشظايا السيادية» النادرة ولا يُباع عشوائياً.',
      'طوّر قطع الطقم كل 5 مستويات لترقية شكل المقذوفات وفتح هالات الطاقة العليا.',
      'جرّب عتاد أوميغا في العرض الاستعراضي لتشاهد ذروة قوة المشروع.'
    ],
    bulletsEn: [
      'Equipping 2 / 3 / 5 Omega Sovereign pieces unlocks escalating set synergy bonuses.',
      'Sovereign gear is forged through rare Sovereign Shards earned from high-skill challenges.',
      'Every 5 upgrade levels evolves projectile visuals and power tiers.',
      'Replay the Prologue anytime in Settings to test peak Omega combat power.'
    ]
  },
  {
    id: 'combat',
    icon: '🎯',
    titleAr: 'الشحن بالرفع، التفادي وقاعدة 0% درع',
    titleEn: 'Lift-Charge, Graze & 0% Shield Rule',
    badgeAr: 'مهارة خالصة',
    badgeEn: 'Pure Skill',
    bulletsAr: [
      'قاعدة التحدي الصارمة: لا توجد استعادة درع أثناء المرحلة (0%) — تفادي الطلقات هو مفتاح النجاة.',
      'التفادي القريب (Graze): المرور بمحاذاة طلقات العدو دون لمسها يضاعف شحن الضربة الخارقة والنيترو.',
      'الشحن بالرفع (Lift-Charge): ارفع إصبعك للحظة لشحن طلقة مركّزة فائقة ثم أطلقها لاختراق الدروع.',
      'التوربو (Nitro): يمنحك سرعة ومناورة خاطفة للهروب من كمائن الزعماء والليزر.'
    ],
    bulletsEn: [
      'Strict 0% Mid-Run Shield Recovery: dodging incoming fire is the true path to 3-star victory.',
      'Near-Miss Graze: skimming past enemy bullets supercharges Ultimate and Nitro meters.',
      'Lift-Charge: briefly lift your finger to charge a high-impact armor-piercing burst.',
      'Nitro Overdrive gives instant repositioning out of boss lasers and mine traps.'
    ]
  },
  {
    id: 'bosses',
    icon: '☠️',
    titleAr: 'تفكيك أجزاء الزعماء والليزر',
    titleEn: 'Boss Part-Breaking & Lasers',
    badgeAr: 'تكتيك الزعماء',
    badgeEn: 'Boss Tactics',
    bulletsAr: [
      'لكل زعيم برجان جانبيان (L / R) ونواة مركزية (CORE). كسر البرجين أولاً يكشف النواة ويُضعف هجماته.',
      'انتبه لخطوط الإنذار الضوئية قبل إطلاق الليزر — كل نمط يترك مساراً آمناً للمناورة.',
      'تُكافأ على الدقة في تفكيك الأبراج بضرر مضاعف وفرصة أعلى لإسقاط الشظايا السيادية.'
    ],
    bulletsEn: [
      'Every boss has Left/Right turrets (L / R) and a protected CORE. Break turrets to expose the Core.',
      'Watch laser telegraph beams closely — every pattern leaves a readable safe lane.',
      'Breaking boss parts boosts damage multipliers and Sovereign Shard drop odds.'
    ]
  },
  {
    id: 'camera',
    icon: '🎥',
    titleAr: 'منظورات الكاميرا الثلاثة',
    titleEn: '3 Live Camera Perspectives',
    badgeAr: 'تبديل فوري',
    badgeEn: 'Live Switch',
    bulletsAr: [
      'استخدم زر الكاميرا (🎥) أعلى ساحة القتال للتبديل الفوري دون إيقاف المعركة:',
      '1) تكتيكي (الافتراضي): رؤية شاملة مثالية لتفادي الليزر والألغام وصعوبة كابوس.',
      '2) مطاردة مائلة: إحساس مضاعف بالسرعة وضخامة الزعماء أمامك.',
      '3) شخص أول قتالي: زاوية فوق مقدّمة المركبة بأقصى أدرينالين مع مؤشر عرض مركبتك بالأسفل.'
    ],
    bulletsEn: [
      'Tap the 🎥 Camera button during battle to switch views smoothly without pausing:',
      '1) Tactical (Default): top-down clarity for mines, lasers & Nightmare difficulty.',
      '2) Low-Tilt Chase: cinematic speed and towering boss scale.',
      '3) Action FPV: hood-mounted adrenaline view with a bottom hitbox width guide.'
    ]
  },
  {
    id: 'economy',
    icon: '💎',
    titleAr: 'العملات، الشظايا، والصعوبات',
    titleEn: 'Coins, Shards & Difficulties',
    badgeAr: 'التدرّج والندرة',
    badgeEn: 'Progression',
    bulletsAr: [
      'العملات تُكتسب من تدمير الأعداء وإنجاز النجوم الثلاث؛ وتحتفظ بـ 25% منها حتى عند الهزيمة.',
      'الشظايا السيادية مورد نادر يُحصد من الزعماء، صعوبتي بطولي وكابوس، الغارات، والدوري.',
      'افتح «بطولي +50%» بإتمام المرحلة بالوضع العادي، وافتح «كابوس +150%» بإتمامها بالبطولي.',
      'تُفتح فصول القصة الـ 25 بالتتابع — أنهِ كل فصل لتكشف لوحة وصوت الفصل التالي.'
    ],
    bulletsEn: [
      'Earn coins via kills and 3-star clears; you retain 25% of collected coins even on defeat.',
      'Sovereign Shards are rare endgame drops from Bosses, Heroic/Nightmare runs, Raids & League.',
      'Unlock Heroic (+50%) by clearing Normal, and Nightmare (+150%) by clearing Heroic.',
      'All 25 story chapters unlock sequentially with zero spoilers.'
    ]
  }
];

const CAM_LABELS = [
  { ar: 'تكتيكي', en: 'Tactical' },
  { ar: 'مطاردة', en: 'Chase' },
  { ar: 'شخص أول', en: 'FPV' }
];

class TacticalGuideUI {
  constructor() {
    this.activeSection = 'ultimates';
    this._game = null;
    this._mounted = false;
  }

  init(game) {
    this._game = game;
    if (this._mounted) return;
    this._mounted = true;
    this._injectStyles();
    this._ensureLobbyButton();
    this._ensureCamHudButton();
    window.addEventListener('ie:cam-mode-changed', (ev) => this._syncCamButton(ev.detail?.mode ?? 0));
  }

  _injectStyles() {
    if (document.getElementById('ie-v570-guide-css')) return;
    const st = document.createElement('style');
    st.id = 'ie-v570-guide-css';
    st.textContent = `
      #btn-tactical-guide {
        position: fixed; left: 10px; bottom: 84px; z-index: 65;
        display: flex; align-items: center; gap: 5px;
        padding: 7px 11px; border-radius: 999px;
        background: linear-gradient(135deg, rgba(14,165,233,0.92), rgba(30,41,59,0.95));
        border: 1.5px solid rgba(56,189,248,0.75); color: #f8fafc;
        font-size: 12px; font-weight: 800; box-shadow: 0 6px 18px rgba(0,0,0,0.45);
        cursor: pointer; backdrop-filter: blur(6px);
      }
      #btn-cam-view-mode {
        position: fixed; left: 10px; top: 185px; z-index: 75;
        display: none; align-items: center; gap: 4px;
        padding: 6px 10px; border-radius: 999px;
        background: rgba(15,23,42,0.82); border: 1.5px solid rgba(56,189,248,0.65);
        color: #e0f2fe; font-size: 11.5px; font-weight: 800;
        box-shadow: 0 4px 14px rgba(0,0,0,0.45); cursor: pointer;
        touch-action: none; user-select: none;
      }
      #fpv-hitbox-guide {
        position: fixed; left: 50%; bottom: 18px; transform: translateX(-50%);
        width: 82px; height: 10px; z-index: 70; pointer-events: none;
        display: none; border-radius: 999px;
        border: 1.5px solid rgba(56,189,248,0.75);
        background: linear-gradient(90deg, rgba(56,189,248,0.08), rgba(56,189,248,0.38), rgba(56,189,248,0.08));
        box-shadow: 0 0 12px rgba(56,189,248,0.55);
      }
            #prologue-coach-pill {
        position: fixed; left: 50%; top: 118px; transform: translateX(-50%); z-index: 82;
        display: none; max-width: 88vw; padding: 8px 14px; border-radius: 14px;
        background: linear-gradient(135deg, rgba(15,23,42,0.92), rgba(30,41,59,0.92));
        border: 1.5px solid #facc15; color: #fef9c3;
        font-size: 12.5px; font-weight: 800; text-align: center; line-height: 1.45;
        box-shadow: 0 8px 24px rgba(0,0,0,0.55); pointer-events: none;
      }
      .ie-coach-pulse {
        box-shadow: 0 0 0 4px rgba(250,204,21,0.85), 0 0 22px rgba(250,204,21,0.95) !important;
        transform: scale(1.08);
        transition: transform 0.2s ease;
      }
      #btn-hud-nitro, #btn-hud-ult, #btn-hud-instant, #btn-hud-pause { touch-action: none !important; }
      #modal-tactical-guide {
        position: fixed; inset: 0; z-index: 9500;
        background: rgba(3,7,18,0.86); backdrop-filter: blur(8px);
        display: none; align-items: center; justify-content: center; padding: 14px;
      }
      #modal-tactical-guide.open { display: flex; }
      .tg-card {
        width: 100%; max-width: 430px; max-height: 84vh;
        background: linear-gradient(180deg, #0f172a, #090d1a);
        border: 1.5px solid rgba(56,189,248,0.45); border-radius: 18px;
        display: flex; flex-direction: column; overflow: hidden;
        box-shadow: 0 16px 42px rgba(0,0,0,0.7); color: #f1f5f9;
      }
      .tg-head {
        display: flex; align-items: center; justify-content: space-between;
        padding: 12px 14px; border-bottom: 1px solid rgba(148,163,184,0.18);
        background: rgba(14,165,233,0.12);
      }
      .tg-tabs {
        display: flex; gap: 6px; overflow-x: auto; padding: 10px 12px 6px;
        scrollbar-width: none;
      }
      .tg-tab {
        flex: 0 0 auto; padding: 6px 10px; border-radius: 999px;
        border: 1px solid rgba(148,163,184,0.28); background: rgba(30,41,59,0.7);
        color: #cbd5e1; font-size: 11.5px; font-weight: 700; cursor: pointer;
      }
      .tg-tab.active {
        background: linear-gradient(135deg, #0284c7, #2563eb);
        border-color: #38bdf8; color: #ffffff;
      }
      .tg-body { padding: 12px 14px 16px; overflow-y: auto; line-height: 1.65; }
      .tg-badge {
        display: inline-block; font-size: 11px; font-weight: 800;
        padding: 2px 9px; border-radius: 999px; margin-bottom: 8px;
        background: rgba(250,204,21,0.16); border: 1px solid rgba(250,204,21,0.5); color: #fde047;
      }
      .tg-list { margin: 0; padding: 0 16px; display: flex; flex-direction: column; gap: 9px; font-size: 13px; color: #e2e8f0; }
    `;
    document.head.appendChild(st);
  }

  _ensureLobbyButton() {
    const shell = document.getElementById('shell-ui');
    if (!shell || document.getElementById('btn-tactical-guide')) return;
    const btn = document.createElement('button');
    btn.id = 'btn-tactical-guide';
    btn.type = 'button';
    btn.innerHTML = `📖 <span>${getLang() !== 'en' ? 'الدليل' : 'Guide'}</span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      audio.playClick?.();
      this.open(this.activeSection);
    });
    shell.appendChild(btn);
  }

  _ensureCamHudButton() {
    const stage = document.getElementById('game-stage');
    if (!stage || document.getElementById('btn-cam-view-mode')) return;
    const btn = document.createElement('button');
    btn.id = 'btn-cam-view-mode';
    btn.type = 'button';
    let lastCamTap = 0;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const now = performance.now();
      if (now - lastCamTap < 160) return;
      lastCamTap = now;
      audio.playClick?.();
      const next = this._game?.cycleCameraMode?.() ?? 0;
      this._syncCamButton(next);
    }, { passive: false });
    stage.appendChild(btn);

    const fpv = document.createElement('div');
    fpv.id = 'fpv-hitbox-guide';
    stage.appendChild(fpv);

    // متابعة إظهار/إخفاء الزر تلقائياً مع ظهور ساحة القتال
    const syncVisibility = () => {
      const visible = !stage.classList.contains('hidden');
      btn.style.display = visible ? 'flex' : 'none';
      const curMode = this._game?.getCameraMode?.() ?? 0;
      this._syncCamButton(curMode, visible);
    };
    const obs = new MutationObserver(syncVisibility);
    obs.observe(stage, { attributes: true, attributeFilter: ['class'] });
    syncVisibility();
  }

  _syncCamButton(mode = 0, forceVisible = null) {
    const btn = document.getElementById('btn-cam-view-mode');
    const fpv = document.getElementById('fpv-hitbox-guide');
    const stage = document.getElementById('game-stage');
    const isAr = getLang() !== 'en';
    const lbl = CAM_LABELS[mode % 3] || CAM_LABELS[0];
    if (btn) btn.textContent = `🎥 ${isAr ? lbl.ar : lbl.en}`;
    const stageVis = forceVisible !== null ? forceVisible : Boolean(stage && !stage.classList.contains('hidden'));
    if (fpv) fpv.style.display = (stageVis && mode === 2) ? 'block' : 'none';
  }

  updatePrologueCoach(snap) {
    const stage = document.getElementById('game-stage');
    let pill = document.getElementById('prologue-coach-pill');
    const nitroBtn = document.getElementById('btn-hud-nitro');
    const ultBtn = document.getElementById('btn-hud-ult');
    const camBtn = document.getElementById('btn-cam-view-mode');

    if (!snap?.isPrologue || !stage || stage.classList.contains('hidden')) {
      if (pill) pill.style.display = 'none';
      nitroBtn?.classList.remove('ie-coach-pulse');
      ultBtn?.classList.remove('ie-coach-pulse');
      camBtn?.classList.remove('ie-coach-pulse');
      return;
    }
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'prologue-coach-pill';
      stage.appendChild(pill);
    }

    const isAr = getLang() !== 'en';
    const el = Number(snap.prologueElapsed || 0);
    const bossOn = Boolean(snap.prologueBossActive);
    const ultRdy = Boolean(snap.ultReady);

    let step = 0;
    let msg = '';
    if (bossOn && ultRdy) {
      step = 5;
      msg = isAr
        ? '👑 الضربة الخارقة جاهزة! اضغط زر القائد الآن لإطلاق التحوّل الكوني (4 ثوانٍ) وحسم الزعيم!'
        : '👑 ULTIMATE READY! Tap the Commander button now for 4s Cosmic Overdrive!';
    } else if (bossOn) {
      step = 4;
      msg = isAr
        ? '☠️ زعيم الاستعراض (صحة ×75)! دمّر البرجين الجانبيين (L / R) أولاً لكشف النواة — درعك محمي بالاستعراض!'
        : '☠️ Showcase Boss (75x HP)! Break Left & Right turrets first to expose the Core!';
    } else if (el < 8) {
      step = 1;
      msg = isAr
        ? '👆 اسحب للتوجيه • وجرّب زر الكاميرا (🎥) لتبديل المنظور الحي (تكتيكي / مطاردة / شخص أول)!'
        : '👆 Drag to steer • Tap 🎥 Camera anytime for Tactical, Chase, or Action FPV!';
    } else if (el < 16) {
      step = 2;
      msg = isAr
        ? '🔥 التوربو (NITRO): اضغطه باليد الثانية أثناء التوجيه للاندفاع الخاطف وتفعيل قدرة المركبة!'
        : '🔥 NITRO TURBO: Tap with your 2nd thumb while steering for an instant surge!';
    } else if (el < 25) {
      step = 3;
      msg = isAr
        ? '⚡ الضربة الخاصة (الشحن بالرفع): ارفع إصبعك للحظة لشحن قذيفة خارقة للدروع ثم أعد اللمس!'
        : '⚡ SPECIAL LIFT-CHARGE: Briefly lift your finger to charge an armor-piercing warhead!';
    } else {
      step = 35;
      msg = isAr
        ? '🛡️ استعد لمواجهة الزعيم الاستعراضي — تفادَ الطلقات القريبة (Graze) لتسريع شحن الضربة الخارقة!'
        : '🛡️ Boss incoming — near-miss enemy fire (Graze) to supercharge your Ultimate!';
    }

    pill.textContent = msg;
    pill.style.display = 'block';
    camBtn?.classList.toggle('ie-coach-pulse', step === 1);
    nitroBtn?.classList.toggle('ie-coach-pulse', step === 2);
    ultBtn?.classList.toggle('ie-coach-pulse', step === 5);
  }

  open(sectionId = 'ultimates') {
    this.activeSection = sectionId || 'ultimates';
    let modal = document.getElementById('modal-tactical-guide');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-tactical-guide';
      modal.addEventListener('click', (e) => { if (e.target === modal) this.close(); });
      document.body.appendChild(modal);
    }
    this._render(modal);
    modal.classList.add('open');
  }

  close() {
    document.getElementById('modal-tactical-guide')?.classList.remove('open');
  }

  _render(modal) {
    const isAr = getLang() !== 'en';
    const sec = GUIDE_SECTIONS.find((s) => s.id === this.activeSection) || GUIDE_SECTIONS[0];
    const tabs = GUIDE_SECTIONS.map((s) => `
      <button type="button" class="tg-tab ${s.id === sec.id ? 'active' : ''}" data-tg-sec="${s.id}">
        ${s.icon} ${isAr ? s.titleAr.split(' ')[0] : s.titleEn.split(' ')[0]}
      </button>
    `).join('');
    const items = (isAr ? sec.bulletsAr : sec.bulletsEn).map((b) => `<li>${b}</li>`).join('');
    modal.innerHTML = `
      <div class="tg-card" dir="${isAr ? 'rtl' : 'ltr'}">
        <div class="tg-head">
          <strong style="font-size:14.5px">📖 ${isAr ? 'الدليل التكتيكي للقائد' : 'Commander Tactical Guide'}</strong>
          <button type="button" id="btn-tg-close" style="background:rgba(239,68,68,0.2);border:1px solid rgba(248,113,113,0.5);color:#fecaca;border-radius:8px;padding:4px 10px;font-weight:800;cursor:pointer">✕</button>
        </div>
        <div class="tg-tabs">${tabs}</div>
        <div class="tg-body">
          <div class="tg-badge">${sec.icon} ${isAr ? sec.badgeAr : sec.badgeEn}</div>
          <h4 style="margin:0 0 10px;font-size:15px;color:#38bdf8">${isAr ? sec.titleAr : sec.titleEn}</h4>
          <ul class="tg-list">${items}</ul>
        </div>
      </div>
    `;
    modal.querySelector('#btn-tg-close')?.addEventListener('click', () => { audio.playClick?.(); this.close(); });
    modal.querySelectorAll('[data-tg-sec]').forEach((b) => {
      b.addEventListener('click', () => {
        audio.playClick?.();
        this.activeSection = b.dataset.tgSec;
        this._render(modal);
      });
    });
  }
}

export const tacticalGuideUI = new TacticalGuideUI();

/* v575_hud_safe */
(function(){
  if (typeof document === 'undefined') return;
  const st = document.createElement('style');
  st.textContent = `
    #prologue-coach-pill { top: 118px !important; max-width: 90vw !important; white-space: normal !important; font-size: 11.5px !important; line-height: 1.35 !important; padding: 6px 12px !important; }
    #btn-cam-view-mode { top: 185px !important; }
  `;
  document.head?.appendChild(st);
})();

/* v580_hide_guide_in_garage */
(function(){
  if (typeof document === 'undefined') return;
  const st = document.createElement('style');
  st.textContent = `
    body.in-garage #btn-tactical-guide,
    body[data-screen="garage"] #btn-tactical-guide,
    .garage-open #btn-tactical-guide { display: none !important; }
  `;
  document.head?.appendChild(st);
})();

/* v581_tab_observer */
(function(){
  if (typeof document === 'undefined') return;
  const st = document.createElement('style');
  st.textContent = `
    body.ie-hide-guide #btn-tactical-guide,
    body:has(#tab-garage:not(.hidden)) #btn-tactical-guide,
    body:has(#tab-commander:not(.hidden)) #btn-tactical-guide,
    body:has(#tab-shop:not(.hidden)) #btn-tactical-guide,
    body:has(#tab-referral:not(.hidden)) #btn-tactical-guide,
    body:has(#tab-home.hidden) #btn-tactical-guide { display: none !important; }
  `;
  document.head?.appendChild(st);
  const syncGuideVis = () => {
    const home = document.getElementById('tab-home');
    const otherOpen = ['tab-garage', 'tab-commander', 'tab-shop', 'tab-referral']
      .some((id) => { const el = document.getElementById(id); return el && !el.classList.contains('hidden'); });
    const hide = otherOpen || (home && home.classList.contains('hidden'));
    document.body?.classList.toggle('ie-hide-guide', Boolean(hide));
    const btn = document.getElementById('btn-tactical-guide');
    if (btn) btn.style.display = hide ? 'none' : '';
  };
  const mo = new MutationObserver(syncGuideVis);
  const attach = () => {
    ['tab-home', 'tab-garage', 'tab-commander', 'tab-shop', 'tab-referral'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) mo.observe(el, { attributes: true, attributeFilter: ['class'] });
    });
    syncGuideVis();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
  setInterval(syncGuideVis, 600);
})();

/* v583_garage_btn_fit */
(function(){
  if (typeof document === 'undefined') return;
  const st = document.createElement('style');
  st.textContent = `
    #tab-garage button, .hangar-controls button, .garage-preview-btn {
      width: auto !important;
      max-width: none !important;
      text-overflow: clip !important;
    }
  `;
  document.head?.appendChild(st);
})();

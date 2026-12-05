/**
 * Moaath Arena World — v103:
 * 1. 18 ضربة قاضية شخصية فريدة وطويلة (~1.65 ثانية) لكل مقاتل مع تأثير سينمائي وصوت ومؤثرات GPU.
 * 2. نظام مواجهة الحارس المطلق (توقّف كامل حتى يضغط اللاعب + مرحلة 20% + مشهد ضربة الغضب الطويل 1% + قدرة كل 2ث).
 * 3. رفع بانرات الضرر الفائض بعيداً عن الصف السفلي من الأحجار (صفر حجب للرقعة).
 * المسار في GitHub: js/tower_finishers_pro.js
 */
(function initTowerFinishersAndSupremeV103() {
  if (window.TowerFinishersPro103) return;

  const CHARACTER_FINISHERS = {
    buddy:          { title: 'سيف الفجر الساطع',       quote: 'يا سلام! هذه ضربة الفجر القاضية!',      elem: 'cosmic',    c1: '#f59e0b', c2: '#fde047', icon: '🌅' },
    lolo:           { title: 'إعصار الرياح العاصفة',   quote: 'أسرع من الريح! لن تلحق بي!',            elem: 'lightning', c1: '#38bdf8', c2: '#f472b6', icon: '🌪️' },
    noor:           { title: 'إشعاع النور المقدّس',    quote: 'نور العدالة يحطّم كل ظلام!',            elem: 'frost',     c1: '#fde047', c2: '#38bdf8', icon: '✨' },
    chef:           { title: 'لهيب الفرن القرمزي',     quote: 'وصفة نارية على نار عالية جداً!',        elem: 'fire',      c1: '#ef4444', c2: '#fb923c', icon: '🔥' },
    pastry:         { title: 'جرعة الخيمياء الذهبية',  quote: 'تفاعل خيميائي متفجّر 100%!',            elem: 'cosmic',    c1: '#f472b6', c2: '#fde047', icon: '⚗️' },
    athlete:        { title: 'الاندفاع الصاعق',        quote: 'أقصى سرعة.. ضربة البطولة!',             elem: 'lightning', c1: '#22c55e', c2: '#38bdf8', icon: '⚡' },
    sheikh:         { title: 'سيف الحكمة المنيف',      quote: 'باسم الهيبة والعزم.. انتهت المواجهة!',  elem: 'cosmic',    c1: '#d4af37', c2: '#34d399', icon: '🛡️' },
    saver:          { title: 'قاصفة الخزائن الذهبية',  quote: 'الصفقة الرابحة الحاسمة!',               elem: 'cosmic',    c1: '#14b8a6', c2: '#facc15', icon: '💰' },
    homemaker:      { title: 'أمر القائد الساحق',      quote: 'انضباط تام.. وهجوم حاسم!',              elem: 'slash',     c1: '#fb7185', c2: '#facc15', icon: '⚔️' },
    coach_sakhr:    { title: 'ثوران بركان الصخر',      quote: 'الحمم البركانية تبتلع البرج!',          elem: 'fire',      c1: '#ea580c', c2: '#fde047', icon: '🌋' },
    grand_chef:     { title: 'جحيم الأفران الإمبراطوري', quote: 'وليمة النصر الملكية المشتعلة!',       elem: 'fire',      c1: '#dc2626', c2: '#facc15', icon: '👑' },
    princess_layla: { title: 'عرش الصقيع المطلق',      quote: 'تجمّد أمام هيبة ملكة الصقيع!',          elem: 'frost',     c1: '#06b6d4', c2: '#e0f2fe', icon: '❄️' },
    butler_farid:   { title: 'خنجر الظلال الملكي',     quote: 'بكل أناقة.. انتهى وقتك يا سيدي!',       elem: 'shadow',    c1: '#7c3aed', c2: '#c084fc', icon: '🌑' },
    friend_fadi:    { title: 'عاصفة الرعد المزدوج',    quote: 'خذ هذه الصاعقة مع ابتسامة!',            elem: 'lightning', c1: '#3b82f6', c2: '#facc15', icon: '⛈️' },
    anime_zain:     { title: 'تنين الصواعق الألف',     quote: 'صاعقة الأبطال لا تخطئ هدفها!',          elem: 'lightning', c1: '#facc15', c2: '#38bdf8', icon: '🐉' },
    anime_ryu:      { title: 'قطعية الساموراي الخفية', quote: 'ضربة نصل واحدة تكفي لحسم المعركة!',     elem: 'slash',     c1: '#9333ea', c2: '#fb7185', icon: '🗡️' },
    anime_ritaj:    { title: 'انفجار الكريستال السماوي', quote: 'بريق الماس يحطّم درعك بالكامل!',      elem: 'frost',     c1: '#22d3ee', c2: '#f472b6', icon: '💎' },
    friend_saad:    { title: 'انهيار المجرة الإمبراطوري', quote: 'قوة الكون بأسره في ضربة واحدة!',     elem: 'cosmic',    c1: '#c084fc', c2: '#facc15', icon: '🌌' }
  };

  const RAGE_HAZARD_META = {
    fire:      { title: '🔥 غضب الجحيم البركاني!',  sub: 'إحراق مكعبات باللهب كل 2 ثانية • الضرر والنقاط 1%', color: '#f97316', bg: 'linear-gradient(155deg,#431407,#1a0505)' },
    frost:     { title: '❄️ غضب الصقيع الأبدي!',    sub: 'تجميد مكعبات بالجليد كل 2 ثانية • الضرر والنقاط 1%', color: '#22d3ee', bg: 'linear-gradient(155deg,#083344,#051020)' },
    shadow:    { title: '🌑 غضب عباءة الظلام!',     sub: 'إخفاء مكعبات تحت الضباب كل 2 ثانية • الضرر والنقاط 1%', color: '#a855f7', bg: 'linear-gradient(155deg,#2e1065,#080414)' },
    lightning: { title: '⚡ غضب العاصفة الصاعقة!',  sub: 'صعق مكعبات واستنزاف المهارة كل 2 ثانية • الضرر والنقاط 1%', color: '#facc15', bg: 'linear-gradient(155deg,#422006,#0c1024)' },
    cosmic:    { title: '🌌 غضب انهيار المجرة!',    sub: 'تبديل وإخفاء وتجميد كل 2 ثانية • الضرر والنقاط 1%', color: '#c084fc', bg: 'linear-gradient(155deg,#3b0764,#09091f)' }
  };

  if (!document.getElementById('towerFinishersProV103Styles')) {
    const st = document.createElement('style');
    st.id = 'towerFinishersProV103Styles';
    st.textContent = `
      #tmOverkillBanner941, .tm-combat-banner941, .tm94-combat-banner,
      #tmCombatBanner941, .tm-banner941, .tm-combat-toast941, [id*="CombatBanner"], [id*="OverkillBanner"] {
        bottom: auto !important;
        top: 6px !important;
      }
      #tm104SupremeVictoryOverlay {
        position: fixed;
        inset: 0;
        z-index: 100030;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: radial-gradient(circle at center, rgba(88, 28, 135, 0.88), rgba(2, 6, 23, 0.97));
        backdrop-filter: blur(8px);
        direction: rtl;
        font-family: system-ui, -apple-system, Tahoma, sans-serif;
      }
      .tm104-vic-card {
        width: 100%;
        max-width: 390px;
        border-radius: 24px;
        padding: 18px 15px;
        text-align: center;
        background: linear-gradient(155deg, #2e1065, #0f172a 55%, #450a0a);
        border: 2.5px solid #facc15;
        box-shadow: 0 0 46px rgba(250, 204, 21, 0.72), 0 18px 46px rgba(0, 0, 0, 0.9);
        color: #f8fafc;
        animation: tm103FinHeroIn 2.35s ease forwards;
      }
      .tm104-vic-rewards {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 7px;
        margin: 12px 0 8px;
      }
      .tm104-vic-box {
        background: rgba(15, 23, 42, 0.88);
        border: 1.5px solid rgba(250, 204, 21, 0.55);
        border-radius: 13px;
        padding: 8px 4px;
        font-size: 0.7rem;
        font-weight: 900;
        color: #fef08a;
      }
      .tm104-vic-box span { display: block; font-size: 1.35rem; margin-bottom: 3px; }

      @keyframes tm103FinBgIn {
        0% { opacity: 0; }
        12% { opacity: 1; }
        84% { opacity: 1; }
        100% { opacity: 0; }
      }
      @keyframes tm103FinHeroIn {
        0% { transform: translate3d(70px, 0, 0) scale(0.82); opacity: 0; }
        20% { transform: translate3d(0, 0, 0) scale(1.04); opacity: 1; }
        82% { transform: translate3d(-6px, 0, 0) scale(1); opacity: 1; }
        100% { transform: translate3d(-55px, 0, 0) scale(0.92); opacity: 0; }
      }
      @keyframes tm103FinSlash {
        0% { transform: scaleX(0) rotate(-14deg); opacity: 0; }
        28% { transform: scaleX(1.18) rotate(-14deg); opacity: 1; }
        65% { transform: scaleX(1.02) rotate(-14deg); opacity: 0.9; }
        100% { transform: scaleX(1.4) rotate(-14deg); opacity: 0; }
      }
      @keyframes tm103FinPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.08); }
      }

      #tm103FinisherOverlay {
        position: fixed;
        inset: 0;
        z-index: 99998;
        pointer-events: none;
        display: flex;
        align-items: center;
        justify-content: center;
        background: radial-gradient(circle at center, rgba(15,23,42,0.45), rgba(2,6,23,0.82));
        animation: tm103FinBgIn 1.65s ease forwards;
        direction: rtl;
        font-family: system-ui, -apple-system, Tahoma, sans-serif;
      }
      .tm103-fin-band {
        position: relative;
        width: 94%;
        max-width: 420px;
        border-radius: 22px;
        padding: 14px 16px;
        background: linear-gradient(135deg, rgba(15,23,42,0.96), var(--f-c1, #7c3aed) 55%, rgba(15,23,42,0.96));
        border: 2.2px solid var(--f-c2, #facc15);
        box-shadow: 0 0 38px var(--f-c1, #7c3aed), 0 16px 40px rgba(0,0,0,0.85);
        display: flex;
        align-items: center;
        gap: 13px;
        overflow: hidden;
        animation: tm103FinHeroIn 1.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      .tm103-fin-slash {
        position: absolute;
        left: -20%;
        right: -20%;
        top: 46%;
        height: 16px;
        background: linear-gradient(90deg, transparent, #ffffff, var(--f-c2, #fde047), transparent);
        box-shadow: 0 0 26px #ffffff, 0 0 42px var(--f-c2, #fde047);
        pointer-events: none;
        animation: tm103FinSlash 1.35s ease-out forwards;
      }
      .tm103-fin-portrait {
        width: 82px;
        height: 82px;
        border-radius: 18px;
        object-fit: cover;
        border: 2.5px solid var(--f-c2, #fde047);
        box-shadow: 0 0 24px var(--f-c2, #fde047);
        flex-shrink: 0;
        position: relative;
        z-index: 2;
      }
      .tm103-fin-info { position: relative; z-index: 2; flex: 1; min-width: 0; text-align: right; }
      .tm103-fin-kicker {
        display: inline-block;
        font-size: 10px;
        font-weight: 900;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(2,6,23,0.72);
        color: var(--f-c2, #fde047);
        border: 1px solid var(--f-c2, #fde047);
        margin-bottom: 4px;
      }
      .tm103-fin-title {
        font-size: 1.08rem;
        font-weight: 900;
        color: #ffffff;
        text-shadow: 0 2px 10px rgba(0,0,0,0.9);
        margin-bottom: 3px;
      }
      .tm103-fin-quote {
        font-size: 0.74rem;
        font-weight: 800;
        color: #fef08a;
        margin-bottom: 6px;
      }
      .tm103-fin-dmg {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 0.85rem;
        font-weight: 900;
        color: #0b1120;
        background: linear-gradient(135deg, #fef08a, #facc15);
        padding: 3px 10px;
        border-radius: 999px;
        animation: tm103FinPulse 0.45s ease-in-out infinite;
      }

      #tm103SupremeModal, #tm103RageCutscene {
        position: fixed;
        inset: 0;
        z-index: 100020;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 14px;
        background: radial-gradient(circle at center, rgba(24,8,34,0.88), rgba(2,6,23,0.97));
        backdrop-filter: blur(6px);
        direction: rtl;
        font-family: system-ui, -apple-system, Tahoma, sans-serif;
      }
      .tm103-sup-card {
        width: 100%;
        max-width: 390px;
        border-radius: 22px;
        padding: 15px;
        text-align: center;
        background: linear-gradient(160deg, #1b071e, #080d1d);
        border: 2.5px solid var(--sup-col, #f43f5e);
        box-shadow: 0 0 36px var(--sup-col, #f43f5e), 0 18px 42px rgba(0,0,0,0.85);
        color: #f8fafc;
      }
      .tm103-sup-img-wrap {
        width: 100%;
        aspect-ratio: 16/9;
        border-radius: 15px;
        overflow: hidden;
        border: 2px solid var(--sup-col, #f43f5e);
        margin: 8px 0 10px;
        background: #070b17;
      }
      .tm103-sup-img-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .tm103-sup-rates {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 7px;
        margin: 8px 0 12px;
      }
      .tm103-sup-stat {
        padding: 7px;
        border-radius: 11px;
        background: rgba(15,23,42,0.86);
        border: 1px solid rgba(250,204,21,0.38);
      }
      .tm103-sup-stat b { display: block; font-size: 0.92rem; color: #fde047; }
      .tm103-sup-stat span { font-size: 0.68rem; color: #cbd5e1; font-weight: 700; }
      .tm103-sup-start-btn {
        width: 100%;
        padding: 12px;
        border: none;
        border-radius: 14px;
        font-size: 0.92rem;
        font-weight: 900;
        color: #0b1120;
        background: linear-gradient(135deg, #fef08a, #f59e0b);
        box-shadow: 0 0 22px rgba(250,204,21,0.65);
        cursor: pointer;
      }
    `;
    document.head.appendChild(st);
  }

  function playFinisherFanfare(isRage) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const notes = isRage ? [220, 196, 165, 130, 110] : [523, 659, 784, 1046, 1318];
      notes.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = isRage ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(f, ctx.currentTime + idx * 0.09);
        g.gain.setValueAtTime(0.14, ctx.currentTime + idx * 0.09);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.09 + 0.28);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.09);
        osc.stop(ctx.currentTime + idx * 0.09 + 0.3);
      });
      setTimeout(() => { try { ctx.close(); } catch (_) {} }, 1400);
    } catch (_) {}
  }

  function playCharacterFinisher(payload) {
    const pid = String((payload && payload.personaId) || 'buddy');
    const cfg = CHARACTER_FINISHERS[pid] || CHARACTER_FINISHERS.buddy;
    const old = document.getElementById('tm103FinisherOverlay');
    if (old) old.remove();

    const heroImg = document.getElementById('tmHeroImg');
    const imgSrc = (heroImg && heroImg.src) || (window.ArenaVoice && window.ArenaVoice.getCharImgUrl ? window.ArenaVoice.getCharImgUrl(pid) : `./assets/chars/${pid}.jpg`);
    const heroName = (document.getElementById('tmHeroName')?.textContent || (payload && payload.persona && payload.persona.name) || 'البطل').trim();

    const ov = document.createElement('div');
    ov.id = 'tm103FinisherOverlay';
    ov.innerHTML = `
      <div class="tm103-fin-band" style="--f-c1:${cfg.c1}; --f-c2:${cfg.c2};">
        <div class="tm103-fin-slash"></div>
        <img class="tm103-fin-portrait" src="${imgSrc}" alt="${heroName}" />
        <div class="tm103-fin-info">
          <div class="tm103-fin-kicker">${cfg.icon} الضربة القاضية الخاصة • ${heroName}</div>
          <div class="tm103-fin-title">${cfg.title}</div>
          <div class="tm103-fin-quote">«${cfg.quote}»</div>
          <div class="tm103-fin-dmg">⚔️ -${Number(payload?.damage || 0).toLocaleString("en-US")} ضرر${payload?.addedSec ? ` • +${payload.addedSec}ث` : ''}</div>
        </div>
      </div>
    `;
    document.body.appendChild(ov);
    playFinisherFanfare(false);

    if (window.TowerPixiVfx100 && typeof window.TowerPixiVfx100.fireCharacterFinisherVfx === 'function') {
      window.TowerPixiVfx100.fireCharacterFinisherVfx(cfg.elem, cfg.c1);
    }
    if (window.ArenaVoice && typeof window.ArenaVoice.speak === 'function') {
      try { window.ArenaVoice.speak(pid, 'win'); } catch (_) {}
    }
    setTimeout(() => { if (ov.isConnected) ov.remove(); }, 1680);
  }

  function showSupremeAwakenModal(engineRef, payload) {
    document.getElementById('supremeGuardianOverlay38')?.remove();
    document.getElementById('tm103SupremeModal')?.remove();

    const info = (payload && payload.info) || {};
    const cid = info.charId || 'butler_farid';
    const evilUrl = `./assets/guardians/${cid}_evil.jpg?v=48`;
    const fallbackUrl = (window.ArenaVoice && window.ArenaVoice.getCharImgUrl)
      ? window.ArenaVoice.getCharImgUrl(cid)
      : `./assets/chars/${cid}.jpg`;
    const col = info.color || '#f43f5e';
    const rageMeta = RAGE_HAZARD_META[info.elem] || RAGE_HAZARD_META.shadow;

    if (window.TowerPixiBoard99 && typeof window.TowerPixiBoard99.setPaused === 'function') {
      window.TowerPixiBoard99.setPaused(true);
    }

    const ov = document.createElement('div');
    ov.id = 'tm103SupremeModal';
    ov.innerHTML = `
      <div class="tm103-sup-card" style="--sup-col:${col};">
        <div style="font-size:0.75rem;font-weight:900;color:${col};margin-bottom:4px;">👑 مواجهة حارس العرش المطلق</div>
        <h3 style="margin:0 0 6px;font-size:1.12rem;color:#ffffff;">الحارس المطلق استيقظ!</h3>
        <div class="tm103-sup-img-wrap">
          <img src="${evilUrl}" onerror="this.onerror=null;this.src='${fallbackUrl}';" alt="الحارس المطلق" />
        </div>
        <div style="font-size:0.92rem;font-weight:900;color:#fde047;">النسخة الشريرة لـ ${String(info.holderName || 'حامل الرقم').replace(/[<>&"]/g, '')}</div>
        <div style="font-size:0.74rem;color:#cbd5e1;margin:5px 0 8px;line-height:1.55;">
          لقد كسرت الرقم القياسي! المباراة <b>متوقفة تماماً</b> ولن تبدأ حتى تضغط زر المواجهة أدناه.
        </div>
        <div class="tm103-sup-rates">
          <div class="tm103-sup-stat"><b>${(info.supremeConfig && info.supremeConfig.phase1RatePct) ?? 20}%</b><span>قوة الضربات والنقاط الآن</span></div>
          <div class="tm103-sup-stat"><b>${(info.supremeConfig && info.supremeConfig.phase2RatePct) ?? 1}% عند ${(info.supremeConfig && info.supremeConfig.rageTriggerPct) ?? 10}% HP</b><span>درع غضب + قدرة كل ${(info.supremeConfig && info.supremeConfig.rageHazardSec) ?? 2}ث</span></div>
        </div>
        <button type="button" id="tm103StartSupremeBtn" class="tm103-sup-start-btn">⚔️ ابدأ مواجهة الحارس المطلق الآن</button>
      </div>
    `;
    document.body.appendChild(ov);

    const btn = document.getElementById('tm103StartSupremeBtn');
    if (btn) {
      btn.onclick = () => {
        ov.remove();
        if (window.TowerPixiBoard99 && typeof window.TowerPixiBoard99.setPaused === 'function') {
          window.TowerPixiBoard99.setPaused(false);
        }
        if (engineRef && typeof engineRef.beginSupremeBattle === 'function') {
          engineRef.beginSupremeBattle();
        }
      };
    }
  }

  function showSupremeRageCutscene(payload) {
    document.getElementById('tm103RageCutscene')?.remove();
    const info = (payload && payload.info) || {};
    const cid = info.charId || 'butler_farid';
    const meta = RAGE_HAZARD_META[info.elem] || RAGE_HAZARD_META.shadow;
    const evilUrl = `./assets/guardians/${cid}_evil.jpg?v=48`;
    const fallbackUrl = (window.ArenaVoice && window.ArenaVoice.getCharImgUrl)
      ? window.ArenaVoice.getCharImgUrl(cid)
      : `./assets/chars/${cid}.jpg`;

    const ov = document.createElement('div');
    ov.id = 'tm103RageCutscene';
    ov.innerHTML = `
      <div class="tm103-sup-card" style="--sup-col:${meta.color}; background:${meta.bg}; animation: tm103FinHeroIn 2.05s ease forwards;">
        <div style="font-size:0.8rem;font-weight:900;color:${meta.color};margin-bottom:4px;">⚡ المرحلة النهائية — ضربة الغضب!</div>
        <h3 style="margin:0 0 6px;font-size:1.15rem;color:#fef08a;">${meta.title}</h3>
        <div class="tm103-sup-img-wrap">
          <img src="${evilUrl}" onerror="this.onerror=null;this.src='${fallbackUrl}';" alt="غضب الحارس" />
        </div>
        <div style="font-size:0.84rem;font-weight:900;color:#ffffff;margin-bottom:5px;">${meta.sub}</div>
        <div style="display:inline-block;padding:4px 12px;border-radius:999px;background:rgba(220,38,38,0.85);color:#fef08a;font-size:0.78rem;font-weight:900;">
          🛡️ درع الغضب تفعّل! الضرر والنقاط الآن: ${(info.supremeConfig && info.supremeConfig.phase2RatePct) ?? 1}% — كل ${(info.supremeConfig && info.supremeConfig.rageHazardSec) ?? 2}ث
        </div>
      </div>
    `;
    document.body.appendChild(ov);
    playFinisherFanfare(true);
    if (window.TowerPixiVfx100 && typeof window.TowerPixiVfx100.fireCharacterFinisherVfx === 'function') {
      window.TowerPixiVfx100.fireCharacterFinisherVfx(info.elem || 'shadow', meta.color);
    }
    setTimeout(() => { if (ov.isConnected) ov.remove(); }, 2080);
  }

  function showSupremeVictoryOverlay(payload) {
    document.getElementById('tm104SupremeVictoryOverlay')?.remove();
    const ov = document.createElement('div');
    ov.id = 'tm104SupremeVictoryOverlay';
    ov.innerHTML = `
      <div class="tm104-vic-card">
        <div style="font-size:0.78rem;font-weight:900;color:#4ade80;margin-bottom:4px;">🏆 إنجاز تاريخي نادر!</div>
        <h3 style="margin:0 0 6px;font-size:1.25rem;color:#fef08a;text-shadow:0 0 18px rgba(250,204,21,0.75);">👑 هزمت الحارس المطلق!</h3>
        <div style="font-size:0.78rem;color:#e2e8f0;line-height:1.55;">
          انتهت الجولة بنصر أسطوري كامل وحفظ <b>100%</b> من نقاطك (<b>${Number(payload?.score || 0).toLocaleString("en-US")}</b>) + مكافآت خالدة:
        </div>
        <div class="tm104-vic-rewards">
          <div class="tm104-vic-box"><span>👑</span>لقب أسطوري<br><small style="color:#cbd5e1;">قاهر الحارس المطلق</small></div>
          <div class="tm104-vic-box"><span>🌌</span>إطار أسطوري<br><small style="color:#cbd5e1;">عرش العدم الناري</small></div>
          <div class="tm104-vic-box"><span>⚔️</span>شعار أسطوري<br><small style="color:#cbd5e1;">التاج المحطّم</small></div>
        </div>
      </div>
    `;
    document.body.appendChild(ov);
    playFinisherFanfare(false);
    if (window.TowerPixiVfx100 && typeof window.TowerPixiVfx100.fireCharacterFinisherVfx === 'function') {
      window.TowerPixiVfx100.fireCharacterFinisherVfx('cosmic', '#facc15');
    }
    setTimeout(() => { if (ov.isConnected) ov.remove(); }, 2380);
  }

  if (window.ArenaGuardian38) {
    window.ArenaGuardian38.showAwakenOverlay = function() {};
    window.ArenaGuardian38.awakenIfReached = function() {};
  }

  function hookV103Engine() {
    if (!window.MoaathTowerEngine || !window.MoaathTowerEngine.TowerEngine) {
      setTimeout(hookV103Engine, 240);
      return;
    }
    const proto = window.MoaathTowerEngine.TowerEngine.prototype;
    if (proto.__v103SupremeFinishersHooked) return;
    proto.__v103SupremeFinishersHooked = true;

    const origEmit = proto._emit;
    const origFinish = proto._finishGame;

    proto._finishGame = function(reason) {
      const rStr = String(reason || '');
      if (this.supremePhase > 0 && (rStr.includes('cap') || rStr.includes('ceiling') || rStr.includes('rage'))) {
        if (this.supremePhase === 1 && !this.supremeAwaitingStart) {
          this._triggerSupremeRage();
        }
        return null;
      }
      document.getElementById('tm103SupremeModal')?.remove();
      document.getElementById('tm103RageCutscene')?.remove();
      return origFinish.apply(this, arguments);
    };

    proto._emit = function(ev, payload) {
      if (ev === 'supremeAwaken') {
        showSupremeAwakenModal(this, payload);
      } else if (ev === 'supremeRageTriggered') {
        showSupremeRageCutscene(payload);
      } else if (ev === 'supremeRageHazard' && payload) {
        if (window.TowerPixiVfx100 && typeof window.TowerPixiVfx100.fireRageHazardVfx === 'function') {
          window.TowerPixiVfx100.fireRageHazardVfx(payload.elem, payload.affected);
        }
      } else if (ev === 'supremeDefeated') {
        showSupremeVictoryOverlay(payload);
      } else if (ev === 'finisherExecuted') {
        playCharacterFinisher(payload);
      }
      return origEmit.apply(this, arguments);
    };
  }

  window.TowerFinishersPro103 = {
    version: '1.1',
    CHARACTER_FINISHERS,
    RAGE_HAZARD_META,
    playCharacterFinisher,
    showSupremeAwakenModal,
    showSupremeRageCutscene
  };

  hookV103Engine();
})();

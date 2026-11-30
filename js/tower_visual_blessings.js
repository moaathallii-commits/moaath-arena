/**
 * Moaath Arena World — v101: Illustrated Visual Blessings (9 Cards, Pick 1 of 3, Zero Balance Impact)
 *                          + Custom-Drawn Magical Spellbook in the Play Arena
 * المسار في GitHub: js/tower_visual_blessings.js
 */
(function initTowerVisualBlessingsV101() {
  if (window.TowerVisualBlessings101) return;

  // ==========================================================================
  // 1. كتالوج الـ 9 بركات البصرية المرسومة فنياً (مؤثرات بصرية حصرية — 0% تأثير على التوازن)
  // ==========================================================================
  const BLESSINGS = [
    {
      id: 'bl_blue_storm',
      title: 'عاصفة البرق الأزرق',
      tag: 'كهربائي',
      desc: 'صواعق زرقاء تصل بين الأحجار عند الكومبو ×2+',
      accent: '#38bdf8',
      bg1: '#0c2748',
      bg2: '#071326',
      boardClass: 'tm-bless-storm101',
      svg: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="b1g" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#7dd3fc" stop-opacity="0.9"/><stop offset="55%" stop-color="#0284c7" stop-opacity="0.35"/><stop offset="100%" stop-color="#071326" stop-opacity="0"/></radialGradient>
          <linearGradient id="b1b" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ffffff"/><stop offset="45%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0ea5e9"/></linearGradient>
        </defs>
        <circle cx="48" cy="48" r="42" fill="url(#b1g)"/>
        <circle cx="48" cy="48" r="34" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.7"/>
        <path d="M55 12 L26 50 L45 50 L38 84 L71 42 L51 42 Z" fill="url(#b1b)" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M18 32 L30 37 L24 46 M78 60 L66 56 L72 47" fill="none" stroke="#bae6fd" stroke-width="2" stroke-linecap="round"/>
        <circle cx="23" cy="24" r="2.5" fill="#e0f2fe"/><circle cx="74" cy="70" r="2.8" fill="#7dd3fc"/>
      </svg>`
    },
    {
      id: 'bl_phoenix_flame',
      title: 'لهيب العنقاء',
      tag: 'ناري',
      desc: 'جمر ذهبي متصاعد ووهج نار حول الرقعة',
      accent: '#f97316',
      bg1: '#4a1507',
      bg2: '#1a0704',
      boardClass: 'tm-bless-phoenix101',
      svg: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="b2g" cx="50%" cy="55%" r="52%"><stop offset="0%" stop-color="#fde047" stop-opacity="0.85"/><stop offset="55%" stop-color="#ea580c" stop-opacity="0.35"/><stop offset="100%" stop-color="#1a0704" stop-opacity="0"/></radialGradient>
          <linearGradient id="b2f" x1="50%" y1="100%" x2="50%" y2="0%"><stop offset="0%" stop-color="#dc2626"/><stop offset="50%" stop-color="#f97316"/><stop offset="100%" stop-color="#fef08a"/></linearGradient>
        </defs>
        <circle cx="48" cy="50" r="42" fill="url(#b2g)"/>
        <path d="M48 14 C60 28 74 42 70 62 C67 75 58 82 48 82 C38 82 29 75 26 62 C22 42 36 28 48 14 Z" fill="url(#b2f)" stroke="#fde047" stroke-width="2"/>
        <path d="M48 32 C56 43 61 52 58 64 C56 72 52 76 48 76 C44 76 40 72 38 64 C35 52 40 43 48 32 Z" fill="#fef08a"/>
        <path d="M22 52 C14 42 18 30 28 28 C25 38 28 46 34 50 M74 52 C82 42 78 30 68 28 C71 38 68 46 62 50" fill="none" stroke="#fb923c" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="30" cy="20" r="2.4" fill="#fef08a"/><circle cx="68" cy="18" r="2.2" fill="#fdba74"/>
      </svg>`
    },
    {
      id: 'bl_royal_frost',
      title: 'بلور الصقيع الملكي',
      tag: 'جليدي',
      desc: 'بلورات ثلج متلألئة وإطار صقيع متوهّج',
      accent: '#67e8f9',
      bg1: '#0a2d3d',
      bg2: '#061522',
      boardClass: 'tm-bless-frost101',
      svg: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="b3g" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#cffafe" stop-opacity="0.85"/><stop offset="60%" stop-color="#06b6d4" stop-opacity="0.3"/><stop offset="100%" stop-color="#061522" stop-opacity="0"/></radialGradient>
        </defs>
        <circle cx="48" cy="48" r="42" fill="url(#b3g)"/>
        <g stroke="#e0f2fe" stroke-width="3" stroke-linecap="round">
          <line x1="48" y1="14" x2="48" y2="82"/><line x1="18" y1="31" x2="78" y2="65"/><line x1="78" y1="31" x2="18" y2="65"/>
        </g>
        <g stroke="#67e8f9" stroke-width="2.2" stroke-linecap="round" fill="none">
          <path d="M41 22 L48 29 L55 22 M41 74 L48 67 L55 74"/>
          <path d="M23 41 L31 38 L29 30 M73 55 L65 58 L67 66"/>
          <path d="M67 30 L65 38 L73 41 M29 66 L31 58 L23 55"/>
        </g>
        <polygon points="48,34 60,48 48,62 36,48" fill="#a5f3fc" stroke="#ffffff" stroke-width="2"/>
      </svg>`
    },
    {
      id: 'bl_golden_throne',
      title: 'غبار العرش الذهبي',
      tag: 'ملكي',
      desc: 'نجوم ذهبية لامعة وهالة إمبراطورية للرقعة',
      accent: '#facc15',
      bg1: '#3f2a06',
      bg2: '#160f03',
      boardClass: 'tm-bless-gold101',
      svg: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="b4g" cx="50%" cy="50%" r="52%"><stop offset="0%" stop-color="#fef08a" stop-opacity="0.85"/><stop offset="60%" stop-color="#ca8a04" stop-opacity="0.3"/><stop offset="100%" stop-color="#160f03" stop-opacity="0"/></radialGradient>
          <linearGradient id="b4c" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#fef9c3"/><stop offset="50%" stop-color="#facc15"/><stop offset="100%" stop-color="#b45309"/></linearGradient>
        </defs>
        <circle cx="48" cy="48" r="42" fill="url(#b4g)"/>
        <path d="M20 66 L16 34 L34 48 L48 22 L62 48 L80 34 L76 66 Z" fill="url(#b4c)" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="20" y="66" width="56" height="9" rx="4" fill="#d97706" stroke="#fef08a" stroke-width="1.8"/>
        <circle cx="48" cy="52" r="5" fill="#ef4444" stroke="#fef08a" stroke-width="1.8"/>
        <circle cx="16" cy="30" r="3.5" fill="#fef08a"/><circle cx="48" cy="18" r="4" fill="#ffffff"/><circle cx="80" cy="30" r="3.5" fill="#fef08a"/>
      </svg>`
    },
    {
      id: 'bl_galaxy_rift',
      title: 'صدع المجرة',
      tag: 'كوني',
      desc: 'موجات انكسار بنفسجية ونجوم مجرية متلألئة',
      accent: '#c084fc',
      bg1: '#2e1065',
      bg2: '#0d061f',
      boardClass: 'tm-bless-galaxy101',
      svg: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="b5g" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#f5d0fe" stop-opacity="0.9"/><stop offset="50%" stop-color="#9333ea" stop-opacity="0.4"/><stop offset="100%" stop-color="#0d061f" stop-opacity="0"/></radialGradient>
        </defs>
        <circle cx="48" cy="48" r="42" fill="url(#b5g)"/>
        <ellipse cx="48" cy="48" rx="36" ry="15" transform="rotate(-26 48 48)" fill="none" stroke="#c084fc" stroke-width="3"/>
        <ellipse cx="48" cy="48" rx="28" ry="11" transform="rotate(24 48 48)" fill="none" stroke="#38bdf8" stroke-width="2.2" opacity="0.85"/>
        <circle cx="48" cy="48" r="14" fill="#581c87" stroke="#f5d0fe" stroke-width="2.5"/>
        <polygon points="48,30 52,44 66,48 52,52 48,66 44,52 30,48 44,44" fill="#ffffff"/>
        <circle cx="24" cy="24" r="2.2" fill="#e9d5ff"/><circle cx="74" cy="28" r="2.5" fill="#7dd3fc"/><circle cx="70" cy="74" r="2" fill="#f5d0fe"/>
      </svg>`
    },
    {
      id: 'bl_emerald_gleam',
      title: 'بريق الزمرد الساحر',
      tag: 'ماسي',
      desc: 'ومضات زمردية ماسية ولمعان زجاجي للأحجار',
      accent: '#4ade80',
      bg1: '#06331c',
      bg2: '#04170d',
      boardClass: 'tm-bless-emerald101',
      svg: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="b6g" cx="50%" cy="50%" r="52%"><stop offset="0%" stop-color="#86efac" stop-opacity="0.85"/><stop offset="55%" stop-color="#16a34a" stop-opacity="0.32"/><stop offset="100%" stop-color="#04170d" stop-opacity="0"/></radialGradient>
          <linearGradient id="b6d" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#dcfce7"/><stop offset="45%" stop-color="#22c55e"/><stop offset="100%" stop-color="#15803d"/></linearGradient>
        </defs>
        <circle cx="48" cy="48" r="42" fill="url(#b6g)"/>
        <polygon points="48,14 76,34 64,80 32,80 20,34" fill="url(#b6d)" stroke="#dcfce7" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="48,25 63,39 48,68 33,39" fill="#ffffff" fill-opacity="0.34"/>
        <path d="M20 34 L76 34 M48 14 L33 39 L32 80 M48 14 L63 39 L64 80" stroke="#bbf7d0" stroke-width="1.5" fill="none"/>
        <polygon points="75,20 77,25 82,27 77,29 75,34 73,29 68,27 73,25" fill="#ffffff"/>
      </svg>`
    },
    {
      id: 'bl_samurai_slash',
      title: 'نصل الساموراي',
      tag: 'حركي',
      desc: 'أثر قطع ضوئي مضيء يرافق سحب إصبعك',
      accent: '#fb7185',
      bg1: '#420a1c',
      bg2: '#17040b',
      boardClass: 'tm-bless-samurai101',
      svg: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="b7g" cx="50%" cy="50%" r="52%"><stop offset="0%" stop-color="#fda4af" stop-opacity="0.82"/><stop offset="55%" stop-color="#e11d48" stop-opacity="0.3"/><stop offset="100%" stop-color="#17040b" stop-opacity="0"/></radialGradient>
          <linearGradient id="b7s" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="#f43f5e"/><stop offset="50%" stop-color="#ffffff"/><stop offset="100%" stop-color="#fde047"/></linearGradient>
        </defs>
        <circle cx="48" cy="48" r="42" fill="url(#b7g)"/>
        <path d="M16 74 Q42 36 82 18 Q54 48 22 80 Z" fill="url(#b7s)" stroke="#ffffff" stroke-width="1.8"/>
        <path d="M24 26 Q52 44 76 74" fill="none" stroke="#fda4af" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="10 6"/>
        <circle cx="76" cy="22" r="5" fill="#ffffff" opacity="0.9"/>
        <polygon points="76,12 78,20 86,22 78,24 76,32 74,24 66,22 74,20" fill="#fef08a"/>
      </svg>`
    },
    {
      id: 'bl_prism_rainbow',
      title: 'طيف قوس قزح',
      tag: 'قزحي',
      desc: 'شظايا قزحية متغيّرة مع وهج Bloom ناعم',
      accent: '#f472b6',
      bg1: '#31144a',
      bg2: '#0f1229',
      boardClass: 'tm-bless-prism101',
      svg: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="b8r" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fde047"/><stop offset="28%" stop-color="#4ade80"/>
            <stop offset="56%" stop-color="#38bdf8"/><stop offset="82%" stop-color="#c084fc"/>
            <stop offset="100%" stop-color="#fb7185"/>
          </linearGradient>
        </defs>
        <circle cx="48" cy="48" r="38" fill="none" stroke="url(#b8r)" stroke-width="5" opacity="0.88"/>
        <polygon points="48,18 76,68 20,68" fill="url(#b8r)" fill-opacity="0.32" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round"/>
        <line x1="12" y1="48" x2="36" y2="48" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
        <path d="M60 44 L86 34 M62 50 L88 50 M60 56 L86 66" stroke="url(#b8r)" stroke-width="3" stroke-linecap="round"/>
        <circle cx="48" cy="50" r="6" fill="#ffffff"/>
      </svg>`
    },
    {
      id: 'bl_neon_shadow',
      title: 'هالة الظل النيوني',
      tag: 'سيبراني',
      desc: 'إطار نيون سيان-ماجنتا وشرر نيون عند التفجير',
      accent: '#22d3ee',
      bg1: '#141136',
      bg2: '#070817',
      boardClass: 'tm-bless-neon101',
      svg: `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="b9n" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#22d3ee"/><stop offset="100%" stop-color="#e879f9"/></linearGradient>
        </defs>
        <polygon points="48,12 80,30 80,66 48,84 16,66 16,30" fill="#0f172a" stroke="url(#b9n)" stroke-width="3.2"/>
        <polygon points="48,22 70,35 70,61 48,74 26,61 26,35" fill="none" stroke="#e879f9" stroke-width="1.8" opacity="0.8"/>
        <circle cx="48" cy="48" r="13" fill="none" stroke="#22d3ee" stroke-width="3"/>
        <circle cx="48" cy="48" r="5" fill="#ffffff"/>
        <path d="M48 12 L48 28 M48 68 L48 84 M16 48 L30 48 M66 48 L80 48" stroke="url(#b9n)" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`
    }
  ];

  const BLESSING_MAP = new Map(BLESSINGS.map((b) => [b.id, b]));
  let activeIds = [];

  // ==========================================================================
  // 2. رسم كتاب المهارات السحري نفسه في ساحة اللعب (Custom-Drawn SVG Grimoire)
  // ==========================================================================
  function getSkillElementTheme(skillId) {
    const id = String(skillId || '').toLowerCase();
    if (id.includes('spark') || id.includes('storm') || id.includes('bolt')) {
      return {
        cover1: '#1e3a8a', cover2: '#0f172a', glow: '#facc15', gem: '#38bdf8',
        emblem: '<path d="M35 16 L24 30 L31 30 L28 44 L41 27 L34 27 Z" fill="#fef08a" stroke="#ffffff" stroke-width="1.4" stroke-linejoin="round"/>'
      };
    }
    if (id.includes('fire') || id.includes('flame') || id.includes('phoenix')) {
      return {
        cover1: '#7f1d1d', cover2: '#1f0707', glow: '#fb923c', gem: '#ef4444',
        emblem: '<path d="M32 16 C37 22 41 28 39 36 C38 41 35 43 32 43 C29 43 26 41 25 36 C23 28 27 22 32 16 Z" fill="#fb923c" stroke="#fef08a" stroke-width="1.3"/><path d="M32 25 C35 29 36 33 35 37 C34 40 30 40 29 37 C28 33 29 29 32 25 Z" fill="#fef08a"/>'
      };
    }
    if (id.includes('ice') || id.includes('frost') || id.includes('crystal')) {
      return {
        cover1: '#0e4f6b', cover2: '#061a29', glow: '#67e8f9', gem: '#38bdf8',
        emblem: '<polygon points="32,16 42,30 32,44 22,30" fill="#67e8f9" stroke="#ffffff" stroke-width="1.4"/><line x1="22" y1="30" x2="42" y2="30" stroke="#e0f2fe" stroke-width="1.2"/>'
      };
    }
    if (id.includes('wind') || id.includes('earth')) {
      return {
        cover1: '#064e3b', cover2: '#051f18', glow: '#4ade80', gem: '#22c55e',
        emblem: '<path d="M22 28 Q32 18 42 26 Q35 32 25 34 Q35 38 42 34" fill="none" stroke="#86efac" stroke-width="2.4" stroke-linecap="round"/>'
      };
    }
    return {
      cover1: '#4c1d95', cover2: '#17082e', glow: '#c084fc', gem: '#facc15',
      emblem: '<polygon points="32,16 35,26 45,29 35,32 32,42 29,32 19,29 29,26" fill="#fef08a" stroke="#ffffff" stroke-width="1.2"/>'
    };
  }

  function buildGrimoireSvg(skillId, isUsed) {
    const th = getSkillElementTheme(skillId);
    if (isUsed) {
      // كتاب مغلق ومقفول بعد الاستخدام
      return `<svg class="tm101-book-svg is-closed" viewBox="0 0 64 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="11" y="7" width="42" height="42" rx="6" fill="#1e293b" stroke="#64748b" stroke-width="2.2"/>
        <rect x="11" y="7" width="8" height="42" rx="3" fill="#0f172a" stroke="#475569" stroke-width="1.6"/>
        <rect x="44" y="23" width="10" height="10" rx="2.5" fill="#475569" stroke="#94a3b8" stroke-width="1.4"/>
        <path d="M26 28 L31 33 L40 22" fill="none" stroke="#94a3b8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    }
    // كتاب سحري مفتوح مرسوم بدقة بصفحات مضيئة وختم عنصري ساطع في ساحة اللعب
    return `<svg class="tm101-book-svg is-open" viewBox="0 0 64 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="gbCov" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${th.cover1}"/><stop offset="100%" stop-color="${th.cover2}"/>
        </linearGradient>
        <linearGradient id="gbPg" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fef9c3"/><stop offset="100%" stop-color="#fde68a"/>
        </linearGradient>
        <radialGradient id="gbAura" cx="50%" cy="46%" r="48%">
          <stop offset="0%" stop-color="${th.glow}" stop-opacity="0.88"/>
          <stop offset="100%" stop-color="${th.glow}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="32" cy="27" r="24" fill="url(#gbAura)"/>
      <!-- غلاف الكتاب السحري المزخرف -->
      <path d="M5 18 Q18 13 32 20 Q46 13 59 18 L57 49 Q45 44 32 50 Q19 44 7 49 Z" fill="url(#gbCov)" stroke="#facc15" stroke-width="2" stroke-linejoin="round"/>
      <!-- صفحات الكتاب المفتوحة -->
      <path d="M9 15 Q20 11 32 18 L32 45 Q20 39 10 44 Z" fill="url(#gbPg)" stroke="#d97706" stroke-width="1.2"/>
      <path d="M55 15 Q44 11 32 18 L32 45 Q44 39 54 44 Z" fill="url(#gbPg)" stroke="#d97706" stroke-width="1.2"/>
      <!-- سطور السحر على الصفحتين -->
      <path d="M14 23 L26 25 M14 29 L25 31 M14 35 L24 36 M50 23 L38 25 M50 29 L39 31 M50 35 L40 36" stroke="#b45309" stroke-width="1.3" stroke-linecap="round" opacity="0.65"/>
      <!-- كعب الكتاب الذهبي وشريط العلامة -->
      <line x1="32" y1="18" x2="32" y2="49" stroke="#facc15" stroke-width="2"/>
      <path d="M30 46 L32 54 L34 46 Z" fill="#ef4444"/>
      <!-- هالة الرمز السحري المنبثق فوق الكتاب -->
      <circle cx="32" cy="29" r="13" fill="rgba(15,23,42,0.58)" stroke="${th.glow}" stroke-width="1.4"/>
      ${th.emblem}
      <!-- شرارات سحرية طائرة حول الكتاب -->
      <circle cx="12" cy="9" r="2" fill="#fef08a"/>
      <circle cx="53" cy="10" r="2.2" fill="${th.glow}"/>
      <circle cx="32" cy="6" r="1.8" fill="#ffffff"/>
    </svg>`;
  }

  function renderSpellbookButton(btn, skillId, skillName, isUsed, isBossFloor) {
    if (!btn) return;
    const cleanName = String(skillName || 'كتاب المهارة').replace(/[<>&"]/g, '');
    const stateKey = `${skillId || ''}|${cleanName}|${isUsed ? 1 : 0}`;
    btn.classList.toggle('is-boss-ready101', Boolean(!isUsed && isBossFloor));
    btn.classList.toggle('is-used101', Boolean(isUsed));
    if (btn.dataset.bookRenderKey101 === stateKey) return;
    btn.dataset.bookRenderKey101 = stateKey;
    btn.innerHTML = `
      <span class="tm101-book-art">${buildGrimoireSvg(skillId, isUsed)}</span>
      <span class="tm101-book-meta">
        <span class="tm101-book-lbl">${isUsed ? 'مغلق' : cleanName}</span>
        <span class="tm101-book-sub">${isUsed ? '✅ استُخدم' : '✨ تفعيل'}</span>
      </span>
    `;
  }

  // ==========================================================================
  // 3. الأنماط البصرية للبطاقات المرسومة + الكتاب السحري + أُطر البركات على الرقعة
  // ==========================================================================
  if (!document.getElementById('towerVisualBlessingsV101Styles')) {
    const st = document.createElement('style');
    st.id = 'towerVisualBlessingsV101Styles';
    st.textContent = `
      /* --- بطاقات البركات البصرية المرسومة (1 من 3) --- */
      .tm101-bless-note {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        margin: 0 auto 7px;
        padding: 3px 10px;
        border-radius: 999px;
        background: rgba(56, 189, 248, 0.14);
        border: 1px solid rgba(56, 189, 248, 0.42);
        color: #bae6fd;
        font-size: 9.5px;
        font-weight: 800;
      }
      #tmPerksBox.tm101-cards-grid {
        display: grid !important;
        grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
        gap: 7px !important;
        margin-bottom: 10px !important;
      }
      @keyframes tm101CardDeal {
        0%   { opacity: 0; transform: translateY(18px) scale(0.88); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes tm101CardSheen {
        0%   { transform: translateX(-140%) skewX(-22deg); }
        100% { transform: translateX(220%) skewX(-22deg); }
      }
      .tm101-bless-card {
        position: relative;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        padding: 7px 5px 8px;
        border-radius: 14px;
        border: 1.8px solid var(--bl-accent, #facc15);
        background: linear-gradient(165deg, var(--bl-bg1, #1e293b), var(--bl-bg2, #0b1120));
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.55), inset 0 0 14px rgba(255, 255, 255, 0.08);
        color: #f8fafc;
        cursor: pointer;
        opacity: 0;
        animation: tm101CardDeal 0.34s cubic-bezier(0.2, 1.1, 0.3, 1) forwards;
        transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
      }
      .tm101-bless-card::after {
        content: "";
        position: absolute;
        top: 0; bottom: 0; left: 0;
        width: 42%;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent);
        pointer-events: none;
        animation: tm101CardSheen 2.8s ease-in-out infinite;
      }
      .tm101-bless-card:active, .tm101-bless-card.is-picked101 {
        transform: scale(1.06);
        box-shadow: 0 0 24px var(--bl-accent, #facc15), 0 8px 20px rgba(0,0,0,0.7);
        z-index: 4;
      }
      .tm101-bless-card.is-dimmed101 {
        opacity: 0.25 !important;
        transform: scale(0.92);
      }
      .tm101-card-tag {
        font-size: 8px;
        font-weight: 900;
        padding: 1px 6px;
        border-radius: 999px;
        color: #0b1120;
        background: var(--bl-accent, #facc15);
        margin-bottom: 4px;
      }
      .tm101-card-art {
        width: 64px;
        height: 64px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 4px;
        filter: drop-shadow(0 4px 10px rgba(0,0,0,0.65));
      }
      .tm101-card-art svg { width: 100%; height: 100%; display: block; }
      .tm101-card-title {
        font-size: 10px;
        font-weight: 900;
        color: #fef08a;
        line-height: 1.25;
        margin-bottom: 3px;
      }
      .tm101-card-desc {
        font-size: 8.5px;
        font-weight: 700;
        color: #cbd5e1;
        line-height: 1.3;
      }

      /* --- زر كتاب المهارات السحري المرسوم في ساحة اللعب --- */
      @keyframes tm101BookFloat {
        0%, 100% { transform: translateY(0px) scale(1); }
        50%      { transform: translateY(-2px) scale(1.04); }
      }
      @keyframes tm101BookBossPulse {
        0%, 100% { box-shadow: 0 0 12px rgba(192,132,252,0.75), 0 0 22px rgba(250,204,21,0.45); border-color: #fde047; }
        50%      { box-shadow: 0 0 20px rgba(250,204,21,0.95), 0 0 30px rgba(192,132,252,0.85); border-color: #ffffff; }
      }
      #tmBookSkillBtn92.tm-book-skill-btn92 {
        padding: 4px 8px 4px 5px !important;
        max-width: 132px !important;
        min-height: 40px;
        border-radius: 13px !important;
        border: 1.6px solid #c084fc !important;
        background: linear-gradient(135deg, rgba(59, 7, 100, 0.94), rgba(23, 37, 84, 0.94)) !important;
        box-shadow: 0 4px 14px rgba(126, 34, 206, 0.55), inset 0 0 10px rgba(250, 204, 21, 0.16) !important;
      }
      #tmBookSkillBtn92.is-shown92 {
        display: inline-flex !important;
        align-items: center !important;
        gap: 5px !important;
      }
      #tmBookSkillBtn92.is-boss-ready101 {
        animation: tm101BookBossPulse 0.85s ease-in-out infinite !important;
      }
      .tm101-book-art {
        width: 34px;
        height: 30px;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .tm101-book-svg { width: 100%; height: 100%; display: block; }
      .tm101-book-svg.is-open { animation: tm101BookFloat 2.2s ease-in-out infinite; filter: drop-shadow(0 0 5px rgba(250,204,21,0.55)); }
      .tm101-book-meta { display: flex; flex-direction: column; align-items: flex-start; min-width: 0; line-height: 1.15; }
      .tm101-book-lbl { font-size: 9.5px; font-weight: 900; color: #fef08a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 78px; }
      .tm101-book-sub { font-size: 8px; font-weight: 800; color: #cbd5e1; }
      #tmBookSkillBtn92.is-used101 {
        opacity: 0.48 !important;
        background: rgba(15, 23, 42, 0.82) !important;
        border-color: #475569 !important;
        box-shadow: none !important;
        animation: none !important;
      }
      #tmBookSkillBtn92.is-used101 .tm101-book-lbl { color: #94a3b8; }

      /* --- إطارات وهالات البركات البصرية النشطة على .tm-board-box --- */
      .tm-board-box.tm-bless-storm101   { border-color: rgba(56, 189, 248, 0.88) !important; box-shadow: inset 0 0 22px rgba(14,165,233,0.35), 0 0 18px rgba(56,189,248,0.45) !important; }
      .tm-board-box.tm-bless-phoenix101 { border-color: rgba(249, 115, 22, 0.9) !important;  box-shadow: inset 0 0 24px rgba(234,88,12,0.38), 0 0 20px rgba(249,115,22,0.48) !important; }
      .tm-board-box.tm-bless-frost101   { border-color: rgba(103, 232, 249, 0.9) !important; box-shadow: inset 0 0 24px rgba(6,182,212,0.35), 0 0 20px rgba(103,232,249,0.48) !important; }
      .tm-board-box.tm-bless-gold101    { border-color: rgba(250, 204, 21, 0.92) !important; box-shadow: inset 0 0 24px rgba(234,179,8,0.35), 0 0 20px rgba(250,204,21,0.5) !important; }
      .tm-board-box.tm-bless-galaxy101  { border-color: rgba(192, 132, 252, 0.9) !important; box-shadow: inset 0 0 24px rgba(147,51,234,0.38), 0 0 20px rgba(192,132,252,0.5) !important; }
      .tm-board-box.tm-bless-emerald101 { border-color: rgba(74, 222, 128, 0.88) !important; box-shadow: inset 0 0 24px rgba(22,163,74,0.36), 0 0 20px rgba(74,222,128,0.45) !important; }
      .tm-board-box.tm-bless-samurai101 { border-color: rgba(251, 113, 133, 0.9) !important; box-shadow: inset 0 0 22px rgba(225,29,72,0.36), 0 0 20px rgba(251,113,133,0.45) !important; }
      .tm-board-box.tm-bless-prism101   { border-color: rgba(244, 114, 182, 0.9) !important; box-shadow: inset 0 0 24px rgba(192,132,252,0.32), 0 0 22px rgba(56,189,248,0.48) !important; }
      .tm-board-box.tm-bless-neon101    { border-color: rgba(34, 211, 238, 0.95) !important; box-shadow: inset 0 0 22px rgba(232,121,249,0.34), 0 0 22px rgba(34,211,238,0.55) !important; }

      /* شارة مصغرة للبركات النشطة في زاوية الساحة دون حجب أي حجر */
      #tm101ActiveBlessingsStrip {
        position: absolute;
        top: 2px;
        left: 6px;
        z-index: 9;
        display: flex;
        align-items: center;
        gap: 3px;
        pointer-events: none;
      }
      @keyframes tm102MiniPop {
        0% { transform: scale(0.4); opacity: 0; }
        70% { transform: scale(1.18); opacity: 1; }
        100% { transform: scale(1); opacity: 1; }
      }
      @keyframes tm102BannerSlide {
        0%   { opacity: 0; transform: translate(-50%, -10px) scale(0.92); }
        16%  { opacity: 1; transform: translate(-50%, 0) scale(1); }
        82%  { opacity: 1; transform: translate(-50%, 0) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -8px) scale(0.96); }
      }
      .tm101-mini-bl-dot {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        padding: 1px;
        background: rgba(15, 23, 42, 0.94);
        border: 1.4px solid var(--bl-accent, #facc15);
        box-shadow: 0 0 8px var(--bl-accent, #facc15);
        animation: tm102MiniPop 0.32s ease-out;
      }
      .tm101-mini-bl-dot svg { width: 100%; height: 100%; display: block; }
      .tm102-bless-banner {
        position: absolute;
        top: 6px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 14;
        pointer-events: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 12px 4px 8px;
        border-radius: 999px;
        background: linear-gradient(135deg, rgba(15,23,42,0.95), rgba(30,41,59,0.95));
        border: 1.5px solid var(--bl-accent, #facc15);
        box-shadow: 0 4px 16px rgba(0,0,0,0.7), 0 0 16px var(--bl-accent, #facc15);
        color: #fef08a;
        font-size: 10.5px;
        font-weight: 900;
        white-space: nowrap;
        animation: tm102BannerSlide 1.75s ease forwards;
      }
      .tm102-bless-banner-ico { width: 18px; height: 18px; flex-shrink: 0; }
      .tm102-bless-banner-ico svg { width: 100%; height: 100%; display: block; }
    `;
    document.head.appendChild(st);
  }

  function applyBoardClasses() {
    const box = document.querySelector('.tm-board-box');
    if (box) {
      BLESSINGS.forEach((b) => box.classList.remove(b.boardClass));
      if (activeIds.length > 0) {
        const latest = BLESSING_MAP.get(activeIds[activeIds.length - 1]);
        if (latest) box.classList.add(latest.boardClass);
      }
    }

    const stage = document.getElementById('tmStage');
    if (stage) {
      let strip = document.getElementById('tm101ActiveBlessingsStrip');
      if (activeIds.length === 0) {
        if (strip) strip.remove();
      } else {
        if (!strip) {
          strip = document.createElement('div');
          strip.id = 'tm101ActiveBlessingsStrip';
          stage.appendChild(strip);
        }
        strip.innerHTML = activeIds.map((id) => {
          const b = BLESSING_MAP.get(id);
          return b ? `<span class="tm101-mini-bl-dot" style="--bl-accent:${b.accent}" title="${b.title}">${b.svg}</span>` : '';
        }).join('');
      }
    }

    if (window.TowerPixiVfx100 && typeof window.TowerPixiVfx100.setActiveBlessings === 'function') {
      window.TowerPixiVfx100.setActiveBlessings(activeIds.slice());
    }
  }

  function drawThreeChoices() {
    let pool = BLESSINGS.filter((b) => !activeIds.includes(b.id));
    if (pool.length < 3) pool = BLESSINGS.slice();
    const arr = pool.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr.slice(0, 3);
  }

  function activate(id) {
    if (!BLESSING_MAP.has(id)) return null;
    if (!activeIds.includes(id)) activeIds.push(id);
    applyBoardClasses();
    return BLESSING_MAP.get(id);
  }

  function reset() {
    activeIds = [];
    applyBoardClasses();
  }

  function renderBossChoiceCards(perksBox, onPick) {
    if (!perksBox) return;
    const choices = drawThreeChoices();
    perksBox.dataset.v941Formatted = '1';
    perksBox.className = 'tm101-cards-grid';
    perksBox.innerHTML = choices.map((b, idx) => `
      <button type="button" class="tm101-bless-card" data-blessing="${b.id}"
        style="--bl-accent:${b.accent}; --bl-bg1:${b.bg1}; --bl-bg2:${b.bg2}; animation-delay:${idx * 80}ms;">
        <span class="tm101-card-tag">${b.tag}</span>
        <div class="tm101-card-art">${b.svg}</div>
        <div class="tm101-card-title">${b.title}</div>
        <div class="tm101-card-desc">${b.desc}</div>
      </button>
    `).join('');

    let pickedLock = false;
    const btns = Array.from(perksBox.querySelectorAll('.tm101-bless-card'));
    btns.forEach((btn) => {
      btn.onclick = () => {
        if (pickedLock) return;
        pickedLock = true;
        const chosenId = btn.dataset.blessing;
        btns.forEach((other) => {
          if (other === btn) other.classList.add('is-picked101');
          else other.classList.add('is-dimmed101');
        });
        const chosenObj = activate(chosenId);
        setTimeout(() => {
          if (typeof onPick === 'function') onPick(chosenObj);
        }, 230);
      };
    });
  }

  function getLatest() {
    if (!activeIds.length) return null;
    return BLESSING_MAP.get(activeIds[activeIds.length - 1]) || null;
  }

  function showActivationBanner(blessingObj) {
    const b = typeof blessingObj === 'string' ? BLESSING_MAP.get(blessingObj) : blessingObj;
    const stage = document.getElementById('tmStage');
    if (!b || !stage) return;
    const prev = document.getElementById('tm102BlessBanner');
    if (prev) prev.remove();
    const el = document.createElement('div');
    el.id = 'tm102BlessBanner';
    el.className = 'tm102-bless-banner';
    el.style.setProperty('--bl-accent', b.accent || '#facc15');
    el.innerHTML = `<span class="tm102-bless-banner-ico">${b.svg}</span><span>✨ تفعّلت بركة: ${b.title}</span>`;
    stage.appendChild(el);
    setTimeout(() => { if (el.isConnected) el.remove(); }, 1800);
  }

  window.TowerVisualBlessings101 = {
    version: '1.1',
    catalog: BLESSINGS,
    drawThreeChoices,
    activate,
    reset,
    getLatest,
    showActivationBanner,
    getActiveIds: () => activeIds.slice(),
    has: (id) => activeIds.includes(id),
    renderBossChoiceCards,
    renderSpellbookButton
  };
})();

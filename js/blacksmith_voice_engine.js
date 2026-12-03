// Anvil Towers (أبراج السندان) — Legendary Blacksmith Gemini Voice Engine & Massive Library v2.3.1
// 65 Categorized Arabic Voice Lines + Gemini 2.5 Flash Native TTS + Permanent IndexedDB Audio Cache + Audio Amplitude Analyser for 3D Lip-Sync
(function (global) {
  "use strict";

  const DB_NAME = "AnvilBlacksmithVoiceCacheV1";
  const STORE_NAME = "wav_clips";
  const PREFS_KEY = "anvil_bs_voice_prefs_v230";

  const GEMINI_VOICES = [
    { id: "Charon", labelAr: "خشن مهيب", descAr: "صوت الحداد المخضرم الأعمق (الافتراضي)" },
    { id: "Orus",   labelAr: "وقور حكيم", descAr: "نبرة قائد هادئ رصين" },
    { id: "Fenrir", labelAr: "محارب شرس", descAr: "نبرة قتالية قوية حماسية" }
  ];

  // Massive 65-Line Categorized Arabic Voice Library (Ready for On-Demand Gemini TTS OR Batch Pre-Baking)
  const VOICE_LIBRARY = {
    greetings_new: [
      { id: "gr_new_1", mood: "epic", text: "أهلاً بك يا مبتدئ عند سنداني المشتعل! أنا غورون، الحداد الأسطوري؛ هنا تُصنع الأسلحة التي تهز الأبراج الخمسة." },
      { id: "gr_new_2", mood: "epic", text: "نار الفرن لا تكذب يا فتى؛ أرني عزمك في الطوابق الخمسة الأولى وسأعلمك أسرار الفولاذ." },
      { id: "gr_new_3", mood: "epic", text: "كل بطل عظيم بدأ بنصل حديدي بسيط! اصعد، استخرج خاماتك الأصلية، وعد إليّ لأصقل مجدك." },
      { id: "gr_new_4", mood: "hammer", text: "السندان ينتظر ضربتك الأولى يا مغامر! لا تدخل البرج أبداً بسلاح متآكل المتانة." },
      { id: "gr_new_5", mood: "epic", text: "تذكّر قانوني الذهبي: الخامة الأصلية تُشترى مني بالكامل، وخامات التذاكر تصقل بها سلاحك للتدريب." }
    ],
    greetings_veteran: [
      { id: "gr_vet_1", mood: "epic", text: "مرحباً بعودتك يا صاعد الأبراج! أرى أثر المعارك على نصلك، هات ما استخرجت لنصقله بنار السندان." },
      { id: "gr_vet_2", mood: "hammer", text: "أهلاً بالمغامر المخضرم! حراس المئويات لا يرحمون، جهّز أدواتك الست قبل أن تتحدى الطابق مئة." },
      { id: "gr_vet_3", mood: "celebrate", text: "رائحة المعدن الأصيل تسبقك! يبدو أن صيدك في البرج اليوم كان دسماً بحق." },
      { id: "gr_vet_4", mood: "epic", text: "استرح لحظة عند جمر ورشتي؛ حدّد هدفك التالي في خريطة الزعماء وسأعدّ لك السلاح الأنسب." },
      { id: "gr_vet_5", mood: "epic", text: "من يجيد الانسحاب في اللحظة الصحيحة يعود دائماً أغنى وأقوى! أحسنت الصمود يا رفيق." }
    ],
    greetings_champion: [
      { id: "gr_chp_1", mood: "celebrate", text: "تحية الفولاذ لبطل السندان! قليلون هم من صمدوا أمام حراس المئويات وعادوا برؤوس مرفوعة." },
      { id: "gr_chp_2", mood: "celebrate", text: "قمة الطابق خمسمائة ترتجف لخطواتك! أحضر لي مخطط السلاح الخارق وسأشعل لك ناراً لم تشتعل منذ قرن." },
      { id: "gr_chp_3", mood: "epic", text: "أهلاً يا أسطورة الأبراج! أوبليفيون يراقب من عرشه في برج الأساطير الأربعة، فلنعدّ له نصلاً يليق بنهايته." },
      { id: "gr_chp_4", mood: "hammer", text: "يداي لا تزالان تعرفان طرق المعادن الخارقة؛ أشر لي فقط وسأحول سلاحك إلى صاعقة لا تُقهر." },
      { id: "gr_chp_5", mood: "celebrate", text: "سنداني يفخر بك يا بطل! اسمك بات يُتداول في أروقة السوق وبين كل المغامرين." }
    ],
    tap_3d: [
      { id: "tap_1", mood: "hammer", text: "هاها! أتتفقد صلابة مطرقتي؟ هذه المطرقة حطمت دروع الطابق أربعمائة وثمانين!" },
      { id: "tap_2", mood: "epic", text: "الفولاذ الحقيقي لا يشكو من حرارة النار، بل يخرج منها أكثر حدة وبريقاً." },
      { id: "tap_3", mood: "epic", text: "هل جئت لثرثرة أم لطرق الحديد؟ اضغط على السندان ولنسمع رنين النصر!" },
      { id: "tap_4", mood: "stern", text: "حذارِ من الجمر المتطاير! قف جانباً إذا لم تكن ترتدي درع الصاعدين." },
      { id: "tap_5", mood: "epic", text: "مفتاح الاستخراج الفوري أنقذ حياتي ثلاث مرات في برج اللهب؛ لا تستهِن به أبداً." },
      { id: "tap_6", mood: "hammer", text: "طرقة متقنة تساوي ألف ضربة عشوائية داخل البرج!" },
      { id: "tap_7", mood: "celebrate", text: "أسمعت رنين هذا السندان؟ ذلك هو صوت الذهب عندما يصبح سلاحاً أسطورياً!" },
      { id: "tap_8", mood: "epic", text: "تذكّر العقد اليومي؛ قسيمة الصيانة المجانية توفر عليك الكثير من الخردة والعملات." },
      { id: "tap_9", mood: "epic", text: "السلاح المصنوع من خامات أصلية فقط يحمل ختمي الذهبي ويُباع بحرية في سوق اللاعبين." },
      { id: "tap_10", mood: "stern", text: "لا تطمع بصعود طابق إضافي ومتانة سلاحك تحت ثلاثين بالمئة؛ الطمع يحرق الغنائم!" }
    ],
    craft_forge: [
      { id: "cr_1", mood: "hammer", text: "اشعل الأتون! الفولاذ ينصهر الآن ليولد سلاح جديد يكتب اسمك في الأبراج!" },
      { id: "cr_2", mood: "hammer", text: "ضربة.. اثنتان.. ثلاث! انظر إلى بريق هذا النصل وهو يتشكل تحت مطرقتي!" },
      { id: "cr_3", mood: "celebrate", text: "عمل متقن بحق! خذ سلاحك الجديد واختبر حدّته على حارس البوابة القادم." },
      { id: "cr_4", mood: "epic", text: "السبائك الأصلية تتجاوب مع النار كالسحر؛ هذا السلاح جاهز للتداول أو للمعركة!" },
      { id: "cr_5", mood: "hammer", text: "دع الفرن يعمل بصمت؛ الأسلحة العظيمة تستحق الصبر حتى تكتمل صياغتها." }
    ],
    upgrade_success: [
      { id: "up_ok_1", mood: "celebrate", text: "يا له من رنين أسطوري! ارتقى سلاحك بنجاح وبات يشتعل بقوة مضاعفة!" },
      { id: "up_ok_2", mood: "celebrate", text: "نجاح باهر على السندان! لم يخب ظني في هذا النصل ولا في عزيمتك!" },
      { id: "up_ok_3", mood: "celebrate", text: "انظر إلى هذا التوهج الذهبي! صار سلاحك الآن كابوساً لزعماء البوابات والمئويات!" },
      { id: "up_ok_4", mood: "hammer", text: "طرقة مثالية من المرة الأولى! سلاحك الآن أقوى وأقرب إلى ذروة العشرة!" },
      { id: "up_ok_5", mood: "celebrate", text: "مبارك لك يا بطل! السندان بارك سلاحك ورفع مستواه بمجد لا يُضاهى!" }
    ],
    upgrade_fail: [
      { id: "up_fl_1", mood: "stern", text: "تبا! المعدن تمرد تحت المطرقة هذه المرة، لكن عدّاد الرحمة ارتفع لصالحك في المحاولة القادمة!" },
      { id: "up_fl_2", mood: "epic", text: "لا تحبط يا مغامر؛ كل حداد عظيم يعرف أن الفشل يصقل الإرادة، واستعمل حجر الحماية في المرات العليا." },
      { id: "up_fl_3", mood: "stern", text: "النار كانت أشد مما ينبغي! خذ نفساً، فعّل قسيمة الحظ أو مطرقة الصقل وحاول مجدداً." },
      { id: "up_fl_4", mood: "epic", text: "الحمد لله إن كان حجر الحماية معك؛ السلاح صامد وعداد الرحمة الآن أقرب للنجاح المضمون!" },
      { id: "up_fl_5", mood: "hammer", text: "المعدن العنيد لا يخضع بسهولة، لكنني أعدك أن الطرقة القادمة ستكون أرحم!" }
    ],
    buyback_gold: [
      { id: "buy_1", mood: "celebrate", text: "معدن أصيل يستحق نار سنداني! خذ حقك كاملاً مئة بالمئة وعد إلى البرج بمجد أعظم." },
      { id: "buy_2", mood: "celebrate", text: "صفقة رابحة يا صاح! هذه الخامات النقية هي وقود ورشتي، والعملات الآن في رصيدك." },
      { id: "buy_3", mood: "epic", text: "أحسنت الاختيار؛ البيع الفوري لي يمنحك سيولة سريعة دون انتظار السوق ولا ضرائب!" },
      { id: "buy_4", mood: "celebrate", text: "ذهب مقابل فولاذ نقي! كلما جلبت لي خامات أصلية أكثر، امتلأت خزينتك أسرع." },
      { id: "buy_5", mood: "epic", text: "جودة عالية مستخرجة بعرق الجبين! تفضل رصيدك كاملاً غير منقوص." }
    ],
    reject_low_grade: [
      { id: "rej_1", mood: "stern", text: "مهلاً يا مغامر! هذه خامات تذاكر مجانية للتدريب والتصنيع فقط، لا أشتريها بالعملات!" },
      { id: "rej_2", mood: "stern", text: "عيني لا تخطئ المعدن الأصيل؛ اصنع بهذه الخامات سلاحاً لتدريبك، واجلب لي غنائم الدخول المدفوع للبيع." },
      { id: "rej_3", mood: "stern", text: "قانون السندان صارم: لا مال حقيقي مقابل خامات التدريب المجانية؛ هكذا نُبقي اقتصاد الساحة عادلاً!" },
      { id: "rej_4", mood: "epic", text: "احتفظ بهذه القطع لتطوير أسلحتك وإصلاح متانتها في الورشة، فهي مفيدة جداً هناك!" }
    ],
    boss_warnings: [
      { id: "boss_ignarus", mood: "stern", text: "احذر من إغناروس سيد الصهارة! موجات اللهب تحرق الصفوف وتزرع قنابل جمرية؛ خذ معك مبطل القنابل!" },
      { id: "boss_frigor", mood: "stern", text: "فريغور إمبراطور الصقيع يجمّد مكعباتك ويبدّل الأعمدة بعاصفته؛ قارورة الزمن هي مفتاح النجاة أمامه!" },
      { id: "boss_miasma", mood: "stern", text: "مياسما ملكة الجذور تستنزف متانتك وتجدد صحتها إن تباطأت؛ حافظ على الكومبو واحمل زيت الصيانة!" },
      { id: "boss_solaris", mood: "stern", text: "سولاريس المظلم يخفي ألوان الرقعة بحجاب الكسوف؛ أداة كاشف القنابل تبدد ظلامه في لمح البصر!" },
      { id: "boss_oblivion", mood: "stern", text: "أوبليفيون في الطابق خمسمائة من برج الأساطير الأربعة يجمع كل الكوارث معاً! لا تقترب منه إلا بسلاح خارق!" },
      { id: "boss_centuries", mood: "epic", text: "كل مئة طابق ينتظرك حارس مئوية فريد؛ هزيمته لأول مرة تفتح بوابتك الدائمة وتمنحك قسيمة تشغيلية نادرة!" }
    ],
    mythic_500: [
      { id: "my_1", mood: "celebrate", text: "يا إلهي! أتحمل مخطط قمة الطابق خمسمائة؟ ابتعدوا جميعاً، حان وقت إشعال النار الأزلية!" },
      { id: "my_2", mood: "celebrate", text: "بصياغة هذا السلاح الخارق تفتح لك بوابة برج الأساطير الأربعة! العالم كله سيسمع باسمك!" },
      { id: "my_3", mood: "epic", text: "أسلحة الأساطير الأربعة لا تُصنع في الورش العادية؛ وحدي أنا من يملك سر صقلها على هذا السندان." },
      { id: "my_4", mood: "hammer", text: "نصل البركان، قلب الصقيع، منجل الجذور، وفجر السماء.. أربع تحف وُلدت لقهر أوبليفيون!" },
      { id: "my_5", mood: "celebrate", text: "أداة نادرة من صنع يدي! استخدمها في اللحظة الحاسمة داخل البرج لتقلب الموازين." }
    ],
    daily_contract: [
      { id: "dc_1", mood: "celebrate", text: "كفو يا مغامر! أنجزت العقد اليومي؛ خذ قسيمة الصيانة المجانية وقسيمة حظ التطوير لصقل سلاحك!" },
      { id: "dc_2", mood: "epic", text: "قسائم العقد اليومي هدية مني للمغامرين المثابرين؛ استعملها في السندان لتوفير خردتك ورفع حظك!" },
      { id: "dc_3", mood: "epic", text: "اهزم زعيم طابق خمسة مرة واحدة اليوم وعد إليّ لتستلم قسائمك المجانية فوراً!" }
    ],
    secret_guard: [
      { id: "sec_1", mood: "stern", text: "أسرار السندان وموازين الخزينة محفورة في قلبي ولا أبوح بها لأحد! اسألني عن القتال والتصنيع فقط." },
      { id: "sec_2", mood: "stern", text: "هاها! تحاول استدراجي لكشف خفايا البرج؟ لن تنال مني سوى حرارة المطرقة ونصائح الأبطال!" }
    ]
  };

  function hashText(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h.toString(36);
  }

  function loadPrefs() {
    try {
      const raw = JSON.parse(localStorage.getItem(PREFS_KEY) || "null");
      if (raw && typeof raw === "object") {
        return {
          muted: Boolean(raw.muted),
          voice: raw.voice || "Charon",
          interactions: Math.max(0, Number(raw.interactions || 0))
        };
      }
    } catch (_) {}
    return { muted: false, voice: "Charon", interactions: 0 };
  }

  function savePrefs(p) {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch (_) {}
  }

  // IndexedDB Permanent Audio Cache (0ms replay & 0 repeated Gemini API cost!)
  let dbPromise = null;
  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (typeof indexedDB === "undefined") { resolve(null); return; }
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
    return dbPromise;
  }

  async function idbGet(key) {
    const db = await openDb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (_) { resolve(null); }
    });
  }

  async function idbSet(key, val) {
    const db = await openDb();
    if (!db) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(val, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch (_) { resolve(); }
    });
  }

  const VoiceEngine = {
    version: "2.3.1",
    GEMINI_VOICES,
    VOICE_LIBRARY,
    prefs: loadPrefs(),
    audioCtx: null,
    analyser: null,
    analyserData: null,
    currentSource: null,
    isSpeaking: false,
    isLoading: false,
    lastSpokenText: "",
    _lastPickByCat: {},
    _listeners: new Set(),
    _simSpeakTimer: null,
    _simAmp: 0,
    _speakReqId: 0,
    _abortCtrl: null,

    onStateChange(fn) {
      if (typeof fn === "function") this._listeners.add(fn);
      return () => this._listeners.delete(fn);
    },

    _emitState(extra = {}) {
      const payload = Object.assign({
        isSpeaking: this.isSpeaking,
        isLoading: this.isLoading,
        muted: this.prefs.muted,
        voice: this.prefs.voice,
        text: this.lastSpokenText
      }, extra);
      this._listeners.forEach((fn) => { try { fn(payload); } catch (_) {} });
    },

    getTotalLibraryCount() {
      return Object.values(VOICE_LIBRARY).reduce((sum, arr) => sum + arr.length, 0);
    },

    setMuted(muted) {
      this.prefs.muted = Boolean(muted);
      savePrefs(this.prefs);
      if (this.prefs.muted) this.stop();
      this._emitState();
    },

    setVoice(voiceId) {
      if (GEMINI_VOICES.some((v) => v.id === voiceId)) {
        this.prefs.voice = voiceId;
        savePrefs(this.prefs);
        this._emitState();
      }
    },

    bumpInteraction(amount = 1) {
      this.prefs.interactions = Math.min(9999, Number(this.prefs.interactions || 0) + amount);
      savePrefs(this.prefs);
    },

    getAffinityInfo(playerState) {
      const st = playerState || {};
      const inv = st.inventory || {};
      const wpnCount = Object.keys(inv.weapons || {}).length;
      const clears = st.century_clears || {};
      let maxCentury = 0;
      Object.values(clears).forEach((tMap) => {
        Object.keys(tMap || {}).forEach((fl) => { maxCentury = Math.max(maxCentury, Number(fl || 0)); });
      });
      const score = this.prefs.interactions * 5 + Math.max(0, wpnCount - 1) * 15 + Math.floor(maxCentury / 2);
      if (maxCentury >= 500 || score >= 250) {
        return { tier: "champion", level: 4, titleAr: "👑 رفيق السندان الأسطوري", pct: 100, greetCat: "greetings_champion" };
      }
      if (maxCentury >= 100 || score >= 90) {
        return { tier: "veteran", level: 3, titleAr: "⚔️ صاعد الأبراج الموثوق", pct: Math.min(99, Math.round((score / 250) * 100)), greetCat: "greetings_veteran" };
      }
      if (score >= 25) {
        return { tier: "apprentice", level: 2, titleAr: "🔥 تلميذ السندان", pct: Math.min(99, Math.round((score / 90) * 100)), greetCat: "greetings_veteran" };
      }
      return { tier: "new", level: 1, titleAr: "🛡️ مغامر جديد", pct: Math.max(10, Math.min(99, Math.round((score / 25) * 100))), greetCat: "greetings_new" };
    },

    pickLine(category) {
      const list = VOICE_LIBRARY[category];
      if (!Array.isArray(list) || !list.length) return null;
      const lastId = this._lastPickByCat[category];
      const pool = list.length > 1 ? list.filter((x) => x.id !== lastId) : list;
      const picked = pool[Math.floor(Math.random() * pool.length)] || list[0];
      this._lastPickByCat[category] = picked.id;
      return picked;
    },

    _ensureAudioCtx() {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      if (!this.audioCtx) {
        this.audioCtx = new AC();
        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 128;
        this.analyser.smoothingTimeConstant = 0.72;
        this.analyserData = new Uint8Array(this.analyser.frequencyBinCount);
      }
      if (this.audioCtx.state === "suspended") {
        this.audioCtx.resume().catch(() => {});
      }
      return this.audioCtx;
    },

    getAmplitude() {
      if (!this.isSpeaking) return 0;
      if (this.analyser && this.analyserData && this.currentSource) {
        this.analyser.getByteFrequencyData(this.analyserData);
        let sum = 0;
        const len = Math.min(28, this.analyserData.length);
        for (let i = 1; i < len; i++) sum += this.analyserData[i];
        return Math.min(1, (sum / (len * 135)));
      }
      return this._simAmp;
    },

    stop(invalidatePending = true) {
      if (invalidatePending) this._speakReqId++;
      if (this._abortCtrl) {
        try { this._abortCtrl.abort(); } catch (_) {}
        this._abortCtrl = null;
      }
      if (this.currentSource) {
        try { this.currentSource.stop(); } catch (_) {}
        try { this.currentSource.disconnect(); } catch (_) {}
        this.currentSource = null;
      }
      if (this._simSpeakTimer) {
        clearInterval(this._simSpeakTimer);
        this._simSpeakTimer = null;
      }
      this._simAmp = 0;
      if (global.speechSynthesis) {
        try { global.speechSynthesis.cancel(); } catch (_) {}
      }
      this.isSpeaking = false;
      this.isLoading = false;
      this._emitState();
    },

    async _playArrayBuffer(arrayBuf, mood = "talking", reqId = null) {
      const ctx = this._ensureAudioCtx();
      if (!ctx) return false;
      try {
        const audioBuf = await ctx.decodeAudioData(arrayBuf.slice(0));
        if (reqId !== null && reqId !== this._speakReqId) return true;
        this.stop(false);
        const src = ctx.createBufferSource();
        src.buffer = audioBuf;
        src.connect(this.analyser);
        this.analyser.connect(ctx.destination);
        this.currentSource = src;
        this.isSpeaking = true;
        this.isLoading = false;
        this._emitState({ mood });

        if (global.MoaathBlacksmith3D && typeof global.MoaathBlacksmith3D.setMood === "function") {
          global.MoaathBlacksmith3D.setMood(mood === "epic" ? "talking" : mood);
        }

        src.onended = () => {
          if (this.currentSource === src) {
            this.currentSource = null;
            this.isSpeaking = false;
            this._emitState();
            if (global.MoaathBlacksmith3D && typeof global.MoaathBlacksmith3D.setMood === "function") {
              global.MoaathBlacksmith3D.setMood("idle");
            }
          }
        };
        src.start(0);
        return true;
      } catch (_) {
        return false;
      }
    },

    _base64ToArrayBuffer(b64) {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return bytes.buffer;
    },

    _speakWebSpeechFallback(text, mood = "talking", reqId = null) {
      if (reqId !== null && reqId !== this._speakReqId) return;
      this.stop(false);
      if (!global.speechSynthesis || typeof global.SpeechSynthesisUtterance === "undefined") {
        // Still show animated subtitle pulse for 2.2s
        this.isSpeaking = true;
        this._emitState({ mood });
        this._simSpeakTimer = setInterval(() => { this._simAmp = 0.25 + Math.random() * 0.55; }, 90);
        setTimeout(() => this.stop(), Math.min(4000, Math.max(1800, text.length * 45)));
        return;
      }
      try {
        const utt = new global.SpeechSynthesisUtterance(text);
        utt.lang = "ar-SA";
        utt.pitch = 0.74; // Deep gruff blacksmith register
        utt.rate = 0.93;
        const voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
        const arVoice = voices.find((v) => /ar/i.test(v.lang || "") && /male|majed|tarik|naayf|hamid/i.test(v.name || ""))
          || voices.find((v) => /ar/i.test(v.lang || ""));
        if (arVoice) utt.voice = arVoice;

        utt.onstart = () => {
          this.isSpeaking = true;
          this.isLoading = false;
          this._emitState({ mood });
          if (global.MoaathBlacksmith3D && typeof global.MoaathBlacksmith3D.setMood === "function") {
            global.MoaathBlacksmith3D.setMood(mood === "epic" ? "talking" : mood);
          }
          this._simSpeakTimer = setInterval(() => {
            this._simAmp = 0.28 + Math.random() * 0.58;
          }, 85);
        };
        utt.onend = utt.onerror = () => {
          this.stop();
          if (global.MoaathBlacksmith3D && typeof global.MoaathBlacksmith3D.setMood === "function") {
            global.MoaathBlacksmith3D.setMood("idle");
          }
        };
        global.speechSynthesis.speak(utt);
      } catch (_) {
        this.stop();
      }
    },

    async speak(text, { clipId = "", mood = "talking", forceSpeak = false } = {}) {
      const cleanText = String(text || "").replace(/[*_\x60#<>]/g, "").trim();
      if (!cleanText) return;

      this.stop(true);
      const reqId = this._speakReqId;
      this.lastSpokenText = cleanText;
      this._emitState({ mood });

      if (this.prefs.muted && !forceSpeak) {
        if (global.MoaathBlacksmith3D && typeof global.MoaathBlacksmith3D.setMood === "function") {
          global.MoaathBlacksmith3D.setMood(mood === "epic" ? "talking" : mood);
          setTimeout(() => {
            if (reqId === this._speakReqId && !this.isSpeaking && global.MoaathBlacksmith3D) {
              global.MoaathBlacksmith3D.setMood("idle");
            }
          }, 2200);
        }
        return;
      }

      const voice = this.prefs.voice || "Charon";
      const cacheKey = `${voice}_${clipId || hashText(cleanText)}`;

      // Tier 1: Pre-Baked Static Audio Asset (0ms offline playback)
      if (clipId && voice === "Charon") {
        try {
          const staticResp = await fetch(`assets/audio/blacksmith/${clipId}.wav`);
          if (reqId !== this._speakReqId) return;
          if (staticResp.ok && (staticResp.headers.get("Content-Type") || "").includes("audio")) {
            const buf = await staticResp.arrayBuffer();
            if (reqId !== this._speakReqId) return;
            if (buf.byteLength > 1000 && await this._playArrayBuffer(buf, mood, reqId)) return;
          }
        } catch (_) {}
      }

      // Tier 2: Permanent IndexedDB Cache (0ms instant replay!)
      const cachedBuf = await idbGet(cacheKey);
      if (reqId !== this._speakReqId) return;
      if (cachedBuf && cachedBuf.byteLength > 1000) {
        if (await this._playArrayBuffer(cachedBuf, mood, reqId)) return;
      }

      // Tier 3: Live Gemini 2.5 Flash Native TTS via Cloudflare Worker (/api/blacksmith/tts)
      const hub = global.MoaathForgeHub;
      if (hub && typeof hub.apiPost === "function") {
        this.isLoading = true;
        this._emitState({ mood });
        try {
          const res = await hub.apiPost("/api/blacksmith/tts", {
            text: cleanText.slice(0, 280),
            voice,
            mood
          });
          if (res && res.ok && res.audio_base64) {
            const wavBuf = this._base64ToArrayBuffer(res.audio_base64);
            idbSet(cacheKey, wavBuf).catch(() => {});
            if (reqId !== this._speakReqId) return;
            if (await this._playArrayBuffer(wavBuf, mood, reqId)) return;
          }
        } catch (_) {}
        if (reqId !== this._speakReqId) return;
        this.isLoading = false;
      }

      // Tier 4: Instant Offline Web Speech Fallback (deep gruff pitch)
      if (reqId !== this._speakReqId) return;
      this._speakWebSpeechFallback(cleanText, mood, reqId);
    },

    async playCategory(category, opts = {}) {
      const line = this.pickLine(category);
      if (!line) return null;
      await this.speak(line.text, { clipId: line.id, mood: opts.mood || line.mood || "epic", forceSpeak: opts.forceSpeak });
      return line;
    }
  };

  global.MoaathBlacksmithVoice = VoiceEngine;
})(typeof window !== "undefined" ? window : globalThis);

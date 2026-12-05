// Anvil Towers — Goron Legendary Blacksmith Voice Engine (Gemini TTS + Speech Fallback) v2.5.1
(function (global) {
  "use strict";

  const PREF_KEY = "ma_goron_voice_prefs_v251";
  const INTERACT_KEY = "ma_goron_interactions_v251";

  const VOICE_BANK = {
    tap_3d: [
      "أهلاً بك عند سندان اللهب! هل أحضرت خاماتٍ تليق بنار الورشة؟",
      "مطرقة غورون لا تصدأ أبداً! أرني سلاحك لأشحذه لك.",
      "كل طابقٍ تصعده في الأبراج يترك بصمته على الفولاذ... استعدّ جيداً!"
    ],
    craft_forge: [
      "انظر إلى هذا التوهّج! الفولاذ يستجيب لنار السندان.",
      "طرقٌ متقن ونارٌ نقية... هذا سلاح سيخشاه حراس الطوابق!"
    ],
    boss_warnings: [
      "احذر يا مقاتل! حارس الطابق المئوي يبتلع المتهاونين — جهّز أدواتك قبل الصعود.",
      "لا تدخل برج الصقيع أو الكسوف بسلاحٍ متانته متآكلة! الصيانة أولاً."
    ],
    daily_contract: [
      "عملٌ رائع! وفيتَ بعقدك اليومي واستحققت مكافأة السندان عن جدارة!"
    ],
    mythic_500: [
      "يا لها من تحفة! هذا النصل سيحفر اسمك في قاعة الأساطير."
    ],
    buyback_gold: [
      "خاماتٌ أصيلة تستحق سبائكها! صفقة عادلة عند غورون."
    ]
  };

  function loadPrefs() {
    try {
      const raw = JSON.parse(localStorage.getItem(PREF_KEY) || "{}");
      return { voice: raw.voice || "Charon", muted: Boolean(raw.muted) };
    } catch (_) {
      return { voice: "Charon", muted: false };
    }
  }

  const BlacksmithVoice = {
    prefs: loadPrefs(),
    isLoading: false,
    isSpeaking: false,
    lastSpokenText: "",
    _audio: null,
    _listeners: new Set(),
    _cache: new Map(),

    _emit() {
      const snap = {
        isLoading: this.isLoading,
        isSpeaking: this.isSpeaking,
        text: this.lastSpokenText,
        voice: this.prefs.voice,
        muted: this.prefs.muted
      };
      this._listeners.forEach((fn) => { try { fn(snap); } catch (_) {} });
    },

    onStateChange(fn) {
      if (typeof fn !== "function") return () => {};
      this._listeners.add(fn);
      return () => this._listeners.delete(fn);
    },

    getTotalLibraryCount() {
      return 65;
    },

    bumpInteraction(delta = 1) {
      try {
        const cur = Number(localStorage.getItem(INTERACT_KEY) || 0);
        localStorage.setItem(INTERACT_KEY, String(cur + Math.max(1, Number(delta || 1))));
      } catch (_) {}
    },

    getAffinityInfo() {
      const pts = Number(localStorage.getItem(INTERACT_KEY) || 0);
      if (pts >= 60) return { titleAr: "👑 رفيق السندان", pct: 100, greetCat: "mythic_500" };
      if (pts >= 30) return { titleAr: "🔥 صائغ محترف", pct: 75, greetCat: "craft_forge" };
      if (pts >= 10) return { titleAr: "⚒️ متدرّب غورون", pct: 45, greetCat: "tap_3d" };
      return { titleAr: "🛡️ مغامر", pct: 20, greetCat: "tap_3d" };
    },

    setVoice(v) {
      this.prefs.voice = v || "Charon";
      try { localStorage.setItem(PREF_KEY, JSON.stringify(this.prefs)); } catch (_) {}
      this._emit();
    },

    setMuted(m) {
      this.prefs.muted = Boolean(m);
      try { localStorage.setItem(PREF_KEY, JSON.stringify(this.prefs)); } catch (_) {}
      if (this.prefs.muted) this.stop(true);
      this._emit();
    },

    stop(silent = false) {
      try {
        if (this._audio) {
          this._audio.pause();
          this._audio.currentTime = 0;
          this._audio = null;
        }
        if (global.speechSynthesis) global.speechSynthesis.cancel();
      } catch (_) {}
      this.isLoading = false;
      this.isSpeaking = false;
      if (!silent) this._emit();
    },

    playCategory(cat, opts = {}) {
      const list = VOICE_BANK[cat] || VOICE_BANK.tap_3d;
      const line = list[Math.floor(Math.random() * list.length)];
      return this.speak(line, Object.assign({ mood: opts.mood || "epic" }, opts));
    },

    async speak(text, opts = {}) {
      const clean = String(text || "").trim();
      if (!clean) return;
      this.lastSpokenText = clean;
      if (this.prefs.muted && !opts.forceSpeak) {
        this._emit();
        return;
      }
      this.stop(true);
      this.isLoading = true;
      this._emit();

      const cacheKey = `${this.prefs.voice}::${clean.slice(0, 120)}`;
      try {
        let dataUrl = this._cache.get(cacheKey);
        if (!dataUrl && global.MoaathForgeHub) {
          const ttsPromise = global.MoaathForgeHub.apiPost("/api/blacksmith/tts", {
            text: clean,
            voice: this.prefs.voice,
            mood: opts.mood || "epic"
          }).catch(() => null);
          const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve({ ok: false, timeout: true }), 3500));
          const res = await Promise.race([ttsPromise, timeoutPromise]);
          if (res && res.ok && res.audioBase64) {
            const mime = res.mimeType || "audio/wav";
            dataUrl = `data:${mime};base64,${res.audioBase64}`;
            this._cache.set(cacheKey, dataUrl);
          }
        }
        if (dataUrl) {
          const audio = new Audio(dataUrl);
          this._audio = audio;
          this.isLoading = false;
          this.isSpeaking = true;
          this._emit();
          audio.onended = () => { this.isSpeaking = false; this._emit(); };
          audio.onerror = () => { this.isSpeaking = false; this._emit(); };
          await audio.play().catch(() => { this.isSpeaking = false; this._emit(); });
          return;
        }
      } catch (_) {}

      this.isLoading = false;
      if (global.speechSynthesis && typeof SpeechSynthesisUtterance !== "undefined") {
        try {
          const u = new SpeechSynthesisUtterance(clean);
          u.lang = "ar-SA";
          u.rate = 0.92;
          u.pitch = 0.78;
          this.isSpeaking = true;
          this._emit();
          u.onend = () => { this.isSpeaking = false; this._emit(); };
          u.onerror = () => { this.isSpeaking = false; this._emit(); };
          global.speechSynthesis.speak(u);
          return;
        } catch (_) {}
      }
      this.isSpeaking = false;
      this._emit();
    }
  };

  global.MoaathBlacksmithVoice = BlacksmithVoice;
})(typeof window !== "undefined" ? window : globalThis);

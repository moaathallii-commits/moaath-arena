// Anvil Towers (أبراج السندان) — Bilingual Localization Engine (AR/EN) & Google Play Store Compliance v3.3.0
(function (global) {
  "use strict";

  const LS_LANG = "anvil_lang_v330";
  const DICT = {
    ar: {
      app_title: "أبراج السندان",
      dock_home: "الوادي",
      dock_hero: "البطل",
      dock_forge: "الحدادة",
      dock_arena: "الساحة",
      sub_weekly: "الأسبوعية",
      sub_pvp: "PvP",
      sub_market: "السوق",
      sub_thrones: "العروش",
      sub_profile: "حسابي",
      menu_topup: "شحن سبائك (شام كاش)",
      menu_withdraw: "سحب الأرباح",
      menu_support: "تواصل مع الإدارة",
      menu_guide: "الجولة التعليمية السريعة",
      menu_profile: "حسابي والإعدادات",
      privacy_link: "سياسة الخصوصية",
      guest_play_btn: "العب فوراً كضيف (بدون تسجيل)",
      step1_t: "1. استكشف مجاناً",
      step1_s: "3 جولات/يوم بالبرج 1",
      step2_t: "2. 100 سبيكة = $1",
      step2_s: "شحن مرن من $0.25",
      step3_t: "3. اسحب أرباحك",
      step3_s: "من $1 عبر شام كاش",
      p_step1: "1. خمسة أبراج عنصرية",
      p_step1s: "500 طابق وزعماء أسطوريون",
      p_step2: "2. الحدادة والعتاد",
      p_step2s: "اصنع أسلحة خارقة وطوّرها",
      p_step3: "3. تجربة مجانية بالكامل",
      p_step3s: "نسخة اللعب الترفيهي لمتجر Play",
      play_ed_title: "نسخة المتجر الترفيهية (100% مجانية)",
      play_ed_desc: "في نسخة Google Play تربح سبائك وجمر السندان مجاناً عبر التذاكر اليومية، صعود الأبراج، تفكيك العتاد، والعقد اليومي للحداد دون أي شحن خارجي أو أموال حقيقية.",
      play_ed_cta: "⚔️ ابدأ الصعود المجاني الآن",
      lang_btn: "🌐 Switch to English",
      codex_btn: "السجل والأحداث",
      ftue_welcome_title: "أهلاً بك في وادي السندان!",
      ftue_welcome_body: "رحلتك نحو قمة الطابق 500 تبدأ بخطوة واحدة: ادخل «برج الرماد والحديد» بتذكرتك اليومية المجانية واهزم حارس الطابق 5 لفتح ورشة الحدادة!",
      ftue_start_btn: "⚔️ ابدأ معركتي الأولى الآن",
      ftue_skip_btn: "تخطي الجولة وفتح جميع الغرف",
      ftue_lock_forge: "🔒 تُفتح ورشة الحدادة بعد إتمام أول جولة أو بلوغ الطابق 3 (أو اضغط تخطي الجولة).",
      ftue_lock_hero: "🔒 تُفتح غرفة البطل والعتاد بعد بلوغ الطابق 5 (أو اضغط تخطي الجولة).",
      ftue_lock_arena: "🔒 تُفتح الساحة والعروش بعد بلوغ الطابق 10 (أو اضغط تخطي الجولة)."
    },
    en: {
      app_title: "Anvil Towers",
      dock_home: "Valley",
      dock_hero: "Hero",
      dock_forge: "Forge",
      dock_arena: "Arena",
      sub_weekly: "Weekly",
      sub_pvp: "PvP",
      sub_market: "Market",
      sub_thrones: "Thrones",
      sub_profile: "Profile",
      menu_topup: "Top Up Ingots",
      menu_withdraw: "Withdraw",
      menu_support: "Contact Support",
      menu_guide: "Interactive Tutorial",
      menu_profile: "Profile & Settings",
      privacy_link: "Privacy Policy",
      guest_play_btn: "Play Now as Guest (Instant)",
      step1_t: "1. Play Free Daily",
      step1_s: "3 Free Tower 1 Runs/Day",
      step2_t: "2. Forge & Craft",
      step2_s: "34 Weapons & 4 Gear Slots",
      step3_t: "3. Climb to F500",
      step3_s: "Claim the Tower Throne",
      p_step1: "1. 5 Elemental Towers",
      p_step1s: "500 Floors & Epic Bosses",
      p_step2: "2. Forge & Gear",
      p_step2s: "Craft Mythic Blades",
      p_step3: "3. 100% Free-to-Play",
      p_step3s: "Google Play Clean Edition",
      play_ed_title: "Play-for-Fun Store Edition (100% Free)",
      play_ed_desc: "Earn Anvil Ingots and Forge Embers completely free via daily tower tickets, boss loot, hero chest keys, and Goron's daily contract — no external payments or real-money wagering.",
      play_ed_cta: "⚔️ Start Free Tower Run",
      lang_btn: "🌐 التبديل إلى العربية",
      codex_btn: "Codex & Events",
      ftue_welcome_title: "Welcome to Anvil Valley!",
      ftue_welcome_body: "Your climb to Floor 500 starts now: enter the Ash & Iron Tower with your free daily ticket and defeat the Floor 5 Boss to unlock the Forge Workshop!",
      ftue_start_btn: "⚔️ Start My First Battle",
      ftue_skip_btn: "Skip Tour & Unlock All Rooms",
      ftue_lock_forge: "🔒 Forge Workshop unlocks after Floor 3 or your first run (or skip tour).",
      ftue_lock_hero: "🔒 Hero & Gear Room unlocks at Floor 5 (or skip tour).",
      ftue_lock_arena: "🔒 Arena & Thrones unlock at Floor 10 (or skip tour)."
    }
  };

  function detectInitialLang() {
    try {
      const qs = new URLSearchParams(global.location.search || "");
      const qL = qs.get("lang");
      if (qL === "en" || qL === "ar") return qL;
      const saved = localStorage.getItem(LS_LANG);
      if (saved === "en" || saved === "ar") return saved;
      const nav = String(navigator.language || "ar").toLowerCase();
      if (global.ANVIL_STORE_EDITION === "play" && !nav.startsWith("ar")) return "en";
    } catch (_) {}
    return "ar";
  }

  const I18n = {
    version: "3.3.0",
    lang: detectInitialLang(),

    t(key, fallback = "") {
      const pack = DICT[this.lang] || DICT.ar;
      return pack[key] || DICT.ar[key] || fallback || key;
    },

    setLang(nextLang) {
      this.lang = nextLang === "en" ? "en" : "ar";
      try { localStorage.setItem(LS_LANG, this.lang); } catch (_) {}
      this.applyToDom();
      if (global.AnvilAudioStudio && typeof global.AnvilAudioStudio._syncButtons === "function") {
        global.AnvilAudioStudio._syncButtons();
      }
      if (global.MoaathAnvilValley25D && typeof global.MoaathAnvilValley25D.render === "function") {
        try { global.MoaathAnvilValley25D.render(); } catch (_) {}
      }
      if (global.AnvilIcons && typeof global.AnvilIcons.upgradeShellIcons === "function") {
        setTimeout(() => global.AnvilIcons.upgradeShellIcons(), 80);
      }
    },

    toggleLang() {
      this.setLang(this.lang === "ar" ? "en" : "ar");
      if (global.ArenaApp && typeof global.ArenaApp.toast === "function") {
        global.ArenaApp.toast(this.lang === "en" ? "🌐 Language switched to English" : "🌐 تم التبديل إلى اللغة العربية");
      }
    },

    applyStoreEdition() {
      const isPlay = global.ANVIL_STORE_EDITION === "play";
      document.documentElement.classList.toggle("play-store-edition", isPlay);
      if (document.body) document.body.classList.toggle("play-store-edition", isPlay);
    },

    applyToDom() {
      const isEn = this.lang === "en";
      document.documentElement.lang = this.lang;
      document.documentElement.dir = isEn ? "ltr" : "rtl";
      this.applyStoreEdition();

      document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (key) el.textContent = this.t(key, el.textContent);
      });

      const brandSpan = document.querySelector("header .brand span");
      if (brandSpan) brandSpan.textContent = this.t("app_title");

      const dockLabels = { home: "dock_home", hero: "dock_hero", forge: "dock_forge", arena: "dock_arena" };
      document.querySelectorAll("#bottomDock .dock-btn").forEach((btn) => {
        const k = dockLabels[btn.dataset.tab];
        const sp = btn.querySelector("span:last-child");
        if (k && sp) sp.textContent = this.t(k);
      });

      const subMap = { weekly: "sub_weekly", pvp: "sub_pvp", market: "sub_market", thrones: "sub_thrones", profile: "sub_profile" };
      document.querySelectorAll("[data-subtab-lbl]").forEach((el) => {
        const k = el.getAttribute("data-subtab-lbl");
        if (subMap[k]) el.textContent = this.t(subMap[k]);
      });

      const hdrL = document.getElementById("hdrLangBtn330");
      if (hdrL) hdrL.textContent = this.t("lang_btn");
      const logL = document.getElementById("loginLangBtn330");
      if (logL) logL.textContent = isEn ? "🌐 العربية" : "🌐 English";
    }
  };

  global.AnvilI18n = I18n;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => I18n.applyToDom());
  } else {
    I18n.applyToDom();
  }
  setTimeout(() => I18n.applyToDom(), 650);
})(typeof window !== "undefined" ? window : globalThis);

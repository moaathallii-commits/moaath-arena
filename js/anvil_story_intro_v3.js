// Anvil Towers (أبراج السندان) — Illustrated 4-Panel Story Intro v2.7.0 (P2-2)
(function (global) {
  "use strict";

  const SEEN_KEY = "anvil_story_seen_v3";

  const STORY_PANELS = [
    {
      img: "./assets/story/story_panel_01.webp",
      kicker: "الفصل 1 • ليلة الانشقاق",
      title: "سقوط نيزك السندان",
      text: "قبل ألف عام، هوى نيزكٌ من فولاذٍ سماوي على قلب الوادي، فشطّر الجبال إلى خمسة أبراجٍ شاهقة تتوهج بطاقة العناصر: الرماد، الصقيع، العاصفة، الكسوف، والعدم."
    },
    {
      img: "./assets/story/story_panel_02.webp",
      kicker: "الفصل 2 • عهد الحداد",
      title: "سندان غورون الخالد",
      text: "وحده الحداد الأسطوري غورون استطاع ترويض تلك النار. بنى ورشته عند سفح الوادي، وأقسم أن يصنع الأسلحة القادرة على كسر دروع الحراس الخمسة لكل بطلٍ يجرؤ على الصعود."
    },
    {
      img: "./assets/story/story_panel_03.webp",
      kicker: "الفصل 3 • اتحاد النقابات الأربع",
      title: "السندان • الزمن • الفجر • العاصفة",
      text: "اجتمع ثمانية عشر بطلاً من النقابات الأربع لمواجهة أصداء الظل وحراس المئويات؛ كل بطل يحمل مهارته الخاصة، وكل صعود يكشف سراً جديداً من همسات الحراس."
    },
    {
      img: "./assets/story/story_panel_04.webp",
      kicker: "الفصل 4 • نداء القمة",
      title: "اختر سلاحك واصعد حتى ط500!",
      text: "اجمع الخامات الأصلية، طوّر سلاحك عند السندان، وازن بين الأمان الذهبي والمخاطرة النارية عند بوابات الاستخراج، وانتزع عرش «السندان المطلق»!"
    }
  ];

  function injectStoryStyles() {
    if (document.getElementById("ma-story-v3-styles")) return;
    const st = document.createElement("style");
    st.id = "ma-story-v3-styles";
    st.textContent = `
      @keyframes maStoryKenBurns {
        0%   { transform: scale(1.0); }
        100% { transform: scale(1.09); }
      }
      #ma-story-modal-v3 {
        position: fixed; inset: 0; z-index: 2160000;
        background: rgba(2, 6, 23, 0.96); backdrop-filter: blur(8px);
        display: none; align-items: center; justify-content: center;
        padding: 12px; direction: rtl; font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
      }
      #ma-story-modal-v3.open { display: flex; }
      .ma-story-frame {
        position: relative; width: 100%; max-width: 420px; height: min(88vh, 720px);
        border-radius: 20px; overflow: hidden; border: 2px solid #f59e0b;
        background: #070b14; box-shadow: 0 24px 60px rgba(0,0,0,0.9), 0 0 30px rgba(245,158,11,0.28);
        display: flex; flex-direction: column; justify-content: flex-end;
      }
      .ma-story-img {
        position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
        animation: maStoryKenBurns 9s ease-out forwards;
      }
      .ma-story-scrim {
        position: absolute; inset: 0;
        background: linear-gradient(180deg, rgba(2,6,23,0.45) 0%, rgba(2,6,23,0.12) 38%, rgba(2,6,23,0.88) 74%, rgba(2,6,23,0.98) 100%);
      }
      .ma-story-top {
        position: absolute; top: 12px; left: 12px; right: 12px; z-index: 4;
        display: flex; align-items: center; justify-content: space-between;
      }
      .ma-story-dots { display: flex; gap: 6px; }
      .ma-story-dot { width: 22px; height: 5px; border-radius: 999px; background: rgba(255,255,255,0.28); transition: background 0.2s; }
      .ma-story-dot.active { background: #facc15; box-shadow: 0 0 8px #facc15; }
      .ma-story-body {
        position: relative; z-index: 4; padding: 18px 16px 16px; color: #f8fafc; text-align: right;
      }
    `;
    document.head.appendChild(st);
  }

  const StoryIntro = {
    idx: 0,
    open(startIndex = 0) {
      injectStoryStyles();
      this.idx = Math.max(0, Math.min(STORY_PANELS.length - 1, Number(startIndex || 0)));
      let modal = document.getElementById("ma-story-modal-v3");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "ma-story-modal-v3";
        document.body.appendChild(modal);
      }
      this.render(modal);
      modal.classList.add("open");
    },
    close() {
      try { localStorage.setItem(SEEN_KEY, "1"); } catch (_) {}
      const modal = document.getElementById("ma-story-modal-v3");
      if (modal) modal.classList.remove("open");
    },
    render(modal) {
      const p = STORY_PANELS[this.idx] || STORY_PANELS[0];
      const isLast = this.idx >= STORY_PANELS.length - 1;
      modal.innerHTML = `
        <div class="ma-story-frame">
          <img class="ma-story-img" src="${p.img}" alt="${p.title}" />
          <div class="ma-story-scrim"></div>
          <div class="ma-story-top">
            <div class="ma-story-dots">
              ${STORY_PANELS.map((_, i) => `<span class="ma-story-dot ${i <= this.idx ? "active" : ""}"></span>`).join("")}
            </div>
            <button type="button" id="ma-story-skip" style="padding:5px 11px;border-radius:999px;border:1px solid rgba(255,255,255,0.35);background:rgba(2,6,23,0.72);color:#e2e8f0;font-size:11px;font-weight:800;cursor:pointer;">تخطّي ✕</button>
          </div>
          <div class="ma-story-body">
            <div style="font-size:11px;font-weight:900;color:#fbbf24;margin-bottom:4px;">${p.kicker}</div>
            <h2 style="margin:0 0 8px;font-size:19px;font-weight:900;color:#ffffff;line-height:1.3;">${p.title}</h2>
            <p style="margin:0 0 14px;font-size:13px;line-height:1.65;color:#e2e8f0;">${p.text}</p>
            <div style="display:flex;gap:8px;">
              ${this.idx > 0 ? `<button type="button" id="ma-story-prev" style="padding:11px 14px;border-radius:11px;border:1px solid #475569;background:rgba(15,23,42,0.88);color:#cbd5e1;font-size:12.5px;font-weight:800;cursor:pointer;">السابق</button>` : ""}
              <button type="button" id="ma-story-next" style="flex:1;padding:11px;border:none;border-radius:11px;background:linear-gradient(135deg,#f59e0b,#dc2626);color:#fff;font-size:13.5px;font-weight:900;cursor:pointer;box-shadow:0 6px 20px rgba(245,158,11,0.4);">
                ${isLast ? "⚔️ ادخل وادي السندان الآن!" : "التالي ←"}
              </button>
            </div>
          </div>
        </div>
      `;
      const skipBtn = modal.querySelector("#ma-story-skip");
      if (skipBtn) skipBtn.onclick = () => this.close();
      const prevBtn = modal.querySelector("#ma-story-prev");
      if (prevBtn) prevBtn.onclick = () => { this.idx = Math.max(0, this.idx - 1); this.render(modal); };
      const nextBtn = modal.querySelector("#ma-story-next");
      if (nextBtn) {
        nextBtn.onclick = () => {
          if (isLast) this.close();
          else { this.idx++; this.render(modal); }
        };
      }
    },
    _autoScheduled: false,
    autoShowOnce() {
      try {
        if (this._autoScheduled || localStorage.getItem(SEEN_KEY) === "1") return;
        const loggedIn = Boolean(global.ArenaApp && global.ArenaApp.profile && global.ArenaApp.profile.phone);
        if (!loggedIn) return;
        this._autoScheduled = true;
        setTimeout(() => {
          if (localStorage.getItem(SEEN_KEY) !== "1") this.open(0);
        }, 900);
      } catch (_) {}
    }
  };

  global.AnvilStoryIntroV3 = StoryIntro;
  setTimeout(() => StoryIntro.autoShowOnce(), 2500);
})(typeof window !== "undefined" ? window : globalThis);

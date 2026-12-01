// Moaath Arena — Legendary Blacksmith (SS+) Knowledge & Voice Interface
(function (global) {
  "use strict";
  const BlacksmithVoiceKB = {
    async ask(question) {
      const q = String(question || "").trim();
      if (!q) return { ok: false, messageAr: "اكتب سؤالك للحداد الأسطوري أولاً." };
      return global.MoaathForgeHub.apiPost("/api/blacksmith/ask", { question: q });
    },
    mount(containerId) {
      const host = document.getElementById(containerId);
      if (!host) return;
      host.innerHTML = `
        <div class="ma-panel" dir="rtl" style="background:#0f172a;border:1px solid #f59e0b;border-radius:12px;padding:12px;color:#f8fafc;">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
            <img src="assets/forge/npc_legendary_blacksmith.webp" alt="الحداد الأسطوري" style="width:56px;height:56px;border-radius:10px;" />
            <div>
              <div style="font-weight:800;color:#fbbf24;">الحداد الأسطوري (SS+)</div>
              <div style="font-size:12px;color:#cbd5e1;">اسأله عن أسرار الحدادة والأسلحة والأبراج الخمسة</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;">
            <input id="maBlacksmithInput" type="text" placeholder="اكتب سؤالك للحداد..." style="flex:1;padding:9px;border-radius:8px;border:1px solid #334155;background:#1e293b;color:#fff;" />
            <button id="maBlacksmithSend" style="padding:9px 14px;border:none;border-radius:8px;background:#f59e0b;color:#0f172a;font-weight:800;cursor:pointer;">اسأل</button>
          </div>
          <div id="maBlacksmithReply" style="margin-top:10px;font-size:13px;color:#e2e8f0;line-height:1.6;"></div>
        </div>
      `;
      const btn = host.querySelector("#maBlacksmithSend");
      const inp = host.querySelector("#maBlacksmithInput");
      const out = host.querySelector("#maBlacksmithReply");
      btn.addEventListener("click", async () => {
        out.textContent = "الحداد يتفحّص المخطوطات...";
        const res = await this.ask(inp.value);
        out.textContent = (res && (res.answerAr || res.answer || res.messageAr)) || "لم يصل رد من الخادم.";
      });
    }
  };
  global.MoaathBlacksmithKB = BlacksmithVoiceKB;
})(typeof window !== "undefined" ? window : globalThis);

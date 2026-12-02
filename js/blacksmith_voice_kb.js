// Moaath Arena — Legendary Blacksmith (SS+) Interactive Dialogue & Quick Prompts v1.6.3
(function (global) {
  "use strict";

  const QUICK_PROMPTS = [
    "مرحباً أيها الحداد الأسطوري",
    "كيف أصل للطابق 500؟",
    "ما فائدة الأدوات الست؟",
    "كيف أبيع الخامات الأصلية؟"
  ];

  const BlacksmithVoiceKB = {
    messages: [
      {
        role: "npc",
        text: "أهلاً بك عند سنداني يا مغامر! اسألني عن الأبراج الخمسة، أسلحة الأساطير، أدواتي الست، أو أسرار التطوير والبيع."
      }
    ],

    async ask(question) {
      const q = String(question || "").trim();
      if (!q) return { ok: false, messageAr: "اكتب سؤالك للحداد الأسطوري أولاً." };
      return global.MoaathForgeHub.apiPost("/api/blacksmith/ask", { question: q });
    },

    mount(containerId) {
      const host = document.getElementById(containerId);
      if (!host) return;

      host.innerHTML = `
        <div class="ma-panel" dir="rtl" style="background:linear-gradient(160deg, rgba(120,53,15,0.28), #0f172a 55%);border:1.5px solid #f59e0b;border-radius:14px;padding:12px;color:#f8fafc;">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
            <img src="assets/forge/npc_legendary_blacksmith.webp" alt="الحداد الأسطوري" style="width:62px;height:62px;object-fit:contain;border-radius:12px;background:#0b1120;border:1.5px solid #f59e0b;padding:3px;" />
            <div>
              <div style="font-weight:900;color:#fbbf24;font-size:15px;">الحداد الأسطوري (+SS)</div>
              <div style="font-size:12px;color:#cbd5e1;">مغامر أسطوري سابق • يشتري خاماتك الأصلية بـ 100% من قيمتها</div>
            </div>
          </div>

          <div id="maBlacksmithChat" style="max-height:240px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;margin-bottom:10px;padding:8px;background:rgba(2,6,23,0.65);border-radius:10px;border:1px solid #1e293b;">
            ${this.messages.map((m) => `
              <div style="align-self:${m.role === "user" ? "flex-start" : "flex-end"};max-width:88%;padding:8px 11px;border-radius:10px;font-size:12.5px;line-height:1.6;background:${m.role === "user" ? "#1d4ed8" : "#1e293b"};border:1px solid ${m.role === "user" ? "#60a5fa" : "#f59e0b55"};color:#f8fafc;">
                ${m.text}
              </div>
            `).join("")}
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
            ${QUICK_PROMPTS.map((q) => `
              <button type="button" class="ma-bs-chip" data-q="${q}" style="padding:5px 9px;border-radius:999px;border:1px solid #f59e0b88;background:#0b1120;color:#fde047;font-size:11px;font-weight:700;cursor:pointer;">${q}</button>
            `).join("")}
          </div>

          <div style="display:flex;gap:8px;">
            <input id="maBlacksmithInput" type="text" placeholder="اكتب سؤالك للحداد الأسطوري..." style="flex:1;padding:10px;border-radius:9px;border:1px solid #334155;background:#0b1120;color:#fff;font-size:13px;" />
            <button type="button" id="maBlacksmithSend" style="padding:10px 16px;border:none;border-radius:9px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#0f172a;font-weight:900;cursor:pointer;">اسأل</button>
          </div>
        </div>
      `;

      const chatBox = host.querySelector("#maBlacksmithChat");
      if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

      const sendQuestion = async (rawText) => {
        const q = String(rawText || "").trim();
        if (!q) return;
        this.messages.push({ role: "user", text: q });
        this.messages.push({ role: "npc", text: "🔥 يتفحّص المخطوطات القديمة..." });
        this.mount(containerId);
        const res = await this.ask(q);
        this.messages.pop();
        const reply = (res && (res.answerAr || res.answer || res.messageAr)) || "لم يصل رد من الخادم حالياً.";
        this.messages.push({ role: "npc", text: reply });
        this.mount(containerId);
      };

      const btn = host.querySelector("#maBlacksmithSend");
      const inp = host.querySelector("#maBlacksmithInput");
      if (btn && inp) {
        btn.addEventListener("click", () => sendQuestion(inp.value));
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") sendQuestion(inp.value); });
      }
      host.querySelectorAll(".ma-bs-chip").forEach((chip) => {
        chip.addEventListener("click", () => sendQuestion(chip.getAttribute("data-q")));
      });
    }
  };

  global.MoaathBlacksmithKB = BlacksmithVoiceKB;
})(typeof window !== "undefined" ? window : globalThis);

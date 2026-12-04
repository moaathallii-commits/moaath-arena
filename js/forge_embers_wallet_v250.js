/**
 * Anvil Towers v2.5.0 (Build #129 — Constitution v3.2 + Addendum v3.2.1)
 * Forge Embers (جمر السندان) Header Badge + Voluntary +20% Conversion Card
 * Path: js/forge_embers_wallet_v250.js
 */
(function () {
  "use strict";

  const EMBERS_ICO = "./assets/ui/forge_embers.png";
  const INGOT_ICO = "./assets/ui/anvil_ingot.png";

  function fmt(n) {
    return Math.floor(Number(n || 0)).toLocaleString("en-US");
  }

  function injectHeaderEmbersPill() {
    const wrap = document.querySelector("header .wallet-wrap");
    if (!wrap) return;
    let pill = document.getElementById("embersHeaderPill250");
    if (!pill) {
      pill = document.createElement("div");
      pill.id = "embersHeaderPill250";
      pill.title = "جمر السندان — للتطوير والصياغة والمهارات (غير قابل للسحب)";
      pill.style.cssText = "display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;background:linear-gradient(135deg,rgba(249,115,22,0.24),rgba(15,23,42,0.94));border:1px solid #fb923c;color:#fed7aa;font-weight:900;font-size:0.78rem;cursor:pointer;direction:ltr;";
      pill.onclick = () => openConvertEmbersModal();
      const firstBadge = wrap.querySelector(".wallet-badge");
      if (firstBadge && firstBadge.nextSibling) wrap.insertBefore(pill, firstBadge.nextSibling);
      else wrap.prepend(pill);
    }
    const embers = Number((window.ArenaApp && window.ArenaApp.profile && window.ArenaApp.profile.bonusPoints) || 0);
    pill.innerHTML = `<img src="${EMBERS_ICO}" alt="جمر" style="width:18px;height:18px;object-fit:contain;vertical-align:middle;" onerror="this.replaceWith(document.createTextNode('🔥'));" /><span>${fmt(embers)}</span>`;
  }

  function buildConvertCardHtml() {
    const p = (window.ArenaApp && window.ArenaApp.profile) || {};
    const coins = Number(p.points || 0);
    const embers = Number(p.bonusPoints || 0);
    const reqWager = Math.max(0, Number(p.requiredWagerPts || 0));
    const usdEq = (coins / 100).toFixed(2);
    return `
      <div id="embersConvertCard250" class="card" style="border:1.5px solid rgba(249,115,22,0.65)!important;background:linear-gradient(155deg,rgba(124,45,18,0.34),rgba(11,17,32,0.96))!important;margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;">
          <strong style="color:#fdba74;font-size:0.88rem;display:inline-flex;align-items:center;gap:5px;">
            <img src="${EMBERS_ICO}" alt="" style="width:20px;height:20px;object-fit:contain;" onerror="this.style.display='none'" />
            جمر السندان (+20% تحويل طوعي)
          </strong>
          <strong style="color:#fde047;font-size:0.95rem;display:inline-flex;align-items:center;gap:4px;direction:ltr;">
            <img src="${EMBERS_ICO}" alt="" style="width:18px;height:18px;object-fit:contain;" onerror="this.style.display='none'" />
            ${fmt(embers)}
          </strong>
        </div>
        <p style="font-size:0.74rem;color:#e2e8f0;line-height:1.55;margin-bottom:8px;">
          رصيدك النقدي: <b style="color:#fde047;">${fmt(coins)} سبيكة</b> (≈ <b>$${usdEq}</b> • 100 سبيكة = $1.00).<br/>
          أصل رهانك يعود <b>100% سبائك نقدية</b> دائماً، وصافي أرباحك يُوزَّع <b>80% سبائك + 20% جمر</b>.<br/>
          حوّل اختيارياً أي مبلغ إلى جمر السندان واحصل على <b style="color:#4ade80;">+20% قيمة فورية مجانية</b> للورشة وصياغة أسلحة غورون وصناديق المهارات والاستفزازات!
          ${reqWager > 0 ? `<br/><span style="color:#7dd3fc;">شرط التدوير (AML ×1) المتبقي قبل السحب: <b>${fmt(reqWager)}</b> (التحويل الطوعي يخفضه فوراً 1:1)</span>` : ""}
        </p>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px;">
          ${[25, 50, 100, 250].map((v) => `
            <button type="button" onclick="window.ForgeEmbers250.convert(${v})" ${coins < v ? "disabled" : ""} style="padding:7px 4px;border-radius:10px;border:1px solid #fb923c;background:${coins >= v ? "rgba(249,115,22,0.22)" : "rgba(51,65,85,0.35)"};color:${coins >= v ? "#fef08a" : "#94a3b8"};font-weight:900;font-size:0.72rem;cursor:${coins >= v ? "pointer" : "not-allowed"};direction:ltr;">
              ${v} <img src="${INGOT_ICO}" style="width:12px;height:12px;vertical-align:middle;" onerror="this.style.display='none'" /><br/>
              <span style="color:#4ade80;">+${Math.floor(v * 1.2)} 🔥</span>
            </button>
          `).join("")}
        </div>
        <div style="font-size:0.68rem;color:#94a3b8;">🛡️ الجمر يُصرف أولاً تلقائياً في الورشة، أسلحة غورون، الإطارات، صناديق المهارات والاستفزاز، واستكشاف البرج الثاني — وممنوع من السحب والأبراج النقدية والأسبوعية وPvP والسوق الحر.</div>
      </div>
    `;
  }

  function injectWalletCard() {
    const walletBox = document.getElementById("walletSypButtons");
    if (walletBox && walletBox.parentElement) {
      const old = document.getElementById("embersConvertCard250");
      if (old) old.remove();
      walletBox.insertAdjacentHTML("beforebegin", buildConvertCardHtml());
    }
  }

  function openConvertEmbersModal() {
    if (typeof window.ArenaModal !== "undefined" && window.ArenaModal.show) {
      window.ArenaModal.show({
        theme: "gold",
        icon: "🔥",
        title: "تحويل اختياري إلى جمر السندان (+20%)",
        bodyHtml: buildConvertCardHtml(),
        buttons: [{ text: "إغلاق", cls: "btn-outline" }]
      });
    }
  }

  async function convertCoinsToEmbers(amountPts) {
    const amt = Math.floor(Number(amountPts || 0));
    if (!amt || amt < 10) return;
    if (!window.ArenaApp || typeof window.ArenaApp.api !== "function") return;
    const res = await window.ArenaApp.api("/wallet/convert-embers", {
      amountPts: amt,
      idempotencyKey: `emb_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    });
    if (res && res.ok) {
      window.ArenaApp.toast(`🔥 تم تحويل ${fmt(amt)} سبيكة إلى +${fmt(res.embersAdded)} جمر سندان (+20% مكافأة)!`);
      if (typeof window.ArenaModal !== "undefined") window.ArenaModal.close();
      await window.ArenaApp.syncProfile();
      injectHeaderEmbersPill();
      injectWalletCard();
    } else if (res && res.message && window.ArenaApp) {
      window.ArenaApp.toast(res.message);
    }
  }

  function hookArenaApp() {
    if (!window.ArenaApp || window.ArenaApp._embers250Hooked) return;
    window.ArenaApp._embers250Hooked = true;
    const origSync = window.ArenaApp.syncProfile.bind(window.ArenaApp);
    window.ArenaApp.syncProfile = async function (...args) {
      const r = await origSync(...args);
      injectHeaderEmbersPill();
      injectWalletCard();
      return r;
    };
    const origWallet = window.ArenaApp.renderWalletSYP && window.ArenaApp.renderWalletSYP.bind(window.ArenaApp);
    if (origWallet) {
      window.ArenaApp.renderWalletSYP = function (...args) {
        const r = origWallet(...args);
        injectWalletCard();
        return r;
      };
    }
    injectHeaderEmbersPill();
  }

  window.ForgeEmbers250 = {
    version: "2.5.0",
    convert: convertCoinsToEmbers,
    openModal: openConvertEmbersModal,
    refresh: () => { injectHeaderEmbersPill(); injectWalletCard(); }
  };

  setTimeout(hookArenaApp, 350);
  setTimeout(injectHeaderEmbersPill, 900);
})();

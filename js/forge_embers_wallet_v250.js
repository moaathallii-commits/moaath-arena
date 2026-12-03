/**
 * Anvil Towers v2.5.0 (Build #129)
 * Forge Embers (🔥) Wallet Badge + Voluntary +20% Conversion UI
 * Path: js/forge_embers_wallet_v250.js
 */
(function () {
  "use strict";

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
      pill.title = "جمر السندان — للشراء والتطوير ودخول الأبراج (غير قابل للسحب)";
      pill.style.cssText = "display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:999px;background:linear-gradient(135deg,rgba(249,115,22,0.22),rgba(15,23,42,0.92));border:1px solid #fb923c;color:#fed7aa;font-weight:900;font-size:0.8rem;cursor:pointer;";
      pill.onclick = () => openConvertEmbersModal();
      const firstBadge = wrap.querySelector(".wallet-badge");
      if (firstBadge && firstBadge.nextSibling) wrap.insertBefore(pill, firstBadge.nextSibling);
      else wrap.prepend(pill);
    }
    const embers = Number((window.ArenaApp && window.ArenaApp.profile && window.ArenaApp.profile.bonusPoints) || 0);
    pill.textContent = `🔥 ${fmt(embers)}`;
  }

  function buildConvertCardHtml() {
    const p = (window.ArenaApp && window.ArenaApp.profile) || {};
    const coins = Number(p.points || 0);
    const embers = Number(p.bonusPoints || 0);
    const reqWager = Number(p.requiredWagerPts || 0);
    return `
      <div id="embersConvertCard250" class="card" style="border:1.5px solid rgba(249,115,22,0.6)!important;background:linear-gradient(155deg,rgba(124,45,18,0.34),rgba(11,17,32,0.96))!important;margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong style="color:#fdba74;font-size:0.9rem;">🔥 جمر السندان (رصيد اللعب والتطوير +20%)</strong>
          <strong style="color:#fde047;font-size:0.95rem;">🔥 ${fmt(embers)}</strong>
        </div>
        <p style="font-size:0.74rem;color:#e2e8f0;line-height:1.55;margin-bottom:8px;">
          أصل رهانك يعود <b>100% نقدياً</b> دائماً، وصافي أرباحك يُوزَّع <b>80% 🪙 نقدي + 20% 🔥 جمر</b>.<br/>
          حوّل أي جزء من أرباحك اختيارياً إلى جمر السندان واحصل على <b style="color:#4ade80;">+20% قيمة مجانية فورية</b> لتصنيع أسلحة غورون ودخول الأبراج!
          ${reqWager > 0 ? `<br/><span style="color:#7dd3fc;">متبقي من شرط التدوير ×1 قبل السحب: <b>${fmt(reqWager)}</b> (التحويل يخفضه فوراً)</span>` : ""}
        </p>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px;">
          ${[25, 50, 100, 250].map((v) => `
            <button type="button" onclick="window.ForgeEmbers250.convert(${v})" ${coins < v ? "disabled" : ""} style="padding:7px 4px;border-radius:10px;border:1px solid #fb923c;background:${coins >= v ? "rgba(249,115,22,0.22)" : "rgba(51,65,85,0.35)"};color:${coins >= v ? "#fef08a" : "#94a3b8"};font-weight:900;font-size:0.72rem;cursor:${coins >= v ? "pointer" : "not-allowed"};">
              ${v} 🪙<br/><span style="color:#4ade80;">← ${Math.floor(v * 1.2)} 🔥</span>
            </button>
          `).join("")}
        </div>
        <div style="font-size:0.68rem;color:#94a3b8;">🛡️ الجمر يُصرف أولاً تلقائياً في الورشة والأبراج والمتجر، ولا يُستخدم في السحب أو PvP أو السوق الحر.</div>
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
      window.ArenaApp.toast(`🔥 تم تحويل ${fmt(amt)} 🪙 إلى +${fmt(res.embersAdded)} جمر سندان (+20% مكافأة)!`);
      if (typeof window.ArenaModal !== "undefined") window.ArenaModal.close();
      await window.ArenaApp.syncProfile();
      injectHeaderEmbersPill();
      injectWalletCard();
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

  setTimeout(hookArenaApp, 400);
})();

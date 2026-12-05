// Anvil Towers — P2P Free Marketplace UI v2.5.1 (Constitution v3.2: 5% Tax / 3% VIP, 2% Listing Fee, Lv.5 / 2d Eligibility)
(function (global) {
  "use strict";

  const RARITY_STYLES = {
    common:    { label: "عادي",    color: "#94a3b8" },
    uncommon:  { label: "جيد",     color: "#4ade80" },
    rare:      { label: "نادر",    color: "#38bdf8" },
    epic:      { label: "ملحمي",   color: "#c084fc" },
    legendary: { label: "أسطوري",  color: "#facc15" },
    mythic:    { label: "خارق",    color: "#fb7185" }
  };

  const MarketplaceUI = {
    subtab: "browse",
    listings: [],
    loading: false,
    filters: { search: "", kind: "all", rarity: "all", sort: "newest" },
    sellDraft: { kind: "weapon", selectedInstId: "", selectedMatId: "", qty: 1, price: 20 },

    async fetchListings() {
      const hub = global.MoaathForgeHub;
      if (!hub) return [];
      this.loading = true;
      try {
        const res = await hub.apiGet("/api/market/listings");
        if (res && res.ok && Array.isArray(res.listings)) {
          this.listings = res.listings;
        }
      } catch (_) {}
      this.loading = false;
      return this.listings;
    },

    mount(containerId) {
      const host = document.getElementById(containerId);
      const hub = global.MoaathForgeHub;
      if (!host || !hub) return;

      const st = hub.playerState || {};
      const myUid = st.uid || "";
      const isSandbox = Boolean(st.is_sandbox);
      const elig = st.seller_eligibility || { eligible: false, level: 1, min_level: 5, age_days: 0, min_age_days: 2 };
      const realBal = Number(st.arena_points ?? (st.wallet && st.wallet.withdrawable_balance) ?? 0);
      const inv = st.inventory || {};
      const ownedWpns = Object.values(inv.weapons || {}).filter((w) => w && !w.locked_in_market && !w.soulbound && !w.starter_grant && !w.is_test_item);
      const sellableMats = Object.entries(inv.materials || {})
        .map(([id, obj]) => ({ id, qty: Number((obj && obj.standard) || 0), name: hub.getItemNameAr(id) }))
        .filter((m) => m.qty > 0);

      if (!this.sellDraft.selectedInstId && ownedWpns[0]) this.sellDraft.selectedInstId = ownedWpns[0].instance_id;
      if (!this.sellDraft.selectedMatId && sellableMats[0]) this.sellDraft.selectedMatId = sellableMats[0].id;

      let bodyHtml = "";
      if (this.subtab === "browse") {
        let items = this.listings.filter((l) => l && l.status === "active");
        if (this.filters.kind !== "all") items = items.filter((l) => l.item_kind === this.filters.kind);
        if (this.filters.rarity !== "all") items = items.filter((l) => l.rarity === this.filters.rarity);
        if (this.filters.search.trim()) {
          const q = this.filters.search.trim().toLowerCase();
          items = items.filter((l) => hub.getItemNameAr(l.item_id).toLowerCase().includes(q) || String(l.seller_name || "").toLowerCase().includes(q));
        }
        if (this.filters.sort === "price_asc") items.sort((a, b) => Number(a.price) - Number(b.price));
        else if (this.filters.sort === "price_desc") items.sort((a, b) => Number(b.price) - Number(a.price));
        else items.sort((a, b) => Number(b.created_at || 0) - Number(a.created_at || 0));

        bodyHtml = `
          <div style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap;">
            <input id="ma-mkt-search" type="text" value="${this.filters.search.replace(/"/g, "&quot;")}" placeholder="🔍 ابحث باسم السلاح أو الخامة..." style="flex:1;min-width:140px;padding:7px 9px;border-radius:8px;border:1px solid #334155;background:#0b1120;color:#fff;font-size:11.5px;" />
            <select id="ma-mkt-kind" style="padding:7px;border-radius:8px;border:1px solid #334155;background:#0b1120;color:#fff;font-size:11px;">
              <option value="all" ${this.filters.kind === "all" ? "selected" : ""}>الكل</option>
              <option value="weapon" ${this.filters.kind === "weapon" ? "selected" : ""}>⚔️ أسلحة</option>
              <option value="material" ${this.filters.kind === "material" ? "selected" : ""}>💎 خامات</option>
            </select>
            <select id="ma-mkt-sort" style="padding:7px;border-radius:8px;border:1px solid #334155;background:#0b1120;color:#fff;font-size:11px;">
              <option value="newest" ${this.filters.sort === "newest" ? "selected" : ""}>الأحدث</option>
              <option value="price_asc" ${this.filters.sort === "price_asc" ? "selected" : ""}>الأرخص</option>
              <option value="price_desc" ${this.filters.sort === "price_desc" ? "selected" : ""}>الأغلى</option>
            </select>
          </div>
          ${this.loading ? `<div style="text-align:center;padding:24px;color:#94a3b8;">⏳ جاري تحميل عروض السوق الحر...</div>` : (
            items.length ? `<div style="display:flex;flex-direction:column;gap:8px;">
              ${items.map((lst) => {
                const r = RARITY_STYLES[lst.rarity] || RARITY_STYLES.common;
                const isMine = lst.seller_uid === myUid;
                const nm = hub.getItemNameAr(lst.item_id);
                return `
                  <div style="display:flex;align-items:center;gap:10px;padding:9px;border-radius:12px;background:#0b1120;border:1px solid ${r.color}66;">
                    <img src="${hub.resolveAssetIcon(lst.item_id)}" style="width:42px;height:42px;object-fit:contain;border-radius:8px;background:#020617;padding:3px;" onerror="this.onerror=null;this.src=window.MoaathForgeHub.resolveAssetFallback('${lst.item_id}');" />
                    <div style="flex:1;min-width:0;">
                      <div style="font-size:12px;font-weight:900;color:#fff;">${nm}${lst.upgrade_level ? ` (+${lst.upgrade_level})` : ""}${lst.qty > 1 ? ` ×${lst.qty}` : ""}</div>
                      <div style="font-size:10px;color:${r.color};">${r.label} • البائع: ${String(lst.seller_name || "محارب").slice(0, 18)}</div>
                    </div>
                    <div style="text-align:left;">
                      <div style="font-size:12px;font-weight:900;color:#fde047;margin-bottom:4px;">🪙 ${Number(lst.price || 0).toLocaleString("en-US")}</div>
                      ${isMine
                        ? `<button type="button" class="ma-mkt-cancel" data-lid="${lst.listing_id}" style="padding:5px 9px;border:none;border-radius:7px;background:#dc2626;color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">إلغاء</button>`
                        : `<button type="button" class="ma-mkt-buy" data-lid="${lst.listing_id}" ${isSandbox ? "disabled" : ""} style="padding:5px 11px;border:none;border-radius:7px;background:#059669;color:#fff;font-size:10.5px;font-weight:900;cursor:pointer;">شراء</button>`}
                    </div>
                  </div>
                `;
              }).join("")}
            </div>` : `<div style="text-align:center;padding:22px;color:#94a3b8;font-size:12px;">لا توجد عروض نشطة حالياً — كن أول من يعرض خاماتك الأصلية أو أسلحتك!</div>`
          )}
        `;
      } else if (this.subtab === "sell") {
        const unitP = Math.max(1, Math.floor(Number(this.sellDraft.price || 1)));
        const q = this.sellDraft.kind === "material" ? Math.max(1, Math.floor(Number(this.sellDraft.qty || 1))) : 1;
        const gross = unitP * q;
        const hasPass = Boolean(st.has_anvil_pass || (global.ArenaApp && global.ArenaApp.profile && Number(global.ArenaApp.profile.anvilPassExpiresAt || 0) > Date.now()));
        const taxRate = hasPass ? 0.03 : 0.05;
        const saleTax = Number((gross * taxRate).toFixed(2));
        const reserveCut = Number((gross * 0.02).toFixed(2));
        const platformCut = Number(Math.max(0, saleTax - reserveCut).toFixed(2));
        const net = Number(Math.max(0, gross - saleTax).toFixed(2));

        bodyHtml = `
          <div class="ma-hub-card" style="margin-bottom:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong style="color:#fde047;font-size:12.5px;">⚖️ شروط البيع (دستور v3.2)</strong>
              <span style="font-size:10.5px;color:${elig.eligible ? "#4ade80" : "#fca5a5"};font-weight:800;">${elig.eligible ? "✅ مؤهّل للبيع" : `🔒 Lv.${elig.level}/${elig.min_level || 5} • ${elig.age_days}/${elig.min_age_days || 2} يوم`}</span>
            </div>
            <div style="font-size:10.5px;color:#94a3b8;">الإدراج مجاني (0%) • عمولة بيع موحّدة 5% (3% منصة + 2% تثبيت، أو 3% فقط لحاملي Anvil Pass) • الخامات الأصلية فقط</div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
            <button type="button" class="ma-sell-kind" data-k="weapon" style="padding:8px;border-radius:9px;border:1.5px solid ${this.sellDraft.kind === "weapon" ? "#facc15" : "#334155"};background:${this.sellDraft.kind === "weapon" ? "rgba(250,204,21,0.14)" : "#0b1120"};color:#fff;font-weight:800;font-size:11.5px;cursor:pointer;">⚔️ بيع سلاح (${ownedWpns.length})</button>
            <button type="button" class="ma-sell-kind" data-k="material" style="padding:8px;border-radius:9px;border:1.5px solid ${this.sellDraft.kind === "material" ? "#38bdf8" : "#334155"};background:${this.sellDraft.kind === "material" ? "rgba(56,189,248,0.14)" : "#0b1120"};color:#fff;font-weight:800;font-size:11.5px;cursor:pointer;">💎 بيع خامات أصلية (${sellableMats.length})</button>
          </div>

          <div class="ma-hub-card">
            ${this.sellDraft.kind === "weapon" ? (
              ownedWpns.length ? `<select id="ma-sell-item-sel" style="width:100%;padding:8px;border-radius:8px;background:#0b1120;color:#fff;border:1px solid #334155;font-size:12px;margin-bottom:8px;">
                ${ownedWpns.map((w) => `<option value="${w.instance_id}" ${w.instance_id === this.sellDraft.selectedInstId ? "selected" : ""}>${hub.getItemNameAr(w.template_id)} (+${w.upgrade_level || 0}) • متانة ${w.durability ?? 100}%</option>`).join("")}
              </select>` : `<div style="color:#fca5a5;font-size:11.5px;margin-bottom:8px;">لا تملك أسلحة قابلة للتداول حالياً.</div>`
            ) : (
              sellableMats.length ? `<select id="ma-sell-mat-sel" style="width:100%;padding:8px;border-radius:8px;background:#0b1120;color:#fff;border:1px solid #334155;font-size:12px;margin-bottom:8px;">
                ${sellableMats.map((m) => `<option value="${m.id}" ${m.id === this.sellDraft.selectedMatId ? "selected" : ""}>${m.name} (المتاح: ${m.qty})</option>`).join("")}
              </select>` : `<div style="color:#fca5a5;font-size:11.5px;margin-bottom:8px;">لا تملك خامات أصلية قابلة للبيع (اجمعها من الدخول المدفوع للأبراج).</div>`
            )}

            <div style="display:grid;grid-template-columns:${this.sellDraft.kind === "material" ? "1fr 1fr" : "1fr"};gap:8px;margin-bottom:8px;">
              ${this.sellDraft.kind === "material" ? `<div><label style="font-size:10.5px;color:#94a3b8;">الكمية:</label><input id="ma-sell-qty" type="tel" inputmode="numeric" dir="ltr" value="${q}" style="width:100%;padding:7px;border-radius:8px;background:#020617;color:#fff;border:1px solid #334155;font-size:12px;" /></div>` : ""}
              <div><label style="font-size:10.5px;color:#94a3b8;">سعر الوحدة (سبيكة):</label><input id="ma-sell-price" type="tel" inputmode="numeric" dir="ltr" value="${unitP}" style="width:100%;padding:7px;border-radius:8px;background:#020617;color:#fde047;border:1px solid #334155;font-size:12px;font-weight:800;" /></div>
            </div>

            <div style="font-size:11px;color:#cbd5e1;background:#020617;padding:8px;border-radius:8px;border:1px solid #1e293b;margin-bottom:8px;">
              <div style="display:flex;justify-content:space-between;"><span>القيمة الإجمالية للعرض:</span><b style="color:#fde047;">${gross.toLocaleString("en-US")} سبيكة</b></div>
              <div style="display:flex;justify-content:space-between;"><span>العمولة الكلية (${hasPass ? "3% Pass" : "5%"}: ${platformCut.toLocaleString("en-US")} منصة + ${reserveCut.toLocaleString("en-US")} تثبيت):</span><b style="color:#fca5a5;">- ${saleTax.toLocaleString("en-US")} سبيكة</b></div>
              <div style="display:flex;justify-content:space-between;border-top:1px solid #334155;padding-top:4px;margin-top:4px;"><span>صافي البائع عند البيع:</span><b style="color:#4ade80;">${net.toLocaleString("en-US")} سبيكة</b></div>
            </div>

            <button type="button" id="ma-sell-submit-btn" ${(!elig.eligible || isSandbox) ? "disabled" : ""} style="width:100%;padding:10px;border:none;border-radius:9px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#0b1120;font-weight:900;font-size:12.5px;cursor:pointer;">📢 عرض في السوق الحر الآن</button>
          </div>
        `;
      } else {
        const mine = this.listings.filter((l) => l && l.status === "active" && l.seller_uid === myUid);
        bodyHtml = mine.length ? `<div style="display:flex;flex-direction:column;gap:8px;">
          ${mine.map((lst) => `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:9px;border-radius:11px;background:#0b1120;border:1px solid #334155;">
              <div>
                <div style="font-size:12px;font-weight:900;color:#fff;">${hub.getItemNameAr(lst.item_id)}${lst.qty > 1 ? ` ×${lst.qty}` : ""}</div>
                <div style="font-size:11px;color:#fde047;">🪙 ${Number(lst.price || 0).toLocaleString("en-US")} سبيكة</div>
              </div>
              <button type="button" class="ma-mkt-cancel" data-lid="${lst.listing_id}" style="padding:6px 11px;border:none;border-radius:8px;background:#dc2626;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">إلغاء واسترجاع</button>
            </div>
          `).join("")}
        </div>` : `<div style="text-align:center;padding:22px;color:#94a3b8;font-size:12px;">لا توجد لديك عروض نشطة حالياً.</div>`;
      }

      host.innerHTML = `
        <div class="ma-panel" dir="rtl">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="color:#fde047;font-size:14px;">🛒 السوق الحر (P2P)</strong>
            <span style="font-size:11px;color:#4ade80;font-weight:800;">رصيدك النقدي: 🪙 ${realBal.toLocaleString("en-US")}</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px;">
            ${[["browse","🛍️ تصفّح السوق"],["sell","📢 عرض للبيع"],["mine","📦 عروضي"]].map(([k, lbl]) => `
              <button type="button" class="ma-mkt-subtab" data-st="${k}" style="padding:8px 4px;border-radius:9px;border:1.5px solid ${this.subtab === k ? "#facc15" : "#334155"};background:${this.subtab === k ? "rgba(250,204,21,0.16)" : "#0b1120"};color:${this.subtab === k ? "#fde047" : "#cbd5e1"};font-size:11px;font-weight:900;cursor:pointer;">${lbl}</button>
            `).join("")}
          </div>
          ${bodyHtml}
        </div>
      `;

      host.querySelectorAll(".ma-mkt-subtab").forEach((b) => {
        b.addEventListener("click", () => { this.subtab = b.getAttribute("data-st"); this.mount(containerId); });
      });

      const sInp = host.querySelector("#ma-mkt-search");
      if (sInp) sInp.addEventListener("input", () => { this.filters.search = sInp.value; this.mount(containerId); });
      const kSel = host.querySelector("#ma-mkt-kind");
      if (kSel) kSel.addEventListener("change", () => { this.filters.kind = kSel.value; this.mount(containerId); });
      const srtSel = host.querySelector("#ma-mkt-sort");
      if (srtSel) srtSel.addEventListener("change", () => { this.filters.sort = srtSel.value; this.mount(containerId); });

      host.querySelectorAll(".ma-sell-kind").forEach((b) => {
        b.addEventListener("click", () => { this.sellDraft.kind = b.getAttribute("data-k"); this.mount(containerId); });
      });
      const wSel = host.querySelector("#ma-sell-item-sel");
      if (wSel) wSel.addEventListener("change", () => { this.sellDraft.selectedInstId = wSel.value; });
      const mSel = host.querySelector("#ma-sell-mat-sel");
      if (mSel) mSel.addEventListener("change", () => { this.sellDraft.selectedMatId = mSel.value; });
      const qInp = host.querySelector("#ma-sell-qty");
      if (qInp) qInp.addEventListener("change", () => { this.sellDraft.qty = Math.max(1, Number(qInp.value || 1)); this.mount(containerId); });
      const pInp = host.querySelector("#ma-sell-price");
      if (pInp) pInp.addEventListener("change", () => { this.sellDraft.price = Math.max(1, Number(pInp.value || 1)); this.mount(containerId); });

      const subBtn = host.querySelector("#ma-sell-submit-btn");
      if (subBtn) {
        subBtn.addEventListener("click", async () => {
          subBtn.disabled = true;
          const isW = this.sellDraft.kind === "weapon";
          const wObj = isW ? ownedWpns.find((x) => x.instance_id === this.sellDraft.selectedInstId) : null;
          const payload = isW
            ? { item_kind: "weapon", item_id: wObj && wObj.template_id, instance_id: wObj && wObj.instance_id, price: Number(this.sellDraft.price || 1) }
            : { item_kind: "material", item_id: this.sellDraft.selectedMatId, qty: Math.max(1, Number(this.sellDraft.qty || 1)), price: Number(this.sellDraft.price || 1) };
          const res = await hub.apiPost("/api/market/list", payload, { idempotent: true });
          hub.showToast((res && (res.messageAr || (res.ok ? "✅ تم إدراج العرض في السوق الحر!" : "تعذّر إدراج العرض."))), !(res && res.ok));
          if (res && res.ok) {
            await Promise.all([hub.syncLiveData(), this.fetchListings()]);
            this.subtab = "browse";
          }
          this.mount(containerId);
        });
      }

      host.querySelectorAll(".ma-mkt-buy").forEach((b) => {
        b.addEventListener("click", async () => {
          const lid = b.getAttribute("data-lid");
          b.disabled = true;
          const res = await hub.apiPost("/api/market/buy", { listing_id: lid }, { idempotent: true });
          hub.showToast((res && (res.messageAr || (res.ok ? "✅ تم الشراء بنجاح!" : "تعذّر إتمام الشراء."))), !(res && res.ok));
          if (res && res.ok) await Promise.all([hub.syncLiveData(), this.fetchListings()]);
          this.mount(containerId);
        });
      });

      host.querySelectorAll(".ma-mkt-cancel").forEach((b) => {
        b.addEventListener("click", async () => {
          const lid = b.getAttribute("data-lid");
          b.disabled = true;
          const res = await hub.apiPost("/api/market/cancel", { listing_id: lid }, { idempotent: true });
          hub.showToast((res && (res.messageAr || (res.ok ? "✅ تم إلغاء العرض واسترجاع العنصر." : "تعذّر الإلغاء."))), !(res && res.ok));
          if (res && res.ok) await Promise.all([hub.syncLiveData(), this.fetchListings()]);
          this.mount(containerId);
        });
      });

      if (!this._initialFetched) {
        this._initialFetched = true;
        this.fetchListings().then(() => {
          if (hub.activeTab === "market") this.mount(containerId);
        });
      }
    }
  };

  global.MoaathMarketplaceUI = MarketplaceUI;
})(typeof window !== "undefined" ? window : globalThis);

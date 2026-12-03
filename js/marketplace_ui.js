// Moaath Arena — P2P Marketplace Pro UI v2.3.1
// Advanced Filters, Side-by-Side Weapon Comparison Cards, Price Slider Bounds, Live Ticker & Escrow Notices
(function (global) {
  "use strict";

  const RARITY_META_AR = {
    common:    { label: "عادي",     color: "#94a3b8", mult: 1.0 },
    uncommon:  { label: "غير شائع", color: "#4ade80", mult: 1.15 },
    rare:      { label: "نادر",     color: "#38bdf8", mult: 1.35 },
    epic:      { label: "ملحمي",    color: "#c084fc", mult: 1.65 },
    legendary: { label: "أسطوري",   color: "#facc15", mult: 2.0 },
    mythic:    { label: "خارق",     color: "#f43f5e", mult: 2.5 }
  };

  const ELEMENT_AR = {
    all: "الكل",
    none: "محايد",
    fire: "🔥 نار",
    ice: "❄️ جليد",
    lightning: "⚡ برق",
    poison: "🧪 سم",
    earth: "🪨 أرض",
    wind: "🌪️ رياح",
    water: "💧 ماء",
    nature: "🌿 طبيعة",
    light: "☀️ ضوء",
    void: "🌑 ظلام"
  };

  const MarketplaceUI = {
    subTab: "browse", // "browse" | "sell" | "mine"
    marketData: null,
    filters: {
      search: "",
      kind: "all",       // all | weapon | material
      rarity: "all",
      element: "all",
      minUpgrade: 0,
      sort: "newest"     // newest | cheapest | priciest | strongest
    },
    sellDraft: {
      kind: "weapon",    // weapon | material
      selectedWeaponInstId: "",
      selectedMatId: "",
      qty: 1,
      price: 50
    },
    compareOwnedInstId: "",

    async listMarket() {
      const res = await global.MoaathForgeHub.apiGet("/api/market/listings");
      if (res && res.ok) this.marketData = res;
      return res;
    },
    async createListing(payload) {
      return global.MoaathForgeHub.apiPost("/api/market/list", payload, { idempotent: true });
    },
    async buyListing(listingId) {
      return global.MoaathForgeHub.apiPost("/api/market/buy", { listing_id: listingId }, { idempotent: true });
    },
    async cancelListing(listingId) {
      return global.MoaathForgeHub.apiPost("/api/market/cancel", { listing_id: listingId }, { idempotent: true });
    },

    _estimateWeaponPower(templateId, upgradeLevel, substats, liveWeapons) {
      const tpl = (liveWeapons && liveWeapons[templateId]) || {};
      const rInfo = RARITY_META_AR[tpl.rarity] || RARITY_META_AR.common;
      const base = Number(tpl.basePower || tpl.power || Math.round(100 * rInfo.mult));
      const upLvl = Number(upgradeLevel || 0);
      const subBonus = Array.isArray(substats)
        ? substats.reduce((s, st) => s + Number(st.value || 0) * 3, 0)
        : 0;
      return Math.round(base * (1 + upLvl * 0.16) + subBonus);
    },

    _getPriceBounds(itemId) {
      const hub = global.MoaathForgeHub;
      const live = (hub && hub.liveCatalog) || {};
      const b = live.market_price_bounds && live.market_price_bounds[itemId];
      if (b && Number.isFinite(Number(b.min)) && Number.isFinite(Number(b.max))) {
        return { min: Math.max(1, Math.floor(b.min)), max: Math.max(2, Math.ceil(b.max)), ref: Math.round(b.ref || b.min) };
      }
      const meta = (live.materials && live.materials[itemId]) || (live.weapons && live.weapons[itemId]) || {};
      const ref = Math.max(10, Number(meta.refPrice || meta.craftGold || 50));
      return { min: Math.max(1, Math.floor(ref * 0.7)), max: Math.max(10, Math.ceil(ref * 1.1)), ref };
    },

    _getDealBadgeHtml(listing) {
      const ref = Number(listing.ref_price || 0);
      const unitPrice = listing.item_kind === "material"
        ? Number(listing.unit_price || (Number(listing.price || 0) / Math.max(1, Number(listing.qty || 1))))
        : Number(listing.price || 0);
      if (!ref || !unitPrice) return "";
      const pctDiff = Math.round(((unitPrice - ref) / ref) * 100);
      if (pctDiff <= -8) {
        return `<span style="font-size:9.5px;padding:2px 6px;border-radius:999px;background:rgba(34,197,94,0.2);border:1px solid #22c55e;color:#86efac;font-weight:900;">🔥 صفقة ${pctDiff}%</span>`;
      }
      if (pctDiff <= 3) {
        return `<span style="font-size:9.5px;padding:2px 6px;border-radius:999px;background:rgba(56,189,248,0.16);border:1px solid #38bdf8;color:#7dd3fc;font-weight:800;">سعر عادل</span>`;
      }
      return "";
    },

    openPurchaseConfirmModal(listing) {
      const hub = global.MoaathForgeHub;
      const w = (hub.playerState && hub.playerState.wallet) || {};
      const realBal = Number(w.withdrawable_balance || 0);
      const cost = Number(listing.price || 0);
      const after = Number((realBal - cost).toFixed(2));
      const canAfford = realBal >= cost;
      const isSandbox = Boolean(hub.playerState && hub.playerState.is_sandbox);

      const card = hub.showModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="color:#fde047;font-size:15px;">🛒 تأكيد الشراء من السوق</strong>
          <button type="button" id="ma-buy-close" style="padding:4px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#fff;cursor:pointer;">✕</button>
        </div>

        <div style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:12px;background:#0b1120;border:1px solid #334155;margin-bottom:10px;">
          <img src="${hub.resolveAssetIcon(listing.item_id)}" style="width:52px;height:52px;object-fit:contain;" />
          <div>
            <div style="font-size:13.5px;font-weight:900;color:#fff;">
              ${hub.getItemNameAr(listing.item_id)} ${listing.item_kind === "weapon" ? `(+${Number(listing.upgrade_level || (listing.weapon_snapshot && listing.weapon_snapshot.upgrade_level) || 0)})` : `×${listing.qty || 1}`}
            </div>
            <div style="font-size:11px;color:#94a3b8;margin-top:2px;">البائع: ${listing.seller_name || "مغامر"}</div>
          </div>
        </div>

        <div style="background:#0b1120;border:1px solid #1e293b;border-radius:11px;padding:10px;font-size:12px;margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:5px;">
            <span style="color:#94a3b8;">رصيدك الحقيقي القابل للتداول:</span>
            <b style="color:#fde047;">🪙 ${realBal.toLocaleString("en-US")} عملة</b>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:5px;">
            <span style="color:#94a3b8;">سعر الصفقة:</span>
            <b style="color:#f87171;">- ${cost.toLocaleString("en-US")} عملة</b>
          </div>
          <div style="display:flex;justify-content:space-between;padding-top:6px;border-top:1px solid #1e293b;">
            <span style="color:#cbd5e1;">الرصيد المتبقي بعد الشراء:</span>
            <b style="color:${canAfford ? "#4ade80" : "#ef4444"};">${canAfford ? after.toLocaleString("en-US") + " عملة" : "غير كافٍ"}</b>
          </div>
        </div>

        <div style="font-size:10.5px;color:#94a3b8;margin-bottom:10px;line-height:1.5;">
          🛡️ الشراء في سوق اللاعبين يتم من <b>الرصيد الحقيقي فقط</b> (لا يُقبل رصيد التجربة لحماية اقتصاد اللاعبين).
        </div>

        ${isSandbox ? `<div style="padding:7px;border-radius:8px;background:rgba(220,38,38,0.2);border:1px solid #ef4444;color:#fca5a5;font-size:11px;margin-bottom:8px;text-align:center;">حساب التجربة معزول عن الشراء في السوق الحقيقي.</div>` : ""}

        <div style="display:flex;gap:8px;">
          <button type="button" id="ma-buy-confirm" ${(!canAfford || isSandbox) ? "disabled" : ""} style="flex:1;padding:10px;border:none;border-radius:9px;background:${(canAfford && !isSandbox) ? "linear-gradient(135deg,#059669,#16a34a)" : "#334155"};color:#fff;font-weight:900;font-size:13px;cursor:pointer;">✓ تأكيد الشراء الآن</button>
          <button type="button" id="ma-buy-cancel" style="padding:10px 14px;border:1px solid #64748b;border-radius:9px;background:transparent;color:#cbd5e1;font-weight:700;cursor:pointer;">إلغاء</button>
        </div>
      `);

      card.querySelector("#ma-buy-close").addEventListener("click", () => hub.closeModal());
      card.querySelector("#ma-buy-cancel").addEventListener("click", () => hub.closeModal());
      const okBtn = card.querySelector("#ma-buy-confirm");
      if (okBtn && canAfford && !isSandbox) {
        okBtn.addEventListener("click", async () => {
          okBtn.disabled = true;
          okBtn.textContent = "⏳ جاري إتمام الصفقة...";
          const res = await this.buyListing(listing.listing_id);
          hub.closeModal();
          if (global.MoaathForgeVfxSfx) {
            res && res.ok ? global.MoaathForgeVfxSfx.playSuccess() : global.MoaathForgeVfxSfx.playFail();
          }
          hub.showToast((res && res.messageAr) || (res && res.ok ? "🎉 تم الشراء ونقل العنصر لحقيبتك بنجاح!" : "تعذّر إتمام الشراء."), !(res && res.ok));
          await hub.syncLiveData();
          await this.listMarket();
          hub.renderTab("market");
        });
      }
    },

    openWeaponCompareModal(listing) {
      const hub = global.MoaathForgeHub;
      const liveWeapons = (hub.liveCatalog && hub.liveCatalog.weapons) || {};
      const ownedWeapons = Object.values((hub.playerState && hub.playerState.inventory && hub.playerState.inventory.weapons) || {});

      // Default comparison weapon: player's strongest owned weapon
      if (!this.compareOwnedInstId || !ownedWeapons.some((w) => w.instance_id === this.compareOwnedInstId)) {
        const sorted = ownedWeapons.slice().sort((a, b) => {
          const pa = this._estimateWeaponPower(a.template_id, a.upgrade_level, a.substats, liveWeapons);
          const pb = this._estimateWeaponPower(b.template_id, b.upgrade_level, b.substats, liveWeapons);
          return pb - pa;
        });
        this.compareOwnedInstId = sorted[0] ? sorted[0].instance_id : "";
      }

      const myWpn = ownedWeapons.find((w) => w.instance_id === this.compareOwnedInstId) || null;
      const mktSnap = listing.weapon_snapshot || {};
      const mktLvl = Number(listing.upgrade_level ?? mktSnap.upgrade_level ?? 0);
      const mktDur = Number(listing.durability ?? mktSnap.durability ?? 100);
      const mktSubs = Array.isArray(mktSnap.substats) ? mktSnap.substats : [];
      const mktPower = this._estimateWeaponPower(listing.item_id, mktLvl, mktSubs, liveWeapons);
      const mktRarity = RARITY_META_AR[listing.rarity] || RARITY_META_AR.common;

      const myLvl = myWpn ? Number(myWpn.upgrade_level || 0) : 0;
      const myDur = myWpn ? Number(myWpn.durability ?? 100) : 0;
      const mySubs = myWpn && Array.isArray(myWpn.substats) ? myWpn.substats : [];
      const myPower = myWpn ? this._estimateWeaponPower(myWpn.template_id, myLvl, mySubs, liveWeapons) : 0;
      const myRarity = myWpn ? (RARITY_META_AR[myWpn.rarity] || RARITY_META_AR.common) : RARITY_META_AR.common;

      const diffPill = (delta, suffix = "") => {
        if (!myWpn) return "";
        if (delta > 0) return `<span style="color:#4ade80;font-weight:900;font-size:10.5px;">▲ +${delta}${suffix}</span>`;
        if (delta < 0) return `<span style="color:#f87171;font-weight:900;font-size:10.5px;">▼ ${delta}${suffix}</span>`;
        return `<span style="color:#94a3b8;font-size:10px;">= متعادل</span>`;
      };

      const pickerHtml = ownedWeapons.length > 1 ? `
        <div style="margin-bottom:9px;">
          <div style="font-size:10.5px;color:#94a3b8;margin-bottom:4px;">اختر سلاحك للمقارنة معه:</div>
          <div style="display:flex;gap:5px;overflow-x:auto;padding-bottom:4px;">
            ${ownedWeapons.map((ow) => {
              const sel = ow.instance_id === this.compareOwnedInstId;
              return `
                <button type="button" class="ma-cmp-pick" data-inst="${ow.instance_id}" style="flex:0 0 auto;display:flex;align-items:center;gap:4px;padding:4px 8px;border-radius:8px;border:1px solid ${sel ? "#facc15" : "#334155"};background:${sel ? "rgba(250,204,21,0.16)" : "#0b1120"};color:#fff;font-size:10.5px;cursor:pointer;">
                  <img src="${hub.resolveAssetIcon(ow.template_id)}" style="width:18px;height:18px;object-fit:contain;" />
                  <span>${hub.getItemNameAr(ow.template_id)} (+${ow.upgrade_level || 0})</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      ` : "";

      const renderSubstats = (subs) => subs.length
        ? subs.map((s) => `<div style="font-size:10px;color:#bae6fd;background:#1e293b;border-radius:6px;padding:2px 6px;margin-top:3px;">${s.ar}: +${s.value}${s.unit || ""}</div>`).join("")
        : `<div style="font-size:10px;color:#64748b;margin-top:3px;">بدون خواص إضافية</div>`;

      const isMine = (hub.playerState && hub.playerState.uid) === listing.seller_uid;

      const card = hub.showModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;">
          <strong style="color:#fde047;font-size:15px;">⚖️ بطاقة مقارنة الأسلحة</strong>
          <button type="button" id="ma-cmp-close" style="padding:4px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#fff;cursor:pointer;">✕</button>
        </div>

        ${pickerHtml}

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
          <!-- Left: Marketplace Weapon -->
          <div style="background:linear-gradient(160deg, rgba(245,158,11,0.14), #0b1120);border:1.5px solid ${mktRarity.color};border-radius:12px;padding:9px;text-align:center;">
            <div style="font-size:10px;color:#fde047;font-weight:800;margin-bottom:4px;">🏪 السلاح المعروض</div>
            <img src="${hub.resolveAssetIcon(listing.item_id)}" style="width:62px;height:62px;object-fit:contain;" />
            <div style="font-size:12px;font-weight:900;color:#fff;margin-top:4px;">${hub.getItemNameAr(listing.item_id)}</div>
            <div style="font-size:10.5px;color:${mktRarity.color};font-weight:800;">${mktRarity.label} • ${ELEMENT_AR[listing.element] || "محايد"}</div>

            <div style="margin-top:7px;padding:6px;border-radius:8px;background:#020617;text-align:right;font-size:11px;">
              <div style="display:flex;justify-content:space-between;"><span>⚡ القوة:</span><b>${mktPower}</b></div>
              <div style="text-align:left;">${diffPill(mktPower - myPower)}</div>
              <div style="display:flex;justify-content:space-between;margin-top:4px;"><span>⚒️ التطوير:</span><b>+${mktLvl}</b></div>
              <div style="text-align:left;">${diffPill(mktLvl - myLvl)}</div>
              <div style="display:flex;justify-content:space-between;margin-top:4px;"><span>🛡️ المتانة:</span><b>${mktDur}%</b></div>
            </div>
            <div style="margin-top:6px;">${renderSubstats(mktSubs)}</div>
          </div>

          <!-- Right: Player's Owned Weapon -->
          <div style="background:#0b1120;border:1.5px solid ${myWpn ? myRarity.color : "#334155"};border-radius:12px;padding:9px;text-align:center;">
            <div style="font-size:10px;color:#7dd3fc;font-weight:800;margin-bottom:4px;">🎒 سلاحك الحالي</div>
            ${myWpn ? `
              <img src="${hub.resolveAssetIcon(myWpn.template_id)}" style="width:62px;height:62px;object-fit:contain;" />
              <div style="font-size:12px;font-weight:900;color:#fff;margin-top:4px;">${hub.getItemNameAr(myWpn.template_id)}</div>
              <div style="font-size:10.5px;color:${myRarity.color};font-weight:800;">${myRarity.label} • ${ELEMENT_AR[myWpn.element] || "محايد"}</div>

              <div style="margin-top:7px;padding:6px;border-radius:8px;background:#020617;text-align:right;font-size:11px;">
                <div style="display:flex;justify-content:space-between;"><span>⚡ القوة:</span><b>${myPower}</b></div>
                <div style="font-size:10px;color:#64748b;text-align:left;">المرجع</div>
                <div style="display:flex;justify-content:space-between;margin-top:4px;"><span>⚒️ التطوير:</span><b>+${myLvl}</b></div>
                <div style="font-size:10px;color:#64748b;text-align:left;">المرجع</div>
                <div style="display:flex;justify-content:space-between;margin-top:4px;"><span>🛡️ المتانة:</span><b>${myDur}%</b></div>
              </div>
              <div style="margin-top:6px;">${renderSubstats(mySubs)}</div>
            ` : `<div style="padding:36px 8px;color:#64748b;font-size:11.5px;">لا تملك سلاحاً للمقارنة</div>`}
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:10px;background:#0b1120;border:1px solid #f59e0b55;margin-bottom:10px;">
          <span style="font-size:12px;color:#cbd5e1;">السعر في السوق: <b style="color:#fde047;font-size:13.5px;">🪙 ${Number(listing.price || 0).toLocaleString("en-US")} عملة</b></span>
          ${this._getDealBadgeHtml(listing)}
        </div>

        ${isMine
          ? `<button type="button" id="ma-cmp-done" style="width:100%;padding:10px;border:none;border-radius:9px;background:#334155;color:#fff;font-weight:800;cursor:pointer;">هذا عرضك الخاص — إغلاق</button>`
          : `<button type="button" id="ma-cmp-buy-now" style="width:100%;padding:10px;border:none;border-radius:9px;background:linear-gradient(135deg,#059669,#16a34a);color:#fff;font-weight:900;font-size:13px;cursor:pointer;">🛒 شراء هذا السلاح الآن (${Number(listing.price || 0).toLocaleString("en-US")} عملة)</button>`}
      `);

      card.querySelector("#ma-cmp-close").addEventListener("click", () => hub.closeModal());
      const doneBtn = card.querySelector("#ma-cmp-done");
      if (doneBtn) doneBtn.addEventListener("click", () => hub.closeModal());
      const buyNowBtn = card.querySelector("#ma-cmp-buy-now");
      if (buyNowBtn) buyNowBtn.addEventListener("click", () => this.openPurchaseConfirmModal(listing));
      card.querySelectorAll(".ma-cmp-pick").forEach((b) => {
        b.addEventListener("click", () => {
          this.compareOwnedInstId = b.getAttribute("data-inst");
          this.openWeaponCompareModal(listing);
        });
      });
    },

    _renderBrowseTab(hub) {
      const liveWeapons = (hub.liveCatalog && hub.liveCatalog.weapons) || {};
      const myUid = (hub.playerState && hub.playerState.uid) || "";
      const allListings = (this.marketData && this.marketData.listings) || [];
      const recentSales = (this.marketData && this.marketData.recent_sales) || [];

      const q = this.filters.search.trim().toLowerCase();
      let filtered = allListings.filter((item) => {
        if (this.filters.kind !== "all" && item.item_kind !== this.filters.kind) return false;
        if (this.filters.rarity !== "all" && item.rarity !== this.filters.rarity) return false;
        if (this.filters.element !== "all" && (item.element || "none") !== this.filters.element) return false;
        const upLvl = Number(item.upgrade_level ?? (item.weapon_snapshot && item.weapon_snapshot.upgrade_level) ?? 0);
        if (this.filters.minUpgrade > 0 && (item.item_kind !== "weapon" || upLvl < this.filters.minUpgrade)) return false;
        if (q) {
          const nameAr = hub.getItemNameAr(item.item_id).toLowerCase();
          if (!nameAr.includes(q) && !String(item.item_id || "").toLowerCase().includes(q)) return false;
        }
        return true;
      });

      filtered = filtered.slice().sort((a, b) => {
        if (this.filters.sort === "cheapest") return Number(a.price || 0) - Number(b.price || 0);
        if (this.filters.sort === "priciest") return Number(b.price || 0) - Number(a.price || 0);
        if (this.filters.sort === "strongest") {
          const pa = a.item_kind === "weapon" ? this._estimateWeaponPower(a.item_id, a.upgrade_level ?? (a.weapon_snapshot && a.weapon_snapshot.upgrade_level), a.weapon_snapshot && a.weapon_snapshot.substats, liveWeapons) : 0;
          const pb = b.item_kind === "weapon" ? this._estimateWeaponPower(b.item_id, b.upgrade_level ?? (b.weapon_snapshot && b.weapon_snapshot.upgrade_level), b.weapon_snapshot && b.weapon_snapshot.substats, liveWeapons) : 0;
          return pb - pa;
        }
        return Number(b.created_at || 0) - Number(a.created_at || 0);
      });

      const tickerHtml = recentSales.length ? `
        <div style="background:#0b1120;border:1px solid #1e293b;border-radius:10px;padding:7px 9px;margin-bottom:9px;">
          <div style="font-size:10px;color:#38bdf8;font-weight:800;margin-bottom:4px;">📈 آخر الصفقات المنفّذة في السوق:</div>
          <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;">
            ${recentSales.slice(0, 8).map((s) => `
              <span style="flex:0 0 auto;font-size:10px;padding:3px 8px;border-radius:999px;background:#131c31;border:1px solid #334155;color:#e2e8f0;">
                ${hub.getItemNameAr(s.item_id)} ${s.item_kind === "weapon" ? `+${s.upgrade_level}` : `×${s.qty}`} — <b style="color:#4ade80;">${s.price} 🪙</b>
              </span>
            `).join("")}
          </div>
        </div>
      ` : "";

      const listHtml = filtered.length ? filtered.map((item) => {
        const isMine = myUid && item.seller_uid === myUid;
        const rMeta = RARITY_META_AR[item.rarity] || RARITY_META_AR.common;
        const isWpn = item.item_kind === "weapon";
        const upLvl = Number(item.upgrade_level ?? (item.weapon_snapshot && item.weapon_snapshot.upgrade_level) ?? 0);
        const dur = Number(item.durability ?? (item.weapon_snapshot && item.weapon_snapshot.durability) ?? 100);
        const subs = (item.weapon_snapshot && Array.isArray(item.weapon_snapshot.substats)) ? item.weapon_snapshot.substats : [];
        const power = isWpn ? this._estimateWeaponPower(item.item_id, upLvl, subs, liveWeapons) : 0;
        return `
          <div style="background:#0b1120;border:1.5px solid ${isMine ? "#f59e0b" : rMeta.color + "88"};border-radius:12px;padding:10px;margin-bottom:8px;">
            <div style="display:flex;gap:10px;align-items:center;">
              <div style="width:54px;height:54px;flex-shrink:0;border-radius:10px;background:#131c31;border:1px solid ${rMeta.color}66;display:flex;align-items:center;justify-content:center;">
                <img src="${hub.resolveAssetIcon(item.item_id)}" style="width:46px;height:46px;object-fit:contain;" onerror="this.src='assets/forge/mat_scrap.webp'" />
              </div>
              <div style="flex:1;min-width:0;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                  <strong style="font-size:12.5px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                    ${hub.getItemNameAr(item.item_id)} ${isWpn ? `<span style="color:#fde047;">+${upLvl}</span>` : `<span style="color:#7dd3fc;">×${item.qty || 1}</span>`}
                  </strong>
                  ${this._getDealBadgeHtml(item)}
                </div>
                <div style="font-size:10.5px;color:${rMeta.color};margin-top:2px;">
                  ${rMeta.label} ${isWpn ? `• ${ELEMENT_AR[item.element] || "محايد"} • ⚡ قوة ${power} • متانة ${dur}%` : "• خامة أصلية"}
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">
                  <span style="font-size:12.5px;font-weight:900;color:#fde047;">🪙 ${Number(item.price || 0).toLocaleString("en-US")} عملة</span>
                  <span style="font-size:10px;color:#94a3b8;">${isMine ? "✨ عرضك" : `البائع: ${item.seller_name || "مغامر"}`}</span>
                </div>
              </div>
            </div>

            ${subs.length ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;">${subs.map((s) => `<span style="font-size:9.5px;padding:2px 6px;border-radius:6px;background:#131c31;color:#bae6fd;">${s.ar} +${s.value}${s.unit || ""}</span>`).join("")}</div>` : ""}

            <div style="display:flex;gap:6px;margin-top:8px;">
              ${isWpn ? `<button type="button" class="ma-mkt-cmp-btn" data-lid="${item.listing_id}" style="flex:1;padding:7px;border:1px solid #38bdf8;border-radius:8px;background:rgba(56,189,248,0.14);color:#bae6fd;font-size:11.5px;font-weight:800;cursor:pointer;">⚖️ مقارنة بسلاحي</button>` : ""}
              ${isMine
                ? `<button type="button" class="ma-mkt-cancel-btn" data-lid="${item.listing_id}" style="flex:1;padding:7px;border:none;border-radius:8px;background:#dc2626;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">🚫 إلغاء العرض</button>`
                : `<button type="button" class="ma-mkt-buy-btn" data-lid="${item.listing_id}" style="flex:1;padding:7px;border:none;border-radius:8px;background:linear-gradient(135deg,#059669,#16a34a);color:#fff;font-size:11.5px;font-weight:900;cursor:pointer;">🛒 شراء (${Number(item.price || 0).toLocaleString("en-US")})</button>`}
            </div>
          </div>
        `;
      }).join("") : `
        <div style="padding:20px 12px;text-align:center;background:#0b1120;border:1px dashed #475569;border-radius:12px;">
          <div style="font-size:24px;margin-bottom:6px;">🏪</div>
          <div style="font-size:13px;font-weight:800;color:#e2e8f0;margin-bottom:4px;">${allListings.length ? "لا توجد نتائج مطابقة للفلاتر المختارة" : "السوق هادئ الآن — لا توجد عروض نشطة"}</div>
          <div style="font-size:11px;color:#94a3b8;margin-bottom:10px;">كن أول مغامر يعرض أسلحته المطوّرة أو خاماته الأصلية للبيع!</div>
          <button type="button" id="ma-empty-go-sell" style="padding:8px 16px;border:none;border-radius:8px;background:#d97706;color:#fff;font-weight:900;font-size:12px;cursor:pointer;">📤 اعرض عنصراً للبيع الآن</button>
        </div>
      `;

      return `
        ${tickerHtml}
        <div class="ma-hub-card" style="padding:10px;margin-bottom:10px;">
          <div style="display:flex;gap:6px;margin-bottom:7px;">
            <input id="ma-mkt-search" type="text" value="${this.filters.search.replace(/"/g, "&quot;")}" placeholder="🔍 ابحث باسم السلاح أو الخامة..." style="flex:1;padding:8px 10px;border-radius:8px;border:1px solid #334155;background:#0b1120;color:#fff;font-size:12px;" />
            <button type="button" id="ma-mkt-refresh" style="padding:8px 11px;border:none;border-radius:8px;background:#2563eb;color:#fff;font-weight:800;font-size:12px;cursor:pointer;">🔄</button>
          </div>

          <div style="display:flex;gap:5px;margin-bottom:7px;">
            ${[["all", "الكل"], ["weapon", "⚔️ أسلحة"], ["material", "💎 خامات"]].map(([k, lbl]) => `
              <button type="button" class="ma-mkt-kind-btn" data-k="${k}" style="flex:1;padding:6px;border-radius:8px;border:1px solid ${this.filters.kind === k ? "#facc15" : "#334155"};background:${this.filters.kind === k ? "rgba(250,204,21,0.16)" : "#0b1120"};color:${this.filters.kind === k ? "#fde047" : "#cbd5e1"};font-size:11px;font-weight:800;cursor:pointer;">${lbl}</button>
            `).join("")}
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;">
            <select id="ma-mkt-rarity" style="padding:6px;border-radius:7px;border:1px solid #334155;background:#0b1120;color:#fff;font-size:11px;">
              <option value="all" ${this.filters.rarity === "all" ? "selected" : ""}>الندرة: الكل</option>
              ${Object.entries(RARITY_META_AR).map(([k, v]) => `<option value="${k}" ${this.filters.rarity === k ? "selected" : ""}>${v.label}</option>`).join("")}
            </select>
            <select id="ma-mkt-elem" style="padding:6px;border-radius:7px;border:1px solid #334155;background:#0b1120;color:#fff;font-size:11px;">
              ${Object.entries(ELEMENT_AR).map(([k, v]) => `<option value="${k}" ${this.filters.element === k ? "selected" : ""}>${k === "all" ? "العنصر: الكل" : v}</option>`).join("")}
            </select>
            <select id="ma-mkt-sort" style="padding:6px;border-radius:7px;border:1px solid #334155;background:#0b1120;color:#fff;font-size:11px;">
              <option value="newest" ${this.filters.sort === "newest" ? "selected" : ""}>الأحدث</option>
              <option value="cheapest" ${this.filters.sort === "cheapest" ? "selected" : ""}>الأرخص سعراً</option>
              <option value="priciest" ${this.filters.sort === "priciest" ? "selected" : ""}>الأعلى سعراً</option>
              <option value="strongest" ${this.filters.sort === "strongest" ? "selected" : ""}>الأقوى قتالاً</option>
            </select>
          </div>
        </div>

        <div style="font-size:11px;color:#94a3b8;margin-bottom:6px;">النتائج المعروضة: <b style="color:#fff;">${filtered.length}</b> عرض نشط</div>
        ${listHtml}
      `;
    },

    _renderSellTab(hub) {
      const st = hub.playerState || {};
      const elig = st.seller_eligibility || { eligible: false, level: 1, min_level: 15, age_days: 0, min_age_days: 7 };
      const isSandbox = Boolean(st.is_sandbox);
      const ownedWeapons = Object.values((st.inventory && st.inventory.weapons) || {}).filter((w) => w && !w.locked_in_market && !w.is_test_item && !w.soulbound && !w.starter_grant);
      const myMats = (st.inventory && st.inventory.materials) || {};
      const liveMats = (hub.liveCatalog && hub.liveCatalog.materials) || {};
      const sellableMats = Object.entries(myMats)
        .filter(([mId, b]) => Number((b && b.standard) || 0) > 0 && !mId.startsWith("bp_mythic_"))
        .map(([mId, b]) => ({ id: mId, qty: Number(b.standard || 0), meta: liveMats[mId] || {} }));

      if (this.sellDraft.kind === "weapon" && !ownedWeapons.length && sellableMats.length) {
        this.sellDraft.kind = "material";
      }
      if (this.sellDraft.kind === "weapon" && ownedWeapons.length && !ownedWeapons.some((w) => w.instance_id === this.sellDraft.selectedWeaponInstId)) {
        this.sellDraft.selectedWeaponInstId = ownedWeapons[0].instance_id;
        const b = this._getPriceBounds(ownedWeapons[0].template_id);
        this.sellDraft.price = b.ref;
      }
      if (this.sellDraft.kind === "material" && sellableMats.length && !sellableMats.some((m) => m.id === this.sellDraft.selectedMatId)) {
        this.sellDraft.selectedMatId = sellableMats[0].id;
        this.sellDraft.qty = 1;
        const b = this._getPriceBounds(sellableMats[0].id);
        this.sellDraft.price = b.ref;
      }

      const activeItemId = this.sellDraft.kind === "weapon"
        ? (ownedWeapons.find((w) => w.instance_id === this.sellDraft.selectedWeaponInstId) || {}).template_id
        : this.sellDraft.selectedMatId;

      const bounds = activeItemId ? this._getPriceBounds(activeItemId) : { min: 10, max: 100, ref: 50 };
      const unitPrice = Math.max(bounds.min, Math.min(bounds.max, Math.round(Number(this.sellDraft.price || bounds.ref))));
      this.sellDraft.price = unitPrice;
      const qty = this.sellDraft.kind === "material" ? Math.max(1, Math.floor(Number(this.sellDraft.qty || 1))) : 1;
      const totalGross = unitPrice * qty;
      const listingFee = Math.max(1, Math.ceil(unitPrice * 0.02));
      const saleTax = Number((totalGross * 0.08).toFixed(2));
      const netProfit = Number((totalGross - saleTax).toFixed(2));

      const lvlPct = Math.min(100, Math.round((Number(elig.level || 0) / Math.max(1, Number(elig.min_level || 15))) * 100));
      const agePct = Math.min(100, Math.round((Number(elig.age_days || 0) / Math.max(1, Number(elig.min_age_days || 7))) * 100));

      const eligCard = `
        <div class="ma-hub-card" style="border-color:${elig.eligible ? "#22c55e" : "#f59e0b"};margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="font-size:12.5px;color:${elig.eligible ? "#4ade80" : "#fde047"};">${elig.eligible ? "✅ حسابك مؤهل للبيع في السوق" : "🛡️ شروط أهلية البائع"}</strong>
            <span style="font-size:10.5px;color:#94a3b8;">رسوم إدراج 2% • ضريبة بيع 8%</span>
          </div>
          ${!elig.eligible ? `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11px;">
              <div>
                <div style="display:flex;justify-content:space-between;color:#cbd5e1;"><span>المستوى</span><b>${elig.level}/${elig.min_level}</b></div>
                <div style="height:5px;background:#1e293b;border-radius:999px;overflow:hidden;margin-top:3px;"><div style="width:${lvlPct}%;height:100%;background:#38bdf8;"></div></div>
              </div>
              <div>
                <div style="display:flex;justify-content:space-between;color:#cbd5e1;"><span>عمر الحساب</span><b>${elig.age_days}/${elig.min_age_days} يوم</b></div>
                <div style="height:5px;background:#1e293b;border-radius:999px;overflow:hidden;margin-top:3px;"><div style="width:${agePct}%;height:100%;background:#f59e0b;"></div></div>
              </div>
            </div>
          ` : ""}
        </div>
      `;

      const itemPickerHtml = this.sellDraft.kind === "weapon"
        ? (ownedWeapons.length ? `
            <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:8px;">
              ${ownedWeapons.map((ow) => {
                const sel = ow.instance_id === this.sellDraft.selectedWeaponInstId;
                return `
                  <button type="button" class="ma-sell-wpn-pick" data-inst="${ow.instance_id}" data-tpl="${ow.template_id}" style="flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:6px 9px;border-radius:10px;border:1.5px solid ${sel ? "#facc15" : "#334155"};background:${sel ? "rgba(250,204,21,0.14)" : "#0b1120"};color:#fff;cursor:pointer;">
                    <img src="${hub.resolveAssetIcon(ow.template_id)}" style="width:28px;height:28px;object-fit:contain;" />
                    <div style="text-align:right;font-size:11px;">
                      <div style="font-weight:800;">${hub.getItemNameAr(ow.template_id)} +${ow.upgrade_level || 0}</div>
                      <div style="font-size:10px;color:#94a3b8;">متانة ${ow.durability ?? 100}%</div>
                    </div>
                  </button>
                `;
              }).join("")}
            </div>
          ` : `<div style="padding:10px;color:#94a3b8;font-size:12px;text-align:center;">لا توجد أسلحة قابلة للتداول حالياً — فقط الأسلحة المصنوعة 100% من خامات أصلية (بدون خامات التذاكر المجانية) يمكن عرضها في السوق لحماية الاقتصاد.</div>`)
        : (sellableMats.length ? `
            <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:8px;">
              ${sellableMats.map((m) => {
                const sel = m.id === this.sellDraft.selectedMatId;
                return `
                  <button type="button" class="ma-sell-mat-pick" data-mid="${m.id}" style="flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:6px 9px;border-radius:10px;border:1.5px solid ${sel ? "#facc15" : "#334155"};background:${sel ? "rgba(250,204,21,0.14)" : "#0b1120"};color:#fff;cursor:pointer;">
                    <img src="${hub.resolveAssetIcon(m.id)}" style="width:26px;height:26px;object-fit:contain;" />
                    <div style="text-align:right;font-size:11px;">
                      <div style="font-weight:800;">${m.meta.ar || m.id}</div>
                      <div style="font-size:10px;color:#86efac;">أصلي: ${m.qty}</div>
                    </div>
                  </button>
                `;
              }).join("")}
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;font-size:12px;">
              <span style="color:#cbd5e1;">الكمية المراد عرضها:</span>
              <input id="ma-sell-qty" type="number" min="1" max="${(sellableMats.find((m) => m.id === this.sellDraft.selectedMatId) || { qty: 1 }).qty}" value="${qty}" style="width:90px;padding:6px;border-radius:7px;border:1px solid #334155;background:#0b1120;color:#fff;text-align:center;" />
            </div>
          ` : `<div style="padding:10px;color:#94a3b8;font-size:12px;text-align:center;">لا تملك خامات أصلية (Standard) حالياً — استخرج غنائم من الدخول المدفوع للأبراج.</div>`);

      return `
        ${eligCard}
        ${isSandbox ? `<div style="padding:8px;border-radius:9px;background:rgba(217,119,6,0.2);border:1px solid #f59e0b;color:#fde047;font-size:11.5px;margin-bottom:10px;">🧪 حساب التجربة معزول عن الإدراج في سوق اللاعبين الحقيقي.</div>` : ""}

        <div class="ma-hub-card">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px;">
            <button type="button" class="ma-sell-kind" data-k="weapon" style="padding:8px;border-radius:9px;border:1.5px solid ${this.sellDraft.kind === "weapon" ? "#facc15" : "#334155"};background:${this.sellDraft.kind === "weapon" ? "rgba(250,204,21,0.16)" : "#0b1120"};color:#fff;font-size:12px;font-weight:800;cursor:pointer;">⚔️ بيع سلاح (${ownedWeapons.length})</button>
            <button type="button" class="ma-sell-kind" data-k="material" style="padding:8px;border-radius:9px;border:1.5px solid ${this.sellDraft.kind === "material" ? "#facc15" : "#334155"};background:${this.sellDraft.kind === "material" ? "rgba(250,204,21,0.16)" : "#0b1120"};color:#fff;font-size:12px;font-weight:800;cursor:pointer;">💎 بيع خامة أصلية (${sellableMats.length})</button>
          </div>

          ${itemPickerHtml}

          ${activeItemId ? `
            <div style="background:#0b1120;border:1px solid #1e293b;border-radius:10px;padding:10px;margin-top:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;margin-bottom:5px;">
                <span style="color:#cbd5e1;">السعر العادل (${this.sellDraft.kind === "material" ? "للقطعة" : "للسلاح"}):</span>
                <b style="color:#fde047;">${unitPrice.toLocaleString("en-US")} عملة <small style="color:#94a3b8;">(${bounds.min} – ${bounds.max})</small></b>
              </div>
              <input id="ma-sell-slider" type="range" min="${bounds.min}" max="${bounds.max}" value="${unitPrice}" style="width:100%;accent-color:#f59e0b;margin-bottom:6px;" />

              <div style="font-size:11px;color:#94a3b8;display:flex;flex-direction:column;gap:3px;border-top:1px solid #1e293b;padding-top:6px;">
                <div style="display:flex;justify-content:space-between;"><span>رسوم الإدراج الفورية (2%):</span><b style="color:#fca5a5;">${listingFee} عملة</b></div>
                <div style="display:flex;justify-content:space-between;"><span>ضريبة السوق عند البيع (8%):</span><b style="color:#fca5a5;">${saleTax} عملة</b></div>
                <div style="display:flex;justify-content:space-between;color:#4ade80;font-size:12px;"><span>صافي الربح الذي سيصلك:</span><b>+${netProfit.toLocaleString("en-US")} عملة</b></div>
              </div>

              ${totalGross >= 500 ? `<div style="margin-top:6px;font-size:10.5px;color:#7dd3fc;">🔒 الصفقات ≥ 500 عملة تُحفظ في الضمان الأمني (Escrow) لمدة 48 ساعة لحماية الطرفين.</div>` : ""}

              <button type="button" id="ma-sell-submit-btn" ${(!elig.eligible || isSandbox) ? "disabled" : ""} style="width:100%;margin-top:9px;padding:10px;border:none;border-radius:9px;background:${(elig.eligible && !isSandbox) ? "linear-gradient(135deg,#f59e0b,#d97706)" : "#334155"};color:${(elig.eligible && !isSandbox) ? "#0f172a" : "#94a3b8"};font-weight:900;font-size:13px;cursor:pointer;">
                📤 نشر العرض في السوق الآن (${totalGross.toLocaleString("en-US")} عملة)
              </button>
            </div>
          ` : ""}
        </div>
      `;
    },

    _renderMyListingsTab(hub) {
      const myUid = (hub.playerState && hub.playerState.uid) || "";
      const all = (this.marketData && this.marketData.listings) || [];
      const mine = all.filter((l) => l && myUid && l.seller_uid === myUid);

      if (!mine.length) {
        return `
          <div style="padding:20px;text-align:center;background:#0b1120;border:1px dashed #475569;border-radius:12px;color:#94a3b8;font-size:12.5px;">
            ليس لديك أي عروض نشطة حالياً في السوق.
          </div>
        `;
      }

      return mine.map((item) => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px;margin-bottom:8px;background:#0b1120;border:1.5px solid #f59e0b88;border-radius:11px;">
          <div style="display:flex;align-items:center;gap:9px;">
            <img src="${hub.resolveAssetIcon(item.item_id)}" style="width:42px;height:42px;object-fit:contain;" />
            <div>
              <div style="font-size:12.5px;font-weight:800;color:#fff;">
                ${hub.getItemNameAr(item.item_id)} ${item.item_kind === "weapon" ? `(+${Number(item.upgrade_level ?? (item.weapon_snapshot && item.weapon_snapshot.upgrade_level) ?? 0)})` : `×${item.qty || 1}`}
              </div>
              <div style="font-size:11px;color:#fde047;">🪙 ${Number(item.price || 0).toLocaleString("en-US")} عملة</div>
            </div>
          </div>
          <button type="button" class="ma-mkt-cancel-btn" data-lid="${item.listing_id}" style="padding:7px 11px;border:none;border-radius:8px;background:#dc2626;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">🚫 إلغاء واسترجاع</button>
        </div>
      `).join("");
    },

    mount(containerId) {
      const host = document.getElementById(containerId);
      const hub = global.MoaathForgeHub;
      if (!host || !hub) return;

      const myUid = (hub.playerState && hub.playerState.uid) || "";
      const myCount = ((this.marketData && this.marketData.listings) || []).filter((l) => l && myUid && l.seller_uid === myUid).length;

      let bodyHtml = "";
      if (this.subTab === "browse") bodyHtml = this._renderBrowseTab(hub);
      else if (this.subTab === "sell") bodyHtml = this._renderSellTab(hub);
      else bodyHtml = this._renderMyListingsTab(hub);

      host.innerHTML = `
        <div class="ma-panel" dir="rtl">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px;">
            ${[
              ["browse", "🏪 تصفّح السوق"],
              ["sell", "📤 اعرض للبيع"],
              ["mine", `📋 عروضي (${myCount})`]
            ].map(([k, lbl]) => `
              <button type="button" class="ma-mkt-subtab" data-st="${k}" style="padding:8px 4px;border-radius:10px;border:1.5px solid ${this.subTab === k ? "#38bdf8" : "#334155"};background:${this.subTab === k ? "linear-gradient(135deg,#0284c7,#1d4ed8)" : "#0b1120"};color:${this.subTab === k ? "#fff" : "#cbd5e1"};font-size:11.5px;font-weight:800;cursor:pointer;">${lbl}</button>
            `).join("")}
          </div>
          ${bodyHtml}
        </div>
      `;

      // Sub-tab switching
      host.querySelectorAll(".ma-mkt-subtab").forEach((b) => {
        b.addEventListener("click", () => {
          this.subTab = b.getAttribute("data-st");
          this.mount(containerId);
        });
      });

      const goSellBtn = host.querySelector("#ma-empty-go-sell");
      if (goSellBtn) goSellBtn.addEventListener("click", () => { this.subTab = "sell"; this.mount(containerId); });

      // Browse controls
      const srch = host.querySelector("#ma-mkt-search");
      if (srch) {
        srch.addEventListener("input", () => {
          this.filters.search = srch.value;
          const pos = srch.selectionStart;
          this.mount(containerId);
          const next = host.querySelector("#ma-mkt-search");
          if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (_) {} }
        });
      }
      const refBtn = host.querySelector("#ma-mkt-refresh");
      if (refBtn) {
        refBtn.addEventListener("click", async () => {
          refBtn.disabled = true;
          await this.listMarket();
          this.mount(containerId);
        });
      }
      host.querySelectorAll(".ma-mkt-kind-btn").forEach((b) => {
        b.addEventListener("click", () => { this.filters.kind = b.getAttribute("data-k"); this.mount(containerId); });
      });
      const rSel = host.querySelector("#ma-mkt-rarity");
      if (rSel) rSel.addEventListener("change", () => { this.filters.rarity = rSel.value; this.mount(containerId); });
      const eSel = host.querySelector("#ma-mkt-elem");
      if (eSel) eSel.addEventListener("change", () => { this.filters.element = eSel.value; this.mount(containerId); });
      const sSel = host.querySelector("#ma-mkt-sort");
      if (sSel) sSel.addEventListener("change", () => { this.filters.sort = sSel.value; this.mount(containerId); });

      const findListing = (lid) => ((this.marketData && this.marketData.listings) || []).find((x) => x && x.listing_id === lid);

      host.querySelectorAll(".ma-mkt-cmp-btn").forEach((b) => {
        b.addEventListener("click", () => {
          const lst = findListing(b.getAttribute("data-lid"));
          if (lst) this.openWeaponCompareModal(lst);
        });
      });

      host.querySelectorAll(".ma-mkt-buy-btn").forEach((b) => {
        b.addEventListener("click", () => {
          const lst = findListing(b.getAttribute("data-lid"));
          if (lst) this.openPurchaseConfirmModal(lst);
        });
      });

      host.querySelectorAll(".ma-mkt-cancel-btn").forEach((b) => {
        b.addEventListener("click", async () => {
          b.disabled = true;
          const res = await this.cancelListing(b.getAttribute("data-lid"));
          hub.showToast((res && res.messageAr) || (res && res.ok ? "تم إلغاء العرض واسترجاع العنصر لحقيبتك!" : "تعذّر إلغاء العرض."), !(res && res.ok));
          await hub.syncLiveData();
          await this.listMarket();
          this.mount(containerId);
        });
      });

      // Sell tab controls
      host.querySelectorAll(".ma-sell-kind").forEach((b) => {
        b.addEventListener("click", () => { this.sellDraft.kind = b.getAttribute("data-k"); this.mount(containerId); });
      });
      host.querySelectorAll(".ma-sell-wpn-pick").forEach((b) => {
        b.addEventListener("click", () => {
          this.sellDraft.selectedWeaponInstId = b.getAttribute("data-inst");
          this.sellDraft.price = this._getPriceBounds(b.getAttribute("data-tpl")).ref;
          this.mount(containerId);
        });
      });
      host.querySelectorAll(".ma-sell-mat-pick").forEach((b) => {
        b.addEventListener("click", () => {
          const mid = b.getAttribute("data-mid");
          this.sellDraft.selectedMatId = mid;
          this.sellDraft.qty = 1;
          this.sellDraft.price = this._getPriceBounds(mid).ref;
          this.mount(containerId);
        });
      });
      const qtyInp = host.querySelector("#ma-sell-qty");
      if (qtyInp) qtyInp.addEventListener("change", () => { this.sellDraft.qty = Math.max(1, Math.floor(Number(qtyInp.value || 1))); this.mount(containerId); });
      const sld = host.querySelector("#ma-sell-slider");
      if (sld) sld.addEventListener("change", () => { this.sellDraft.price = Number(sld.value || 1); this.mount(containerId); });

      const subBtn = host.querySelector("#ma-sell-submit-btn");
      if (subBtn) {
        subBtn.addEventListener("click", async () => {
          subBtn.disabled = true;
          subBtn.textContent = "⏳ جاري نشر العرض...";
          let payload;
          if (this.sellDraft.kind === "weapon") {
            const owned = (hub.playerState && hub.playerState.inventory && hub.playerState.inventory.weapons) || {};
            const w = owned[this.sellDraft.selectedWeaponInstId];
            if (!w) return;
            payload = { item_kind: "weapon", item_id: w.template_id, instance_id: w.instance_id, price: this.sellDraft.price };
          } else {
            payload = { item_kind: "material", item_id: this.sellDraft.selectedMatId, qty: this.sellDraft.qty, price: this.sellDraft.price };
          }
          const res = await this.createListing(payload);
          hub.showToast((res && res.messageAr) || (res && res.ok ? "🎉 تم نشر عرضك في سوق اللاعبين بنجاح!" : "تعذّر نشر العرض."), !(res && res.ok));
          if (res && res.ok) {
            await hub.syncLiveData();
            await this.listMarket();
            this.subTab = "mine";
          }
          this.mount(containerId);
        });
      }

      // Auto-fetch fresh listings if not yet loaded
      if (!this.marketData) {
        this.listMarket().then((d) => {
          if (d && d.ok && hub.activeTab === "market") this.mount(containerId);
        }).catch(() => {});
      }
    }
  };

  global.MoaathMarketplaceUI = MarketplaceUI;
})(typeof window !== "undefined" ? window : globalThis);

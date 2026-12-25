// Infinite Evolution v4.9.2 — Sovereign Fusion Lab Chamber UI (9:16 Polished)
import { bus } from '../core/event_bus.js';
import { IE_REGISTRY } from '../config/registry.js';
import { MYTHIC_FUSION_RECIPES, FUSION_REFUND_RATE, isItemEligibleForReq, computeFusionRefund, getMythicShardsBalance } from '../config/fusion_catalog.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';
import { haptics } from '../core/haptics.js';

const fmt = (n) => Number(n || 0).toLocaleString('en-US');

export class FusionLabUI {
  constructor() {
    this.root = null;
    this.recipeId = MYTHIC_FUSION_RECIPES[0].id;
    this.selectedIds = [];
    this.onDone = null;
    this.isFusing = false;
    window.addEventListener('ie:open-fusion-lab', (ev) => this.open(ev?.detail?.recipeId || null, ev?.detail?.onDone || null));
  }

  _ensureEl() {
    if (this.root) return this.root;
    const el = document.createElement('div');
    el.id = 'fusion-lab-modal';
    el.style.cssText = 'position:fixed;inset:0;z-index:950;display:none;flex-direction:column;background:#060914;color:#f8fafc;font-family:Cairo,system-ui,sans-serif;overflow:hidden;';
    document.body.appendChild(el);
    this.root = el;
    return el;
  }

  open(initialRecipeOrOutputId = null, onDone = null) {
    this.onDone = onDone;
    if (initialRecipeOrOutputId) {
      const found = MYTHIC_FUSION_RECIPES.find((r) => r.id === initialRecipeOrOutputId || r.outputId === initialRecipeOrOutputId);
      if (found) this.recipeId = found.id;
    }
    this._syncAutoSelection();
    this._ensureEl().style.display = 'flex';
    this.render();
  }

  close() {
    if (this.root) this.root.style.display = 'none';
    this.onDone?.();
  }

  _getRecipe() {
    return MYTHIC_FUSION_RECIPES.find((r) => r.id === this.recipeId) || MYTHIC_FUSION_RECIPES[0];
  }

  _getEligibleForSlot(slotIdx) {
    const rec = this._getRecipe();
    const req = rec.slotsReq[slotIdx];
    const p = api.player;
    const usedElsewhere = new Set(this.selectedIds.filter((id, idx) => idx !== slotIdx && id));
    return Object.entries(p?.owned || {})
      .filter(([id, own]) => {
        if (usedElsewhere.has(id)) return false;
        const def = IE_REGISTRY.items.get(id);
        return isItemEligibleForReq(def, own, req);
      })
      .map(([id, own]) => ({ id, own, def: IE_REGISTRY.items.get(id) }));
  }

  _syncAutoSelection() {
    const rec = this._getRecipe();
    const nextSel = [];
    const used = new Set();
    for (let i = 0; i < rec.slotsReq.length; i++) {
      const pool = this._getEligibleForSlot(i).filter((x) => !used.has(x.id));
      if (pool.length) {
        nextSel[i] = pool[0].id;
        used.add(pool[0].id);
      } else {
        nextSel[i] = null;
      }
    }
    this.selectedIds = nextSel;
  }

  render() {
    const el = this._ensureEl();
    const isAr = (localStorage.getItem('ie_lang') || 'ar') !== 'en';
    const rec = this._getRecipe();
    const outItem = IE_REGISTRY.items.get(rec.outputId);
    const p = api.player || {};
    const alreadyOwned = Boolean(p.owned?.[rec.outputId]);
    const shardsHave = getMythicShardsBalance(p);
    const coinsHave = Math.floor(Number(p.coins || 0));
    const activeIds = this.selectedIds.filter(Boolean);
    const refund80 = computeFusionRefund(p.owned, activeIds);
    const allSlotsReady = rec.slotsReq.every((_, idx) => Boolean(this.selectedIds[idx]));
    const canFuse = !alreadyOwned && !this.isFusing && allSlotsReady && coinsHave >= rec.costCoins && shardsHave >= rec.shardsRequired;
    const leftDef = this.selectedIds[0] ? IE_REGISTRY.items.get(this.selectedIds[0]) : null;
    const rightDef = this.selectedIds[1] ? IE_REGISTRY.items.get(this.selectedIds[1]) : null;

    el.innerHTML = `
      <div style="position:relative;flex:1;display:flex;flex-direction:column;overflow:hidden;background:url('assets/ui/fusion/fusion_chamber_bg.webp') center top/cover no-repeat #070b18;">
        <div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:linear-gradient(180deg,rgba(5,8,18,0.92),rgba(5,8,18,0.28));">
          <div style="display:flex;gap:8px;font-size:12px;font-weight:800;">
            <span style="background:rgba(15,23,42,0.85);border:1px solid rgba(250,204,21,0.4);padding:4px 9px;border-radius:999px;color:#fde047;">🪙 ${fmt(coinsHave)}</span>
            <span style="background:rgba(15,23,42,0.85);border:1px solid rgba(192,132,252,0.45);padding:4px 9px;border-radius:999px;color:#e9d5ff;">🔮 ${fmt(shardsHave)}</span>
          </div>
          <div style="text-align:center;">
            <div style="font-size:16px;font-weight:900;color:#facc15;text-shadow:0 0 12px rgba(250,204,21,0.55);">${isAr ? 'مختبر الصهر' : 'Fusion Lab'}</div>
            <div style="font-size:10px;font-weight:800;color:#c084fc;">${isAr ? 'الفئة السيادية • ' : 'SOVEREIGN • '}${isAr ? rec.gradeLabelAr : rec.gradeLabelEn}</div>
          </div>
          <button id="btn-close-fusion" style="width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,0.22);background:rgba(15,23,42,0.88);color:#fff;font-weight:900;cursor:pointer;">✕</button>
        </div>

        <!-- مساحة المفاعل والمنصات الثلاث (المنصتان الجانبيتان + الهولوغرام المركزي الدائري الناعم) -->
        <div style="position:relative;z-index:2;flex:0 0 36%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:8px;">
          ${leftDef ? `
            <div style="position:absolute;left:9%;bottom:36%;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,rgba(168,85,247,0.34),transparent 72%);border:1px solid rgba(192,132,252,0.55);box-shadow:0 0 14px rgba(168,85,247,0.65);">
              <img src="${leftDef.asset}" alt="" style="width:50px;height:50px;object-fit:contain;border-radius:50%;-webkit-mask-image:radial-gradient(circle,#000 56%,transparent 76%);mask-image:radial-gradient(circle,#000 56%,transparent 76%);" />
            </div>
          ` : ''}
          ${rightDef ? `
            <div style="position:absolute;right:9%;bottom:36%;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,rgba(56,189,248,0.34),transparent 72%);border:1px solid rgba(56,189,248,0.55);box-shadow:0 0 14px rgba(56,189,248,0.65);">
              <img src="${rightDef.asset}" alt="" style="width:50px;height:50px;object-fit:contain;border-radius:50%;-webkit-mask-image:radial-gradient(circle,#000 56%,transparent 76%);mask-image:radial-gradient(circle,#000 56%,transparent 76%);" />
            </div>
          ` : ''}
          <div id="fl-holo-stage" style="position:relative;width:142px;height:142px;display:flex;align-items:center;justify-content:center;">
            <img src="${outItem?.asset || ''}" alt="" style="width:130px;height:130px;object-fit:contain;border-radius:50%;-webkit-mask-image:radial-gradient(circle,#000 52%,transparent 74%);mask-image:radial-gradient(circle,#000 52%,transparent 74%);filter:drop-shadow(0 0 18px rgba(192,132,252,0.92));opacity:${(allSlotsReady || alreadyOwned) ? '1' : '0.74'};transition:transform .35s ease,filter .35s ease;" />
          </div>
          <div style="margin-top:0;padding:3px 12px;border-radius:999px;background:rgba(7,12,26,0.86);border:1px solid rgba(250,204,21,0.5);font-size:12.5px;font-weight:900;color:#fef08a;">
            ${outItem ? (isAr ? outItem.nameAr : outItem.nameEn) : rec.outputId} ${alreadyOwned ? (isAr ? '• مملوكة ✓' : '• OWNED ✓') : ''}
          </div>
          <div style="font-size:10.5px;color:#bae6fd;margin-top:2px;text-align:center;padding:0 12px;text-shadow:0 1px 4px #000;">
            ${isAr ? rec.perkAr : rec.perkEn}
          </div>
        </div>

        <div style="position:relative;z-index:2;flex:1;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(180deg,rgba(9,13,28,0.93),rgba(5,8,18,0.98));border-top:1.5px solid rgba(192,132,252,0.45);padding:10px 12px 12px;gap:7px;overflow-y:auto;">
          <div id="fl-rec-strip" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scroll-behavior:smooth;">
            ${MYTHIC_FUSION_RECIPES.map((r) => {
              const oIt = IE_REGISTRY.items.get(r.outputId);
              const act = r.id === rec.id;
              const isOwn = Boolean(p.owned?.[r.outputId]);
              return `
                <button class="fl-rec-btn ${act ? 'is-active' : ''}" data-rid="${r.id}" style="flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:10px;border:1.5px solid ${act ? '#facc15' : (isOwn ? '#4ade80' : 'rgba(148,163,184,0.22)')};background:${act ? 'rgba(126,34,206,0.42)' : 'rgba(15,23,42,0.82)'};color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">
                  <img src="${oIt?.asset || ''}" style="width:24px;height:24px;object-fit:contain;border-radius:4px;" />
                  <span>${oIt ? (isAr ? oIt.nameAr : oIt.nameEn) : r.outputId}${isOwn ? ' ✓' : ''}</span>
                </button>
              `;
            }).join('')}
          </div>

          <div style="display:flex;flex-direction:column;gap:6px;">
            ${rec.slotsReq.map((req, idx) => {
              const selId = this.selectedIds[idx];
              const selDef = selId ? IE_REGISTRY.items.get(selId) : null;
              const selOwn = selId ? p.owned?.[selId] : null;
              const pool = this._getEligibleForSlot(idx);
              const subTxt = selDef
                ? (`Lv.${selOwn?.level || 1}` + (pool.length > 1 ? ` • ${isAr ? 'اضغط للتبديل' : 'Tap to switch'} (${pool.length})` : ''))
                : (isAr ? req.labelAr : req.labelEn);
              return `
                <div class="fl-slot-card" data-sidx="${idx}" style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-radius:10px;background:rgba(15,23,42,0.88);border:1px solid ${selDef ? 'rgba(56,189,248,0.58)' : 'rgba(248,113,113,0.45)'};cursor:${pool.length > 1 ? 'pointer' : 'default'};">
                  <div style="display:flex;align-items:center;gap:8px;">
                    ${selDef ? `<img src="${selDef.asset}" style="width:34px;height:34px;object-fit:contain;border-radius:6px;background:#090e1a;" />` : `<span style="width:34px;height:34px;display:grid;place-items:center;border-radius:6px;background:rgba(30,41,59,0.9);color:#94a3b8;">➕</span>`}
                    <div>
                      <div style="font-size:11.5px;font-weight:800;color:#f8fafc;">${selDef ? (isAr ? selDef.nameAr : selDef.nameEn) : (isAr ? req.labelAr : req.labelEn)}</div>
                      <div style="font-size:10px;color:#94a3b8;">${subTxt}</div>
                    </div>
                  </div>
                  <span style="font-size:10.5px;font-weight:900;color:${selDef ? '#4ade80' : '#f87171'};">${selDef ? (isAr ? '✓ جاهز' : '✓ Ready') : (isAr ? 'غير متوفر' : 'Missing')}</span>
                </div>
              `;
            }).join('')}
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-radius:9px;background:linear-gradient(90deg,rgba(250,204,21,0.14),rgba(217,119,6,0.24));border:1px solid rgba(250,204,21,0.45);font-size:11px;">
            <span style="font-weight:800;color:#fde047;">♻️ ${isAr ? `استرداد ${Math.round(FUSION_REFUND_RATE * 100)}% من عملات الترقية` : `Refund ${Math.round(FUSION_REFUND_RATE * 100)}% Upgrade Coins`}</span>
            <strong style="color:#4ade80;" dir="ltr">+${fmt(refund80)}</strong>
          </div>

          <div style="font-size:10px;color:#c4b5fd;text-align:center;opacity:0.92;">
            🔮 ${isAr ? 'تُكسب الشظايا السيادية من هزيمة الزعماء (+3) واللانهائي (+4) والغارات (+6) وصناديق البطاقات' : 'Earn Mythic Shards from Bosses (+3), Endless Bosses (+4), Raids (+6) & Crates'}
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <div style="font-size:11px;line-height:1.45;">
              <div>🔮 <strong style="color:${shardsHave >= rec.shardsRequired ? '#4ade80' : '#f87171'};" dir="ltr">${fmt(shardsHave)} / ${fmt(rec.shardsRequired)}</strong></div>
              <div>🪙 <strong style="color:${coinsHave >= rec.costCoins ? '#fde047' : '#f87171'};" dir="ltr">${fmt(coinsHave)} / ${fmt(rec.costCoins)}</strong></div>
            </div>
            <button id="btn-execute-fusion" ${canFuse ? '' : 'disabled'} style="flex:1;padding:11px 16px;border-radius:11px;border:none;font-weight:900;font-size:14px;cursor:${canFuse ? 'pointer' : 'not-allowed'};background:${alreadyOwned ? '#166534' : (canFuse ? 'linear-gradient(135deg,#facc15,#ea580c)' : '#334155')};color:${alreadyOwned ? '#dcfce7' : (canFuse ? '#090d16' : '#94a3b8')};">
              ${alreadyOwned ? (isAr ? 'مملوكة بالفعل ✓' : 'ALREADY OWNED ✓') : (isAr ? 'ابدأ الصهر' : 'FUSE NOW')}
            </button>
          </div>
          <div id="fl-msg" style="min-height:14px;font-size:11.5px;font-weight:800;text-align:center;color:#4ade80;"></div>
        </div>
      </div>
    `;

    requestAnimationFrame(() => {
      el.querySelector('.fl-rec-btn.is-active')?.scrollIntoView({ inline: 'center', block: 'nearest' });
    });

    el.querySelector('#btn-close-fusion')?.addEventListener('click', () => { audio.playClick(); this.close(); });
    el.querySelectorAll('.fl-rec-btn').forEach((b) => {
      b.addEventListener('click', () => {
        audio.playClick();
        this.recipeId = b.dataset.rid;
        this._syncAutoSelection();
        this.render();
      });
    });
    el.querySelectorAll('.fl-slot-card').forEach((card) => {
      card.addEventListener('click', () => {
        const sidx = Number(card.dataset.sidx);
        const pool = this._getEligibleForSlot(sidx);
        if (pool.length <= 1) return;
        audio.playClick();
        const curIdx = pool.findIndex((x) => x.id === this.selectedIds[sidx]);
        this.selectedIds[sidx] = pool[(curIdx + 1) % pool.length].id;
        this.render();
      });
    });
    el.querySelector('#btn-execute-fusion')?.addEventListener('click', async () => {
      if (!canFuse) return;
      this.isFusing = true;
      const msgEl = el.querySelector('#fl-msg');
      const stage = el.querySelector('#fl-holo-stage img');
      try {
        if (stage) { stage.style.transform = 'scale(1.26)'; stage.style.filter = 'brightness(2.2) drop-shadow(0 0 28px #facc15)'; }
        if (msgEl) msgEl.textContent = isAr ? '⚡ جاري الصهر الكوني...' : '⚡ Fusing...';
        const res = await api.fuseMythicRecipe(rec.id, this.selectedIds.filter(Boolean));
        audio.playUpgrade();
        haptics.success();
        bus.emit('player:updated', res.player);
        this.isFusing = false;
        this._syncAutoSelection();
        this.render();
        const m2 = el.querySelector('#fl-msg');
        if (m2) m2.textContent = isAr ? `✔ تم الصهر والتجهيز! استرداد +${fmt(res.refundCoins || 0)} عملة` : `✔ Fused & Equipped! Refunded +${fmt(res.refundCoins || 0)}`;
      } catch (err) {
        this.isFusing = false;
        if (msgEl) { msgEl.style.color = '#f87171'; msgEl.textContent = err.message; }
      }
    });
  }
}

export const fusionLabUI = new FusionLabUI();

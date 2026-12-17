/**
 * Infinite Evolution — AAA 2-Column Loot Crate Shop (Pure SYP Direct Pricing)
 */
import { t, localizeName } from '../config/i18n.js';
import { IE_REGISTRY } from '../config/registry.js';
import { BUILD_META } from '../config/build_meta.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';
import { computeBonusCardStats } from '../config/meta_d2.js';
import { d2MetaUI } from './d2_meta_ui.js';

const PACK_ART = {
  pack_starter: 'assets/pickups/pk_coin.webp',
  pack_driver: 'assets/pickups/pk_crate_std.webp',
  pack_pro: 'assets/pickups/pk_crate_std.webp',
  pack_elite: 'assets/pickups/pk_crate_vip.webp',
  pack_legend: 'assets/pickups/pk_crate_leg.webp'
};

export class ShopUI {
  constructor() {
    this.root = document.getElementById('tab-shop');
    this.shamModal = document.getElementById('modal-sham-cash');
  }

  render() {
    if (!this.root) return;
    const p = api.player;
    const packs = IE_REGISTRY.coinPacks || [];
    const isDirect = BUILD_META.flavor !== 'play';

    const packsHtml = packs.map((pk) => {
      const art = PACK_ART[pk.id] || 'assets/pickups/pk_crate_std.webp';
      const isLegend = pk.id === 'pack_legend';
      const isPopular = pk.id === 'pack_pro' || pk.id === 'pack_elite';
      const ribbon = isLegend ? t('shopBestTag') : (pk.id === 'pack_elite' ? t('shopPopularTag') : '');

      return `
        <div class="shop-crate-card ${isLegend ? 'legend-span' : ''} ${isPopular ? 'popular' : ''}">
          ${ribbon ? `<span class="shop-ribbon ${isLegend ? 'gold-rib' : ''}">${ribbon}</span>` : ''}
          ${pk.bonusPct > 0 ? `<span class="bonus-pill" dir="ltr">+${pk.bonusPct}%</span>` : ''}
          <div class="crate-art-wrap">
            <img src="${art}" alt="${localizeName(pk)}" />
          </div>
          <div class="crate-name">${localizeName(pk)}</div>
          <div class="crate-amount gold"><span dir="ltr">+${pk.coins.toLocaleString('en-US')}</span> ${t('coinUnit')}</div>
          <button class="btn-3d btn-3d-gold" style="width:100%" data-pack="${pk.id}">
            ${Number(pk.syp).toLocaleString('en-US')} ${t('sypUnit')}
          </button>
        </div>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="panel-header">
        <h2>${t('shopTitle')}</h2>
        <p class="panel-sub">${t('shopSub')}</p>
      </div>

      <div id="shop-toast" class="form-msg"></div>

      <div class="shop-instant-card" style="border-color:rgba(250,204,21,0.45)">
        <div class="instant-head">
          <img src="assets/pickups/pk_crate_leg.webp" alt="Crates" />
          <div>
            <h3>🎁 ${t('crates3DTitle')}</h3>
            <p class="panel-sub">${t('albumTitle')}: <strong class="gold" dir="ltr">${computeBonusCardStats(p?.bonusCards).ownedCount}/30</strong></p>
          </div>
        </div>
        <div class="dock-actions-row" style="margin-top:10px">
          <button class="btn-3d btn-3d-gold" id="btn-shop-open-crates">🎁 ${t('openCrates3D')}</button>
          <button class="btn-3d btn-3d-cyan" id="btn-shop-open-album">🃏 ${t('albumTitle')}</button>
          <button class="btn-3d btn-3d-purple" id="btn-shop-open-cos">🎨 ${t('cosmeticsTitle')}</button>
        </div>
      </div>

      <div class="shop-instant-card shop-energy-card">
        <div class="instant-head">
          <div class="shop-energy-icon">⚡</div>
          <div>
            <h3>${t('energyModalTitle')} (<span dir="ltr">${api.getEnergyState().energy}/${api.getEnergyState().maxFree}</span>)</h3>
            <p class="panel-sub">${t('energyRuleDesc')}</p>
            <div class="cyan" style="font-size:11.5px;font-weight:800">${t('chapterLabel')} ${api.getEnergyState().pricing.chapter} • ${t('energyDailyBuys')}: <strong dir="ltr">${api.getEnergyState().purchasesToday}</strong></div>
          </div>
        </div>
        <div class="dock-actions-row" style="margin-top:10px">
          <button class="btn-3d btn-3d-gold" id="btn-shop-en-1">${t('energyBuy1')} (<span dir="ltr">${api.getEnergyState().pricing.price1.toLocaleString('en-US')}</span>)</button>
          <button class="btn-3d btn-3d-purple" id="btn-shop-en-5">${t('energyBuy5')} (<span dir="ltr">${api.getEnergyState().pricing.price5.toLocaleString('en-US')}</span>)</button>
        </div>
      </div>

      <div class="shop-instant-card">
        <div class="instant-head">
          <img src="assets/pickups/pk_instant_charge.webp" alt="Instant Charge" />
          <div>
            <h3>${t('shopInstantTitle')}</h3>
            <p class="panel-sub">${t('shopInstantDesc')}</p>
            <div class="cyan" style="font-size:12px;font-weight:800">${t('owned')}: <strong dir="ltr">${p.instantCharges || 0}</strong></div>
          </div>
        </div>
        <div class="dock-actions-row" style="margin-top:10px">
          <button class="btn-3d btn-3d-cyan" id="btn-buy-ic-1">${t('buy1Charge')}</button>
          <button class="btn-3d btn-3d-gold" id="btn-buy-ic-10">${document.documentElement.lang === 'en' ? '10 Charges - 500 Coins' : '10 \u0623\u062f\u0648\u0627\u062a \u2022 500 \u0639\u0645\u0644\u0629'}</button>
        </div>
      </div>

      ${isDirect ? `
        <div class="shop-section-title">${t('shopPacksTitle')}</div>
        <div class="shop-crate-grid">${packsHtml}</div>
      ` : ''}
    `;

    const showToast = (msg, ok = false) => {
      const el = document.getElementById('shop-toast');
      if (el) { el.className = `form-msg ${ok ? 'ok' : 'err'}`; el.textContent = msg; }
    };

    document.getElementById('btn-shop-open-crates')?.addEventListener('click', () => d2MetaUI.openCrateSelector());
    document.getElementById('btn-shop-open-album')?.addEventListener('click', () => d2MetaUI.openAlbumModal());
    document.getElementById('btn-shop-open-cos')?.addEventListener('click', () => d2MetaUI.openCosmeticsModal());
    document.getElementById('btn-shop-en-1')?.addEventListener('click', async () => {
      try { await api.buyEnergy(1); audio.playUpgrade(); showToast(t('energyAddedOk'), true); this.render(); }
      catch (err) { showToast(err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message); }
    });
    document.getElementById('btn-shop-en-5')?.addEventListener('click', async () => {
      try { await api.buyEnergy(5); audio.playUpgrade(); showToast(t('energyAddedOk'), true); this.render(); }
      catch (err) { showToast(err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message); }
    });

    document.getElementById('btn-buy-ic-1')?.addEventListener('click', async () => {
      try {
        await api.buyInstantCharge(1);
        audio.playUpgrade();
        showToast('✓ +1', true);
        this.render();
      } catch (err) {
        showToast(err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message);
      }
    });

    document.getElementById('btn-buy-ic-10')?.addEventListener('click', async () => {
      try {
        await api.buyInstantCharge(10);
        audio.playUpgrade();
        showToast('\u2713 +10', true);
        this.render();
      } catch (err) {
        showToast(err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message);
      }
    });

    this.root.querySelectorAll('[data-pack]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playClick();
        const pk = packs.find((x) => x.id === btn.dataset.pack);
        if (pk) {
          this.openShamCashModal({
            kind: 'coins', targetId: pk.id,
            label: `${localizeName(pk)} (+${pk.coins.toLocaleString('en-US')} ${t('coinUnit')})`,
            usd: pk.usd, syp: pk.syp
          });
        }
      });
    });
  }

  openShamCashModal(order) {
    if (!this.shamModal || !order) return;
    const wallet = IE_REGISTRY.liveConfig?.sham_cash_wallet || {
      name: 'معاذ العلي', id: 'da3e13cd8a2ef2af282445e148df9599', whatsapp: '963965461504'
    };
    document.getElementById('sham-title').textContent = t('shamModalTitle');
    document.getElementById('sham-item-summary').innerHTML = `
      <strong>${order.label}</strong>
      <div class="gold" style="font-size:18px;font-weight:900;margin-top:4px">${Number(order.syp).toLocaleString('en-US')} ${t('sypUnit')}</div>
    `;
    document.getElementById('sham-wallet-name').textContent = `${t('shamWalletOwner')}: ${wallet.name}`;
    document.getElementById('sham-wallet-id').textContent = wallet.id;
    document.getElementById('input-sham-ref').placeholder = t('shamRefPlaceholder');
    document.getElementById('input-sham-ref').value = '';
    document.getElementById('sham-msg').textContent = '';

    const copyBtn = document.getElementById('btn-sham-copy');
    copyBtn.textContent = t('shamCopyWallet');
    copyBtn.onclick = async () => {
      try { await navigator.clipboard.writeText(wallet.id); } catch { /* ignore */ }
      copyBtn.textContent = t('refCopied');
      audio.playCoin();
    };

    const submitBtn = document.getElementById('btn-sham-submit');
    submitBtn.textContent = t('shamSubmitBtn');
    submitBtn.onclick = async () => {
      const refVal = document.getElementById('input-sham-ref').value.trim();
      const res = await api.submitShamReceipt({
        kind: order.kind, targetId: order.targetId,
        amountUsd: order.usd, amountSyp: order.syp, senderRef: refVal
      });
      document.getElementById('sham-msg').className = 'form-msg ok';
      document.getElementById('sham-msg').textContent = t('shamSentOk');
      audio.playUpgrade();

      const waMsg = `\u0637\u0644\u0628 \u0634\u062d\u0646 \u0639\u0645\u0644\u0627\u062a \u2014 \u062a\u0637\u0648\u0631 \u0644\u0627\u0646\u0647\u0627\u0626\u064a\n\u0627\u0644\u0644\u0627\u0639\u0628: ${api.player?.displayName || ''}\n\u0627\u0644\u0645\u0639\u0631\u0651\u0641: ${api.player?.uid || ''}\n\u0643\u0648\u062f \u0627\u0644\u0644\u0627\u0639\u0628: ${api.player?.referralCode || '-'}\n\u0627\u0644\u0628\u0627\u0642\u0629: ${order.label}\n\u0627\u0644\u0645\u0628\u0644\u063a \u0627\u0644\u0645\u0633\u062f\u0651\u062f: ${Number(order.syp).toLocaleString('en-US')} \u0644.\u0633\n\u0631\u0642\u0645 \u0627\u0644\u0637\u0644\u0628 (txId): ${res.txId || '-'}\n\u0631\u0642\u0645 \u0627\u0644\u062d\u0648\u0627\u0644\u0629 \u0641\u064a \u0634\u0627\u0645 \u0643\u0627\u0634: ${refVal || '-'}`;
      window.open(`https://wa.me/${wallet.whatsapp || '963965461504'}?text=${encodeURIComponent(waMsg)}`, '_blank', 'noopener');
    };

    document.getElementById('btn-sham-close').textContent = t('close');
    document.getElementById('btn-sham-close').onclick = () => this.shamModal.classList.add('hidden');
    this.shamModal.classList.remove('hidden');
  }
}

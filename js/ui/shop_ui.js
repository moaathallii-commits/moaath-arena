/**
 * Infinite Evolution — Unified Shop (5 Coin Packs + Instant Charge + Sham Cash Direct Flow)
 */
import { t, localizeName } from '../config/i18n.js';
import { IE_REGISTRY } from '../config/registry.js';
import { BUILD_META } from '../config/build_meta.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';

export class ShopUI {
  constructor() {
    this.root = document.getElementById('tab-shop');
    this.shamModal = document.getElementById('modal-sham-cash');
    this.pendingOrder = null;
  }

  render() {
    if (!this.root) return;
    const p = api.player;
    const packs = IE_REGISTRY.coinPacks || [];
    const isDirect = BUILD_META.flavor !== 'play';

    const packsHtml = packs.map((pk) => `
      <div class="shop-pack-card ${pk.bonusPct >= 17 ? 'featured' : ''}">
        <div class="pack-left">
          <img src="assets/pickups/pk_coin.webp" alt="Coins" />
          <div>
            <strong>${localizeName(pk)}</strong>
            <div class="pack-coins gold" dir="ltr">+${pk.coins.toLocaleString()} ${t('coinUnit')}</div>
          </div>
        </div>
        <div class="pack-right">
          ${pk.bonusPct > 0 ? `<span class="bonus-pill" dir="ltr">+${pk.bonusPct}%</span>` : ''}
          <button class="btn-gold-sm" data-pack="${pk.id}">
            ${Number(pk.syp).toLocaleString()} ${t('sypUnit')}
          </button>
        </div>
      </div>
    `).join('');

    this.root.innerHTML = `
      <div class="panel-header">
        <h2>${t('shopTitle')}</h2>
        <p class="panel-sub">${t('shopSub')}</p>
      </div>

      <div id="shop-toast" class="form-msg"></div>

      <div class="shop-card">
        <div class="instant-head">
          <img src="assets/pickups/pk_instant_charge.webp" alt="Instant Charge" />
          <div>
            <h3>${t('shopInstantTitle')}</h3>
            <p class="panel-sub">${t('shopInstantDesc')}</p>
            <div class="cyan">${t('owned')}: <strong>${p.instantCharges || 0}</strong></div>
          </div>
        </div>
        <div class="gear-btn-row" style="margin-top:10px">
          <button class="btn-cyan-sm" id="btn-buy-ic-1">${t('buy1Charge')}</button>
          ${isDirect ? `<button class="btn-gold-sm" id="btn-buy-ic-10">${t('buy10Charge')}</button>` : ''}
        </div>
      </div>

      ${isDirect ? `
        <div class="shop-section-title">${t('shopPacksTitle')}</div>
        <div class="shop-packs-list">${packsHtml}</div>
      ` : ''}
    `;

    const showToast = (msg, ok = false) => {
      const el = document.getElementById('shop-toast');
      if (el) { el.className = `form-msg ${ok ? 'ok' : 'err'}`; el.textContent = msg; }
    };

    document.getElementById('btn-buy-ic-1')?.addEventListener('click', async () => {
      try {
        await api.buyInstantCharge(1);
        audio.playUpgrade();
        showToast('✓ +1 Instant Charge', true);
        this.render();
      } catch (err) {
        showToast(err.message === 'INSUFFICIENT_COINS' ? t('notEnoughCoins') : err.message);
      }
    });

    document.getElementById('btn-buy-ic-10')?.addEventListener('click', () => {
      this.openShamCashModal({
        kind: 'instant_charge_10',
        targetId: 'ic_pack_10',
        label: t('buy10Charge'),
        usd: 1.5,
        syp: 225
      });
    });

    this.root.querySelectorAll('[data-pack]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pk = packs.find((x) => x.id === btn.dataset.pack);
        if (pk) {
          this.openShamCashModal({
            kind: 'coins', targetId: pk.id,
            label: `${localizeName(pk)} (${pk.coins} ${t('coinUnit')})`,
            usd: pk.usd, syp: pk.syp
          });
        }
      });
    });
  }

  openShamCashModal(order) {
    if (!this.shamModal || !order) return;
    this.pendingOrder = order;
    const wallet = IE_REGISTRY.liveConfig?.sham_cash_wallet || {
      name: 'معاذ العلي', id: 'da3e13cd8a2ef2af282445e148df9599', whatsapp: '963965461504'
    };

    document.getElementById('sham-title').textContent = t('shamModalTitle');
    document.getElementById('sham-item-summary').innerHTML = `
      <strong>${order.label}</strong>
      <div class="gold">${Number(order.syp).toLocaleString()} ${t('sypUnit')}</div>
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

      const waMsg = `طلب شراء مباشر — تطور لانهائي\nاللاعب: ${api.player?.displayName} (${api.player?.uid})\nالعنصر: ${order.label}\nالمبلغ المطلوب: ${Number(order.syp).toLocaleString()} ل.س\nرقم الإيصال/شام كاش: ${refVal || res.txId}`;
      window.open(`https://wa.me/${wallet.whatsapp || '963965461504'}?text=${encodeURIComponent(waMsg)}`, '_blank', 'noopener');
    };

    document.getElementById('btn-sham-close').textContent = t('close');
    document.getElementById('btn-sham-close').onclick = () => this.shamModal.classList.add('hidden');
    this.shamModal.classList.remove('hidden');
  }
}

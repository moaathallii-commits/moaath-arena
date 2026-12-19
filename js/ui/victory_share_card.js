/**
 * Infinite Evolution -- 1080x1350 HD Victory Share Card Generator (v4.4.0 #440)
 * Zero external dependencies: renders directly on HTML5 Canvas with player stats,
 * stars, medals, damage breakdown, equipped rig & organic Referral Code!
 */
import { localizeName, getLang } from '../config/i18n.js';
import { IE_REGISTRY } from '../config/registry.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';
import { haptics } from '../core/haptics.js';

const fmtNum = (n) => Number(n || 0).toLocaleString('en-US');

function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
  ctx.closePath();
}

export async function renderVictoryShareDataUrl(runRes, totalCoins = 0) {
  const isAr = getLang() !== 'en';
  const p = api.player || {};
  const car = IE_REGISTRY.getItemSafe(p.equipped?.car, 'car');
  const pri = IE_REGISTRY.getItemSafe(p.equipped?.primary, 'primary');
  const isEndless = runRes?.mode === 'endless' || runRes?.mode === 'skill_league';
  const isRaid = runRes?.mode === 'raid';

  const W = 1080, H = 1350;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  // 1. Deep Cosmic Navy + Gold Glow Background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#060c1f');
  bg.addColorStop(0.5, '#0e1b3d');
  bg.addColorStop(1, '#070b18');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow1 = ctx.createRadialGradient(W * 0.5, 290, 40, W * 0.5, 290, 480);
  glow1.addColorStop(0, 'rgba(250, 204, 21, 0.24)');
  glow1.addColorStop(0.6, 'rgba(56, 189, 248, 0.10)');
  glow1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 8;
  drawRoundRect(ctx, 28, 28, W - 56, H - 56, 36);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 3;
  drawRoundRect(ctx, 44, 44, W - 88, H - 88, 28);
  ctx.stroke();

  // 2. Header Title
  ctx.textAlign = 'center';
  ctx.direction = isAr ? 'rtl' : 'ltr';
  ctx.fillStyle = '#38bdf8';
  ctx.font = '900 34px Cairo, system-ui, sans-serif';
  ctx.fillText(isAr ? '\u062a\u0637\u0648\u0631 \u0644\u0627\u0646\u0647\u0627\u0626\u064a \u2022 INFINITE EVOLUTION' : 'INFINITE EVOLUTION \u2022 AAA 3D', W / 2, 118);

  const headline = isEndless
    ? (isAr ? '\u0631\u0642\u0645 \u0627\u0644\u0637\u0648\u0631 \u0627\u0644\u0644\u0627\u0646\u0647\u0627\u0626\u064a' : 'ENDLESS RECORD')
    : (isRaid
      ? (isAr ? '\u0627\u0646\u062a\u0635\u0627\u0631 \u063a\u0627\u0631\u0629 \u0627\u0644\u0639\u0645\u0644\u0627\u0642' : 'TITAN RAID VICTORY')
      : (isAr ? '\u0627\u0646\u062a\u0635\u0627\u0631 \u0633\u0627\u062d\u0642!' : 'STAGE VICTORY!'));
  ctx.fillStyle = '#facc15';
  ctx.font = '900 72px Cairo, system-ui, sans-serif';
  ctx.fillText(headline, W / 2, 215);

  const diffTag = runRes?.difficulty === 'nightmare'
    ? (isAr ? '\u2605\u2605\u2605 \u0643\u0627\u0628\u0648\u0633' : '\u2605\u2605\u2605 NIGHTMARE')
    : (runRes?.difficulty === 'heroic'
      ? (isAr ? '\u2605\u2605 \u0628\u0637\u0648\u0644\u064a' : '\u2605\u2605 HEROIC')
      : (isAr ? '\u2605 \u0639\u0627\u062f\u064a' : '\u2605 NORMAL'));
  const raidTierNum = Math.max(1, Math.min(10, Math.round((Number(runRes?.stage || 7)) / 7)));
  const subTitle = isEndless
    ? (fmtNum(runRes?.meters || 0) + ' m')
    : (isRaid
      ? (isAr ? ('\u063a\u0627\u0631\u0629 \u0627\u0644\u0639\u0645\u0644\u0627\u0642 \u2022 T' + raidTierNum) : ('RAID TIER ' + raidTierNum))
      : ((isAr ? '\u0627\u0644\u0645\u0631\u062d\u0644\u0629 ' : 'STAGE ') + (runRes?.stage || 1) + '  \u2022  ' + diffTag));

  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  drawRoundRect(ctx, W / 2 - 270, 248, 540, 64, 32);
  ctx.fill();
  ctx.strokeStyle = runRes?.difficulty === 'nightmare' ? '#f43f5e' : (runRes?.difficulty === 'heroic' ? '#f59e0b' : '#38bdf8');
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 32px Cairo, system-ui, sans-serif';
  ctx.fillText(subTitle, W / 2, 291);

  if (!isEndless && !isRaid) {
    const stars = Math.max(1, Math.min(3, Number(runRes?.stars || 3)));
    ctx.font = '900 84px system-ui, sans-serif';
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < stars ? '#facc15' : 'rgba(148, 163, 184, 0.25)';
      ctx.fillText('\u2605', W / 2 + (i - 1) * 115, 410);
    }
  }

  // 3. Player Identity Card
  ctx.fillStyle = 'rgba(12, 22, 46, 0.92)';
  drawRoundRect(ctx, 84, 455, W - 168, 155, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const pName = String(p.displayName || (isAr ? '\u0628\u0637\u0644 \u0627\u0644\u0637\u0631\u064a\u0642' : 'Road Champion')).slice(0, 24);
  const pTitle = p.achievements?.activeTitle || '';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 46px Cairo, system-ui, sans-serif';
  ctx.fillText(pName, W / 2, pTitle ? 520 : 548);
  if (pTitle) {
    ctx.fillStyle = '#facc15';
    ctx.font = '800 30px Cairo, system-ui, sans-serif';
    ctx.fillText('\u00ab ' + pTitle + ' \u00bb', W / 2, 578);
  }

  // 4. Stats Grid (4 Boxes)
  const db = runRes?.dmgBreakdown || {};
  const totD = Math.round((db.primary || 0) + (db.side || 0) + (db.drone || 0) + (db.special || 0));
  const statsBoxes = [
    { lbl: isAr ? '\u0627\u0644\u063a\u0646\u0627\u0626\u0645' : 'REWARD', val: '+' + fmtNum(totalCoins), col: '#facc15' },
    { lbl: isAr ? '\u0625\u062c\u0645\u0627\u0644\u064a \u0627\u0644\u0636\u0631\u0631' : 'TOTAL DMG', val: fmtNum(totD), col: '#38bdf8' },
    { lbl: isAr ? '\u0627\u0644\u0623\u0639\u062f\u0627\u0621' : 'KILLS', val: fmtNum(runRes?.kills || 0), col: '#4ade80' },
    { lbl: isAr ? '\u0627\u0644\u0645\u0633\u0627\u0641\u0629' : 'DISTANCE', val: fmtNum(runRes?.meters || 0) + 'm', col: '#c084fc' }
  ];
  const bw = (W - 196) / 2, bh = 132;
  statsBoxes.forEach((sb, idx) => {
    const colIdx = idx % 2, rowIdx = Math.floor(idx / 2);
    const bx = 84 + colIdx * (bw + 28);
    const by = 640 + rowIdx * (bh + 24);
    ctx.fillStyle = 'rgba(10, 18, 38, 0.92)';
    drawRoundRect(ctx, bx, by, bw, bh, 20);
    ctx.fill();
    ctx.strokeStyle = sb.col + '88';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '800 26px Cairo, system-ui, sans-serif';
    ctx.fillText(sb.lbl, bx + bw / 2, by + 46);
    ctx.direction = 'ltr';
    ctx.fillStyle = sb.col;
    ctx.font = '900 44px Cairo, system-ui, sans-serif';
    ctx.fillText(sb.val, bx + bw / 2, by + 104);
    ctx.direction = isAr ? 'rtl' : 'ltr';
  });

  // 5. Equipped Rig Strip
  ctx.fillStyle = 'rgba(12, 22, 46, 0.90)';
  drawRoundRect(ctx, 84, 960, W - 168, 128, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#93c5fd';
  ctx.font = '800 26px Cairo, system-ui, sans-serif';
  ctx.fillText(isAr ? '\u0627\u0644\u0639\u062a\u0627\u062f \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645' : 'EQUIPPED LOADOUT', W / 2, 1004);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 32px Cairo, system-ui, sans-serif';
  ctx.fillText((car ? localizeName(car) : '') + '  \u2022  ' + (pri ? localizeName(pri) : ''), W / 2, 1058);

  // 6. Organic Referral Callout Footer
  const refCode = p.referralCode || 'IE-HERO';
  ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
  drawRoundRect(ctx, 84, 1122, W - 168, 138, 24);
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.font = '800 28px Cairo, system-ui, sans-serif';
  ctx.fillText(isAr ? '\u0627\u0646\u0636\u0645 \u0644\u0644\u0633\u0628\u0627\u0642 \u0627\u0644\u0642\u062a\u0627\u0644\u064a \u0648\u0627\u0633\u062a\u062e\u062f\u0645 \u0643\u0648\u062f \u0627\u0644\u062f\u0639\u0648\u0629:' : 'JOIN THE RACE WITH REFERRAL CODE:', W / 2, 1172);
  ctx.direction = 'ltr';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 48px Cairo, system-ui, sans-serif';
  ctx.fillText(refCode, W / 2, 1234);

  return c.toDataURL('image/png');
}

export async function openVictoryShareModal(runRes, totalCoins = 0) {
  audio.playClick();
  const isAr = getLang() !== 'en';
  const dataUrl = await renderVictoryShareDataUrl(runRes, totalCoins);

  let modal = document.getElementById('modal-victory-share');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-victory-share';
    modal.className = 'modal-backdrop hidden';
    modal.innerHTML = `
      <div class="modal-card" style="max-width:360px">
        <div class="modal-head">
          <h3 id="vshare-title"></h3>
          <button type="button" class="btn-3d btn-3d-dark btn-3d-compact" id="btn-vshare-close">\u2715</button>
        </div>
        <div style="text-align:center;margin:6px 0">
          <img id="vshare-preview-img" style="width:100%;max-height:54vh;object-fit:contain;border-radius:12px;border:1px solid rgba(250,204,21,0.45)" alt="" />
        </div>
        <div id="vshare-msg" class="form-msg"></div>
        <div class="dock-actions-row" style="margin-top:8px">
          <button type="button" class="btn-3d btn-3d-gold" id="btn-vshare-native"></button>
          <button type="button" class="btn-3d btn-3d-cyan" id="btn-vshare-dl"></button>
        </div>
      </div>`;
    document.body.appendChild(modal);
    document.getElementById('btn-vshare-close')?.addEventListener('click', () => modal.classList.add('hidden'));
  }

  document.getElementById('vshare-title').textContent = isAr ? '\ud83d\udce4 \u0628\u0637\u0627\u0642\u0629 \u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0627\u0646\u062a\u0635\u0627\u0631' : '\ud83d\udce4 Victory Share Card';
  document.getElementById('vshare-preview-img').src = dataUrl;
  const msgEl = document.getElementById('vshare-msg');
  if (msgEl) msgEl.textContent = '';

  const btnShare = document.getElementById('btn-vshare-native');
  const btnDl = document.getElementById('btn-vshare-dl');
  if (btnShare) btnShare.textContent = isAr ? '\ud83d\udce4 \u0645\u0634\u0627\u0631\u0643\u0629 \u0641\u0648\u0631\u064a\u0629' : '\ud83d\udce4 Share Now';
  if (btnDl) btnDl.textContent = isAr ? '\u2b07 \u062d\u0641\u0638 \u0627\u0644\u0635\u0648\u0631\u0629' : '\u2b07 Save PNG';

  const triggerDownload = () => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'InfiniteEvolution_Victory_Stage' + (runRes?.stage || 1) + '.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    audio.playUpgrade();
    haptics.success();
    if (msgEl) { msgEl.className = 'form-msg ok'; msgEl.textContent = isAr ? '\u2713 \u062a\u0645 \u062d\u0641\u0638 \u0628\u0637\u0627\u0642\u0629 \u0627\u0644\u0627\u0646\u062a\u0635\u0627\u0631!' : '\u2713 Victory Card Saved!'; }
  };

  if (btnDl) btnDl.onclick = triggerDownload;
  if (btnShare) {
    btnShare.onclick = async () => {
      try {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const file = new File([blob], 'InfiniteEvolution_Victory.png', { type: 'image/png' });
        const ref = api.player?.referralCode || '';
        const shareText = isAr
          ? ('\u062d\u0642\u0642\u062a\u064f \u0627\u0646\u062a\u0635\u0627\u0631\u0627\u064b \u0641\u064a \u0644\u0639\u0628\u0629 \u062a\u0637\u0648\u0631 \u0644\u0627\u0646\u0647\u0627\u0626\u064a! \u0643\u0648\u062f \u0627\u0644\u062f\u0639\u0648\u0629: ' + ref)
          : ('Victory in Infinite Evolution! Join with code: ' + ref);
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: 'Infinite Evolution', text: shareText, files: [file] });
          haptics.success();
          return;
        }
        if (navigator.share) {
          await navigator.share({ title: 'Infinite Evolution', text: shareText });
          return;
        }
      } catch {}
      triggerDownload();
    };
  }

  modal.classList.remove('hidden');
}

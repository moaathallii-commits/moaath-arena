// Infinite Evolution v4.9.7 — AAA Sovereign Fusion Lab Chamber + Cinematic VFX + High-Price Shard Shop
import { bus } from '../core/event_bus.js';
import { IE_REGISTRY } from '../config/registry.js';
import { MYTHIC_FUSION_RECIPES, MYTHIC_SHARD_PACKS, FUSION_REFUND_RATE, isItemEligibleForReq, computeFusionRefund, getMythicShardsBalance } from '../config/fusion_catalog.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';
import { haptics } from '../core/haptics.js';

const fmt = (n) => Number(n || 0).toLocaleString('en-US');

// Procedural Web Audio API AAA Fusion Sound Engine (zero extra download bytes!)
function playFusionCinematicAudio(phase) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!window.__ieFusionAC) window.__ieFusionAC = new AC();
    const ctx = window.__ieFusionAC;
    if (ctx.state === 'suspended') ctx.resume();
    const t0 = ctx.currentTime;

    if (phase === 'charge') {
      // Rising plasma turbine + sub-bass hum (2.05s)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(75, t0);
      osc1.frequency.exponentialRampToValueAtTime(680, t0 + 2.0);
      osc2.frequency.setValueAtTime(110, t0);
      osc2.frequency.exponentialRampToValueAtTime(1020, t0 + 2.0);
      gain.gain.setValueAtTime(0.01, t0);
      gain.gain.linearRampToValueAtTime(0.18, t0 + 1.5);
      gain.gain.exponentialRampToValueAtTime(0.28, t0 + 2.0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 2.12);
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(320, t0);
      filt.frequency.exponentialRampToValueAtTime(3400, t0 + 2.0);
      osc1.connect(filt); osc2.connect(filt); filt.connect(gain); gain.connect(ctx.destination);
      osc1.start(t0); osc2.start(t0);
      osc1.stop(t0 + 2.15); osc2.stop(t0 + 2.15);
    } else if (phase === 'detonate') {
      // Cosmic bass drop + royal major chord shimmer
      const sub = ctx.createOscillator();
      const subG = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(160, t0);
      sub.frequency.exponentialRampToValueAtTime(34, t0 + 0.65);
      subG.gain.setValueAtTime(0.36, t0);
      subG.gain.exponentialRampToValueAtTime(0.001, t0 + 0.72);
      sub.connect(subG); subG.connect(ctx.destination);
      sub.start(t0); sub.stop(t0 + 0.75);

      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chord.forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = idx % 2 === 0 ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(freq, t0 + 0.05 + idx * 0.045);
        g.gain.setValueAtTime(0.001, t0 + 0.05 + idx * 0.045);
        g.gain.linearRampToValueAtTime(0.11, t0 + 0.14 + idx * 0.045);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 1.55);
        o.connect(g); g.connect(ctx.destination);
        o.start(t0 + 0.04 + idx * 0.045);
        o.stop(t0 + 1.6);
      });
    }
  } catch {}
}

export class FusionLabUI {
  constructor() {
    this.root = null;
    this.recipeId = MYTHIC_FUSION_RECIPES[0].id;
    this.catFilter = 'all';
    this.selectedIds = [];
    this.onDone = null;
    this.isFusing = false;
    this.showShardShop = false;
    this.revealPayload = null;
    this._fxRaf = 0;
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
    this.showShardShop = false;
    this.revealPayload = null;
    if (initialRecipeOrOutputId) {
      const found = MYTHIC_FUSION_RECIPES.find((r) => r.id === initialRecipeOrOutputId || r.outputId === initialRecipeOrOutputId);
      if (found) { this.recipeId = found.id; this.catFilter = found.cat || 'all'; }
    }
    this._syncAutoSelection();
    this._ensureEl().style.display = 'flex';
    this.render();
  }

  close(jumpItemId = null) {
    if (this._fxRaf) { cancelAnimationFrame(this._fxRaf); this._fxRaf = 0; }
    if (this.root) this.root.style.display = 'none';
    this.revealPayload = null;
    this.onDone?.(jumpItemId);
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

  _runCinematicCanvas(canvas, durationMs = 2150) {
    return new Promise((resolve) => {
      const ctx = canvas.getContext('2d');
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.scale(dpr, dpr);
      const W = rect.width;
      const H = rect.height;
      const cx = W * 0.5;
      const cy = H * 0.44;
      const lx = W * 0.16, ly = H * 0.64;
      const rx = W * 0.84, ry = H * 0.64;

      const sparks = Array.from({ length: 65 }, () => {
        const ang = Math.random() * Math.PI * 2;
        const rad = 85 + Math.random() * 140;
        return {
          ang, rad,
          speed: 0.04 + Math.random() * 0.09,
          size: 1.8 + Math.random() * 3.2,
          col: Math.random() < 0.45 ? '#38bdf8' : (Math.random() < 0.7 ? '#c084fc' : '#facc15')
        };
      });

      const drawBolt = (x1, y1, x2, y2, col, amp, lw) => {
        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.shadowColor = col;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        const segs = 10;
        for (let i = 1; i < segs; i++) {
          const t = i / segs;
          const mx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * amp;
          const my = y1 + (y2 - y1) * t + (Math.random() - 0.5) * amp;
          ctx.lineTo(mx, my);
        }
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      };

      const tStart = performance.now();
      const step = (now) => {
        const elap = now - tStart;
        const p = Math.min(1, elap / durationMs);
        ctx.clearRect(0, 0, W, H);

        // Phase 1-2: Lightning energy tethers + converging vortex sparks
        if (p < 0.92) {
          const intensity = 0.4 + p * 1.4;
          drawBolt(lx, ly, cx, cy, '#c084fc', 22 * intensity, 2.5 + p * 3.5);
          drawBolt(lx, ly, cx, cy, '#ffffff', 12 * intensity, 1.4);
          drawBolt(rx, ry, cx, cy, '#38bdf8', 22 * intensity, 2.5 + p * 3.5);
          drawBolt(rx, ry, cx, cy, '#ffffff', 12 * intensity, 1.4);
          if (p > 0.35) {
            drawBolt(cx, 0, cx, cy, '#facc15', 18 * intensity, 2.0 + p * 2.5);
          }

          // Swirling crucible rings
          for (let r = 0; r < 3; r++) {
            const rad = Math.max(8, (92 - p * 68) + r * 14);
            ctx.save();
            ctx.strokeStyle = r === 0 ? '#facc15' : (r === 1 ? '#c084fc' : '#38bdf8');
            ctx.lineWidth = 2.5 + p * 2;
            ctx.globalAlpha = 0.35 + p * 0.6;
            ctx.beginPath();
            ctx.arc(cx, cy, rad, now * 0.008 * (r % 2 === 0 ? 1 : -1.3), now * 0.008 * (r % 2 === 0 ? 1 : -1.3) + Math.PI * 1.45);
            ctx.stroke();
            ctx.restore();
          }

          // Converging plasma embers
          for (const sp of sparks) {
            sp.ang += sp.speed * (1 + p * 3.2);
            const curR = sp.rad * (1 - p * 0.88);
            const sx = cx + Math.cos(sp.ang) * curR;
            const sy = cy + Math.sin(sp.ang) * curR;
            ctx.fillStyle = sp.col;
            ctx.beginPath();
            ctx.arc(sx, sy, sp.size * (0.6 + p * 0.9), 0, Math.PI * 2);
            ctx.fill();
          }

          // Growing singularity core glow
          const coreGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 35 + p * 110);
          coreGrad.addColorStop(0, `rgba(255,255,255,${0.4 + p * 0.6})`);
          coreGrad.addColorStop(0.35, `rgba(250,204,21,${0.25 + p * 0.55})`);
          coreGrad.addColorStop(0.7, `rgba(168,85,247,${0.2 + p * 0.35})`);
          coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = coreGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, 35 + p * 110, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Supernova Detonation Flash & Shockwave Ring
          const fp = (p - 0.92) / 0.08;
          ctx.fillStyle = `rgba(254, 249, 195, ${Math.min(1, 0.75 + fp * 0.25)})`;
          ctx.fillRect(0, 0, W, H);
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 10 * (1 - fp * 0.5);
          ctx.beginPath();
          ctx.arc(cx, cy, 20 + fp * Math.max(W, H) * 0.75, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (elap < durationMs) {
          this._fxRaf = requestAnimationFrame(step);
        } else {
          ctx.clearRect(0, 0, W, H);
          this._fxRaf = 0;
          resolve();
        }
      };
      this._fxRaf = requestAnimationFrame(step);
    });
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

    const revealHtml = this.revealPayload ? (() => {
      const rItem = IE_REGISTRY.items.get(this.revealPayload.outputId);
      const rRec = MYTHIC_FUSION_RECIPES.find((x) => x.outputId === this.revealPayload.outputId) || rec;
      return `
        <div id="fl-reveal-overlay" style="position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;background:radial-gradient(circle at 50% 40%,rgba(88,28,135,0.92),rgba(5,8,20,0.98) 72%);animation:flFadeIn .35s ease;">
          <div style="position:relative;width:246px;height:316px;display:flex;flex-direction:column;align-items:center;justify-content:center;animation:flPopIn .55s cubic-bezier(.18,.89,.32,1.28);">
            <div style="position:absolute;inset:-46px;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(250,204,21,0.22) 0deg 10deg,transparent 10deg 24deg);animation:flSpinSlow 14s linear infinite;pointer-events:none;"></div>
            <div style="position:relative;width:236px;height:308px;border-radius:18px;background:url('assets/ui/frames/frame_card_mythic.webp') center/100% 100% no-repeat;box-shadow:0 0 36px rgba(250,204,21,0.75),0 0 54px rgba(168,85,247,0.75);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:34px 18px 22px;">
              <div style="font-size:11px;font-weight:900;color:#fef08a;letter-spacing:0.6px;margin-bottom:4px;text-shadow:0 2px 6px #000;">✦ ${isAr ? 'تم الصهر السيادي بنجاح' : 'SOVEREIGN FORGE COMPLETE'} ✦</div>
              <img src="${rItem?.asset || ''}" alt="" style="width:154px;height:154px;object-fit:contain;border-radius:50%;-webkit-mask-image:radial-gradient(circle,#000 54%,transparent 76%);mask-image:radial-gradient(circle,#000 54%,transparent 76%);filter:drop-shadow(0 0 22px rgba(250,204,21,0.92));animation:flFloat 2.4s ease-in-out infinite;" />
              <div style="margin-top:8px;font-size:16px;font-weight:900;color:#fef9c3;text-align:center;text-shadow:0 2px 8px #000;">${rItem ? (isAr ? rItem.nameAr : rItem.nameEn) : ''}</div>
              <div style="font-size:10.5px;color:#bae6fd;text-align:center;margin-top:3px;line-height:1.35;">${isAr ? rRec.perkAr : rRec.perkEn}</div>
            </div>
          </div>
          <div style="margin-top:16px;padding:8px 16px;border-radius:999px;background:linear-gradient(90deg,rgba(21,128,61,0.38),rgba(234,179,8,0.28));border:1px solid rgba(74,222,128,0.65);color:#bbf7d0;font-size:13px;font-weight:900;box-shadow:0 0 18px rgba(74,222,128,0.35);">
            ♻️ ${isAr ? `استرداد 80% من عملات الترقية: +${fmt(this.revealPayload.refundCoins || 0)} 🪙` : `80% Upgrade Refund: +${fmt(this.revealPayload.refundCoins || 0)} 🪙`}
          </div>
          <div style="display:flex;gap:10px;margin-top:16px;width:100%;max-width:320px;">
            <button id="btn-reveal-equip" style="flex:1;padding:12px 14px;border-radius:12px;border:none;background:linear-gradient(135deg,#facc15,#ea580c);color:#090d16;font-weight:900;font-size:13.5px;cursor:pointer;box-shadow:0 0 18px rgba(250,204,21,0.5);">⚡ ${isAr ? 'معاينة في الكراج' : 'View in Garage'}</button>
            <button id="btn-reveal-stay" style="padding:12px 14px;border-radius:12px;border:1px solid rgba(192,132,252,0.55);background:rgba(15,23,42,0.9);color:#e9d5ff;font-weight:800;font-size:12.5px;cursor:pointer;">${isAr ? 'المختبر' : 'Lab'}</button>
          </div>
        </div>
      `;
    })() : '';

    const shardShopHtml = this.showShardShop ? `
      <div id="fl-shard-shop" style="position:absolute;inset:0;z-index:35;background:rgba(4,7,18,0.86);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;">
        <div style="width:100%;max-width:360px;background:linear-gradient(180deg,#111834,#070b1a);border:1.5px solid rgba(192,132,252,0.65);border-radius:16px;padding:14px;box-shadow:0 0 32px rgba(168,85,247,0.45);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <div>
              <div style="font-size:15px;font-weight:900;color:#fef08a;">🔮 ${isAr ? 'متجر الشظايا السيادية' : 'Sovereign Shard Market'}</div>
              <div style="font-size:10.5px;color:#c4b5fd;">${isAr ? 'عملة نادرة تُشترى بعملات اللعبة فقط' : 'Rare prestige currency • Game coins only'}</div>
            </div>
            <button id="btn-close-shard-shop" style="width:30px;height:30px;border-radius:50%;border:1px solid rgba(255,255,255,0.2);background:#0f172a;color:#fff;font-weight:900;cursor:pointer;">✕</button>
          </div>
          <div style="display:flex;justify-content:space-between;padding:6px 10px;border-radius:8px;background:rgba(15,23,42,0.85);font-size:11.5px;font-weight:800;margin-bottom:10px;">
            <span style="color:#fde047;">🪙 ${fmt(coinsHave)}</span>
            <span style="color:#e9d5ff;">🔮 ${fmt(shardsHave)}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${MYTHIC_SHARD_PACKS.map((pk) => {
              const afford = coinsHave >= pk.costCoins;
              return `
                <button class="fl-buy-shard-btn" data-pk="${pk.id}" ${afford ? '' : 'disabled'} style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:11px;border:1px solid ${afford ? 'rgba(250,204,21,0.55)' : 'rgba(148,163,184,0.22)'};background:${afford ? 'linear-gradient(90deg,rgba(126,34,206,0.34),rgba(15,23,42,0.92))' : 'rgba(15,23,42,0.55)'};color:#fff;cursor:${afford ? 'pointer' : 'not-allowed'};opacity:${afford ? '1' : '0.58'};">
                  <div style="text-align:right;">
                    <div style="font-size:13.5px;font-weight:900;color:#e9d5ff;">🔮 +${pk.shards} ${isAr ? 'شظية سيادية' : 'Shards'}</div>
                    <div style="font-size:10px;color:#94a3b8;">${isAr ? pk.tagAr : pk.tagEn}</div>
                  </div>
                  <div style="padding:5px 11px;border-radius:8px;background:${afford ? 'linear-gradient(135deg,#facc15,#ea580c)' : '#334155'};color:${afford ? '#090d16' : '#94a3b8'};font-weight:900;font-size:12.5px;" dir="ltr">🪙 ${fmt(pk.costCoins)}</div>
                </button>
              `;
            }).join('')}
          </div>
          <div id="fl-shop-msg" style="min-height:18px;margin-top:8px;font-size:11.5px;font-weight:800;text-align:center;color:#4ade80;"></div>
        </div>
      </div>
    ` : '';

    el.innerHTML = `
      <style>
        @keyframes flChamberShake{0%,100%{transform:translate(0,0)}20%{transform:translate(-4px,3px)}40%{transform:translate(4px,-3px)}60%{transform:translate(-5px,-2px)}80%{transform:translate(5px,3px)}}
        @keyframes flFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
        @keyframes flSpinSlow{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes flFadeIn{from{opacity:0}to{opacity:1}}
        @keyframes flPopIn{0%{transform:scale(0.45);opacity:0}70%{transform:scale(1.06);opacity:1}100%{transform:scale(1);opacity:1}}
        .fl-shaking{animation:flChamberShake .16s linear infinite}
      </style>
      <div id="fl-chamber-shell" style="position:relative;flex:1;display:flex;flex-direction:column;overflow:hidden;background:url('assets/ui/fusion/fusion_chamber_bg.webp') center top/cover no-repeat #070b18;">
        <canvas id="fl-fx-canvas" style="position:absolute;inset:0;width:100%;height:100%;z-index:25;pointer-events:none;"></canvas>

        <div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:linear-gradient(180deg,rgba(5,8,18,0.92),rgba(5,8,18,0.28));">
          <div style="display:flex;gap:6px;font-size:11.5px;font-weight:800;align-items:center;">
            <span style="background:rgba(15,23,42,0.88);border:1px solid rgba(250,204,21,0.42);padding:4px 8px;border-radius:999px;color:#fde047;">🪙 ${fmt(coinsHave)}</span>
            <button id="btn-open-shard-shop" style="background:linear-gradient(135deg,rgba(126,34,206,0.85),rgba(59,130,246,0.7));border:1px solid rgba(232,121,249,0.75);padding:4px 9px;border-radius:999px;color:#fff;font-weight:900;font-size:11.5px;cursor:pointer;display:flex;align-items:center;gap:4px;">🔮 ${fmt(shardsHave)} <span style="background:#facc15;color:#090d16;border-radius:50%;width:15px;height:15px;display:inline-grid;place-items:center;font-size:11px;font-weight:900;">+</span></button>
          </div>
          <div style="text-align:center;">
            <div style="font-size:15.5px;font-weight:900;color:#facc15;text-shadow:0 0 12px rgba(250,204,21,0.55);">${isAr ? 'مختبر الصهر' : 'Fusion Lab'}</div>
            <div style="font-size:9.5px;font-weight:800;color:#c084fc;">${isAr ? 'الفئة السيادية • ' : 'SOVEREIGN • '}${isAr ? rec.gradeLabelAr : rec.gradeLabelEn}</div>
          </div>
          <button id="btn-close-fusion" style="width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,0.22);background:rgba(15,23,42,0.88);color:#fff;font-weight:900;cursor:pointer;">✕</button>
        </div>

        <div style="position:relative;z-index:2;flex:0 0 36%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:8px;">
          ${leftDef ? `
            <div id="fl-ped-left" style="position:absolute;left:9%;bottom:24%;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,rgba(168,85,247,0.34),transparent 72%);border:1px solid rgba(192,132,252,0.55);box-shadow:0 0 14px rgba(168,85,247,0.65);transition:all 1.2s cubic-bezier(.55,.06,.68,.19);">
              <img src="${leftDef.asset}" alt="" style="width:50px;height:50px;object-fit:contain;border-radius:50%;-webkit-mask-image:radial-gradient(circle,#000 56%,transparent 76%);mask-image:radial-gradient(circle,#000 56%,transparent 76%);" />
            </div>
          ` : ''}
          ${rightDef ? `
            <div id="fl-ped-right" style="position:absolute;right:9%;bottom:24%;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,rgba(56,189,248,0.34),transparent 72%);border:1px solid rgba(56,189,248,0.55);box-shadow:0 0 14px rgba(56,189,248,0.65);transition:all 1.2s cubic-bezier(.55,.06,.68,.19);">
              <img src="${rightDef.asset}" alt="" style="width:50px;height:50px;object-fit:contain;border-radius:50%;-webkit-mask-image:radial-gradient(circle,#000 56%,transparent 76%);mask-image:radial-gradient(circle,#000 56%,transparent 76%);" />
            </div>
          ` : ''}
          <div id="fl-holo-stage" style="position:relative;width:142px;height:142px;display:flex;align-items:center;justify-content:center;">
            <img src="${outItem?.asset || ''}" alt="" style="width:130px;height:130px;object-fit:contain;border-radius:50%;-webkit-mask-image:radial-gradient(circle,#000 52%,transparent 74%);mask-image:radial-gradient(circle,#000 52%,transparent 74%);filter:drop-shadow(0 0 18px rgba(192,132,252,0.92));opacity:${(allSlotsReady || alreadyOwned) ? '1' : '0.74'};transition:transform 1.6s ease,filter 1.6s ease;animation:flFloat 3s ease-in-out infinite;" />
          </div>
          <div style="margin-top:0;padding:3px 12px;border-radius:999px;background:rgba(7,12,26,0.86);border:1px solid rgba(250,204,21,0.5);font-size:12.5px;font-weight:900;color:#fef08a;">
            ${outItem ? (isAr ? outItem.nameAr : outItem.nameEn) : rec.outputId} ${alreadyOwned ? (isAr ? '• مملوكة ✓' : '• OWNED ✓') : ''}
          </div>
          <div style="font-size:10.5px;color:#bae6fd;margin-top:2px;text-align:center;padding:0 12px;text-shadow:0 1px 4px #000;">
            ${isAr ? rec.perkAr : rec.perkEn}
          </div>
        </div>

        <div style="position:relative;z-index:2;flex:1;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(180deg,rgba(9,13,28,0.93),rgba(5,8,18,0.98));border-top:1.5px solid rgba(192,132,252,0.45);padding:10px 12px 12px;gap:7px;overflow-y:auto;">
          <div style="display:flex;gap:5px;overflow-x:auto;padding-bottom:2px;">
            ${[
              { id: 'all',     ar: 'الكل (27)',    en: 'All (27)' },
              { id: 'car',     ar: '🚗 سيارات',    en: '🚗 Cars' },
              { id: 'mech',    ar: '🤖 روبوتات',   en: '🤖 Mechs' },
              { id: 'primary', ar: '🔫 أساسي',     en: '🔫 Primary' },
              { id: 'drone',   ar: '🛸 درون',      en: '🛸 Drones' },
              { id: 'armor',   ar: '🛡 دروع',      en: '🛡 Armor' },
              { id: 'side',    ar: '⚡ جانبي',     en: '⚡ Side' }
            ].map((c) => {
              const isC = this.catFilter === c.id;
              return `<button class="fl-cat-btn" data-cat="${c.id}" style="flex:0 0 auto;padding:4px 9px;border-radius:999px;border:1px solid ${isC ? '#facc15' : 'rgba(148,163,184,0.28)'};background:${isC ? 'linear-gradient(135deg,rgba(126,34,206,0.78),rgba(234,179,8,0.35))' : 'rgba(15,23,42,0.86)'};color:${isC ? '#fef08a' : '#cbd5e1'};font-size:10px;font-weight:900;cursor:pointer;">${isAr ? c.ar : c.en}</button>`;
            }).join('')}
          </div>
          <div id="fl-rec-strip" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scroll-behavior:smooth;">
            ${MYTHIC_FUSION_RECIPES.filter((r) => this.catFilter === 'all' || r.cat === this.catFilter).map((r) => {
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

          <div style="font-size:9.8px;color:#c4b5fd;text-align:center;opacity:0.92;line-height:1.35;">
            🔮 ${isAr ? 'شظايا نادرة: زعماء الفصل 5+ والبطولي/الكابوس (+1/+2)، زعماء اللانهائي (+1)، الغارات (+1..+3)، الصندوق الذهبي/أوميغا، أو عبر متجر الشظايا' : 'Rare Drops: Ch.5+/Heroic Bosses (+1/+2), Endless (+1), Raids (+1..+3), Gold/Omega Crates, or Coin Shop'}
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div style="font-size:11px;line-height:1.45;">
              <div>🔮 <strong style="color:${shardsHave >= rec.shardsRequired ? '#4ade80' : '#f87171'};" dir="ltr">${fmt(shardsHave)} / ${fmt(rec.shardsRequired)}</strong></div>
              <div>🪙 <strong style="color:${coinsHave >= rec.costCoins ? '#fde047' : '#f87171'};" dir="ltr">${fmt(coinsHave)} / ${fmt(rec.costCoins)}</strong></div>
            </div>
            ${shardsHave < rec.shardsRequired ? `<button id="btn-inline-buy-shards" style="padding:10px 10px;border-radius:10px;border:1px solid rgba(232,121,249,0.7);background:rgba(126,34,206,0.55);color:#fef08a;font-weight:900;font-size:11.5px;cursor:pointer;">🔮 ${isAr ? 'شراء شظايا' : 'Buy Shards'}</button>` : ''}
            <button id="btn-execute-fusion" ${canFuse ? '' : 'disabled'} style="flex:1;padding:11px 14px;border-radius:11px;border:none;font-weight:900;font-size:14px;cursor:${canFuse ? 'pointer' : 'not-allowed'};background:${alreadyOwned ? '#166534' : (canFuse ? 'linear-gradient(135deg,#facc15,#ea580c)' : '#334155')};color:${alreadyOwned ? '#dcfce7' : (canFuse ? '#090d16' : '#94a3b8')};">
              ${alreadyOwned ? (isAr ? 'مملوكة بالفعل ✓' : 'ALREADY OWNED ✓') : (isAr ? 'ابدأ الصهر' : 'FUSE NOW')}
            </button>
          </div>
          <div id="fl-msg" style="min-height:14px;font-size:11.5px;font-weight:800;text-align:center;color:#4ade80;"></div>
        </div>
        ${shardShopHtml}
        ${revealHtml}
      </div>
    `;

    requestAnimationFrame(() => {
      el.querySelector('.fl-rec-btn.is-active')?.scrollIntoView({ inline: 'center', block: 'nearest' });
    });

    el.querySelector('#btn-close-fusion')?.addEventListener('click', () => { audio.playClick(); this.close(); });
    el.querySelector('#btn-open-shard-shop')?.addEventListener('click', () => { audio.playClick(); this.showShardShop = true; this.render(); });
    el.querySelector('#btn-inline-buy-shards')?.addEventListener('click', () => { audio.playClick(); this.showShardShop = true; this.render(); });
    el.querySelector('#btn-close-shard-shop')?.addEventListener('click', () => { audio.playClick(); this.showShardShop = false; this.render(); });

    el.querySelectorAll('.fl-buy-shard-btn').forEach((b) => {
      b.addEventListener('click', async () => {
        const pkId = b.dataset.pk;
        const sm = el.querySelector('#fl-shop-msg');
        try {
          if (sm) sm.textContent = isAr ? 'جاري الشراء...' : 'Purchasing...';
          const res = await api.buyMythicShards(pkId);
          audio.playUpgrade();
          haptics.success();
          bus.emit('player:updated', res.player);
          this.render();
          const sm2 = el.querySelector('#fl-shop-msg');
          if (sm2) sm2.textContent = isAr ? `✔ تمت إضافة +${res.shardsAdded} شظية سيادية!` : `✔ Added +${res.shardsAdded} Shards!`;
        } catch (err) {
          if (sm) { sm.style.color = '#f87171'; sm.textContent = err.message === 'INSUFFICIENT_COINS' ? (isAr ? 'العملات غير كافية' : 'Not enough coins') : err.message; }
        }
      });
    });

    el.querySelector('#btn-reveal-equip')?.addEventListener('click', () => {
      const targetId = this.revealPayload?.outputId || null;
      audio.playClick();
      this.close(targetId);
    });
    el.querySelector('#btn-reveal-stay')?.addEventListener('click', () => {
      audio.playClick();
      this.revealPayload = null;
      this.render();
    });

    el.querySelectorAll('.fl-cat-btn').forEach((b) => {
      b.addEventListener('click', () => {
        if (this.isFusing) return;
        audio.playClick();
        this.catFilter = b.dataset.cat;
        const list = MYTHIC_FUSION_RECIPES.filter((r) => this.catFilter === 'all' || r.cat === this.catFilter);
        if (list.length && !list.some((r) => r.id === this.recipeId)) {
          this.recipeId = list[0].id;
          this._syncAutoSelection();
        }
        this.render();
      });
    });
    el.querySelectorAll('.fl-rec-btn').forEach((b) => {
      b.addEventListener('click', () => {
        if (this.isFusing) return;
        audio.playClick();
        this.recipeId = b.dataset.rid;
        this._syncAutoSelection();
        this.render();
      });
    });
    el.querySelectorAll('.fl-slot-card').forEach((card) => {
      card.addEventListener('click', () => {
        if (this.isFusing) return;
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
      const shell = el.querySelector('#fl-chamber-shell');
      const canvas = el.querySelector('#fl-fx-canvas');
      const pedL = el.querySelector('#fl-ped-left');
      const pedR = el.querySelector('#fl-ped-right');
      const holoImg = el.querySelector('#fl-holo-stage img');
      const btn = el.querySelector('#btn-execute-fusion');
      if (btn) btn.disabled = true;

      try {
        if (msgEl) msgEl.textContent = isAr ? '⚡ شحن مفاعل الصهر الكوني...' : '⚡ Charging Crucible...';
        playFusionCinematicAudio('charge');
        haptics.tap?.();

        // سحب القطعتين الجانبيتين نحو النواة المركزية
        if (pedL) { pedL.style.left = '44%'; pedL.style.bottom = '45%'; pedL.style.transform = 'scale(0.18) rotate(540deg)'; pedL.style.opacity = '0'; }
        if (pedR) { pedR.style.right = '44%'; pedR.style.bottom = '45%'; pedR.style.transform = 'scale(0.18) rotate(-540deg)'; pedR.style.opacity = '0'; }
        if (holoImg) { holoImg.style.animation = 'none'; holoImg.style.transform = 'scale(1.38)'; holoImg.style.filter = 'brightness(2.8) drop-shadow(0 0 36px #facc15)'; }
        setTimeout(() => shell?.classList.add('fl-shaking'), 900);

        const apiPromise = api.fuseMythicRecipe(rec.id, this.selectedIds.filter(Boolean));
        const fxPromise = canvas ? this._runCinematicCanvas(canvas, 2150) : new Promise((r) => setTimeout(r, 2150));

        const [res] = await Promise.all([apiPromise, fxPromise]);
        shell?.classList.remove('fl-shaking');
        playFusionCinematicAudio('detonate');
        haptics.success();
        bus.emit('player:updated', res.player);
        this.isFusing = false;
        this.revealPayload = { outputId: res.outputId || rec.outputId, refundCoins: res.refundCoins || 0 };
        this._syncAutoSelection();
        this.render();
      } catch (err) {
        shell?.classList.remove('fl-shaking');
        this.isFusing = false;
        if (msgEl) { msgEl.style.color = '#f87171'; msgEl.textContent = err.message; }
        if (btn) btn.disabled = false;
      }
    });
  }
}

export const fusionLabUI = new FusionLabUI();

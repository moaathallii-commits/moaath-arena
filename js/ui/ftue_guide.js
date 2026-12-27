/**
 * Infinite Evolution — Smart First-5-Minutes Onboarding (FTUE v5.4.0)
 * Non-intrusive, auto-skipped for veteran players (unlockedStage > 3 or >= 7 owned items).
 */
import { bus } from '../core/event_bus.js';
import { api } from '../net/api_client.js';

const FTUE_KEY = 'ie_ftue_v540_state';

function loadState() {
  try { return JSON.parse(localStorage.getItem(FTUE_KEY) || '{}') || {}; }
  catch { return {}; }
}

function saveState(st) {
  try { localStorage.setItem(FTUE_KEY, JSON.stringify(st)); } catch {}
}

function isVeteranPlayer() {
  const st = loadState();
  if (st.done || st.skipped) return true;
  const p = api.player || {};
  const maxStg = Number(p.maxUnlockedStage || p.unlockedStage || 1);
  const ownedCnt = Object.keys(p.owned || {}).length;
  if (maxStg > 3 || ownedCnt >= 7) {
    saveState({ ...st, done: true });
    return true;
  }
  return false;
}

let _pillEl = null;
let _hideTimer = null;

function removePill() {
  if (_hideTimer) { clearTimeout(_hideTimer); _hideTimer = null; }
  if (_pillEl) _pillEl.classList.add('hidden');
}

function showFtueToast(arHtml, enHtml, { durationMs = 4600, bottomPx = 112, stepKey = '' } = {}) {
  if (isVeteranPlayer()) return;
  const isEn = document.documentElement.lang === 'en';
  if (!_pillEl) {
    _pillEl = document.createElement('div');
    _pillEl.id = 'v540-ftue-pill';
    _pillEl.className = 'v540-ftue-pill hidden';
    document.body.appendChild(_pillEl);
  }
  _pillEl.style.bottom = `${bottomPx}px`;
  _pillEl.innerHTML = `
    <div class="v540-ftue-body">${isEn ? enHtml : arHtml}</div>
    <button type="button" class="v540-ftue-skip" aria-label="Skip">${isEn ? 'Got it' : 'فهمت ✓'}</button>
  `;
  _pillEl.querySelector('.v540-ftue-skip')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const st = loadState();
    if (stepKey) st[stepKey] = true;
    if (stepKey === 'upgrade') st.done = true;
    saveState(st);
    removePill();
  });
  _pillEl.classList.remove('hidden');
  if (_hideTimer) clearTimeout(_hideTimer);
  _hideTimer = setTimeout(() => removePill(), durationMs);
}

export function initFtueGuide() {
  if (typeof window === 'undefined' || window.__ieFtueV540Inited) return;
  window.__ieFtueV540Inited = true;

  bus.on('run:start', () => {
    if (isVeteranPlayer()) return;
    const st = loadState();
    if (st.steer) return;
    setTimeout(() => {
      if (loadState().steer) return;
      showFtueToast(
        '<span class="v540-hand">👆</span> <strong>اسحب يميناً ويساراً للمناورة</strong> — الأسلحة تطلق تلقائياً!',
        '<span class="v540-hand">👆</span> <strong>Drag left & right to steer</strong> — Weapons auto-fire!',
        { durationMs: 4800, bottomPx: 126, stepKey: 'steer' }
      );
    }, 650);
  });

  bus.on('ftue:steered', () => {
    const st = loadState();
    if (!st.steer) {
      st.steer = true;
      saveState(st);
      setTimeout(() => removePill(), 700);
    }
  });

  bus.on('ftue:power_ready', () => {
    if (isVeteranPlayer()) return;
    const st = loadState();
    if (st.power) return;
    st.power = true;
    saveState(st);
    showFtueToast(
      '⚡ <strong>طاقتك ممتلئة!</strong> فعّل التوربو أو ارفع إصبعك للضربة الخارقة!',
      '⚡ <strong>Power Full!</strong> Trigger Turbo or lift thumb for Overcharge!',
      { durationMs: 3800, bottomPx: 144, stepKey: 'power' }
    );
  });

  bus.on('run:end', () => {
    removePill();
    if (isVeteranPlayer()) return;
    const st = loadState();
    if (st.upgrade) return;
    setTimeout(() => {
      const coins = Number(api.player?.coins || 0);
      const inStage = !document.getElementById('game-stage')?.classList.contains('hidden');
      if (inStage || coins < 60) return;
      st.upgrade = true;
      saveState(st);
      showFtueToast(
        '🔧 <strong>معك عملات جاهزة!</strong> افتح الكراج الآن لترقية سلاحك الأول ومضاعفة قوتك.',
        '🔧 <strong>Coins ready!</strong> Open Garage now to upgrade your first weapon!',
        { durationMs: 6500, bottomPx: 96, stepKey: 'upgrade' }
      );
    }, 1800);
  });
}

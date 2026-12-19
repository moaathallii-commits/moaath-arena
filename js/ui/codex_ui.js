import { CODEX_UNITS, CODEX_PROJECTILES } from '../config/codex_data.js';
import { getAllBiomeElitesList } from '../config/biome_elites_v442.js';

const SEEN_KEY = 'ie_codex_seen_v1';
let _inited = false;
let _curTab = 'all';
let _toastTimer = null;

function loadSeen() {
  try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); }
  catch { return new Set(); }
}
function saveSeen(set) {
  try { localStorage.setItem(SEEN_KEY, JSON.stringify([...set])); } catch {}
}

function isArabic() {
  return document.documentElement.lang !== 'en';
}

function renderDangerStars(n) {
  if (!n) return '<span class="cdx-safe">\u2728 \u062d\u0644\u064a\u0641</span>';
  return '<span class="cdx-danger">' + '\u2605'.repeat(Math.min(5, n)) + '</span>';
}

function renderModalBody() {
  const modal = document.getElementById('ie-codex-modal');
  if (!modal) return;
  const isAr = isArabic();
  modal.querySelector('#cdx-title').textContent = isAr
    ? '\ud83d\udcd6 \u0645\u0648\u0633\u0648\u0639\u0629 \u0627\u0644\u0623\u0639\u062f\u0627\u0621 \u0648\u0627\u0644\u0645\u062f\u0646\u064a\u064a\u0646 \u0648\u0627\u0644\u0645\u0642\u0630\u0648\u0641\u0627\u062a'
    : '\ud83d\udcd6 Enemies, Civilians & Projectiles Codex';

  const eliteList = getAllBiomeElitesList();
  const totalAll = CODEX_UNITS.length + CODEX_PROJECTILES.length + eliteList.length;
  const tabs = [
    { id: 'all', ar: '\u0627\u0644\u0643\u0644 (' + totalAll + ')', en: 'All (' + totalAll + ')' },
    { id: 'elites', ar: '\u2605 \u0646\u062e\u0628\u0629 4-5\u2605 (' + eliteList.length + ')', en: '\u2605 Elites 4-5\u2605 (' + eliteList.length + ')' },
    { id: 'enemies', ar: '\u0627\u0644\u0623\u0639\u062f\u0627\u0621 (10)', en: 'Enemies (10)' },
    { id: 'civilians', ar: '\u0627\u0644\u0645\u062f\u0646\u064a\u0648\u0646 (5)', en: 'Civilians (5)' },
    { id: 'projectiles', ar: '\u0627\u0644\u0645\u0642\u0630\u0648\u0641\u0627\u062a (15)', en: 'Projectiles (15)' }
  ];

  modal.querySelector('#cdx-tabs').innerHTML = tabs.map((tb) =>
    `<button type="button" class="cdx-tab ${_curTab === tb.id ? 'active' : ''}" data-cdx-tab="${tb.id}">${isAr ? tb.ar : tb.en}</button>`
  ).join('');

  modal.querySelectorAll('[data-cdx-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      _curTab = btn.dataset.cdxTab;
      renderModalBody();
    });
  });

  const elitesHtml = (_curTab === 'all' || _curTab === 'elites') ? eliteList.map((el) => `
    <div class="cdx-card enemy" style="border-color:${el.stars >= 5 ? 'rgba(250,204,21,0.65)' : 'rgba(56,189,248,0.52)'}">
      <div class="cdx-img-wrap"><img src="${el.img}" alt="" loading="lazy" /></div>
      <div class="cdx-info">
        <div class="cdx-head">
          <strong>${isAr ? el.nameAr : el.nameEn}</strong>
          ${renderDangerStars(el.stars)}
        </div>
        <div style="font-size:9.5px;color:#7dd3fc;font-weight:800;margin-bottom:2px">\ud83c\udf0d ${isAr ? el.biomeAr : el.biomeEn}</div>
        <p class="cdx-desc">${isAr ? el.descAr : el.descEn}</p>
        <div class="cdx-tip">${isAr ? el.tipAr : el.tipEn}</div>
      </div>
    </div>
  `).join('') : '';

  const unitsHtml = (_curTab === 'projectiles' || _curTab === 'elites') ? '' : CODEX_UNITS
    .filter((u) => _curTab === 'all' || u.cat === _curTab)
    .map((u) => `
      <div class="cdx-card ${u.cat === 'civilians' ? 'civ' : 'enemy'}">
        <div class="cdx-img-wrap"><img src="${u.img}" alt="" loading="lazy" /></div>
        <div class="cdx-info">
          <div class="cdx-head">
            <strong>${isAr ? u.nameAr : u.nameEn}</strong>
            ${renderDangerStars(u.danger)}
          </div>
          <p class="cdx-desc">${isAr ? u.descAr : u.descEn}</p>
          <div class="cdx-tip">${isAr ? u.tipAr : u.tipEn}</div>
        </div>
      </div>
    `).join('');

  const projsHtml = (_curTab === 'all' || _curTab === 'projectiles') ? CODEX_PROJECTILES.map((p) => `
      <div class="cdx-card proj">
        <div class="cdx-img-wrap dark"><img src="${p.img}" alt="" loading="lazy" /></div>
        <div class="cdx-info">
          <div class="cdx-head">
            <strong>${isAr ? p.nameAr : p.nameEn}</strong>
            <span class="cdx-proj-tag">AAA</span>
          </div>
          <p class="cdx-desc">${isAr ? p.descAr : p.descEn}</p>
        </div>
      </div>
    `).join('') : '';

  modal.querySelector('#cdx-grid').innerHTML = elitesHtml + unitsHtml + projsHtml;
  const _cg = modal.querySelector('#cdx-grid'); if (_cg) _cg.scrollTop = 0;
}

export function openCodexModal(initialTab = 'all') {
  _curTab = initialTab;
  let modal = document.getElementById('ie-codex-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'ie-codex-modal';
    modal.className = 'cdx-overlay';
    modal.innerHTML = `
      <div class="cdx-sheet">
        <div class="cdx-top">
          <h3 id="cdx-title"></h3>
          <button type="button" id="cdx-close" class="cdx-close-btn">\u2715</button>
        </div>
        <div id="cdx-tabs" class="cdx-tabs"></div>
        <div id="cdx-grid" class="cdx-grid"></div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#cdx-close').addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.add('hidden'); });
  }
  modal.classList.remove('hidden');
  renderModalBody();
}

const _toastQueue = [];
let _toastBusy = false;

function _isHudBannerBlocking() {
  for (const id of ['hud-comms-bar', 'hud-boss-dialogue', 'hud-boss-banner']) {
    const el = document.getElementById(id);
    if (el && !el.classList.contains('hidden')) return true;
  }
  return false;
}

function _pumpCodexToast() {
  if (_toastBusy || !_toastQueue.length) return;
  if (_isHudBannerBlocking()) {
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(_pumpCodexToast, 450);
    return;
  }
  const unit = _toastQueue.shift();
  if (!unit) return;
  _toastBusy = true;
  let toast = document.getElementById('ie-codex-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'ie-codex-toast';
    toast.className = 'cdx-toast hidden';
    document.body.appendChild(toast);
  }
  const isAr = isArabic();
  toast.innerHTML = `
    <img src="${unit.img}" alt="" />
    <div>
      <small>${isAr ? '\ud83d\udcd6 \u0645\u0648\u0633\u0648\u0639\u0629 \u062c\u062f\u064a\u062f\u0629' : '\ud83d\udcd6 Codex Unlocked'}</small>
      <strong>${isAr ? unit.nameAr : unit.nameEn}</strong>
    </div>
  `;
  toast.classList.remove('hidden');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
    _toastBusy = false;
    if (_toastQueue.length) setTimeout(_pumpCodexToast, 320);
  }, 2400);
}

export function notifyCodexEncounter(typeKey) {
  if (!typeKey) return;
  const unit = CODEX_UNITS.find((u) => u.typeKey === typeKey);
  if (!unit) return;
  const seen = loadSeen();
  if (seen.has(unit.id)) return;
  seen.add(unit.id);
  saveSeen(seen);
  _toastQueue.push(unit);
  _pumpCodexToast();
}

function mountCodexButton() {
  if (document.getElementById('btn-open-codex')) return;
  const strip = document.querySelector('.e2-lobby-strip');
  if (!strip) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'btn-open-codex';
  btn.className = 'e2-strip-btn cdx-launch-btn';
  btn.innerHTML = isArabic() ? '\ud83d\udcd6 \u0627\u0644\u0645\u0648\u0633\u0648\u0639\u0629' : '\ud83d\udcd6 Codex';
  btn.addEventListener('click', () => openCodexModal('all'));
  strip.appendChild(btn);
}

export function initCodexUI() {
  if (_inited) return;
  _inited = true;
  mountCodexButton();
  const obs = new MutationObserver(() => mountCodexButton());
  obs.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('ie:codex-seen', (ev) => notifyCodexEncounter(ev.detail?.typeKey));
  window.openCodexModal = openCodexModal;
}

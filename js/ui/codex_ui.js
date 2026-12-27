import { CODEX_UNITS, CODEX_PROJECTILES } from '../config/codex_data.js';
import { getAllBiomeElitesList } from '../config/biome_elites_v442.js';
import { MYTHIC_ITEMS } from '../config/fusion_catalog.js';
import { api } from '../net/api_client.js';
import { audio } from '../engine/audio_synth.js';

const SEEN_KEY = 'ie_codex_seen_v1';
let _inited = false;
let _curTab = 'sovereign';
let _toastTimer = null;

const CODEX_SOV_MILESTONES = Object.freeze([
  { id: 'codex_sov_1',  req: 1,  coins: 1500,  shards: 5 },
  { id: 'codex_sov_3',  req: 3,  coins: 4000,  shards: 12 },
  { id: 'codex_sov_6',  req: 6,  coins: 8000,  shards: 20 },
  { id: 'codex_sov_12', req: 12, coins: 16000, shards: 35 },
  { id: 'codex_sov_20', req: 20, coins: 30000, shards: 60 },
  { id: 'codex_sov_30', req: 30, coins: 60000, shards: 120 }
]);

const SLOT_LABELS = {
  car:     { ar: '🚗 مركبة سيادية',   en: '🚗 Sovereign Car' },
  mech:    { ar: '🤖 روبوت قتالي',     en: '🤖 Combat Mech' },
  primary: { ar: '🔫 سلاح أساسي',      en: '🔫 Primary Weapon' },
  side:    { ar: '⚡ سلاح جانبي',      en: '⚡ Side Wing' },
  drone:   { ar: '🛸 درون اعتراضي',    en: '🛸 Tactical Drone' },
  armor:   { ar: '🛡 درع طاقة',        en: '🛡 Energy Aegis' }
};

function loadSeen() {
  try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); }
  catch { return new Set(); }
}
function saveSeen(set) {
  try { localStorage.setItem(SEEN_KEY, JSON.stringify([...set])); } catch {}
}
function isArabic() { return document.documentElement.lang !== 'en'; }

function renderDangerStars(n) {
  if (!n) return '<span class="cdx-safe">✨ حليف</span>';
  return '<span class="cdx-danger">' + '★'.repeat(Math.min(5, n)) + '</span>';
}

function getSovereignLore(it, isAr) {
  const gradeTag = it.grade || 'T1';
  if (isAr) {
    if (it.subType === 'mech') return `هيكل قتالي مصفّح من رتبة ${gradeTag} صُهر في مفاعلات النواة لاختراق حصار الفصول المتقدمة.`;
    if (it.slot === 'car') return `مركبة هجومية فائقة من رتبة ${gradeTag} تجمع الرشاقة القصوى بضربة خارقة تمحو خطوط العدو.`;
    if (it.slot === 'primary') return `منظومة نيران سيادية (${gradeTag}) ببصمة إطلاق وارتطام عنصرية مخصّصة لتمزيق دروع الزعماء.`;
    if (it.slot === 'side') return `جناح إسناد تكتيكي (${gradeTag}) يغطي المسارات الجانبية بقذائف متخصصة ذات صوت ارتطام مميز.`;
    if (it.slot === 'drone') return `وحدة مرافقة ذكية (${gradeTag}) تعترض مقذوفات العدو وتدعم النيران المستمرة في المعركة.`;
    return `قبة حماية كهرومغناطيسية (${gradeTag}) عالية الصلابة مصممة للصمود أمام موجات الزعماء الغاضبين.`;
  }
  if (it.subType === 'mech') return `${gradeTag} armored combat mech forged in Core reactors to breach endgame siege lines.`;
  if (it.slot === 'car') return `${gradeTag} sovereign chassis pairing extreme agility with a signature bullet-wiping Overcharge.`;
  if (it.slot === 'primary') return `${gradeTag} primary weapon engineered with unique firing & elemental impact acoustics.`;
  if (it.slot === 'side') return `${gradeTag} tactical wing pod securing flanks with specialized elemental ordnance.`;
  if (it.slot === 'drone') return `${gradeTag} autonomous interceptor drone shredding enemy bullets & boosting DPS.`;
  return `${gradeTag} high-capacity reactive energy dome engineered for enraged Boss phases.`;
}

function renderModalBody() {
  const modal = document.getElementById('ie-codex-modal');
  if (!modal) return;
  const isAr = isArabic();
  const sovList = Object.values(MYTHIC_ITEMS);
  const eliteList = getAllBiomeElitesList();
  const totalAll = sovList.length + CODEX_UNITS.length + CODEX_PROJECTILES.length + eliteList.length;

  modal.querySelector('#cdx-title').textContent = isAr
    ? '📖 الموسوعة السيادية والأرشيف الحربي'
    : '📖 Sovereign Codex & War Archive';

  const tabs = [
    { id: 'sovereign',   ar: `👑 السيادي (${sovList.length})`,   en: `👑 Sovereign (${sovList.length})` },
    { id: 'all',         ar: `الكل (${totalAll})`,               en: `All (${totalAll})` },
    { id: 'elites',      ar: `★ نخبة 4-5★ (${eliteList.length})`, en: `★ Elites (${eliteList.length})` },
    { id: 'enemies',     ar: 'الأعداء (10)',                     en: 'Enemies (10)' },
    { id: 'civilians',   ar: 'المدنيون (5)',                     en: 'Civilians (5)' },
    { id: 'projectiles', ar: 'المقذوفات (15)',                   en: 'Projectiles (15)' }
  ];

  modal.querySelector('#cdx-tabs').innerHTML = tabs.map((tb) =>
    `<button type="button" class="cdx-tab ${_curTab === tb.id ? 'active' : ''}" data-cdx-tab="${tb.id}">${isAr ? tb.ar : tb.en}</button>`
  ).join('');

  modal.querySelectorAll('[data-cdx-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.playClick();
      _curTab = btn.dataset.cdxTab;
      renderModalBody();
    });
  });

  const player = api.player || {};
  const ownedMap = player.owned || {};
  const claimsMap = player.extensions?.codexClaims || {};
  const ownedSovCount = sovList.filter((it) => Boolean(ownedMap[it.id])).length;

  let msHtml = '';
  if (_curTab === 'sovereign' || _curTab === 'all') {
    msHtml = `
      <div style="grid-column:1/-1;background:rgba(15,23,42,0.78);border:1px solid rgba(250,204,21,0.35);border-radius:12px;padding:8px 10px;margin-bottom:4px;">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;font-weight:900;color:#fef08a;margin-bottom:5px;">
          <span>👑 ${isAr ? 'تقدّم الإمبراطورية السيادية' : 'Sovereign Empire Progress'}</span>
          <span dir="ltr">${ownedSovCount} / ${sovList.length}</span>
        </div>
        <div class="cdx-sov-bar">
          ${CODEX_SOV_MILESTONES.map((ms) => {
            const isClaimed = Boolean(claimsMap[ms.id]);
            const isReady = !isClaimed && ownedSovCount >= ms.req;
            const cls = isClaimed ? 'claimed' : (isReady ? 'ready' : '');
            const tag = isClaimed ? (isAr ? '✓ تم الاستلام' : '✓ Claimed')
              : (isReady ? (isAr ? '🎁 استلم الآن!' : '🎁 Claim Now!') : `${ownedSovCount}/${ms.req}`);
            return `
              <button type="button" class="cdx-ms-chip ${cls}" data-claim-ms="${ms.id}" ${isReady ? '' : 'disabled'}>
                <span style="color:#facc15">${isAr ? `امتلك ${ms.req}` : `Own ${ms.req}`}</span>
                <span dir="ltr">🪙+${ms.coins.toLocaleString()} • 💎+${ms.shards}</span>
                <span style="font-size:9.5px">${tag}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  const sovHtml = (_curTab === 'sovereign' || _curTab === 'all') ? sovList.map((it) => {
    const owned = Boolean(ownedMap[it.id]);
    const catKey = it.subType === 'mech' ? 'mech' : it.slot;
    const catLbl = SLOT_LABELS[catKey] || SLOT_LABELS.car;
    const canTestAudio = it.slot === 'primary' || it.slot === 'side' || it.slot === 'drone';
    return `
      <div class="cdx-card" style="border-color:${owned ? 'rgba(250,204,21,0.72)' : 'rgba(168,85,247,0.42)'}">
        <div class="cdx-img-wrap dark"><img src="${it.asset}" alt="" loading="lazy" /></div>
        <div class="cdx-info">
          <div class="cdx-head">
            <strong>${isAr ? it.nameAr : it.nameEn}</strong>
            <span style="font-size:10px;font-weight:900;color:${owned ? '#86efac' : '#facc15'}">${it.grade || 'T1'} ${owned ? '✓' : '🔒'}</span>
          </div>
          <div style="font-size:9.5px;color:#c084fc;font-weight:800;margin-bottom:2px">${isAr ? catLbl.ar : catLbl.en}</div>
          <p class="cdx-desc">${getSovereignLore(it, isAr)}</p>
          <div class="cdx-tip">⚡ ${isAr ? it.perkAr : it.perkEn}</div>
          ${canTestAudio ? `<button type="button" class="cdx-snd-btn" data-snd-id="${it.id}" data-snd-fam="${it.vfxFamily || 'ballistic'}" data-snd-slot="${it.slot}">🔊 ${isAr ? 'سماع الإطلاق والارتطام' : 'Test Fire & Impact'}</button>` : ''}
        </div>
      </div>
    `;
  }).join('') : '';

  const elitesHtml = (_curTab === 'all' || _curTab === 'elites') ? eliteList.map((el) => `
    <div class="cdx-card enemy" style="border-color:${el.stars >= 5 ? 'rgba(250,204,21,0.65)' : 'rgba(56,189,248,0.52)'}">
      <div class="cdx-img-wrap"><img src="${el.img}" alt="" loading="lazy" /></div>
      <div class="cdx-info">
        <div class="cdx-head">
          <strong>${isAr ? el.nameAr : el.nameEn}</strong>
          ${renderDangerStars(el.stars)}
        </div>
        <div style="font-size:9.5px;color:#7dd3fc;font-weight:800;margin-bottom:2px">🌍 ${isAr ? el.biomeAr : el.biomeEn}</div>
        <p class="cdx-desc">${isAr ? el.descAr : el.descEn}</p>
        <div class="cdx-tip">${isAr ? el.tipAr : el.tipEn}</div>
      </div>
    </div>
  `).join('') : '';

  const unitsHtml = (_curTab === 'projectiles' || _curTab === 'elites' || _curTab === 'sovereign') ? '' : CODEX_UNITS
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

  const grid = modal.querySelector('#cdx-grid');
  grid.innerHTML = msHtml + sovHtml + elitesHtml + unitsHtml + projsHtml;
  grid.scrollTop = 0;

  grid.querySelectorAll('[data-claim-ms]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (btn.disabled) return;
      btn.disabled = true;
      try {
        await api.claimCodexMilestone(btn.dataset.claimMs);
        audio.playEvoBreakthrough?.();
        renderModalBody();
      } catch (err) {
        btn.disabled = false;
        console.warn('[Codex] Claim failed:', err?.message);
      }
    });
  });

  grid.querySelectorAll('[data-snd-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.previewWeaponAudio?.(btn.dataset.sndId, btn.dataset.sndFam, btn.dataset.sndSlot);
    });
  });
}

export function openCodexModal(initialTab = 'sovereign') {
  _curTab = initialTab || 'sovereign';
  let modal = document.getElementById('ie-codex-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'ie-codex-modal';
    modal.className = 'cdx-overlay';
    modal.innerHTML = `
      <div class="cdx-sheet">
        <div class="cdx-top">
          <h3 id="cdx-title"></h3>
          <button type="button" id="cdx-close" class="cdx-close-btn">✕</button>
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
      <small>${isAr ? '📖 موسوعة جديدة' : '📖 Codex Unlocked'}</small>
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
  btn.innerHTML = isArabic() ? '📖 الموسوعة' : '📖 Codex';
  btn.addEventListener('click', () => openCodexModal('sovereign'));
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

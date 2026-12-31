/**
 * Infinite Evolution — Unified Cloudflare Worker (Phase 2 v1.1.0 #201)
 * Root: Firebase RTDB /ie_world/
 * Includes:
 *  - Full 155-Item Arsenal + Quadratic Upgrades + Upgrade Salvage (70%/90%)
 *  - Auto-Equip Best + 24h Free Test Drive (VIP/Legendary)
 *  - 7 Commanders + Strike Upgrades + 3-Branch Skill Tree + Instant Charge
 *  - Run Validation (Stage Completion Bonus + Collected Road Coins + 75% Fair Consolation + Revive)
 *  - Sham Cash Direct Receipt Submission
 *  - Smart 2% Referral System (Zero-Loss Float + Midnight Syria Cron UTC+3 + Lazy Fallback)
 */

import {
  DEFAULT_LIVE_CONFIG,
  CATALOG_VERSION,
  SCHEMA_VERSION,
  calcUpgradeCost,
  calcCommanderUpgradeCost,
  scoreItemPower,
  resolveCatalog,
  normalizePlayerState
} from './catalog_shared.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Pass',
  'Content-Type': 'application/json; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'no-store'
};

function jsonRes(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS_HEADERS, ...extraHeaders }
  });
}

function round6(num) {
  return Math.round((Number(num) || 0) * 1e6) / 1e6;
}

/* ============================================================================
 * TIMEZONE HELPERS — SYRIA MIDNIGHT (UTC+3)
 * ========================================================================== */
function getSyriaDateInfo(nowMs = Date.now(), offsetHours = 3) {
  const offsetMs = offsetHours * 3600 * 1000;
  const localMs = nowMs + offsetMs;
  const d = new Date(localMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  const dayKey = `${y}-${m}-${day}`;
  const nextMidnightLocalMs = Date.UTC(y, d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0, 0);
  const nextPayoutAtMs = nextMidnightLocalMs - offsetMs;
  const secondsUntilMidnight = Math.max(0, Math.floor((nextPayoutAtMs - nowMs) / 1000));
  return { dayKey, nextPayoutAtMs, secondsUntilMidnight };
}

/* ============================================================================
 * CRYPTO & TOKEN UTILITIES
 * ========================================================================== */
function toBase64Url(bytes) {
  let str = '';
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) str += String.fromCharCode(arr[i]);
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(padded);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr;
}

async function hmacSign(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret || 'ie-dev-secret-change-me'),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return toBase64Url(sig);
}

async function hashPassword(password, salt) {
  const enc = new TextEncoder();
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(`${salt}:${password}`));
  return toBase64Url(buf);
}

async function issueToken(uid, env) {
  const payload = { uid, iat: Date.now(), exp: Date.now() + 30 * 86400 * 1000 };
  const body = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await hmacSign(env.ADMIN_API_SECRET || env.FIREBASE_DB_SECRET, body);
  return `${body}.${sig}`;
}

async function verifyToken(request, env) {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = await hmacSign(env.ADMIN_API_SECRET || env.FIREBASE_DB_SECRET, body);
  if (sig !== expected) return null;
  try {
    const json = JSON.parse(new TextDecoder().decode(fromBase64Url(body)));
    if (!json.uid || (json.exp && Date.now() > json.exp)) return null;
    return json.uid;
  } catch {
    return null;
  }
}

function generateUid(prefix = 'p') {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${hex}`;
}

function generateReferralCode(uid) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let hash = 2166136261;
  for (let i = 0; i < uid.length; i++) {
    hash ^= uid.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let code = 'IE-';
  let v = Math.abs(hash);
  for (let i = 0; i < 6; i++) {
    code += alphabet[v % alphabet.length];
    v = Math.floor(v / alphabet.length) + (i + 7) * 31;
  }
  return code;
}

/* ============================================================================
 * FIREBASE RTDB REST CLIENT (/ie_world)
 * ========================================================================== */
function fbUrl(env, subPath) {
  const base = (env.FIREBASE_DB_URL || 'https://moaath-arena-default-rtdb.firebaseio.com').replace(/\/$/, '');
  const clean = subPath.replace(/^\//, '');
  const auth = env.FIREBASE_DB_SECRET ? `?auth=${encodeURIComponent(env.FIREBASE_DB_SECRET)}` : '';
  return `${base}/ie_world/${clean}.json${auth}`;
}

async function fbGet(env, subPath) {
  const res = await fetch(fbUrl(env, subPath));
  if (!res.ok) throw new Error(`FB GET ${subPath} failed: ${res.status}`);
  return await res.json();
}

async function fbPut(env, subPath, value) {
  const res = await fetch(fbUrl(env, subPath), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(value)
  });
  if (!res.ok) throw new Error(`FB PUT ${subPath} failed: ${res.status}`);
  return await res.json();
}

async function fbPatch(env, subPath, value) {
  const res = await fetch(fbUrl(env, subPath), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(value)
  });
  if (!res.ok) throw new Error(`FB PATCH ${subPath} failed: ${res.status}`);
  return await res.json();
}

async function getLiveConfig(env) {
  let remote = null;
  try { remote = await fbGet(env, 'config'); } catch { remote = null; }
  return {
    ...DEFAULT_LIVE_CONFIG,
    ...(remote || {}),
    sham_cash_wallet: { ...DEFAULT_LIVE_CONFIG.sham_cash_wallet, ...(remote?.sham_cash_wallet || {}) },
    extensions: { ...DEFAULT_LIVE_CONFIG.extensions, ...(remote?.extensions || {}) },
    prices_override: { ...(remote?.prices_override || {}) }
  };
}

async function getPlayer(env, uid) {
  const raw = await fbGet(env, `players/${uid}`);
  if (!raw) return null;
  return normalizePlayerState(uid, raw, generateReferralCode);
}

/**
 * Server-Authoritative Anti-Clock-Tamper Energy Regeneration (1 free attempt / 60 min, cap 6/6)
 * Always uses Cloudflare edge Date.now() — phone clock changes have ZERO effect!
 */
async function syncPlayerEnergy(env, liveCfg, uid, player) {
  const now = Date.now();
  const maxFree = Number(liveCfg.energy_max_free ?? 6);
  const regenMs = Number(liveCfg.energy_regen_ms ?? 3600000);
  const tzOffset = Number(liveCfg.referral_tz_offset_hours ?? 3);
  const { dayKey } = getSyriaDateInfo(now, tzOffset);

  let energy = Math.max(0, Math.floor(Number(player.energy ?? maxFree)));
  let updatedAt = Number(player.energyUpdatedAt || now);
  if (updatedAt > now) updatedAt = now;
  let changed = false;

  if (energy < maxFree) {
    const elapsed = Math.max(0, now - updatedAt);
    const gained = Math.floor(elapsed / regenMs);
    if (gained > 0) {
      energy = Math.min(maxFree, energy + gained);
      updatedAt = energy >= maxFree ? now : (updatedAt + gained * regenMs);
      changed = true;
    }
  } else if (now - updatedAt > regenMs) {
    updatedAt = now;
    changed = true;
  }

  let purchasesToday = Number(player.energyPurchasesToday || 0);
  let purchaseDay = player.energyPurchaseDay || dayKey;
  if (purchaseDay !== dayKey) { purchasesToday = 0; purchaseDay = dayKey; changed = true; }

  let adsToday = Number(player.energyAdsToday || 0);
  let adDay = player.energyAdDay || dayKey;
  if (adDay !== dayKey) { adsToday = 0; adDay = dayKey; changed = true; }

  if (changed) {
    const patch = {
      energy,
      energyUpdatedAt: updatedAt,
      energyPurchasesToday: purchasesToday,
      energyPurchaseDay: purchaseDay,
      energyAdsToday: adsToday,
      energyAdDay: adDay
    };
    await fbPatch(env, `players/${uid}`, patch);
    Object.assign(player, patch);
  }
  return { energy, updatedAt, dayKey, maxFree, regenMs, now };
}

function calcWorkerEnergyPricing(player) {
  const chapter = Math.max(1, Math.ceil((Number(player.campaignStage) || 1) / 7));
  const baseSingle = Math.min(55, 15 + (chapter - 1) * 5);
  const dailyCount = Math.max(0, Math.floor(Number(player.energyPurchasesToday || 0)));
  const mult = 1 + 0.25 * dailyCount;
  return {
    chapter,
    baseSingle,
    dailyCount,
    price1: Math.round(baseSingle * mult),
    price5: Math.round(baseSingle * 4.3 * mult)
  };
}

/* ============================================================================
 * SMART 2% REFERRAL ENGINE — ANTI-ABUSE + MIDNIGHT SYRIA SETTLEMENT
 * ========================================================================== */
async function accrueReferralCommission(env, liveCfg, inviteePlayer, earnedCoins, sourceTag) {
  if (!liveCfg.referral_enabled || !inviteePlayer?.referredBy || earnedCoins <= 0) return;
  // Strict allowlist: Upgrade Salvage, direct packs, refunds, referral payouts are NEVER eligible!
  const allowedSources = new Set(['campaign_run', 'endless_run', 'first_boss_bonus', 'daily_mission', 'ad_reward']);
  if (!allowedSources.has(sourceTag)) return;

  const referrerUid = inviteePlayer.referredBy;
  if (referrerUid === inviteePlayer.uid) return;

  const rate = Number(liveCfg.referral_rate ?? 0.02);
  const commission = round6(earnedCoins * rate);
  if (commission <= 0) return;

  const tzOffset = Number(liveCfg.referral_tz_offset_hours ?? env.REFERRAL_TZ_OFFSET_HOURS ?? 3);
  const { dayKey } = getSyriaDateInfo(Date.now(), tzOffset);

  const accrualPath = `referrals/${referrerUid}/daily_accrual/${dayKey}`;
  const current = (await fbGet(env, accrualPath)) || { totalFloat: 0, activeUids: {}, settled: false };
  const prevUserVal = Number(current.activeUids?.[inviteePlayer.uid] || 0);

  await fbPut(env, accrualPath, {
    totalFloat: round6(Number(current.totalFloat || 0) + commission),
    activeUids: { ...(current.activeUids || {}), [inviteePlayer.uid]: round6(prevUserVal + commission) },
    settled: Boolean(current.settled),
    updatedAt: Date.now()
  });

  const invPath = `referrals/${referrerUid}/invited/${inviteePlayer.uid}`;
  const invRow = (await fbGet(env, invPath)) || {
    uid: inviteePlayer.uid,
    name: inviteePlayer.displayName || 'لاعب',
    joinedAt: inviteePlayer.referralBoundAt || Date.now(),
    totalContributed: 0
  };
  await fbPatch(env, invPath, {
    name: inviteePlayer.displayName || invRow.name,
    totalContributed: round6(Number(invRow.totalContributed || 0) + commission),
    lastActiveDay: dayKey,
    lastActiveAt: Date.now()
  });
}

async function settleReferrerPendingDays(env, liveCfg, referrerUid, options = {}) {
  const tzOffset = Number(liveCfg.referral_tz_offset_hours ?? env.REFERRAL_TZ_OFFSET_HOURS ?? 3);
  const { dayKey: todayKey } = getSyriaDateInfo(Date.now(), tzOffset);
  const forceIncludeToday = Boolean(options.forceIncludeToday);

  const player = await getPlayer(env, referrerUid);
  if (!player) return { settled: false, reason: 'player_not_found' };
  if (player.isGuest && !options.allowGuestTest) {
    return { settled: false, reason: 'guest_account_pending_registration' };
  }

  const accruals = (await fbGet(env, `referrals/${referrerUid}/daily_accrual`)) || {};
  const targetDays = Object.keys(accruals)
    .filter((dk) => accruals[dk] && !accruals[dk].settled && (forceIncludeToday ? dk <= todayKey : dk < todayKey))
    .sort();

  if (targetDays.length === 0) {
    if (player.lastReferralSettledDay !== todayKey) {
      await fbPatch(env, `players/${referrerUid}`, { lastReferralSettledDay: todayKey });
    }
    return { settled: false, reason: 'nothing_pending' };
  }

  let runningFloat = Number(player.referralCarryOver || 0);
  const activeFriendsSet = new Set();
  for (const dk of targetDays) {
    const row = accruals[dk];
    runningFloat = round6(runningFloat + Number(row.totalFloat || 0));
    if (row.activeUids && typeof row.activeUids === 'object') {
      for (const u of Object.keys(row.activeUids)) activeFriendsSet.add(u);
    }
    await fbPatch(env, `referrals/${referrerUid}/daily_accrual/${dk}`, { settled: true, settledAt: Date.now() });
  }

  const payoutInt = Math.floor(runningFloat);
  const newCarryOver = round6(runningFloat - payoutInt);
  const latestDay = targetDays[targetDays.length - 1];

  if (payoutInt >= 1) {
    await fbPut(env, `referrals/${referrerUid}/payout_history/${latestDay}`, {
      dayKey: latestDay,
      coveredDays: targetDays,
      amountCoins: payoutInt,
      rawFloat: round6(runningFloat),
      carryOverAfter: newCarryOver,
      activeFriendsCount: activeFriendsSet.size,
      settledAt: Date.now()
    });
  }

  const existingPopup = player.pendingReferralPopup;
  let nextPopup = existingPopup || null;
  if (payoutInt >= 1) {
    nextPopup = {
      id: `ref_${latestDay}_${Date.now().toString(36)}`,
      dayKey: latestDay,
      amountCoins: Number(existingPopup?.amountCoins || 0) + payoutInt,
      activeFriendsCount: Math.max(activeFriendsSet.size, Number(existingPopup?.activeFriendsCount || 0)),
      carryOverFloat: newCarryOver,
      settledAt: Date.now()
    };
  }

  await fbPatch(env, `players/${referrerUid}`, {
    coins: player.coins + payoutInt,
    referralCarryOver: newCarryOver,
    referralTotalEarned: player.referralTotalEarned + payoutInt,
    lastReferralSettledDay: todayKey,
    pendingReferralPopup: nextPopup
  });

  return { settled: true, referrerUid, payoutInt, newCarryOver, activeFriendsCount: activeFriendsSet.size, dayKey: latestDay };
}

async function runMidnightReferralSettlement(env, options = {}) {
  const liveCfg = await getLiveConfig(env);
  if (!liveCfg.referral_enabled) return { ok: true, skipped: 'disabled' };
  const allReferrals = (await fbGet(env, 'referrals')) || {};
  const results = [];
  for (const uid of Object.keys(allReferrals)) {
    try {
      const r = await settleReferrerPendingDays(env, liveCfg, uid, options);
      if (r.settled) results.push(r);
    } catch (err) {
      results.push({ referrerUid: uid, error: err.message });
    }
  }
  return { ok: true, processedReferrers: Object.keys(allReferrals).length, settledCount: results.filter((r) => r.settled).length, results };
}

/* ============================================================================
 * HTTP ROUTER
 * ========================================================================== */
async function handleRequest(request, env) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });

  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();

  try {
    if (path === '/' || path === '/api/health') {
      const tzOffset = Number(env.REFERRAL_TZ_OFFSET_HOURS || 3);
      return jsonRes({
        ok: true,
        service: 'moaath-arena-worker',
        game: 'Infinite Evolution',
        version: CATALOG_VERSION,
        schemaVersion: SCHEMA_VERSION,
        syriaClock: getSyriaDateInfo(Date.now(), tzOffset)
      });
    }

    if (path === '/api/config/live' && method === 'GET') {
      const liveCfg = await getLiveConfig(env);
      const catalog = resolveCatalog(liveCfg);
      const syriaClock = getSyriaDateInfo(Date.now(), Number(liveCfg.referral_tz_offset_hours ?? 3));
      return jsonRes({ ok: true, config: liveCfg, catalog, serverTimeMs: Date.now(), syriaClock });
    }

    if (path === '/api/auth/guest' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const uid = generateUid('gst');
      const referralCode = generateReferralCode(uid);
      const player = normalizePlayerState(uid, {
        displayName: (body.displayName || '').trim().slice(0, 18) || 'بطل الطريق',
        isGuest: true,
        lang: body.lang === 'en' ? 'en' : 'ar',
        referralCode,
        createdAt: Date.now()
      }, generateReferralCode);
      await fbPut(env, `players/${uid}`, player);
      await fbPut(env, `referral_codes/${referralCode}`, uid);
      const token = await issueToken(uid, env);
      return jsonRes({ ok: true, token, player });
    }

    if (path === '/api/auth/register' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');
      const displayName = String(body.displayName || username).trim().slice(0, 18);

      if (!/^[a-z0-9_]{3,20}$/.test(username)) return jsonRes({ ok: false, error: 'INVALID_USERNAME' }, 400);
      if (password.length < 4 || password.length > 64) return jsonRes({ ok: false, error: 'INVALID_PASSWORD' }, 400);

      const existingAuth = await fbGet(env, `auth_users/${username}`);
      if (existingAuth) return jsonRes({ ok: false, error: 'USERNAME_TAKEN' }, 409);

      const currentUid = await verifyToken(request, env);
      let uid = currentUid || generateUid('usr');
      let existingPlayer = currentUid ? await getPlayer(env, currentUid) : null;
      if (existingPlayer && !existingPlayer.isGuest) {
        uid = generateUid('usr');
        existingPlayer = null;
      }

      const salt = generateUid('slt');
      const passHash = await hashPassword(password, salt);
      const referralCode = existingPlayer?.referralCode || generateReferralCode(uid);
      const player = normalizePlayerState(uid, {
        ...(existingPlayer || {}),
        displayName: displayName || username,
        username,
        isGuest: false,
        referralCode
      }, generateReferralCode);

      await fbPut(env, `players/${uid}`, player);
      await fbPut(env, `referral_codes/${referralCode}`, uid);
      await fbPut(env, `auth_users/${username}`, { uid, salt, passHash, createdAt: Date.now() });
      const token = await issueToken(uid, env);
      return jsonRes({ ok: true, token, player });
    }

    if (path === '/api/auth/login' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');
      const authRow = await fbGet(env, `auth_users/${username}`);
      if (!authRow) return jsonRes({ ok: false, error: 'INVALID_CREDENTIALS' }, 401);
      const checkHash = await hashPassword(password, authRow.salt);
      if (checkHash !== authRow.passHash) return jsonRes({ ok: false, error: 'INVALID_CREDENTIALS' }, 401);
      const player = await getPlayer(env, authRow.uid);
      if (!player) return jsonRes({ ok: false, error: 'PLAYER_NOT_FOUND' }, 404);
      const token = await issueToken(authRow.uid, env);
      return jsonRes({ ok: true, token, player });
    }

    if (path === '/api/admin/referral/settle-now' && method === 'POST') {
      const pass = request.headers.get('X-Admin-Pass') || '';
      const validPass = env.ADMIN_PASS || env.ADMIN_API_SECRET;
      if (!validPass || pass !== validPass) return jsonRes({ ok: false, error: 'UNAUTHORIZED_ADMIN' }, 403);
      const body = await request.json().catch(() => ({}));
      return jsonRes(await runMidnightReferralSettlement(env, {
        forceIncludeToday: Boolean(body.includeToday),
        allowGuestTest: Boolean(body.allowGuestTest)
      }));
    }

    
      // --- v3.2.0 (#320): HOSTED MOBILE ADMIN PANEL (/admin) & ADMIN ROUTES (ABOVE verifyToken) ---
      if ((path === '/admin' || path === '/admin/sham') && method === 'GET') {
        const html = "<!doctype html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n  <meta charset=\"utf-8\" />\n  <meta name=\"viewport\" content=\"width=device-width,initial-scale=1\" />\n  <title>Sham Cash Admin - Infinite Evolution</title>\n  <style>\n    body{margin:0;padding:14px;font-family:system-ui,sans-serif;background:#070c18;color:#f8fafc}\n    h1{font-size:18px;margin:0 0 12px;color:#facc15}\n    .card{background:#0f172a;border:1px solid #1e293b;border-radius:12px;padding:12px;margin-bottom:12px}\n    label{display:block;font-size:12px;color:#94a3b8;margin-bottom:4px}\n    input{width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid #334155;background:#020617;color:#fff;margin-bottom:8px;font-size:14px}\n    button{padding:10px 14px;border:none;border-radius:8px;font-weight:700;cursor:pointer;font-size:13px}\n    .btn-gold{background:#f59e0b;color:#020617;width:100%}\n    .btn-green{background:#10b981;color:#020617;flex:1}\n    .btn-red{background:#ef4444;color:#fff}\n    .btn-cyan{background:#0ea5e9;color:#020617;width:100%}\n    .meta{font-size:12.5px;color:#cbd5e1;line-height:1.65}\n    .actions{display:flex;gap:8px;margin-top:8px}\n    .msg{font-size:13px;margin-top:8px;color:#4ade80;font-weight:700}\n    .err{color:#f87171}\n  </style>\n</head>\n<body>\n  <h1 id=\"adm-title\">Sham Cash Admin - Infinite Evolution</h1>\n  <div class=\"card\">\n    <label id=\"lbl-pass\">Admin Password</label>\n    <input id=\"pass\" type=\"password\" placeholder=\"Admin Password\" />\n    <button class=\"btn-cyan\" id=\"btn-load\" onclick=\"loadReceipts()\">Load Pending Receipts</button>\n    <div id=\"status\" class=\"msg\"></div>\n  </div>\n  <div class=\"card\">\n    <label id=\"lbl-grant\">Manual Grant</label>\n    <input id=\"m-id\" type=\"text\" placeholder=\"IE-7K9M2P / p_xxxx / username\" />\n    <input id=\"m-coins\" type=\"number\" placeholder=\"500\" />\n    <input id=\"m-note\" type=\"text\" placeholder=\"Sham Cash Ref (optional)\" />\n    <button class=\"btn-gold\" id=\"btn-grant\" onclick=\"manualGrant()\">Grant Coins Instantly</button>\n    <div id=\"m-msg\" class=\"msg\"></div>\n  </div>\n  <div id=\"list\"></div>\n<script>\ndocument.getElementById('adm-title').textContent = '\\u0644\\u0648\\u062d\\u0629 \\u0627\\u0639\\u062a\\u0645\\u0627\\u062f \\u0634\\u0627\\u0645 \\u0643\\u0627\\u0634 \\u2014 \\u062a\\u0637\\u0648\\u0631 \\u0644\\u0627\\u0646\\u0647\\u0627\\u0626\\u064a';\ndocument.getElementById('lbl-pass').textContent = '\\u0643\\u0644\\u0645\\u0629 \\u0645\\u0631\\u0648\\u0631 \\u0627\\u0644\\u0645\\u0634\\u0631\\u0641 (ADMIN_PASS / ADMIN_API_SECRET)';\ndocument.getElementById('btn-load').textContent = '\\u062a\\u062d\\u0645\\u064a\\u0644 \\u0627\\u0644\\u0637\\u0644\\u0628\\u0627\\u062a \\u0627\\u0644\\u0645\\u0639\\u0644\\u0651\\u0642\\u0629';\ndocument.getElementById('lbl-grant').textContent = '\\u0634\\u062d\\u0646 \\u064a\\u062f\\u0648\\u064a \\u0645\\u0628\\u0627\\u0634\\u0631 (\\u0643\\u0648\\u062f \\u0627\\u0644\\u0625\\u062d\\u0627\\u0644\\u0629 IE-XXXXXX \\u0623\\u0648 \\u0627\\u0633\\u0645 \\u0627\\u0644\\u0645\\u0633\\u062a\\u062e\\u062f\\u0645 \\u0623\\u0648 uid)';\ndocument.getElementById('btn-grant').textContent = '\\u0625\\u0636\\u0627\\u0641\\u0629 \\u0627\\u0644\\u0639\\u0645\\u0644\\u0627\\u062a \\u0641\\u0648\\u0631\\u0627\\u064b';\n\nconst passEl = document.getElementById('pass');\npassEl.value = localStorage.getItem('ie_adm_p') || '';\nfunction hdrs() {\n  localStorage.setItem('ie_adm_p', passEl.value.trim());\n  return { 'Content-Type': 'application/json', 'X-Admin-Pass': passEl.value.trim() };\n}\nfunction esc(s) {\n  return String(s || '').replace(/[&<>\"']/g, function(c) {\n    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' }[c];\n  });\n}\nasync function loadReceipts() {\n  const st = document.getElementById('status');\n  st.className = 'msg';\n  st.textContent = '...';\n  try {\n    const r = await fetch('/api/admin/sham-receipts?status=pending', { headers: hdrs() });\n    const d = await r.json();\n    if (!d.ok) throw new Error(d.error || ('HTTP ' + r.status));\n    st.textContent = '\\u0627\\u0644\\u0637\\u0644\\u0628\\u0627\\u062a \\u0627\\u0644\\u0645\\u0639\\u0644\\u0651\\u0642\\u0629: ' + d.count;\n    const box = document.getElementById('list');\n    if (!d.receipts || !d.receipts.length) {\n      box.innerHTML = '<div class=\"card\">\\u0644\\u0627 \\u062a\\u0648\\u062c\\u062f \\u0637\\u0644\\u0628\\u0627\\u062a \\u0645\\u0639\\u0644\\u0651\\u0642\\u0629 \\u062d\\u0627\\u0644\\u064a\\u0627\\u064b.</div>';\n      return;\n    }\n    box.innerHTML = d.receipts.map(function(x) {\n      var tx = esc(x.txId);\n      var coins = Math.max(0, Math.floor(Number(x.expectedCoins || x.amountSyp || 0)));\n      return '<div class=\"card\">'\n        + '<div class=\"meta\">'\n        + '<strong>' + esc(x.playerName) + '</strong> (<span dir=\"ltr\">' + esc(x.referralCode || x.uid) + '</span>)<br>'\n        + 'txId: <span dir=\"ltr\">' + tx + '</span><br>'\n        + '\\u0627\\u0644\\u0628\\u0627\\u0642\\u0629: <span dir=\"ltr\">' + esc(x.targetId) + '</span> | '\n        + '\\u0627\\u0644\\u0639\\u0645\\u0644\\u0627\\u062a: <strong dir=\"ltr\">+' + coins + '</strong> | '\n        + '\\u0627\\u0644\\u0645\\u0628\\u0644\\u063a: <strong dir=\"ltr\">' + esc(x.amountSyp) + ' SYP</strong><br>'\n        + '\\u0631\\u0642\\u0645 \\u0627\\u0644\\u062d\\u0648\\u0627\\u0644\\u0629: <span dir=\"ltr\">' + esc(x.senderRef || '-') + '</span>'\n        + '</div>'\n        + '<div class=\"actions\">'\n        + '<button class=\"btn-green\" onclick=\"approveTx(\\'' + tx + '\\',' + coins + ')\">\\u0627\\u0639\\u062a\\u0645\\u0627\\u062f \\u0648\\u0625\\u0636\\u0627\\u0641\\u0629 +' + coins + '</button>'\n        + '<button class=\"btn-red\" onclick=\"rejectTx(\\'' + tx + '\\')\">\\u0631\\u0641\\u0636</button>'\n        + '</div></div>';\n    }).join('');\n  } catch (e) {\n    st.className = 'msg err';\n    st.textContent = e.message;\n  }\n}\nasync function approveTx(txId, coins) {\n  if (!confirm('\\u062a\\u0623\\u0643\\u064a\\u062f \\u0625\\u0636\\u0627\\u0641\\u0629 +' + coins + ' \\u0639\\u0645\\u0644\\u0629 \\u0644\\u0644\\u0637\\u0644\\u0628 ' + txId + '\\u061f')) return;\n  const r = await fetch('/api/admin/sham-receipt/approve', { method: 'POST', headers: hdrs(), body: JSON.stringify({ txId: txId }) });\n  const d = await r.json();\n  alert(d.ok ? ('\\u062a\\u0645\\u062a \\u0627\\u0644\\u0625\\u0636\\u0627\\u0641\\u0629 +' + d.coinsGranted + ' | \\u0627\\u0644\\u0631\\u0635\\u064a\\u062f: ' + d.newBalance) : ('Error: ' + d.error));\n  loadReceipts();\n}\nasync function rejectTx(txId) {\n  if (!confirm('\\u0631\\u0641\\u0636 \\u0627\\u0644\\u0637\\u0644\\u0628 ' + txId + '\\u061f')) return;\n  const r = await fetch('/api/admin/sham-receipt/reject', { method: 'POST', headers: hdrs(), body: JSON.stringify({ txId: txId }) });\n  const d = await r.json();\n  alert(d.ok ? '\\u062a\\u0645 \\u0627\\u0644\\u0631\\u0641\\u0636.' : ('Error: ' + d.error));\n  loadReceipts();\n}\nasync function manualGrant() {\n  const m = document.getElementById('m-msg');\n  m.className = 'msg';\n  m.textContent = '...';\n  try {\n    const r = await fetch('/api/admin/grant-coins', {\n      method: 'POST',\n      headers: hdrs(),\n      body: JSON.stringify({\n        identifier: document.getElementById('m-id').value.trim(),\n        coins: Number(document.getElementById('m-coins').value || 0),\n        note: document.getElementById('m-note').value.trim()\n      })\n    });\n    const d = await r.json();\n    if (!d.ok) throw new Error(d.error || ('HTTP ' + r.status));\n    m.textContent = '\\u062a\\u0645\\u062a \\u0625\\u0636\\u0627\\u0641\\u0629 +' + d.coinsGranted + ' \\u0644\\u0644\\u0627\\u0639\\u0628 ' + d.playerName + ' (\\u0627\\u0644\\u0631\\u0635\\u064a\\u062f: ' + d.newBalance + ')';\n  } catch (e) {\n    m.className = 'msg err';\n    m.textContent = e.message;\n  }\n}\n</script>\n</body>\n</html>\n";
        return new Response(html, {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }
        });
      }

      const isAdminAuth = () => {
        const pass = (request.headers.get('X-Admin-Pass') || '').trim();
        const validSet = [env.ADMIN_PASS, env.ADMIN_API_SECRET].filter(Boolean).map((x) => String(x).trim());
        return Boolean(pass && validSet.includes(pass));
      };

      if (path === '/api/admin/sham-receipts' && method === 'GET') {
        if (!isAdminAuth()) return jsonRes({ ok: false, error: 'UNAUTHORIZED_ADMIN' }, 403);
        const statusFilter = (url.searchParams.get('status') || '').toLowerCase();
        const all = (await fbGet(env, 'sham_receipts')) || {};
        let list = Object.values(all).filter(Boolean);
        if (statusFilter && statusFilter !== 'all') {
          list = list.filter((r) => String(r.status || 'pending').toLowerCase() === statusFilter);
        }
        list.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
        return jsonRes({ ok: true, count: list.length, receipts: list.slice(0, 100) });
      }

      if (path === '/api/admin/sham-receipt/approve' && method === 'POST') {
        if (!isAdminAuth()) return jsonRes({ ok: false, error: 'UNAUTHORIZED_ADMIN' }, 403);
        const body = await request.json().catch(() => ({}));
        const txId = String(body.txId || '').trim();
        if (!txId) return jsonRes({ ok: false, error: 'MISSING_TX_ID' }, 400);
        const receipt = await fbGet(env, `sham_receipts/${txId}`);
        if (!receipt) return jsonRes({ ok: false, error: 'RECEIPT_NOT_FOUND' }, 404);
        if (receipt.status === 'approved') return jsonRes({ ok: false, error: 'ALREADY_APPROVED', receipt }, 409);

        const targetPlayer = await getPlayer(env, receipt.uid);
        if (!targetPlayer) return jsonRes({ ok: false, error: 'PLAYER_NOT_FOUND' }, 404);

        const liveCfgAdm = await getLiveConfig(env);
        const catAdm = resolveCatalog(liveCfgAdm);
        const pk = (catAdm.coinPacks || []).find((x) => x.id === receipt.targetId);
        const coinsToAdd = Math.max(
          1,
          Math.floor(Number(body.customCoins || receipt.expectedCoins || pk?.coins || receipt.amountSyp || 0))
        );

        const nextCoins = Math.floor(Number(targetPlayer.coins || 0)) + coinsToAdd;
        const exts = { ...(targetPlayer.extensions || {}), lastCoinGrant: { txId, coins: coinsToAdd, at: Date.now() } };
        await fbPatch(env, `players/${receipt.uid}`, { coins: nextCoins, extensions: exts });
        await fbPatch(env, `sham_receipts/${txId}`, {
          status: 'approved',
          coinsGranted: coinsToAdd,
          approvedAt: Date.now()
        });
        return jsonRes({
          ok: true,
          txId,
          uid: receipt.uid,
          playerName: targetPlayer.displayName,
          coinsGranted: coinsToAdd,
          newBalance: nextCoins
        });
      }

      if (path === '/api/admin/sham-receipt/reject' && method === 'POST') {
        if (!isAdminAuth()) return jsonRes({ ok: false, error: 'UNAUTHORIZED_ADMIN' }, 403);
        const body = await request.json().catch(() => ({}));
        const txId = String(body.txId || '').trim();
        if (!txId) return jsonRes({ ok: false, error: 'MISSING_TX_ID' }, 400);
        const receipt = await fbGet(env, `sham_receipts/${txId}`);
        if (!receipt) return jsonRes({ ok: false, error: 'RECEIPT_NOT_FOUND' }, 404);
        await fbPatch(env, `sham_receipts/${txId}`, {
          status: 'rejected',
          rejectReason: String(body.reason || '').slice(0, 120),
          rejectedAt: Date.now()
        });
        return jsonRes({ ok: true, txId, status: 'rejected' });
      }

      if (path === '/api/admin/grant-coins' && method === 'POST') {
        if (!isAdminAuth()) return jsonRes({ ok: false, error: 'UNAUTHORIZED_ADMIN' }, 403);
        const body = await request.json().catch(() => ({}));
        const rawId = String(body.identifier || body.uid || '').trim();
        const coinsToAdd = Math.floor(Number(body.coins || 0));
        if (!rawId || coinsToAdd <= 0 || coinsToAdd > 500000) {
          return jsonRes({ ok: false, error: 'INVALID_GRANT_PARAMS' }, 400);
        }
        let targetUid = rawId;
        if (/^IE-[A-Z0-9]{4,8}$/i.test(rawId)) {
          const mapped = await fbGet(env, `referral_codes/${rawId.toUpperCase()}`);
          if (mapped) targetUid = String(mapped);
        } else if (!rawId.startsWith('p_') && !rawId.startsWith('loc_')) {
          const authRow = await fbGet(env, `auth_users/${rawId.toLowerCase()}`);
          if (authRow?.uid) targetUid = String(authRow.uid);
        }
        const targetPlayer = await getPlayer(env, targetUid);
        if (!targetPlayer) return jsonRes({ ok: false, error: 'PLAYER_NOT_FOUND', triedUid: targetUid }, 404);
        const nextCoins = Math.floor(Number(targetPlayer.coins || 0)) + coinsToAdd;
        const txId = generateUid('adm');
        const extsM = { ...(targetPlayer.extensions || {}), lastCoinGrant: { txId, coins: coinsToAdd, at: Date.now() } };
        await fbPatch(env, `players/${targetUid}`, { coins: nextCoins, extensions: extsM });
        await fbPut(env, `sham_receipts/${txId}`, {
          txId,
          uid: targetUid,
          playerName: targetPlayer.displayName,
          kind: 'coins',
          targetId: 'manual_grant',
          expectedCoins: coinsToAdd,
          coinsGranted: coinsToAdd,
          amountSyp: coinsToAdd,
          senderRef: String(body.note || 'Manual Admin Grant').slice(0, 80),
          status: 'approved',
          createdAt: Date.now(),
          approvedAt: Date.now()
        });
        return jsonRes({
          ok: true,
          txId,
          uid: targetUid,
          playerName: targetPlayer.displayName,
          coinsGranted: coinsToAdd,
          newBalance: nextCoins
        });
      }

      // --- PROTECTED PLAYER ROUTES ---
    const uid = await verifyToken(request, env);
    if (!uid) return jsonRes({ ok: false, error: 'UNAUTHORIZED' }, 401);

    const liveCfg = await getLiveConfig(env);
    let player = await getPlayer(env, uid);
    if (!player) return jsonRes({ ok: false, error: 'PLAYER_NOT_FOUND' }, 404);

    if (path === '/api/player/state' && method === 'GET') {
      const tzOffset = Number(liveCfg.referral_tz_offset_hours ?? 3);
      const { dayKey } = getSyriaDateInfo(Date.now(), tzOffset);
      if (!player.isGuest && player.lastReferralSettledDay !== dayKey) {
        try {
          await settleReferrerPendingDays(env, liveCfg, uid);
          player = await getPlayer(env, uid);
        } catch { /* non-blocking */ }
      }
      await syncPlayerEnergy(env, liveCfg, uid, player);
      return jsonRes({ ok: true, player, serverTimeMs: Date.now() });
    }
// --- v4.5.1: SERVER-AUTHORITATIVE TACTICAL CHIP PURCHASE (NO REFUND EXPLOIT!) ---
    if (path === '/api/chips/buy' && method === 'POST') {
      const { chipId } = await request.json().catch(() => ({}));
      const id = String(chipId || '');
      const chipPrices = {
        chip_boss_breaker: 350,
        chip_crit_overload: 600,
        chip_chain_blast: 420,
        chip_ult_surge: 650,
        chip_drone_overclock: 480,
        chip_shield_amp: 750
      };
      const cost = chipPrices[id];
      if (!cost) return jsonRes({ ok: false, error: 'CHIP_NOT_FOUND' }, 404);
      const exts = { ...(player.extensions || {}) };
      const ownedChips = Array.isArray(exts.ownedChips) ? [...exts.ownedChips] : [];
      if (ownedChips.includes(id)) return jsonRes({ ok: true, chipId: id, alreadyOwned: true, player });
      if (player.coins < cost) return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', required: cost, have: player.coins }, 400);
      const nextCoins = player.coins - cost;
      ownedChips.push(id);
      exts.ownedChips = ownedChips;
      await fbPatch(env, `players/${uid}`, { coins: nextCoins, extensions: exts });
      player.coins = nextCoins;
      player.extensions = exts;
      return jsonRes({ ok: true, chipId: id, cost, player });
    }

        // --- v5.3.0 SOVEREIGN CODEX MILESTONE REWARDS (/api/codex/claim) ---
    if (path === '/api/codex/claim' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const milestoneId = String(body.milestoneId || '');
      const CODEX_MILESTONES = {
        codex_sov_1:  { req: 1,  coins: 1500,  shards: 5 },
        codex_sov_3:  { req: 3,  coins: 4000,  shards: 12 },
        codex_sov_6:  { req: 6,  coins: 8000,  shards: 20 },
        codex_sov_12: { req: 12, coins: 16000, shards: 35 },
        codex_sov_20: { req: 20, coins: 30000, shards: 60 },
        codex_sov_30: { req: 30, coins: 60000, shards: 120 }
      };
      const ms = CODEX_MILESTONES[milestoneId];
      if (!ms) return jsonRes({ ok: false, error: 'MILESTONE_NOT_FOUND' }, 404);
      const exts = (player.extensions && typeof player.extensions === 'object') ? player.extensions : {};
      const claims = (exts.codexClaims && typeof exts.codexClaims === 'object') ? exts.codexClaims : {};
      if (claims[milestoneId]) return jsonRes({ ok: false, error: 'ALREADY_CLAIMED' }, 409);
      const ownedMythCount = Object.keys(player.owned || {}).filter((id) => id.includes('_myth_')).length;
      if (ownedMythCount < ms.req) return jsonRes({ ok: false, error: 'MILESTONE_LOCKED', ownedMythCount, req: ms.req }, 400);
      claims[milestoneId] = Date.now();
      exts.codexClaims = claims;
      player.coins = Math.max(0, Math.floor(Number(player.coins || 0))) + ms.coins;
      const curShards = typeof player.mythicShards === 'number' ? player.mythicShards : Number(exts.mythicShards || 0);
      player.mythicShards = Math.max(0, Math.floor(curShards)) + ms.shards;
      exts.mythicShards = player.mythicShards;
      player.extensions = exts;
      await fbPut(env, `players/${uid}/owned`, ownedMap);
      await fbPatch(env, `players/${uid}`, { coins: nextCoins, mythicShards: nextShards, extensions: exts, equipped: nextEquipped });
      return jsonRes({ ok: true, milestoneId, rewardCoins: ms.coins, rewardShards: ms.shards, player });
    }

    // --- v4.9.0 GARAGE: MYTHIC FUSION LAB (/api/garage/fuse) + 80% UPGRADE COIN REFUND ---
    if (path === '/api/garage/fuse' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const recipeId = String(body.recipeId || '');
      const sacrificeIds = Array.from(new Set(Array.isArray(body.sacrificeIds) ? body.sacrificeIds.map(String) : []));
      const _mkSrvRec = (outputId, slot, grade, costCoins, shardsRequired) => {
      // v6.0.0: Synced with Client Book 1 Lv.30 cap (T1/T2 forgeable in Book 1, T3-T5 in Book 2!)
      const reqs = grade === 'T1' ? [{ slot, minTier: 'std', minLevel: 30 }, { slot, minTier: 'std', minLevel: 30 }]
        : grade === 'T2' ? [{ slot, minTier: 'vip', minLevel: 25 }, { slot, minTier: 'std', minLevel: 30 }]
          : grade === 'T3' ? [{ slot, minTier: 'vip', minLevel: 45 }, { slot, minTier: 'vip', minLevel: 45 }]
          : grade === 'T4' ? [{ slot, minTier: 'leg', minLevel: 40 }, { slot, minTier: 'vip', minLevel: 50 }]
          : [{ slot, minTier: 'leg', minLevel: 50 }, { slot, minTier: 'leg', minLevel: 50 }];
        return { outputId, slot, costCoins, shardsRequired, reqs };
      };
      const FUSION_RECIPES_MAP = {
        recipe_car_myth_01:      _mkSrvRec('car_myth_01',      'car',     'T1', 8000,  25),
        recipe_car_myth_03:      _mkSrvRec('car_myth_03',      'car',     'T2', 14000, 45),
        recipe_car_myth_04:      _mkSrvRec('car_myth_04',      'car',     'T3', 22000, 70),
        recipe_car_myth_05:      _mkSrvRec('car_myth_05',      'car',     'T4', 34000, 100),
        recipe_car_myth_06:      _mkSrvRec('car_myth_06',      'car',     'T5', 50000, 140),
        recipe_mech_myth_01:     _mkSrvRec('mech_myth_01',     'car',     'T1', 9500,  25),
        recipe_mech_myth_02:     _mkSrvRec('mech_myth_02',     'car',     'T2', 16500, 45),
        recipe_mech_myth_03:     _mkSrvRec('mech_myth_03',     'car',     'T3', 26000, 70),
        recipe_mech_myth_04:     _mkSrvRec('mech_myth_04',     'car',     'T4', 40000, 100),
        recipe_car_myth_02:      _mkSrvRec('car_myth_02',      'car',     'T5', 60000, 140),
        recipe_wpn_pri_myth_01:  _mkSrvRec('wpn_pri_myth_01',  'primary', 'T1', 8000,  25),
        recipe_wpn_pri_myth_03:  _mkSrvRec('wpn_pri_myth_03',  'primary', 'T2', 14000, 45),
        recipe_wpn_pri_myth_04:  _mkSrvRec('wpn_pri_myth_04',  'primary', 'T3', 22000, 70),
        recipe_wpn_pri_myth_05:  _mkSrvRec('wpn_pri_myth_05',  'primary', 'T4', 34000, 100),
        recipe_wpn_pri_myth_02:  _mkSrvRec('wpn_pri_myth_02',  'primary', 'T5', 50000, 140),
        recipe_drn_myth_01:      _mkSrvRec('drn_myth_01',      'drone',   'T1', 7000,  25),
        recipe_drn_myth_02:      _mkSrvRec('drn_myth_02',      'drone',   'T2', 12000, 45),
        recipe_drn_myth_03:      _mkSrvRec('drn_myth_03',      'drone',   'T3', 19000, 70),
        recipe_drn_myth_04:      _mkSrvRec('drn_myth_04',      'drone',   'T4', 29000, 100),
        recipe_drn_myth_05:      _mkSrvRec('drn_myth_05',      'drone',   'T5', 42000, 140),
        recipe_arm_myth_01:      _mkSrvRec('arm_myth_01',      'armor',   'T1', 7000,  25),
        recipe_arm_myth_02:      _mkSrvRec('arm_myth_02',      'armor',   'T2', 12000, 45),
        recipe_arm_myth_03:      _mkSrvRec('arm_myth_03',      'armor',   'T3', 19000, 70),
        recipe_arm_myth_04:      _mkSrvRec('arm_myth_04',      'armor',   'T4', 29000, 100),
        recipe_arm_myth_05:      _mkSrvRec('arm_myth_05',      'armor',   'T5', 42000, 140),
        recipe_wpn_side_myth_03: _mkSrvRec('wpn_side_myth_03', 'side',    'T1', 8000,  25),
        recipe_wpn_side_myth_04: _mkSrvRec('wpn_side_myth_04', 'side',    'T2', 14000, 45),
        recipe_wpn_side_myth_01: _mkSrvRec('wpn_side_myth_01', 'side',    'T3', 22000, 70),
        recipe_wpn_side_myth_05: _mkSrvRec('wpn_side_myth_05', 'side',    'T4', 34000, 100),
        recipe_wpn_side_myth_02: _mkSrvRec('wpn_side_myth_02', 'side',    'T5', 50000, 140)
      };
      const tRank = { std: 1, vip: 2, leg: 3, mythic: 4 };
      const rec = FUSION_RECIPES_MAP[recipeId];
      if (!rec) return jsonRes({ ok: false, error: 'RECIPE_NOT_FOUND' }, 404);
      if (player.owned?.[rec.outputId]) return jsonRes({ ok: false, error: 'ALREADY_OWNED' }, 409);
      if (sacrificeIds.length !== rec.reqs.length) return jsonRes({ ok: false, error: 'INVALID_SACRIFICE_COUNT' }, 400);

      const { items } = resolveCatalog(liveCfg);
      const ownedMap = { ...(player.owned || {}) };
      for (let i = 0; i < rec.reqs.length; i++) {
        const sid = sacrificeIds[i];
        const own = ownedMap[sid];
        const itDef = items[sid] || player.custom_vault?.[sid];
        const r = rec.reqs[i];
        if (!own || !itDef || itDef.tier === 'mythic' || itDef.slot !== r.slot || (own.level || 1) < r.minLevel || (tRank[itDef.tier] || 0) < (tRank[r.minTier] || 0)) {
          return jsonRes({ ok: false, error: 'MATERIAL_NOT_ELIGIBLE', itemId: sid }, 400);
        }
      }

      const exts = { ...(player.extensions || {}) };
      const cardsSum = Object.values(player.bonusCards || {}).reduce((a, b) => a + Math.max(0, typeof b === 'number' ? b : Number(b?.level || 0)), 0);
      const shardsHave = typeof player.mythicShards === 'number'
        ? Math.max(0, Math.floor(player.mythicShards))
        : (typeof exts.mythicShards === 'number' ? Math.max(0, Math.floor(exts.mythicShards)) : 0);
      if (shardsHave < rec.shardsRequired) return jsonRes({ ok: false, error: 'INSUFFICIENT_SHARDS', required: rec.shardsRequired, have: shardsHave }, 400);
      if ((player.coins || 0) < rec.costCoins) return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', required: rec.costCoins, have: player.coins }, 400);

      let spentSum = 0;
      for (const sid of sacrificeIds) {
        spentSum += Math.max(0, Math.floor(Number(ownedMap[sid]?.spentCoins || 0)));
        delete ownedMap[sid];
      }
      const refundCoins = Math.floor(spentSum * 0.80);
      const nextCoins = Math.max(0, Math.floor(Number(player.coins || 0)) - rec.costCoins + refundCoins);
      const nextShards = Math.max(0, shardsHave - rec.shardsRequired);
      exts.mythicShards = nextShards;
      ownedMap[rec.outputId] = { level: 1, spentCoins: 0 };
      const nextEquipped = { ...(player.equipped || {}), [rec.slot]: rec.outputId };

      await fbPut(env, `players/${uid}/owned`, ownedMap);
      await fbPatch(env, `players/${uid}`, { coins: nextCoins, mythicShards: nextShards, extensions: exts, equipped: nextEquipped });
      player.owned = ownedMap;
      player.coins = nextCoins;
      player.mythicShards = nextShards;
      player.extensions = exts;
      player.equipped = nextEquipped;
      return jsonRes({ ok: true, recipeId, outputId: rec.outputId, refundCoins, player });
    }

        // --- v4.9.7 GARAGE: HIGH-PRICE SOVEREIGN SHARDS COIN SHOP (/api/garage/buy-shards) ---
    if (path === '/api/garage/buy-shards' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const packId = String(body.packId || '');
      const SHARD_PACKS_SRV = {
        shard_p1:  { shards: 1,  costCoins: 450 },
        shard_p5:  { shards: 5,  costCoins: 2150 },
        shard_p15: { shards: 15, costCoins: 6200 },
        shard_p50: { shards: 50, costCoins: 19500 }
      };
      const pk = SHARD_PACKS_SRV[packId];
      if (!pk) return jsonRes({ ok: false, error: 'PACK_NOT_FOUND' }, 404);
      if ((player.coins || 0) < pk.costCoins) {
        return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', required: pk.costCoins, have: player.coins }, 400);
      }
      const curSh = typeof player.mythicShards === 'number'
        ? Math.max(0, Math.floor(player.mythicShards))
        : (typeof player.extensions?.mythicShards === 'number' ? Math.max(0, Math.floor(player.extensions.mythicShards)) : 0);
      const nextCoins = Math.floor(Number(player.coins || 0)) - pk.costCoins;
      const nextShards = curSh + pk.shards;
      const nextExts = { ...(player.extensions || {}), mythicShards: nextShards };
      await fbPatch(env, `players/${uid}`, { coins: nextCoins, mythicShards: nextShards, extensions: nextExts });
      player.coins = nextCoins;
      player.mythicShards = nextShards;
      player.extensions = nextExts;
      return jsonRes({ ok: true, packId, shardsAdded: pk.shards, costCoins: pk.costCoins, player });
    }

    // --- GARAGE: BUY ---
    if (path === '/api/garage/buy' && method === 'POST') {
      const { itemId } = await request.json().catch(() => ({}));
      const { items } = resolveCatalog(liveCfg);
      const item = items[String(itemId || '')];
      if (!item) return jsonRes({ ok: false, error: 'ITEM_NOT_FOUND' }, 404);
      if (player.owned[item.id]) return jsonRes({ ok: false, error: 'ALREADY_OWNED' }, 409);
      if (!item.allowCoins) return jsonRes({ ok: false, error: 'DIRECT_ONLY_ITEM' }, 400);

      const price = Math.max(0, Math.floor(Number(item.coinPrice || 0)));
      if (player.coins < price) return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', required: price, have: player.coins }, 400);

      const nextCoins = player.coins - price;
      const entry = { level: 1, spentCoins: 0 };
      await fbPatch(env, `players/${uid}`, { coins: nextCoins });
      await fbPut(env, `players/${uid}/owned/${item.id}`, entry);

      player.coins = nextCoins;
      player.owned[item.id] = entry;
      if (item.slot === 'drone' && !player.equipped?.drone) {
        player.equipped = { ...(player.equipped || {}), drone: item.id };
        await fbPatch(env, `players/${uid}/equipped`, { drone: item.id });
      }
      return jsonRes({ ok: true, itemId: item.id, coins: nextCoins, player });
    }

    // --- GARAGE: UPGRADE (QUADRATIC) ---
    if (path === '/api/garage/upgrade' && method === 'POST') {
      const { itemId } = await request.json().catch(() => ({}));
      const id = String(itemId || '');
      const owned = player.owned[id];
      if (!owned) return jsonRes({ ok: false, error: 'ITEM_NOT_OWNED' }, 400);

      const { items } = resolveCatalog(liveCfg);
      const item = items[id] || player.custom_vault?.[id];
      const tier = item?.tier || 'std';
    const curLv = Math.max(1, Math.floor(Number(owned.level || 1)));
    const curBook = Math.max(1, Math.min(5, Math.floor(Number(player.currentBook || 1))));
    const bookMaxLv = curBook * 30;
    if (curLv >= bookMaxLv) {
      return jsonRes({ ok: false, error: 'BOOK_CURRENCY_LOCKED', requiredBook: Math.min(5, curBook + 1), maxLevel: bookMaxLv }, 400);
    }
    const cost = calcUpgradeCost(tier, curLv);
      if (player.coins < cost) return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', cost, have: player.coins }, 400);

      const nextCoins = player.coins - cost;
      const nextEntry = { ...owned, level: curLv + 1, spentCoins: Math.floor(Number(owned.spentCoins || 0)) + cost };
      await fbPatch(env, `players/${uid}`, { coins: nextCoins });
      await fbPut(env, `players/${uid}/owned/${id}`, nextEntry);

      player.coins = nextCoins;
      player.owned[id] = nextEntry;
      return jsonRes({ ok: true, itemId: id, newLevel: nextEntry.level, cost, player });
    }

    // --- GARAGE: OVERCHARGE CAPACITOR UPGRADE (Lv.1 -> Lv.10 across all cars) ---
    if (path === '/api/garage/upgrade-capacitor' && method === 'POST') {
      const capCosts = [150, 300, 500, 800, 1200, 1700, 2400, 3300, 4500];
      const curLv = Math.max(1, Math.min(10, Math.floor(Number(player.overchargeCapacitorLevel || 1))));
      if (curLv >= 10) return jsonRes({ ok: false, error: 'MAX_LEVEL' }, 400);
      const cost = capCosts[curLv - 1];
      if (player.coins < cost) return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', cost, have: player.coins }, 400);
      const nextCoins = player.coins - cost;
      const nextLv = curLv + 1;
      await fbPatch(env, `players/${uid}`, { coins: nextCoins, overchargeCapacitorLevel: nextLv });
      player.coins = nextCoins;
      player.overchargeCapacitorLevel = nextLv;
      return jsonRes({ ok: true, newLevel: nextLv, cost, player });
    }

    // --- GARAGE UX #1: UPGRADE SALVAGE (70% Free / 90% Ad — NO referral accrual!) ---
    if (path === '/api/garage/salvage' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const id = String(body.itemId || '');
      const mode = body.mode === 'ad' ? 'ad' : 'free';
      const owned = player.owned[id];
      if (!owned || (owned.level || 1) <= 1 || (owned.spentCoins || 0) <= 0) {
        return jsonRes({ ok: false, error: 'NOTHING_TO_SALVAGE' }, 400);
      }

      const ratio = mode === 'ad'
        ? Number(liveCfg.salvage_ad_ratio ?? 0.90)
        : Number(liveCfg.salvage_free_ratio ?? 0.70);
      const refund = Math.floor(Number(owned.spentCoins) * ratio);
      const nextCoins = player.coins + refund;
      const resetEntry = { level: 1, spentCoins: 0 };

      await fbPatch(env, `players/${uid}`, { coins: nextCoins });
      await fbPut(env, `players/${uid}/owned/${id}`, resetEntry);

      player.coins = nextCoins;
      player.owned[id] = resetEntry;
      return jsonRes({ ok: true, itemId: id, refund, ratio, mode, player });
    }

    // --- GARAGE: EQUIP ---
    if (path === '/api/garage/equip' && method === 'POST') {
      const { itemId } = await request.json().catch(() => ({}));
      const id = String(itemId || '');
      const { items } = resolveCatalog(liveCfg);
      const item = items[id] || player.custom_vault?.[id];
      if (!item) return jsonRes({ ok: false, error: 'ITEM_NOT_FOUND' }, 404);
      if (!player.owned[id] && !player.custom_vault?.[id]) return jsonRes({ ok: false, error: 'ITEM_NOT_OWNED' }, 400);

      await fbPatch(env, `players/${uid}/equipped`, { [item.slot]: id });
      player.equipped[item.slot] = id;
      return jsonRes({ ok: true, slot: item.slot, itemId: id, player });
    }

    // --- GARAGE UX #5: AUTO-EQUIP BEST ACROSS ALL 155 ITEMS ---
    if (path === '/api/garage/auto-equip' && method === 'POST') {
      const { items } = resolveCatalog(liveCfg);
      const slots = ['car', 'primary', 'side', 'armor', 'drone'];
      const bestEquipped = { ...player.equipped };

      for (const slot of slots) {
        let bestId = bestEquipped[slot] || null;
        let bestScore = -1;
        for (const [id, own] of Object.entries(player.owned || {})) {
          const it = items[id] || player.custom_vault?.[id];
          if (!it || it.slot !== slot) continue;
          const sc = scoreItemPower(it, own.level || 1);
          if (sc > bestScore) {
            bestScore = sc;
            bestId = id;
          }
        }
        if (bestId) bestEquipped[slot] = bestId;
      }

      await fbPut(env, `players/${uid}/equipped`, bestEquipped);
      player.equipped = bestEquipped;
      return jsonRes({ ok: true, equipped: bestEquipped, player });
    }

    // --- GARAGE UX #2: FREE TEST DRIVE (1 RUN EVERY 24 HOURS) ---
    if (path === '/api/garage/test-drive' && method === 'POST') {
      const { itemId } = await request.json().catch(() => ({}));
      const id = String(itemId || '');
      const { items } = resolveCatalog(liveCfg);
      const item = items[id];
      if (!item) return jsonRes({ ok: false, error: 'ITEM_NOT_FOUND' }, 404);
      if (item.tier !== 'vip' && item.tier !== 'leg') return jsonRes({ ok: false, error: 'TEST_DRIVE_VIP_LEG_ONLY' }, 400);
      if (player.owned[id]) return jsonRes({ ok: false, error: 'ALREADY_OWNED' }, 409);

      const cooldownMs = Number(liveCfg.test_drive_cooldown_hours ?? 24) * 3600 * 1000;
      const elapsed = Date.now() - Number(player.testDriveLastAt || 0);
      if (elapsed < cooldownMs) {
        return jsonRes({ ok: false, error: 'TEST_DRIVE_COOLDOWN', remainingMs: cooldownMs - elapsed }, 429);
      }

      const activeTestDrive = { itemId: id, slot: item.slot, activatedAt: Date.now() };
      const now = Date.now();
      await fbPatch(env, `players/${uid}`, { testDriveLastAt: now, activeTestDrive });
      player.testDriveLastAt = now;
      player.activeTestDrive = activeTestDrive;
      return jsonRes({ ok: true, activeTestDrive, player });
    }

    // --- COMMANDERS: BUY / UPGRADE / SKILL-NODE / EQUIP ---
    if (path === '/api/commander/buy' && method === 'POST') {
      const { commanderId } = await request.json().catch(() => ({}));
      const id = String(commanderId || '');
      const { commanders } = resolveCatalog(liveCfg);
      const cmd = commanders[id];
      if (!cmd) return jsonRes({ ok: false, error: 'COMMANDER_NOT_FOUND' }, 404);
      if (player.commanders[id]) return jsonRes({ ok: false, error: 'ALREADY_OWNED' }, 409);
      const price = Math.max(0, Math.floor(Number(cmd.coinPrice || 0)));
      if (player.coins < price) return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', required: price }, 400);

      const nextCoins = player.coins - price;
      const entry = { strikeLevel: 1, tree: { offense: 0, duration_range: 0, tactics: 0 } };
      await fbPatch(env, `players/${uid}`, { coins: nextCoins });
      await fbPut(env, `players/${uid}/commanders/${id}`, entry);

      player.coins = nextCoins;
      player.commanders[id] = entry;
      return jsonRes({ ok: true, commanderId: id, player });
    }

    if (path === '/api/commander/upgrade' && method === 'POST') {
      const { commanderId } = await request.json().catch(() => ({}));
      const id = String(commanderId || '');
      const ownedCmd = player.commanders[id];
      if (!ownedCmd) return jsonRes({ ok: false, error: 'COMMANDER_NOT_OWNED' }, 400);
      const { commanders } = resolveCatalog(liveCfg);
      const cmd = commanders[id];
      const curLv = Math.max(1, Math.min(100, Math.floor(Number(ownedCmd.strikeLevel || 1))));
      if (curLv >= 100) return jsonRes({ ok: false, error: 'MAX_LEVEL' }, 400);

      const cost = calcCommanderUpgradeCost(cmd?.tier || 'std', curLv);
      if (player.coins < cost) return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', cost }, 400);

      const nextCoins = player.coins - cost;
      const nextCmd = { ...ownedCmd, strikeLevel: curLv + 1 };
      await fbPatch(env, `players/${uid}`, { coins: nextCoins });
      await fbPut(env, `players/${uid}/commanders/${id}`, nextCmd);

      player.coins = nextCoins;
      player.commanders[id] = nextCmd;
      return jsonRes({ ok: true, commanderId: id, strikeLevel: nextCmd.strikeLevel, cost, player });
    }

    if (path === '/api/commander/skill-node' && method === 'POST') {
      const { commanderId, branch } = await request.json().catch(() => ({}));
      const id = String(commanderId || '');
      const validBranches = new Set(['offense', 'duration_range', 'tactics']);
      if (!validBranches.has(branch)) return jsonRes({ ok: false, error: 'INVALID_BRANCH' }, 400);

      const ownedCmd = player.commanders[id];
      if (!ownedCmd) return jsonRes({ ok: false, error: 'COMMANDER_NOT_OWNED' }, 400);

      const tree = { offense: 0, duration_range: 0, tactics: 0, ...(ownedCmd.tree || {}) };
      const totalUnlockedPoints = Math.floor(Number(ownedCmd.strikeLevel || 1) / 5);
      const spentPoints = (tree.offense || 0) + (tree.duration_range || 0) + (tree.tactics || 0);
      if (spentPoints >= totalUnlockedPoints) {
        return jsonRes({ ok: false, error: 'NO_SKILL_POINTS', unlocked: totalUnlockedPoints, spent: spentPoints }, 400);
      }

      tree[branch] = (tree[branch] || 0) + 1;
      await fbPut(env, `players/${uid}/commanders/${id}/tree`, tree);
      player.commanders[id].tree = tree;
      return jsonRes({ ok: true, commanderId: id, branch, tree, player });
    }

    if (path === '/api/commander/equip' && method === 'POST') {
      const { commanderId } = await request.json().catch(() => ({}));
      const id = String(commanderId || '');
      if (!player.commanders[id]) return jsonRes({ ok: false, error: 'COMMANDER_NOT_OWNED' }, 400);
      await fbPatch(env, `players/${uid}/equipped`, { commander: id });
      player.equipped.commander = id;
      return jsonRes({ ok: true, commanderId: id, player });
    }

    // --- SHOP: INSTANT CHARGE & SHAM CASH RECEIPT ---
    if (path === '/api/shop/buy-instant-charge' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const qty = Math.max(1, Math.min(10, Math.floor(Number(body.qty || 1))));
      const unitPrice = Number(liveCfg.instant_charge_price_coins ?? 60);
      const totalCost = qty === 10 ? 500 : (qty * unitPrice);
      if (player.coins < totalCost) return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', required: totalCost }, 400);

      const nextCoins = player.coins - totalCost;
      const nextCharges = player.instantCharges + qty;
      await fbPatch(env, `players/${uid}`, { coins: nextCoins, instantCharges: nextCharges });
      player.coins = nextCoins;
      player.instantCharges = nextCharges;
      return jsonRes({ ok: true, qty, instantCharges: nextCharges, player });
    }

    if (path === '/api/shop/sham-receipt' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const txId = generateUid('tx');
      const catNow = resolveCatalog(liveCfg);
      const targetId = String(body.targetId || '').slice(0, 48);
      const matchedPack = (catNow.coinPacks || []).find((pk) => pk.id === targetId);
      const expectedCoins = matchedPack ? Number(matchedPack.coins || 0) : Math.max(0, Math.floor(Number(body.amountSyp || 0)));
      const receipt = {
        txId,
        uid,
        playerName: player.displayName || 'Player',
        username: player.username || '',
        referralCode: player.referralCode || '',
        kind: 'coins',
        targetId: matchedPack ? matchedPack.id : targetId,
        expectedCoins,
        amountSyp: matchedPack ? Number(matchedPack.syp || 0) : Math.max(0, Math.floor(Number(body.amountSyp || 0))),
        amountUsd: matchedPack ? Number(matchedPack.usd || 0) : Number(body.amountUsd || 0),
        senderRef: String(body.senderRef || '').trim().slice(0, 64),
        status: 'pending',
        createdAt: Date.now()
      };
      await fbPut(env, `sham_receipts/${txId}`, receipt);
      return jsonRes({ ok: true, txId, receipt });
    }

    // --- ENERGY: BUY EXTRA ATTEMPTS (Chapter + 25% Daily Escalation) & AD REFILL ---
    if (path === '/api/energy/buy' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const qty = Number(body.qty) === 5 ? 5 : 1;
      const sync = await syncPlayerEnergy(env, liveCfg, uid, player);
      const pricing = calcWorkerEnergyPricing(player);
      const cost = qty === 5 ? pricing.price5 : pricing.price1;
      if (player.coins < cost) {
        return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', cost, have: player.coins, pricing, serverTimeMs: sync.now }, 400);
      }
      const nextCoins = player.coins - cost;
      const nextEnergy = player.energy + qty;
      const nextPurchases = (player.energyPurchasesToday || 0) + 1;
      const patch = {
        coins: nextCoins,
        energy: nextEnergy,
        energyUpdatedAt: nextEnergy >= sync.maxFree ? sync.now : player.energyUpdatedAt,
        energyPurchasesToday: nextPurchases,
        energyPurchaseDay: sync.dayKey
      };
      await fbPatch(env, `players/${uid}`, patch);
      Object.assign(player, patch);
      return jsonRes({ ok: true, qty, cost, player, serverTimeMs: Date.now() });
    }

    if (path === '/api/energy/ad-refill' && method === 'POST') {
      const sync = await syncPlayerEnergy(env, liveCfg, uid, player);
      const adMax = Number(liveCfg.energy_ad_daily_max ?? 3);
      if ((player.energyAdsToday || 0) >= adMax) {
        return jsonRes({ ok: false, error: 'AD_LIMIT_REACHED', adMax, serverTimeMs: sync.now }, 400);
      }
      const nextEnergy = player.energy + 1;
      const nextAds = (player.energyAdsToday || 0) + 1;
      const patch = {
        energy: nextEnergy,
        energyUpdatedAt: nextEnergy >= sync.maxFree ? sync.now : player.energyUpdatedAt,
        energyAdsToday: nextAds,
        energyAdDay: sync.dayKey
      };
      await fbPatch(env, `players/${uid}`, patch);
      Object.assign(player, patch);
      return jsonRes({ ok: true, added: 1, player, serverTimeMs: Date.now() });
    }

    // --- RUNS: START (Server-Authoritative 1 Energy Deduct) / REVIVE / SUBMIT ---
    if (path === '/api/run/start' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const mode = String(body.mode || 'campaign');
      const stage = Math.max(1, Math.min(250, Math.floor(Number(body.stage || 1))));
      const sync = await syncPlayerEnergy(env, liveCfg, uid, player);
      if (mode !== 'raid' && mode !== 'skill_league') {
        if (player.energy < 1) {
          return jsonRes({ ok: false, error: 'NO_ENERGY', player, serverTimeMs: sync.now }, 400);
        }
        const wasFull = player.energy >= sync.maxFree;
        const nextEnergy = player.energy - 1;
        const nextUpdatedAt = wasFull ? sync.now : player.energyUpdatedAt;
        await fbPatch(env, `players/${uid}`, { energy: nextEnergy, energyUpdatedAt: nextUpdatedAt });
        player.energy = nextEnergy;
        player.energyUpdatedAt = nextUpdatedAt;
      }

      const runId = generateUid('run');
      await fbPut(env, `active_runs/${uid}/${runId}`, { runId, uid, mode, stage, startedAt: sync.now, revived: false, submitted: false });
      return jsonRes({ ok: true, runId, stage, mode, player, serverTimeMs: sync.now });
    }

    if (path === '/api/run/revive' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const runId = String(body.runId || '');
      const payMethod = body.payMethod === 'ad' ? 'ad' : 'coins';

      if (runId) {
        const activeRun = await fbGet(env, `active_runs/${uid}/${runId}`);
        if (activeRun?.revived) return jsonRes({ ok: false, error: 'ALREADY_REVIVED' }, 409);
        if (activeRun) await fbPatch(env, `active_runs/${uid}/${runId}`, { revived: true });
      }

      if (payMethod === 'coins') {
        const cost = Number(liveCfg.revive_price_coins ?? 30);
        if (player.coins < cost) return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', cost }, 400);
        const nextCoins = player.coins - cost;
        await fbPatch(env, `players/${uid}`, { coins: nextCoins });
        player.coins = nextCoins;
      }

      return jsonRes({ ok: true, payMethod, shieldRatio: 0.5, player });
    }

    if (path === '/api/run/submit' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const runId = String(body.runId || '');
      const stage = Math.max(1, Math.min(250, Math.floor(Number(body.stage || 1))));
      const victory = Boolean(body.victory);
      const bossDefeated = Boolean(body.bossDefeated);
      const bossId = body.bossId ? String(body.bossId) : null;
      const collectedCoinsRaw = Math.max(0, Math.floor(Number(body.roadCoins || 0)));
      const nearMissCoinsRaw = Math.max(0, Math.floor(Number(body.nearMissCoins || 0)));
      const usedInstantCharges = Math.max(0, Math.min(5, Math.floor(Number(body.usedInstantCharges || 0))));
      const meters = Math.max(0, Math.min(65000, Math.floor(Number(body.meters || 0))));

      if (runId) {
        const activeRun = await fbGet(env, `active_runs/${uid}/${runId}`);
        if (activeRun?.submitted) return jsonRes({ ok: false, error: 'RUN_ALREADY_SUBMITTED' }, 409);
        if (activeRun) await fbPatch(env, `active_runs/${uid}/${runId}`, { submitted: true, submittedAt: Date.now() });
      }

      // FIXED VICTORY REWARD MATH: Stage Completion Bonus + Collected Road Coins + Near Miss Bonus!
      const runMode = String(body.mode || 'campaign');
      const raidBossId = body.raidBossId ? String(body.raidBossId) : null;
      const endlessBossKills = Math.max(0, Math.min(20, Math.floor(Number(body.endlessBossKills || 0))));
      const chapter = Math.ceil(stage / 7);
      const subStage = ((stage - 1) % 7) + 1;
      const raidTable = {
        raid_boss_01_ignis:       { coins: 75,  crate: 'crate_bronze', pts: 220,  dmg: 1500 },
        raid_boss_02_zero:        { coins: 110, crate: 'crate_bronze', pts: 320,  dmg: 2400 },
        raid_boss_03_zeus:        { coins: 145, crate: 'crate_silver', pts: 440,  dmg: 3500 },
        raid_boss_04_venom:       { coins: 185, crate: 'crate_silver', pts: 580,  dmg: 4800 },
        raid_boss_05_sonic:       { coins: 230, crate: 'crate_silver', pts: 740,  dmg: 6200 },
        raid_boss_06_singularity: { coins: 285, crate: 'crate_gold',   pts: 950,  dmg: 8000 },
        raid_boss_07_swarm:       { coins: 340, crate: 'crate_gold',   pts: 1200, dmg: 10200 },
        raid_boss_08_prism:       { coins: 410, crate: 'crate_gold',   pts: 1500, dmg: 13000 },
        raid_boss_09_chrono:      { coins: 490, crate: 'crate_omega',  pts: 1900, dmg: 16500 },
        raid_boss_10_omega:       { coins: 650, crate: 'crate_omega',  pts: 2600, dmg: 22000 }
      };
      // v4.8.1: Fair-but-Hard Economy (Difficulty Mult + Real Chapter Bonus + 3-Star Skill + First Clear 2x + Old-Stage Anti-Farm -50%)
      const difficulty = String(body.difficulty || 'normal').toLowerCase();
      const diffMult = (runMode === 'campaign') ? (difficulty === 'nightmare' ? 2.10 : (difficulty === 'heroic' ? 1.50 : 1.0)) : 1.0;
      const stars = Math.max(0, Math.min(3, Math.floor(Number(body.stars || 0))));
      const starMult = (runMode === 'campaign' && victory) ? (stars >= 3 ? 1.35 : (stars === 2 ? 1.15 : 1.0)) : 1.0;
      const maxReachedCh = Math.ceil(Math.max(1, Number(player.campaignStage || 1)) / 7);
      const isOldEasyFarm = (runMode === 'campaign' && difficulty === 'normal' && chapter < maxReachedCh - 2);
      const farmMult = isOldEasyFarm ? 0.50 : 1.0;
      const isFirstClear = (runMode === 'campaign' && victory && stage >= Math.max(1, Number(player.campaignStage || 1)));

      let stageClearBonus = victory ? Math.round((24 + (chapter - 1) * 8 + (subStage - 1) * 2) * diffMult * (isFirstClear ? 2.0 : 1.0) * starMult * farmMult) : 0;
      let maxCollectedCap = Math.round((22 + chapter * 14) * diffMult);
      if (runMode === 'endless') {
        stageClearBonus = Math.min(500, Math.round((Math.min(meters, 80000) / 1000) * 8));
        maxCollectedCap = 120;
      } else if (runMode === 'raid') {
        const rbDef = raidBossId ? raidTable[raidBossId] : null;
        stageClearBonus = (victory && bossDefeated && rbDef) ? Math.round(rbDef.coins * 0.62) : 0;
        maxCollectedCap = 45;
      } else if (runMode === 'skill_league') {
        stageClearBonus = Math.min(60, Math.round((Math.min(meters, 60000) / 1000) * 6));
        maxCollectedCap = 45;
      }
      const clampedCollected = Math.min(collectedCoinsRaw + Math.min(nearMissCoinsRaw, 20), maxCollectedCap);

      // Commander passive coin bonus (Omega +20% + Skill tree tactics +6% per rank)
      const { commanders } = resolveCatalog(liveCfg);
      const eqCmdId = player.equipped?.commander || 'cmd_01_tariq';
      const cmdDef = commanders[eqCmdId];
      const cmdOwned = player.commanders?.[eqCmdId];
      const tacticsRank = Number(cmdOwned?.tree?.tactics || 0);
      const coinMult = (cmdDef?.passive?.coinsMult || 1.0) * (1 + tacticsRank * 0.06);

      const keepRatio = Number(liveCfg.defeat_keep_coins_ratio ?? 0.25);
      const roadBase = victory ? Math.round(clampedCollected * starMult * farmMult) : Math.floor(clampedCollected * keepRatio * farmMult);
      const roadAwarded = Math.round(roadBase * coinMult);
      const stageCoinsAwarded = Math.round(stageClearBonus * coinMult) + roadAwarded;

      let firstBossBonus = 0;
      const firstBossKills = { ...(player.firstBossKills || {}) };
      if (victory && bossDefeated && bossId && !firstBossKills[bossId]) {
        firstBossBonus = 120 + (chapter - 1) * 45;
        firstBossKills[bossId] = Date.now();
      }
      if (runMode === 'endless' && endlessBossKills > 0) {
        // v4.8.1: Distance-verified linear escalating Endless Boss bonus (50, 65, 80...)
        const maxAllowedBosses = Math.min(20, Math.floor(Math.max(0, meters) / 4800));
        const validBosses = Math.min(endlessBossKills, maxAllowedBosses);
        if (validBosses > 0) {
          firstBossBonus += Math.round(validBosses * 50 + 15 * ((validBosses * (validBosses - 1)) / 2));
        }
      }

      let medalBonus = 0;
      const stageMedals = { ...(player.stageMedals || {}) };
      if (victory && runMode === 'campaign' && body.medals && typeof body.medals === 'object') {
        const sKey = `s${stage}`;
        const prevM = { clear: false, kills85: false, rescue: false, noDmg: false, ...(stageMedals[sKey] || {}) };
        for (const mk of ['clear', 'kills85', 'rescue', 'noDmg']) {
          if (body.medals[mk] && !prevM[mk]) {
            prevM[mk] = true;
            medalBonus += 5;
          }
        }
        stageMedals[sKey] = prevM;
      }
      const totalEarned = stageCoinsAwarded + firstBossBonus + medalBonus;
      const nextCampaignStage = (victory && runMode === 'campaign') ? Math.max(player.campaignStage, stage + 1) : player.campaignStage;
      const nextBestMeters = Math.max(player.bestEndlessMeters, runMode === 'endless' ? meters : 0);
      const rbDef2 = (runMode === 'raid' && raidBossId) ? raidTable[raidBossId] : null;
      const leagueGain = runMode === 'endless'
        ? (Math.round((Math.min(meters, 60000) / 100) * 12) + endlessBossKills * 180)
        : (runMode === 'raid' ? ((victory && bossDefeated && rbDef2) ? rbDef2.pts : 40) : (victory ? 90 + chapter * 18 : 20));
      const nextLeague = { tier: 'bronze', weeklyScore: 0, ...(player.league || {}) };
      nextLeague.weeklyScore = Math.max(0, Math.floor(Number(nextLeague.weeklyScore || 0)) + leagueGain);
      nextLeague.tier = nextLeague.weeklyScore >= 40000 ? 'omega' : (nextLeague.weeklyScore >= 15000 ? 'diamond' : (nextLeague.weeklyScore >= 5000 ? 'gold' : (nextLeague.weeklyScore >= 1500 ? 'silver' : 'bronze')));
      const nextExtensions = { ...(player.extensions || {}) };
      if (runMode === 'raid') {
        const { dayKey: rDay } = getSyriaDateInfo(Date.now(), Number(liveCfg.referral_tz_offset_hours ?? 3));
        const prevR = nextExtensions.raidState?.dayKey === rDay ? Number(nextExtensions.raidState.used || 0) : 0;
        nextExtensions.raidState = { dayKey: rDay, used: prevR + 1 };
      }
      if (runMode === 'skill_league') {
        const { dayKey: sDay } = getSyriaDateInfo(Date.now(), Number(liveCfg.referral_tz_offset_hours ?? 3));
        const prevS = nextExtensions.skillState?.dayKey === sDay ? Number(nextExtensions.skillState.used || 0) : 0;
        nextExtensions.skillState = { dayKey: sDay, used: prevS + 1 };
        const skKills = Math.max(0, Math.min(500, Math.floor(Number(body.kills || 0))));
        const skGraze = Math.max(0, Math.min(120, Math.floor(Number(body.grazeCount || 0))));
        const skChain = Math.max(0, Math.min(80, Math.floor(Number(body.chainKills || 0))));
        const skScore = Math.round((Math.min(meters, 60000) / 10) + (skKills * 8) + (skGraze * 15) + (skChain * 25) + (endlessBossKills * 250));
        nextLeague.skillBest = Math.max(Math.floor(Number(nextLeague.skillBest || 0)), skScore);
      }
      if (player.clanId) {
        const cDmg = runMode === 'endless' ? Math.max(300, Math.round(Math.min(meters, 60000) * 0.45)) : (runMode === 'raid' ? ((victory && bossDefeated && rbDef2) ? rbDef2.dmg : 350) : (victory ? 450 : 120));
        try {
          const clanRow = await fbGet(env, `clans/${player.clanId}`);
          if (clanRow) {
            await fbPatch(env, `clans/${player.clanId}`, {
              weeklyDamage: Math.floor(Number(clanRow.weeklyDamage || 0)) + cDmg,
              totalScore: Math.floor(Number(clanRow.totalScore || 0)) + leagueGain
            });
          }
        } catch { /* non-blocking */ }
      }
      const nextBonusCards = { ...(player.bonusCards || {}) };
      if (runMode === 'raid' && victory && bossDefeated && rbDef2?.crate) {
        const rPool = rbDef2.crate === 'crate_omega'
          ? ['card_05','card_10','card_15','card_20','card_25','card_29','card_30']
          : (rbDef2.crate === 'crate_gold'
            ? ['card_04','card_09','card_14','card_19','card_24','card_27','card_28']
            : (rbDef2.crate === 'crate_silver'
              ? ['card_03','card_08','card_13','card_18','card_23','card_26']
              : ['card_01','card_02','card_06','card_07','card_11','card_12']));
        const cid = rPool[Math.floor(Math.random() * rPool.length)];
        const prevC = nextBonusCards[cid];
        const prevLv = typeof prevC === 'number' ? prevC : Number(prevC?.level || 0);
        nextBonusCards[cid] = { level: Math.min(5, prevLv + 1), unlockedAt: prevC?.unlockedAt || Date.now() };
      }
      const nextCoins = player.coins + totalEarned;
      let mythicShardsGain = 0;
      if (runMode === 'raid' && victory && bossDefeated) {
        const rbTier = Number(stage || 1);
        mythicShardsGain = rbTier >= 8 ? 3 : (rbTier >= 5 ? 2 : 1);
      } else if (runMode === 'endless' && endlessBossKills > 0) {
        const maxShBosses = Math.min(4, Math.floor((Math.max(0, meters) + 500) / 4800));
        mythicShardsGain = Math.min(4, Math.min(endlessBossKills, Math.max(1, maxShBosses)));
      } else if (runMode === 'campaign' && victory && bossDefeated) {
        if (difficulty === 'nightmare') mythicShardsGain = 2;
        else if (difficulty === 'heroic' || chapter >= 5) mythicShardsGain = 1;
      }
      const _prevCardsSum = Object.values(player.bonusCards || {}).reduce((a, b) => a + Math.max(0, typeof b === 'number' ? b : Number(b?.level || 0)), 0);
      const _curMythShards = typeof player.mythicShards === 'number'
        ? Math.max(0, Math.floor(player.mythicShards))
        : (typeof nextExtensions.mythicShards === 'number' ? Math.max(0, Math.floor(nextExtensions.mythicShards)) : 0);
      const nextMythicShards = _curMythShards + mythicShardsGain;
      if (mythicShardsGain > 0) {
        nextExtensions.mythicShards = nextMythicShards;
      }
      const nextCharges = Math.max(0, player.instantCharges - usedInstantCharges);

      const tzOffRun = Number(liveCfg.referral_tz_offset_hours ?? 3);
      const { dayKey: runDayKey } = getSyriaDateInfo(Date.now(), tzOffRun);
      const dmRun = (player.dailyMissions && player.dailyMissions.dayKey === runDayKey)
        ? { dayKey: runDayKey, progress: {}, claimed: {}, bonusClaimed: false, ...player.dailyMissions }
        : { dayKey: runDayKey, progress: {}, claimed: {}, bonusClaimed: false };
      dmRun.progress = { ...(dmRun.progress || {}) };
      dmRun.progress.m_runs_2 = Number(dmRun.progress.m_runs_2 || 0) + 1;
      dmRun.progress.m_meters_12k = Number(dmRun.progress.m_meters_12k || 0) + Math.max(1000, meters);
      dmRun.progress.m_coins_100 = Number(dmRun.progress.m_coins_100 || 0) + clampedCollected;
      if (victory || bossDefeated) dmRun.progress.m_win_1 = Number(dmRun.progress.m_win_1 || 0) + 1;
      const runXpGain = (victory ? 25 : 10) + (bossDefeated ? 15 : 0) + (medalBonus > 0 ? 10 : 0);
      const nextSeasonPass = { seasonId: 'S1', xp: 0, vip: false, claimedFree: {}, claimedVip: {}, ...(player.seasonPass || {}) };
      nextSeasonPass.xp = Number(nextSeasonPass.xp || 0) + runXpGain;

      const patchObj = {
        coins: nextCoins,
        instantCharges: nextCharges,
        campaignStage: nextCampaignStage,
        bestEndlessMeters: nextBestMeters,
        firstBossKills,
        stageMedals,
        dailyMissions: dmRun,
        seasonPass: nextSeasonPass,
        league: nextLeague,
        extensions: nextExtensions,
        bonusCards: nextBonusCards,
        // Clear 1-run Test Drive automatically after run completes
        activeTestDrive: null
        };
        await fbPatch(env, `players/${uid}`, patchObj);

        const refTag = runMode === 'endless' ? 'endless_run' : 'campaign_run';
        if (stageCoinsAwarded > 0) await accrueReferralCommission(env, liveCfg, player, stageCoinsAwarded, refTag);
      if (firstBossBonus > 0) await accrueReferralCommission(env, liveCfg, player, firstBossBonus, 'first_boss_bonus');

      Object.assign(player, patchObj);
      if (mythicShardsGain > 0) {
        await fbPatch(env, `players/${uid}`, { mythicShards: nextMythicShards, extensions: nextExtensions });
        player.mythicShards = nextMythicShards;
        player.extensions = nextExtensions;
      }
      return jsonRes({ ok: true, mythicShardsGain,
        victory,
        stageClearBonus: Math.round(stageClearBonus * coinMult),
        roadAwarded,
        stageCoinsAwarded,
        firstBossBonus,
        medalBonus,
        totalEarned,
        keepRatioUsed: victory ? 1 : keepRatio,
        liveopsTracked: true,
        player
      });
    }

    // --- SMART 2% REFERRAL ROUTES ---
    if (path === '/api/referral/bind' && method === 'POST') {
      if (!liveCfg.referral_enabled) return jsonRes({ ok: false, error: 'REFERRAL_DISABLED' }, 400);
      if (player.referredBy) return jsonRes({ ok: false, error: 'ALREADY_BOUND' }, 409);

      const maxStage = Number(liveCfg.referral_bind_max_stage ?? 5);
      const maxWindowMs = Number(liveCfg.referral_bind_window_hours ?? 24) * 3600 * 1000;
      if (player.campaignStage > maxStage && (Date.now() - player.createdAt) > maxWindowMs) {
        return jsonRes({ ok: false, error: 'BIND_WINDOW_EXPIRED' }, 400);
      }

      const body = await request.json().catch(() => ({}));
      const code = String(body.code || '').trim().toUpperCase();
      if (!code || code.length < 4) return jsonRes({ ok: false, error: 'INVALID_CODE' }, 400);

      const referrerUid = await fbGet(env, `referral_codes/${code}`);
      if (!referrerUid) return jsonRes({ ok: false, error: 'CODE_NOT_FOUND' }, 404);
      if (referrerUid === uid) return jsonRes({ ok: false, error: 'SELF_REFERRAL_FORBIDDEN' }, 400);

      const referrer = await getPlayer(env, referrerUid);
      if (!referrer) return jsonRes({ ok: false, error: 'REFERRER_NOT_FOUND' }, 404);
      if (referrer.referredBy === uid) return jsonRes({ ok: false, error: 'CIRCULAR_REFERRAL_FORBIDDEN' }, 400);

      const now = Date.now();
      await fbPatch(env, `players/${uid}`, { referredBy: referrerUid, referralBoundAt: now });
      await fbPut(env, `referrals/${referrerUid}/invited/${uid}`, {
        uid, name: player.displayName || 'بطل الطريق', joinedAt: now, totalContributed: 0, lastActiveDay: null
      });

      player.referredBy = referrerUid;
      player.referralBoundAt = now;
      return jsonRes({ ok: true, referrerName: referrer.displayName, code, player });
    }

    if (path === '/api/referral/stats' && method === 'GET') {
      const tzOffset = Number(liveCfg.referral_tz_offset_hours ?? 3);
      const clock = getSyriaDateInfo(Date.now(), tzOffset);

      if (!player.isGuest && player.lastReferralSettledDay !== clock.dayKey) {
        try {
          await settleReferrerPendingDays(env, liveCfg, uid);
          player = await getPlayer(env, uid);
        } catch { /* non-blocking */ }
      }

      const refRoot = (await fbGet(env, `referrals/${uid}`)) || {};
      const invitedMap = refRoot.invited || {};
      const todayAccrual = refRoot.daily_accrual?.[clock.dayKey] || { totalFloat: 0, activeUids: {} };
      const historyMap = refRoot.payout_history || {};

      const invitedList = Object.values(invitedMap)
        .map((row) => ({
          uid: row.uid,
          name: row.name || 'لاعب',
          joinedAt: Number(row.joinedAt || 0),
          todayContributed: round6(Number(todayAccrual.activeUids?.[row.uid] || 0)),
          totalContributed: round6(Number(row.totalContributed || 0)),
          activeToday: Boolean(todayAccrual.activeUids?.[row.uid] > 0)
        }))
        .sort((a, b) => b.totalContributed - a.totalContributed)
        .slice(0, 50);

      const payoutHistory = Object.values(historyMap)
        .sort((a, b) => (b.settledAt || 0) - (a.settledAt || 0))
        .slice(0, 7);

      const code = player.referralCode;
      return jsonRes({
        ok: true,
        rate: Number(liveCfg.referral_rate ?? 0.02),
        referralCode: code,
        isGuest: player.isGuest,
        referredBy: player.referredBy,
        totalInvited: Object.keys(invitedMap).length,
        activeTodayCount: Object.keys(todayAccrual.activeUids || {}).length,
        todayPendingFloat: round6(Number(todayAccrual.totalFloat || 0)),
        carryOverFloat: round6(Number(player.referralCarryOver || 0)),
        estimatedNextPayoutFloat: round6(Number(todayAccrual.totalFloat || 0) + Number(player.referralCarryOver || 0)),
        totalEarnedCoins: player.referralTotalEarned,
        dayKey: clock.dayKey,
        nextPayoutAtMs: clock.nextPayoutAtMs,
        secondsUntilMidnight: clock.secondsUntilMidnight,
        pendingReferralPopup: player.pendingReferralPopup,
        invitedList,
        payoutHistory,
        shareTextAr: `انضم معي إلى لعبة تطور لانهائي! استخدم كود الإحالة الخاص بي (${code}) وانطلق في السباق القتالي!`,
        shareTextEn: `Join me in Infinite Evolution! Use my referral code (${code}) and start racing!`
      });
    }

    if (path === '/api/player/prologue-complete' && method === 'POST') {
      const already = Boolean(player.prologueDone);
      const bonus = already ? 0 : 40;
      const nextCoins = player.coins + bonus;
      await fbPatch(env, `players/${uid}`, { prologueDone: true, coins: nextCoins });
      player.prologueDone = true;
      player.coins = nextCoins;
      return jsonRes({ ok: true, bonusCoins: bonus, player });
    }

    // --- PHASE E1: SERVER-AUTHORITATIVE LIVEOPS (7-DAY LOGIN, DAILY MISSIONS, SEASON PASS S1) ---
    const workerGrantReward = (pl, rew) => {
      const rarityPools = {
        common:    ['card_01','card_02','card_06','card_07','card_11','card_12','card_16','card_17','card_21','card_22'],
        rare:      ['card_03','card_08','card_13','card_18','card_23','card_26'],
        epic:      ['card_04','card_09','card_14','card_19','card_24','card_27','card_28'],
        legendary: ['card_05','card_10','card_15','card_20','card_25','card_29','card_30']
      };
      const dupRefunds = { common: 25, rare: 55, epic: 120, legendary: 280 };
      let coinsAwarded = Number(rew.coins || 0);
      const xpAwarded = Number(rew.xp || 0);
      const instantAwarded = Number(rew.instant || 0);
      const energyAwarded = Number(rew.energy || 0);
      const cards = [];
      if (rew.crateId) {
        const cntMap = { crate_bronze: [1, 'common'], crate_silver: [2, 'rare'], crate_gold: [3, 'epic'], crate_omega: [4, 'legendary'] };
        const [cnt, guar] = cntMap[rew.crateId] || [1, 'common'];
        pl.bonusCards = { ...(pl.bonusCards || {}) };
        for (let i = 0; i < cnt; i++) {
          const r = Math.random() * 100;
          const rar = i === 0 ? guar : (r < 6 ? 'legendary' : (r < 21 ? 'epic' : (r < 52 ? 'rare' : 'common')));
          const pool = rarityPools[rar];
          const cid = pool[Math.floor(Math.random() * pool.length)];
          const prev = pl.bonusCards[cid];
          const prevLv = typeof prev === 'number' ? prev : Number(prev?.level || 0);
          const isNew = prevLv <= 0;
          const newLevel = Math.min(5, prevLv + 1);
          const dupRefund = isNew ? 0 : dupRefunds[rar];
          coinsAwarded += dupRefund;
          pl.bonusCards[cid] = { level: newLevel, unlockedAt: prev?.unlockedAt || Date.now() };
          cards.push({ id: cid, isNew, newLevel, dupRefund, rarity: rar });
        }
      }
      if (rew.cosmetic) {
        pl.cosmetics = { underglow: 'none', paint: 'default', plate: 'SY-001', owned: [], ...(pl.cosmetics || {}) };
        if (!pl.cosmetics.owned.includes(rew.cosmetic)) pl.cosmetics.owned.push(rew.cosmetic);
      }
      pl.coins = Math.max(0, Number(pl.coins || 0) + coinsAwarded);
      pl.instantCharges = Math.max(0, Number(pl.instantCharges || 0) + instantAwarded);
      if (energyAwarded > 0) pl.energy = Math.max(0, Number(pl.energy || 0) + energyAwarded);
      if (xpAwarded > 0) {
        pl.seasonPass = { seasonId: 'S1', xp: 0, vip: false, claimedFree: {}, claimedVip: {}, ...(pl.seasonPass || {}) };
        pl.seasonPass.xp = Number(pl.seasonPass.xp || 0) + xpAwarded;
      }
      return { coinsAwarded, xpAwarded, instantAwarded, energyAwarded, cards };
    };

    if (path === '/api/liveops/claim-login' && method === 'POST') {
      const tzOffset = Number(liveCfg.referral_tz_offset_hours ?? 3);
      const { dayKey } = getSyriaDateInfo(Date.now(), tzOffset);
      const ls = { day: 1, lastClaimDay: null, ...(player.loginStreak || {}) };
      if (ls.lastClaimDay === dayKey) return jsonRes({ ok: false, error: 'ALREADY_CLAIMED_TODAY' }, 409);
      const rewards7 = [
        { coins: 40, xp: 30 },
        { coins: 60, xp: 35, energy: 1 },
        { coins: 80, xp: 45, crateId: 'crate_bronze' },
        { coins: 100, xp: 50, energy: 1 },
        { coins: 120, xp: 60, instant: 1 },
        { coins: 160, xp: 75, energy: 2 },
        { coins: 260, xp: 120, instant: 1, crateId: 'crate_silver' }
      ];
      const curDay = Math.max(1, Math.min(7, Number(ls.day || 1)));
      const granted = workerGrantReward(player, rewards7[curDay - 1]);
      player.loginStreak = { day: curDay >= 7 ? 1 : curDay + 1, lastClaimDay: dayKey };
      await fbPatch(env, `players/${uid}`, {
        coins: player.coins, instantCharges: player.instantCharges, energy: player.energy,
        bonusCards: player.bonusCards, seasonPass: player.seasonPass, loginStreak: player.loginStreak
      });
      return jsonRes({ ok: true, day: curDay, ...granted, player });
    }

    if (path === '/api/liveops/claim-mission' && method === 'POST') {
      const { missionId } = await request.json().catch(() => ({}));
      const tzOffset = Number(liveCfg.referral_tz_offset_hours ?? 3);
      const { dayKey } = getSyriaDateInfo(Date.now(), tzOffset);
      const dm = (player.dailyMissions && player.dailyMissions.dayKey === dayKey)
        ? { dayKey, progress: {}, claimed: {}, bonusClaimed: false, ...player.dailyMissions }
        : { dayKey, progress: {}, claimed: {}, bonusClaimed: false };
      const mDefs = {
          m_runs_2: { target: 2, coins: 20, xp: 30 },
          m_meters_12k: { target: 12000, coins: 25, xp: 35 },
          m_coins_100: { target: 100, coins: 28, xp: 35 },
          m_upgrade_1: { target: 1, coins: 25, xp: 30 },
          m_win_1: { target: 1, coins: 38, xp: 45 }
        };
      let rew = null;
      if (missionId === 'daily_bonus') {
        const claimedCnt = Object.keys(mDefs).filter((k) => Boolean(dm.claimed[k])).length;
        if (dm.bonusClaimed) return jsonRes({ ok: false, error: 'ALREADY_CLAIMED' }, 409);
        if (claimedCnt < 4) return jsonRes({ ok: false, error: 'MISSION_INCOMPLETE' }, 400);
        dm.bonusClaimed = true;
        rew = { coins: 55, xp: 75, instant: 1, crateId: 'crate_bronze' };
      } else {
        const def = mDefs[String(missionId || '')];
        if (!def) return jsonRes({ ok: false, error: 'MISSION_NOT_FOUND' }, 404);
        if (dm.claimed[missionId]) return jsonRes({ ok: false, error: 'ALREADY_CLAIMED' }, 409);
        if (Number(dm.progress[missionId] || 0) < def.target) return jsonRes({ ok: false, error: 'MISSION_INCOMPLETE' }, 400);
        dm.claimed[missionId] = true;
        rew = def;
      }
      const granted = workerGrantReward(player, rew);
      player.dailyMissions = dm;
      await fbPatch(env, `players/${uid}`, {
        coins: player.coins, instantCharges: player.instantCharges,
        bonusCards: player.bonusCards, seasonPass: player.seasonPass, dailyMissions: dm
      });
      if (granted.coinsAwarded > 0) await accrueReferralCommission(env, liveCfg, player, granted.coinsAwarded, 'daily_mission');
      return jsonRes({ ok: true, missionId, ...granted, player });
    }

    if (path === '/api/liveops/claim-pass' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const lv = Math.floor(Number(body.tier || 0));
      const track = body.track === 'vip' ? 'vip' : 'free';
      if (lv < 1 || lv > 30) return jsonRes({ ok: false, error: 'TIER_NOT_FOUND' }, 404);
      const sp = { seasonId: 'S1', xp: 0, vip: false, claimedFree: {}, claimedVip: {}, ...(player.seasonPass || {}) };
      const unlockedTier = Math.min(30, Math.floor(Number(sp.xp || 0) / 250) + 1);
      if (lv > unlockedTier) return jsonRes({ ok: false, error: 'TIER_LOCKED' }, 400);
      if (track === 'vip' && !sp.vip) return jsonRes({ ok: false, error: 'VIP_REQUIRED' }, 403);
      const bag = track === 'vip' ? (sp.claimedVip = { ...(sp.claimedVip || {}) }) : (sp.claimedFree = { ...(sp.claimedFree || {}) });
      if (bag[`t${lv}`]) return jsonRes({ ok: false, error: 'ALREADY_CLAIMED' }, 409);
      bag[`t${lv}`] = true;
      let rew;
      if (track === 'free') {
        rew = { coins: 15 + lv };
        if (lv === 30) rew = { coins: 160, instant: 1, crateId: 'crate_gold' };
        else if (lv % 5 === 0) rew = { coins: 25 + lv, crateId: lv >= 20 ? 'crate_silver' : 'crate_bronze' };
        else if (lv % 6 === 0) rew = { coins: 20 + lv, instant: 1 };
        else if (lv % 4 === 0) rew = { coins: 18 + lv, energy: 2 };
      } else {
        rew = { coins: 90 + lv * 10 };
        if (lv === 10) rew = { coins: 220, instant: 1, crateId: 'crate_silver', cosmetic: 'paint:solar_gold' };
        else if (lv === 20) rew = { coins: 350, instant: 2, crateId: 'crate_gold', cosmetic: 'underglow:omega_rainbow' };
        else if (lv === 30) rew = { coins: 850, instant: 3, crateId: 'crate_omega', cosmetic: 'paint:omega_prismatic' };
        else if (lv % 5 === 0) rew = { coins: 160 + lv * 8, instant: 1, crateId: lv >= 15 ? 'crate_gold' : 'crate_silver' };
        else if (lv % 3 === 0) rew = { coins: 120 + lv * 8, instant: 1, energy: 2 };
      }
      const granted = workerGrantReward(player, rew);
      player.seasonPass = sp;
      await fbPatch(env, `players/${uid}`, {
        coins: player.coins, instantCharges: player.instantCharges, energy: player.energy,
        bonusCards: player.bonusCards, cosmetics: player.cosmetics, seasonPass: sp
      });
      return jsonRes({ ok: true, tier: lv, track, ...granted, player });
    }

    if (path === '/api/liveops/buy-pass-vip' && method === 'POST') {
      const cost = 1500;
      const sp = { seasonId: 'S1', xp: 0, vip: false, claimedFree: {}, claimedVip: {}, ...(player.seasonPass || {}) };
      if (sp.vip) return jsonRes({ ok: false, error: 'ALREADY_OWNED' }, 409);
      if (player.coins < cost) return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', required: cost }, 400);
      player.coins -= cost;
      sp.vip = true;
      player.seasonPass = sp;
      await fbPatch(env, `players/${uid}`, { coins: player.coins, seasonPass: sp });
      return jsonRes({ ok: true, player });
    }

    // --- PHASE D2: SERVER-AUTHORITATIVE 3D CRATE OPENING & COSMETICS (Schema v3) ---
    if (path === '/api/crate/open' && method === 'POST') {
      const { crateId } = await request.json().catch(() => ({}));
      const specs = {
        crate_bronze: { cost: 90,   cnt: 1, guar: 'common',    cMin: 25,  cMax: 55,  ic: 0.00 },
        crate_silver: { cost: 220,  cnt: 2, guar: 'rare',      cMin: 60,  cMax: 110, ic: 0.08 },
        crate_gold:   { cost: 480,  cnt: 3, guar: 'epic',      cMin: 120, cMax: 220, ic: 0.25 },
        crate_omega:  { cost: 1100, cnt: 4, guar: 'legendary', cMin: 250, cMax: 450, ic: 1.00 }
      };
      const cr = specs[String(crateId || '')];
      if (!cr) return jsonRes({ ok: false, error: 'CRATE_NOT_FOUND' }, 404);
      if (player.coins < cr.cost) return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', required: cr.cost }, 400);

      const rarityPools = {
        common:    ['card_01','card_02','card_06','card_07','card_11','card_12','card_16','card_17','card_21','card_22'],
        rare:      ['card_03','card_08','card_13','card_18','card_23','card_26'],
        epic:      ['card_04','card_09','card_14','card_19','card_24','card_27','card_28'],
        legendary: ['card_05','card_10','card_15','card_20','card_25','card_29','card_30']
      };
      const dupRefunds = { common: 25, rare: 55, epic: 120, legendary: 280 };
      const bonusCards = { ...(player.bonusCards || {}) };
      const cards = [];
      let dupRefundTotal = 0;

      for (let i = 0; i < cr.cnt; i++) {
        const r = Math.random() * 100;
        const rar = i === 0 ? cr.guar : (r < 6 ? 'legendary' : (r < 21 ? 'epic' : (r < 52 ? 'rare' : 'common')));
        const pool = rarityPools[rar];
        const cid = pool[Math.floor(Math.random() * pool.length)];
        const prev = bonusCards[cid];
        const prevLv = typeof prev === 'number' ? prev : Number(prev?.level || 0);
        const isNew = prevLv <= 0;
        const newLevel = Math.min(5, prevLv + 1);
        const dupRefund = isNew ? 0 : dupRefunds[rar];
        dupRefundTotal += dupRefund;
        bonusCards[cid] = { level: newLevel, unlockedAt: prev?.unlockedAt || Date.now() };
        cards.push({ id: cid, isNew, newLevel, dupRefund, rarity: rar });
      }
      const bonusCoins = Math.floor(cr.cMin + Math.random() * (cr.cMax - cr.cMin + 1));
      const bonusInstant = Math.random() < cr.ic ? 1 : 0;
      const totalCoinsBack = bonusCoins + dupRefundTotal;
      const nextCoins = player.coins - cr.cost + totalCoinsBack;
      const nextCharges = player.instantCharges + bonusInstant;

      await fbPatch(env, `players/${uid}`, { coins: nextCoins, instantCharges: nextCharges, bonusCards });
      player.coins = nextCoins;
      player.instantCharges = nextCharges;
      player.bonusCards = bonusCards;
      const crateShardMap = { crate_bronze: 0, crate_silver: 0, crate_gold: 1, crate_omega: 3 };
      const mythicShardsGain = crateShardMap[String(crateId || '')] || 0;
      const _crCardsSum = Object.values(player.bonusCards || {}).reduce((a, b) => a + Math.max(0, typeof b === 'number' ? b : Number(b?.level || 0)), 0);
      const _crCurSh = typeof player.mythicShards === 'number' ? Math.max(0, Math.floor(player.mythicShards)) : (typeof player.extensions?.mythicShards === 'number' ? Math.max(0, Math.floor(player.extensions.mythicShards)) : 0);
      const _crNextSh = _crCurSh + mythicShardsGain;
      const _crExts = { ...(player.extensions || {}), mythicShards: _crNextSh };
      await fbPatch(env, `players/${uid}`, { mythicShards: _crNextSh, extensions: _crExts });
      player.mythicShards = _crNextSh;
      player.extensions = _crExts;
      return jsonRes({ ok: true, mythicShardsGain, crateId, cost: cr.cost, cards, bonusCoins, dupRefundTotal, totalCoinsBack, bonusInstant, player });
    }

    if (path === '/api/cosmetics/buy' && method === 'POST') {
      const { kind, id } = await request.json().catch(() => ({}));
      const prices = {
        paint: { default: 0, midnight_carbon: 180, crimson_fury: 320, arctic_frost: 320, emerald_viper: 380, solar_gold: 450, royal_amethyst: 520, obsidian_chrome: 680, cyber_neon: 850, omega_prismatic: 1400 },
        underglow: { none: 0, electric_cyan: 150, plasma_magenta: 240, inferno_orange: 240, emerald_pulse: 240, arctic_ice: 300, crimson_rage: 360, solar_gold: 380, void_violet: 420, omega_rainbow: 950 }
      };
      const cost = prices[kind]?.[id];
      if (cost === undefined) return jsonRes({ ok: false, error: 'COSMETIC_NOT_FOUND' }, 404);
      const cosmetics = { underglow: 'none', paint: 'default', plate: 'SY-001', owned: [], ...(player.cosmetics || {}) };
      const key = `${kind}:${id}`;
      if (cost > 0 && !cosmetics.owned.includes(key)) {
        if (player.coins < cost) return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', required: cost }, 400);
        player.coins -= cost;
        cosmetics.owned.push(key);
      }
      cosmetics[kind] = id;
      await fbPatch(env, `players/${uid}`, { coins: player.coins, cosmetics });
      player.cosmetics = cosmetics;
      return jsonRes({ ok: true, kind, id, player });
    }

    if (path === '/api/cosmetics/equip' && method === 'POST') {
      const { kind, value } = await request.json().catch(() => ({}));
      if (!['paint', 'underglow', 'plate'].includes(kind)) return jsonRes({ ok: false, error: 'INVALID_COSMETIC' }, 400);
      const cosmetics = { underglow: 'none', paint: 'default', plate: 'SY-001', owned: [], ...(player.cosmetics || {}) };
      const cleanVal = kind === 'plate'
        ? (String(value || 'SY-001').trim().toUpperCase().replace(/[^A-Z0-9\- ]/g, '').slice(0, 8) || 'SY-001')
        : String(value || '');
      cosmetics[kind] = cleanVal;
      await fbPatch(env, `players/${uid}`, { cosmetics });
      player.cosmetics = cosmetics;
      return jsonRes({ ok: true, kind, value: cleanVal, player });
    }

    // --- PHASE E2: LEAGUES, 20 ACHIEVEMENTS & CLANS ROUTES ---
    if (path === '/api/e2/leaderboard' && method === 'GET') {
      const allP = (await fbGet(env, 'players')) || {};
      const list = Object.entries(allP)
        .map(([pid, row]) => ({
          uid: pid,
          displayName: row?.displayName || 'بطل الطريق',
          weeklyScore: Math.max(0, Math.floor(Number(row?.league?.weeklyScore || 0))),
          bestEndlessMeters: Math.max(0, Math.floor(Number(row?.bestEndlessMeters || 0))),
          title: row?.achievements?.activeTitle || '',
          isMe: pid === uid
        }))
        .filter((r) => r.weeklyScore > 0 || r.isMe).sort((a, b) => b.weeklyScore - a.weeklyScore)
        .slice(0, 25);
      const skillList = Object.entries(allP)
        .map(([pid, row]) => ({
          uid: pid,
          displayName: row?.displayName || '\u0628\u0637\u0644 \u0627\u0644\u0637\u0631\u064a\u0642',
          weeklyScore: Math.max(0, Math.floor(Number(row?.league?.skillBest || 0))),
          title: row?.achievements?.activeTitle || '',
          isMe: pid === uid
        }))
        .filter((r) => r.weeklyScore > 0 || r.isMe)
        .sort((a, b) => b.weeklyScore - a.weeklyScore)
        .slice(0, 25);
      return jsonRes({ ok: true, leaderboard: list, skillLeaderboard: skillList });
    }

    if (path === '/api/e2/achievement/claim' && method === 'POST') {
      const { achId } = await request.json().catch(() => ({}));
      const id = String(achId || '');
      const aMap = {
          ach_01_stage7: { metric: 'campaignStage', target: 8, coins: 35, xp: 50, titleAr: 'فاتح الصحراء' },
          ach_02_stage21: { metric: 'campaignStage', target: 22, coins: 60, xp: 75, titleAr: 'سيد النيون' },
          ach_03_stage35: { metric: 'campaignStage', target: 36, coins: 95, xp: 100, titleAr: 'قاهر الجليد' },
          ach_04_stage70: { metric: 'campaignStage', target: 71, coins: 160, xp: 140, titleAr: 'كاسر الحصار' },
          ach_05_stage98: { metric: 'campaignStage', target: 99, coins: 280, xp: 200, titleAr: 'مخترق المدار' },
          ach_06_end_2k: { metric: 'bestEndlessMeters', target: 2500, coins: 40, xp: 60, titleAr: 'عدّاء الطريق' },
          ach_07_end_5k: { metric: 'bestEndlessMeters', target: 5000, coins: 75, xp: 90, titleAr: 'أسطورة البقاء' },
          ach_08_end_12k: { metric: 'bestEndlessMeters', target: 12000, coins: 150, xp: 130, titleAr: 'لا يُقهر' },
          ach_09_end_25k: { metric: 'bestEndlessMeters', target: 25000, coins: 300, xp: 200, titleAr: 'شبح اللانهاية' },
          ach_10_raid_1: { metric: 'raidKillsCount', target: 1, coins: 50, xp: 65, titleAr: 'صياد الغارات' },
          ach_11_raid_5: { metric: 'raidKillsCount', target: 5, coins: 130, xp: 120, titleAr: 'قاهر العمالقة' },
          ach_12_raid_10: { metric: 'raidKillsCount', target: 10, coins: 360, xp: 250, titleAr: 'إمبراطور الغارات' },
          ach_13_cards_5: { metric: 'cardsOwned', target: 5, coins: 40, xp: 55, titleAr: 'جامع البطاقات' },
          ach_14_cards_15: { metric: 'cardsOwned', target: 15, coins: 110, xp: 100, titleAr: 'خزانة النخبة' },
          ach_15_cards_30: { metric: 'cardsOwned', target: 30, coins: 340, xp: 240, titleAr: 'سيد الألبوم' },
          ach_16_arsenal: { metric: 'ownedCount', target: 10, coins: 65, xp: 70, titleAr: 'تاجر الترسانة' },
          ach_17_evo5: { metric: 'maxItemLevel', target: 10, coins: 85, xp: 90, titleAr: 'مهندس التطور' },
          ach_18_cmds: { metric: 'cmdOwnedCount', target: 4, coins: 100, xp: 100, titleAr: 'قائد الطليعة' },
          ach_19_league: { metric: 'weeklyScore', target: 5000, coins: 130, xp: 120, titleAr: 'بطل الدوري الذهبي' },
          ach_20_clan: { metric: 'inClan', target: 1, coins: 55, xp: 70, titleAr: 'روح العشيرة' },
        ach_21_stage140: { metric: 'campaignStage', target: 141, coins: 380, xp: 260, titleAr: '\u0631\u0627\u0626\u062f \u0627\u0644\u0635\u062f\u0639 \u0627\u0644\u0639\u0645\u064a\u0642' },
        ach_22_stage175: { metric: 'campaignStage', target: 176, coins: 500, xp: 350, titleAr: '\u0642\u0627\u0647\u0631 \u0627\u0644\u0635\u062f\u0639' }
        };
      const def = aMap[id];
      if (!def) return jsonRes({ ok: false, error: 'ACHIEVEMENT_NOT_FOUND' }, 404);
      const ach = { claimed: {}, activeTitle: '', ...(player.achievements || {}) };
      ach.claimed = { ...(ach.claimed || {}) };
      if (ach.claimed[id]) return jsonRes({ ok: false, error: 'ALREADY_CLAIMED' }, 409);
        const getMetricVal = (pl, metric) => {
          if (metric === 'campaignStage') return Math.max(1, Number(pl.campaignStage || 1));
          if (metric === 'bestEndlessMeters') return Math.max(0, Number(pl.bestEndlessMeters || 0));
          if (metric === 'raidKillsCount') { const ks = pl.firstBossKills || {}; return Object.keys(ks).filter((k) => k.startsWith('raid_boss_') && Boolean(ks[k])).length; }
          if (metric === 'cardsOwned') return Object.values(pl.bonusCards || {}).filter((v) => (typeof v === 'number' ? v : Number(v?.level || 0)) > 0).length;
          if (metric === 'ownedCount') return Object.keys(pl.owned || {}).length;
          if (metric === 'maxItemLevel') return Object.values(pl.owned || {}).reduce((mx, o) => Math.max(mx, Number(o?.level || 1)), 1);
          if (metric === 'cmdOwnedCount') return Object.keys(pl.commanders || {}).length;
          if (metric === 'weeklyScore') return Math.max(0, Number(pl.league?.weeklyScore || 0));
          if (metric === 'inClan') return pl.clanId ? 1 : 0;
          return 0;
        };
        if (getMetricVal(player, def.metric) < def.target) return jsonRes({ ok: false, error: 'ACHIEVEMENT_LOCKED' }, 400);
      ach.claimed[id] = Date.now();
      if (!ach.activeTitle) ach.activeTitle = def.titleAr;
      const granted = workerGrantReward(player, { coins: def.coins, xp: def.xp });
      player.achievements = ach;
      await fbPatch(env, `players/${uid}`, { coins: player.coins, seasonPass: player.seasonPass, achievements: ach });
      return jsonRes({ ok: true, achId: id, ...granted, player });
    }

    if (path === '/api/e2/title/equip' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const title = String(body.title || '').trim().slice(0, 28);
      const ach = { claimed: {}, activeTitle: '', ...(player.achievements || {}) };
      ach.activeTitle = title;
      player.achievements = ach;
      await fbPatch(env, `players/${uid}`, { achievements: ach });
      return jsonRes({ ok: true, title, player });
    }

    if (path === '/api/e2/clans' && method === 'GET') {
      const allClans = (await fbGet(env, 'clans')) || {};
      const list = Object.values(allClans).sort((a, b) => (b.weeklyDamage || 0) - (a.weeklyDamage || 0)).slice(0, 25);
      const myClan = player.clanId ? (allClans[player.clanId] || null) : null;
      const d = new Date(Date.now() + 3 * 3600 * 1000);
      const wk = `${d.getUTCFullYear()}-W${Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 1)) / 604800000) + 1}`;
      const weeklyClaimed = Boolean(player.extensions?.clanChestClaimedWeek === wk);
      return jsonRes({ ok: true, myClan, weeklyClaimed, clans: list });
    }

    if (path === '/api/e2/clan/create' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const name = String(body.name || '').trim().slice(0, 20);
      const tag = String(body.tag || '').trim().toUpperCase().slice(0, 5);
      const emblem = String(body.emblem || '🛡️').slice(0, 4);
      if (name.length < 3 || tag.length < 2) return jsonRes({ ok: false, error: 'INVALID_CLAN_DATA' }, 400);
      if (player.coins < 250) return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', required: 250 }, 400);
      const cid = generateUid('cln');
      const clanObj = {
        id: cid, name, tag, emblem, leaderUid: uid,
        weeklyDamage: 0, totalScore: Number(player.league?.weeklyScore || 0),
        memberCount: 1, membersList: [{ uid, name: player.displayName || 'بطل الطريق', role: 'leader', contrib: 0 }],
        createdAt: Date.now()
      };
      await fbPut(env, `clans/${cid}`, clanObj);
      player.coins -= 250;
      player.clanId = cid;
      await fbPatch(env, `players/${uid}`, { coins: player.coins, clanId: cid });
      return jsonRes({ ok: true, clan: clanObj, player });
    }

    if (path === '/api/e2/clan/join' && method === 'POST') {
      const { clanId } = await request.json().catch(() => ({}));
      const cid = String(clanId || '');
      const clan = await fbGet(env, `clans/${cid}`);
      if (!clan) return jsonRes({ ok: false, error: 'CLAN_NOT_FOUND' }, 404);
      if ((clan.memberCount || 0) >= 30) return jsonRes({ ok: false, error: 'CLAN_FULL' }, 400);
      const members = Array.isArray(clan.membersList) ? clan.membersList.filter((m) => m.uid !== uid) : [];
      members.push({ uid, name: player.displayName || 'بطل الطريق', role: 'member', contrib: 0 });
      await fbPatch(env, `clans/${cid}`, { memberCount: members.length, membersList: members });
      player.clanId = cid;
      await fbPatch(env, `players/${uid}`, { clanId: cid });
      return jsonRes({ ok: true, clanId: cid, player });
    }

    if (path === '/api/e2/clan/leave' && method === 'POST') {
      if (player.clanId) {
        const clan = await fbGet(env, `clans/${player.clanId}`);
        if (clan && Array.isArray(clan.membersList)) {
          const rem = clan.membersList.filter((m) => m.uid !== uid);
          await fbPatch(env, `clans/${player.clanId}`, { memberCount: rem.length, membersList: rem });
        }
      }
      player.clanId = null;
      await fbPatch(env, `players/${uid}`, { clanId: null });
      return jsonRes({ ok: true, player });
    }

    if (path === '/api/e2/clan/claim-weekly' && method === 'POST') {
      if (!player.clanId) return jsonRes({ ok: false, error: 'NO_CLAN' }, 400);
      const clan = await fbGet(env, `clans/${player.clanId}`);
      if (!clan || Number(clan.weeklyDamage || 0) < 25000) return jsonRes({ ok: false, error: 'CLAN_TARGET_NOT_MET' }, 400);
      const d = new Date(Date.now() + 3 * 3600 * 1000);
      const wk = `${d.getUTCFullYear()}-W${Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 1)) / 604800000) + 1}`;
      const exts = { ...(player.extensions || {}) };
      if (exts.clanChestClaimedWeek === wk) return jsonRes({ ok: false, error: 'ALREADY_CLAIMED' }, 409);
      exts.clanChestClaimedWeek = wk;
      const granted = workerGrantReward(player, { coins: 120, xp: 120, crateId: 'crate_silver' });
      player.extensions = exts;
      await fbPatch(env, `players/${uid}`, { coins: player.coins, bonusCards: player.bonusCards, seasonPass: player.seasonPass, extensions: exts });
      return jsonRes({ ok: true, ...granted, player });
    }

    if (path === '/api/referral/ack-popup' && method === 'POST') {
      await fbPatch(env, `players/${uid}`, { pendingReferralPopup: null });
      return jsonRes({ ok: true });
    }

    return jsonRes({ ok: false, error: 'NOT_FOUND', path }, 404);
  } catch (err) {
    return jsonRes({ ok: false, error: 'INTERNAL_ERROR', message: err.message }, 500);
  }
}

export default {
  async fetch(request, env, ctx) { return handleRequest(request, env, ctx); },
  async scheduled(event, env, ctx) { ctx.waitUntil(runMidnightReferralSettlement(env)); }
};

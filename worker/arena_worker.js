/**
 * Infinite Evolution — Unified Cloudflare Worker (moaath-arena-worker)
 * Root: Firebase RTDB /ie_world/
 * Features:
 *  - Stateless HMAC-SHA256 Auth (Guest + Register + Login)
 *  - Forward-Compatible Schema & Remote Catalog Extensions
 *  - Atomic Garage Buy / Quadratic Upgrade / Equip
 *  - Campaign Run Validation + 75% Fair Consolation + First-Boss Bonus
 *  - Smart 2% Referral System (Zero-Loss Float Accrual + Anti-Abuse)
 *  - Automatic Midnight Syria (UTC+3) Payout via Cloudflare Cron + Lazy Fallback
 */

import {
  DEFAULT_LIVE_CONFIG,
  CATALOG_VERSION,
  SCHEMA_VERSION,
  calcUpgradeCost,
  resolveCatalog,
  normalizePlayerState
} from './catalog_shared.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Pass',
  'Content-Type': 'application/json; charset=utf-8'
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

  // Yesterday key in Syria local time
  const prev = new Date(localMs - 86400000);
  const py = prev.getUTCFullYear();
  const pm = String(prev.getUTCMonth() + 1).padStart(2, '0');
  const pd = String(prev.getUTCDate()).padStart(2, '0');
  const yesterdayKey = `${py}-${pm}-${pd}`;

  // Exact timestamp (UTC ms) of next Syria 00:00:00
  const nextMidnightLocalMs = Date.UTC(y, d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0, 0);
  const nextPayoutAtMs = nextMidnightLocalMs - offsetMs;
  const secondsUntilMidnight = Math.max(0, Math.floor((nextPayoutAtMs - nowMs) / 1000));

  return { dayKey, yesterdayKey, nextPayoutAtMs, secondsUntilMidnight };
}

/* ============================================================================
 * CRYPTO & TOKEN UTILITIES (ZERO-DEPENDENCY WEB CRYPTO)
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
  const payload = {
    uid,
    iat: Date.now(),
    exp: Date.now() + 30 * 86400 * 1000 // 30 days
  };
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
 * FIREBASE RTDB REST CLIENT (ISOLATED UNDER /ie_world)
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
  try {
    remote = await fbGet(env, 'config');
  } catch {
    remote = null;
  }
  return {
    ...DEFAULT_LIVE_CONFIG,
    ...(remote || {}),
    extensions: {
      ...DEFAULT_LIVE_CONFIG.extensions,
      ...(remote?.extensions || {})
    },
    prices_override: {
      ...(remote?.prices_override || {})
    }
  };
}

async function getPlayer(env, uid) {
  const raw = await fbGet(env, `players/${uid}`);
  if (!raw) return null;
  return normalizePlayerState(uid, raw, generateReferralCode);
}

/* ============================================================================
 * SMART 2% REFERRAL ENGINE — ACCRUAL & MIDNIGHT SETTLEMENT
 * ========================================================================== */

/**
 * Accrue 2% exact float commission on REAL GAMEPLAY EARNINGS only.
 * Explicitly excluded: Upgrade Salvage, direct packs, refunds, referral payouts.
 */
async function accrueReferralCommission(env, liveCfg, inviteePlayer, earnedCoins, sourceTag) {
  if (!liveCfg.referral_enabled) return;
  if (!inviteePlayer || !inviteePlayer.referredBy) return;
  if (earnedCoins <= 0) return;

  // Strict allowlist of eligible earning sources (Anti-Abuse)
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
  const current = (await fbGet(env, accrualPath)) || {
    totalFloat: 0,
    activeUids: {},
    settled: false
  };

  const prevUserVal = Number(current.activeUids?.[inviteePlayer.uid] || 0);
  const updatedAccrual = {
    totalFloat: round6(Number(current.totalFloat || 0) + commission),
    activeUids: {
      ...(current.activeUids || {}),
      [inviteePlayer.uid]: round6(prevUserVal + commission)
    },
    settled: Boolean(current.settled),
    updatedAt: Date.now()
  };

  await fbPut(env, accrualPath, updatedAccrual);

  // Also update lifetime contribution for this invited friend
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

/**
 * Settle all unsettled past days (< todayKey) for a single referrer.
 * Atomic-safe: marks each day settled=true, credits integer coins, carries over decimal fraction,
 * writes payout_history, and sets pendingReferralPopup for the elegant reception modal.
 */
async function settleReferrerPendingDays(env, liveCfg, referrerUid, options = {}) {
  const tzOffset = Number(liveCfg.referral_tz_offset_hours ?? env.REFERRAL_TZ_OFFSET_HOURS ?? 3);
  const { dayKey: todayKey } = getSyriaDateInfo(Date.now(), tzOffset);
  const forceIncludeToday = Boolean(options.forceIncludeToday);

  const player = await getPlayer(env, referrerUid);
  if (!player) return { settled: false, reason: 'player_not_found' };

  // Require registered account to receive payouts (guests keep accruing safely until registration!)
  if (player.isGuest && !options.allowGuestTest) {
    return { settled: false, reason: 'guest_account_pending_registration' };
  }

  const accruals = (await fbGet(env, `referrals/${referrerUid}/daily_accrual`)) || {};
  const targetDays = Object.keys(accruals)
    .filter((dk) => {
      const row = accruals[dk];
      if (!row || row.settled) return false;
      return forceIncludeToday ? dk <= todayKey : dk < todayKey;
    })
    .sort();

  if (targetDays.length === 0) {
    if (player.lastReferralSettledDay !== todayKey) {
      await fbPatch(env, `players/${referrerUid}`, { lastReferralSettledDay: todayKey });
    }
    return { settled: false, reason: 'nothing_pending' };
  }

  let runningFloat = Number(player.referralCarryOver || 0);
  let totalCreditedInt = 0;
  const activeFriendsSet = new Set();
  const settledDayKeys = [];

  for (const dk of targetDays) {
    const row = accruals[dk];
    const dayFloat = Number(row.totalFloat || 0);
    runningFloat = round6(runningFloat + dayFloat);
    if (row.activeUids && typeof row.activeUids === 'object') {
      for (const uid of Object.keys(row.activeUids)) activeFriendsSet.add(uid);
    }
    settledDayKeys.push(dk);
    // Mark accrual day settled
    await fbPatch(env, `referrals/${referrerUid}/daily_accrual/${dk}`, {
      settled: true,
      settledAt: Date.now()
    });
  }

  const payoutInt = Math.floor(runningFloat);
  const newCarryOver = round6(runningFloat - payoutInt);
  totalCreditedInt = payoutInt;

  const latestDay = settledDayKeys[settledDayKeys.length - 1];
  const payoutRecord = {
    dayKey: latestDay,
    coveredDays: settledDayKeys,
    amountCoins: payoutInt,
    rawFloat: round6(runningFloat),
    carryOverAfter: newCarryOver,
    activeFriendsCount: activeFriendsSet.size,
    settledAt: Date.now()
  };

  if (payoutInt >= 1) {
    await fbPut(env, `referrals/${referrerUid}/payout_history/${latestDay}`, payoutRecord);
  }

  const existingPopup = player.pendingReferralPopup;
  let nextPopup = existingPopup || null;
  if (payoutInt >= 1) {
    // If player hasn't seen an earlier popup yet, combine gracefully so no reward message is lost
    const prevAmount = Number(existingPopup?.amountCoins || 0);
    nextPopup = {
      id: `ref_${latestDay}_${Date.now().toString(36)}`,
      dayKey: latestDay,
      amountCoins: prevAmount + payoutInt,
      activeFriendsCount: Math.max(activeFriendsSet.size, Number(existingPopup?.activeFriendsCount || 0)),
      carryOverFloat: newCarryOver,
      settledAt: Date.now()
    };
  }

  const playerPatch = {
    coins: player.coins + totalCreditedInt,
    referralCarryOver: newCarryOver,
    referralTotalEarned: player.referralTotalEarned + totalCreditedInt,
    lastReferralSettledDay: todayKey,
    pendingReferralPopup: nextPopup
  };
  await fbPatch(env, `players/${referrerUid}`, playerPatch);

  return {
    settled: true,
    referrerUid,
    payoutInt,
    newCarryOver,
    activeFriendsCount: activeFriendsSet.size,
    dayKey: latestDay
  };
}

/**
 * Batch Midnight Settlement (Called by Cloudflare Cron at 21:00 UTC = 00:00 Syria)
 */
async function runMidnightReferralSettlement(env, options = {}) {
  const liveCfg = await getLiveConfig(env);
  if (!liveCfg.referral_enabled) return { ok: true, skipped: 'disabled' };

  const allReferrals = (await fbGet(env, 'referrals')) || {};
  const referrerUids = Object.keys(allReferrals);
  const results = [];

  for (const uid of referrerUids) {
    try {
      const r = await settleReferrerPendingDays(env, liveCfg, uid, options);
      if (r.settled) results.push(r);
    } catch (err) {
      results.push({ referrerUid: uid, error: err.message });
    }
  }

  return {
    ok: true,
    processedReferrers: referrerUids.length,
    settledCount: results.filter((r) => r.settled).length,
    results
  };
}

/* ============================================================================
 * HTTP ROUTER
 * ========================================================================== */
async function handleRequest(request, env) {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();

  try {
    // 1. Health check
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

    // 2. Live Config & Extensible Catalog
    if (path === '/api/config/live' && method === 'GET') {
      const liveCfg = await getLiveConfig(env);
      const catalog = resolveCatalog(liveCfg);
      const syriaClock = getSyriaDateInfo(Date.now(), Number(liveCfg.referral_tz_offset_hours ?? 3));
      return jsonRes({
        ok: true,
        config: liveCfg,
        catalog,
        serverTimeMs: Date.now(),
        syriaClock
      });
    }

    // 3. Auth: Guest Login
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

    // 4. Auth: Register (upgrades current guest OR creates new registered account)
    if (path === '/api/auth/register' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');
      const displayName = String(body.displayName || username).trim().slice(0, 18);

      if (!/^[a-z0-9_]{3,20}$/.test(username)) {
        return jsonRes({ ok: false, error: 'INVALID_USERNAME' }, 400);
      }
      if (password.length < 4 || password.length > 64) {
        return jsonRes({ ok: false, error: 'INVALID_PASSWORD' }, 400);
      }

      const existingAuth = await fbGet(env, `auth_users/${username}`);
      if (existingAuth) {
        return jsonRes({ ok: false, error: 'USERNAME_TAKEN' }, 409);
      }

      // Check if upgrading an existing guest session
      const currentUid = await verifyToken(request, env);
      let uid = currentUid || generateUid('usr');
      let existingPlayer = currentUid ? await getPlayer(env, currentUid) : null;

      if (existingPlayer && !existingPlayer.isGuest) {
        // Already registered — create separate new account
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

    // 5. Auth: Login
    if (path === '/api/auth/login' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');

      const authRow = await fbGet(env, `auth_users/${username}`);
      if (!authRow) {
        return jsonRes({ ok: false, error: 'INVALID_CREDENTIALS' }, 401);
      }
      const checkHash = await hashPassword(password, authRow.salt);
      if (checkHash !== authRow.passHash) {
        return jsonRes({ ok: false, error: 'INVALID_CREDENTIALS' }, 401);
      }

      const player = await getPlayer(env, authRow.uid);
      if (!player) return jsonRes({ ok: false, error: 'PLAYER_NOT_FOUND' }, 404);

      const token = await issueToken(authRow.uid, env);
      return jsonRes({ ok: true, token, player });
    }

    // Admin Manual Referral Settlement Trigger (for instant testing from mobile!)
    if (path === '/api/admin/referral/settle-now' && method === 'POST') {
      const pass = request.headers.get('X-Admin-Pass') || '';
      const validPass = env.ADMIN_PASS || env.ADMIN_API_SECRET;
      if (!validPass || pass !== validPass) {
        return jsonRes({ ok: false, error: 'UNAUTHORIZED_ADMIN' }, 403);
      }
      const body = await request.json().catch(() => ({}));
      const report = await runMidnightReferralSettlement(env, {
        forceIncludeToday: Boolean(body.includeToday),
        allowGuestTest: Boolean(body.allowGuestTest)
      });
      return jsonRes(report);
    }

    // --- PROTECTED PLAYER ROUTES BELOW ---
    const uid = await verifyToken(request, env);
    if (!uid) {
      return jsonRes({ ok: false, error: 'UNAUTHORIZED' }, 401);
    }

    const liveCfg = await getLiveConfig(env);
    let player = await getPlayer(env, uid);
    if (!player) {
      return jsonRes({ ok: false, error: 'PLAYER_NOT_FOUND' }, 404);
    }

    // 6. Player State (+ Lazy Midnight Referral Settlement Fallback!)
    if (path === '/api/player/state' && method === 'GET') {
      const tzOffset = Number(liveCfg.referral_tz_offset_hours ?? 3);
      const { dayKey } = getSyriaDateInfo(Date.now(), tzOffset);
      if (!player.isGuest && player.lastReferralSettledDay !== dayKey) {
        try {
          await settleReferrerPendingDays(env, liveCfg, uid);
          player = await getPlayer(env, uid);
        } catch {
          // Non-blocking fallback
        }
      }
      return jsonRes({ ok: true, player, serverTimeMs: Date.now() });
    }

    // 7. Garage Buy (Unified Coins Pricing)
    if (path === '/api/garage/buy' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const itemId = String(body.itemId || '');
      const { items } = resolveCatalog(liveCfg);
      const item = items[itemId];
      if (!item) return jsonRes({ ok: false, error: 'ITEM_NOT_FOUND' }, 404);
      if (player.owned[itemId]) return jsonRes({ ok: false, error: 'ALREADY_OWNED' }, 409);
      if (!item.allowCoins) return jsonRes({ ok: false, error: 'DIRECT_ONLY_ITEM' }, 400);

      const price = Math.max(0, Math.floor(Number(item.coinPrice || 0)));
      if (player.coins < price) {
        return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', required: price, have: player.coins }, 400);
      }

      const nextCoins = player.coins - price;
      const newOwnedEntry = { level: 1, spentCoins: 0 };
      await fbPatch(env, `players/${uid}`, { coins: nextCoins });
      await fbPut(env, `players/${uid}/owned/${itemId}`, newOwnedEntry);

      player.coins = nextCoins;
      player.owned[itemId] = newOwnedEntry;
      return jsonRes({ ok: true, itemId, coins: nextCoins, player });
    }

    // 8. Garage Upgrade (Exact Quadratic Formula)
    if (path === '/api/garage/upgrade' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const itemId = String(body.itemId || '');
      const owned = player.owned[itemId];
      if (!owned) return jsonRes({ ok: false, error: 'ITEM_NOT_OWNED' }, 400);

      const { items } = resolveCatalog(liveCfg);
      const item = items[itemId] || player.custom_vault?.[itemId];
      const tier = item?.tier || 'std';
      const curLv = Math.max(1, Math.floor(Number(owned.level || 1)));
      const cost = calcUpgradeCost(tier, curLv);

      if (player.coins < cost) {
        return jsonRes({ ok: false, error: 'INSUFFICIENT_COINS', cost, have: player.coins }, 400);
      }

      const nextCoins = player.coins - cost;
      const nextEntry = {
        ...owned,
        level: curLv + 1,
        spentCoins: Math.floor(Number(owned.spentCoins || 0)) + cost
      };

      await fbPatch(env, `players/${uid}`, { coins: nextCoins });
      await fbPut(env, `players/${uid}/owned/${itemId}`, nextEntry);

      player.coins = nextCoins;
      player.owned[itemId] = nextEntry;
      return jsonRes({ ok: true, itemId, newLevel: nextEntry.level, cost, player });
    }

    // 9. Garage Equip
    if (path === '/api/garage/equip' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const itemId = String(body.itemId || '');
      const { items } = resolveCatalog(liveCfg);
      const item = items[itemId] || player.custom_vault?.[itemId];
      if (!item) return jsonRes({ ok: false, error: 'ITEM_NOT_FOUND' }, 404);
      if (!player.owned[itemId] && !player.custom_vault?.[itemId]) {
        return jsonRes({ ok: false, error: 'ITEM_NOT_OWNED' }, 400);
      }

      const slot = item.slot;
      await fbPatch(env, `players/${uid}/equipped`, { [slot]: itemId });
      player.equipped[slot] = itemId;
      return jsonRes({ ok: true, slot, itemId, player });
    }

    // 10. Commander Equip
    if (path === '/api/commander/equip' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const cmdId = String(body.commanderId || '');
      if (!player.commanders[cmdId]) {
        return jsonRes({ ok: false, error: 'COMMANDER_NOT_OWNED' }, 400);
      }
      await fbPatch(env, `players/${uid}/equipped`, { commander: cmdId });
      player.equipped.commander = cmdId;
      return jsonRes({ ok: true, commanderId: cmdId, player });
    }

    // 11. Run Start
    if (path === '/api/run/start' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const mode = String(body.mode || 'campaign');
      const stage = Math.max(1, Math.min(70, Math.floor(Number(body.stage || 1))));
      const runId = generateUid('run');
      const runMeta = {
        runId,
        uid,
        mode,
        stage,
        startedAt: Date.now(),
        submitted: false
      };
      await fbPut(env, `active_runs/${uid}/${runId}`, runMeta);
      return jsonRes({ ok: true, runId, stage, mode });
    }

    // 12. Run Submit (75% Fair Consolation + First Boss Bonus + 2% Referral Accrual)
    if (path === '/api/run/submit' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const runId = String(body.runId || '');
      const stage = Math.max(1, Math.min(70, Math.floor(Number(body.stage || 1))));
      const victory = Boolean(body.victory);
      const bossDefeated = Boolean(body.bossDefeated);
      const bossId = body.bossId ? String(body.bossId) : null;
      const roadCoinsRaw = Math.max(0, Math.floor(Number(body.roadCoins || 0)));
      const meters = Math.max(0, Math.floor(Number(body.meters || 0)));

      // Prevent duplicate submission if runId was tracked
      if (runId) {
        const activeRun = await fbGet(env, `active_runs/${uid}/${runId}`);
        if (activeRun?.submitted) {
          return jsonRes({ ok: false, error: 'RUN_ALREADY_SUBMITTED' }, 409);
        }
        if (activeRun) {
          await fbPatch(env, `active_runs/${uid}/${runId}`, { submitted: true, submittedAt: Date.now() });
        }
      }

      // Server-side sanity cap per stage (prevents tampered coins)
      const chapter = Math.ceil(stage / 5);
      const maxStageRoadCoins = Math.round(35 + chapter * 18);
      const clampedRoadCoins = Math.min(roadCoinsRaw, maxStageRoadCoins);

      // Fair Consolation: keep 75% of road coins on defeat; 100% on victory
      const keepRatio = Number(liveCfg.defeat_keep_coins_ratio ?? 0.75);
      const stageCoinsAwarded = victory
        ? clampedRoadCoins
        : Math.floor(clampedRoadCoins * keepRatio);

      let firstBossBonus = 0;
      const firstBossKills = { ...(player.firstBossKills || {}) };
      if (victory && bossDefeated && bossId && !firstBossKills[bossId]) {
        firstBossBonus = 75 + (chapter - 1) * 20;
        firstBossKills[bossId] = Date.now();
      }

      const totalEarned = stageCoinsAwarded + firstBossBonus;
      const nextCampaignStage = victory ? Math.max(player.campaignStage, stage + 1) : player.campaignStage;
      const nextBestMeters = Math.max(player.bestEndlessMeters, meters);
      const nextCoins = player.coins + totalEarned;

      await fbPatch(env, `players/${uid}`, {
        coins: nextCoins,
        campaignStage: nextCampaignStage,
        bestEndlessMeters: nextBestMeters,
        firstBossKills
      });

      // Accrue 2% Smart Referral Commission on genuine gameplay coins!
      if (stageCoinsAwarded > 0) {
        await accrueReferralCommission(env, liveCfg, player, stageCoinsAwarded, 'campaign_run');
      }
      if (firstBossBonus > 0) {
        await accrueReferralCommission(env, liveCfg, player, firstBossBonus, 'first_boss_bonus');
      }

      player.coins = nextCoins;
      player.campaignStage = nextCampaignStage;
      player.bestEndlessMeters = nextBestMeters;
      player.firstBossKills = firstBossKills;

      return jsonRes({
        ok: true,
        victory,
        stageCoinsAwarded,
        firstBossBonus,
        totalEarned,
        keepRatioUsed: victory ? 1 : keepRatio,
        player
      });
    }

    // 13. Referral: Bind Invite Code (Anti-Abuse Protected)
    if (path === '/api/referral/bind' && method === 'POST') {
      if (!liveCfg.referral_enabled) {
        return jsonRes({ ok: false, error: 'REFERRAL_DISABLED' }, 400);
      }
      if (player.referredBy) {
        return jsonRes({ ok: false, error: 'ALREADY_BOUND' }, 409);
      }

      const maxStage = Number(liveCfg.referral_bind_max_stage ?? 5);
      const maxWindowMs = Number(liveCfg.referral_bind_window_hours ?? 24) * 3600 * 1000;
      const withinWindow = (Date.now() - player.createdAt) <= maxWindowMs;
      if (player.campaignStage > maxStage && !withinWindow) {
        return jsonRes({ ok: false, error: 'BIND_WINDOW_EXPIRED' }, 400);
      }

      const body = await request.json().catch(() => ({}));
      const code = String(body.code || '').trim().toUpperCase();
      if (!code || code.length < 4) {
        return jsonRes({ ok: false, error: 'INVALID_CODE' }, 400);
      }

      const referrerUid = await fbGet(env, `referral_codes/${code}`);
      if (!referrerUid) {
        return jsonRes({ ok: false, error: 'CODE_NOT_FOUND' }, 404);
      }
      if (referrerUid === uid) {
        return jsonRes({ ok: false, error: 'SELF_REFERRAL_FORBIDDEN' }, 400);
      }

      const referrer = await getPlayer(env, referrerUid);
      if (!referrer) {
        return jsonRes({ ok: false, error: 'REFERRER_NOT_FOUND' }, 404);
      }
      // Block circular referral (A <-> B)
      if (referrer.referredBy === uid) {
        return jsonRes({ ok: false, error: 'CIRCULAR_REFERRAL_FORBIDDEN' }, 400);
      }

      const now = Date.now();
      await fbPatch(env, `players/${uid}`, {
        referredBy: referrerUid,
        referralBoundAt: now
      });
      await fbPut(env, `referrals/${referrerUid}/invited/${uid}`, {
        uid,
        name: player.displayName || 'بطل الطريق',
        joinedAt: now,
        totalContributed: 0,
        lastActiveDay: null
      });

      player.referredBy = referrerUid;
      player.referralBoundAt = now;

      return jsonRes({
        ok: true,
        referrerName: referrer.displayName,
        code,
        player
      });
    }

    // 14. Referral: Detailed Stats & Live Countdown to Syria 00:00
    if (path === '/api/referral/stats' && method === 'GET') {
      const tzOffset = Number(liveCfg.referral_tz_offset_hours ?? 3);
      const clock = getSyriaDateInfo(Date.now(), tzOffset);

      // Ensure past unsettled days settle cleanly for registered accounts
      if (!player.isGuest && player.lastReferralSettledDay !== clock.dayKey) {
        try {
          await settleReferrerPendingDays(env, liveCfg, uid);
          player = await getPlayer(env, uid);
        } catch {
          // Continue returning stats
        }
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

    // 15. Referral: Acknowledge Midnight Payout Popup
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
  async fetch(request, env, ctx) {
    return handleRequest(request, env, ctx);
  },

  async scheduled(event, env, ctx) {
    // Runs automatically at 21:00 UTC = 00:00 (12:00 AM) Syria Time (UTC+3)
    ctx.waitUntil(runMidnightReferralSettlement(env));
  }
};

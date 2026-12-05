/**
 * Moaath Arena World — Skill Book, Chests, Page Forge & P2P Pages Market (v51)
 * المسار في GitHub: worker/skill_market.js
 * - 15 مهارة (6 عادية، 4 نادرة، 3 ملحمية، 2 أسطورية)
 * - فتح صندوق المهارات (55% / 28% / 13% / 4%) وفتح تلقائي عند 10 صفحات
 * - صهر الصفحات المكررة (5 صفحات -> 1 صفحة أندر)
 * - سوق الصفحات بين اللاعبين بعمولة سوق 2% فقط وحدود أسعار مضبوطة ومنع الصفقات الموجهة
 */

export const SKILL_BOOK_CATALOG = [
  // 6 مهارات عادية (55%)
  { id: 'sk_wind_slash',       name: 'ضربة الريح',      rarity: 'common',    icon: '🌪️', color: '#2dd4bf', desc: 'تفجير صف أفقي واحد لفتح الرقعة (مرة/جولة، بلا نقاط إضافية)' },
  { id: 'sk_fire_burst',       name: 'ضربة النار',      rarity: 'common',    icon: '🔥', color: '#fb923c', desc: 'تفجير مربع 3×3 في منتصف الرقعة (مرة/جولة، بلا نقاط إضافية)' },
  { id: 'sk_ice_lance',        name: 'رمح الجليد',      rarity: 'common',    icon: '❄️', color: '#38bdf8', desc: 'تفجير عمود رأسي وفك تجميد حجرين (مرة/جولة، بلا نقاط إضافية)' },
  { id: 'sk_earth_quake',      name: 'رجفة الأرض',      rarity: 'common',    icon: '🪨', color: '#d97706', desc: 'كسر الأقفال عن 3 أحجار مقفلة عشوائياً (مرة/جولة، بلا نقاط إضافية)' },
  { id: 'sk_spark_bolt',       name: 'شرارة البرق',     rarity: 'common',    icon: '⚡', color: '#facc15', desc: 'تدمير 4 أحجار متفرقة لفتح مسارات سقوط (مرة/جولة، بلا نقاط إضافية)' },
  { id: 'sk_order_pulse',      name: 'نبضة الترتيب',    rarity: 'common',    icon: '🧭', color: '#eab308', desc: 'إعادة ترتيب ذكية للرقعة لتهيئة مطابقة قوية (مرة/جولة، بلا نقاط إضافية)' },
  // 4 مهارات نادرة (28%)
  { id: 'sk_flame_cross',      name: 'صليب اللهب',      rarity: 'rare',      icon: '⚔️', color: '#ef4444', desc: 'تفجير تقاطع + محدود بـ 9 مكعبات وفك أقفالها (مرة/جولة، بلا نقاط إضافية)' },
  { id: 'sk_frost_nova',       name: 'عاصفة الصقيع',    rarity: 'rare',      icon: '💠', color: '#22d3ee', desc: 'إزالة التجميد في مربع 3×3 وإبراز أفضل مطابقة (مرة/جولة، بلا نقاط إضافية)' },
  { id: 'sk_shadow_veil',      name: 'عباءة الظل',      rarity: 'rare',      icon: '🌑', color: '#9333ea', desc: 'صد هجمة التشتيت القادمة من الزعيم أو الحارس (مرة/جولة، بلا نقاط إضافية)' },
  { id: 'sk_storm_chain',      name: 'سلسلة العاصفة',   rarity: 'rare',      icon: '⛈️', color: '#60a5fa', desc: 'صاعقة ترتد بين 6 أحجار متجاورة لفتح مسار نظيف (مرة/جولة، بلا نقاط إضافية)' },
  // 3 مهارات ملحمية (13%)
  { id: 'sk_phoenix_wing',     name: 'جناح العنقاء',    rarity: 'epic',      icon: '🦅', color: '#f97316', desc: 'مسح قطري X من 9 مكعبات + حماية الكومبو لحركة واحدة (بلا نقاط إضافية)' },
  { id: 'sk_crystal_prism',    name: 'منشور الكريستال', rarity: 'epic',      icon: '💎', color: '#a855f7', desc: 'فك أقفال 3 أحجار ومواءمة لونها لتهيئة مطابقة (بلا نقاط إضافية)' },
  { id: 'sk_titan_seal',       name: 'ختم الجبابرة',    rarity: 'epic',      icon: '🛡️', color: '#f59e0b', desc: 'تدمير مربع 3×3 + إلغاء تشويش الحارس في الطابق الحالي (بلا نقاط إضافية)' },
  // 2 مهارتان أسطوريتان (4%)
  { id: 'sk_galaxy_rift',      name: 'صدع المجرة',      rarity: 'legendary', icon: '🌌', color: '#c084fc', desc: 'مسح 11 مكعباً بنمط نجمة كونية + فك الأقفال وحماية الكومبو (بلا نقاط إضافية)' },
  { id: 'sk_emperor_judgment', name: 'حكم الإمبراطور',  rarity: 'legendary', icon: '👑', color: '#fde047', desc: 'إنزال 3 سيوف ضوئية ملكية تمسح 11 مكعباً + صد تشتيت الحارس (بلا نقاط إضافية)' }
];

export const DEFAULT_SKILL_MARKET_BOUNDS = {
  common:    { min: 5,   max: 20 },
  rare:      { min: 25,  max: 65 },
  epic:      { min: 75,  max: 160 },
  legendary: { min: 200, max: 500 }
};

export const MARKET_TAX_RATE = 0.02;

export function getEffectiveSkillConfig(config) {
  const c = config || {};
  const b = c.skillMarketBounds || {};
  const norm = (r) => {
    const def = DEFAULT_SKILL_MARKET_BOUNDS[r];
    const cur = b[r] || {};
    const mn = Math.max(1, Math.floor(Number(cur.min !== undefined ? cur.min : def.min) || def.min));
    const mx = Math.max(mn, Math.floor(Number(cur.max !== undefined ? cur.max : def.max) || def.max));
    return { min: mn, max: mx };
  };
  return {
    skillChestPrice: Math.max(1, Math.floor(Number(c.skillChestPrice !== undefined ? c.skillChestPrice : 30) || 30)),
    skillChestTiers: {
      basic: 30,
      epic: 80,
      legendary: 180
    },
    marketTaxRate: MARKET_TAX_RATE,
    skillMarketBounds: {
      common: norm('common'),
      rare: norm('rare'),
      epic: norm('epic'),
      legendary: norm('legendary')
    }
  };
}

export function rollSkillFromChest() {
  const r = Math.random() * 100;
  let rarity = 'common';
  if (r < 55) rarity = 'common';
  else if (r < 83) rarity = 'rare';
  else if (r < 96) rarity = 'epic';
  else rarity = 'legendary';
  const pool = SKILL_BOOK_CATALOG.filter((s) => s.rarity === rarity);
  return pool[Math.floor(Math.random() * pool.length)] || SKILL_BOOK_CATALOG[0];
}

export function createSkillMarketHandlers({ fbGet, fbPatch, jsonResponse, checkOrLockIdempotency }) {
  async function handleSkillChestOpen(env, player, body, config) {
    const sCfg = getEffectiveSkillConfig(config);
    const tier = String((body && body.tier) || 'basic').toLowerCase();
    const tierPrices = sCfg.skillChestTiers || { basic: 30, epic: 80, legendary: 180 };
    const price = Number(tierPrices[tier] || sCfg.skillChestPrice || 30);
    // Addendum v3.2.1: Skill chests spend 100% Forge Embers (bonusPoints) ONLY!
    const curEmbers = Math.max(0, Number(player.bonusPoints || 0));
    if (curEmbers < price) {
      return jsonResponse({
        code: 'ERR_EMBERS',
        message: `صناديق المهارات تُفتح بجمر السندان 🔥 فقط (المطلوب ${price} 🔥 جمر — لديك ${curEmbers} 🔥). حوّل من محفظتك بزيادة +20%!`
      }, 400);
    }
    let rolled = rollSkillFromChest();
    if (tier === 'epic' && rolled.rarity === 'common') {
      const pool = SKILL_BOOK_CATALOG.filter((s) => s.rarity === 'rare' || s.rarity === 'epic');
      rolled = pool[Math.floor(Math.random() * pool.length)] || rolled;
    } else if (tier === 'legendary') {
      const pool = SKILL_BOOK_CATALOG.filter((s) => s.rarity === 'epic' || s.rarity === 'legendary');
      rolled = pool[Math.floor(Math.random() * pool.length)] || rolled;
    }
    const skillPages = { ...(player.skillPages || {}) };
    const unlockedSkills = { ...(player.unlockedSkills || {}) };
    const nextCount = Math.max(0, Number(skillPages[rolled.id] || 0)) + 1;
    skillPages[rolled.id] = nextCount;
    let justUnlocked = false;
    if (nextCount >= 10 && !unlockedSkills[rolled.id]) {
      unlockedSkills[rolled.id] = true;
      justUnlocked = true;
    }
    const newEmbers = Number(Math.max(0, curEmbers - price).toFixed(2));
    player.bonusPoints = newEmbers;
    await fbPatch(env, `arena_world/players/${player.phone}`, {
      bonusPoints: newEmbers,
      skillPages,
      unlockedSkills
    });
    return jsonResponse({
      ok: true,
      points: Number(player.points || 0),
      bonusPoints: newEmbers,
      embersSpent: price,
      tier,
      rolled,
      pageCount: nextCount,
      justUnlocked,
      skillPages,
      unlockedSkills,
      message: justUnlocked
        ? `🎉 مبروك! اكتملت صفحات مهارة (${rolled.name}) وتم فتحها بنجاح! (-${price} 🔥)`
        : `📖 حصلت على صفحة جديدة لمهارة (${rolled.name}) — لديك الآن ${nextCount}/10 صفحات (-${price} 🔥).`
    });
  }

  async function handleSkillEquip(env, player, body) {
    const skillId = String((body && body.skillId) || '').trim();
    if (!skillId) {
      await fbPatch(env, `arena_world/players/${player.phone}`, { equippedSkillId: '' });
      return jsonResponse({ ok: true, equippedSkillId: '', message: 'تم إلغاء تجهيز المهارة.' });
    }
    const meta = SKILL_BOOK_CATALOG.find((s) => s.id === skillId);
    if (!meta) return jsonResponse({ code: 'ERR_SKILL', message: 'مهارة غير معروفة.' }, 400);
    const unlocked = (player.unlockedSkills || {})[skillId] || Number((player.skillPages || {})[skillId] || 0) >= 10;
    if (!unlocked) return jsonResponse({ code: 'ERR_SKILL_LOCKED', message: 'يجب تجميع 10 صفحات لفتح هذه المهارة أولاً.' }, 403);
    await fbPatch(env, `arena_world/players/${player.phone}`, { equippedSkillId: skillId });
    return jsonResponse({ ok: true, equippedSkillId: skillId, message: `✅ تم تجهيز مهارة (${meta.name}) للمعركة!` });
  }

  async function handleSkillForge(env, player, body) {
    const fromRarity = String((body && body.fromRarity) || '').trim();
    const nextMap = { common: 'rare', rare: 'epic', epic: 'legendary' };
    const toRarity = nextMap[fromRarity];
    if (!toRarity) return jsonResponse({ code: 'ERR_FORGE', message: 'ندرة غير صالحة للصهر.' }, 400);

    const skillPages = { ...(player.skillPages || {}) };
    const unlockedSkills = { ...(player.unlockedSkills || {}) };
    const eligible = SKILL_BOOK_CATALOG.filter((s) => s.rarity === fromRarity);
    let totalAvail = 0;
    for (const s of eligible) totalAvail += Math.max(0, Number(skillPages[s.id] || 0));
    if (totalAvail < 5) {
      return jsonResponse({ code: 'ERR_FORGE_PAGES', message: 'تحتاج إلى 5 صفحات على الأقل من هذه الندرة لإتمام الصهر.' }, 400);
    }

    let toConsume = 5;
    for (const s of eligible) {
      if (toConsume <= 0) break;
      const have = Math.max(0, Number(skillPages[s.id] || 0));
      if (have > 0) {
        const take = Math.min(have, toConsume);
        skillPages[s.id] = have - take;
        toConsume -= take;
      }
    }

    const targetPool = SKILL_BOOK_CATALOG.filter((s) => s.rarity === toRarity);
    const reward = targetPool[Math.floor(Math.random() * targetPool.length)];
    const nextCount = Math.max(0, Number(skillPages[reward.id] || 0)) + 1;
    skillPages[reward.id] = nextCount;
    if (nextCount >= 10) unlockedSkills[reward.id] = true;

    await fbPatch(env, `arena_world/players/${player.phone}`, { skillPages, unlockedSkills });
    return jsonResponse({
      ok: true,
      reward,
      pageCount: nextCount,
      skillPages,
      unlockedSkills,
      message: `🔥 تم الصهر بنجاح! حصلت على صفحة (${reward.name}) [${nextCount}/10].`
    });
  }

  async function handleMarketListings(env, player, config) {
    const raw = (await fbGet(env, 'arena_world/skill_market/listings')) || {};
    const list = Object.values(raw)
      .filter((it) => it && it.status === 'active')
      .sort((a, b) => Number(a.price || 0) - Number(b.price || 0))
      .slice(0, 80)
      .map((it) => ({
        id: it.id,
        skillId: it.skillId,
        rarity: it.rarity,
        price: Number(it.price || 0),
        createdAt: it.createdAt || 0,
        isMine: String(it.sellerPhone || '') === String(player.phone || '')
      }));
    return jsonResponse({
      ok: true,
      listings: list,
      skillConfig: getEffectiveSkillConfig(config)
    });
  }

  async function handleMarketList(env, player, body, config) {
    const skillId = String((body && body.skillId) || '').trim();
    const meta = SKILL_BOOK_CATALOG.find((s) => s.id === skillId);
    if (!meta) return jsonResponse({ code: 'ERR_SKILL', message: 'مهارة غير معروفة.' }, 400);

    const sCfg = getEffectiveSkillConfig(config);
    const bounds = sCfg.skillMarketBounds[meta.rarity] || { min: 5, max: 20 };
    const price = Math.floor(Number((body && body.price) || 0));
    if (price < bounds.min || price > bounds.max) {
      return jsonResponse({
        code: 'ERR_PRICE_BOUNDS',
        message: `السعر المسموح لهذه الندرة بين ${bounds.min} و ${bounds.max} عملة.`
      }, 400);
    }

    const skillPages = { ...(player.skillPages || {}) };
    const have = Math.max(0, Number(skillPages[skillId] || 0));
    if (have < 1) {
      return jsonResponse({ code: 'ERR_NO_PAGE', message: 'لا تملك صفحات متاحة من هذه المهارة لعرضها للبيع.' }, 400);
    }

    skillPages[skillId] = have - 1;
    const listingId = `lst_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const listingObj = {
      id: listingId,
      skillId,
      rarity: meta.rarity,
      price,
      sellerPhone: player.phone,
      status: 'active',
      createdAt: Date.now()
    };

    await fbPatch(env, `arena_world/players/${player.phone}`, { skillPages });
    await fbPatch(env, `arena_world/skill_market/listings/${listingId}`, listingObj);

    return jsonResponse({
      ok: true,
      listing: { ...listingObj, sellerPhone: undefined, isMine: true },
      skillPages,
      message: `✅ تم عرض صفحة (${meta.name}) في السوق بسعر ${price} عملة (عمولة السوق 2%).`
    });
  }

  async function handleMarketCancel(env, player, body) {
    const listingId = String((body && body.listingId) || '').trim();
    if (!listingId) return jsonResponse({ code: 'ERR_LISTING', message: 'معرّف العرض غير صالح.' }, 400);
    const listing = await fbGet(env, `arena_world/skill_market/listings/${listingId}`);
    if (!listing || listing.status !== 'active') {
      return jsonResponse({ code: 'ERR_NOT_ACTIVE', message: 'هذا العرض لم يعد نشطاً.' }, 400);
    }
    if (String(listing.sellerPhone || '') !== String(player.phone || '')) {
      return jsonResponse({ code: 'ERR_FORBIDDEN', message: 'لا يمكنك إلغاء عرض لا يخصك.' }, 403);
    }
    const skillPages = { ...(player.skillPages || {}) };
    skillPages[listing.skillId] = Math.max(0, Number(skillPages[listing.skillId] || 0)) + 1;
    await fbPatch(env, `arena_world/skill_market/listings/${listingId}`, { status: 'cancelled', cancelledAt: Date.now() });
    await fbPatch(env, `arena_world/players/${player.phone}`, { skillPages });
    return jsonResponse({ ok: true, skillPages, message: '✅ تم إلغاء العرض وإعادة الصفحة إلى كتابك.' });
  }

  async function handleMarketBuy(env, player, body, config) {
    const listingId = String((body && body.listingId) || '').trim();
    const idemKey = String((body && body.idempotencyKey) || `mbuy_${listingId}_${player.phone}`);
    const idem = await checkOrLockIdempotency(env, idemKey, 'mbuy_' + player.phone);
    if (!idem.ok) return jsonResponse({ code: 'ERR_DUP_BUY', message: 'تم تنفيذ عملية الشراء هذه مسبقاً.' }, 409);

    const listing = await fbGet(env, `arena_world/skill_market/listings/${listingId}`);
    if (!listing || listing.status !== 'active') {
      return jsonResponse({ code: 'ERR_NOT_ACTIVE', message: 'تم بيع هذه الصفحة بالفعل أو إلغاؤها.' }, 400);
    }
    if (String(listing.sellerPhone || '') === String(player.phone || '')) {
      return jsonResponse({ code: 'ERR_SELF_BUY', message: 'لا يمكنك شراء صفحتك المعروضة بنفسك.' }, 400);
    }

    const price = Math.max(1, Math.floor(Number(listing.price || 0)));
    const buyerPts = Number(player.points || 0);
    if (buyerPts < price) {
      return jsonResponse({ code: 'ERR_FUNDS', message: `رصيدك غير كافٍ لشراء هذه الصفحة (المطلوب ${price} عملة).` }, 400);
    }

    // عمولة السوق 2% فقط
    const tax = Math.max(1, Math.floor(price * MARKET_TAX_RATE));
    const sellerNet = Math.max(0, price - tax);

    const buyerPages = { ...(player.skillPages || {}) };
    const buyerUnlocked = { ...(player.unlockedSkills || {}) };
    const nextCount = Math.max(0, Number(buyerPages[listing.skillId] || 0)) + 1;
    buyerPages[listing.skillId] = nextCount;
    if (nextCount >= 10) buyerUnlocked[listing.skillId] = true;

    await fbPatch(env, `arena_world/skill_market/listings/${listingId}`, {
      status: 'sold',
      buyerPhone: player.phone,
      tax,
      sellerNet,
      soldAt: Date.now()
    });

    const newBuyerPts = Math.max(0, Number((buyerPts - price).toFixed(2)));
    const nowBuyTs = Date.now();
    const dayKeyBuy = new Date(nowBuyTs).toISOString().slice(0, 10);
    await fbPatch(env, `arena_world/players/${player.phone}`, {
      points: newBuyerPts,
      skillPages: buyerPages,
      unlockedSkills: buyerUnlocked
    });
    await fbPatch(env, `arena_world/ledger/${player.phone}/${dayKeyBuy}/sk_buy_${listingId}`, {
      txId: `sk_buy_${listingId}`,
      type: 'skill_market_buy',
      delta: -Number(price),
      at: nowBuyTs
    }).catch(() => {});

    const sellerObj = await fbGet(env, `arena_world/players/${listing.sellerPhone}`);
    if (sellerObj) {
      const newSellerPts = Number((Number(sellerObj.points || 0) + sellerNet).toFixed(2));
      await fbPatch(env, `arena_world/players/${listing.sellerPhone}`, { points: newSellerPts });
      if (sellerNet > 0) {
        await fbPatch(env, `arena_world/ledger/${listing.sellerPhone}/${dayKeyBuy}/sk_sell_${listingId}`, {
          txId: `sk_sell_${listingId}`,
          type: 'skill_market_sell',
          delta: Number(sellerNet),
          at: nowBuyTs
        }).catch(() => {});
      }
    }

    const meta = SKILL_BOOK_CATALOG.find((s) => s.id === listing.skillId);
    return jsonResponse({
      ok: true,
      points: newBuyerPts,
      skillPages: buyerPages,
      unlockedSkills: buyerUnlocked,
      tax,
      message: `🎉 تم شراء صفحة (${meta ? meta.name : listing.skillId}) مقابل ${price} عملة!`
    });
  }

  async function handleAdminSkillsConfig(env, body, config) {
    const cur = getEffectiveSkillConfig(config);
    const skillChestPrice = Math.max(1, Math.floor(Number((body && body.skillChestPrice) || cur.skillChestPrice)));
    const bIn = (body && body.skillMarketBounds) || cur.skillMarketBounds;
    const norm = (r) => {
      const d = cur.skillMarketBounds[r];
      const mn = Math.max(1, Math.floor(Number((bIn[r] && bIn[r].min) || d.min)));
      const mx = Math.max(mn, Math.floor(Number((bIn[r] && bIn[r].max) || d.max)));
      return { min: mn, max: mx };
    };
    const skillMarketBounds = {
      common: norm('common'),
      rare: norm('rare'),
      epic: norm('epic'),
      legendary: norm('legendary')
    };
    await fbPatch(env, 'arena_world/config', { skillChestPrice, marketTaxRate: MARKET_TAX_RATE, skillMarketBounds });
    return jsonResponse({
      ok: true,
      skillConfig: { skillChestPrice, marketTaxRate: MARKET_TAX_RATE, skillMarketBounds },
      message: `✅ تم حفظ إعدادات كتاب المهارات (الصندوق: ${skillChestPrice} عملة | عمولة السوق: 2%).`
    });
  }

  return {
    handleSkillChestOpen,
    handleSkillEquip,
    handleSkillForge,
    handleMarketListings,
    handleMarketList,
    handleMarketCancel,
    handleMarketBuy,
    handleAdminSkillsConfig
  };
}

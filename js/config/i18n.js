/**
 * Infinite Evolution — Extensible i18n (Arabic RTL + English LTR)
 */
import { bus } from '../core/event_bus.js';

const DICT = {
  ar: {
    appTitle: 'تطور لانهائي',
    appSubtitle: 'Infinite Evolution',
    coinUnit: 'عملة',
    sypUnit: 'ل.س',
    levelShort: 'مستوى',
    stageLabel: 'المرحلة',
    chapterLabel: 'الفصل',
    playNow: 'انطلق للسباق',
    continueStage: 'متابعة المرحلة',
    navHome: 'الرئيسية',
    navGarage: 'الكراج',
    navCommander: 'القائد',
    navReferral: 'الإحالة',
    navModes: 'الأطوار',
    navShop: 'المتجر',
    garageTitle: 'كراج التطور',
    livePreview: 'معاينة إطلاق حية',
    slotCar: 'السيارة',
    slotPrimary: 'الأساسي',
    slotSide: 'الجانبي',
    slotArmor: 'الدرع',
    slotDrone: 'الدرون',
    equip: 'تجهيز',
    equipped: 'مجهّز',
    upgrade: 'ترقية',
    buy: 'شراء',
    owned: 'مملوك',
    notEnoughCoins: 'رصيد العملات غير كافٍ',
    ftueBanner: 'هدية البداية: سلاح جانبي مجاني + نفّذ أول ترقيتين وشاهد التطور البصري فوراً!',
    commanderTitle: 'غرفة القادة',
    passiveLabel: 'الميزة السلبية',
    ultLabel: 'الضربة الخاصة',
    ultCooldownNote: 'عداد ثابت للجميع: 30ث → 60ث → 90ث',
    selectCommander: 'اعتماد القائد',
    activeCommander: 'القائد النشط',
    bossIncoming: 'تحذير! زعيم الطريق قادم!',
    bossEnrage: 'غضب الزعيم!',
    paused: 'إيقاف مؤقت',
    resume: 'استئناف',
    exitRun: 'انسحاب للرئيسية',
    victory: 'نصر ساحق!',
    defeat: 'انتهت الجولة',
    roadCoins: 'عملات الطريق',
    fairConsolation: 'احتفاظ منصف (75%)',
    firstBossBonus: 'مكافأة أول هزيمة زعيم',
    totalReward: 'الإجمالي المضاف',
    playNext: 'المرحلة التالية',
    retry: 'إعادة المحاولة',
    backHome: 'العودة للرئيسية',
    accountGuest: 'حساب ضيف',
    accountRegistered: 'حساب مسجّل',
    accountBtn: 'الحساب',
    registerTitle: 'ترقية إلى حساب مسجّل',
    loginTitle: 'تسجيل الدخول',
    usernamePlaceholder: 'اسم المستخدم (إنجليزي وأرقام)',
    passwordPlaceholder: 'كلمة المرور',
    displayNamePlaceholder: 'الاسم الظاهر في اللعبة',
    registerAction: 'حفظ الحساب',
    loginAction: 'دخول',
    switchLogin: 'لديك حساب؟ سجّل دخول',
    switchRegister: 'حساب جديد؟ سجّل الآن',
    guestNote: 'سجّل حسابك لحفظ تقدمك واستلام أرباح الإحالة اليومية تلقائياً.',
    // Smart 2% Referral UI
    refTitle: 'نظام الإحالة الذكي (2%)',
    refSubtitle: 'اكسب 2% من مكاسب عملات أصدقائك — تسليم تلقائي الساعة 12:00 ليلاً بتوقيت سوريا',
    refYourCode: 'كود الإحالة الخاص بك',
    refCopy: 'نسخ الكود',
    refCopied: 'تم النسخ!',
    refShareWa: 'مشاركة عبر واتساب',
    refTotalInvited: 'إجمالي المدعوين',
    refActiveToday: 'النشطون اليوم',
    refPendingToday: 'تجميع اليوم (قيد الانتظار)',
    refCarryOver: 'كسر مُرحّل للغد',
    refTotalEarned: 'إجمالي أرباحك',
    refCountdownLabel: 'التسليم التلقائي القادم (12:00 ليلاً):',
    refBindTitle: 'هل دعاك صديق؟',
    refBindPlaceholder: 'أدخل كود الصديق (مثال: IE-7K9M2P)',
    refBindBtn: 'تفعيل الكود',
    refBoundDone: 'تم ربط حسابك بكود إحالة بنجاح',
    refFriendsList: 'الأصدقاء المدعوون',
    refNoFriends: 'لم تدعُ أي صديق بعد — شارك كودك وابدأ الربح التلقائي!',
    refHistoryTitle: 'سجل الدفعات اليومية (آخر 7 أيام)',
    refNoHistory: 'لا توجد دفعات مُسلّمة بعد — أول دفعة تُسلّم الساعة 12:00 ليلاً.',
    refGuestWarn: 'حسابك ضيف حالياً: أرباحك محفوظة وتتراكم، وسجّل حسابك لاستلامها تلقائياً كل ليلة.',
    refPopupTitle: 'وصلت أرباح الإحالة اليومية!',
    refPopupSub: 'تسليم تلقائي — منتصف الليل (12:00 بتوقيت سوريا)',
    refPopupFriends: 'أصدقاء نشطون',
    refPopupCarry: 'كسر مُرحّل للغد',
    refPopupDate: 'دفعة يوم',
    refPopupBtn: 'تمت الإضافة لرصيدك',
    refPreviewModal: 'معاينة نافذة الاستلام',
    comingSoonPhase2: 'قادم في المرحلة 2 (v1.1.0)',
    comingSoonPhase3: 'قادم في المرحلة 3 (v1.2.0)',
    offlineBadge: 'وضع محلي (مزامنة تلقائية)',
    onlineBadge: 'متصل بالخادم',
    langSwitch: 'EN'
  },
  en: {
    appTitle: 'Infinite Evolution',
    appSubtitle: 'تطور لانهائي',
    coinUnit: 'Coins',
    sypUnit: 'SYP',
    levelShort: 'Lv.',
    stageLabel: 'Stage',
    chapterLabel: 'Chapter',
    playNow: 'Launch Race',
    continueStage: 'Continue Stage',
    navHome: 'Home',
    navGarage: 'Garage',
    navCommander: 'Commander',
    navReferral: 'Referrals',
    navModes: 'Modes',
    navShop: 'Shop',
    garageTitle: 'Evolution Garage',
    livePreview: 'Live Fire Preview',
    slotCar: 'Car',
    slotPrimary: 'Primary',
    slotSide: 'Side',
    slotArmor: 'Armor',
    slotDrone: 'Drone',
    equip: 'Equip',
    equipped: 'Equipped',
    upgrade: 'Upgrade',
    buy: 'Buy',
    owned: 'Owned',
    notEnoughCoins: 'Not enough coins',
    ftueBanner: 'Starter Bonus: Free Side Weapon + do 2 quick upgrades to see visual evolution!',
    commanderTitle: 'Commanders Deck',
    passiveLabel: 'Passive Trait',
    ultLabel: 'Ultimate Strike',
    ultCooldownNote: 'Fixed Charge for All: 30s → 60s → 90s',
    selectCommander: 'Deploy Commander',
    activeCommander: 'Active',
    bossIncoming: 'WARNING! ROAD BOSS INCOMING!',
    bossEnrage: 'BOSS ENRAGE!',
    paused: 'Paused',
    resume: 'Resume',
    exitRun: 'Exit to Home',
    victory: 'VICTORY!',
    defeat: 'RUN ENDED',
    roadCoins: 'Road Coins',
    fairConsolation: 'Fair Consolation (75%)',
    firstBossBonus: 'First Boss Kill Bonus',
    totalReward: 'Total Credited',
    playNext: 'Next Stage',
    retry: 'Retry',
    backHome: 'Back Home',
    accountGuest: 'Guest',
    accountRegistered: 'Registered',
    accountBtn: 'Account',
    registerTitle: 'Upgrade to Registered Account',
    loginTitle: 'Sign In',
    usernamePlaceholder: 'Username (letters & numbers)',
    passwordPlaceholder: 'Password',
    displayNamePlaceholder: 'In-game Display Name',
    registerAction: 'Save Account',
    loginAction: 'Sign In',
    switchLogin: 'Have an account? Sign In',
    switchRegister: 'New player? Register',
    guestNote: 'Register to sync progress & receive automatic midnight referral payouts.',
    // Smart 2% Referral UI
    refTitle: 'Smart Referral System (2%)',
    refSubtitle: 'Earn 2% of your friends gameplay coins — Auto-delivered at 12:00 AM Syria Time',
    refYourCode: 'Your Referral Code',
    refCopy: 'Copy Code',
    refCopied: 'Copied!',
    refShareWa: 'Share via WhatsApp',
    refTotalInvited: 'Total Invited',
    refActiveToday: 'Active Today',
    refPendingToday: 'Accruing Today',
    refCarryOver: 'Carried Fraction',
    refTotalEarned: 'Lifetime Earned',
    refCountdownLabel: 'Next Auto-Payout (12:00 AM Syria):',
    refBindTitle: 'Invited by a friend?',
    refBindPlaceholder: 'Enter friend code (e.g. IE-7K9M2P)',
    refBindBtn: 'Bind Code',
    refBoundDone: 'Your account is permanently linked to a referrer',
    refFriendsList: 'Invited Friends',
    refNoFriends: 'No invited friends yet — share your code to earn 2% daily!',
    refHistoryTitle: 'Daily Payout History (Last 7 Days)',
    refNoHistory: 'No settled payouts yet — first payout arrives at 12:00 AM.',
    refGuestWarn: 'Guest mode: earnings accumulate safely; register to receive automatic midnight payouts.',
    refPopupTitle: 'Daily Referral Payout Arrived!',
    refPopupSub: 'Automatic Midnight Delivery (12:00 AM Syria)',
    refPopupFriends: 'Active Friends',
    refPopupCarry: 'Carried to Tomorrow',
    refPopupDate: 'Payout Date',
    refPopupBtn: 'Added to Your Balance',
    refPreviewModal: 'Preview Payout Modal',
    comingSoonPhase2: 'Coming in Phase 2 (v1.1.0)',
    comingSoonPhase3: 'Coming in Phase 3 (v1.2.0)',
    offlineBadge: 'Offline Mode (Auto-Sync)',
    onlineBadge: 'Server Online',
    langSwitch: 'عربي'
  }
};

let currentLang = localStorage.getItem('ie_lang') === 'en' ? 'en' : 'ar';

export function registerTranslations(lang, entries) {
  if (!DICT[lang]) DICT[lang] = {};
  Object.assign(DICT[lang], entries);
}

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  currentLang = lang === 'en' ? 'en' : 'ar';
  localStorage.setItem('ie_lang', currentLang);
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
  bus.emit('i18n:changed', currentLang);
}

export function toggleLang() {
  setLang(currentLang === 'ar' ? 'en' : 'ar');
}

export function t(key) {
  return DICT[currentLang]?.[key] ?? DICT.ar[key] ?? key;
}

export function localizeName(obj) {
  if (!obj) return '';
  return currentLang === 'en' ? (obj.nameEn || obj.nameAr || obj.id) : (obj.nameAr || obj.nameEn || obj.id);
}

// Apply direction immediately on boot
setLang(currentLang);

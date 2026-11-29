/**
 * Moaath Arena World — Native Capacitor APK Bridge & In-App Updater (v96)
 * المسار في GitHub: js/arena_apk_updater.js
 * يعمل تلقائياً داخل تطبيق الأندرويد (Capacitor APK) لتوفير:
 * 1. المُحدّث الداخلي الذكي (In-App Updater) بدون الحاجة لـ Google Play
 * 2. دعم زر الرجوع الأصلي في أندرويد (إغلاق النوافذ / إيقاف البرج مؤقتاً / ضغطتان للخروج)
 * 3. ترقية الاهتزاز اللمسي إلى Native Android Haptics
 * 4. ضبط شريط الحالة الداكن وإخفاء شاشة الإقلاع (SplashScreen) وإخفاء أزرار تثبيت الـ PWA
 */
(function initArenaApkUpdaterV96() {
  if (window.__ARENA_APK_UPDATER_V96__) return;
  window.__ARENA_APK_UPDATER_V96__ = true;

  // يتم تحديث هذين الرقمين تلقائياً بواسطة scripts/prepare_www.mjs أثناء بناء كل APK في GitHub Actions
  const APP_VERSION_CODE = 96;
  const APP_VERSION_NAME = '1.0.0';
  const UPDATER_API_URL = 'https://moaath-arena-worker.moaathallii.workers.dev/public/app-version';

  const isNativeApk = () => Boolean(
    window.Capacitor &&
    typeof window.Capacitor.isNativePlatform === 'function' &&
    window.Capacitor.isNativePlatform()
  );

  const getCapPlugin = (name) => (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins[name]) || null;

  function esc96(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  if (!document.getElementById('arenaApkUpdaterV96Styles')) {
    const st = document.createElement('style');
    st.id = 'arenaApkUpdaterV96Styles';
    st.textContent = `
      body.is-native-apk96 #pwaInstallBtn,
      body.is-native-apk96 #swUpdateBanner86 {
        display: none !important;
      }
      #apkUpdateModal96 {
        position: fixed;
        inset: 0;
        z-index: 100000;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: radial-gradient(circle at 50% 40%, rgba(15, 23, 42, 0.9), rgba(2, 6, 23, 0.97));
        backdrop-filter: blur(8px);
      }
      #apkUpdateModal96.open96 { display: flex; }
      .apk96-card {
        width: 100%;
        max-width: 390px;
        border-radius: 22px;
        padding: 20px 16px;
        text-align: center;
        background: linear-gradient(160deg, #0f172a, #090d1a);
        border: 1.8px solid #facc15;
        box-shadow: 0 20px 52px rgba(0, 0, 0, 0.85), 0 0 36px rgba(56, 189, 248, 0.25);
        color: #f8fafc;
      }
      .apk96-badge {
        display: inline-block;
        padding: 3px 12px;
        border-radius: 999px;
        background: rgba(56, 189, 248, 0.16);
        border: 1px solid #38bdf8;
        color: #7dd3fc;
        font-size: 0.72rem;
        font-weight: 900;
        margin-bottom: 8px;
      }
      .apk96-notes {
        margin: 10px 0 14px;
        padding: 10px 12px;
        border-radius: 14px;
        background: rgba(6, 11, 22, 0.9);
        border: 1px solid rgba(148, 163, 184, 0.24);
        font-size: 0.78rem;
        color: #cbd5e1;
        line-height: 1.65;
        text-align: right;
      }
      .apk96-dl-btn {
        display: block;
        width: 100%;
        padding: 12px 14px;
        border: none;
        border-radius: 13px;
        background: linear-gradient(135deg, #fde047, #f59e0b);
        color: #090d1a;
        font-size: 0.9rem;
        font-weight: 900;
        text-decoration: none;
        cursor: pointer;
        box-shadow: 0 8px 22px rgba(250, 204, 21, 0.38);
      }
      .apk96-later-btn {
        width: 100%;
        margin-top: 8px;
        padding: 9px;
        border-radius: 12px;
        border: 1px solid rgba(148, 163, 184, 0.4);
        background: transparent;
        color: #94a3b8;
        font-size: 0.78rem;
        font-weight: 800;
        cursor: pointer;
      }
    `;
    document.head.appendChild(st);
  }

  function showUpdateModal96(info) {
    let modal = document.getElementById('apkUpdateModal96');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'apkUpdateModal96';
      document.body.appendChild(modal);
    }
    const verLabel = `v${esc96(info.versionName || '')} (#${Number(info.versionCode || 0)})`;
    const curLabel = `v${esc96(APP_VERSION_NAME)} (#${APP_VERSION_CODE})`;
    const url = String(info.apkUrl || '').trim();
    const force = Boolean(info.forceUpdate);
    const notes = esc96(info.changelog || 'تحسينات جديدة في الأداء والرسوميات وسلاسة اللعب.').replace(/\n/g, '<br>');

    modal.innerHTML = `
      <div class="apk96-card">
        <div style="font-size:2.3rem;margin-bottom:4px;">🚀✨</div>
        <div class="apk96-badge">🆕 تحديث جديد لتطبيق عالم تحديات معاذ</div>
        <h3 style="margin:0 0 4px;color:#fde047;font-size:1.05rem;">الإصدار ${verLabel} متاح الآن!</h3>
        <div style="font-size:0.7rem;color:#94a3b8;">إصدارك الحالي: ${curLabel}</div>
        <div class="apk96-notes"><b>ما الجديد في هذا الإصدار:</b><br>${notes}</div>
        <a id="apk96DownloadLink" class="apk96-dl-btn" href="${esc96(url)}" target="_blank" rel="noopener">⬇️ تحميل وتثبيت التحديث الآن</a>
        ${force ? '<div style="margin-top:8px;font-size:0.7rem;color:#fda4af;font-weight:800;">⚠️ هذا التحديث ضروري للاستمرار باللعب بأمان.</div>' : '<button type="button" id="apk96LaterBtn" class="apk96-later-btn">لاحقاً</button>'}
      </div>
    `;
    modal.classList.add('open96');

    const laterBtn = document.getElementById('apk96LaterBtn');
    if (laterBtn) laterBtn.onclick = () => modal.classList.remove('open96');
  }

  async function checkForApkUpdate96(manual = false) {
    if (!manual && !isNativeApk()) return false;
    try {
      const res = await fetch(UPDATER_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}'
      });
      if (!res.ok) return false;
      const data = await res.json().catch(() => null);
      if (!data || !data.ok) return false;
      const remoteCode = Number(data.versionCode || 0);
      const hasUrl = Boolean(data.apkUrl && (data.apkUrl.startsWith('https://') || data.apkUrl.startsWith('http://')));
      if (remoteCode > APP_VERSION_CODE && hasUrl) {
        showUpdateModal96(data);
        return true;
      }
      if (manual && window.ArenaApp && typeof window.ArenaApp.toast === 'function') {
        window.ArenaApp.toast(`✅ لديك أحدث إصدار من التطبيق (v${APP_VERSION_NAME})!`, false);
      }
      return false;
    } catch (_) {
      return false;
    }
  }

  function initNativeAndroidBridge96() {
    if (!isNativeApk()) return;
    document.body.classList.add('is-native-apk96');

    const StatusBar = getCapPlugin('StatusBar');
    if (StatusBar) {
      try { StatusBar.setBackgroundColor({ color: '#070c18' }); } catch (_) {}
      try { StatusBar.setStyle({ style: 'DARK' }); } catch (_) {}
    }
    const SplashScreen = getCapPlugin('SplashScreen');
    if (SplashScreen && typeof SplashScreen.hide === 'function') {
      setTimeout(() => { try { SplashScreen.hide(); } catch (_) {} }, 350);
    }

    const Haptics = getCapPlugin('Haptics');
    if (Haptics && typeof Haptics.impact === 'function') {
      navigator.vibrate = function(pattern) {
        try {
          const ms = Array.isArray(pattern) ? (pattern[0] || 20) : Number(pattern || 20);
          const style = ms >= 40 ? 'HEAVY' : (ms >= 22 ? 'MEDIUM' : 'LIGHT');
          Haptics.impact({ style });
          return true;
        } catch (_) { return false; }
      };
    }

    const CapApp = getCapPlugin('App');
    let lastBackPressTs = 0;
    if (CapApp && typeof CapApp.addListener === 'function') {
      CapApp.addListener('backButton', () => {
        const tOv = document.getElementById('moaathTowerOverlay');
        if (tOv && tOv.style.display && tOv.style.display !== 'none') {
          const pauseBtn = document.getElementById('tmPauseBtn');
          const pauseModal = document.getElementById('tmPauseModal');
          if (pauseModal && pauseModal.style.display === 'flex') {
            const resBtn = document.getElementById('tmResumeBtn');
            if (resBtn) resBtn.click();
          } else if (pauseBtn) {
            pauseBtn.click();
          }
          return;
        }

        const openModals = [
          { id: 'skillBookModal50', cls: 'open50' },
          { id: 'cp90Modal', cls: 'open90' },
          { id: 'tm88QuickCharModal', cls: 'open88' },
          { id: 'arenaRewardModal89', cls: 'open89' }
        ];
        for (const m of openModals) {
          const el = document.getElementById(m.id);
          if (el && el.classList.contains(m.cls)) {
            el.classList.remove(m.cls);
            return;
          }
        }
        const legacyModal = document.getElementById('arenaModalOverlay');
        if (legacyModal && !legacyModal.classList.contains('hidden')) {
          legacyModal.classList.add('hidden');
          return;
        }

        const homeTab = document.getElementById('tab-home');
        if (homeTab && homeTab.classList.contains('hidden') && window.ArenaApp && typeof window.ArenaApp.switchTab === 'function') {
          window.ArenaApp.switchTab('home');
          return;
        }

        const now = Date.now();
        if (now - lastBackPressTs < 2000) {
          try { CapApp.exitApp(); } catch (_) {}
        } else {
          lastBackPressTs = now;
          if (window.ArenaApp && typeof window.ArenaApp.toast === 'function') {
            window.ArenaApp.toast('اضغط زر الرجوع مرة أخرى للخروج من التطبيق.', false);
          }
        }
      });
    }

    setTimeout(() => checkForApkUpdate96(false), 2200);
  }

  window.ArenaApkUpdater96 = {
    versionCode: APP_VERSION_CODE,
    versionName: APP_VERSION_NAME,
    isNative: isNativeApk,
    checkNow: () => checkForApkUpdate96(true)
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNativeAndroidBridge96);
  } else {
    initNativeAndroidBridge96();
  }
})();

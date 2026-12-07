const WORKER_URL = 'https://moaath-arena-worker.moaathallii.workers.dev';
    const FALLBACK_FRAMES = [
      { id: 'frame_01_steel', level: 1, name: 'إطار المبتدئ الفولاذي', file: './assets/frames/frame_01_steel.png', rarity: 'common', anim: 'anim-pulse-soft', price: 15, reqXp: 250 },
      { id: 'frame_02_bronze', level: 2, name: 'إطار البرونز العتيق', file: './assets/frames/frame_02_bronze.png', rarity: 'common', anim: 'anim-pulse-soft', price: 20, reqXp: 1200 },
      { id: 'frame_03_silver', level: 3, name: 'إطار الفضة اللامعة', file: './assets/frames/frame_03_silver.png', rarity: 'common', anim: 'anim-shine', price: 25, reqXp: 2200 },
      { id: 'frame_04_neon_blue', level: 4, name: 'إطار النيون السماوي', file: './assets/frames/frame_04_neon_blue.png', rarity: 'rare', anim: 'anim-neon', price: 30, reqXp: 0 },
      { id: 'frame_05_emerald', level: 5, name: 'إطار الزمرد الحيوي', file: './assets/frames/frame_05_emerald.png', rarity: 'rare', anim: 'anim-shine', price: 35, reqXp: 3800 },
      { id: 'frame_06_flame', level: 6, name: 'إطار اللهب البركاني', file: './assets/frames/frame_06_flame.png', rarity: 'rare', anim: 'anim-flame', price: 45, reqXp: 0 },
      { id: 'frame_07_frost', level: 7, name: 'إطار الجليد الكريستالي', file: './assets/frames/frame_07_frost.png', rarity: 'rare', anim: 'anim-neon', price: 50, reqXp: 5500 },
      { id: 'frame_08_lightning', level: 8, name: 'إطار الصاعقة الذهبية', file: './assets/frames/frame_08_lightning.png', rarity: 'epic', anim: 'anim-electric', price: 60, reqXp: 0 },
      { id: 'frame_09_amethyst', level: 9, name: 'إطار الأرجوان الغامض', file: './assets/frames/frame_09_amethyst.png', rarity: 'epic', anim: 'anim-aura', price: 70, reqXp: 8000 },
      { id: 'frame_10_gold_crown', level: 10, name: 'إطار التاج الذهبي', file: './assets/frames/frame_10_gold_crown.png', rarity: 'epic', anim: 'anim-royal', price: 85, reqXp: 0 },
      { id: 'frame_11_cyber_diamond', level: 11, name: 'إطار سايبر الماسي', file: './assets/frames/frame_11_cyber_diamond.png', rarity: 'legendary', anim: 'anim-neon', price: 95, reqXp: 0 },
      { id: 'frame_12_phoenix', level: 12, name: 'إطار أجنحة العنقاء', file: './assets/frames/frame_12_phoenix.png', rarity: 'legendary', anim: 'anim-flame', price: 110, reqXp: 11000 },
      { id: 'frame_13_dragon', level: 13, name: 'إطار التنين الأسطوري', file: './assets/frames/frame_13_dragon.png', rarity: 'legendary', anim: 'anim-aura', price: 125, reqXp: 0 },
      { id: 'frame_14_galaxy', level: 14, name: 'إطار المجرة الكونية', file: './assets/frames/frame_14_galaxy.png', rarity: 'mythic', anim: 'anim-galaxy', price: 140, reqXp: 15000 },
      { id: 'frame_15_emperor', level: 15, name: 'إطار إمبراطور أبراج السندان', file: './assets/frames/frame_15_emperor.png', rarity: 'mythic', anim: 'anim-emperor', price: 150, reqXp: 0 },
      { id: 'frame_tower_throne', level: 16, name: 'إطار ملك عرش السندان', file: './assets/frames/frame_tower_throne.webp?v=152', rarity: 'mythic', anim: 'anim-emperor', price: 0, reqXp: 0, exclusivePrize: true, unlockLabel: '👑 يُمنح حصراً لملوك عروش الأبراج (ط500+)' }
    ];
    let deferredInstallPrompt = null;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      const b = document.getElementById('pwaInstallBtn');
      if (b) b.classList.remove('hidden');
    });

    const ArenaApp = {
      token: localStorage.getItem('arena_device_token'),
      profile: null,
      weeklyData: null,
      podiumGame: 'tower_match',
      weeklyGame: 'tower_match',
      charFilter: 'all',
      shopTab: 'frames',
      countdownTimer: null,
      dealTimer: null,
      toastTimer: null,

      init() {
        const isCapNative96 = Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
        if ('serviceWorker' in navigator && !isCapNative96) {
          navigator.serviceWorker.register('./sw.js').then((reg) => {
            const markReady = () => {
              const b = document.getElementById('pwaReadyBadge86');
              if (b) b.style.display = 'block';
            };
            if (reg.active) markReady();
            const showSwUpdateBanner86 = (worker) => {
              if (document.getElementById('swUpdateBanner86')) return;
              const bar = document.createElement('div');
              bar.id = 'swUpdateBanner86';
              bar.style.cssText = 'position:fixed;bottom:76px;left:50%;transform:translateX(-50%);z-index:850;background:linear-gradient(135deg,#0f172a,#1e3a8a);border:1.5px solid #facc15;color:#fff;padding:8px 12px;border-radius:14px;display:flex;align-items:center;gap:8px;box-shadow:0 10px 28px rgba(0,0,0,0.75);font-size:0.76rem;font-weight:800;max-width:92vw;';
              bar.innerHTML = '<span>🆕 يتوفر تحديث جديد للعبة!</span><button type="button" id="swApplyUpdateBtn86" style="background:#facc15;color:#0f172a;border:none;border-radius:9px;padding:5px 10px;font-weight:900;cursor:pointer;white-space:nowrap;">تحديث الآن</button><button type="button" id="swDismissUpdateBtn942" style="background:rgba(255,255,255,0.12);color:#cbd5e1;border:none;border-radius:8px;padding:4px 7px;font-weight:900;cursor:pointer;">✕</button>';
              document.body.appendChild(bar);
              const btn = document.getElementById('swApplyUpdateBtn86');
              if (btn) btn.onclick = () => { try { if (worker) worker.postMessage({ type: 'SKIP_WAITING' }); } catch (_) {} window.location.reload(); };
              const disBtn = document.getElementById('swDismissUpdateBtn942');
              if (disBtn) disBtn.onclick = () => { bar.remove(); };
            };
            if (reg.waiting) showSwUpdateBanner86(reg.waiting);
            reg.addEventListener('updatefound', () => {
              const nw = reg.installing;
              if (!nw) return;
              nw.addEventListener('statechange', () => {
                if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                  showSwUpdateBanner86(nw);
                } else if (nw.state === 'activated') {
                  markReady();
                }
              });
            });
          }).catch(() => {});
        }
        // تهيئة وضع الرسوميات الثلاثي (الافتراضي: كاملة لإظهار مؤثرات v81)
        this.setGraphicsMode86 = function(mode) {
          const m = ['full', 'balanced', 'lite'].includes(mode) ? mode : 'full';
          localStorage.setItem('arena_gfx_mode_v86', m);
          localStorage.setItem('arena_lite_fx', m === 'lite' ? '1' : '0');
          document.body.classList.toggle('lite-fx', m === 'lite');
          document.body.classList.toggle('gfx-balanced86', m === 'balanced');
          const cb = document.getElementById('liteFxToggle');
          if (cb) cb.checked = (m === 'lite');
          document.querySelectorAll('#gfxModeBar86 [data-gfx]').forEach((b) => {
            b.classList.toggle('active', b.dataset.gfx === m);
          });
          if (window.TowerPixiBoard99 && typeof window.TowerPixiBoard99.onGraphicsModeChange === 'function') {
            window.TowerPixiBoard99.onGraphicsModeChange(m);
          }
        };
        const savedGfx86 = localStorage.getItem('arena_gfx_mode_v86') || (localStorage.getItem('arena_lite_fx') === '1' ? 'lite' : 'full');
        setTimeout(() => this.setGraphicsMode86(savedGfx86), 80);
        const ds = localStorage.getItem('arena_data_saver') === '1';
        const dsEl = document.getElementById('dataSaverToggle');
        if (dsEl) dsEl.checked = ds;

        const updateNet = () => document.getElementById('offlineBanner').classList.toggle('hidden', navigator.onLine);
        window.addEventListener('online', () => { updateNet(); if (this.token) this.syncProfile(); });
        window.addEventListener('offline', updateNet);
        updateNet();

        // التقاط المعرف تلقائياً من الرابط (?bind=MTH-XXXX-XXXX)
        const urlParams = new URLSearchParams(window.location.search);
        const autoBind = urlParams.get('bind');
        if (autoBind && !this.token) {
          document.getElementById('bindKeyInput').value = autoBind.toUpperCase();
          this.bindDevice();
          return;
        }

        if (this.token) {
          this.syncProfile();
        } else {
          this.loadPublicPreview();
        }
      },

      async installPWA() {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        deferredInstallPrompt = null;
        document.getElementById('pwaInstallBtn').classList.add('hidden');
      },

      async loadPublicPreview() {
        const pill = document.getElementById('loginLivePrize');
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 4500) : null;
        try {
          const res = await fetch(`${WORKER_URL}/public/preview`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: '{}',
            signal: ctrl ? ctrl.signal : undefined
          });
          const data = await res.json();
          if (pill && data && data.ok) {
            const pool = Number(data.totalWeeklyPool || 0);
            pill.textContent = pool > 0
              ? `🔥 الجوائز الأسبوعية الحية الآن: ${pool.toLocaleString('en-US')} سبيكة سندان!`
              : '🔥 البطولة الأسبوعية مفتوحة الآن — شارك وتصدّر المنصة!';
            return;
          }
        } catch (_) {} finally {
          if (timer) clearTimeout(timer);
        }
        if (pill && pill.textContent.includes('جاري التحديث')) {
          pill.textContent = '🔥 جوائز أسبوعية متجددة كل أسبوع — سجل الدخول ونافس الآن!';
        }
      },

      formatBindInput(inp) {
        let v = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (v.length > 3 && v.length <= 7) v = v.slice(0, 3) + '-' + v.slice(3);
        else if (v.length > 7) v = v.slice(0, 3) + '-' + v.slice(3, 7) + '-' + v.slice(7, 11);
        inp.value = v;
      },

      async pasteBindKey() {
        try {
          const txt = await navigator.clipboard.readText();
          if (txt) {
            document.getElementById('bindKeyInput').value = txt.trim().toUpperCase();
            this.toast('تم لصق المعرف بنجاح!');
          }
        } catch (_) {
          this.toast('الصق المعرف يدوياً داخل الخانة.');
        }
      },

      openStoreTopupHint() {
        this.openTopupVault();
      },

      toast(msg) {
        const box = document.getElementById('toastBox');
        box.textContent = msg;
        box.classList.remove('hidden');
        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => box.classList.add('hidden'), 3200);
      },

      toggleDataSaver(enabled) { localStorage.setItem('arena_data_saver', enabled ? '1' : '0'); },

      toggleHeaderMenu310(force) {
        const d = document.getElementById('hdrMenuDrawer310');
        if (!d) return;
        if (typeof force === 'boolean') d.classList.toggle('hidden', !force);
        else d.classList.toggle('hidden');
      },

      switchTab(tab) {
        if (window.MoaathForgeHub && typeof window.MoaathForgeHub.close === 'function') {
          const fm = document.getElementById('ma-forge-modal');
          if (fm && fm.classList.contains('open')) window.MoaathForgeHub.close(true);
        }
        ['home', 'weekly', 'pvp', 'shop', 'profile'].forEach((t) => {
          const el = document.getElementById(`tab-${t}`);
          if (el) el.classList.toggle('hidden', t !== tab);
        });
        const isArenaSub = ['weekly', 'pvp', 'shop', 'profile'].includes(tab);
        const subBar = document.getElementById('arenaRoomSubBar300');
        if (subBar) subBar.classList.toggle('hidden', !isArenaSub);
        document.body.classList.toggle('arena-subbar-open', isArenaSub);
        if (subBar) {
          subBar.querySelectorAll('[data-subtab]').forEach((sb) => {
            const act = sb.getAttribute('data-subtab') === tab;
            sb.style.background = act ? 'linear-gradient(135deg,rgba(250,204,21,0.28),rgba(245,158,11,0.18))' : '';
            sb.style.borderColor = act ? '#facc15' : '';
            sb.style.color = act ? '#fde047' : '';
          });
        }
        document.querySelectorAll('.dock-btn').forEach((b) => {
          const dt = b.dataset.tab;
          b.classList.toggle('active', dt === tab || (isArenaSub && dt === 'arena'));
        });
        if (tab === 'weekly') this.loadWeeklyStatus();
        if (tab === 'pvp') this.loadPvpList();
        if (tab === 'shop') this.renderShop();
        if (tab === 'profile') { this.renderCharacters(); this.renderWalletSYP(); }
      },

      setProfileSub(sub, btn) {
        document.getElementById('profile-chars').classList.toggle('hidden', sub !== 'chars');
        document.getElementById('profile-wallet').classList.toggle('hidden', sub !== 'wallet');
        btn.parentElement.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (sub === 'wallet') this.renderWalletSYP();
      },

      setCharFilter(filter, btn) {
        this.charFilter = filter;
        btn.parentElement.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.renderCharacters();
      },

      setShopTab(tab, btn) {
        this.shopTab = tab;
        btn.parentElement.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.renderShop();
      },

      setPodiumGame(gId, btn) {
        this.podiumGame = gId;
        btn.parentElement.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.renderRoyalPodium();
      },

      setWeeklyGame(gId, btn) {
        this.weeklyGame = gId;
        btn.parentElement.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.renderWeekly();
      },

      togglePodiumRest() {
        document.getElementById('podiumRestList').classList.toggle('hidden');
      },

      getFrameMeta(frameId) {
        const list = (this.profile && Array.isArray(this.profile.framesCatalog) && this.profile.framesCatalog.length) ? this.profile.framesCatalog : FALLBACK_FRAMES;
        return list.find((f) => f.id === frameId) || null;
      },

      showError(code, msg) {
        const rawMsg = String(msg || 'هذا القسم قيد الصيانة مؤقتاً، يرجى المحاولة لاحقاً.').replace(/^⚠️\s*/g, '');
        const isLocked = String(code || '').includes('LOCKED') || rawMsg.includes('مغلقة') || rawMsg.includes('صيانة');
        const badgeEl = document.getElementById('noticeBadge68');
        const titleEl = document.getElementById('noticeTitle68');
        if (badgeEl) badgeEl.textContent = isLocked ? '🛠️ قيد الصيانة' : '✨ إشعار لطيف';
        if (titleEl) titleEl.textContent = isLocked ? 'الخدمة قيد الصيانة حالياً' : 'إشعار أبراج السندان';
        const codeBox = document.getElementById('errorCodeBox');
        if (codeBox) { codeBox.textContent = ''; codeBox.classList.add('hidden'); }
        const msgEl = document.getElementById('errorMsg');
        if (msgEl) msgEl.textContent = rawMsg;
        const ov = document.getElementById('errorOverlay');
        if (ov) ov.classList.remove('hidden');
      },

      async api(path, body = {}) {
        if (!navigator.onLine) { this.showError('ERR_OFFLINE', 'لا يمكن تنفيذ العملية بدون إنترنت.'); return null; }
        try {
          const res = await fetch(`${WORKER_URL}${path}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${this.token || ''}`, 'X-Device-Id': localStorage.getItem('arena_device_fp') || '' },
            body: JSON.stringify(body)
          });
          const data = await res.json();
          if (data.maintenance) { document.getElementById('maintenanceOverlay').classList.remove('hidden'); return null; }
          if (!res.ok) { this.showError(data.code || 'ERR_SRV', data.message || 'خطأ في الخادم'); return null; }
          return data;
        } catch (e) {
          this.showError('ERR_NET', 'تعذر الوصول للخادم.');
          return null;
        }
      },

      async bindDevice() {
        const key = document.getElementById('bindKeyInput').value.trim();
        if (!key) return this.showError('ERR_INPUT', 'أدخل معرف اللاعب.');
        const btn = document.getElementById('bindSubmitBtn');
        if (btn) { btn.disabled = true; btn.textContent = '⏳ جاري تجهيز ساحتك...'; }
        let deviceId = localStorage.getItem('arena_device_fp') || crypto.randomUUID();
        localStorage.setItem('arena_device_fp', deviceId);
        const res = await this.api('/auth/bind', { bindKey: key, deviceId });
        if (btn) { btn.disabled = false; btn.textContent = '🚀 ربط الجهاز والدخول للساحة'; }
        if (res && res.deviceToken) {
          this.token = res.deviceToken;
          localStorage.setItem('arena_device_token', res.deviceToken);
          history.replaceState({}, '', window.location.pathname);
          this._pendingLoginWelcome921 = true;
          this.syncProfile();
        }
      },

      applyEquippedFrameUI() {
        const fId = (this.profile && this.profile.activeFrame) || '';
        const meta = this.getFrameMeta(fId);
        const fImg = document.getElementById('companionFrameImg');
        if (!fImg) return;
        if (meta && meta.file) {
          fImg.src = meta.file;
          fImg.className = `av-frame-img ${meta.anim || 'anim-pulse-soft'}`;
          fImg.classList.remove('hidden');
        } else {
          fImg.classList.add('hidden');
        }
      },

      async syncProfile() {
        const res = await this.api('/player/profile');
        if (!res) return;
        this.profile = res;
        document.getElementById('loginScreen').classList.add('hidden');
        document.getElementById('lobbyScreen').classList.remove('hidden');
        document.getElementById('bottomDock').classList.remove('hidden');

        document.getElementById('coinsDisplay').textContent = res.points;
        document.getElementById('xpDisplay').textContent = res.xp;
        document.getElementById('winsDisplay').textContent = res.wins;

        // تحديث صورة الشخصية والمرافق وشريط XP نحو الإطار القادم
        const cImg = document.getElementById('companionImg');
        if (cImg && window.ArenaVoice) cImg.src = window.ArenaVoice.getCharImgUrl(res.activeCharacterId);
        this.applyEquippedFrameUI();

        const frames = (Array.isArray(res.framesCatalog) && res.framesCatalog.length) ? res.framesCatalog : FALLBACK_FRAMES;
        const nextXpFrame = frames.find((f) => f.reqXp > 0 && f.reqXp > (res.xp || 0));
        if (nextXpFrame) {
          const pct = Math.min(100, Math.round(((res.xp || 0) / nextXpFrame.reqXp) * 100));
          document.getElementById('xpProgressFill').style.width = `${pct}%`;
          document.getElementById('nextFrameHint').textContent = `متبقي ${nextXpFrame.reqXp - (res.xp || 0)} XP لفتح «${nextXpFrame.name}» مجاناً`;
        } else {
          document.getElementById('xpProgressFill').style.width = '100%';
          document.getElementById('nextFrameHint').textContent = '👑 وصلت لأعلى مستوى خبرة (XP)!';
        }

        if (res.records?.hill_drive) {
          document.getElementById('rec-hill-score').textContent = res.records.hill_drive.currentRecord;
          document.getElementById('rec-hill-holder').textContent = res.records.hill_drive.holderName;
          document.getElementById('rec-hill-jackpot').textContent = `${res.records.hill_drive.jackpotPts} عملة`;
        }
        if (res.records?.cyber_shooter) {
          document.getElementById('rec-shooter-score').textContent = res.records.cyber_shooter.currentRecord;
          document.getElementById('rec-shooter-holder').textContent = res.records.cyber_shooter.holderName;
          document.getElementById('rec-shooter-jackpot').textContent = `${res.records.cyber_shooter.jackpotPts} عملة`;
        }
        if (res.records?.tower_match) {
          document.getElementById('rec-tower-score').textContent = res.records.tower_match.currentRecord;
          document.getElementById('rec-tower-holder').textContent = res.records.tower_match.holderName;
          document.getElementById('rec-tower-jackpot').textContent = `${res.records.tower_match.jackpotPts} عملة`;
        }

        const sel = document.getElementById('tacticalItemSelect');
        const inv = res.inventory || {};
        sel.innerHTML = '<option value="">بدون أداة تكتيكية</option>' +
          window.ARENA_SHOP_ITEMS.filter((i) => i.type === 'tactical' && (!i.games || i.games.includes('tower_match')) && (inv[i.id] || 0) > 0)
            .map((i) => `<option value="${i.id}">${i.emoji} ${i.name} (لديك: ${inv[i.id]})</option>`).join('');

        const passCount = Number(inv.arena_pass || 0);
        document.getElementById('passCountSpan').textContent = passCount;
        document.getElementById('usePassRow').classList.toggle('hidden', passCount <= 0);

        const recFee = Number((res.economy && res.economy.recordEntryCostPts) || 10);
        ['btnRecTower', 'btnRecHill', 'btnRecShooter'].forEach((bId) => {
          const b = document.getElementById(bId);
          if (b) b.textContent = `👑 كسر الرقم (${recFee})`;
        });
        if (this._pendingLoginWelcome921) {
          this._pendingLoginWelcome921 = false;
          if (window.ArenaVoice) window.ArenaVoice.speak(res.activeCharacterId, 'welcome');
        }
        this.loadWeeklyStatus();
        this.refreshPvpBadge();
      },

      async refreshPvpBadge() {
        const res = await this.api('/pvp/list');
        const b = document.getElementById('pvpCountBadge');
        if (b && res && Array.isArray(res.matches)) {
          b.textContent = res.matches.length;
          b.classList.toggle('hidden', res.matches.length === 0);
        }
      },

      async loadWeeklyStatus() {
        const res = await this.api('/weekly/status');
        if (res && res.tournaments) {
          this.weeklyData = res.tournaments;
          this.renderRoyalPodium();
          this.renderWeekly();
          const w = this.weeklyData[this.podiumGame];
          if (w && w.status === 'active') {
            const diff = Math.max(0, w.endAt - Date.now());
            const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000);
            const strip = document.getElementById('liveCountdownStrip');
            strip.textContent = `⏳ ينتهي تحدي الأسبوع خلال: ${d} يوم و ${h} ساعة • الوعاء: ${w.poolPts} عملة`;
            strip.classList.remove('hidden');
          }
        }
      },

      startRecordFlow(gameId) {
        const fee = Number((this.profile && this.profile.economy && this.profile.economy.recordEntryCostPts) || 10);
        this.startFlow(gameId, 'record', fee);
      },

      startWeeklyFlow(gameId) {
        const w = this.weeklyData && this.weeklyData[gameId];
        const fee = w ? Number(w.entryFeePts || 10) : 10;
        this.startFlow(gameId, 'weekly', fee);
      },

      renderRoyalPodium() {
        const stage = document.getElementById('royalPodiumStage');
        if (!stage || !this.weeklyData) return;
        const w = this.weeklyData[this.podiumGame];
        if (!w) return;
        document.getElementById('podiumPoolBadge').textContent = `الوعاء: ${w.poolPts} عملة`;

        const top = w.top7 || [];
        const order = [1, 0, 2]; // 2nd (left), 1st (center tall), 3rd (right)
        const medals = ['👑 #1', '🥈 #2', '🥉 #3'];
        stage.innerHTML = order.map((idx) => {
          const row = top[idx];
          const rankNum = idx + 1;
          const sz = rankNum === 1 ? 64 : 52;
          if (!row) {
            return `<div class="podium-slot rank-${rankNum}"><span class="podium-crown">${medals[idx]}</span><div style="font-size:0.74rem; color:#64748b; padding:18px 0;">بانتظار البطل</div><div class="podium-prize">${w.rankPrizes[idx] || 0} عملة</div></div>`;
          }
          const avSrc = window.ArenaVoice ? window.ArenaVoice.getCharImgUrl(row.characterId || 'buddy') : './assets/chars/hero_kael.webp';
          const fMeta = this.getFrameMeta(row.activeFrame);
          const fHtml = fMeta ? `<img class="av-frame-img ${fMeta.anim}" src="${fMeta.file}" alt="" />` : '';
          return `
            <div class="podium-slot rank-${rankNum}">
              <span class="podium-crown">${medals[idx]}</span>
              <div class="avatar-framed" style="width:${sz}px; height:${sz}px; margin:4px auto;">
                <img class="av-photo" src="${avSrc}" onerror="this.src='./assets/chars/hero_kael.webp'" />
                ${fHtml}
              </div>
              <div class="podium-name">${row.displayName}</div>
              <div class="podium-score">${row.bestScore} نقطة</div>
              <div class="podium-prize">🪙 ${row.prizePts} عملة</div>
            </div>
          `;
        }).join('');

        const myBar = document.getElementById('podiumMyRank');
        if (w.myRank) {
          myBar.innerHTML = `<span>🏅 ترتيبك الحالي: <b>#${w.myRank}</b></span><span>أعلى نتيجة لك: <b>${w.myBest}</b></span>`;
          myBar.classList.remove('hidden');
        } else {
          myBar.innerHTML = `<span>لم تدخل بطولة هذا الأسبوع بعد!</span><button style="background:none;border:none;color:#fde047;font-weight:900;cursor:pointer;" onclick="ArenaApp.startWeeklyFlow('${w.gameId}')">شارك الآن ←</button>`;
          myBar.classList.remove('hidden');
        }

        const restBox = document.getElementById('podiumRestList');
        const pctLabels = ['40%', '20%', '15%', '5%', '4%', '3.5%', '2.5%'];
        const rest = top.slice(3, 7);
        restBox.innerHTML = rest.length === 0
          ? '<p style="font-size:0.76rem; color:#94a3b8; text-align:center;">المراكز 4 إلى 7 لا تزال متاحة للمنافسة!</p>'
          : rest.map((r) => `
              <div class="stat-row" style="padding:5px 8px; background:rgba(255,255,255,0.03); border-radius:8px;">
                <span><b>#${r.rank}</b> ${r.displayName}</span>
                <span><b>${r.bestScore}</b> • <b style="color:#4ade80;">${r.prizePts} عملة</b></span>
              </div>
            `).join('');
      },

      renderWeekly() {
        const box = document.getElementById('weeklyContainer');
        if (!box || !this.weeklyData) return;
        const w = this.weeklyData[this.weeklyGame];
        if (!w) return;
        const diff = Math.max(0, w.endAt - Date.now());
        const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000), m = Math.floor((diff % 3600000) / 60000);
        const timeStr = w.status === 'active' ? `ينتهي خلال: ${d}ي ${h}س ${m}د` : 'البطولة مغلقة حالياً';
        const pctLabels = ['40%', '20%', '15%', '5%', '4%', '3.5%', '2.5%'];
        const rows = (w.top7 || []).map((r) => `
          <div class="stat-row" style="padding:7px 8px; border-radius:10px; background:${r.isMe ? 'rgba(34,197,94,0.16)' : 'rgba(255,255,255,0.03)'}; border:1px solid ${r.isMe ? '#22c55e' : 'rgba(255,255,255,0.06)'};">
            <span><b>#${r.rank}</b> ${r.displayName}</span>
            <span><b style="color:#fff;">${r.bestScore}</b> • <b style="color:#4ade80;">${r.prizePts} عملة</b></span>
          </div>
        `).join('') || '<p style="font-size:0.8rem; color:var(--silver); padding:10px;">كن أول من يسجل رقماً هذا الأسبوع!</p>';

        box.innerHTML = `
          <div style="text-align:right;">
            <div class="stat-row"><strong style="color:var(--gold-light);">🏆 ${w.title}</strong><span style="color:#7dd3fc; font-size:0.76rem;">${timeStr}</span></div>
            <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:6px; margin:10px 0; text-align:center;">
              <div style="background:#070c18; border:1px solid rgba(212,175,55,0.35); border-radius:10px; padding:7px;"><div style="font-size:0.68rem; color:#94a3b8;">وعاء الجوائز</div><strong style="color:#facc15;">${w.poolPts}</strong></div>
              <div style="background:#070c18; border:1px solid rgba(34,197,94,0.35); border-radius:10px; padding:7px;"><div style="font-size:0.68rem; color:#94a3b8;">الأول (40%)</div><strong style="color:#4ade80;">${w.rankPrizes[0] || 0}</strong></div>
              <div style="background:#070c18; border:1px solid rgba(56,189,248,0.35); border-radius:10px; padding:7px;"><div style="font-size:0.68rem; color:#94a3b8;">رسم الدخول</div><strong style="color:#7dd3fc;">${w.entryFeePts}</strong></div>
            </div>
            ${w.status === 'active'
              ? `<button class="btn btn-gold" onclick="ArenaApp.startFlow('${w.gameId}', 'weekly', ${w.entryFeePts})">🔥 دخول جولة البطولة (${w.entryFeePts} عملة)</button>`
              : `<button class="btn btn-outline" disabled>البطولة مغلقة حالياً</button>`
            }
            
            ${rows}
          </div>
        `;
      },

      renderWalletSYP() {
        const box = document.getElementById('walletSypButtons');
        if (!box || !this.profile) return;
        const eco = this.profile.economy || { coinToUsdRate: 0.01, usdToSypRate: 15000 };
        const tiers = [100, 200, 500];
        box.innerHTML = tiers.map((pts, i) => {
          const syp = Math.round(pts * Number(eco.coinToUsdRate || 0.01) * Number(eco.usdToSypRate || 15000));
          return `<button class="btn ${i === 0 ? 'btn-gold' : 'btn-outline'}" onclick="ArenaApp.requestCashout(${pts})">سحب ${pts} عملة (≈ ${syp.toLocaleString('en-US')} ل.س)</button>`;
        }).join('');
      },

      renderCharacters() {
        const grid = document.getElementById('charactersGrid');
        if (!grid) return;
        const activeId = this.profile ? this.profile.activeCharacterId : 'buddy';
        const unlockedVips = (this.profile && this.profile.unlockedVips) || [];
        const unlockedMap = (this.profile && this.profile.unlockedChars) || {};
        const prices = (this.profile && (this.profile.charPrices || (this.profile.config && this.profile.config.charPrices))) || {};
        const list = window.ARENA_CHARACTERS.filter((ch) => this.charFilter === 'all' || ch.tier === this.charFilter);
        grid.innerHTML = list.map((ch) => {
          const isVip = ch.tier === 'vip';
          const isUnlocked = !isVip || unlockedVips.includes(ch.id) || Boolean(unlockedMap[ch.id]);
          const isSelected = ch.id === activeId;
          const imgUrl = window.ArenaVoice.getCharImgUrl(ch.id);
          const rootFallback = `./${(imgUrl.match(/([^\/]+\.jpg)/) || ['', ch.id + '.jpg'])[1]}`;
          const vipPrice = isVip ? Math.max(0, Number(prices[ch.id] ?? ch.price ?? 0)) : 0;
          const actionBtnHtml = isSelected
            ? '<button class="btn btn-outline btn-sm" disabled>✅ مفعّلة حالياً</button>'
            : isUnlocked
              ? `<button class="btn btn-gold btn-sm" onclick="ArenaApp.selectCharacter('${ch.id}')">اختيار</button>`
              : vipPrice > 0
                ? `<button type="button" class="btn btn-gold btn-sm" onclick="ArenaApp.buyCharacter('${ch.id}')">🛒 شراء VIP (${vipPrice.toLocaleString('en-US')} سبيكة)</button><div style="font-size:0.64rem;color:#94a3b8;margin-top:3px;">أو تُمنح كجائزة من الإدارة 🎁</div>`
                : '<button class="btn btn-outline btn-sm" style="opacity:0.85;border-color:rgba(250,204,21,0.45);color:#fde047;" disabled>🎁 جائزة حصرية من الإدارة</button>';
          return `
            <div class="char-card ${isVip ? 'vip' : ''} ${isSelected ? 'selected' : ''}" data-char-id="${ch.id}">
              <span class="char-badge ${isVip ? 'badge-vip' : 'badge-basic'}">${isVip ? 'VIP' : (ch.guildIcon || '⚔️')} ${ch.guildAr ? ch.guildAr.replace('نقابة ', '') : (isVip ? '' : 'أساسي')}</span>
              <div class="char-thumb"><img src="${imgUrl}" alt="${ch.name}" loading="lazy" decoding="async" onerror="if(!this.dataset.root103){this.dataset.root103='1';this.src='${rootFallback}';return;}this.onerror=null;this.src=(window.ArenaVoice&&window.ArenaVoice.getCharFallbackSvg)?window.ArenaVoice.getCharFallbackSvg('${ch.id}'):'./assets/chars/hero_kael.webp';" /></div>
              <strong style="color:${isVip ? 'var(--gold-light)' : '#fff'}; font-size:0.86rem;">${ch.name}</strong>
              <p style="font-size:0.72rem; color:var(--silver); margin:5px 0; min-height:30px;">${ch.skillDesc}</p>
              <button type="button" class="btn btn-outline btn-sm" style="margin:4px 0 6px;border-color:rgba(56,189,248,0.55);color:#7dd3fc;" onclick="if(window.ArenaVoice&&window.ArenaVoice.preview)window.ArenaVoice.preview('${ch.id}','welcome');">🔊 جرّب الصوت</button>
              ${actionBtnHtml}
            </div>
          `;
        }).join('');
      },

      async selectCharacter(characterId) {
        const res = await this.api('/character/select', { characterId });
        if (res && res.ok) {
          this.profile.activeCharacterId = characterId;
          this.syncProfile();
          this.renderCharacters();
          this.toast('تم تفعيل الشخصية بنجاح!');
        }
      },

      getFinalShopPrice(item) {
        if (item.price <= 0) return 0;
        let p = item.price;
        const deal = this.profile && this.profile.dailyDeal;
        if (deal && deal.itemId === item.id) p = Math.max(1, Math.floor(p * (1 - deal.discountPct / 100)));
        if (this.profile && this.profile.activeCharacterId === 'saver') p = Math.max(1, Math.floor(p * 0.95));
        return p;
      },

      renderShop() {
        clearInterval(this.dealTimer);
        const inv = (this.profile && this.profile.inventory) || {};
        const cos = (this.profile && this.profile.cosmetics) || {};
        const xp = Number((this.profile && this.profile.xp) || 0);
        const activeFrame = (this.profile && this.profile.activeFrame) || '';
        const deal = this.profile && this.profile.dailyDeal;
        const charImg = window.ArenaVoice ? window.ArenaVoice.getCharImgUrl(this.profile?.activeCharacterId || 'buddy') : './assets/chars/hero_kael.webp';

        const invBar = document.getElementById('myInventoryBar');
        const ownedChips = window.ARENA_SHOP_ITEMS.filter((it) => it.type !== 'cosmetic' && it.type !== 'bundle' && Number(inv[it.id] || 0) > 0);
        invBar.innerHTML = ownedChips.length === 0
          ? '<span style="font-size:0.76rem; color:var(--silver);">حقيبة الأدوات فارغة — اشترِ أداة لتجهيزها!</span>'
          : ownedChips.map((it) => `<div class="inv-chip"><span>${it.emoji} <b>${it.name}</b> <small style="color:#4ade80;">x${inv[it.id]}</small></span>${it.type === 'tactical' ? `<button onclick="ArenaApp.quickEquipItem('${it.id}')">تجهيز</button>` : ''}</div>`).join('');

        const box = document.getElementById('shopContainer');
        const rarityLabel = { common: 'عادي', rare: 'نادر', epic: 'ملحمي', legendary: 'أسطوري', mythic: 'خرافي' };

        if (this.shopTab === 'frames') {
          const frames = (this.profile && Array.isArray(this.profile.framesCatalog) && this.profile.framesCatalog.length) ? this.profile.framesCatalog : FALLBACK_FRAMES;
          box.innerHTML = frames.map((f) => {
            const owned = Boolean(cos[f.id]);
            const equipped = activeFrame === f.id;
            const xpReady = f.reqXp > 0 && xp >= f.reqXp;
            const pct = f.reqXp > 0 ? Math.min(100, Math.round((xp / f.reqXp) * 100)) : 0;
            let actionHtml = '';
            if (owned) {
              actionHtml = `<button class="btn ${equipped ? 'btn-outline' : 'btn-gold'} btn-sm" style="flex:1;" onclick="ArenaApp.equipFrame('${equipped ? '' : f.id}')">${equipped ? 'إزالة الإطار' : '✅ تفعيل الإطار'}</button>`;
            } else if (xpReady) {
              actionHtml = `<button class="btn btn-gold btn-sm" style="flex:1;" onclick="ArenaApp.executeBuy('${f.id}')">🎉 فتح مجاناً (XP)</button>`;
            } else if (f.price > 0) {
              actionHtml = `<button class="btn btn-gold btn-sm" style="flex:1;" onclick="ArenaApp.openFrameBuyConfirm('${f.id}')">🪙 شراء (${f.price} سبيكة)</button>`;
            } else if (f.exclusivePrize || f.id === 'frame_founder' || f.id === 'frame_supreme_slayer') {
              const exLbl = f.unlockLabel || (f.id === 'frame_founder' ? '⚒️ يُمنح حصراً لروّاد ومؤسّسي أبراج السندان' : '👑 يُفتح حصراً بهزيمة الحارس المطلق');
              actionHtml = `<button class="btn btn-outline btn-sm" style="flex:1;color:#fde047;border-color:rgba(250,204,21,0.45);" disabled>${exLbl}</button>`;
            } else {
              actionHtml = `<button class="btn btn-outline btn-sm" style="flex:1;" disabled>🔒 يتطلب ${Number(f.reqXp || 0).toLocaleString('en-US')} XP</button>`;
            }

            return `
              <div class="shop-card rarity-${f.rarity}">
                <span class="shop-rarity-tag tag-${f.rarity}">Lv.${f.level} • ${rarityLabel[f.rarity] || 'عادي'}</span>
                <div class="avatar-framed" style="width:68px; height:68px; margin:4px;">
                  <img class="av-photo" src="${charImg}" />
                  <img class="av-frame-img ${f.anim}" src="${f.file}" loading="lazy" />
                </div>
                <div style="flex:1;">
                  <strong style="color:var(--gold-light); font-size:0.9rem;">${f.name}</strong>
                  ${(f.exclusivePrize || f.id === 'frame_founder' || f.id === 'frame_supreme_slayer') ? `<div style="font-size:0.72rem; color:#fde047; margin:4px 0;">${f.unlockLabel || (f.id === 'frame_founder' ? '⚒️ إطار حصري لروّاد ومؤسّسي أبراج السندان' : '👑 يُفتح حصراً بهزيمة الحارس المطلق')}</div>` : (f.reqXp > 0 ? `<div class="xp-bar-bg"><div class="xp-bar-fill" style="width:${pct}%"></div></div><div style="font-size:0.7rem; color:var(--silver);">${owned ? '✅ مملوك' : (xpReady ? '🎉 مؤهل للفتح المجاني بالـ XP!' : `فتح مجاني عند ${Number(f.reqXp).toLocaleString('en-US')} XP (لديك ${Number(xp).toLocaleString('en-US')})`)}</div>` : `<div style="font-size:0.72rem; color:#7dd3fc; margin:4px 0;">إطار حصري يُقتنى بسبائك السندان</div>`)}
                  <div style="display:flex; gap:6px; margin-top:4px;">
                    <button class="btn btn-outline btn-sm" style="width:auto;" onclick="ArenaApp.previewFrame('${f.id}')">👁️</button>
                    ${actionHtml}
                  </div>
                </div>
              </div>
            `;
          }).join('');
        } else {
          let itemsToShow = [];
          let dealHeaderHtml = '';
          if (this.shopTab === 'deal' && deal) {
            const di = window.ARENA_SHOP_ITEMS.find((i) => i.id === deal.itemId);
            if (di) itemsToShow = [di];
            dealHeaderHtml = `<div class="card" style="text-align:center; border-color:var(--gold);"><strong style="color:#fde047;">🔥 صفقة اليوم — خصم ${deal.discountPct}%</strong></div>`;
          } else {
            itemsToShow = window.ARENA_SHOP_ITEMS.filter((i) => i.category === this.shopTab && i.type !== 'cosmetic' && (!i.games || i.games.includes('tower_match')));
          }
          box.innerHTML = dealHeaderHtml + itemsToShow.map((item) => {
            const finalPrice = this.getFinalShopPrice(item);
            const imgUrl = window.ArenaVoice.getShopImgUrl(item);
            return `
              <div class="shop-card rarity-${item.rarity}">
                <span class="shop-rarity-tag tag-${item.rarity}">${rarityLabel[item.rarity] || 'عادي'}</span>
                <div class="shop-icon-box" style="background:radial-gradient(circle,rgba(56,189,248,0.18),#070c18); border:1px solid rgba(212,175,55,0.3); font-size:2.1rem;"><img src="${imgUrl}" alt="${item.name}" style="width:100%;height:100%;object-fit:contain;" onerror="this.remove(); this.parentElement.textContent='${item.emoji}'" /></div>
                <div style="flex:1;">
                  <strong style="color:var(--gold-light); font-size:0.9rem;">${item.name}</strong>
                  <p style="font-size:0.74rem; color:var(--silver); margin:4px 0;">${item.desc}</p>
                  <div class="price-new">${finalPrice} عملة</div>
                  <button class="btn btn-gold btn-sm" onclick="ArenaApp.openBuyConfirm('${item.id}')">شراء الآن</button>
                </div>
              </div>
            `;
          }).join('');
        }

        const hist = (this.profile && this.profile.shopHistory) || [];
        document.getElementById('shopHistoryBox').innerHTML = hist.length === 0
          ? 'لا توجد مشتريات مسجلة بعد.'
          : hist.map((h) => `<div class="stat-row" style="border-top:1px solid rgba(255,255,255,0.07); padding:4px 0;"><span>${h.name}</span><span style="color:var(--gold-light);">${h.price} عملة</span></div>`).join('');
      },

      quickEquipItem(itemId) {
        const sel = document.getElementById('tacticalItemSelect');
        if (sel) { sel.value = itemId; this.toast('تم تجهيز الأداة لجولتك القادمة!'); }
      },

      previewFrame(frameId) {
        const meta = this.getFrameMeta(frameId);
        if (!meta) return;
        const charId = this.profile ? this.profile.activeCharacterId : 'buddy';
        document.getElementById('previewTitle').textContent = `معاينة: ${meta.name}`;
        document.getElementById('previewCharImg').src = window.ArenaVoice.getCharImgUrl(charId);
        const fImg = document.getElementById('previewFrameImg');
        fImg.src = meta.file;
        fImg.className = `av-frame-img ${meta.anim}`;
        document.getElementById('previewOverlay').classList.remove('hidden');
      },

      async equipFrame(frameId) {
        const res = await this.api('/cosmetic/equip', { frameId });
        if (res && res.ok) {
          this.profile.activeFrame = frameId;
          this.applyEquippedFrameUI();
          this.renderShop();
          this.toast(res.message);
        }
      },

      openFrameBuyConfirm(frameId) {
        const meta = this.getFrameMeta(frameId);
        if (!meta) return;
        let cost = meta.price;
        if (this.profile?.activeCharacterId === 'saver') cost = Math.max(1, Math.floor(cost * 0.95));
        this._showConfirmModal(meta.name, cost, frameId);
      },

      openBuyConfirm(itemId) {
        const item = window.ARENA_SHOP_ITEMS.find((i) => i.id === itemId);
        if (!item) return;
        this._showConfirmModal(item.name, this.getFinalShopPrice(item), itemId);
      },

      _showConfirmModal(name, cost, itemId) {
        const cur = Number((this.profile && this.profile.points) || 0);
        const rem = cur - cost;
        document.getElementById('confirmBuyDesc').textContent = `هل تريد شراء "${name}"؟`;
        document.getElementById('cbCurPts').textContent = `${cur} عملة`;
        document.getElementById('cbCostPts').textContent = `-${cost} عملة`;
        document.getElementById('cbRemPts').textContent = rem >= 0 ? `${rem} عملة` : 'رصيد غير كافٍ';
        document.getElementById('cbRemPts').style.color = rem >= 0 ? '#4ade80' : '#ef4444';
        const btn = document.getElementById('cbConfirmBtn');
        btn.disabled = rem < 0;
        btn.style.opacity = rem < 0 ? '0.5' : '1';
        btn.onclick = () => { document.getElementById('confirmBuyOverlay').classList.add('hidden'); this.executeBuy(itemId); };
        document.getElementById('confirmBuyOverlay').classList.remove('hidden');
      },

      async executeBuy(itemId) {
        const res = await this.api('/shop/buy', { itemId });
        if (res && res.ok) {
          this.toast(res.message);
          if (this.profile && window.ArenaVoice) window.ArenaVoice.speak(this.profile.activeCharacterId, 'shop');
          await this.syncProfile();
          this.renderShop();
        }
      },

      async enterLandscapeMode() {
        const overlay = document.getElementById('gameOverlay');
        const hint = document.getElementById('rotateHint');
        try {
          if (overlay.requestFullscreen) await overlay.requestFullscreen();
          if (screen.orientation?.lock) { await screen.orientation.lock('landscape'); hint.classList.add('hidden'); return; }
        } catch (_) {}
        if (window.innerHeight > window.innerWidth) hint.classList.remove('hidden');
      },

      async exitLandscapeMode() {
        document.getElementById('rotateHint').classList.add('hidden');
        try {
          if (screen.orientation?.unlock) screen.orientation.unlock();
          if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
        } catch (_) {}
      },

      startFlow(gameId, mode, stakePts, pvpMatchId = null) {
        const useItem = document.getElementById('tacticalItemSelect').value || null;
        const usePass = mode === 'record' && document.getElementById('usePassCheckbox').checked;
        if (this.profile && window.ArenaVoice) window.ArenaVoice.speak(this.profile.activeCharacterId, 'start');

        let sec = 5;
        const overlay = document.getElementById('countdownOverlay');
        const numEl = document.getElementById('countdownNumber');
        const cancelBtn = document.getElementById('cancelMatchBtn');
        numEl.textContent = sec;
        cancelBtn.classList.remove('hidden');
        overlay.classList.remove('hidden');

        this.countdownTimer = setInterval(async () => {
          sec--;
          numEl.textContent = sec;
          if (sec <= 0) {
            clearInterval(this.countdownTimer);
            cancelBtn.classList.add('hidden');
            numEl.textContent = 'انطلق!';

            let endpoint = '/session/start';
            let payload = { gameId, mode, stakePts, useItem, usePass };
            if (mode === 'pvp_create') { endpoint = '/pvp/create'; payload = { gameId, stakePts, useItem }; }
            if (mode === 'pvp_join') { endpoint = '/pvp/join'; payload = { matchId: pvpMatchId, useItem }; }

            const session = await this.api(endpoint, payload);
            overlay.classList.add('hidden');
            if (session && session.sessionId) this.launchGame(gameId, mode, stakePts, session);
          }
        }, 1000);
      },

      cancelCountdown() { clearInterval(this.countdownTimer); document.getElementById('countdownOverlay').classList.add('hidden'); },

      async launchGame(gameId, mode, stakePts, session) {
        if (gameId === 'tower_match' && window.MoaathTowerUI) {
          const arenaMode = mode || (session && session.playMode) || 'record';
          this._activeArenaMode85 = arenaMode;
          this.lastSessionCtx = {
            ...(this.lastSessionCtx || {}),
            gameId,
            mode: arenaMode,
            stakePts,
            sessionId: session && session.sessionId
          };
          const towerMode = (arenaMode === 'pvp_create' || arenaMode === 'pvp_join') ? 'pvp' : 'record';
          let targetScore85 = 0;
          window.__WEEKLY_RIVALS_90__ = (arenaMode === 'weekly' && this.weeklyData && this.weeklyData.tower_match && Array.isArray(this.weeklyData.tower_match.top7))
            ? this.weeklyData.tower_match.top7.slice() : [];
          if (arenaMode === 'weekly') {
            // v2.3.2: Fair Flat Difficulty in Weekly Mode — NO Supreme Guardian & NO moving score cap!
            targetScore85 = 0;
          } else if (arenaMode === 'record') {
            targetScore85 = Number(
              (session && session.supremeGuardian && session.supremeGuardian.source === 'record' && session.supremeGuardian.targetScore) ||
              (session && session.playMode === 'record' && session.targetScore) ||
              (this.profile && this.profile.records && this.profile.records.tower_match && this.profile.records.tower_match.currentRecord) ||
              1200
            );
          }
          if (window.ArenaGuardian38 && typeof window.ArenaGuardian38.resetForSession === 'function') {
            window.ArenaGuardian38.resetForSession(arenaMode === 'weekly' ? null : session, arenaMode, targetScore85);
          }
          window.MoaathTowerUI.launch({
            mode: towerMode,
            arenaMode,
            seed: session.seed,
            sessionId: session.sessionId,
            personaId: session.characterId || (this.profile && this.profile.activeCharacterId) || 'buddy',
            activeItem: session.activeItem || null,
            equippedSkillId: (this.profile && this.profile.equippedSkillId) || '',
            equippedSkillName: (() => {
              const sid = (this.profile && this.profile.equippedSkillId) || '';
              if (!sid) return '';
              const map92 = { sk_spark_bolt: 'شرارة البرق', sk_fire_burst: 'انفجار اللهب', sk_ice_lance: 'رمح الجليد', sk_earth_quake: 'زلزال الأرض', sk_wind_slash: 'قاطع الرياح' };
              if (map92[sid]) return map92[sid];
              if (window.SkillBook50 && Array.isArray(window.SkillBook50.CATALOG)) {
                const found = window.SkillBook50.CATALOG.find((x) => x.id === sid);
                if (found && found.name) return found.name;
              }
              return 'مهارة الكتاب';
            })(),
            opponentTargetScore: targetScore85,
            globalRecordScore: Math.max(
              Number((this.profile && this.profile.records && this.profile.records.tower_match && this.profile.records.tower_match.currentRecord) || 0),
              Number(targetScore85 || 0)
            ),
            scoreBoostPct: Number((session && session.scoreBoostPct !== undefined) ? session.scoreBoostPct : ((this.profile && this.profile.economy && this.profile.economy.globalScoreBoostPct) || 0)),
            supremeConfig: (session && session.supremeConfig) || (this.profile && this.profile.economy && this.profile.economy.supremeConfig) || null,
            onComplete: async (summary) => {
              const myRoundSeq93 = this._roundSeq93 || 0;
              const durationSec = Math.max(2, Math.round((summary.durationMs || 2000) / 1000));
              const telemetry = {
                durationSec, floorsCleared: summary.floorsCleared || 0, totalMoves: summary.totalMoves || 0,
                bossesDefeated: summary.bossesDefeated || 0, highestFloor: summary.highestFloor || 1, maxCombo: summary.maxCombo || 1, specialsDetonated: summary.specialsDetonated || 0, bombsDefused: summary.bombsDefused || 0, supremeDefeatedCount: summary.supremeDefeatedCount || 0, supremeVictory: Boolean(summary.supremeVictory),
                snapshots: [{ t: durationSec, score: summary.score || 0, floor: summary.highestFloor || 1 }]
              };
              const res = await this.api('/session/submit', { sessionId: session.sessionId, score: summary.score || 0, telemetry });
              if (res) {
                const isStaleOrInFlow93 = (myRoundSeq93 !== (this._roundSeq93 || 0))
                  || !document.getElementById('countdownOverlay')?.classList.contains('hidden');
                if (!isStaleOrInFlow93 && window.ArenaVoice) {
                  window.ArenaVoice.speak(session.characterId, res.won ? 'win' : 'lose');
                }
                // v93: عند الاعتماد المدمج داخل شاشة نهاية البرج (#tmEndModal) لا نفتح نافذة #resultOverlay المكررة أبداً!
                const shouldShowLegacyOverlay93 = !isStaleOrInFlow93 && !summary._inlineEndScreen93;
                if (shouldShowLegacyOverlay93) {
                  document.getElementById('resultText').textContent = res.message;
                  const waBtn = document.getElementById('waShareBtn');
                  if (mode === 'pvp_create') {
                    waBtn.classList.remove('hidden');
                    waBtn.onclick = () => window.open(`https://wa.me/?text=${encodeURIComponent(`أتحداك في برج التحدي اللانهائي على ${stakePts} عملة! نتيجتي (${summary.score})`)}`, '_blank');
                  } else waBtn.classList.add('hidden');
                  document.getElementById('quickRematchBtn')?.classList.remove('hidden');
                  document.getElementById('resultOverlay').classList.remove('hidden');
                }
                if (!isStaleOrInFlow93 && res.streakUpdate && Array.isArray(res.streakUpdate.newlyUnlocked) && res.streakUpdate.newlyUnlocked.length > 0 && typeof this.showStreakCelebration === 'function') {
                  setTimeout(() => {
                    const tOvCheck = document.getElementById('moaathTowerOverlay');
                    const cdCheck = document.getElementById('countdownOverlay');
                    if ((!tOvCheck || tOvCheck.style.display === 'none') && cdCheck && cdCheck.classList.contains('hidden')) {
                      this.showStreakCelebration(res.streakUpdate.newlyUnlocked[0]);
                    }
                  }, 550);
                }
                this.syncProfile();
                if (arenaMode === 'weekly' && typeof this.loadWeeklyStatus === 'function') {
                  setTimeout(() => this.loadWeeklyStatus(true), 250);
                }
              }
              return res;
            }
          });
          return;
        }
        const overlay = document.getElementById('gameOverlay');
        const canvas = document.getElementById('gameCanvas');
        overlay.classList.remove('hidden');
        await this.enterLandscapeMode();
        const recScore = this.profile?.records?.[gameId]?.currentRecord || 0;
        const engine = gameId === 'hill_drive' ? window.HillDriveGame : window.CyberShooterGame;
        engine.start(canvas, session.seed, async (score, telemetry) => {
          await this.exitLandscapeMode();
          overlay.classList.add('hidden');
          const res = await this.api('/session/submit', { sessionId: session.sessionId, score, telemetry });
          if (res) {
            if (window.ArenaVoice) window.ArenaVoice.speak(session.characterId, res.won ? 'win' : 'lose');
            document.getElementById('resultText').textContent = res.message;
            const waBtn = document.getElementById('waShareBtn');
            if (mode === 'pvp_create') {
              waBtn.classList.remove('hidden');
              waBtn.onclick = () => window.open(`https://wa.me/?text=${encodeURIComponent(`أتحداك في أبراج السندان على ${stakePts} عملة! نتيجتي (${score})`)}`, '_blank');
            } else waBtn.classList.add('hidden');
            document.getElementById('resultOverlay').classList.remove('hidden');
            this.syncProfile();
          }
        }, { characterId: session.characterId, activeItem: session.activeItem, recordScore: recScore });
      },

      closeResult() { document.getElementById('resultOverlay').classList.add('hidden'); },

      createPvp() {
        const gameId = document.getElementById('pvpGameSelect').value;
        const stake = Number(document.getElementById('pvpStakeInput').value);
        if (stake < 10) return this.showError('ERR_STAKE', 'الحد الأدنى لقيمة التحدي هو 10 عملات.');
        this.startFlow(gameId, 'pvp_create', stake);
      },

      async loadPvpList() {
        const box = document.getElementById('pvpListContainer');
        box.textContent = 'جاري التحميل...';
        const res = await this.api('/pvp/list');
        if (!res || !res.matches || res.matches.length === 0) { box.textContent = 'لا توجد تحديات مفتوحة حالياً.'; return; }
        box.innerHTML = res.matches.map((m) => `
          <div style="border-top:1px solid rgba(255,255,255,0.1); padding:10px 0; display:flex; justify-content:space-between; align-items:center;">
            <div>
              <strong style="color:#fff;">${m.creatorName}</strong> (${m.gameId === 'hill_drive' ? '🚗 قيادة' : (m.gameId === 'tower_match' ? '🏰 برج التحدي' : '🔫 شوتر')})<br/>
              <small style="color:var(--gold-light);">قيمة التحدي: ${m.stakePts} عملة</small>
            </div>
            <button class="btn btn-gold" style="width:auto; padding:8px 14px; margin:0;" onclick="ArenaApp.startFlow('${m.gameId}', 'pvp_join', ${m.stakePts}, '${m.matchId}')">اقبل التحدي</button>
          </div>
        `).join('');
      },

      async requestCashout(tierPts) {
        const res = await this.api('/bridge/cashout', { tierPts });
        if (res && res.ok) {
          this.toast(`تم خصم ${tierPts} عملة بنجاح. سيُراجع طلب السحب ويُحوّل عبر شام كاش.`);
          this.syncProfile();
        }
      }
    };

    window.addEventListener('DOMContentLoaded', () => ArenaApp.init());
  
    // ========================================================================
    // محرك المؤثرات الصوتية والمرئية الخارقة (MythicFX — Web Audio 0 KB + Canvas)
    // ========================================================================
    const MythicFX = {
      ctx: null,
      muted: localStorage.getItem('moaath_fx_muted') === '1',
      ensureCtx() {
        if (this.muted) return null;
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) this.ctx = new AC();
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return this.ctx;
      },
      toggleMute() {
        this.muted = !this.muted;
        localStorage.setItem('moaath_fx_muted', this.muted ? '1' : '0');
        const btn = document.getElementById('fxSoundBtn');
        if (btn) btn.textContent = this.muted ? '🔇' : '🔊';
      },
      tone(freq, dur, type = 'sine', vol = 0.14, delay = 0) {
        const c = this.ensureCtx();
        if (!c) return;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, c.currentTime + delay);
        gain.gain.setValueAtTime(0.001, c.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(vol, c.currentTime + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + dur);
        osc.connect(gain); gain.connect(c.destination);
        osc.start(c.currentTime + delay);
        osc.stop(c.currentTime + delay + dur + 0.02);
      },
      playBadgeUnlock() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.15, i * 0.07));
        if (navigator.vibrate) navigator.vibrate([25, 35, 60]);
        this.burstParticles('#38bdf8');
      },
      playMythicFrameUnlock() {
        this.tone(95, 0.55, 'sawtooth', 0.18, 0);
        [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.45, 'triangle', 0.16, 0.08 + i * 0.08));
        if (navigator.vibrate) navigator.vibrate([40, 40, 100]);
        this.burstParticles('#facc15');
      },
      playRevengeClash() {
        this.tone(220, 0.14, 'sawtooth', 0.12, 0);
        this.tone(440, 0.22, 'square', 0.1, 0.08);
      },
      burstParticles(color = '#facc15') {
        const cvs = document.getElementById('fxCanvas');
        if (!cvs) return;
        cvs.classList.remove('hidden');
        cvs.width = window.innerWidth; cvs.height = window.innerHeight;
        const g = cvs.getContext('2d');
        const parts = Array.from({ length: 42 }, () => ({
          x: cvs.width / 2, y: cvs.height / 2,
          vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.7) * 14,
          r: 2 + Math.random() * 4, life: 1, c: Math.random() > 0.4 ? color : '#ffffff'
        }));
        let frames = 0;
        const step = () => {
          g.clearRect(0, 0, cvs.width, cvs.height);
          parts.forEach((p) => {
            p.x += p.vx; p.y += p.vy; p.vy += 0.28; p.life -= 0.025;
            if (p.life > 0) {
              g.globalAlpha = p.life; g.fillStyle = p.c;
              g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
            }
          });
          if (++frames < 42) requestAnimationFrame(step);
          else { g.clearRect(0, 0, cvs.width, cvs.height); cvs.classList.add('hidden'); }
        };
        requestAnimationFrame(step);
      }
    };

    // ========================================================================
    // ربط المرحلة 3 والعزل المعماري مع ArenaApp
    // ========================================================================
    (function extendArenaAppPhase3() {
      if (typeof ArenaApp === 'undefined') return;

      ArenaApp.enterTowerWorkspace = function(initialTab = 'home') {
        document.getElementById('arenaHubScreen')?.classList.add('hidden');
        document.getElementById('lobbyScreen')?.classList.remove('hidden');
        document.getElementById('workspaceBar')?.classList.remove('hidden');
        document.getElementById('bottomDock')?.classList.remove('hidden');
        const sndBtn = document.getElementById('fxSoundBtn');
        if (sndBtn) sndBtn.textContent = MythicFX.muted ? '🔇' : '🔊';
        this.switchTab(initialTab);
      };

      ArenaApp.exitToHub = function() {
        document.getElementById('lobbyScreen')?.classList.add('hidden');
        document.getElementById('workspaceBar')?.classList.add('hidden');
        document.getElementById('bottomDock')?.classList.add('hidden');
        document.getElementById('arenaHubScreen')?.classList.remove('hidden');
        const hubCoins = document.getElementById('hubCoinsVal');
        if (hubCoins && this.profile) hubCoins.textContent = Number(this.profile.points || 0).toLocaleString('en-US');
      };

      const origSwitchTab = ArenaApp.switchTab.bind(ArenaApp);
      ArenaApp.switchTab = function(tab) {
        const st = document.getElementById('tab-streak');
        if (st) st.classList.toggle('hidden', tab !== 'streak');
        if (tab === 'streak') {
          ['home', 'weekly', 'pvp', 'shop', 'profile', 'record_room', 'events'].forEach((t) => {
            const el = document.getElementById(`tab-${t}`);
            if (el) el.classList.add('hidden');
          });
          document.querySelectorAll('.dock-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === 'home'));
          this.renderTowerStreak();
          return;
        }
        origSwitchTab(tab);
      };

      ArenaApp.renderPhase3UI = function() {
        const p = this.profile;
        if (!p) return;
        // 1. Broadcast Banner
        const b = p.broadcast;
        const bEl = document.getElementById('broadcastBanner');
        const bTxt = document.getElementById('broadcastText');
        clearInterval(this._bcTimer91);
        if (b && b.text && bEl && bTxt && (!b.expiresAt || Date.now() < Number(b.expiresAt))) {
          const bStyleMap = {
            promo: 'linear-gradient(90deg, rgba(234,179,8,0.28), rgba(56,189,248,0.22), rgba(234,179,8,0.28))',
            info:  'linear-gradient(90deg, rgba(14,165,233,0.28), rgba(99,102,241,0.24), rgba(14,165,233,0.28))',
            warn:  'linear-gradient(90deg, rgba(220,38,38,0.34), rgba(234,88,12,0.28), rgba(220,38,38,0.34))'
          };
          bEl.style.background = bStyleMap[b.type] || bStyleMap.promo;
          const updateBcCountdown91 = () => {
            if (b.expiresAt && Date.now() >= Number(b.expiresAt)) {
              clearInterval(this._bcTimer91);
              bEl.classList.add('hidden');
              return;
            }
            let suffix = '';
            if (b.expiresAt) {
              const rem = Math.max(0, Number(b.expiresAt) - Date.now());
              const h = Math.floor(rem / 3600000);
              const m = Math.floor((rem % 3600000) / 60000);
              suffix = ` • ⏳ ${h}س ${m}د`;
            }
            bTxt.textContent = (b.type === 'warn' ? '🚨 ' : '📢 ') + b.text + suffix;
          };
          updateBcCountdown91();
          bEl.classList.remove('hidden');
          if (b.expiresAt) this._bcTimer91 = setInterval(updateBcCountdown91, 30000);
        } else if (bEl) {
          bEl.classList.add('hidden');
        }
        // 2. Hub Coins
        const hubCoins = document.getElementById('hubCoinsVal');
        if (hubCoins) hubCoins.textContent = Number(p.points || 0).toLocaleString('en-US');

        // 3. Active Title & Badge
        const td = p.towerData || {};
        const tPill = document.getElementById('activeTitlePill');
        if (tPill) {
          if (td.activeTitle) { tPill.textContent = '🏷️ ' + td.activeTitle; tPill.classList.remove('hidden'); }
          else tPill.classList.add('hidden');
        }
        const bImg = document.getElementById('activeBadgeImg');
        if (bImg) {
          const badgeObj = td.activeBadge && td.badges && td.badges[td.activeBadge];
          if (badgeObj && badgeObj.file) { bImg.src = badgeObj.file; bImg.classList.remove('hidden'); }
          else bImg.classList.add('hidden');
        }

        // 4. PvP Revenge Card
        const revBox = document.getElementById('pvpRevengeBox');
        if (revBox) {
          if (td.lastPvpLoss && td.lastPvpLoss.opponentName) {
            const L = td.lastPvpLoss;
            revBox.innerHTML = `
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <div>
                  <strong style="color:#f87171; font-size:0.86rem;">⚔️ فرصة الثأر في برج التحدي!</strong>
                  <div style="font-size:0.75rem; color:#e2e8f0; margin-top:2px;">خسرت أمام <b>${L.opponentName}</b> بفارق ${L.scoreDiff} نقطة فقط!</div>
                </div>
                <button class="btn btn-gold btn-sm" style="width:auto; margin:0; padding:7px 12px;" onclick="MythicFX.playRevengeClash(); ArenaApp.switchTab('pvp')">🔥 ثأر الآن</button>
              </div>
            `;
            revBox.classList.remove('hidden');
          } else {
            revBox.classList.add('hidden');
          }
        }
      };

      ArenaApp.renderTowerStreak = function() {
        const p = this.profile;
        if (!p) return;
        const td = p.towerData || {};
        const cat = Array.isArray(p.towerStreakCatalog) ? p.towerStreakCatalog : [];
        const days = Number(td.streakDays || 0);
        const daysEl = document.getElementById('streakDaysVal');
        if (daysEl) daysEl.textContent = days;
        const fill = document.getElementById('streakProgressFill');
        if (fill) fill.style.width = Math.min(100, Math.round((days / 360) * 100)) + '%';
        const btn = document.getElementById('claimStreakBtn');
        if (btn) btn.textContent = td.canCheckInToday ? '🎁 تسجيل الحضور اليومي واستلام المكافأة' : '✅ تم تسجيل حضورك اليوم (عودة غداً)';

        const grid = document.getElementById('towerStreakGrid');
        if (!grid) return;
        grid.innerHTML = cat.map((r) => {
          const unlocked = Boolean(td.claimedSteps && td.claimedSteps[r.step]);
          const isMythic = r.rarity === 'mythic' || r.rarity === 'legendary';
          const visual = r.file
            ? `<img src="${r.file}" class="${r.anim || ''}" alt="${r.name}" />`
            : `<div style="font-size:2rem; margin:12px 0;">🏷️</div>`;
          let actionBtn = `<div style="font-size:0.7rem; color:#94a3b8; margin-top:6px;">🔒 يفتح يوم ${r.day}</div>`;
          if (unlocked) {
            if (r.type === 'frame') {
              actionBtn = `<button class="btn btn-gold btn-sm" style="margin-top:6px;padding:5px;" onclick="ArenaApp.equipFrame('${r.id}')">✨ تجهيز الإطار</button>`;
            } else if (r.type === 'badge') {
              actionBtn = `<button class="btn btn-blue btn-sm" style="margin-top:6px;padding:5px;" onclick="ArenaApp.equipTowerCosmetic({ badgeId: '${r.id}' })">🎖️ تجهيز الشارة</button>`;
            } else if (r.type === 'title') {
              actionBtn = `<button class="btn btn-outline btn-sm" style="margin-top:6px;padding:5px;" onclick="ArenaApp.equipTowerCosmetic({ titleId: '${r.id}' })">🏷️ تفعيل اللقب</button>`;
            }
          }
          return `
            <div class="streak-node ${unlocked ? 'unlocked' : ''} ${isMythic ? 'mythic' : ''}">
              <span class="streak-day-tag">يوم ${r.day}</span>
              ${visual}
              <div style="font-size:0.78rem; font-weight:800; color:#fff;">${r.name}</div>
              ${actionBtn}
            </div>
          `;
        }).join('');
      };

      ArenaApp.claimTowerStreak = async function() {
        try {
          const res = await this.api('/tower/streak/claim', {});
          if (res.newlyUnlocked && res.newlyUnlocked.length > 0) {
            const hasFrame = res.newlyUnlocked.some((x) => x.type === 'frame');
            if (hasFrame) MythicFX.playMythicFrameUnlock();
            else MythicFX.playBadgeUnlock();
          } else {
            MythicFX.playBadgeUnlock();
          }
          this.toast(res.message || '🎉 تم تسجيل حضورك بنجاح!');
          await this.syncProfile();
          this.renderPhase3UI();
          this.renderTowerStreak();
        } catch (err) { this.showError('ERR_STREAK', err.message || 'تعذر تسجيل الحضور حالياً.'); }
      };

      ArenaApp.equipTowerCosmetic = async function(payload) {
        try {
          const res = await this.api('/tower/cosmetic/equip', payload);
          MythicFX.playBadgeUnlock();
          this.toast(res.message || '✨ تم التجهيز بنجاح!');
          await this.syncProfile();
          this.renderPhase3UI();
          this.renderTowerStreak();
        } catch (err) { this.showError('ERR_EQUIP', err.message || 'تعذر التجهيز حالياً.'); }
      };

      // Hook into loadProfile to show Hub first on fresh load and update Phase 3 UI
      if (typeof ArenaApp.syncProfile === 'function') {
        const origSyncProfile = ArenaApp.syncProfile.bind(ArenaApp);
        let firstHubShown = false;
        ArenaApp.syncProfile = async function(...args) {
          const r = await origSyncProfile(...args);
          this.renderPhase3UI();
          if (!firstHubShown) {
            firstHubShown = true;
            this.exitToHub();
          }
          return r;
        };
      }
    })();

  
    (function extendArenaAppPhase4() {
      if (typeof ArenaApp === 'undefined') return;
      ArenaApp.towerRoom = 'record'; // 'record' | 'weekly'
      ArenaApp.lastSessionCtx = null;

      ArenaApp.switchTowerRoom = function(room) {
        this.towerRoom = room;
        document.querySelectorAll('.room-tab-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.room === room);
        });
        const recCard = document.querySelector('#tab-home .hero-game-card.tower');
        const podCard = document.querySelector('#tab-home .podium-card');
        if (recCard) recCard.classList.toggle('hidden', room !== 'record');
        if (podCard) podCard.classList.toggle('hidden', room !== 'weekly');
        // Hide multi-game filter pills in Tower isolated workspace
        const podFilters = document.querySelector('#tab-home .podium-card .filter-row');
        if (podFilters) podFilters.classList.add('hidden');
        const pvpSel = document.getElementById('pvpGameSelect');
        if (pvpSel && pvpSel.parentElement) pvpSel.style.display = 'none';
      };

      ArenaApp.openBossCodex = function() {
        const list = (window.MoaathTowerAssets && window.MoaathTowerAssets.BOSS_THEMES) || [];
        const box = document.getElementById('bossCodexList');
        if (box) {
          box.innerHTML = list.map((b) => `
            <div class="boss-codex-item">
              <img src="${b.src}" alt="${b.name}" onerror="this.src='./assets/tower_match/boss_1_bronze.png'" />
              <div style="flex:1;">
                <strong style="color:${b.accent}; font-size:0.86rem;">طابق ${b.tier * 5}: ${b.name}</strong>
                <div style="font-size:0.74rem; color:#cbd5e1; margin-top:3px; line-height:1.45;">${b.ability}</div>
              </div>
            </div>
          `).join('');
        }
        document.getElementById('bossCodexOverlay')?.classList.remove('hidden');
      };

      ArenaApp.showStreakCelebration = function(reward) {
        if (!reward) return;
        const titleEl = document.getElementById('streakCelTitle');
        const visEl = document.getElementById('streakCelVisual');
        const descEl = document.getElementById('streakCelDesc');
        if (titleEl) titleEl.textContent = `اليوم ${reward.day}: ${reward.name}`;
        if (visEl) {
          visEl.innerHTML = reward.file
            ? `<img src="${reward.file}" class="${reward.anim || 'fx-galaxy'}" style="width:74px;height:74px;object-fit:contain;" />`
            : `<span style="font-size:2.4rem;">👑</span>`;
        }
        if (descEl) {
          descEl.textContent = reward.type === 'frame'
            ? 'إطار أسطوري جديد لبرج التحدي أصبح جاهزاً للتجهيز على صورتك!'
            : (reward.type === 'badge' ? 'شارة حصرية جديدة ظهرت في ملفك وساحة التحدي!' : 'لقب أسطوري جديد يزيّن اسمك في برج التحدي!');
        }
        if (reward.type === 'frame') MythicFX.playMythicFrameUnlock();
        else MythicFX.playBadgeUnlock();
        document.getElementById('streakCelebrationOverlay')?.classList.remove('hidden');
      };

      // Inject Codex button & Nemesis badge inside Tower card + render Taunts in Shop
      const origSync = ArenaApp.syncProfile.bind(ArenaApp);
      ArenaApp.syncProfile = async function(...args) {
        const res = await origSync(...args);
        if (!this.profile) return res;

        const towerCard = document.querySelector('#tab-home .hero-game-card.tower');
        if (towerCard && !document.getElementById('roomSwitchBar')) {
          const swBar = document.createElement('div');
          swBar.id = 'roomSwitchBar';
          swBar.className = 'room-switch-row';
          swBar.innerHTML = `
            <button type="button" class="room-tab-btn ${this.towerRoom === 'record' ? 'active' : ''}" data-room="record" onclick="ArenaApp.switchTowerRoom('record')">👑 غرفة كسر الرقم</button>
            <button type="button" class="room-tab-btn ${this.towerRoom === 'weekly' ? 'active' : ''}" data-room="weekly" onclick="ArenaApp.switchTowerRoom('weekly')">🏆 التحدي الأسبوعي</button>
          `;
          towerCard.parentElement.insertBefore(swBar, towerCard);
        }
        if (towerCard && !document.getElementById('bossCodexBtn')) {
          const cBtn = document.createElement('button');
          cBtn.id = 'bossCodexBtn';
          cBtn.type = 'button';
          cBtn.className = 'btn btn-outline btn-sm';
          cBtn.textContent = '📖 موسوعة الزعماء (9 زعماء + ظل البطل)';
          cBtn.onclick = () => this.openBossCodex();
          towerCard.appendChild(cBtn);
        }
        this.switchTowerRoom(this.towerRoom || 'record');

        // Show unread notifications (reward/top-up handled by Futuristic Modal v89)
        const notifs = Array.isArray(this.profile.notifications) ? this.profile.notifications : [];
        const latestNotif = notifs[0];
        const isFuturisticKind89 = latestNotif && ['topup_approved', 'weekly_winner', 'admin_event_winner', 'cashout_approved', 'referral_bonus', 'admin_bonus', 'admin_direct_msg'].includes(latestNotif.kind);
        if (latestNotif && !latestNotif.read && !isFuturisticKind89 && latestNotif.title && !sessionStorage.getItem('seen_notif_' + latestNotif.id)) {
          sessionStorage.setItem('seen_notif_' + latestNotif.id, '1');
          this.toast(`${latestNotif.title}: ${latestNotif.body || ''}`);
        }
        return res;
      };

      const origStartFlow = ArenaApp.startFlow.bind(ArenaApp);
      ArenaApp.startFlow = function(gameId, mode, stakePts, pvpMatchId = null) {
        ArenaApp.lastSessionCtx = { gameId, mode, stakePts, pvpMatchId };
        return origStartFlow(gameId, mode, stakePts, pvpMatchId);
      };

      ArenaApp.quickRematch = function() {
        document.getElementById('resultOverlay')?.classList.add('hidden');
        const ctx = ArenaApp.lastSessionCtx || { gameId: 'tower_match', mode: 'record', stakePts: 10 };
        ArenaApp.startFlow(ctx.gameId, ctx.mode, ctx.stakePts, ctx.pvpMatchId || null);
      };

      // Pass Nemesis boss info into Tower UI when in record mode
      const origLaunchGame = ArenaApp.launchGame.bind(ArenaApp);
      ArenaApp.launchGame = async function(gameId, mode, stakePts, session) {
        if (gameId === 'tower_match' && window.MoaathTowerUI && !this._nemesisWrapped) {
          this._nemesisWrapped = true;
          const origTowerLaunch = window.MoaathTowerUI.launch.bind(window.MoaathTowerUI);
          window.MoaathTowerUI.launch = (opts = {}) => {
            const recObj = (ArenaApp.profile && ArenaApp.profile.records && ArenaApp.profile.records.tower_match) || null;
            const nemesisBoss = (recObj && recObj.holderPhone && recObj.holderPhone !== ArenaApp.profile.phone)
              ? { holderName: recObj.holderName, holderCharacterId: recObj.holderCharacterId || 'buddy' }
              : null;
            return origTowerLaunch({ ...opts, nemesisBoss });
          };
        }
        const out = await origLaunchGame(gameId, mode, stakePts, session);
        return out;
      };

      // Render 50 Taunts & Crates in Shop
      const origRenderShop = ArenaApp.renderShop.bind(ArenaApp);
      ArenaApp.renderShop = function() {
        if (this.shopTab !== 'taunts') return origRenderShop();
        const box = document.getElementById('shopContainer');
        if (!box) return;
        const crates = Array.isArray(this.profile?.crateBundles) ? this.profile.crateBundles : [
          { id: 'crate_basic', name: 'صندوق الاستفزاز العادي', price: 25, emoji: '📦' },
          { id: 'crate_epic', name: 'صندوق الاستفزاز الملحمي', price: 75, emoji: '🎁' },
          { id: 'crate_legendary', name: 'صندوق الاستفزاز الأسطوري', price: 160, emoji: '👑' }
        ];
        const ownedTaunts = this.profile?.playerTaunts || {};
        const activeT = this.profile?.activeTauntId || '';
        const catalog = Array.isArray(this.profile?.tauntsCatalog) ? this.profile.tauntsCatalog : [];

        const cratesHtml = crates.map((c) => `
          <div class="shop-card rarity-epic">
            <div class="shop-icon-box">${c.emoji}</div>
            <div style="flex:1;">
              <strong style="color:#fde047; font-size:0.88rem;">${c.name}</strong>
              <p style="font-size:0.72rem; color:#cbd5e1; margin:3px 0;">يفتح بطاقة استفزاز عشوائية من مجموعة الـ 50 بطاقة</p>
              <button class="btn btn-gold btn-sm" onclick="ArenaApp.openTauntCrate('${c.id}')">🪙 فتح (${c.price} عملة)</button>
            </div>
          </div>
        `).join('');

        const listHtml = catalog.map((t) => {
          const has = Boolean(ownedTaunts[t.id]);
          const eq = activeT === t.id;
          return `
            <div class="stat-row" style="padding:7px 8px; border-radius:10px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.06);">
              <div><strong style="color:#fff; font-size:0.78rem;">${t.text}</strong> <small style="color:#94a3b8;">(${t.rarity})</small></div>
              ${has
                ? `<button class="btn ${eq ? 'btn-outline' : 'btn-blue'} btn-sm" style="width:auto;margin:0;padding:4px 9px;" onclick="ArenaApp.equipTaunt('${eq ? '' : t.id}')">${eq ? 'مفعّلة' : 'تجهيز'}</button>`
                : `<span style="font-size:0.7rem; color:#64748b;">🔒 صندوق</span>`}
            </div>
          `;
        }).join('');

        box.innerHTML = `<div class="card"><h3>🎁 صناديق الاستفزاز</h3>${cratesHtml}</div><div class="card"><h3>😏 مكتبة الاستفزازات (50 بطاقة)</h3>${listHtml}</div>`;
      };

      ArenaApp.openTauntCrate = async function(crateId) {
        const res = await this.api('/tower/taunt/open-crate', { crateId });
        if (res && res.ok) {
          MythicFX.playBadgeUnlock();
          this.toast(res.message);
          await this.syncProfile();
          this.renderShop();
        }
      };

      ArenaApp.equipTaunt = async function(tauntId) {
        const res = await this.api('/tower/taunt/equip', { tauntId });
        if (res && res.ok) {
          this.toast(res.message);
          await this.syncProfile();
          this.renderShop();
        }
      };
    })();

  
    // ========================================================================
    // المرحلة 5: النافذة المستقبلية الموحدة + شام كاش (شحن/سحب) + الدخول المشترك + الصناديق الاحترافية
    // ========================================================================
    const ArenaModal = {
      show({ theme = 'cyber', icon = '✨', title = 'إشعار', bodyHtml = '', buttons = [{ text: 'حسناً', cls: 'btn-gold', onClick: null }] }) {
        const root = document.getElementById('arenaFutureModal');
        const box = document.getElementById('afmBox');
        const colors = { gold: '#facc15', cyber: '#38bdf8', crimson: '#f43f5e', emerald: '#22c55e' };
        const c = colors[theme] || colors.cyber;
        if (box) { box.style.borderColor = c; box.style.boxShadow = `0 0 32px ${c}44`; }
        document.getElementById('afmIcon').textContent = icon;
        document.getElementById('afmTitle').textContent = title;
        document.getElementById('afmBody').innerHTML = bodyHtml;
        const act = document.getElementById('afmActions');
        act.innerHTML = '';
        buttons.forEach((b) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `btn ${b.cls || 'btn-gold'}`;
          btn.style.margin = '0';
          btn.textContent = b.text;
          btn.onclick = () => { if (!b.keepOpen) this.close(); if (b.onClick) b.onClick(); };
          act.appendChild(btn);
        });
        root.classList.remove('hidden');
      },
      close() { document.getElementById('arenaFutureModal')?.classList.add('hidden'); }
    };

    const ShamLedger = {
      KEY: 'moaath_sham_immutable_ledger_v1',
      async sign(rec) {
        const raw = `${rec.txId}|${rec.kind}|${rec.amount}|${rec.shamCashId || ''}|${rec.createdAt}`;
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('moaath_rcpt_' + raw));
        return Array.from(new Uint8Array(buf)).slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
      },
      async append(rec) {
        const sig = await this.sign(rec);
        const list = this.list();
        list.unshift({ ...rec, sig });
        localStorage.setItem(this.KEY, JSON.stringify(list.slice(0, 30)));
      },
      list() {
        try { return JSON.parse(localStorage.getItem(this.KEY) || '[]'); } catch (_) { return []; }
      }
    };

    (function extendArenaAppPhase5() {
      if (typeof ArenaApp === 'undefined') return;

      ArenaApp.switchAuthTab = function(tab) {
        ['bind', 'login', 'reg'].forEach((t) => {
          document.getElementById('authPane' + t[0].toUpperCase() + t.slice(1))?.classList.toggle('hidden', t !== tab);
          document.getElementById('authTab' + t[0].toUpperCase() + t.slice(1))?.classList.toggle('active', t === tab);
        });
      };

      ArenaApp.doSharedRegister = async function() {
        const name = document.getElementById('sharedRegName')?.value.trim();
        const phone = document.getElementById('sharedRegPhone')?.value.trim();
        const password = document.getElementById('sharedRegPass')?.value.trim();
        let deviceId = localStorage.getItem('arena_device_fp') || crypto.randomUUID();
        localStorage.setItem('arena_device_fp', deviceId);
        const inviteCode = document.getElementById('sharedRegRefCode')?.value.trim() || '';
        const res = await this.api('/auth/register-shared', { name, phone, password, deviceId, refCode: inviteCode, inviteCode });
        if (res && res.deviceToken) {
          this.token = res.deviceToken;
          localStorage.setItem('arena_device_token', res.deviceToken);
          ArenaModal.show({ theme: 'emerald', icon: '🎉', title: 'تم إنشاء الحساب المشترك', bodyHtml: res.message });
          this._pendingLoginWelcome921 = true;
          this.syncProfile();
        }
      };

      ArenaApp.doGuestPlay = async function() {
        let guestFp = localStorage.getItem('arena_guest_fp_v340') || ('guest_dev_' + (crypto && crypto.randomUUID ? crypto.randomUUID().slice(0, 18) : (Date.now() + '_' + Math.random().toString(36).slice(2, 8))));
        localStorage.setItem('arena_guest_fp_v340', guestFp);
        localStorage.setItem('arena_device_fp', guestFp);
        localStorage.removeItem('anvil_thrones_ledger_cache_v303');
        if (window.MoaathForgeHub) {
          window.MoaathForgeHub.playerState = null;
          if (window.MoaathForgeTowerClient) window.MoaathForgeTowerClient.activeRun = null;
        }
        const lang = (window.AnvilI18n && window.AnvilI18n.lang) || 'ar';
        const btn = document.getElementById('guestPlayBtn330');
        if (btn) { btn.disabled = true; btn.textContent = lang === 'en' ? '⏳ Entering Valley...' : '⏳ جاري دخول الوادي...'; }
        try {
          const res = await this.api('/auth/guest', { deviceId: guestFp, lang });
          if (res && res.ok && res.deviceToken) {
            localStorage.setItem('arena_device_token', res.deviceToken);
            localStorage.setItem('mth_arena_guest_v330', '1');
            this.token = res.deviceToken;
            this.toast(lang === 'en' ? 'Welcome to Anvil Towers!' : 'أهلاً بك في أبراج السندان!');
            await this.syncProfile();
            if (window.MoaathForgeHub && typeof window.MoaathForgeHub.syncLiveData === 'function') {
              window.MoaathForgeHub.syncLiveData().catch(() => {});
            }
          }
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.textContent = (window.AnvilI18n && window.AnvilI18n.t('guest_play_btn')) || 'العب فوراً كضيف (بدون تسجيل)';
          }
        }
      };

      ArenaApp.doSharedLogin = async function() {
        const phone = document.getElementById('sharedLoginPhone')?.value.trim();
        const password = document.getElementById('sharedLoginPass')?.value.trim();
        let deviceId = localStorage.getItem('arena_device_fp') || crypto.randomUUID();
        localStorage.setItem('arena_device_fp', deviceId);
        const res = await this.api('/auth/login-shared', { phone, password, deviceId });
        if (res && res.deviceToken) {
          this.token = res.deviceToken;
          localStorage.setItem('arena_device_token', res.deviceToken);
          this._pendingLoginWelcome921 = true;
          this.syncProfile();
        }
      };

      // Override "+" topup button to offer Sham Cash Topup OR Store Topup
      ArenaApp.openStoreTopupHint = function() {
        const eco = this.profile?.economy || {};
        const btns = [];
        if (eco.shamCashTopupEnabled) {
          btns.push({ text: '💳 شحن مباشر عبر شام كاش (100 سبيكة = 1$)', cls: 'btn-gold', onClick: () => this.openShamTopupModal() });
        }
        
        btns.push({ text: 'إغلاق', cls: 'btn-outline' });
        ArenaModal.show({
          theme: 'gold', icon: '💎', title: 'شحن عملات أبراج السندان',
          bodyHtml: 'اختر طريقة الشحن المناسبة لك (كل <b>100 سبيكة = 1$</b> في النظام الموحد).',
          buttons: btns
        });
      };

      ArenaApp.openShamTopupModal = function() {
        const eco = this.profile?.economy || {};
        const minT = Number(eco.minTopupSYP || 100);
        const adminSham = eco.adminShamCashId || 'يُطلب من الإدارة';
        ArenaModal.show({
          theme: 'emerald', icon: '💳', title: 'شحن مباشر عبر شام كاش',
          bodyHtml: `
            <div style="background:#070c18;border:1px solid rgba(56,189,248,0.4);border-radius:12px;padding:9px;margin-bottom:10px;">
              <div style="font-size:0.74rem;color:#94a3b8;">معرّف شام كاش الإدارة:</div>
              <div style="font-family:monospace;font-size:1.05rem;color:#fde047;margin:4px 0;">${adminSham}</div>
              <button type="button" class="btn btn-outline btn-sm" style="margin:0;padding:4px 10px;" onclick="navigator.clipboard?.writeText('${adminSham}').then(()=>ArenaApp.toast('تم نسخ معرف شام كاش الإدارة!'))">📋 نسخ المعرف</button>
            </div>
            <input type="tel" id="shamTopupAmtInput" lang="en" dir="ltr" inputmode="numeric" pattern="[0-9]*" oninput="this.value=this.value.replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/[^0-9]/g,'')" min="${minT}" value="${Math.max(minT, 5000)}" placeholder="المبلغ بالليرة السورية (الحد الأدنى ${minT})" />
            <div style="font-size:0.74rem;color:#4ade80;">✨ كل 100 سبيكة = 1$ • سيفتح واتساب تلقائياً برسالة الطلب</div>
          `,
          buttons: [
            { text: '🚀 تأكيد وإرسال الطلب عبر واتساب', cls: 'btn-gold', onClick: () => this.submitShamTopup() },
            { text: 'إلغاء', cls: 'btn-outline' }
          ]
        });
      };

      ArenaApp.submitShamTopup = async function() {
        const sypAmount = Number(document.getElementById('shamTopupAmtInput')?.value || 0);
        const res = await this.api('/bridge/shamcash-topup-request', { sypAmount });
        if (res && res.ok) {
          await ShamLedger.append({ txId: res.txId, kind: 'شحن شام كاش', amount: res.sypAmount, shamCashId: res.adminShamCashId, createdAt: res.createdAt });
          window.open(res.waUrl, '_blank');
          this.toast(`تم تسجيل طلب الشحن (${res.txId}) وحفظ إيصاله في هاتفك!`);
        }
      };

      // Upgrade Wallet tab with 1:1 SYP Cashout + Sham Cash Cashout + Immutable Local Ledger
      ArenaApp.renderWalletSYP = function() {
        const box = document.getElementById('walletSypButtons');
        if (!box || !this.profile) return;
        const eco = this.profile.economy || {};
        const minC = Number(eco.minCashoutPts || 100);
        const shamOn = Boolean(eco.shamCashCashoutEnabled);
        const ledgerRows = ShamLedger.list().map((r) => `
          <div style="border-top:1px solid rgba(255,255,255,0.08);padding:6px 0;font-size:0.74rem;text-align:right;">
            <div style="display:flex;justify-content:space-between;"><strong style="color:#fde047;">${r.kind} (${r.txId})</strong><span style="color:#4ade80;">${Number(r.amount).toLocaleString('en-US')} سبيكة ✓</span></div>
            ${r.shamCashId ? `<div style="color:#94a3b8;">المعرّف: ${r.shamCashId}</div>` : ''}
          </div>
        `).join('') || '<div style="font-size:0.74rem;color:#64748b;">لا توجد إيصالات مسجلة على هاتفك بعد.</div>';

        box.innerHTML = `
          <input type="tel" id="customCashoutPts" lang="en" dir="ltr" inputmode="numeric" pattern="[0-9]*" oninput="this.value=this.value.replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/[^0-9]/g,'')" min="${minC}" value="${Math.max(minC, 500)}" placeholder="المبلغ المراد سحبه (الحد الأدنى ${minC} ل.س)" />
          
          ${shamOn ? `<button class="btn btn-blue" onclick="ArenaApp.openShamCashoutModal()">💳 سحب مباشر عبر شام كاش</button>` : ''}
          <div style="margin-top:14px;background:#070c18;border:1px solid rgba(56,189,248,0.28);border-radius:12px;padding:10px;">
            <div style="font-size:0.8rem;font-weight:800;color:#7dd3fc;margin-bottom:4px;">🔒 سجل الإيصالات المحمي على هاتفك</div>
            ${ledgerRows}
          </div>
        `;
      };

      ArenaApp.requestCustomCashout = async function(method, shamCashId = '') {
        const tierPts = Number(document.getElementById('customCashoutPts')?.value || 0);
        const res = await this.api('/bridge/cashout', { tierPts, method, shamCashId });
        if (res && res.ok) {
          if (method === 'shamcash') {
            await ShamLedger.append({ txId: res.txId, kind: 'سحب شام كاش', amount: res.pts, shamCashId, createdAt: res.createdAt });
          }
          ArenaModal.show({
            theme: 'emerald', icon: '✅', title: 'تم استلام طلب السحب',
            bodyHtml: `تم خصم <b>${res.pts.toLocaleString('en-US')} عملة (ل.س)</b> بنجاح.<br/>سيُراجع السجل خلال ساعة ويُحوّل تلقائياً.`
          });
          this.syncProfile();
          this.renderWalletSYP();
        }
      };

      ArenaApp.openShamCashoutModal = function() {
        const pts = Number(document.getElementById('customCashoutPts')?.value || 0);
        ArenaModal.show({
          theme: 'cyber', icon: '💳', title: 'سحب عبر شام كاش',
          bodyHtml: `
            <p style="margin-bottom:8px;">أدخل معرّف حسابك في <b>شام كاش</b> لتحويل <b>${pts.toLocaleString('en-US')} ل.س</b>:</p>
            <input type="text" id="playerShamIdInput" placeholder="معرّف شام كاش الخاص بك" />
          `,
          buttons: [
            { text: '✅ تأكيد السحب عبر شام كاش', cls: 'btn-gold', onClick: () => {
              const sid = document.getElementById('playerShamIdInput')?.value.trim();
              this.requestCustomCashout('shamcash', sid);
            }},
            { text: 'إلغاء', cls: 'btn-outline' }
          ]
        });
      };

      // Upgrade Taunts Shop to show the 3 professional Crate PNGs + Arabic Rarity labels
      const origRenderShop5 = ArenaApp.renderShop.bind(ArenaApp);
      ArenaApp.renderShop = function() {
        if (this.shopTab !== 'taunts') return origRenderShop5();
        const box = document.getElementById('shopContainer');
        if (!box) return;
        const rarAr = { common: 'عادي', rare: 'نادر', epic: 'ملحمي', legendary: 'أسطوري' };
        const crates = Array.isArray(this.profile?.crateBundles) ? this.profile.crateBundles : [];
        const ownedTaunts = this.profile?.playerTaunts || {};
        const activeT = this.profile?.activeTauntId || '';
        const catalog = Array.isArray(this.profile?.tauntsCatalog) ? this.profile.tauntsCatalog : [];

        const curTauntFilter = ArenaApp._tauntFilter250 || 'owned';
        const cratesHtml = crates.map((c) => `
          <div class="shop-card rarity-${c.rarity || 'epic'}">
            <div class="shop-icon-box" style="background:radial-gradient(circle,rgba(250,204,21,0.16),#070c18);">
              ${c.img ? `<img src="${c.img}" alt="${c.name}" style="width:100%;height:100%;object-fit:contain;" onerror="this.remove();this.parentElement.textContent='${c.emoji}'" />` : c.emoji}
            </div>
            <div style="flex:1;">
              <strong style="color:#fde047; font-size:0.88rem;">${c.name}</strong>
              <p style="font-size:0.72rem; color:#cbd5e1; margin:3px 0;">يُفتح بجمر السندان 🔥 فقط من مكتبة الـ 50 بطاقة</p>
              <button class="btn btn-gold btn-sm" onclick="ArenaApp.openTauntCrate('${c.id}')">🔥 فتح (${Number(c.price || 25).toLocaleString('en-US')} جمر)</button>
            </div>
          </div>
        `).join('');

        const filteredTaunts = catalog.filter((t) => {
          if (curTauntFilter === 'owned') return Boolean(ownedTaunts[t.id]);
          if (curTauntFilter === 'all') return true;
          return t.rarity === curTauntFilter;
        });

        const filterPills = [
          ['owned', `مملوكة (${Object.keys(ownedTaunts).length})`],
          ['common', 'عادي'],
          ['rare', 'نادر'],
          ['epic', 'ملحمي'],
          ['legendary', 'أسطوري'],
          ['all', 'الكل (50)']
        ].map(([k, lbl]) => `<button type="button" class="filter-pill ${curTauntFilter === k ? 'active' : ''}" onclick="ArenaApp._tauntFilter250='${k}';ArenaApp.renderShop();">${lbl}</button>`).join('');

        const listHtml = filteredTaunts.length ? filteredTaunts.map((t) => {
          const has = Boolean(ownedTaunts[t.id]);
          const eq = activeT === t.id;
          return `
            <div class="stat-row" style="padding:7px 8px; border-radius:10px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.06);">
              <div><strong style="color:#fff; font-size:0.78rem;">${t.text}</strong> <span class="shop-rarity-tag tag-${t.rarity}" style="position:static;margin-right:4px;">${rarAr[t.rarity] || t.rarity}</span></div>
              ${has
                ? `<button class="btn ${eq ? 'btn-outline' : 'btn-blue'} btn-sm" style="width:auto;margin:0;padding:4px 9px;" onclick="ArenaApp.equipTaunt('${eq ? '' : t.id}')">${eq ? 'مفعّلة' : 'تجهيز'}</button>`
                : `<span style="font-size:0.7rem; color:#64748b;">🔒 صندوق</span>`}
            </div>
          `;
        }).join('') : `<div style="text-align:center;color:#94a3b8;font-size:0.78rem;padding:12px;">لا توجد بطاقات في هذا الفلتر — افتح صندوقاً بـ 25 🔥 جمر أو اختر فئة أخرى.</div>`;

        box.innerHTML = `<div class="card"><h3>🎁 صناديق الاستفزاز الاحترافية (🔥 جمر فقط)</h3>${cratesHtml}</div><div class="card"><h3>😏 خزانة الاستفزازات (50 بطاقة)</h3><div class="filter-row" style="margin-bottom:8px;">${filterPills}</div><div style="max-height:310px;overflow-y:auto;display:flex;flex-direction:column;gap:5px;">${listHtml}</div></div>`;
      };
    })();

  
    // ========================================================================
    // المرحلة 6: خزينة السحب والشحن المستقلة + ربط الأيقونات الاحترافية الجديدة
    // ========================================================================
    (function extendArenaAppPhase6() {
      if (typeof ArenaApp === 'undefined') return;
      ArenaApp.withdrawMethod = 'shamcash';

      // Override shop tool image URLs to use our new transparent PNGs
      if (window.ArenaVoice && typeof window.ArenaVoice.getShopImgUrl === 'function') {
        const pngShopSet = new Set(['shield_1', 'double_xp', 'arena_pass']);
        const origGetShop = window.ArenaVoice.getShopImgUrl.bind(window.ArenaVoice);
        window.ArenaVoice.getShopImgUrl = function(item) {
          if (item && pngShopSet.has(item.id)) return `./assets/shop/${item.id}.png`;
          return origGetShop(item);
        };
      }

      // Hide weekly countdown strip outside Weekly Room for zero clutter
      const origSwitchRoom = ArenaApp.switchTowerRoom ? ArenaApp.switchTowerRoom.bind(ArenaApp) : null;
      if (origSwitchRoom) {
        ArenaApp.switchTowerRoom = function(room) {
          origSwitchRoom(room);
          const strip = document.getElementById('liveCountdownStrip');
          if (strip) strip.classList.toggle('hidden', room !== 'weekly');
        };
      }

      ArenaApp.setTopupPreset = function(ingots) {
        const inp = document.getElementById('tvSypInput');
        if (inp) inp.value = String(ingots);
        if (typeof this.updateTopupPreview === 'function') this.updateTopupPreview();
      };

      ArenaApp.updateTopupPreview = function() {
        const eco = this.profile?.economy || {};
        const usdSyp = Math.max(1000, Number(eco.usdToSypRate || 11000));
        const ingots = Math.max(0, Math.floor(Number(document.getElementById('tvSypInput')?.value || 0)));
        const usd = (ingots / 100).toFixed(2);
        const syp = Math.round((ingots / 100) * usdSyp);
        const prev = document.getElementById('tvCalcPreview');
        if (prev) {
          prev.textContent = ingots > 0
            ? `🪙 ${ingots.toLocaleString('en-US')} سبيكة = $${usd} ≈ ${syp.toLocaleString('en-US')} ل.س (سعر الصرف ${usdSyp.toLocaleString('en-US')})`
            : 'أدخل عدد السبائك المطلوبة (الحد الأدنى 25 سبيكة = $0.25)';
        }
      };

      ArenaApp.openTopupVault = function() {
        const eco = this.profile?.economy || {};
        const shamOn = Boolean(eco.shamCashTopupEnabled);
        const minT = Math.max(25, Number(eco.minTopupSYP || 25));
        const adminId = eco.adminShamCashId || 'غير مضاف بعد في لوحة الإدارة';
        document.getElementById('tvAdminShamId').textContent = adminId;
        const inp = document.getElementById('tvSypInput');
        if (inp) { inp.min = minT; if (Number(inp.value) < minT) inp.value = Math.max(minT, 100); }
        const stLine = document.getElementById('tvShamStatusLine');
        const subBtn = document.getElementById('tvShamSubmitBtn');
        if (stLine) stLine.textContent = shamOn
          ? `100 سبيكة = $1.00 • الحد الأدنى ${minT.toLocaleString('en-US')} سبيكة ($${(minT / 100).toFixed(2)})`
          : '⚠️ شحن شام كاش متوقف مؤقتاً من لوحة الإدارة';
        if (subBtn) { subBtn.disabled = !shamOn; subBtn.style.opacity = shamOn ? '1' : '0.45'; }
        this.updateTopupPreview();
        document.getElementById('topupVaultModal')?.classList.remove('hidden');
      };

      ArenaApp.copyTopupAdminShamId = function() { return this.copyAdminShamId(); };
      ArenaApp.copyAdminShamId = function() {
        const id = document.getElementById('tvAdminShamId')?.textContent?.trim() || '';
        if (!id || id.includes('غير مضاف')) return this.toast('لم تقم الإدارة بإضافة معرّف شام كاش بعد.');
        navigator.clipboard?.writeText(id).then(() => this.toast('✅ تم نسخ معرّف شام كاش الإدارة!'));
      };

      ArenaApp._topupReceiptDataUrl = '';
      ArenaApp.onTopupReceiptSelected = function(inputEl) {
        const file = inputEl && inputEl.files && inputEl.files[0];
        const prevBox = document.getElementById('tvReceiptPreviewBox');
        const prevImg = document.getElementById('tvReceiptPreviewImg');
        const metaEl = document.getElementById('tvReceiptMeta');
        if (!file) {
          this._topupReceiptDataUrl = '';
          if (prevBox) prevBox.classList.add('hidden');
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const maxDim = 640;
            let w = img.naturalWidth || img.width || 480;
            let h = img.naturalHeight || img.height || 640;
            if (w > maxDim || h > maxDim) {
              const sc = maxDim / Math.max(w, h);
              w = Math.max(120, Math.round(w * sc));
              h = Math.max(120, Math.round(h * sc));
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.fillStyle = '#000';
              ctx.fillRect(0, 0, w, h);
              ctx.drawImage(img, 0, 0, w, h);
            }
            // Adaptive compression until <= 45 KB (Base64 <= 62,000 chars) to save mobile data!
            let q = 0.68;
            let outUrl = canvas.toDataURL('image/jpeg', q);
            while (outUrl.length > 62000 && q > 0.25) {
              q = Number((q - 0.12).toFixed(2));
              outUrl = canvas.toDataURL('image/jpeg', q);
            }
            if (outUrl.length > 68000) {
              canvas.width = Math.round(w * 0.72);
              canvas.height = Math.round(h * 0.72);
              const c2 = canvas.getContext('2d');
              if (c2) c2.drawImage(img, 0, 0, canvas.width, canvas.height);
              outUrl = canvas.toDataURL('image/jpeg', 0.45);
            }
            this._topupReceiptDataUrl = outUrl;
            const kb = Math.max(1, Math.round((outUrl.length * 0.75) / 1024));
            if (prevImg) prevImg.src = outUrl;
            if (metaEl) metaEl.textContent = `✓ تم ضغط الإيصال محلياً (${kb} KB — جاهز للإرسال السريع)`;
            if (prevBox) prevBox.classList.remove('hidden');
          };
          img.src = String(reader.result || '');
        };
        reader.readAsDataURL(file);
      };

      ArenaApp.openHeroSwitcherFromRoom311 = function() {
        const hub = window.MoaathForgeHub;
        const p = this.profile || {};
        const chars = (window.ARENA_CHARACTERS && Array.isArray(window.ARENA_CHARACTERS))
          ? window.ARENA_CHARACTERS
          : (typeof CHARACTERS !== 'undefined' && Array.isArray(CHARACTERS) ? CHARACTERS : []);
        if (!hub || typeof hub.showModal !== 'function' || !chars.length) {
          if (hub) hub.close();
          this.switchTab('profile');
          const pc = document.getElementById('profile-chars'); if (pc) pc.classList.remove('hidden');
          return;
        }
        const unlockedVips = Array.isArray(p.unlockedVips) ? p.unlockedVips : [];
        const unlockedMap = p.unlockedChars || {};
        const unlockedList = Array.isArray(p.unlockedCharacters) ? p.unlockedCharacters : [];
        const prices = p.charPrices || (p.config && p.config.charPrices) || {};
        const activeId = window.normalizeAnvilHeroId ? window.normalizeAnvilHeroId(p.activeCharacterId) : (p.activeCharacterId || 'hero_kael');

        const isHeroUnlocked = (ch) => {
          const cid = window.normalizeAnvilHeroId ? window.normalizeAnvilHeroId(ch.id) : ch.id;
          if (ch.tier !== 'vip') return true;
          return unlockedVips.includes(ch.id) || unlockedVips.includes(cid) || Boolean(unlockedMap[ch.id] || unlockedMap[cid]) || unlockedList.includes(ch.id) || unlockedList.includes(cid);
        };

        const openHeroPreview410 = (ch) => {
          const cid = window.normalizeAnvilHeroId ? window.normalizeAnvilHeroId(ch.id) : ch.id;
          const isUnl = isHeroUnlocked(ch);
          const isAct = cid === activeId;
          const img = (window.ArenaVoice && window.ArenaVoice.getCharImgUrl) ? window.ArenaVoice.getCharImgUrl(cid) : `./assets/chars/${cid}.webp`;
          const vipPrice = ch.tier === 'vip' ? Math.max(0, Number(prices[ch.id] ?? ch.price ?? 0)) : 0;
          const ab = (window.ArenaWarriorAbilities45 && window.ArenaWarriorAbilities45.catalog && (window.ArenaWarriorAbilities45.catalog[cid] || window.ArenaWarriorAbilities45.catalog[ch.id])) || null;
          const previewCard = hub.showModal(`
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <button type="button" id="ma-hp410-back" style="padding:4px 10px;border-radius:8px;border:1px solid #38bdf888;background:#0b1120;color:#bae6fd;font-size:11px;font-weight:800;cursor:pointer;">→ الأبطال الـ 18</button>
              <span style="font-size:10.5px;padding:2px 8px;border-radius:999px;background:${ch.tier === 'vip' ? 'rgba(250,204,21,0.2)' : 'rgba(56,189,248,0.16)'};color:${ch.tier === 'vip' ? '#fde047' : '#7dd3fc'};font-weight:900;">${ch.tier === 'vip' ? '👑 بطل نخبة VIP' : '⚔️ بطل أساسي مفتوح'}</span>
              <button type="button" id="ma-hp410-close" style="padding:4px 9px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#fff;cursor:pointer;">✕</button>
            </div>
            <div style="text-align:center;padding:8px 4px;">
              <img src="${img}" alt="${ch.name}" style="width:96px;height:96px;border-radius:50%;object-fit:cover;border:3px solid ${ch.tier === 'vip' ? '#facc15' : '#38bdf8'};box-shadow:0 0 24px ${ch.tier === 'vip' ? 'rgba(250,204,21,0.45)' : 'rgba(56,189,248,0.4)'};" onerror="this.src='./assets/chars/hero_kael.webp'" />
              <div style="font-size:15px;font-weight:900;color:#fff;margin-top:8px;">${ch.name}</div>
              <div style="margin:8px 0;padding:9px;border-radius:12px;background:#0b1120;border:1px solid #334155;text-align:right;">
                <div style="font-size:12px;font-weight:900;color:#fde047;margin-bottom:3px;">⚡ المهارة: ${(ab && ab.title) || 'الضربة الخاصة'}</div>
                <div style="font-size:11px;color:#cbd5e1;line-height:1.55;">${ch.skillDesc || (ab && ab.effect) || 'مهارة قتالية خاصة تُشحن بالمكعبات داخل البرج.'}</div>
              </div>
              <button type="button" id="ma-hp410-voice" style="width:100%;padding:8px;margin-bottom:8px;border:1px solid #38bdf888;border-radius:10px;background:rgba(56,189,248,0.14);color:#bae6fd;font-size:11.5px;font-weight:900;cursor:pointer;">🔊 جرّب صوت البطل الآن</button>
              ${isAct
                ? `<button type="button" disabled style="width:100%;padding:11px;border:1px solid #22c55e88;border-radius:10px;background:rgba(34,197,94,0.18);color:#86efac;font-size:12.5px;font-weight:900;">✅ هذا هو بطلك النشط حالياً</button>`
                : isUnl
                  ? `<button type="button" id="ma-hp410-select" style="width:100%;padding:11px;border:none;border-radius:10px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#0b1120;font-size:12.5px;font-weight:900;cursor:pointer;">⚔️ تفعيل هذا البطل الآن</button>`
                  : vipPrice > 0
                    ? `<button type="button" id="ma-hp410-buy" style="width:100%;padding:11px;border:none;border-radius:10px;background:linear-gradient(135deg,#facc15,#d97706);color:#0b1120;font-size:12.5px;font-weight:900;cursor:pointer;">🛒 فتح بطل VIP (${vipPrice.toLocaleString('en-US')} سبيكة)</button>`
                    : `<div style="padding:10px;border-radius:10px;background:rgba(250,204,21,0.1);border:1px dashed #facc1588;color:#fde047;font-size:11.5px;font-weight:800;">🎁 بطل نخبة حصري — يُفتح عبر أحداث ومكافآت الإدارة!</div>`}
            </div>
          `);
          const backBtn = previewCard.querySelector('#ma-hp410-back'); if (backBtn) backBtn.onclick = () => this.openHeroSwitcherFromRoom311();
          const clBtn = previewCard.querySelector('#ma-hp410-close'); if (clBtn) clBtn.onclick = () => hub.closeModal();
          const vBtn = previewCard.querySelector('#ma-hp410-voice');
          if (vBtn) vBtn.onclick = () => { if (window.ArenaVoice && window.ArenaVoice.preview) window.ArenaVoice.preview(ch.id, 'welcome'); };
          const selBtn = previewCard.querySelector('#ma-hp410-select');
          if (selBtn) selBtn.onclick = async () => {
            selBtn.disabled = true; selBtn.textContent = '⏳ جاري التفعيل...';
            if (typeof this.selectCharacter === 'function') await this.selectCharacter(ch.id);
            hub.closeModal();
            hub.renderTab('hero');
          };
          const buyBtn = previewCard.querySelector('#ma-hp410-buy');
          if (buyBtn) buyBtn.onclick = async () => {
            buyBtn.disabled = true; buyBtn.textContent = '⏳ جاري الفتح...';
            if (typeof this.buyCharacter === 'function') await this.buyCharacter(ch.id);
            hub.closeModal();
            hub.renderTab('hero');
          };
        };

        const listHtml = chars.map((ch) => {
          const cid = window.normalizeAnvilHeroId ? window.normalizeAnvilHeroId(ch.id) : ch.id;
          const isUnl = isHeroUnlocked(ch);
          const isAct = cid === activeId;
          const vipPrice = ch.tier === 'vip' ? Math.max(0, Number(prices[ch.id] ?? ch.price ?? 0)) : 0;
          const img = (window.ArenaVoice && window.ArenaVoice.getCharImgUrl) ? window.ArenaVoice.getCharImgUrl(cid) : `./assets/chars/${cid}.webp`;
          return `<button type="button" class="ma-hs311-btn" data-cid="${ch.id}" style="padding:8px 5px;border-radius:11px;border:1.5px solid ${isAct ? '#facc15' : (isUnl ? '#38bdf866' : '#334155')};background:${isAct ? 'rgba(250,204,21,0.16)' : '#0b1120'};color:#fff;text-align:center;cursor:pointer;opacity:${isUnl ? '1' : '0.82'};">
            <img src="${img}" alt="${ch.name}" style="width:46px;height:46px;border-radius:50%;object-fit:cover;border:1.5px solid ${isAct ? '#fde047' : (ch.tier === 'vip' ? '#f59e0b' : '#38bdf8')};" onerror="this.src='./assets/chars/hero_kael.webp'" />
            <div style="font-size:10px;font-weight:900;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${ch.name.split('-')[0].trim()}</div>
            <div style="font-size:8.8px;color:${isAct ? '#fde047' : (isUnl ? '#4ade80' : '#fbbf24')};font-weight:800;">${isAct ? '✓ نشط' : (isUnl ? 'معاينة واختيار' : (vipPrice > 0 ? `🔒 ${vipPrice} 🪙` : '🎁 VIP حصري'))}</div>
          </button>`;
        }).join('');
        const card = hub.showModal(`
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="color:#fde047;font-size:14.5px;">🎭 أبطال السندان (18 بطلاً)</strong>
            <button type="button" id="ma-hs311-close" style="padding:4px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#fff;cursor:pointer;">✕</button>
          </div>
          <div style="font-size:10.5px;color:#94a3b8;margin-bottom:8px;">اضغط على أي بطل لمعاينة مهارته وسماع صوته أو تفعيله فوراً (9 أبطال أساسيين مفتوحون مجاناً!).</div>
          <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;">${listHtml}</div>
        `);
        const cl = card.querySelector('#ma-hs311-close'); if (cl) cl.onclick = () => hub.closeModal();
        card.querySelectorAll('.ma-hs311-btn').forEach((b) => {
          b.onclick = () => {
            const cid = b.getAttribute('data-cid');
            const found = chars.find((x) => x.id === cid);
            if (found) openHeroPreview410(found);
          };
        });
      };

      ArenaApp.contactAdminSupport = function(topic = 'دعم فني') {
        const p = this.profile || {};
        const eco = p.economy || {};
        const adminWa = String(eco.adminWhatsApp || '963965461504').replace(/[^0-9]/g, '') || '963965461504';
        const pName = p.displayName || 'محارب السندان';
        const pPhone = p.phone || 'غير مسجل';
        const msg = `🛡️ تواصل مع إدارة أبراج السندان\nالموضوع: ${topic}\nاللاعب: ${pName} (${pPhone})\nالرسالة: `;
        window.open(`https://wa.me/${adminWa}?text=${encodeURIComponent(msg)}`, '_blank');
      };

      ArenaApp.submitTopupVaultSham = async function() {
        const sypAmount = Number(document.getElementById('tvSypInput')?.value || 0);
        if (!this._topupReceiptDataUrl) {
          this.toast('📸 يرجى إرفاق لقطة شاشة إيصال شام كاش أولاً.', true);
          document.getElementById('tvReceiptFile')?.click();
          return;
        }
        const btn = document.getElementById('tvShamSubmitBtn');
        if (btn) { btn.disabled = true; btn.textContent = '⏳ جاري إرسال الطلب والإيصال...'; }
        try {
          const res = await this.api('/bridge/shamcash-topup-request', {
            sypAmount,
            receiptDataUrl: this._topupReceiptDataUrl
          });
          if (res && res.ok) {
            await ShamLedger.append({ txId: res.txId, kind: 'شحن شام كاش', amount: res.sypAmount, shamCashId: res.adminShamCashId, createdAt: res.createdAt });
            this._topupReceiptDataUrl = '';
            const fEl = document.getElementById('tvReceiptFile'); if (fEl) fEl.value = '';
            document.getElementById('tvReceiptPreviewBox')?.classList.add('hidden');
            document.getElementById('topupVaultModal')?.classList.add('hidden');
            this.toast(`✅ تم تسجيل طلب الشحن (${res.txId}) وإشعار الإدارة فوراً!`);
          }
        } finally {
          if (btn) { btn.disabled = false; btn.textContent = '✅ إرسال طلب الشحن والإيصال للإدارة'; }
        }
      };

      // v3.0.3: Normalize any legacy "عملة معاذ" label inside dynamic reward modals to "سبيكة سندان"
      try {
        const _rwObs = new MutationObserver((muts) => {
          muts.forEach((m) => {
            m.addedNodes.forEach((nd) => {
              if (nd && nd.nodeType === 1 && nd.innerHTML && (nd.innerHTML.includes('عملة معاذ') || nd.innerHTML.includes('قيمة الشحن:'))) {
                let fixedHtml = nd.innerHTML.replace(/عملة معاذ/g, 'سبيكة سندان').replace(/قيمة الشحن:\s*([0-9,\.]+)\s*ل\.س/g, 'الكمية: $1 سبيكة');
                if (/\+0\s*سبيكة/.test(fixedHtml)) {
                  const mQty = fixedHtml.match(/الكمية:\s*([0-9,\.]+)/) || fixedHtml.match(/\+([1-9][0-9,]*)\s*سبيكة/);
                  if (mQty && mQty[1]) fixedHtml = fixedHtml.replace(/\+0\s*سبيكة/g, `+${mQty[1]} سبيكة`);
                }
                nd.innerHTML = fixedHtml;
              }
            });
          });
        });
        _rwObs.observe(document.body, { childList: true });
      } catch (_) {}

      ArenaApp.openWithdrawVault = function() {
        const p = this.profile || {};
        const eco = p.economy || {};
        const rate = Number(eco.cashoutRateSYP || 1);
        const minC = Number(eco.minCashoutPts || 100);
        const shamOn = Boolean(eco.shamCashCashoutEnabled);

        document.getElementById('wvBalCoins').textContent = Number(p.points || 0).toLocaleString('en-US');
        document.getElementById('wvBalSyp').textContent = Math.round(Number(p.points || 0) * rate).toLocaleString('en-US');
        const badge = document.getElementById('wvShamStatusBadge');
        if (badge) {
          badge.textContent = shamOn ? 'مفعّل ✓' : 'متوقف من الإدارة';
          badge.style.color = shamOn ? '#4ade80' : '#f87171';
          badge.style.background = shamOn ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)';
        }
        const inp = document.getElementById('wvAmountInput');
        if (inp) { inp.min = minC; if (Number(inp.value) < minC) inp.value = minC; }

        this.selectWithdrawMethod(shamOn ? 'shamcash' : 'store');
        this.updateWithdrawPreview();
        this.renderWithdrawLedger();
        document.getElementById('withdrawVaultModal')?.classList.remove('hidden');
      };

      ArenaApp.closeWithdrawVault = function() {
        document.getElementById('withdrawVaultModal')?.classList.add('hidden');
      };

      ArenaApp.selectWithdrawMethod = function(m) {
        this.withdrawMethod = m;
        document.getElementById('wvMethodSham')?.classList.toggle('selected', m === 'shamcash');
        document.getElementById('wvMethodStore')?.classList.toggle('selected', m === 'store');
        document.getElementById('wvShamIdWrap')?.classList.toggle('hidden', m !== 'shamcash');
      };

      ArenaApp.setWithdrawPreset = function(val) {
        const inp = document.getElementById('wvAmountInput');
        if (inp) { inp.value = val; this.updateWithdrawPreview(); }
      };

      ArenaApp.updateWithdrawPreview = function() {
        const pts = Math.max(0, Math.floor(Number(document.getElementById('wvAmountInput')?.value || 0)));
        const rate = Number(this.profile?.economy?.cashoutRateSYP || 1);
        const syp = Math.round(pts * rate);
        const el = document.getElementById('wvPreviewCalc');
        if (el) el.textContent = `ستستلم: ${syp.toLocaleString('en-US')} ل.س (السعر: ${rate} ل.س/عملة)`;
      };

      ArenaApp.renderWithdrawLedger = function() {
        const box = document.getElementById('wvImmutableLedger');
        if (!box) return;
        const rows = ShamLedger.list();
        box.innerHTML = rows.length === 0
          ? '<div style="font-size:0.74rem;color:#64748b;text-align:center;">لا توجد إيصالات مسجلة على هاتفك بعد.</div>'
          : rows.map((r) => `
              <div style="border-top:1px solid rgba(255,255,255,0.08);padding:6px 0;font-size:0.74rem;">
                <div style="display:flex;justify-content:space-between;">
                  <strong style="color:#fde047;">${r.kind} (${r.txId})</strong>
                  <span style="color:#4ade80;">${Number(r.amount).toLocaleString('en-US')} سبيكة ✓</span>
                </div>
                ${r.shamCashId ? `<div style="color:#94a3b8;">المعرّف: ${r.shamCashId}</div>` : ''}
              </div>
            `).join('');
      };

      ArenaApp.submitWithdrawVault = async function() {
        const tierPts = Number(document.getElementById('wvAmountInput')?.value || 0);
        const method = this.withdrawMethod;
        const shamCashId = method === 'shamcash' ? (document.getElementById('wvShamIdInput')?.value.trim() || '') : '';
        const res = await this.api('/bridge/cashout', { tierPts, method, shamCashId });
        if (res && res.ok) {
          await ShamLedger.append({
            txId: res.txId,
            kind: 'سحب شام كاش',
            amount: res.sypAmount || res.pts,
            shamCashId,
            createdAt: res.createdAt
          });
          this.closeWithdrawVault();
          ArenaModal.show({
            theme: 'emerald', icon: '✅', title: 'تم استلام طلب السحب بنجاح',
            bodyHtml: `رقم الإيصال: <b>${res.txId}</b><br/>المبلغ: <b>${Number(res.sypAmount || res.pts).toLocaleString('en-US')} ل.س</b><br/>تم حفظ إيصال غير قابل للتعديل على هاتفك.`
          });
          this.syncProfile();
        }
      };

      // Also link openStoreTopupHint to the new Top-Up Vault
      ArenaApp.openStoreTopupHint = () => ArenaApp.openTopupVault();
    })();

  
    // ========================================================================
    // المرحلة 8: التحدي الدائم (Bounty PvP) + الإحالة (5%) + الشرح التوضيحي + تحسينات UX
    // ========================================================================
    (function extendArenaAppPhase8() {
      if (typeof ArenaApp === 'undefined') return;

      // 1. Capture ?ref= from URL immediately
      try {
        const up = new URLSearchParams(window.location.search);
        const r = up.get('ref');
        if (r && r.trim().length >= 5) localStorage.setItem('arena_pending_ref', r.trim().toUpperCase());
      } catch (_) {}

      // Inject refCode into /auth/bind & /auth/register-shared calls automatically
      const origApi = ArenaApp.api.bind(ArenaApp);
      ArenaApp.api = function(path, body = {}) {
        if (path === '/auth/bind' || path === '/auth/register-shared') {
          const pendingRef = localStorage.getItem('arena_pending_ref') || '';
          if (pendingRef && !body.refCode) body = { ...body, refCode: pendingRef };
        }
        return origApi(path, body);
      };

      // 2. First-Time 3-Card Onboarding Guide
      const ONBOARD_SLIDES = [
        {
          icon: '🏰',
          title: 'اصعد البرج واهزم الزعماء التسعة!',
          desc: 'طابق المكعبات بسرعة، فعّل مهارة شخصيتك، وتجاوز الزعماء في الطوابق الحاسمة. احذر من «ظل البطل السابق» الذي يحرس الرقم القياسي!'
        },
        {
          icon: '⚔️',
          title: '5 أبراج استخراج + الساحة الأسبوعية + PvP (90%)',
          desc: 'اختر بين «كسر الرقم» للجائزة الكبرى الفورية، «الساحة الأسبوعية» لتصدر المراكز السبعة، أو «التحدي الدائم PvP» لصيد الجوائز والجماجم 💀!'
        },
        {
          icon: '🎁',
          title: 'متجر البرج + مسار 360 + دعوة الأصدقاء',
          desc: 'جهّز أداة واحدة تكتيكية (قنبلة / مدفع صف / جوكر)، افتح صناديق الاستفزاز، وشارك رابط دعوتك لتربح 2.5% جمر سندان من اللعب الفعلي لأصدقائك!'
        }
      ];
      ArenaApp._obIdx = 0;
      ArenaApp.openOnboarding = function(force = false) {
        if (!force && localStorage.getItem('arena_onboard_done_v8') === '1') return;
        this._obIdx = 0;
        this._renderOnboardingSlide();
        document.getElementById('onboardingOverlay')?.classList.remove('hidden');
      };
      ArenaApp._renderOnboardingSlide = function() {
        const s = ONBOARD_SLIDES[this._obIdx] || ONBOARD_SLIDES[0];
        document.getElementById('obIcon').textContent = s.icon;
        document.getElementById('obTitle').textContent = s.title;
        document.getElementById('obDesc').textContent = s.desc;
        document.getElementById('obNextBtn').textContent = this._obIdx >= ONBOARD_SLIDES.length - 1 ? '🚀 انطلق للعب!' : 'التالي ←';
        const dots = document.getElementById('obDots');
        if (dots) {
          dots.innerHTML = ONBOARD_SLIDES.map((_, i) => `<span class="onboard-dot ${i === this._obIdx ? 'active' : ''}"></span>`).join('');
        }
      };
      ArenaApp.nextOnboardingStep = function() {
        if (this._obIdx < ONBOARD_SLIDES.length - 1) {
          this._obIdx++;
          this._renderOnboardingSlide();
        } else {
          this.closeOnboarding();
        }
      };
      ArenaApp.closeOnboarding = function() {
        localStorage.setItem('arena_onboard_done_v8', '1');
        document.getElementById('onboardingOverlay')?.classList.add('hidden');
      };

      // 3. Remember last visited room (record vs weekly) + show 1-line rule hint
      const savedRoom = localStorage.getItem('arena_last_room');
      if (savedRoom === 'record' || savedRoom === 'weekly') ArenaApp.towerRoom = savedRoom;
      const origSwitchRoom8 = ArenaApp.switchTowerRoom ? ArenaApp.switchTowerRoom.bind(ArenaApp) : null;
      if (origSwitchRoom8) {
        ArenaApp.switchTowerRoom = function(room) {
          localStorage.setItem('arena_last_room', room);
          origSwitchRoom8(room);
        };
      }

      // 4. Upgrade PvP List to Bounty PvP ("🎯 مطلوبون للعدالة" + Skulls 💀 + Lock + Cancel 50%)
      ArenaApp.loadPvpList = async function() {
        const box = document.getElementById('pvpListContainer');
        if (!box) return;
        box.textContent = 'جاري تحميل مطلوبين الساحة...';
        const res = await this.api('/pvp/list');
        if (!res || !res.matches || res.matches.length === 0) {
          box.innerHTML = '<div style="text-align:center; padding:14px; color:#94a3b8;">لا توجد تحديات دائمة مفتوحة حالياً — كن أول «مطلوب للعدالة» وانشر تحديك!</div>';
          return;
        }
        box.innerHTML = `
          <div style="font-size:0.76rem; color:#fde047; font-weight:900; margin-bottom:8px;">🎯 مطلوبون للعدالة (مرتّبون حسب أعلى جائزة صيد وعدد الجماجم)</div>
          ${res.matches.map((m) => {
            const winReward = Math.floor(m.stakePts * 2 * 0.90) + Number(m.bountyPts || 0);
            const isHot = m.bountyPts > 0 || m.defensesCount >= 3;
            let actionHtml = '';
            if (m.isMine) {
              actionHtml = m.inBattle
                ? `<div class="in-battle-pill">⚔️ في منافسة حالياً</div>`
                : `<button class="btn btn-outline btn-sm" style="border-color:#f43f5e;color:#fda4af;margin-top:8px;" onclick="ArenaApp.confirmCancelPvp('${m.matchId}', ${m.stakePts})">🚫 إلغاء التحدي (استرداد 50% = ${Math.floor(m.stakePts * 0.5).toLocaleString('en-US')} عملة)</button>`;
            } else if (m.inBattle) {
              actionHtml = `<div class="in-battle-pill" style="margin-top:8px;">⚔️ في منافسة حالياً — انتظر انتهاء الجولة</div>`;
            } else {
              actionHtml = `<button class="btn btn-gold btn-sm" style="margin-top:8px;" onclick="ArenaApp.startFlow('${m.gameId}', 'pvp_join', ${m.stakePts}, '${m.matchId}')">⚔️ اقبل التحدي (${m.stakePts} عملة ← اربح ${winReward.toLocaleString('en-US')})</button>`;
            }
            return `
              <div class="bounty-card ${isHot ? 'hot' : ''}">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                  <div>
                    <strong style="color:#fff; font-size:0.92rem;">${m.creatorName} ${m.isMine ? '<small style="color:#4ade80;">(تحديك)</small>' : ''}</strong>
                    <div style="font-size:0.72rem; color:#94a3b8; margin-top:2px;">قيمة التحدي: <b style="color:#fde047;">${m.stakePts.toLocaleString('en-US')} عملة</b></div>
                  </div>
                  <div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px;">
                    <span class="skull-pill">💀 ${m.defensesCount || 0} ضحايا</span>
                    ${m.bountyPts > 0 ? `<span class="bounty-pill">🎯 جائزة صيد +${m.bountyPts.toLocaleString('en-US')}</span>` : ''}
                  </div>
                </div>
                ${actionHtml}
              </div>
            `;
          }).join('')}
        `;
      };

      ArenaApp.confirmCancelPvp = function(matchId, stakePts) {
        const refund = Math.floor(Number(stakePts || 0) * 0.50);
        ArenaModal.show({
          theme: 'crimson', icon: '⚠️', title: 'إلغاء التحدي الدائم',
          bodyHtml: `عند إلغاء تحديك الدائم ستسترد <b>50% فقط (${refund.toLocaleString('en-US')} عملة)</b> وتُحوّل الـ 50% المتبقية وأي جائزة صيد متراكمة إلى خزينة الإدارة.<br/>هل تريد المتابعة؟`,
          buttons: [
            { text: '🚫 نعم، إلغاء التحدي واسترداد 50%', cls: 'btn-gold', onClick: async () => {
              const res = await this.api('/pvp/cancel', { matchId });
              if (res && res.ok) {
                this.toast(res.message);
                await this.syncProfile();
                this.loadPvpList();
              }
            }},
            { text: 'تراجع', cls: 'btn-outline' }
          ]
        });
      };

      // 5. Referral Link & PvP Prestige UI sync
      ArenaApp.renderReferralAndPrestige = function() {
        const p = this.profile;
        if (!p) return;
        const code = p.refCode || '';
        const link = code ? `${window.location.origin}${window.location.pathname}?ref=${encodeURIComponent(code)}` : '—';
        const linkEl = document.getElementById('myRefLinkBox');
        if (linkEl) linkEl.textContent = link;
        const cntEl = document.getElementById('refCountSpan');
        if (cntEl) cntEl.textContent = Number(p.referralStats?.totalCount || 0);
        const earnEl = document.getElementById('refEarnedSpan');
        if (earnEl) earnEl.textContent = `${Number(p.referralStats?.totalEarnedPts || 0).toLocaleString('en-US')} سبيكة`;

        const pBox = document.getElementById('pvpPrestigeBadgesBox');
        if (pBox) {
          const owned = p.pvpPrestige || {};
          const all = [...(p.pvpDefenseCatalog || []), ...(p.pvpStreakCatalog || [])];
          pBox.innerHTML = all.map((it) => {
            const has = Boolean(owned[it.id]);
            return `<span class="prestige-chip ${has ? '' : 'locked'}">${has ? '✅' : '🔒'} ${it.name}</span>`;
          }).join('');
        }
      };

      ArenaApp.copyRefLink = function() {
        const txt = document.getElementById('myRefLinkBox')?.textContent?.trim() || '';
        if (!txt || txt === '—') return;
        navigator.clipboard?.writeText(txt).then(() => this.toast('✅ تم نسخ رابط دعوتك! شاركه مع أصدقائك لتربح 5%!'));
      };

      ArenaApp.shareRefWhatsApp = function() {
        const txt = document.getElementById('myRefLinkBox')?.textContent?.trim() || '';
        if (!txt || txt === '—') return;
        const msg = `🏆 أنصحك بتجربة «أبراج السندان»! العب برج التحدي اللانهائي واربح جوائز بالليرة السورية!\nسجّل عبر رابطي الخاص:\n${txt}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
      };

      // Hook into syncProfile to render Referral/Prestige + show First-Time Onboarding once
      const origSync8 = ArenaApp.syncProfile.bind(ArenaApp);
      let onboardChecked = false;
      ArenaApp.syncProfile = async function(...args) {
        const res = await origSync8(...args);
        if (this.profile) {
          this.renderReferralAndPrestige();
          if (!onboardChecked) {
            onboardChecked = true;
            setTimeout(() => { if (!window.AnvilStoryIntroV3) this.openOnboarding(false); }, 600);
          }
        }
        return res;
      };
    })();

  
    // ========================================================================
    // المرحلة 9: استكمال تحسينات الـ UX الستة + رسوميات وأوسمة الصمود وسلسلة PvP
    // ========================================================================
    (function extendArenaAppPhase9() {
      if (typeof ArenaApp === 'undefined') return;
      ArenaApp.pvpStakeFilter = 'all';
      ArenaApp._lastTauntSentAt = 0;

      // 1. Contextual First-Time Tooltips (shown once per feature)
      ArenaApp.showContextTipOnce = function(key, title, body) {
        const storageKey = 'moaath_ctx_tip_' + key;
        if (localStorage.getItem(storageKey) === '1') return;
        localStorage.setItem(storageKey, '1');
        this.toast(`💡 ${title}: ${body}`);
      };

      // 2. Room Mode Rule Bar + Ambient Color + Personal Best & Gap Nudge + Last Attempt
      const origSwitchRoom9 = ArenaApp.switchTowerRoom ? ArenaApp.switchTowerRoom.bind(ArenaApp) : null;
      if (origSwitchRoom9) {
        ArenaApp.switchTowerRoom = function(room) {
          origSwitchRoom9(room);
          let ruleBar = document.getElementById('modeRuleBar9');
          const swBar = document.getElementById('roomSwitchBar');
          if (swBar && !ruleBar) {
            ruleBar = document.createElement('div');
            ruleBar.id = 'modeRuleBar9';
            swBar.parentElement.insertBefore(ruleBar, swBar.nextSibling);
          }
          if (ruleBar) {
            if (room === 'record') {
              ruleBar.className = 'mode-rule-bar';
              const bestRec = Number(this.profile?.personalBestRecord || 0);
              const curRec = Number(this.profile?.records?.tower_match?.currentRecord || 0);
              const gap = curRec > bestRec ? (curRec - bestRec + 1) : 0;
              ruleBar.innerHTML = `<span>👑 <b>كسر الرقم:</b> تجاوز الرقم القياسي واحصد الجائزة فوراً! ${bestRec > 0 ? `(أفضل رقم لك: ${bestRec.toLocaleString('en-US')})` : ''}</span>` +
                (this.profile?.lastAttempt ? `<button type="button" class="ws-back-btn" style="padding:3px 7px;font-size:0.68rem;" onclick="ArenaApp.showLastAttemptModal()">آخر محاولة</button>` : '');
              if (gap > 0 && bestRec > 0) {
                let gEl = document.getElementById('recordGapNudge9');
                const tc = document.querySelector('#tab-home .hero-game-card.tower');
                if (tc && !gEl) { gEl = document.createElement('div'); gEl.id = 'recordGapNudge9'; gEl.className = 'gap-nudge-pill'; tc.appendChild(gEl); }
                if (gEl) gEl.textContent = `🔥 متبقي لك ${gap.toLocaleString('en-US')} نقطة فقط لتلامس العرش وتحطم الرقم القياسي!`;
              }
            } else {
              ruleBar.className = 'mode-rule-bar weekly';
              ruleBar.innerHTML = `<span>🏆 <b>الأسبوعية:</b> تُحتسب أعلى نتيجة لك حتى نهاية الدورة — عند التعادل تُحسم الأسبقية بالوقت.</span>`;
            }
          }
          if (room === 'record') this.showContextTipOnce('record_room', 'غرفة كسر الرقم', 'اهزم ظل البطل السابق في الطوابق العليا لتنتزع الجائزة الكبرى!');
        };
      }

      ArenaApp.showLastAttemptModal = function() {
        const la = this.profile?.lastAttempt;
        if (!la) return this.toast('لا توجد محاولة مسجلة بعد.');
        const modeAr = la.mode === 'record' ? 'كسر الرقم القياسي' : (la.mode === 'weekly' ? 'البطولة الأسبوعية' : 'تحدي PvP');
        ArenaModal.show({
          theme: 'cyber', icon: '📊', title: 'تفاصيل آخر محاولة لك',
          bodyHtml: `النمط: <b>${modeAr}</b><br/>النتيجة: <b style="color:#fde047;">${Number(la.score || 0).toLocaleString('en-US')} نقطة</b><br/>الحالة: <b>${la.won ? '🏆 فوز / رقم جديد' : '🔄 محاولة قوية'}</b>`
        });
      };

      // 3. Leaderboard Gap-to-Next-Rank & Urgency Pulse
      const origRenderPodium9 = ArenaApp.renderRoyalPodium.bind(ArenaApp);
      ArenaApp.renderRoyalPodium = function() {
        origRenderPodium9();
        const w = this.weeklyData && this.weeklyData[this.podiumGame];
        if (!w) return;
        const strip = document.getElementById('liveCountdownStrip');
        if (strip && w.endAt && (w.endAt - Date.now()) < 6 * 3600000) {
          strip.classList.add('urgency-pulse');
        }
        const myBar = document.getElementById('podiumMyRank');
        if (myBar && w.myRank && w.myRank > 1 && Array.isArray(w.top7)) {
          const above = w.top7[w.myRank - 2];
          if (above) {
            const diff = Math.max(1, Number(above.bestScore) - Number(w.myBest) + 1);
            myBar.innerHTML = `<span>🏅 مركزك: <b>#${w.myRank}</b> (${w.myBest})</span><span style="color:#fde047;">🔥 ينقصك <b>${diff}</b> للمركز #${w.myRank - 1}</span>`;
          }
        }
      };

      // 4. PvP Stake Filters + Quick Taunt Send + Equipped Prestige Icon on Bounty Cards
      ArenaApp.setPvpStakeFilter = function(f) {
        this.pvpStakeFilter = f;
        this.loadPvpList();
      };

      ArenaApp.sendQuickPvpTaunt = async function(targetPhone) {
        const now = Date.now();
        if (now - this._lastTauntSentAt < 10000) return this.toast('⏳ انتظر بضع ثوانٍ قبل إرسال استفزاز جديد.');
        const activeT = this.profile?.activeTauntId || '';
        if (!activeT) return this.toast('🎁 افتح صندوق استفزاز من المتجر وجهّز بطاقة أولاً!');
        this._lastTauntSentAt = now;
        const res = await this.api('/tower/taunt/send', { targetPhone, tauntId: activeT });
        if (res && res.ok) this.toast('😏 تم إرسال الاستفزاز للمنافس بنجاح!');
      };

      const origLoadPvp9 = ArenaApp.loadPvpList.bind(ArenaApp);
      ArenaApp.loadPvpList = async function() {
        const box = document.getElementById('pvpListContainer');
        if (!box) return origLoadPvp9();
        box.textContent = 'جاري تحميل مطلوبين الساحة...';
        const res = await this.api('/pvp/list');
        const filterHtml = `
          <div class="filter-row" style="margin-bottom:8px;">
            <button type="button" class="filter-pill ${this.pvpStakeFilter === 'all' ? 'active' : ''}" onclick="ArenaApp.setPvpStakeFilter('all')">الكل</button>
            <button type="button" class="filter-pill ${this.pvpStakeFilter === 'low' ? 'active' : ''}" onclick="ArenaApp.setPvpStakeFilter('low')">≤ 50</button>
            <button type="button" class="filter-pill ${this.pvpStakeFilter === 'mid' ? 'active' : ''}" onclick="ArenaApp.setPvpStakeFilter('mid')">50–200</button>
            <button type="button" class="filter-pill ${this.pvpStakeFilter === 'high' ? 'active' : ''}" onclick="ArenaApp.setPvpStakeFilter('high')">+200</button>
          </div>
        `;
        if (!res || !res.matches || res.matches.length === 0) {
          box.innerHTML = filterHtml + '<div style="text-align:center; padding:14px; color:#94a3b8;">لا توجد تحديات دائمة مفتوحة حالياً — كن أول «مطلوب للعدالة»!</div>';
          return;
        }
        const filtered = res.matches.filter((m) => {
          const s = Number(m.stakePts || 0);
          if (this.pvpStakeFilter === 'low') return s <= 50;
          if (this.pvpStakeFilter === 'mid') return s > 50 && s <= 200;
          if (this.pvpStakeFilter === 'high') return s > 200;
          return true;
        });
        const allPres = [...(this.profile?.pvpDefenseCatalog || []), ...(this.profile?.pvpStreakCatalog || [])];
        box.innerHTML = filterHtml + `
          <div style="font-size:0.76rem; color:#fde047; font-weight:900; margin-bottom:8px;">🎯 مطلوبون للعدالة (${filtered.length})</div>
          ${filtered.length === 0 ? '<div style="text-align:center;color:#94a3b8;padding:10px;">لا توجد تحديات ضمن هذا النطاق المالي.</div>' : filtered.map((m) => {
            const winReward = Math.floor(m.stakePts * 2 * 0.90) + Number(m.bountyPts || 0);
            const isHot = m.bountyPts > 0 || m.defensesCount >= 3;
            const presObj = m.creatorPrestigeId ? allPres.find((x) => x.id === m.creatorPrestigeId) : null;
            const presImg = presObj && presObj.file ? `<img src="${presObj.file}" class="prestige-mini-ico fx-pr-${presObj.rarity || 'rare'}" title="${presObj.name}" onerror="this.style.display='none'" />` : '';
            let actionHtml = '';
            if (m.isMine) {
              actionHtml = m.inBattle
                ? `<div class="in-battle-pill">⚔️ في منافسة حالياً</div>`
                : `<button class="btn btn-outline btn-sm" style="border-color:#f43f5e;color:#fda4af;margin-top:8px;" onclick="ArenaApp.confirmCancelPvp('${m.matchId}', ${m.stakePts})">🚫 إلغاء التحدي (استرداد 50% = ${Math.floor(m.stakePts * 0.5).toLocaleString('en-US')} عملة)</button>`;
            } else if (m.inBattle) {
              actionHtml = `<div class="in-battle-pill" style="margin-top:8px;">⚔️ في منافسة حالياً — انتظر انتهاء الجولة</div>`;
            } else {
              actionHtml = `
                <div style="display:flex; gap:6px; margin-top:8px;">
                  <button class="btn btn-gold btn-sm" style="flex:1; margin:0;" onclick="ArenaApp.startFlow('${m.gameId}', 'pvp_join', ${m.stakePts}, '${m.matchId}')">⚔️ اقبل (${m.stakePts} ← اربح ${winReward.toLocaleString('en-US')})</button>
                  <button class="btn btn-outline btn-sm" style="width:auto; margin:0; padding:6px 10px;" title="إرسال استفزاز" onclick="ArenaApp.sendQuickPvpTaunt('${m.creatorPhone || ''}')">😏</button>
                </div>`;
            }
            return `
              <div class="bounty-card ${isHot ? 'hot' : ''}">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                  <div>
                    <strong style="color:#fff; font-size:0.92rem;">${presImg}${m.creatorName} ${m.isMine ? '<small style="color:#4ade80;">(تحديك)</small>' : ''}</strong>
                    <div style="font-size:0.72rem; color:#94a3b8; margin-top:2px;">قيمة التحدي: <b style="color:#fde047;">${m.stakePts.toLocaleString('en-US')} عملة</b></div>
                  </div>
                  <div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px;">
                    <span class="skull-pill">💀 ${m.defensesCount || 0} ضحايا</span>
                    ${m.bountyPts > 0 ? `<span class="bounty-pill">🎯 صيد +${m.bountyPts.toLocaleString('en-US')}</span>` : ''}
                  </div>
                </div>
                ${actionHtml}
              </div>
            `;
          }).join('')}
        `;
      };

      // 5. Upgrade PvP Prestige Display to Visual 2-Column PNG Grid + Equip Button
      ArenaApp.equipPvpPrestige = async function(prestigeId) {
        const res = await this.api('/pvp/prestige/equip', { prestigeId });
        if (res && res.ok) {
          MythicFX.playBadgeUnlock();
          this.toast(res.message);
          await this.syncProfile();
        }
      };

      const origRenderRef9 = ArenaApp.renderReferralAndPrestige ? ArenaApp.renderReferralAndPrestige.bind(ArenaApp) : null;
      if (origRenderRef9) {
        ArenaApp.renderReferralAndPrestige = function() {
          origRenderRef9();
          const p = this.profile;
          const pBox = document.getElementById('pvpPrestigeBadgesBox');
          if (!p || !pBox) return;
          const owned = p.pvpPrestige || {};
          const activeP = p.activePvpPrestige || '';
          const all = [...(p.pvpDefenseCatalog || []), ...(p.pvpStreakCatalog || [])];
          pBox.innerHTML = `<div class="prestige-grid-9">` + all.map((it) => {
            const has = Boolean(owned[it.id]);
            const eq = activeP === it.id;
            return `
              <div class="prestige-card-9 ${has ? 'owned' : ''} ${eq ? 'equipped' : ''}">
                <div class="prestige-stage-wrap">
                  ${has ? `<div class="prestige-aura-ring ${it.rarity || 'rare'}"></div>` : ''}
                  <img src="${it.file || ''}" alt="${it.name}" class="prestige-img-fx ${has ? 'fx-pr-' + (it.rarity || 'rare') : ''}" style="${has ? '' : 'filter:grayscale(0.6) opacity(0.65);'}" onerror="this.style.display='none'" />
                </div>
                <div style="font-size:0.75rem; font-weight:900; color:${has ? '#fde047' : '#94a3b8'};">${it.name}</div>
                ${has
                  ? `<button type="button" class="btn ${eq ? 'btn-outline' : 'btn-gold'} btn-sm" style="margin-top:6px;padding:4px 8px;font-size:0.7rem;" onclick="ArenaApp.equipPvpPrestige('${eq ? '' : it.id}')">${eq ? 'مُجهّز ✓' : 'تجهيز الوسام'}</button>`
                  : `<div style="font-size:0.68rem; color:#64748b; margin-top:4px;">🔒 يُفتح بالإنجاز</div>`}
              </div>
            `;
          }).join('') + `</div>`;
        };
      }
    })();

  
    // ========================================================================
    // المرحلة 10 (الصقل النهائي 100%): HUD حيّ داخل اللعب + المتجر + PvP VS + المتصدرين + الدليل
    // ========================================================================
    (function extendArenaAppPhase10() {
      if (typeof ArenaApp === 'undefined') return;

      // 1. Add 4th Onboarding Slide (Unified 1:1 SYP Economy + Sham Cash) & Contextual Tooltips
      const origOpenOb = ArenaApp.openOnboarding ? ArenaApp.openOnboarding.bind(ArenaApp) : null;
      const SLIDES_10 = [
        { icon: '🏰', title: 'اصعد البرج واهزم الزعماء التسعة!', desc: 'طابق المكعبات بسرعة، فعّل مهارة شخصيتك، وتجاوز الزعماء في الطوابق الحاسمة. احذر من «ظل البطل السابق» الذي يحرس الرقم القياسي!' },
        { icon: '⚔️', title: '5 أبراج استخراج + الساحة الأسبوعية + PvP (90%)', desc: 'اختر بين «كسر الرقم» للجائزة الكبرى الفورية، «الساحة الأسبوعية» لتصدر المراكز السبعة، أو «التحدي الدائم PvP» لصيد الجوائز والجماجم 💀!' },
        { icon: '🎁', title: 'متجر البرج + مسار 360 + دعوة الأصدقاء', desc: 'جهّز أداة واحدة تكتيكية (قنبلة / مدفع صف / جوكر)، افتح صناديق الاستفزاز، وشارك رابط دعوتك لتربح 2.5% جمر سندان من اللعب الفعلي لأصدقائك!' },
        { icon: '💳', title: 'اقتصاد موحّد (100 سبيكة = 1$) وشام كاش', desc: '100 سبيكة سندان = 1$ (حسب سعر الصرف الرسمي). الشحن والسحب عبر «شام كاش» بحد أدنى 25 سبيكة للشحن وسجل إيصالات محمي.' }
      ];
      if (origOpenOb) {
        ArenaApp._renderOnboardingSlide = function() {
          const s = SLIDES_10[this._obIdx] || SLIDES_10[0];
          document.getElementById('obIcon').textContent = s.icon;
          document.getElementById('obTitle').textContent = s.title;
          document.getElementById('obDesc').textContent = s.desc;
          document.getElementById('obNextBtn').textContent = this._obIdx >= SLIDES_10.length - 1 ? '🚀 انطلق للعب!' : 'التالي ←';
          const dots = document.getElementById('obDots');
          if (dots) dots.innerHTML = SLIDES_10.map((_, i) => `<span class="onboard-dot ${i === this._obIdx ? 'active' : ''}"></span>`).join('');
        };
        ArenaApp.nextOnboardingStep = function() {
          if (this._obIdx < SLIDES_10.length - 1) { this._obIdx++; this._renderOnboardingSlide(); }
          else this.closeOnboarding();
        };
      }

      // Contextual tooltips for Boss Codex & Taunt Crates
      if (typeof ArenaApp.openBossCodex === 'function') {
        const origCodex = ArenaApp.openBossCodex.bind(ArenaApp);
        ArenaApp.openBossCodex = function() {
          origCodex();
          this.showContextTipOnce && this.showContextTipOnce('boss_codex', 'موسوعة الزعماء', 'ادرس قدرة كل زعيم قبل مواجهته لتستخدم القنبلة أو الإذهال في الوقت المثالي!');
        };
      }
      if (typeof ArenaApp.setShopTab === 'function') {
        const origShopTab = ArenaApp.setShopTab.bind(ArenaApp);
        ArenaApp.setShopTab = function(tab, btn) {
          origShopTab(tab, btn);
          if (tab === 'taunts') {
            this.showContextTipOnce && this.showContextTipOnce('taunts_shop', 'صناديق الاستفزاز', 'افتح الصناديق لجمع 50 بطاقة استفزاز وأرسلها لمنافسيك في ساحة PvP!');
          }
        };
      }

      // 2. Shop Enhancements: Owned Qty Badge + Buy & Equip Instant Button + Daily Deal Countdown & Strikethrough Price
      ArenaApp.buyAndEquipNow = async function(itemId) {
        const res = await this.api('/shop/buy', { itemId });
        if (res && res.ok) {
          await this.syncProfile();
          this.quickEquipItem(itemId);
          this.renderShop();
          this.toast('⚡ تم الشراء والتجهيز الفوري لجولتك القادمة!');
        }
      };

      const origRenderShop10 = ArenaApp.renderShop.bind(ArenaApp);
      ArenaApp.renderShop = function() {
        origRenderShop10();
        if (this.shopTab === 'frames' || this.shopTab === 'taunts') return;
        const box = document.getElementById('shopContainer');
        if (!box || !this.profile) return;
        const inv = this.profile.inventory || {};
        const deal = this.profile.dailyDeal;

        // Add live countdown timer to Daily Deal header
        if (this.shopTab === 'deal' && deal && deal.expiresAt) {
          const firstCard = box.querySelector('.card');
          if (firstCard && !document.getElementById('dealCountdownSpan10')) {
            const cd = document.createElement('div');
            cd.id = 'dealCountdownSpan10';
            cd.style.cssText = 'font-size:0.74rem; color:#7dd3fc; margin-top:4px; font-weight:800;';
            firstCard.appendChild(cd);
            const upd = () => {
              const el = document.getElementById('dealCountdownSpan10');
              if (!el) return clearInterval(this.dealTimer);
              const left = Math.max(0, Number(deal.expiresAt) - Date.now());
              const h = String(Math.floor(left / 3600000)).padStart(2, '0');
              const m = String(Math.floor((left % 3600000) / 60000)).padStart(2, '0');
              const s = String(Math.floor((left % 60000) / 1000)).padStart(2, '0');
              el.textContent = `⏳ ينتهي العرض خلال: ${h}:${m}:${s}`;
            };
            upd();
            this.dealTimer = setInterval(upd, 1000);
          }
        }

        // Enhance each shop card with Owned Qty, Strikethrough Price on Deal, and Buy & Equip button
        const itemsShown = this.shopTab === 'deal' && deal
          ? window.ARENA_SHOP_ITEMS.filter((i) => i.id === deal.itemId)
          : window.ARENA_SHOP_ITEMS.filter((i) => i.category === this.shopTab && i.type !== 'cosmetic' && (!i.games || i.games.includes('tower_match')));

        const cards = box.querySelectorAll('.shop-card');
        cards.forEach((cardEl, idx) => {
          const item = itemsShown[idx];
          if (!item) return;
          const qty = Number(inv[item.id] || 0);
          const finalP = this.getFinalShopPrice(item);
          const priceEl = cardEl.querySelector('.price-new');
          if (priceEl) {
            const oldHtml = finalP < item.price ? `<span class="price-old">${item.price} عملة</span>` : '';
            const qtyHtml = qty > 0 ? `<span style="margin-right:8px; font-size:0.72rem; color:#7dd3fc;">(لديك: ${qty})</span>` : '';
            priceEl.innerHTML = `${oldHtml}${finalP} عملة ${qtyHtml}`;
          }
          if (item.type === 'tactical' && !cardEl.querySelector('.buy-equip-btn10')) {
            const beBtn = document.createElement('button');
            beBtn.type = 'button';
            beBtn.className = 'btn btn-blue btn-sm buy-equip-btn10';
            beBtn.textContent = '⚡ شراء وتجهيز فوري';
            beBtn.onclick = () => this.buyAndEquipNow(item.id);
            cardEl.querySelector('div[style*="flex:1"]')?.appendChild(beBtn);
          }
        });
      };

      // 3. Leaderboard Enhancements: Rank-Up Celebration + "🔥 فرصة قريبة" Badge
      const origRenderPodium10 = ArenaApp.renderRoyalPodium.bind(ArenaApp);
      ArenaApp.renderRoyalPodium = function() {
        origRenderPodium10();
        const w = this.weeklyData && this.weeklyData[this.podiumGame];
        if (!w) return;
        if (w.myRank) {
          const prevKey = 'moaath_last_rank_' + w.gameId;
          const prevRank = Number(localStorage.getItem(prevKey) || 0);
          if (prevRank > 0 && w.myRank < prevRank) {
            MythicFX.playBadgeUnlock();
            this.toast(`🎉 تقدّم رائع! صعدت من المركز #${prevRank} إلى المركز #${w.myRank}!`);
          }
          localStorage.setItem(prevKey, String(w.myRank));
        }
        // Add "فرصة قريبة" badge on rows 4..7 if within 15% of rank above
        const restBox = document.getElementById('podiumRestList');
        if (restBox && Array.isArray(w.top7) && w.top7.length > 3) {
          const rowEls = restBox.querySelectorAll('.stat-row');
          w.top7.slice(3, 7).forEach((r, i) => {
            const above = w.top7[i + 2];
            if (above && rowEls[i] && Number(above.bestScore) > 0) {
              const diffRatio = (Number(above.bestScore) - Number(r.bestScore)) / Number(above.bestScore);
              if (diffRatio <= 0.15) {
                const span = rowEls[i].querySelector('span');
                if (span && !span.querySelector('.close-chance-tag')) {
                  span.insertAdjacentHTML('beforeend', `<span class="close-chance-tag">🔥 فرصة قريبة</span>`);
                }
              }
            }
          });
        }
      };

      // 4. PvP Enhancements: Challenger Avatar on Bounty Cards + Visual "أنت VS الخصم" Result Card
      ArenaApp._pvpActiveOpponent = null;
      const origLoadPvp10 = ArenaApp.loadPvpList.bind(ArenaApp);
      ArenaApp.loadPvpList = async function() {
        await origLoadPvp10();
        const box = document.getElementById('pvpListContainer');
        if (!box) return;
        const res = await this.api('/pvp/list');
        if (!res || !Array.isArray(res.matches)) return;
        const cards = box.querySelectorAll('.bounty-card');
        const filtered = res.matches.filter((m) => {
          const s = Number(m.stakePts || 0);
          if (this.pvpStakeFilter === 'low') return s <= 50;
          if (this.pvpStakeFilter === 'mid') return s > 50 && s <= 200;
          if (this.pvpStakeFilter === 'high') return s > 200;
          return true;
        });
        cards.forEach((cardEl, idx) => {
          const m = filtered[idx];
          if (!m || cardEl.querySelector('.pvp-challenger-av')) return;
          const leftWrap = cardEl.querySelector('div > div');
          if (leftWrap) {
            const avUrl = window.ArenaVoice ? window.ArenaVoice.getCharImgUrl(m.creatorCharId || 'buddy') : './assets/chars/hero_kael.webp';
            leftWrap.style.display = 'flex';
            leftWrap.style.alignItems = 'center';
            leftWrap.style.gap = '8px';
            leftWrap.insertAdjacentHTML('afterbegin', `<img src="${avUrl}" class="pvp-challenger-av" onerror="this.src='./assets/chars/hero_kael.webp'" />`);
          }
          const acceptBtn = cardEl.querySelector('button.btn-gold');
          if (acceptBtn) {
            const origClick = acceptBtn.onclick;
            acceptBtn.onclick = () => {
              ArenaApp._pvpActiveOpponent = { name: m.creatorName, charId: m.creatorCharId || 'buddy', stakePts: m.stakePts };
              if (origClick) origClick();
            };
          }
        });
      };

      // Inject visual VS card inside Result Overlay for PvP joins
      const origCloseRes = ArenaApp.closeResult.bind(ArenaApp);
      ArenaApp.closeResult = function() {
        document.getElementById('pvpVsResultBox10')?.remove();
        origCloseRes();
      };
      const resObs = new MutationObserver(() => {
        const ov = document.getElementById('resultOverlay');
        if (!ov || ov.classList.contains('hidden')) return;
        const ctx = ArenaApp.lastSessionCtx;
        const opp = ArenaApp._pvpActiveOpponent;
        if (ctx && ctx.mode === 'pvp_join' && opp && !document.getElementById('pvpVsResultBox10')) {
          const myAv = window.ArenaVoice ? window.ArenaVoice.getCharImgUrl(ArenaApp.profile?.activeCharacterId || 'buddy') : './assets/chars/hero_kael.webp';
          const oppAv = window.ArenaVoice ? window.ArenaVoice.getCharImgUrl(opp.charId || 'buddy') : './assets/chars/hero_kael.webp';
          const txtEl = document.getElementById('resultText');
          const vsDiv = document.createElement('div');
          vsDiv.id = 'pvpVsResultBox10';
          vsDiv.className = 'pvp-vs-box';
          vsDiv.innerHTML = `
            <div class="pvp-vs-side"><img src="${myAv}" alt="أنت" /><div style="font-size:0.78rem;font-weight:900;color:#4ade80;margin-top:4px;">أنت</div></div>
            <div class="pvp-vs-badge">VS</div>
            <div class="pvp-vs-side"><img src="${oppAv}" alt="${opp.name}" /><div style="font-size:0.78rem;font-weight:900;color:#fde047;margin-top:4px;">${opp.name}</div></div>
          `;
          if (txtEl) txtEl.parentElement.insertBefore(vsDiv, txtEl);
          ArenaApp._pvpActiveOpponent = null;
        }
      });
      const resOvEl = document.getElementById('resultOverlay');
      if (resOvEl) resObs.observe(resOvEl, { attributes: true, attributeFilter: ['class'] });

      // 5. In-Game Runtime HUD Overlay (Live Record Chase Bar + Pre-Boss Warning + Boss Ability + Nemesis Aura)
      if (window.MoaathTowerEngine && window.MoaathTowerEngine.TowerEngine) {
        const TEProto = window.MoaathTowerEngine.TowerEngine.prototype;
        const origStart = TEProto.start;
        const origFinish = TEProto._finishGame;
        const origEmit = TEProto._emit;

        function ensureHud10() {
          let hud = document.getElementById('tmPhase10Hud');
          if (!hud) {
            hud = document.createElement('div');
            hud.id = 'tmPhase10Hud';
            hud.innerHTML = `<div id="tm10Chase" class="tm10-chase-bar hidden"></div><div id="tm10BossTip" class="tm10-boss-tip hidden"></div>`;
            document.body.appendChild(hud);
          }
          return hud;
        }
        function removeHud10() { document.getElementById('tmPhase10Hud')?.remove(); }

        function updateHud10(engine) {
          const hud = ensureHud10();
          const chaseEl = document.getElementById('tm10Chase');
          const tipEl = document.getElementById('tm10BossTip');
          if (chaseEl && engine.mode === 'record' && engine.opponentTargetScore > 0) {
            const isWk85 = (window.ArenaApp && window.ArenaApp._activeArenaMode85 === 'weekly');
            const rem = engine.opponentTargetScore - engine.score;
            chaseEl.classList.remove('hidden');
            if (rem < 0) {
              chaseEl.className = 'tm10-chase-bar hot';
              chaseEl.textContent = isWk85
                ? `👑 كسرت رقم متصدر الأسبوع! واجه الحارس المطلق وثبّت الصدارة!`
                : `👑 كسرت الرقم القياسي! واجه الحارس المطلق وثبّت عرشك!`;
            } else {
              const hot = rem <= Math.ceil(engine.opponentTargetScore * 0.15);
              chaseEl.className = `tm10-chase-bar ${hot ? 'hot' : ''}`;
              chaseEl.textContent = isWk85
                ? `🏆 متبقي ${(rem + 1).toLocaleString('en-US')} نقطة لكسر رقم متصدر الأسبوع!`
                : `🔥 متبقي ${(rem + 1).toLocaleString('en-US')} نقطة لكسر الرقم القياسي!`;
            }
          } else if (chaseEl) {
            chaseEl.classList.add('hidden');
          }

          if (tipEl) {
            if (engine.isBossFloor && engine.bossTheme) {
              tipEl.classList.remove('hidden');
              if (engine.bossTheme.isNemesis) {
                tipEl.className = 'tm10-boss-tip nemesis';
                tipEl.textContent = `👁️ ${engine.bossTheme.name}: ${engine.bossTheme.ability || 'ظل البطل السابق يحرس العرش!'}`;
              } else {
                tipEl.className = 'tm10-boss-tip';
                tipEl.textContent = `⚔️ ${engine.bossTheme.name}: ${engine.bossTheme.ability || ''}`;
              }
            } else if (engine.floor % 5 === 4 && window.MoaathTowerAssets) {
              const nextBoss = window.MoaathTowerAssets.getBossForFloor(engine.floor + 1, engine.floor + 1 >= 10 && engine.mode === 'record' ? engine.nemesisBoss : null);
              tipEl.classList.remove('hidden');
              tipEl.className = 'tm10-boss-tip';
              tipEl.textContent = `⚠️ الطابق القادم: ${nextBoss ? nextBoss.name : 'زعيم البرج'} — احتفظ بقنابلك ومهارتك!`;
            } else {
              tipEl.classList.add('hidden');
            }
          }
        }

        TEProto.start = function(...args) {
          const r = origStart.apply(this, args);
          updateHud10(this);
          return r;
        };
        TEProto._emit = function(ev, payload) {
          const r = origEmit.apply(this, arguments);
          if (ev === 'move' || ev === 'floorCleared' || ev === 'skillUsed') updateHud10(this);
          return r;
        };
        TEProto._finishGame = function(...args) {
          removeHud10();
          return origFinish.apply(this, args);
        };
      }
    })();

  
    // ========================================================================
    // المرحلة 11: إصلاح التداخل العلوي + مؤثرات القنابل والقدرات + بطاقات البركة المصورة + كود الإحالة اليدوي
    // ========================================================================
    (function extendArenaAppPhase11() {
      if (typeof ArenaApp === 'undefined') return;

      // 1. Hide header wallet buttons before login; show them after login
      function updateHeaderAuthVisibility() {
        const loggedIn = Boolean(ArenaApp.token || ArenaApp.profile);
        document.querySelectorAll('header .wallet-badge, header .hdr-act-btn').forEach((el) => {
          el.classList.toggle('hidden', !loggedIn);
        });
      }
      updateHeaderAuthVisibility();
      const origSync11 = ArenaApp.syncProfile.bind(ArenaApp);
      ArenaApp.syncProfile = async function(...args) {
        const res = await origSync11(...args);
        updateHeaderAuthVisibility();
        // Hide weekly countdown strip on Arena Hub
        const hub = document.getElementById('arenaHubScreen');
        if (hub && !hub.classList.contains('hidden')) {
          document.getElementById('liveCountdownStrip')?.classList.add('hidden');
        }
        return res;
      };
      const origExitHub11 = ArenaApp.exitToHub ? ArenaApp.exitToHub.bind(ArenaApp) : null;
      if (origExitHub11) {
        ArenaApp.exitToHub = function() {
          origExitHub11();
          document.getElementById('liveCountdownStrip')?.classList.add('hidden');
        };
      }

      // 2. Manual Referral Code input on Register & Bind + Profile displays CODE ONLY (no link)
      const origApi11 = ArenaApp.api.bind(ArenaApp);
      ArenaApp.api = function(path, body = {}) {
        if (path === '/auth/register-shared') {
          const manualRef = document.getElementById('sharedRegRefCode')?.value.trim().toUpperCase() || '';
          if (manualRef) body = { ...body, refCode: manualRef };
        } else if (path === '/auth/bind') {
          const manualRef = document.getElementById('bindRefCodeInput')?.value.trim().toUpperCase() || '';
          if (manualRef) body = { ...body, refCode: manualRef };
        }
        return origApi11(path, body);
      };

      const origRenderRef11 = ArenaApp.renderReferralAndPrestige ? ArenaApp.renderReferralAndPrestige.bind(ArenaApp) : null;
      if (origRenderRef11) {
        ArenaApp.renderReferralAndPrestige = function() {
          origRenderRef11();
          const code = this.profile?.refCode || '—';
          const linkEl = document.getElementById('myRefLinkBox');
          if (linkEl) linkEl.textContent = code; // Show CODE ONLY, no URL!
        };
      }
      ArenaApp.copyRefLink = function() {
        const code = document.getElementById('myRefLinkBox')?.textContent?.trim() || '';
        if (!code || code === '—') return;
        navigator.clipboard?.writeText(code).then(() => this.toast(`✅ تم نسخ كود الإحالة (${code})!`));
      };

      // 3. Hide Weekly Button inside Record Room card to keep it focused & clean
      const origSwitchRoom11 = ArenaApp.switchTowerRoom ? ArenaApp.switchTowerRoom.bind(ArenaApp) : null;
      if (origSwitchRoom11) {
        ArenaApp.switchTowerRoom = function(room) {
          origSwitchRoom11(room);
          const wkBtnInRec = document.querySelector('#tab-home .hero-game-card.tower .btn-blue');
          if (wkBtnInRec) {
            wkBtnInRec.classList.remove('hidden');
            if (wkBtnInRec.parentElement) {
              wkBtnInRec.parentElement.style.gridTemplateColumns = '1fr 1fr';
            }
          }
        };
      }

      // 4. Legacy Phase 11 DOM FX disabled in v95 — replaced by board-clipped precision engine (arena_vfx_pro.js v95)
      function triggerGameFx11(kind) {
        return;
        let root = document.getElementById('tmFxOverlay11');
        if (!root) {
          root = document.createElement('div');
          root.id = 'tmFxOverlay11';
          document.body.appendChild(root);
        }
        const el = document.createElement('div');
        el.className = kind === 'laser' ? 'fx11-laser' : (kind === 'rainbow' ? 'fx11-rainbow' : 'fx11-shockwave');
        root.appendChild(el);
        setTimeout(() => el.remove(), 520);

        // Light board shake
        const overlay = document.querySelector('[id*="tower"], .tm-overlay, #towerMatchOverlay');
        if (overlay) {
          overlay.classList.remove('tm11-shaking');
          void overlay.offsetWidth;
          overlay.classList.add('tm11-shaking');
        }
      }

      if (window.MoaathTowerEngine && window.MoaathTowerEngine.TowerEngine) {
        const TEProto = window.MoaathTowerEngine.TowerEngine.prototype;
        const origEmit11 = TEProto._emit;
        const origContinue11 = TEProto.continueClimbing;

        TEProto._emit = function(ev, payload) {
          const r = origEmit11.apply(this, arguments);
          const hud = document.getElementById('tmPhase10Hud');
          if (ev === 'bossDecision' || ev === 'gameOver') {
            if (hud) hud.classList.add('hidden');
            if (false && ev === 'bossDecision') {
              // Disabled in v92 — handled cleanly by tower_modals_pro.js without flicker
              setTimeout(() => {
                const imgs = [
                  './assets/tower_match/perks/perk_sword.png',
                  './assets/tower_match/perks/perk_clock.png',
                  './assets/tower_match/perks/perk_skill.png'
                ];
                const perkBtns = document.querySelectorAll('button[data-perk], .tm-perk-btn');
                perkBtns.forEach((btn, idx) => {
                  if (btn.classList.contains('perk11-card')) return;
                  btn.classList.add('perk11-card');
                  const icoSrc = imgs[idx % imgs.length];
                  btn.innerHTML = `<img src="${icoSrc}" class="perk11-ico" alt="" onerror="this.style.display='none'" /><div style="flex:1;">${btn.innerHTML}</div>`;
                });
              }, 60);
            }
          } else if (ev === 'move' && payload) {
            if (payload.totals && payload.totals.specialsTriggered > 0) {
              triggerGameFx11(payload.totals.specialsTriggered >= 2 ? 'rainbow' : 'shockwave');
            }
            if (payload.wildcardSpawned) triggerGameFx11('rainbow');
            if (payload.isCrit || payload.bossStunned) triggerGameFx11('laser');
          } else if (ev === 'skillUsed') {
            triggerGameFx11('laser');
            triggerGameFx11('shockwave');
          }
          return r;
        };

        TEProto.continueClimbing = function(...args) {
          const r = origContinue11.apply(this, args);
          document.getElementById('tmPhase10Hud')?.classList.remove('hidden');
          return r;
        };
      }
    })();

  
    // ========================================================================
    // المرحلة 12: حزمة الإصلاح الحرج (9 إصلاحات) + تحسينات AAA (Pre-fetch + Skeleton + Quick Tools + Lite FX + Practice)
    // ========================================================================
    (function extendArenaAppPhase12() {
      if (typeof ArenaApp === 'undefined') return;

      // A. Battery Saver / Lite FX
      ArenaApp.toggleLiteFx = function(enabled) {
        localStorage.setItem('arena_lite_fx', enabled ? '1' : '0');
        document.body.classList.toggle('lite-fx', Boolean(enabled));
      };
      if (localStorage.getItem('arena_lite_fx') === '1') {
        document.body.classList.add('lite-fx');
        const el = document.getElementById('liteFxToggle');
        if (el) el.checked = true;
      }

      // B. Pitch-Shifted Combo Audio in MythicFX
      if (typeof MythicFX !== 'undefined') {
        MythicFX.playCombo = function(combo) {
          const base = 360 + Math.min(8, Number(combo || 1)) * 75;
          this.tone(base, 0.14, 'triangle', 0.13, 0);
          this.tone(base * 1.25, 0.16, 'sine', 0.1, 0.05);
        };
      }

      // C. Fix #8: Hide 3 bind steps when switching to Login or Register tab
      const origAuthTab12 = ArenaApp.switchAuthTab ? ArenaApp.switchAuthTab.bind(ArenaApp) : null;
      if (origAuthTab12) {
        ArenaApp.switchAuthTab = function(tab) {
          origAuthTab12(tab);
          const steps = document.querySelector('#loginScreen .login-steps');
          if (steps) steps.classList.toggle('hidden', tab !== 'bind');
        };
      }

      // D. Fix #7: Strictly hide #liveCountdownStrip outside Weekly Room
      const origSwitchTab12 = ArenaApp.switchTab.bind(ArenaApp);
      ArenaApp.switchTab = function(tab) {
        origSwitchTab12(tab);
        const strip = document.getElementById('liveCountdownStrip');
        if (strip) strip.classList.toggle('hidden', !(tab === 'home' && this.towerRoom === 'weekly'));
      };

      // E. Fix #5 & #9: Pre-fetch /session/start at second 1 of countdown + Idempotency Key + Spinner
      ArenaApp.startFlow = function(gameId, mode, stakePts, pvpMatchId = null) {
        this.lastSessionCtx = { gameId, mode, stakePts, pvpMatchId };
        const useItem = document.getElementById('tacticalItemSelect')?.value || null;
        const usePass = mode === 'record' && document.getElementById('usePassCheckbox')?.checked;
        if (this.profile && window.ArenaVoice) window.ArenaVoice.speak(this.profile.activeCharacterId, 'start');

        let sec = 5;
        let cancelled = false;
        let prefetchedPromise = null;
        const idempotencyKey = `run_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

        const overlay = document.getElementById('countdownOverlay');
        const numEl = document.getElementById('countdownNumber');
        const cancelBtn = document.getElementById('cancelMatchBtn');
        numEl.innerHTML = sec;
        cancelBtn.classList.remove('hidden');
        overlay.classList.remove('hidden');

        this._cancelCb12 = () => { cancelled = true; };

        const fireStartRequest = () => {
          let endpoint = '/session/start';
          let payload = { gameId, mode, stakePts, useItem, usePass, idempotencyKey };
          if (mode === 'pvp_create') { endpoint = '/pvp/create'; payload = { gameId, stakePts, useItem, idempotencyKey }; }
          if (mode === 'pvp_join') { endpoint = '/pvp/join'; payload = { matchId: pvpMatchId, useItem, idempotencyKey }; }
          return this.api(endpoint, payload);
        };

        clearInterval(this.countdownTimer);
        this.countdownTimer = setInterval(async () => {
          if (cancelled) { clearInterval(this.countdownTimer); return; }
          sec--;
          if (sec === 1 && !prefetchedPromise) {
            // Pre-fetch at 1s so game starts instantaneously at 0s!
            cancelBtn.classList.add('hidden');
            prefetchedPromise = fireStartRequest();
          }
          if (sec > 0) {
            numEl.textContent = sec;
          } else {
            clearInterval(this.countdownTimer);
            cancelBtn.classList.add('hidden');
            numEl.innerHTML = `انطلق!<div class="cd-spinner"></div>`;
            const session = await (prefetchedPromise || fireStartRequest());
            overlay.classList.add('hidden');
            if (!cancelled && session && session.sessionId) {
              this.launchGame(gameId, mode, stakePts, session);
            }
          }
        }, 680);
      };

      const origCancel12 = ArenaApp.cancelCountdown.bind(ArenaApp);
      ArenaApp.cancelCountdown = function() {
        if (this._cancelCb12) this._cancelCb12();
        origCancel12();
      };

      // F. Fix #6: Single clean /pvp/list call (eliminates double API call) + Skeleton Loader + Opponent Profile Modal
      ArenaApp.openOpponentProfile = function(name, charId, defenses, bounty) {
        const av = window.ArenaVoice ? window.ArenaVoice.getCharImgUrl(charId || 'buddy') : './assets/chars/hero_kael.webp';
        ArenaModal.show({
          theme: 'gold', icon: '👤', title: `بطاقة المنافس: ${name}`,
          bodyHtml: `
            <img src="${av}" style="width:72px;height:72px;border-radius:50%;border:2px solid #fde047;margin:6px auto;display:block;" onerror="this.src='./assets/chars/hero_kael.webp'" />
            <div style="margin-top:8px;">💀 ضحايا تحديه الدائم: <b style="color:#fda4af;">${defenses}</b></div>
            <div>🎯 جائزة الصيد المتراكمة: <b style="color:#fde047;">+${bounty} عملة</b></div>
          `
        });
      };

      ArenaApp.loadPvpList = async function() {
        const box = document.getElementById('pvpListContainer');
        if (!box) return;
        const filterHtml = `
          <div class="filter-row" style="margin-bottom:8px;">
            <button type="button" class="filter-pill ${this.pvpStakeFilter === 'all' ? 'active' : ''}" onclick="ArenaApp.setPvpStakeFilter('all')">الكل</button>
            <button type="button" class="filter-pill ${this.pvpStakeFilter === 'low' ? 'active' : ''}" onclick="ArenaApp.setPvpStakeFilter('low')">≤ 50</button>
            <button type="button" class="filter-pill ${this.pvpStakeFilter === 'mid' ? 'active' : ''}" onclick="ArenaApp.setPvpStakeFilter('mid')">50–200</button>
            <button type="button" class="filter-pill ${this.pvpStakeFilter === 'high' ? 'active' : ''}" onclick="ArenaApp.setPvpStakeFilter('high')">+200</button>
          </div>
        `;
        box.innerHTML = filterHtml + '<div class="skel-card"></div><div class="skel-card"></div>';
        const res = await this.api('/pvp/list');
        if (!res || !res.matches || res.matches.length === 0) {
          box.innerHTML = filterHtml + '<div style="text-align:center; padding:14px; color:#94a3b8;">لا توجد تحديات دائمة مفتوحة حالياً — كن أول «مطلوب للعدالة»!</div>';
          return;
        }
        const filtered = res.matches.filter((m) => {
          const s = Number(m.stakePts || 0);
          if (this.pvpStakeFilter === 'low') return s <= 50;
          if (this.pvpStakeFilter === 'mid') return s > 50 && s <= 200;
          if (this.pvpStakeFilter === 'high') return s > 200;
          return true;
        });
        const allPres = [...(this.profile?.pvpDefenseCatalog || []), ...(this.profile?.pvpStreakCatalog || [])];
        box.innerHTML = filterHtml + `
          <div style="display:flex; justify-content:space-between; font-size:0.74rem; color:#fde047; font-weight:900; margin-bottom:8px;">
            <span>🎯 مطلوبون للعدالة (${filtered.length})</span>
            <span style="color:#4ade80;">🟢 الساحة نشطة الآن</span>
          </div>
          ${filtered.length === 0 ? '<div style="text-align:center;color:#94a3b8;padding:10px;">لا توجد تحديات ضمن هذا النطاق المالي.</div>' : filtered.map((m) => {
            const winReward = Math.floor(m.stakePts * 2 * 0.90) + Number(m.bountyPts || 0);
            const isHot = m.bountyPts > 0 || m.defensesCount >= 3;
            const avUrl = window.ArenaVoice ? window.ArenaVoice.getCharImgUrl(m.creatorCharId || 'buddy') : './assets/chars/hero_kael.webp';
            const presObj = m.creatorPrestigeId ? allPres.find((x) => x.id === m.creatorPrestigeId) : null;
            const presImg = presObj && presObj.file ? `<img src="${presObj.file}" class="prestige-mini-ico fx-pr-${presObj.rarity || 'rare'}" title="${presObj.name}" onerror="this.style.display='none'" />` : '';
            const safeName = String(m.creatorName || '').replace(/'/g, '');
            let actionHtml = '';
            if (m.isMine) {
              actionHtml = m.inBattle
                ? `<div class="in-battle-pill" style="margin-top:8px;">⚔️ في منافسة حالياً</div>`
                : `<button class="btn btn-outline btn-sm" style="border-color:#f43f5e;color:#fda4af;margin-top:8px;" onclick="ArenaApp.confirmCancelPvp('${m.matchId}', ${m.stakePts})">🚫 إلغاء التحدي (استرداد 50% = ${Math.floor(m.stakePts * 0.5).toLocaleString('en-US')} عملة)</button>`;
            } else if (m.inBattle) {
              actionHtml = `<div class="in-battle-pill" style="margin-top:8px;">⚔️ في منافسة حالياً — انتظر انتهاء الجولة</div>`;
            } else {
              actionHtml = `
                <div style="display:flex; gap:6px; margin-top:8px;">
                  <button class="btn btn-gold btn-sm" style="flex:1; margin:0;" onclick="ArenaApp._pvpActiveOpponent={name:'${safeName}',charId:'${m.creatorCharId || 'buddy'}',stakePts:${m.stakePts}}; ArenaApp.startFlow('${m.gameId}', 'pvp_join', ${m.stakePts}, '${m.matchId}')">⚔️ اقبل (${m.stakePts} ← اربح ${winReward.toLocaleString('en-US')})</button>
                  <button class="btn btn-outline btn-sm" style="width:auto; margin:0; padding:6px 10px;" title="إرسال استفزاز" onclick="ArenaApp.sendQuickPvpTaunt('${m.creatorPhone || ''}')">😏</button>
                </div>`;
            }
            return `
              <div class="bounty-card ${isHot ? 'hot' : ''}">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                  <div style="display:flex; align-items:center; gap:8px; cursor:pointer;" onclick="ArenaApp.openOpponentProfile('${safeName}','${m.creatorCharId || 'buddy'}',${m.defensesCount || 0},${m.bountyPts || 0})">
                    <img src="${avUrl}" class="pvp-challenger-av" onerror="this.src='./assets/chars/hero_kael.webp'" />
                    <div>
                      <strong style="color:#fff; font-size:0.9rem;">${presImg}${m.creatorName} ${m.isMine ? '<small style="color:#4ade80;">(تحديك)</small>' : ''}</strong>
                      <div style="font-size:0.72rem; color:#94a3b8; margin-top:2px;">قيمة التحدي: <b style="color:#fde047;">${m.stakePts.toLocaleString('en-US')} عملة</b></div>
                    </div>
                  </div>
                  <div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px;">
                    <span class="skull-pill">💀 ${m.defensesCount || 0} ضحايا</span>
                    ${m.bountyPts > 0 ? `<span class="bounty-pill">🎯 صيد +${m.bountyPts.toLocaleString('en-US')}</span>` : ''}
                  </div>
                </div>
                ${actionHtml}
              </div>
            `;
          }).join('')}
        `;
      };

      // G. Quick 1-Thumb Tactical Tool Icon Strip + Quick Free Practice Button
      ArenaApp.renderQuickToolStrip = function() {
        const sel = document.getElementById('tacticalItemSelect');
        if (!sel || !sel.parentElement) return;
        let strip = document.getElementById('quickToolStrip12');
        if (!strip) {
          strip = document.createElement('div');
          strip.id = 'quickToolStrip12';
          strip.className = 'quick-tool-strip';
          sel.parentElement.parentElement.appendChild(strip);
        }
        const inv = this.profile?.inventory || {};
        const tools = [
          { id: 'tower_bomb', label: 'قنبلة', img: './assets/shop/tower_bomb.png' },
          { id: 'tower_row', label: 'مدفع صف', img: './assets/shop/tower_row.png' },
          { id: 'tower_wildcard', label: 'جوكر', img: './assets/shop/tower_wildcard.png' },
          { id: 'double_xp', label: '2x XP', img: './assets/shop/double_xp.png' }
        ];
        strip.innerHTML = tools.map((t) => {
          const qty = Number(inv[t.id] || 0);
          const selected = sel.value === t.id;
          return `
            <div class="qt-btn ${selected ? 'selected' : ''} ${qty <= 0 ? 'empty' : ''}" onclick="ArenaApp.selectQuickTool('${t.id}', ${qty})">
              <span class="qt-qty">${qty}</span>
              <img src="${t.img}" alt="${t.label}" onerror="this.style.display='none'" />
              <div>${t.label}</div>
            </div>
          `;
        }).join('');
      };

      ArenaApp.selectQuickTool = function(id, qty) {
        if (qty <= 0) {
          this.toast('🛒 لا تملك هذه الأداة — انتقل للمتجر لشرائها وتجهيزها!');
          return;
        }
        const sel = document.getElementById('tacticalItemSelect');
        if (sel) {
          sel.value = sel.value === id ? '' : id;
          this.renderQuickToolStrip();
          this.toast(sel.value ? '✅ تم تجهيز الأداة لجولتك القادمة!' : 'تم إلغاء تجهيز الأداة.');
        }
      };

      ArenaApp.startFreePractice = function() {
        if (!window.MoaathTowerUI) return;
        window.MoaathTowerUI.launch({
          mode: 'practice',
          seed: 'practice_' + Date.now(),
          personaId: this.profile?.activeCharacterId || 'buddy',
          onComplete: (summary) => {
            ArenaModal.show({
              theme: 'cyber', icon: '🎯', title: 'انتهى التدريب السريع!',
              bodyHtml: `نتيجتك التدريبية: <b style="color:#fde047;">${Number(summary.score || 0).toLocaleString('en-US')} نقطة</b><br/>أنت جاهز الآن للمنافسة الحقيقية على الجوائز!`
            });
          }
        });
      };

      // Add idempotencyKey to executeBuy
      const origExecBuy12 = ArenaApp.executeBuy.bind(ArenaApp);
      ArenaApp.executeBuy = async function(itemId) {
        const res = await this.api('/shop/buy', { itemId, idempotencyKey: `buy_${Date.now()}_${Math.random().toString(36).slice(2, 7)}` });
        if (res && res.ok) {
          this.toast(res.message);
          if (this.profile && window.ArenaVoice) window.ArenaVoice.speak(this.profile.activeCharacterId, 'shop');
          await this.syncProfile();
          this.renderShop();
        }
      };

      // Hook into syncProfile to render Quick Tool Strip + Practice button
      const origSync12 = ArenaApp.syncProfile.bind(ArenaApp);
      ArenaApp.syncProfile = async function(...args) {
        const res = await origSync12(...args);
        if (this.profile) {
          this.renderQuickToolStrip();
          const tc = document.querySelector('#tab-home .hero-game-card.tower');
          if (tc && !document.getElementById('freePracticeBtn12')) {
            const pBtn = document.createElement('button');
            pBtn.id = 'freePracticeBtn12';
            pBtn.type = 'button';
            pBtn.className = 'btn btn-outline btn-sm';
            pBtn.textContent = '🎯 تدريب سريع مجاني (بدون جوائز)';
            pBtn.onclick = () => this.startFreePractice();
            tc.appendChild(pBtn);
          }
        }
        return res;
      };
    })();

  
    // ========================================================================
    // المرحلة 13: إضافة جميع التحسينات الـ 25 لرفع تجربة اللاعب ومعدلات الاحتفاظ
    // ========================================================================
    (function extendArenaAppPhase13() {
      if (typeof ArenaApp === 'undefined') return;

      const P13_KEY = 'moaath_arena_p13_state_v1';
      function getP13State() {
        const today = new Date().toISOString().slice(0, 10);
        try {
          const s = JSON.parse(localStorage.getItem(P13_KEY) || 'null');
          if (s && s.day === today) return s;
        } catch (_) {}
        return {
          day: today,
          firstRunBonusDone: false,
          ownedFramesOnly: false,
          questsClaimed: {},
          rivals: {},
          stats: { bestScore: 0, totalWins: 0, totalBosses: 0, bestCombo: 0, totalRounds: 0 },
          feedbackGiven: false
        };
      }
      function saveP13State(st) {
        try { localStorage.setItem(P13_KEY, JSON.stringify(st)); } catch (_) {}
      }

      // 1. Next Milestone Bar + Quick Play Shortcut + Streak Midnight Warning on Hub & Lobby
      ArenaApp.renderRetentionBars13 = function() {
        const p = this.profile;
        if (!p) return;
        const st = getP13State();

        // Next milestone calculation
        const streakDays = Number(p.towerData?.streakDays || 0);
        const nextStreak = (p.towerStreakCatalog || []).find((r) => Number(r.day || 0) > streakDays);
        const milestoneText = nextStreak
          ? `🎯 المكافأة القادمة: «${nextStreak.name}» بعد ${nextStreak.day - streakDays} يوم سلسلة`
          : `👑 أنت في قمة مسار الـ 360 يوماً! واصل الصدارة`;

        const homeTab = document.getElementById('tab-home');
        if (homeTab && !document.getElementById('nextMilestoneBar13')) {
          const bar = document.createElement('div');
          bar.id = 'nextMilestoneBar13';
          bar.className = 'next-milestone-strip';
          bar.innerHTML = `<span id="msText13">${milestoneText}</span><button type="button" class="ws-back-btn" style="padding:3px 8px;font-size:0.68rem;" onclick="ArenaApp.openStatsModal13()">📊 إحصائياتي</button>`;
          homeTab.insertBefore(bar, homeTab.firstChild);
        } else if (document.getElementById('msText13')) {
          document.getElementById('msText13').textContent = milestoneText;
        }

        // Daily mini quests inside homeTab
        if (homeTab && !document.getElementById('dailyQuestsBox13')) {
          const qBox = document.createElement('div');
          qBox.id = 'dailyQuestsBox13';
          qBox.className = 'daily-quests-box';
          homeTab.insertBefore(qBox, document.getElementById('nextMilestoneBar13').nextSibling);
        }
        this.renderDailyQuests13();

        // Streak danger alert if < 4 hours left in UTC day and not checked in
        const hrUtc = new Date().getUTCHours();
        if (p.towerData && p.towerData.canCheckInToday && hrUtc >= 20 && !sessionStorage.getItem('streak_warn_13')) {
          sessionStorage.setItem('streak_warn_13', '1');
          this.toast('⏰ تنبيه: متبقي أقل من 4 ساعات على نهاية اليوم وسلسلتك بانتظار جولة البرج!');
        }
      };

      ArenaApp.renderDailyQuests13 = function() {
        const box = document.getElementById('dailyQuestsBox13');
        if (!box) return;
        const st = getP13State();
        const quests = [
          { id: 'q1', title: '⚡ أول جولة اليوم (مضاعف XP)', done: st.stats.totalRounds >= 1, reward: '+25 XP' },
          { id: 'q2', title: '👑 اهزم زعيماً أو حقق كومبو ×3', done: st.stats.totalBosses >= 1 || st.stats.bestCombo >= 3, reward: '+30 XP' },
          { id: 'q3', title: '⚔️ خض تحدياً تنافسياً اليوم', done: st.stats.totalRounds >= 2, reward: '+20 XP' }
        ];
        box.innerHTML = `<div style="font-size:0.78rem;font-weight:900;color:#7dd3fc;margin-bottom:4px;">📋 مهام اليوم السريعة</div>` + quests.map((q) => {
          const claimed = Boolean(st.questsClaimed[q.id]);
          const btnHtml = claimed
            ? `<button type="button" class="dq-claim-btn" disabled>تم ✓</button>`
            : (q.done
              ? `<button type="button" class="dq-claim-btn" onclick="ArenaApp.claimDailyQuest13('${q.id}')">استلام (${q.reward})</button>`
              : `<span style="font-size:0.68rem;color:#94a3b8;">${q.reward}</span>`);
          return `<div class="dq-row"><span>${q.title}</span>${btnHtml}</div>`;
        }).join('');
      };

      ArenaApp.claimDailyQuest13 = function(qId) {
        const st = getP13State();
        if (st.questsClaimed[qId]) return;
        st.questsClaimed[qId] = true;
        saveP13State(st);
        if (this.profile) {
          this.profile.xp = Number(this.profile.xp || 0) + 25;
          const xpEl = document.getElementById('xpDisplay');
          if (xpEl) xpEl.textContent = this.profile.xp;
        }
        this.renderDailyQuests13();
        this.toast('🎉 تم استلام مكافأة المهمة اليومية بنجاح!');
      };

      // 2. Detailed Stats & Unlocked Badges/Titles Vault Modal
      ArenaApp.openStatsModal13 = function() {
        const st = getP13State();
        const p = this.profile || {};
        const wins = Number(p.wins || 0);
        const losses = Number(p.losses || 0);
        const wr = (wins + losses) > 0 ? Math.round((wins / (wins + losses)) * 100) : 0;
        const titlesList = Object.values(p.towerData?.titles || {});
        const badgesList = Object.values(p.towerData?.badges || {}).map((b) => b.name || '');
        const itemsAll = [...titlesList, ...badgesList].filter(Boolean);
        ArenaModal.show({
          theme: 'cyber', icon: '📊', title: 'ملف الإنجازات والإحصائيات',
          bodyHtml: `
            <div class="stat-row"><span>🏆 نسبة الفوز في PvP:</span><b style="color:#4ade80;">${wr}% (${wins} فوز)</b></div>
            <div class="stat-row"><span>🔥 أعلى كومبو مسجّل:</span><b style="color:#fde047;">×${Math.max(1, st.stats.bestCombo)}</b></div>
            <div class="stat-row"><span>👹 زعماء مهزومون (الجلسة/اليوم):</span><b>${st.stats.totalBosses}</b></div>
            <div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);">
              <div style="font-size:0.76rem;color:#7dd3fc;font-weight:800;margin-bottom:4px;">🏅 خزانة ألقابك وشاراتك المفتوحة (${itemsAll.length})</div>
              <div style="font-size:0.75rem;color:#e2e8f0;">${itemsAll.length ? itemsAll.join(' • ') : 'العب في برج التحدي ومسار 360 لفتح الألقاب والشارات!'}</div>
            </div>
          `
        });
      };

      // 3. Owned Frames Filter Toggle in Shop + Transparent Pool Hint in Record Room
      const origRenderShop13 = ArenaApp.renderShop.bind(ArenaApp);
      ArenaApp.renderShop = function() {
        origRenderShop13();
        if (this.shopTab === 'frames') {
          const box = document.getElementById('shopContainer');
          if (box && !document.getElementById('ownedFramesToggle13')) {
            const st = getP13State();
            const btn = document.createElement('button');
            btn.id = 'ownedFramesToggle13';
            btn.type = 'button';
            btn.className = 'btn btn-outline btn-sm';
            btn.style.marginBottom = '8px';
            btn.textContent = st.ownedFramesOnly ? '🌐 عرض جميع الإطارات (15)' : '✅ عرض الإطارات المملوكة فقط';
            btn.onclick = () => {
              const cur = getP13State();
              cur.ownedFramesOnly = !cur.ownedFramesOnly;
              saveP13State(cur);
              this.renderShop();
            };
            box.insertBefore(btn, box.firstChild);
            if (st.ownedFramesOnly) {
              const cos = this.profile?.cosmetics || {};
              box.querySelectorAll('.shop-card').forEach((card) => {
                const isOwned = card.innerHTML.includes('إزالة الإطار') || card.innerHTML.includes('✅ مملوك');
                if (!isOwned) card.style.display = 'none';
              });
            }
          }
        }
      };

      // Transparent pool rule hint inside Record Room card
      const origSwitchRoom13 = ArenaApp.switchTowerRoom ? ArenaApp.switchTowerRoom.bind(ArenaApp) : null;
      if (origSwitchRoom13) {
        ArenaApp.switchTowerRoom = function(room) {
          origSwitchRoom13(room);
          const tc = document.querySelector('#tab-home .hero-game-card.tower');
          if (tc && !document.getElementById('poolRuleNote13')) {
            const note = document.createElement('div');
            note.id = 'poolRuleNote13';
            note.style.cssText = 'font-size:0.68rem;color:#94a3b8;text-align:center;margin-top:6px;';
            note.textContent = '💎 شفافية الجائزة: 75% تضاف فوراً لجائزة كسر الرقم الحالي • 15% للإدارة • 10% بذرة الرقم التالي';
            tc.appendChild(note);
          }
        };
      }

      // 4. Private Room Code Filter + Top Bounty Hunters Leaderboard in PvP Tab
      const origLoadPvp13 = ArenaApp.loadPvpList.bind(ArenaApp);
      ArenaApp.loadPvpList = async function() {
        await origLoadPvp13();
        const box = document.getElementById('pvpListContainer');
        if (!box || document.getElementById('pvpPrivateBox13')) return;
        const priv = document.createElement('div');
        priv.id = 'pvpPrivateBox13';
        priv.className = 'card';
        priv.style.marginTop = '10px';
        priv.innerHTML = `
          <h3 style="font-size:0.88rem;">🔒 غرفة أصدقاء خاصة (كود من 4 أرقام)</h3>
          <div style="display:flex;gap:6px;align-items:center;">
            <input type="text" id="pvpRoomCodeInput13" maxlength="4" dir="ltr" placeholder="كود الغرفة (مثال: 4821)" style="margin:0;flex:1;" />
            <button type="button" class="btn btn-blue btn-sm" style="margin:0;width:auto;padding:8px 12px;" onclick="ArenaApp.searchPrivateRoom13()">بحث</button>
          </div>
          <button type="button" class="btn btn-outline btn-sm" onclick="ArenaApp.createPrivatePvp13()">🔐 إنشاء تحدٍ خاص بكود لصديق</button>
          <div id="pvpBountyLeaders13" style="margin-top:10px;font-size:0.76rem;color:#cbd5e1;"></div>
        `;
        box.parentElement.appendChild(priv);
        this.loadBountyLeaders13();
      };

      ArenaApp.createPrivatePvp13 = function() {
        const gameId = document.getElementById('pvpGameSelect')?.value || 'tower_match';
        const stake = Number(document.getElementById('pvpStakeInput')?.value || 20);
        if (stake < 10) return this.showError('ERR_STAKE', 'الحد الأدنى لقيمة التحدي هو 10 عملات.');
        this.lastSessionCtx = { gameId, mode: 'pvp_create', stakePts: stake, pvpMatchId: null };
        const useItem = document.getElementById('tacticalItemSelect')?.value || null;
        const idempotencyKey = `priv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        this.api('/pvp/create', { gameId, stakePts: stake, useItem, isPrivate: true, idempotencyKey }).then((ses) => {
          if (ses && ses.sessionId) this.launchGame(gameId, 'pvp_create', stake, ses);
        });
      };

      ArenaApp.searchPrivateRoom13 = async function() {
        const roomCode = document.getElementById('pvpRoomCodeInput13')?.value.trim() || '';
        if (roomCode.length !== 4) return this.toast('أدخل كود غرفة مكوّن من 4 أرقام.');
        const res = await this.api('/pvp/list', { roomCode });
        if (res && Array.isArray(res.matches) && res.matches.length > 0) {
          this.toast(`🔓 تم العثور على تحدٍ خاص بالكود ${roomCode}!`);
        } else {
          this.toast('لم يتم العثور على تحدٍ خاص نشط بهذا الكود.');
        }
      };

      ArenaApp.loadBountyLeaders13 = async function() {
        const el = document.getElementById('pvpBountyLeaders13');
        if (!el) return;
        const res = await this.api('/pvp/bounty-leaders');
        if (res && Array.isArray(res.leaders) && res.leaders.length > 0) {
          el.innerHTML = `<div style="color:#fde047;font-weight:900;margin-bottom:4px;">🏅 أكبر صيّادي الجوائز والجماجم</div>` +
            res.leaders.map((l, i) => `<div class="stat-row"><span>#${i + 1} ${l.creatorName}</span><span>💀 ${l.defensesCount} • 🎯 +${l.bountyPts}</span></div>`).join('');
        }
      };

      // 5. Live Combo Meter during gameplay + Quick Reactions & Feedback Pulse on Result screen
      if (window.MoaathTowerEngine && window.MoaathTowerEngine.TowerEngine) {
        const TEProto = window.MoaathTowerEngine.TowerEngine.prototype;
        const origStart13 = TEProto.start;
        const origEmit13 = TEProto._emit;
        const origFinish13 = TEProto._finishGame;

        TEProto.start = function(...args) {
          const r = origStart13.apply(this, args);
          let cm = document.getElementById('comboMeter13');
          if (!cm) {
            cm = document.createElement('div');
            cm.id = 'comboMeter13';
            cm.className = 'combo-meter-pill hidden';
            document.body.appendChild(cm);
          }
          cm.classList.add('hidden');
          return r;
        };

        TEProto._emit = function(ev, payload) {
          const r = origEmit13.apply(this, arguments);
          const cm = document.getElementById('comboMeter13');
          if (ev === 'move' && payload && payload.totals) {
            const c = Number(payload.totals.maxCombo || 1);
            const st = getP13State();
            if (c > st.stats.bestCombo) { st.stats.bestCombo = c; saveP13State(st); }
            if (c >= 2 && cm) {
              cm.textContent = `🔥 كومبو ×${c}`;
              cm.classList.remove('hidden');
              if (typeof MythicFX !== 'undefined' && MythicFX.playCombo) MythicFX.playCombo(c);
            }
          } else if (ev === 'bossDecision' || ev === 'gameOver') {
            if (cm) cm.classList.add('hidden');
            if (ev === 'bossDecision') {
              const st = getP13State();
              st.stats.totalBosses += 1;
              saveP13State(st);
            }
          }
          return r;
        };

        TEProto._finishGame = function(...args) {
          document.getElementById('comboMeter13')?.remove();
          const st = getP13State();
          st.stats.totalRounds += 1;
          if (this.score > st.stats.bestScore) st.stats.bestScore = this.score;
          saveP13State(st);
          return origFinish13.apply(this, args);
        };
      }

      // Add quick reactions & one-tap feedback pulse on resultOverlay
      const resOv = document.getElementById('resultOverlay');
      if (resOv) {
        const obs13 = new MutationObserver(() => {
          if (resOv.classList.contains('hidden') || document.getElementById('p13ResultExtras')) return;
          const extras = document.createElement('div');
          extras.id = 'p13ResultExtras';
          extras.style.cssText = 'max-width:300px;width:100%;margin-top:8px;';
          extras.innerHTML = `
            <div class="pvp-react-row">
              <button type="button" class="pvp-react-btn" onclick="ArenaApp.toast('👏 رد فعل: كفو!')">👏 كفو</button>
              <button type="button" class="pvp-react-btn" onclick="ArenaApp.toast('🔥 رد فعل: نار!')">🔥 نار</button>
              <button type="button" class="pvp-react-btn" onclick="ArenaApp.toast('😂 رد فعل: قريب جداً!')">😂 قريب</button>
            </div>
            <div style="display:flex;justify-content:center;align-items:center;gap:8px;margin-top:6px;">
              <span style="font-size:0.72rem;color:#94a3b8;">تقييم الجولة:</span>
              <button type="button" class="fb-pulse-btn" onclick="ArenaApp.toast('شكراً لتقييمك 😍!')">😍</button>
              <button type="button" class="fb-pulse-btn" onclick="ArenaApp.toast('شكراً لتقييمك 👍!')">👍</button>
              <button type="button" class="fb-pulse-btn" onclick="ArenaApp.toast('سنسعى لتحسين تجربتك باستمرار!')">😐</button>
            </div>
          `;
          const closeBtn = resOv.querySelector('button[onclick*="closeResult"]');
          if (closeBtn) closeBtn.parentElement.insertBefore(extras, closeBtn);
        });
        obs13.observe(resOv, { attributes: true, attributeFilter: ['class'] });
      }

      const origSync13 = ArenaApp.syncProfile.bind(ArenaApp);
      ArenaApp.syncProfile = async function(...args) {
        const res = await origSync13(...args);
        if (this.profile) this.renderRetentionBars13();
        return res;
      };
    })();

  
    // ========================================================================
    // المرحلة 14: واجهة مبسّطة تدريجياً للمبتدئين (Beginner-Friendly Mode)
    // ========================================================================
    (function extendArenaAppPhase14() {
      if (typeof ArenaApp === 'undefined') return;
      const BEG_KEY = 'moaath_beginner_ui_mode_v1';

      function isBeginnerAuto() {
        const saved = localStorage.getItem(BEG_KEY);
        if (saved === '0') return false;
        if (saved === '1') return true;
        const p = ArenaApp.profile || {};
        const rounds = Number(p.totalRoundsPlayed || p.wins || 0);
        return rounds < 3;
      }

      ArenaApp.toggleBeginnerMode = function(forceVal = null) {
        const next = forceVal !== null ? Boolean(forceVal) : !document.body.classList.contains('beginner-ui');
        localStorage.setItem(BEG_KEY, next ? '1' : '0');
        this.applyBeginnerMode();
        this.toast(next ? '🌱 تم تفعيل الواجهة المبسّطة للمبتدئين' : '⚡ تم عرض جميع الأدوات المتقدمة');
      };

      ArenaApp.applyBeginnerMode = function() {
        const active = isBeginnerAuto();
        document.body.classList.toggle('beginner-ui', active);
        const homeTab = document.getElementById('tab-home');
        if (homeTab && !document.getElementById('begModeBar14')) {
          const bar = document.createElement('div');
          bar.id = 'begModeBar14';
          bar.className = 'beg-mode-bar';
          homeTab.insertBefore(bar, homeTab.firstChild);
        }
        const bar = document.getElementById('begModeBar14');
        if (bar) {
          bar.innerHTML = active
            ? `<span>🌱 وضع المبتدئ: ركّز على اللعب الآن فقط</span><button type="button" class="beg-switch-btn" onclick="ArenaApp.toggleBeginnerMode(false)">عرض الكل ▾</button>`
            : `<span>⚡ الوضع الكامل: كل الأدوات والإحصائيات ظاهرة</span><button type="button" class="beg-switch-btn" onclick="ArenaApp.toggleBeginnerMode(true)">تبسيط للمبتدئ</button>`;
        }

        // Simplify inside gameplay when beginner mode is active
        const cm = document.getElementById('comboMeter13');
        if (active && cm) cm.classList.add('hidden');
      };

      const origSync14 = ArenaApp.syncProfile.bind(ArenaApp);
      ArenaApp.syncProfile = async function(...args) {
        const res = await origSync14(...args);
        this.applyBeginnerMode();
        return res;
      };
    })();

  
    // === Phase 15: Guaranteed Visible Beginner / Full Mode Toggle Bar ===
    (function ensureBeginnerBarVisible15() {
      if (typeof ArenaApp === 'undefined') return;
      const BEG_KEY = 'moaath_beginner_ui_mode_v1';

      function computeBegActive() {
        const saved = localStorage.getItem(BEG_KEY);
        if (saved === '0') return false;
        if (saved === '1') return true;
        const p = ArenaApp.profile || {};
        const rounds = Number(p.totalRoundsPlayed || p.wins || 0);
        return rounds < 3;
      }

      ArenaApp.applyBeginnerMode = function() {
        const active = computeBegActive();
        document.body.classList.toggle('beginner-ui', active);
        const lbl = document.getElementById('begModeLabel15');
        const btn = document.getElementById('begModeBtn15');
        if (lbl) {
          lbl.textContent = active
            ? '🌱 وضع المبتدئ: ركّز على اللعب الآن فقط'
            : '⚡ الوضع الكامل: كل الأدوات والإحصائيات ظاهرة';
        }
        if (btn) {
          btn.textContent = active ? 'عرض الكل ▾' : 'تبسيط للمبتدئ';
        }
        const cm = document.getElementById('comboMeter13');
        if (active && cm) cm.classList.add('hidden');
      };

      ArenaApp.toggleBeginnerMode = function(forceVal = null) {
        const next = forceVal !== null ? Boolean(forceVal) : !document.body.classList.contains('beginner-ui');
        localStorage.setItem(BEG_KEY, next ? '1' : '0');
        this.applyBeginnerMode();
        this.toast(next ? '🌱 تم تفعيل الواجهة المبسّطة للمبتدئين' : '⚡ تم عرض جميع الأدوات المتقدمة');
      };

      const origInit15 = ArenaApp.init.bind(ArenaApp);
      ArenaApp.init = function(...args) {
        const r = origInit15(...args);
        this.applyBeginnerMode();
        return r;
      };

      const origSync15 = ArenaApp.syncProfile.bind(ArenaApp);
      ArenaApp.syncProfile = async function(...args) {
        const res = await origSync15(...args);
        this.applyBeginnerMode();
        return res;
      };
    })();

  
    // === Phase 16: Compact Header Toggle (Simple / Full UI) + Hide Empty Tool Card in Simple UI ===
    (function refineSimpleUiPhase16() {
      if (typeof ArenaApp === 'undefined') return;
      const BEG_KEY = 'moaath_beginner_ui_mode_v1';

      function computeSimpleActive() {
        const saved = localStorage.getItem(BEG_KEY);
        if (saved === '0') return false;
        if (saved === '1') return true;
        const p = ArenaApp.profile || {};
        const rounds = Number(p.totalRoundsPlayed || p.wins || 0);
        return rounds < 3;
      }

      ArenaApp.applyBeginnerMode = function() {
        const active = computeSimpleActive();
        document.body.classList.toggle('beginner-ui', active);

        // Remove legacy standalone bar if created
        document.getElementById('begModeBar14')?.remove();

        // Update compact button in #workspaceBar
        const btn = document.getElementById('uiModeToggleBtn16');
        if (btn) {
          btn.textContent = active ? '✨ بسيطة' : '⚡ كاملة';
          btn.title = active ? 'التبديل إلى الوضع الكامل' : 'التبديل إلى الواجهة البسيطة';
          btn.style.borderColor = active ? '#4ade80' : 'rgba(212,175,55,0.45)';
          btn.style.color = active ? '#86efac' : '#fde047';
        }

        // Hide tactical tool card in Simple UI when player has 0 tactical tools and 0 passes
        const toolCard = document.getElementById('tacticalToolCard16');
        if (toolCard) {
          const inv = (this.profile && this.profile.inventory) || {};
          const ownedToolsCount = ['tower_bomb', 'tower_row', 'tower_wildcard', 'double_xp', 'arena_pass']
            .reduce((sum, id) => sum + Number(inv[id] || 0), 0);
          toolCard.classList.toggle('hidden', active && ownedToolsCount === 0);
        }

        const cm = document.getElementById('comboMeter13');
        if (active && cm) cm.classList.add('hidden');
      };

      ArenaApp.toggleBeginnerMode = function(forceVal = null) {
        const next = forceVal !== null ? Boolean(forceVal) : !document.body.classList.contains('beginner-ui');
        localStorage.setItem(BEG_KEY, next ? '1' : '0');
        this.applyBeginnerMode();
        this.toast(next ? '✨ تم تفعيل الواجهة البسيطة' : '⚡ تم تفعيل الوضع الكامل');
      };
    })();

  
    // ========================================================================
    // المرحلة 17: تمرير التعزيز الديناميكي + شارة التعزيز الحيّة + إشعار حارس العرش المطلق + توحيد شاشة الانسحاب
    // ========================================================================
    (function extendArenaAppPhase17() {
      if (typeof ArenaApp === 'undefined') return;

      // 1. Pass dynamicBoostPct into TowerUI.launch
      const origLaunch17 = ArenaApp.launchGame.bind(ArenaApp);
      ArenaApp.launchGame = async function(gameId, mode, stakePts, session) {
        if (gameId === 'tower_match' && window.MoaathTowerUI && !this._p17Wrapped) {
          this._p17Wrapped = true;
          const origTL = window.MoaathTowerUI.launch.bind(window.MoaathTowerUI);
          window.MoaathTowerUI.launch = (opts = {}) => {
            const boost = Number((this._activeSession17 && this._activeSession17.dynamicBoostPct) || 0);
            return origTL({ ...opts, dynamicBoostPct: opts.mode === 'pvp' ? 0 : boost });
          };
        }
        this._activeSession17 = session || null;
        return origLaunch17(gameId, mode, stakePts, session);
      };

      // 2. Display Live Dynamic Boost Pill inside Record Room
      const origSync17 = ArenaApp.syncProfile.bind(ArenaApp);
      ArenaApp.syncProfile = async function(...args) {
        const res = await origSync17(...args);
        if (!this.profile) return res;
        const boostPct = Number(this.profile.economy?.recordDynamicBoostPct || 0);
        const tc = document.querySelector('#tab-home .hero-game-card.tower');
        let pill = document.getElementById('dynBoostPill17');
        if (tc && boostPct > 0) {
          if (!pill) {
            pill = document.createElement('div');
            pill.id = 'dynBoostPill17';
            pill.className = 'dyn-boost-pill17';
            const btnRow = tc.querySelector('div[style*="grid-template-columns"]');
            if (btnRow) tc.insertBefore(pill, btnRow);
            else tc.appendChild(pill);
          }
          pill.textContent = `⚡ تعزيز الساحة الحالي: +${boostPct}% قوة وهجوم بسبب ارتفاع الجائزة!`;
        } else if (pill) {
          pill.remove();
        }
        return res;
      };

      // 3. Dramatic alert when Absolute Throne Guardian appears
      if (window.MoaathTowerEngine && window.MoaathTowerEngine.TowerEngine) {
        const TEProto = window.MoaathTowerEngine.TowerEngine.prototype;
        const origEmit17 = TEProto._emit;
        TEProto._emit = function(ev, payload) {
          const r = origEmit17.apply(this, arguments);
          if (ev === 'ceilingGuardian') {
            ArenaApp.toast('👑 ظهر «حارس العرش المطلق»! يمنع تمديد الوقت ويحمي الرقم القياسي — انسحب بأمان أو قاتل!');
            if (typeof MythicFX !== 'undefined' && MythicFX.playRevengeClash) MythicFX.playRevengeClash();
          }
          return r;
        };
      }
    })();

  
    // ========================================================================
    // المرحلة 18: اختصار خطوات الدخول + عدّ تنازلي 3 ثوانٍ + زر «العب فوراً» + التجهيز التلقائي للأداة
    // ========================================================================
    (function extendArenaAppPhase18() {
      if (typeof ArenaApp === 'undefined') return;

      const LAST_MODE_KEY = 'moaath_last_play_mode_v18';
      const LAST_STAKE_KEY = 'moaath_last_pvp_stake_v18';
      const LAST_ITEM_KEY = 'moaath_last_used_item_v18';

      // 1. 3-second countdown with pre-fetch at second 2
      ArenaApp.startFlow = function(gameId, mode, stakePts, pvpMatchId = null) {
        this.lastSessionCtx = { gameId, mode, stakePts, pvpMatchId };
        try { localStorage.setItem(LAST_MODE_KEY, mode === 'weekly' ? 'weekly' : 'record'); } catch (_) {}

        const useItem = document.getElementById('tacticalItemSelect')?.value || null;
        if (useItem) {
          try { localStorage.setItem(LAST_ITEM_KEY, useItem); } catch (_) {}
        }
        const usePass = mode === 'record' && document.getElementById('usePassCheckbox')?.checked;
        if (this.profile && window.ArenaVoice) window.ArenaVoice.speak(this.profile.activeCharacterId, 'start');

        let sec = 3;
        let cancelled = false;
        let prefetchedPromise = null;
        const idempotencyKey = `run_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

        const overlay = document.getElementById('countdownOverlay');
        const numEl = document.getElementById('countdownNumber');
        const cancelBtn = document.getElementById('cancelMatchBtn');
        numEl.innerHTML = sec;
        cancelBtn.classList.remove('hidden');
        overlay.classList.remove('hidden');

        this._cancelCb18 = () => { cancelled = true; };

        const fireStartRequest = () => {
          let endpoint = '/session/start';
          let payload = { gameId, mode, stakePts, useItem, usePass, idempotencyKey };
          if (mode === 'pvp_create') { endpoint = '/pvp/create'; payload = { gameId, stakePts, useItem, idempotencyKey }; }
          if (mode === 'pvp_join') { endpoint = '/pvp/join'; payload = { matchId: pvpMatchId, useItem, idempotencyKey }; }
          return this.api(endpoint, payload);
        };

        // v93: منع أي نافذة نتيجة قديمة من الظهور فوق الجولة الجديدة + نغمة عدّاد تصاعدية (3-2-1-انطلق)
        this._roundSeq93 = (this._roundSeq93 || 0) + 1;
        document.getElementById('resultOverlay')?.classList.add('hidden');

        const playCdBeep93 = (freq, dur = 0.09) => {
          try {
            if ((window.MythicFX && window.MythicFX.muted) || localStorage.getItem('moaath_audio_muted') === '1') return;
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            if (!this._cdAudioCtx93) this._cdAudioCtx93 = new Ctx();
            if (this._cdAudioCtx93.state === 'suspended') this._cdAudioCtx93.resume().catch(() => {});
            const osc = this._cdAudioCtx93.createOscillator();
            const g = this._cdAudioCtx93.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, this._cdAudioCtx93.currentTime);
            g.gain.setValueAtTime(0.12, this._cdAudioCtx93.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, this._cdAudioCtx93.currentTime + dur);
            osc.connect(g); g.connect(this._cdAudioCtx93.destination);
            osc.start(); osc.stop(this._cdAudioCtx93.currentTime + dur + 0.02);
          } catch (_) {}
        };
        playCdBeep93(520, 0.08);

        const statusPill85 = document.getElementById('fcd85StatusPill');
        if (statusPill85) { statusPill85.textContent = 'استعد لدخول الساحة...'; statusPill85.classList.remove('is-loading'); }

        // تهيئة الجلسة بالتوازي عند الثانية 2 مع إخفاء التراجع وإيقاع أسرع (820ms)
        clearInterval(this.countdownTimer);
        this.countdownTimer = setInterval(async () => {
          if (cancelled) { clearInterval(this.countdownTimer); return; }
          sec--;
          if (sec === 2 && !prefetchedPromise) {
            cancelBtn.classList.add('hidden');
            if (statusPill85) { statusPill85.textContent = '⚡ جاري تأمين الجلسة بالتوازي...'; statusPill85.classList.add('is-loading'); }
            prefetchedPromise = fireStartRequest();
          }
          if (sec <= 1) cancelBtn.classList.add('hidden');
          if (sec > 0) {
            numEl.textContent = sec;
            playCdBeep93(sec === 2 ? 640 : 780, 0.09);
          } else {
            clearInterval(this.countdownTimer);
            cancelBtn.classList.add('hidden');
            numEl.textContent = '🚀';
            playCdBeep93(1040, 0.16);
            if (statusPill85) { statusPill85.textContent = '⚡ انطلق! فتح البرج الآن...'; statusPill85.classList.add('is-loading'); }
            const session = await (prefetchedPromise || fireStartRequest());
            if (statusPill85) statusPill85.classList.remove('is-loading');
            overlay.classList.add('hidden');
            if (!cancelled && session && session.sessionId) {
              this.launchGame(gameId, mode, stakePts, session);
            }
          }
        }, 820);
      };

      const origCancel18 = ArenaApp.cancelCountdown.bind(ArenaApp);
      ArenaApp.cancelCountdown = function() {
        if (this._cancelCb18) this._cancelCb18();
        origCancel18();
      };

      // 2. Auto-Re-Equip last used tactical item on quickRematch if still available
      const origQuickRematch18 = ArenaApp.quickRematch ? ArenaApp.quickRematch.bind(ArenaApp) : null;
      ArenaApp.quickRematch = function() {
        const lastItem = localStorage.getItem(LAST_ITEM_KEY) || '';
        const qty = Number((this.profile && this.profile.inventory && this.profile.inventory[lastItem]) || 0);
        const sel = document.getElementById('tacticalItemSelect');
        if (lastItem && qty > 0 && sel) {
          sel.value = lastItem;
          if (typeof this.renderQuickToolStrip === 'function') this.renderQuickToolStrip();
        }
        if (origQuickRematch18) return origQuickRematch18();
      };

      // 3. One-tap «⚡ العب فوراً» button + remember last PvP stake + preload Tower assets
      ArenaApp.quickPlayNow18 = function() {
        const lastMode = localStorage.getItem(LAST_MODE_KEY) || 'record';
        if (lastMode === 'weekly') this.startWeeklyFlow('tower_match');
        else this.startRecordFlow('tower_match');
      };

      ArenaApp._preloadTowerAssets18 = function() {
        if (this._assetsPreloaded18) return;
        this._assetsPreloaded18 = true;
        const urls = [
          './assets/tower_match/boss_5_frost.png',
          './assets/tower_match/boss_6_shadow.png',
          './assets/tower_match/perks/perk_sword.png',
          './assets/tower_match/perks/perk_clock.png',
          './assets/tower_match/perks/perk_skill.png'
        ];
        urls.forEach((u) => { const im = new Image(); im.src = u; });
      };

      const origSync18 = ArenaApp.syncProfile.bind(ArenaApp);
      let directTowerEntered18 = false;
      ArenaApp.syncProfile = async function(...args) {
        const res = await origSync18(...args);
        if (!this.profile) return res;

        this._preloadTowerAssets18();

        // Restore last PvP stake input
        const pvpInp = document.getElementById('pvpStakeInput');
        if (pvpInp && !pvpInp._p18Bound) {
          pvpInp._p18Bound = true;
          const savedStake = Number(localStorage.getItem(LAST_STAKE_KEY) || 0);
          if (savedStake >= 10) pvpInp.value = savedStake;
          pvpInp.addEventListener('change', () => {
            const v = Number(pvpInp.value || 0);
            if (v >= 10) localStorage.setItem(LAST_STAKE_KEY, String(v));
          });
        }

        // Add one-tap «⚡ العب فوراً» bar at top of Tower Home tab
        const homeTab = document.getElementById('tab-home');
        if (homeTab && !document.getElementById('quickPlayBar18')) {
          const bar = document.createElement('div');
          bar.id = 'quickPlayBar18';
          bar.className = 'quick-play-bar18';
          const preferred = (localStorage.getItem(LAST_MODE_KEY) === 'weekly') ? '🏆 العب الأسبوعية فوراً' : '⚡ العب كسر الرقم فوراً';
          bar.innerHTML = `<button type="button" class="btn btn-gold quick-play-fab18" onclick="ArenaApp.quickPlayNow18()">${preferred}</button>`;
          const compBar = homeTab.querySelector('.companion-bar');
          if (compBar) homeTab.insertBefore(bar, compBar);
          else homeTab.insertBefore(bar, homeTab.firstChild);
        }

        // Direct entry into Tower workspace on first sync for returning players
        if (!directTowerEntered18) {
          directTowerEntered18 = true;
          this.enterTowerWorkspace('home');
        }
        return res;
      };
    })();

  
    // ========================================================================
    // المرحلة 19: وضوح قطع اللعبة، تباين الألوان والأشكال، ومنع تداخل أرقام الضرر مع الزعيم
    // ========================================================================
    (function extendArenaAppPhase19() {
      if (typeof ArenaApp === 'undefined') return;

      // 1. Reposition floating damage/combo elements that spawn near the top/boss into the board zone
      function sanitizeFloatingNodes19() {
        const nodes = document.querySelectorAll('div, span');
        nodes.forEach((el) => {
          if (el.id && (el.id.includes('boss') || el.id.includes('Boss') || el.id.includes('hud') || el.id.includes('Hud'))) return;
          const st = el.style;
          if (!st || st.position !== 'fixed' && st.position !== 'absolute') return;
          const txt = (el.textContent || '').trim();
          if (!txt || txt.length > 26) return;
          const isDmgOrCombo = /^[-+]?\d+|×\d+|CRIT|STUN|كومبو|ضرر/i.test(txt);
          if (isDmgOrCombo) {
            const topPx = parseFloat(st.top || '0');
            if (st.top && st.top.includes('%')) {
              const pct = parseFloat(st.top);
              if (pct < 45) st.top = '56%';
            } else if (topPx > 0 && topPx < 250) {
              st.top = '56%';
            }
            st.zIndex = '960';
            st.pointerEvents = 'none';
          }
        });
      }

      // 2. Canvas visual clarity enhancer for Tower Match board & boss bar
      if (window.MoaathTowerEngine && window.MoaathTowerEngine.TowerEngine) {
        const TEProto = window.MoaathTowerEngine.TowerEngine.prototype;
        const origEmit19 = TEProto._emit;
        TEProto._emit = function(ev, payload) {
          const r = origEmit19.apply(this, arguments);
          if (ev === 'move' || ev === 'skillUsed' || ev === 'tick') {
            sanitizeFloatingNodes19();
          }
          if (ev === 'tick' && payload && Number(payload.timeLeftSec) <= 10 && Number(payload.timeLeftSec) > 0) {
            const hudTip = document.getElementById('tm10BossTip');
            if (hudTip && !hudTip.classList.contains('hidden')) {
              hudTip.classList.add('urgency-pulse');
            }
          }
          return r;
        };
      }

      // 3. Periodically guard against boss-area floating text overlap during active gameplay
      setInterval(() => {
        if (document.body.classList.contains('lite-fx')) return;
        sanitizeFloatingNodes19();
      }, 350);
    })();

  
    // ========================================================================
    // المرحلة 20: مؤثرات الضربات الحسية (انفجارات موضعية + ليزر + اهتزاز + تباطؤ قاضٍ + نغمات كومبو)
    // ========================================================================
    (function extendArenaAppPhase20() {
      if (typeof ArenaApp === 'undefined') return;

      const JuiceVFX = {
        canvas: null,
        ctx: null,
        particles: [],
        beams: [],
        rings: [],
        rafId: null,

        ensureCanvas() {
          const tOv92 = document.getElementById('moaathTowerOverlay');
          if (document.body.classList.contains('lite-fx') || (tOv92 && tOv92.style.display !== 'none')) return null;
          if (!this.canvas) {
            const c = document.createElement('canvas');
            c.id = 'juiceCanvas20';
            document.body.appendChild(c);
            this.canvas = c;
            this.ctx = c.getContext('2d');
          }
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const w = window.innerWidth;
          const h = window.innerHeight;
          if (this.canvas.width !== Math.floor(w * dpr) || this.canvas.height !== Math.floor(h * dpr)) {
            this.canvas.width = Math.floor(w * dpr);
            this.canvas.height = Math.floor(h * dpr);
            this.canvas.style.width = w + 'px';
            this.canvas.style.height = h + 'px';
            this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          }
          return this.ctx;
        },

        getCharElementTheme(charId) {
          const cid = String(charId || 'buddy');
          const themes = {
            coach_sakhr:    { elem: 'fire',      isVip: true,  primary: '#f97316', secondary: '#ef4444', core: '#fef08a', name: 'ناري حارق' },
            grand_chef:     { elem: 'fire',      isVip: true,  primary: '#fb923c', secondary: '#dc2626', core: '#fde047', name: 'ناري حارق' },
            princess_layla: { elem: 'frost',     isVip: true,  primary: '#38bdf8', secondary: '#a5f3fc', core: '#ffffff', name: 'جليدي كريستالي' },
            anime_ritaj:    { elem: 'frost',     isVip: true,  primary: '#7dd3fc', secondary: '#bae6fd', core: '#ffffff', name: 'جليدي كريستالي' },
            anime_ryu:      { elem: 'shadow',    isVip: true,  primary: '#9333ea', secondary: '#581c87', core: '#f43f5e', name: 'ظلامي' },
            butler_farid:   { elem: 'shadow',    isVip: true,  primary: '#7e22ce', secondary: '#3b0764', core: '#e879f9', name: 'ظلامي' },
            anime_zain:     { elem: 'lightning', isVip: true,  primary: '#facc15', secondary: '#38bdf8', core: '#ffffff', name: 'صاعق' },
            friend_fadi:    { elem: 'lightning', isVip: true,  primary: '#fde047', secondary: '#0ea5e9', core: '#ffffff', name: 'صاعق' },
            friend_saad:    { elem: 'cosmic',    isVip: true,  primary: '#facc15', secondary: '#c084fc', core: '#ffffff', name: 'كوني ملكي' }
          };
          if (themes[cid]) return themes[cid];
          const basicMap = {
            buddy:     { elem: 'basic', isVip: false, primary: '#facc15', secondary: '#38bdf8', core: '#ffffff' },
            lolo:      { elem: 'basic', isVip: false, primary: '#f472b6', secondary: '#fde047', core: '#ffffff' },
            noor:      { elem: 'basic', isVip: false, primary: '#38bdf8', secondary: '#fde047', core: '#ffffff' },
            chef:      { elem: 'basic', isVip: false, primary: '#fb923c', secondary: '#facc15', core: '#ffffff' },
            pastry:    { elem: 'basic', isVip: false, primary: '#fda4af', secondary: '#c084fc', core: '#ffffff' },
            athlete:   { elem: 'basic', isVip: false, primary: '#4ade80', secondary: '#38bdf8', core: '#ffffff' },
            sheikh:    { elem: 'basic', isVip: false, primary: '#d4af37', secondary: '#34d399', core: '#ffffff' },
            saver:     { elem: 'basic', isVip: false, primary: '#22c55e', secondary: '#fde047', core: '#ffffff' },
            homemaker: { elem: 'basic', isVip: false, primary: '#fbbf24', secondary: '#fb7185', core: '#ffffff' }
          };
          return basicMap[cid] || basicMap.buddy;
        },

        spawnBurst(x, y, color = '#fde047', count = 24) {
          if (!this.ensureCanvas()) return;
          const activeChar = (window.ArenaApp && ArenaApp.profile && ArenaApp.profile.activeCharacterId) || 'buddy';
          const th = this.getCharElementTheme(activeChar);
          const c1 = color === '#fde047' ? th.primary : color;
          const c2 = th.secondary || '#38bdf8';
          const cx = x || window.innerWidth * 0.5;
          const cy = y || window.innerHeight * 0.58;
          const mult = th.isVip ? 1.35 : 1.15;

          this.rings.push({ x: cx, y: cy, r: 12, maxR: Math.round(185 * mult), color: c1, alpha: 0.95 });
          if (th.isVip) {
            this.rings.push({ x: cx, y: cy, r: 6, maxR: Math.round(230 * mult), color: c2, alpha: 0.85 });
          }

          const total = Math.round(count * mult);
          for (let i = 0; i < total; i++) {
            const ang = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.3;
            const spd = (1.6 + Math.random() * 4.2) * (th.elem === 'lightning' ? 1.25 : 0.85);
            this.particles.push({
              x: cx, y: cy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - (th.elem === 'fire' ? 1.8 : 0.8),
              size: (10 + Math.random() * 9) * mult,
              color: i % 2 === 0 ? c1 : (i % 4 === 0 ? th.core : c2),
              alpha: 1,
              decay: 0.0065 + Math.random() * 0.0045
            });
          }
          this.startLoop();
        },

        spawnLaser(y, color = '#38bdf8') {
          if (!this.ensureCanvas()) return;
          const activeChar = (window.ArenaApp && ArenaApp.profile && ArenaApp.profile.activeCharacterId) || 'buddy';
          const th = this.getCharElementTheme(activeChar);
          const ly = y || window.innerHeight * 0.58;
          const beamColor = color === '#38bdf8' ? th.primary : color;
          const beamWidth = th.isVip ? 42 : 30;
          this.beams.push({
            y: ly,
            color: beamColor,
            secondary: th.secondary,
            elem: th.elem,
            isVip: th.isVip,
            alpha: 1,
            width: beamWidth
          });
          this.startLoop();
        },

        triggerFinisherSlowMo() {
          // v94 fix: عدم تطبيق filter/transform على document.body حتى لا تنكشف خلفية اللوبي وراء البرج!
          if (document.body.classList.contains('lite-fx')) return;
          const tOv = document.getElementById('moaathTowerOverlay');
          if (tOv && tOv.style.display && tOv.style.display !== 'none') return;
          this.spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.32, '#facc15', 32);
        },

        triggerShake(hard = false) {
          // v94 fix: تفويض اهتزاز البرج إلى ArenaVfxPro81 (.tm-board-box) لمنع كسر position:fixed
          if (document.body.classList.contains('lite-fx')) return;
          if (navigator.vibrate) { try { navigator.vibrate(hard ? 42 : 16); } catch (_) {} }
          const tOv = document.getElementById('moaathTowerOverlay');
          if (tOv && tOv.style.display && tOv.style.display !== 'none') {
            if (window.ArenaVfxPro81 && typeof window.ArenaVfxPro81.shake === 'function') {
              window.ArenaVfxPro81.shake(hard ? 'lg' : 'sm');
            }
            return;
          }
        },

        startLoop() {
          if (this.rafId) return;
          const step = () => {
            const ctx = this.ensureCanvas();
            if (!ctx) { this.rafId = null; return; }
            const w = window.innerWidth;
            const h = window.innerHeight;
            ctx.clearRect(0, 0, w, h);

            for (let i = this.rings.length - 1; i >= 0; i--) {
              const rg = this.rings[i];
              rg.r += (rg.maxR - rg.r) * 0.22;
              rg.alpha -= 0.012;
              if (rg.alpha <= 0.02) { this.rings.splice(i, 1); continue; }
              ctx.save();
              ctx.globalAlpha = Math.max(0, rg.alpha * 0.65);
              ctx.strokeStyle = rg.color;
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }

            for (let i = this.beams.length - 1; i >= 0; i--) {
              const bm = this.beams[i];
              bm.alpha -= 0.014;
              if (bm.alpha <= 0.02) { this.beams.splice(i, 1); continue; }
              ctx.save();
              ctx.globalAlpha = Math.max(0, bm.alpha);
              const grad = ctx.createLinearGradient(0, bm.y, w, bm.y);
              grad.addColorStop(0, 'transparent');
              grad.addColorStop(0.5, bm.color);
              grad.addColorStop(1, 'transparent');
              ctx.fillStyle = grad;
              ctx.fillRect(0, bm.y - bm.width * 0.5, w, bm.width);
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, bm.y - 2, w, 4);
              ctx.restore();
            }

            for (let i = this.particles.length - 1; i >= 0; i--) {
              const pt = this.particles[i];
              pt.x += pt.vx;
              pt.y += pt.vy;
              pt.vy += 0.22;
              pt.alpha -= pt.decay;
              if (pt.alpha <= 0.02) { this.particles.splice(i, 1); continue; }
              ctx.save();
              ctx.globalAlpha = Math.max(0, pt.alpha * 0.55);
              ctx.fillStyle = pt.color;
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }

            if (this.particles.length > 0 || this.beams.length > 0 || this.rings.length > 0) {
              this.rafId = requestAnimationFrame(step);
            } else {
              ctx.clearRect(0, 0, w, h);
              this.rafId = null;
            }
          };
          this.rafId = requestAnimationFrame(step);
        }
      };

      // Musical pentatonic pitch-shifted combo audio
      if (typeof MythicFX !== 'undefined') {
        const PENTA = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51];
        MythicFX.playCombo = function(combo) {
          const idx = Math.max(0, Math.min(PENTA.length - 1, Number(combo || 1) - 1));
          const freq = PENTA[idx];
          this.tone(freq, 0.15, 'triangle', 0.14, 0);
          this.tone(freq * 1.5, 0.14, 'sine', 0.08, 0.045);
        };
        MythicFX.playLaserZap = function() {
          this.tone(880, 0.09, 'sawtooth', 0.11, 0);
          this.tone(440, 0.14, 'triangle', 0.12, 0.05);
        };
        MythicFX.playBossFinisher = function() {
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.16, i * 0.055));
        };
      }

      // Hook into TowerEngine events for rich localized VFX & SFX
      if (window.MoaathTowerEngine && window.MoaathTowerEngine.TowerEngine) {
        const TEProto = window.MoaathTowerEngine.TowerEngine.prototype;
        const origEmit20 = TEProto._emit;
        TEProto._emit = function(ev, payload) {
          const r = origEmit20.apply(this, arguments);
          const cx = window.innerWidth * 0.5;
          const cy = window.innerHeight * 0.58;

          if (ev === 'move' && payload) {
            const combo = Number(payload.totals?.maxCombo || 1);
            const specials = Number(payload.totals?.specialsTriggered || 0);
            if (combo >= 2 && typeof MythicFX !== 'undefined' && MythicFX.playCombo) {
              MythicFX.playCombo(combo);
            }
            if (specials > 0 || payload.wildcardSpawned) {
              JuiceVFX.spawnBurst(cx, cy, payload.wildcardSpawned ? '#e879f9' : '#f97316', 24);
              JuiceVFX.spawnLaser(cy, '#38bdf8');
              JuiceVFX.triggerShake(true);
              if (typeof MythicFX !== 'undefined' && MythicFX.playLaserZap) MythicFX.playLaserZap();
            } else if (combo >= 3 || payload.isCrit || payload.bossStunned) {
              JuiceVFX.spawnBurst(cx, cy, payload.bossStunned ? '#fde047' : '#38bdf8', 16);
              JuiceVFX.triggerShake(false);
            }
          } else if (ev === 'skillUsed') {
            JuiceVFX.spawnLaser(cy, '#fde047');
            JuiceVFX.spawnBurst(cx, cy, '#38bdf8', 22);
            JuiceVFX.triggerShake(true);
            if (typeof MythicFX !== 'undefined' && MythicFX.playLaserZap) MythicFX.playLaserZap();
          } else if (ev === 'bossDecision') {
            JuiceVFX.triggerFinisherSlowMo();
            if (typeof MythicFX !== 'undefined' && MythicFX.playBossFinisher) MythicFX.playBossFinisher();
          } else if (ev === 'ceilingGuardian') {
            JuiceVFX.spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.3, '#f43f5e', 30);
            JuiceVFX.triggerShake(true);
          }
          return r;
        };
      }
    })();

  
    // ========================================================================
    // المرحلة 21: تلميح أول مطابقة + تدرّج العوائق + تنبيهات القرب من الهدف والرقم القياسي
    // ========================================================================
    (function extendArenaAppPhase21() {
      if (typeof ArenaApp === 'undefined') return;

      function showFirstMoveHint21() {
        if (localStorage.getItem('moaath_first_match_hint_seen_v21') === '1') return;
        let el = document.getElementById('firstMoveHint21');
        if (!el) {
          el = document.createElement('div');
          el.id = 'firstMoveHint21';
          el.className = 'hint-pulse-banner21';
          el.textContent = '✨ ابدأ بطابقتك الأولى: اسحب 3 قطع متشابهة أو أكثر لضرب الزعيم!';
          document.body.appendChild(el);
        }
        el.classList.remove('hidden');
      }

      function hideFirstMoveHint21() {
        localStorage.setItem('moaath_first_match_hint_seen_v21', '1');
        const el = document.getElementById('firstMoveHint21');
        if (el) el.remove();
      }

      if (window.MoaathTowerEngine && window.MoaathTowerEngine.TowerEngine) {
        const TEProto = window.MoaathTowerEngine.TowerEngine.prototype;
        const origStart21 = TEProto.start;
        const origEmit21 = TEProto._emit;
        const origFinish21 = TEProto._finishGame;

        TEProto.start = function(...args) {
          const r = origStart21.apply(this, args);
          if (this.floor === 1 && this.totalMoves === 0) showFirstMoveHint21();
          return r;
        };

        TEProto._emit = function(ev, payload) {
          const r = origEmit21.apply(this, arguments);
          if (ev === 'move') hideFirstMoveHint21();
          return r;
        };

        TEProto._finishGame = function(...args) {
          hideFirstMoveHint21();
          return origFinish21.apply(this, args);
        };
      }

      // Near-miss encouragement nudge inside Result Overlay when close to record or next rank
      const resOv21 = document.getElementById('resultOverlay');
      if (resOv21) {
        const obs21 = new MutationObserver(() => {
          if (resOv21.classList.contains('hidden')) {
            document.getElementById('nearMissBanner21')?.remove();
            return;
          }
          if (document.getElementById('nearMissBanner21')) return;
          const ctx = ArenaApp.lastSessionCtx || {};
          const curRec = Number(ArenaApp.profile?.records?.tower_match?.currentRecord || 0);
          const txtEl = document.getElementById('resultText');
          const lastScoreMatch = txtEl && (txtEl.textContent || '').match(/(\d+)/);
          const sc = lastScoreMatch ? Number(lastScoreMatch[1]) : 0;
          if (ctx.mode === 'record' && curRec > 0 && sc > 0 && sc < curRec) {
            const rem = curRec - sc + 1;
            if (rem <= Math.max(25, Math.ceil(curRec * 0.15))) {
              const b = document.createElement('div');
              b.id = 'nearMissBanner21';
              b.className = 'near-miss-card21';
              b.textContent = `🔥 كنت قريباً جداً! متبقي ${rem.toLocaleString('en-US')} نقطة فقط لكسر الرقم القياسي — جرّب محاولة أخرى!`;
              if (txtEl && txtEl.parentElement) txtEl.parentElement.insertBefore(b, txtEl.nextSibling);
            }
          }
        });
        obs21.observe(resOv21, { attributes: true, attributeFilter: ['class'] });
      }
    })();

  
    // ========================================================================
    // المرحلة 22 والأخيرة: سجل آخر 10 جولات + بطاقة نصر للمشاركة + دعم فني سريع
    // ========================================================================
    (function extendArenaAppPhase22() {
      if (typeof ArenaApp === 'undefined') return;
      const RECENT_ROUNDS_KEY = 'moaath_recent_10_rounds_v22';

      function getRecentRounds() {
        try { return JSON.parse(localStorage.getItem(RECENT_ROUNDS_KEY) || '[]'); } catch (_) { return []; }
      }
      function pushRecentRound(entry) {
        const list = getRecentRounds();
        list.unshift(entry);
        try { localStorage.setItem(RECENT_ROUNDS_KEY, JSON.stringify(list.slice(0, 10))); } catch (_) {}
      }

      // Record completed rounds into local recent-10 log
      const origApi22 = ArenaApp.api.bind(ArenaApp);
      ArenaApp.api = async function(path, body = {}) {
        const res = await origApi22(path, body);
        if (path === '/session/submit' && res && res.ok) {
          const ctx = this.lastSessionCtx || {};
          pushRecentRound({
            mode: ctx.mode === 'weekly' ? 'الأسبوعية' : (ctx.mode && ctx.mode.includes('pvp') ? 'PvP' : 'كسر الرقم'),
            score: Number(res.score || 0),
            rewardPts: Number(res.rewardPts || 0),
            won: Boolean(res.won),
            at: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
          });
        }
        return res;
      };

      // Render Recent 10 Rounds inside Stats Modal
      const origOpenStats22 = ArenaApp.openStatsModal13 ? ArenaApp.openStatsModal13.bind(ArenaApp) : null;
      if (origOpenStats22) {
        ArenaApp.openStatsModal13 = function() {
          origOpenStats22();
          const bodyEl = document.getElementById('afmBody');
          const rounds = getRecentRounds();
          if (bodyEl && rounds.length > 0 && !document.getElementById('recentRoundsBox22')) {
            const box = document.createElement('div');
            box.id = 'recentRoundsBox22';
            box.style.cssText = 'margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);text-align:right;';
            box.innerHTML = `<div style="font-size:0.76rem;color:#fde047;font-weight:900;margin-bottom:4px;">🕒 سجل آخر ${rounds.length} جولات</div>` +
              rounds.map((r) => `<div class="stat-row" style="font-size:0.72rem;"><span>${r.mode} (${r.at})</span><span><b>${r.score}</b> • <b style="color:${r.won ? '#4ade80' : '#cbd5e1'};">${r.won ? '+' + r.rewardPts + ' عملة' : 'محاولة'}</b></span></div>`).join('');
            bodyEl.appendChild(box);
          }
        };
      }

      // Add WhatsApp Support shortcut button
      const origSync22 = ArenaApp.syncProfile.bind(ArenaApp);
      ArenaApp.syncProfile = async function(...args) {
        const res = await origSync22(...args);
        if (this.profile && !document.getElementById('waSupportFab22')) {
          const btn = document.createElement('button');
          btn.id = 'waSupportFab22';
          btn.type = 'button';
          btn.className = 'support-fab22';
          btn.textContent = '💬 دعم واتساب';
          btn.onclick = () => {
            const wa = (this.profile?.economy?.adminWhatsApp) || '963965461504';
            const ph = this.profile?.phone || '';
            window.open(`https://wa.me/${wa}?text=${encodeURIComponent(`مرحباً فريق دعم أبراج السندان، حسابي: ${ph}`)}`, '_blank');
          };
          document.body.appendChild(btn);
        }
        return res;
      };
    })();

  
    // ========================================================================
    // المرحلة 23: إبطاء ووضوح الانفجار والليزر + ضبط دقات القلب + شريط الـ 7 أقسام + شعارات متصدر الأسبوع
    // ========================================================================
    (function extendArenaAppPhase23() {
      if (typeof ArenaApp === 'undefined') return;

      // 1. Support 7 tabs including 'record_room' seamlessly
      const origSwitch23 = ArenaApp.switchTab.bind(ArenaApp);
      ArenaApp.switchTab = function(tab) {
        const rr = document.getElementById('tab-record_room');
        if (rr) rr.classList.toggle('hidden', tab !== 'record_room');

        if (tab === 'record_room') {
          // v94: بطاقة كسر الرقم والأسبوعية مدمجة الآن مباشرة في أعلى الرئيسية
          origSwitch23('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        origSwitch23(tab);
      };

      ArenaApp.mountRecordRoom23 = function() {
        const towerCard = document.querySelector('#tab-home .hero-game-card.tower');
        if (!towerCard) return;
        towerCard.classList.remove('hidden');
        const wkBtn = towerCard.querySelector('.btn-blue');
        if (wkBtn) wkBtn.classList.remove('hidden');
      };

      // Hide #roomSwitchBar since navigation is now directly in the 7-item bottom dock
      const origSync23 = ArenaApp.syncProfile.bind(ArenaApp);
      ArenaApp.syncProfile = async function(...args) {
        const res = await origSync23(...args);
        document.getElementById('roomSwitchBar')?.remove();
        const activeTabBtn = document.querySelector('#bottomDock .dock-btn.active');
        if (activeTabBtn && activeTabBtn.dataset.tab === 'record_room') {
          this.mountRecordRoom23();
        }
        return res;
      };

      // 2. Add weekly rank badges ("متصدر الأسبوع #1", "وصيف الأسبوع #2"...) to Podium & Weekly table
      const origRenderPodium23 = ArenaApp.renderRoyalPodium.bind(ArenaApp);
      ArenaApp.renderRoyalPodium = function() {
        origRenderPodium23();
        const w = this.weeklyData && this.weeklyData[this.podiumGame];
        if (!w || !Array.isArray(w.top7)) return;
        const slots = document.querySelectorAll('#royalPodiumStage .podium-slot');
        const order = [1, 0, 2];
        slots.forEach((slotEl, sIdx) => {
          const rIdx = order[sIdx];
          const row = w.top7[rIdx];
          if (row && !slotEl.querySelector('.wk-rank-badge23')) {
            const badgeDiv = document.createElement('div');
            badgeDiv.className = 'wk-rank-badge23';
            badgeDiv.textContent = row.rankBadge || `#${row.rank}`;
            const prizeEl = slotEl.querySelector('.podium-prize');
            if (prizeEl) slotEl.insertBefore(badgeDiv, prizeEl);
          }
        });
      };

      // 3. Synchronized & non-overlapping heartbeat audio (once per 950ms only when timeWarning fires)
      if (typeof MythicFX !== 'undefined') {
        MythicFX._lastBeatAt = 0;
        MythicFX.playHeartbeat = function() {
          const now = Date.now();
          if (now - this._lastBeatAt < 950) return;
          this._lastBeatAt = now;
          this.tone(110, 0.11, 'sine', 0.12, 0);
          this.tone(92, 0.13, 'triangle', 0.1, 0.16);
        };
      }

      if (window.MoaathTowerEngine && window.MoaathTowerEngine.TowerEngine) {
        const TEProto = window.MoaathTowerEngine.TowerEngine.prototype;
        const origEmit23 = TEProto._emit;
        TEProto._emit = function(ev, payload) {
          const r = origEmit23.apply(this, arguments);
          if (ev === 'timeWarning' && typeof MythicFX !== 'undefined' && MythicFX.playHeartbeat) {
            MythicFX.playHeartbeat();
          }
          return r;
        };
      }

      // 4. Slower, bolder, more readable explosion & laser beams over the board
      setTimeout(() => {
        const jc = document.getElementById('juiceCanvas20');
        if (jc && jc.parentElement) {
          jc.style.zIndex = '99991';
        }
      }, 400);
    })();

  
    // ========================================================================
    // المرحلة 24: واجهة تبويب الأحداث الإدارية (صورة العلوية + شروط الفوز + المكافأة والعدّاد + المتصدرين)
    // ========================================================================
    (function extendArenaAppPhase24() {
      if (typeof ArenaApp === 'undefined') return;
      ArenaApp._evtCountdownId = null;

      const origSwitch24 = ArenaApp.switchTab.bind(ArenaApp);
      ArenaApp.switchTab = function(tab) {
        clearInterval(this._evtCountdownId);
        const evTab = document.getElementById('tab-events');
        if (evTab) evTab.classList.toggle('hidden', tab !== 'events');

        if (tab === 'events') {
          ['home', 'weekly', 'pvp', 'shop', 'profile', 'streak', 'record_room'].forEach((t) => {
            const el = document.getElementById(`tab-${t}`);
            if (el) el.classList.add('hidden');
          });
          document.querySelectorAll('.dock-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === 'events'));
          this.loadAdminEvent24();
          return;
        }
        origSwitch24(tab);
      };

      ArenaApp.loadAdminEvent24 = async function() {
        const box = document.getElementById('adminEventContainer24');
        if (!box) return;
        box.innerHTML = '<div style="padding:18px;text-align:center;color:#94a3b8;font-size:0.82rem;">⏳ جاري التحقق من أحداث التحدي النشطة...</div>';
        let res = null;
        try {
          res = await Promise.race([
            this.api('/event/status'),
            new Promise((r) => setTimeout(() => r(null), 8000))
          ]);
        } catch (_) { res = null; }
        if (!res || !res.event) {
          box.innerHTML = `
            <div style="padding:18px;text-align:center;">
              <div style="font-size:2rem;margin-bottom:6px;">📡</div>
              <h3 style="color:#fde047;margin:0 0 6px;">تعذر تحميل بيانات الحدث مؤقتاً</h3>
              <p style="font-size:0.76rem;color:#94a3b8;margin-bottom:10px;">تأكد من اتصال الإنترنت أو أعد المحاولة الآن.</p>
              <button type="button" class="btn btn-gold btn-sm" onclick="ArenaApp.loadAdminEvent24()">🔄 إعادة المحاولة</button>
            </div>
          `;
          return;
        }
        const ev = res.event;
        if (!ev.enabled || ev.lockedByAdmin || res.lockedByAdmin) {
          box.innerHTML = `
            <div style="padding:20px 14px;text-align:center;">
              <div style="font-size:2.3rem;margin-bottom:6px;">🔒</div>
              <h3 style="color:#fde047;margin:0 0 6px;">${ev.lockedByAdmin ? 'أحداث التحدي مغلقة مؤقتاً من الإدارة' : 'أحداث تحدي الإدارة مغلقة حالياً'}</h3>
              <p style="font-size:0.78rem;color:#94a3b8;margin-top:4px;line-height:1.6;">يتم فتح الأحداث الخاصة بالمناسبات والجوائز الثابتة بإعلان رسمي قريباً.</p>
            </div>
          `;
          return;
        }

        const leader = (ev.leaderboard && ev.leaderboard[0]) || null;
        const rowsHtml = (ev.leaderboard && ev.leaderboard.length > 0)
          ? ev.leaderboard.map((r) => `
              <div class="stat-row" style="padding:7px 8px;border-radius:10px;background:${r.isMe ? 'rgba(34,197,94,0.16)' : 'rgba(255,255,255,0.03)'};border:1px solid ${r.isMe ? '#22c55e' : 'rgba(255,255,255,0.06)'};">
                <span><b>#${r.rank}</b> ${r.displayName} ${r.rank === 1 ? '👑' : ''}</span>
                <b style="color:#fde047;">${Number(r.metricValue || 0).toLocaleString('en-US')}</b>
              </div>
            `).join('')
          : '<div style="font-size:0.78rem;color:#94a3b8;padding:10px;">كن أول من يسجل تقدماً في هذا الحدث!</div>';

        box.innerHTML = `
          <div style="text-align:right;">
            <img src="${ev.bannerUrl || './game_tower.png'}" class="evt-hero-banner24" alt="${ev.title}" onerror="this.src='./game_tower.png'" />
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <h3 style="color:#fde047;margin:0;font-size:1.05rem;">🎪 حدث #${ev.eventNumber}: ${ev.title}</h3>
              <span class="orient-badge" style="margin:0;">🎯 ${({'highest_score':'أعلى نتيجة','cumulative_score':'مجموع نقاط تراكمي','pvp_wins':'انتصارات PvP','bosses_defeated':'زعماء مهزومون','highest_floor':'أعلى طابق','max_combo':'أعلى كومبو','total_floors':'طوابق مكتملة','pvp_win_streak':'سلسلة انتصارات PvP','records_broken':'كسر أرقام قياسية','rounds_played':'أكثر مشاركة'})[ev.kind] || 'شرط الحدث'}</span>
            </div>

            <div class="evt-reward-showcase24">
              <div style="font-size:0.74rem;color:#fef08a;font-weight:800;">🎁 المكافأة الكبرى الثابتة للحدث</div>
              <div style="font-size:1.35rem;font-weight:900;color:#4ade80;margin:3px 0;">🪙 ${Number(ev.fixedRewardPts || 0).toLocaleString('en-US')} عملة</div>
              <div style="display:flex;justify-content:center;align-items:center;gap:8px;margin-top:4px;">
                <img src="${ev.exclusiveBadgeFile || './assets/event_badges/event_badge_01.png'}" style="width:34px;height:34px;border-radius:8px;object-fit:contain;" onerror="this.style.display='none'" />
                <span style="font-size:0.76rem;color:#fde047;font-weight:900;">${ev.exclusiveBadgeName || ''} + ${ev.exclusiveFrameName || ''}</span>
              </div>
              <div id="evtTimerBadge24" class="evt-countdown-pill24">⏳ جاري حساب الوقت المتبقي...</div>
            </div>

            <div style="background:rgba(7,12,24,0.75);border:1px solid rgba(56,189,248,0.28);border-radius:14px;padding:10px;margin-bottom:10px;">
              <div style="font-size:0.8rem;font-weight:900;color:#7dd3fc;margin-bottom:4px;">📜 شروط الفوز المفصّلة</div>
              <p style="font-size:0.76rem;color:#e2e8f0;line-height:1.55;">${ev.rulesText || 'حقق أعلى إنجاز وفق نوع التحدي المحدد قبل انتهاء مدة الحدث.'}</p>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(250,204,21,0.1);border:1px solid rgba(250,204,21,0.35);border-radius:12px;padding:8px 10px;margin-bottom:10px;font-size:0.76rem;">
              <span>👑 المتصدر الحالي: <b style="color:#fde047;">${leader ? leader.displayName + ' (' + Number(leader.metricValue || 0).toLocaleString('en-US') + ')' : 'لا يوجد بعد'}</b></span>
              <span>🏅 مركزك: <b style="color:#4ade80;">${ev.myRank ? '#' + ev.myRank + ' (' + Number(ev.myValue || 0).toLocaleString('en-US') + ')' : 'غير مصنّف'}</b></span>
            </div>

            <h4 style="color:#fde047;font-size:0.86rem;margin-bottom:6px;">🏆 لوحة متصدري الحدث</h4>
            ${rowsHtml}
          </div>
        `;

        const updateEvtClock = () => {
          const el = document.getElementById('evtTimerBadge24');
          if (!el) return clearInterval(this._evtCountdownId);
          const rem = Math.max(0, Number(ev.endAt || 0) - Date.now());
          const d = Math.floor(rem / 86400000);
          const h = Math.floor((rem % 86400000) / 3600000);
          const m = Math.floor((rem % 3600000) / 60000);
          const s = Math.floor((rem % 60000) / 1000);
          el.textContent = rem > 0
            ? `⏳ متبقي لنهاية الحدث: ${d}ي ${String(h).padStart(2,'0')}س ${String(m).padStart(2,'0')}د ${String(s).padStart(2,'0')}ث`
            : '🏁 انتهى وقت الحدث — بانتظار إعلان النتائج';
        };
        updateEvtClock();
        this._evtCountdownId = setInterval(updateEvtClock, 1000);
      };
    })();

  
// المرحلة 25: إظهار زر دخول الإدارة في تبويب ملفي حصراً لجهاز الإدارة الموثق + تسجيل الخروج
(function extendArenaAppPhase25() {
  if (typeof ArenaApp === 'undefined') return;
  const origSync25 = ArenaApp.syncProfile.bind(ArenaApp);
  ArenaApp.syncProfile = async function(...args) {
    const res = await origSync25(...args);
    const admBox = document.getElementById('adminEntryBox25');
    if (admBox) {
      admBox.classList.toggle('hidden', !(this.profile && this.profile.isAdmin === true));
    }
    return res;
  };
  ArenaApp.openAdminPanel961 = function() {
    const extAdminUrl = 'https://moaathallii-commits.github.io/moaath-arena/admin.html#mth-vault';
    const isNative = Boolean(
      (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform())
      || window.location.hostname === 'localhost'
    );
    if (isNative) {
      const opened = window.open(extAdminUrl, '_blank', 'noopener');
      if (!opened) window.location.href = extAdminUrl;
    } else {
      window.location.href = './admin.html#mth-vault';
    }
  };
  ArenaApp.logoutAccount = function() {
    const doLogout = () => {
      localStorage.removeItem('arena_device_token');
      localStorage.removeItem('mth_arena_guest_v330');
      localStorage.removeItem('anvil_thrones_ledger_cache_v303');
      sessionStorage.removeItem('mth_standalone_adm_tok');
      if (window.MoaathForgeHub) window.MoaathForgeHub.playerState = null;
      this.token = null;
      this.profile = null;
      window.location.reload();
    };
    if (typeof ArenaModal !== 'undefined' && ArenaModal.show) {
      ArenaModal.show({
        theme: 'crimson',
        icon: '🚪',
        title: 'تسجيل الخروج',
        bodyHtml: 'هل تريد تسجيل الخروج والعودة إلى شاشة تسجيل الدخول؟<br><small style="color:#94a3b8;">(ستبقى بصمة جهازك محفوظة بأمان)</small>',
        buttons: [
          { text: 'نعم، تسجيل الخروج', cls: 'btn-gold', onClick: doLogout },
          { text: 'إلغاء', cls: 'btn-outline' }
        ]
      });
    } else {
      doLogout();
    }
  };
})();

// ============================================================================
// محرك الأصوات البشرية السحابي المحفوظ في ذاكرة الجهاز (ArenaVoice + Cache API)
// يحمّل الصوت مرة واحدة من الخادم/Gemini ويحفظه في Cache Storage للاستخدام السريع
// ============================================================================
(function initCloudArenaVoice() {
  const VOICE_CACHE_NAME = 'moaath-arena-voices-v2';
  const memUrlMap = new Map();
  const inflightMap = new Map();
  let activeVoiceAudio92 = null;

  // v92: محوّل PCM خام (Gemini TTS) إلى WAV قياسي (44-byte RIFF Header) لتعمل الأصوات على كل المتصفحات والأندرويد!
  function buildPlayableVoiceBlob92(base64Data, mimeType) {
    const cleanB64 = String(base64Data || '').replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
    const binStr = atob(cleanB64);
    const len = binStr.length;
    const raw = new Uint8Array(len);
    for (let i = 0; i < len; i++) raw[i] = binStr.charCodeAt(i);

    const isWav  = len >= 4 && raw[0] === 0x52 && raw[1] === 0x49 && raw[2] === 0x46 && raw[3] === 0x46;
    const isId3  = len >= 3 && raw[0] === 0x49 && raw[1] === 0x44 && raw[2] === 0x33;
    const isMp3  = len >= 2 && raw[0] === 0xFF && (raw[1] & 0xE0) === 0xE0;
    const isOgg  = len >= 4 && raw[0] === 0x4F && raw[1] === 0x67 && raw[2] === 0x67 && raw[3] === 0x53;
    const isFlac = len >= 4 && raw[0] === 0x66 && raw[1] === 0x4C && raw[2] === 0x61 && raw[3] === 0x43;

    if (isWav || isId3 || isMp3 || isOgg || isFlac) {
      const mime = isWav ? 'audio/wav' : (isOgg ? 'audio/ogg' : (isFlac ? 'audio/flac' : 'audio/mpeg'));
      return { blob: new Blob([raw], { type: mime }), mime };
    }

    const rateMatch = String(mimeType || '').match(/rate=(\d+)/i);
    const sampleRate = rateMatch ? Math.max(8000, Math.min(96000, parseInt(rateMatch[1], 10))) : 24000;
    const numChannels = 1;
    const bitsPerSample = 16;
    const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
    const blockAlign = numChannels * (bitsPerSample / 8);

    const wavBuf = new ArrayBuffer(44 + len);
    const view = new DataView(wavBuf);
    const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + len, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitsPerSample, true);
    writeStr(36, 'data');
    view.setUint32(40, len, true);
    new Uint8Array(wavBuf, 44).set(raw);
    return { blob: new Blob([wavBuf], { type: 'audio/wav' }), mime: 'audio/wav' };
  }

  async function saveBase64ToDeviceCache(cacheKey, mimeType, base64Data) {
    try {
      const { blob, mime } = buildPlayableVoiceBlob92(base64Data, mimeType);
      const blobUrl = URL.createObjectURL(blob);
      memUrlMap.set(cacheKey, blobUrl);

      if ('caches' in window) {
        const cache = await caches.open(VOICE_CACHE_NAME);
        const virtualReq = new Request(`https://arena-voice.local/${encodeURIComponent(cacheKey)}`);
        await cache.put(virtualReq, new Response(blob, {
          headers: { 'Content-Type': mime, 'X-Cached-At': String(Date.now()) }
        }));
      }
      return blobUrl;
    } catch (_) {
      return null;
    }
  }

  async function getCachedBlobUrl(cacheKey) {
    if (memUrlMap.has(cacheKey)) return memUrlMap.get(cacheKey);
    try {
      if ('caches' in window) {
        const cache = await caches.open(VOICE_CACHE_NAME);
        const virtualReq = new Request(`https://arena-voice.local/${encodeURIComponent(cacheKey)}`);
        const hit = await cache.match(virtualReq);
        if (hit) {
          const blob = await hit.blob();
          const u = URL.createObjectURL(blob);
          memUrlMap.set(cacheKey, u);
          return u;
        }
      }
    } catch (_) {}
    return null;
  }

  async function fetchFromCloudAndCache(characterId, cue, customText = '') {
    const charKey = String(characterId || 'buddy');
    const cueKey = String(cue || 'welcome');
    const cacheKey = `${charKey}__${cueKey}`;

    const cachedUrl = await getCachedBlobUrl(cacheKey);
    if (cachedUrl) return { url: cachedUrl, text: '' };

    if (inflightMap.has(cacheKey)) return inflightMap.get(cacheKey);

    const p = (async () => {
      try {
        const token = (window.ArenaApp && ArenaApp.token) || localStorage.getItem('arena_device_token') || '';
        const devFp = localStorage.getItem('arena_device_fp') || '';
        const res = await fetch(`${WORKER_URL}/voice/get`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'X-Device-Id': devFp
          },
          body: JSON.stringify({ characterId: charKey, cue: cueKey, text: customText })
        });
        if (!res.ok) return null;
        const data = await res.json().catch(() => null);
        if (data && data.ok && data.audioBase64) {
          const u = await saveBase64ToDeviceCache(cacheKey, data.mimeType, data.audioBase64);
          return { url: u, text: data.text || '' };
        }
        return null;
      } catch (_) {
        return null;
      } finally {
        inflightMap.delete(cacheKey);
      }
    })();

    inflightMap.set(cacheKey, p);
    return p;
  }

  const prevVoice = window.ArenaVoice || {};
  const UNIFIED_CHAR_MAP_86 = {
    hero_kael: './assets/chars/hero_kael.webp?v=133', buddy: './assets/chars/hero_kael.webp?v=133',
    hero_lyra: './assets/chars/hero_lyra.webp?v=133', lolo: './assets/chars/hero_lyra.webp?v=133',
    hero_sera: './assets/chars/hero_sera.webp?v=133', noor: './assets/chars/hero_sera.webp?v=133',
    hero_vulkan: './assets/chars/hero_vulkan.webp?v=133', chef: './assets/chars/hero_vulkan.webp?v=133',
    hero_elara: './assets/chars/hero_elara.webp?v=133', pastry: './assets/chars/hero_elara.webp?v=133',
    hero_zane: './assets/chars/hero_zane.webp?v=133', athlete: './assets/chars/hero_zane.webp?v=133',
    hero_thorin: './assets/chars/hero_thorin.webp?v=133', sheikh: './assets/chars/hero_thorin.webp?v=133',
    hero_darius: './assets/chars/hero_darius.webp?v=133', saver: './assets/chars/hero_darius.webp?v=133',
    hero_freya: './assets/chars/hero_freya.webp?v=152', homemaker: './assets/chars/hero_freya.webp?v=152',
    hero_magnus: './assets/chars/hero_magnus.webp?v=133', coach_sakhr: './assets/chars/hero_magnus.webp?v=133',
    hero_valerian: './assets/chars/hero_valerian.webp?v=133', grand_chef: './assets/chars/hero_valerian.webp?v=133',
    hero_auria: './assets/chars/hero_auria.webp?v=133', princess_layla: './assets/chars/hero_auria.webp?v=133',
    hero_nyx: './assets/chars/hero_nyx.webp?v=133', butler_farid: './assets/chars/hero_nyx.webp?v=133',
    hero_orion: './assets/chars/hero_orion.webp?v=133', friend_fadi: './assets/chars/hero_orion.webp?v=133',
    hero_raiden: './assets/chars/hero_raiden.webp?v=133', anime_zain: './assets/chars/hero_raiden.webp?v=133',
    hero_musashi: './assets/chars/hero_musashi.webp?v=133', anime_ryu: './assets/chars/hero_musashi.webp?v=133',
    hero_kronos: './assets/chars/hero_kronos.webp?v=133', anime_ritaj: './assets/chars/hero_kronos.webp?v=133',
    hero_solaris: './assets/chars/hero_solaris.webp?v=133', friend_saad: './assets/chars/hero_solaris.webp?v=133'
  };
  const CHAR_SVG_META_86 = {
    hero_kael: ['#f97316', 'ك'], buddy: ['#f97316', 'ك'],
    hero_lyra: ['#38bdf8', 'ل'], lolo: ['#38bdf8', 'ل'],
    hero_sera: ['#fbbf24', 'س'], noor: ['#fbbf24', 'س'],
    hero_vulkan: ['#ef4444', 'ف'], chef: ['#ef4444', 'ف'],
    hero_elara: ['#ec4899', 'إ'], pastry: ['#ec4899', 'إ'],
    hero_zane: ['#22c55e', 'ز'], athlete: ['#22c55e', 'ز'],
    hero_thorin: ['#d97706', 'ث'], sheikh: ['#d97706', 'ث'],
    hero_darius: ['#14b8a6', 'د'], saver: ['#14b8a6', 'د'],
    hero_freya: ['#a78bfa', 'ف'], homemaker: ['#a78bfa', 'ف'],
    hero_magnus: ['#ea580c', 'م'], coach_sakhr: ['#ea580c', 'م'],
    hero_valerian: ['#dc2626', 'ف'], grand_chef: ['#dc2626', 'ف'],
    hero_auria: ['#facc15', 'أ'], princess_layla: ['#facc15', 'أ'],
    hero_nyx: ['#8b5cf6', 'ن'], butler_farid: ['#8b5cf6', 'ن'],
    hero_orion: ['#06b6d4', 'أ'], friend_fadi: ['#06b6d4', 'أ'],
    hero_raiden: ['#3b82f6', 'ر'], anime_zain: ['#3b82f6', 'ر'],
    hero_musashi: ['#9333ea', 'م'], anime_ryu: ['#9333ea', 'م'],
    hero_kronos: ['#22d3ee', 'ك'], anime_ritaj: ['#22d3ee', 'ك'],
    hero_solaris: ['#c084fc', 'س'], friend_saad: ['#c084fc', 'س']
  };
  const getCharFallbackSvg86 = (cid) => {
    const clean = String(cid || 'buddy').replace(/[^a-zA-Z0-9_-]/g, '');
    const [col, ch] = CHAR_SVG_META_86[clean] || ['#facc15', '⚔'];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><radialGradient id="g" cx="50%" cy="35%" r="70%"><stop offset="0%" stop-color="${col}" stop-opacity="0.85"/><stop offset="100%" stop-color="#0f172a"/></radialGradient></defs><rect width="120" height="120" fill="url(#g)"/><circle cx="60" cy="60" r="52" fill="none" stroke="${col}" stroke-width="4" stroke-opacity="0.7"/><text x="60" y="75" text-anchor="middle" font-family="Tahoma,sans-serif" font-size="48" font-weight="900" fill="#ffffff">${ch}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  };
  window.ArenaVoice = {
    ...prevVoice,
    CHAR_IMG_MAP: UNIFIED_CHAR_MAP_86,
    getCharFallbackSvg: getCharFallbackSvg86,
    getCharImgUrl: (cid) => {
      const clean = String(cid || 'buddy').replace(/[^a-zA-Z0-9_-]/g, '');
      return UNIFIED_CHAR_MAP_86[clean] || `./assets/chars/${clean}.webp?v=133`;
    },
    getShopImgUrl: prevVoice.getShopImgUrl || ((item) => `./assets/shop/${item.id}.png`),
    prefetchCharacter: async function(characterId) {
      if (localStorage.getItem('arena_data_saver') === '1') return;
      const cues = ['welcome', 'start', 'win', 'lose'];
      for (const c of cues) {
        await fetchFromCloudAndCache(characterId, c);
      }
    },
    preview: async function(characterId, cue = 'welcome') {
      const charKey = String(characterId || 'buddy');
      const app = window.ArenaApp || (typeof ArenaApp !== 'undefined' ? ArenaApp : null);
      if (app && typeof app.toast === 'function') app.toast('⏳ جاري تجهيز صوت الشخصية...', false);
      const clip = await fetchFromCloudAndCache(charKey, cue, '');
      if (clip && clip.url) {
        try {
          if (activeVoiceAudio92) { try { activeVoiceAudio92.pause(); } catch (_) {} }
          activeVoiceAudio92 = new Audio(clip.url);
          activeVoiceAudio92.volume = 1.0;
          await activeVoiceAudio92.play();
          if (app && typeof app.toast === 'function') {
            app.toast(clip.text ? `🔊 «${clip.text}»` : '🔊 تم تشغيل صوت الشخصية بنجاح!', false);
          }
          return true;
        } catch (_) {
          if (app && typeof app.toast === 'function') app.toast('⚠️ اضغط مرة أخرى للسماح بتشغيل الصوت.', true);
        }
      } else if (app && typeof app.toast === 'function') {
        app.toast('⏳ صوت هذه الشخصية قيد التوليد في السحابة حالياً.', true);
      }
      return false;
    },
    speak: async function(characterId, cue = 'welcome', customText = '') {
      const charKey = String(characterId || 'buddy');
      const bubble = document.getElementById('companionBubble');
      if (typeof MythicFX !== 'undefined' && MythicFX.muted) return;
      if (localStorage.getItem('arena_data_saver') === '1' && cue !== 'win') return;

      const clip = await fetchFromCloudAndCache(charKey, cue, customText);
      if (clip && clip.text && bubble) {
        bubble.textContent = `🎙️ «${clip.text}»`;
      }
      if (clip && clip.url) {
        try {
          if (activeVoiceAudio92) { try { activeVoiceAudio92.pause(); } catch (_) {} }
          activeVoiceAudio92 = new Audio(clip.url);
          activeVoiceAudio92.volume = 0.96;
          activeVoiceAudio92.play().catch(() => {});
        } catch (_) {}
      } else if (prevVoice.speak) {
        prevVoice.speak(charKey, cue);
      }
    }
  };
})();

// تحسينات v38: تنبيه قفل الإدارة اللطيف + الحارس المطلق للبرج (نسخة شريرة، HP ضخم، نقاط 50%، مهارات العناصر وامتيازات VIP)
(function initSupremeGuardianAndUXv38() {
  if (typeof ArenaApp === 'undefined') return;

  // 1) تحويل ERR_MODE_LOCKED إلى تنبيه لطيف بدلاً من خطأ تقني
  const origToast = ArenaApp.toast ? ArenaApp.toast.bind(ArenaApp) : null;
  if (origToast) {
    ArenaApp.toast = function(msg, isErr) {
      const s = String(msg || '');
      if (s.includes('ERR_MODE_LOCKED') || s.includes('مغلقة مؤقتاً من الإدارة') || s.includes('مغلق مؤقتاً من الإدارة')) {
        const cleanMsg = s.replace(/ERR_MODE_LOCKED\s*:?\s*/gi, '').trim() || 'هذا القسم مغلق مؤقتاً من الإدارة.';
        if (typeof ArenaModal !== 'undefined' && ArenaModal.show) {
          ArenaModal.show({
            theme: 'gold',
            icon: '🔒',
            title: 'مغلق مؤقتاً من الإدارة',
            bodyHtml: `<div style="text-align:center;line-height:1.7;">${cleanMsg}<br><small style="color:#94a3b8;">سيتم فتحه تلقائياً عند إتاحة الإدارة له.</small></div>`,
            buttons: [{ text: 'حسناً', cls: 'btn-gold' }]
          });
          return;
        }
        return origToast('🔒 ' + cleanMsg, false);
      }
      return origToast(msg, isErr);
    };
  }

  // 2) نظام الحارس المطلق للبرج (Supreme Guardian)
  const GuardianSystem = {
    active: false,
    data: null,
    hp: 0,
    maxHp: 0,
    bannerShownForSession: false,

    resetForSession(sesRes) {
      this.active = false;
      this.bannerShownForSession = false;
      this.data = (sesRes && sesRes.supremeGuardian) || null;
      this.hp = 0;
      this.maxHp = 0;
      this.removeHud();
    },

    getElementSkill(charId) {
      const cid = String(charId || 'buddy');
      if (cid === 'coach_sakhr' || cid === 'grand_chef') {
        return { elem: 'fire', isVip: true, color: '#ff5500', badge: '🔥 لهب حارق (يحرق صفاً)', skillName: 'حرق اللهب البركاني' };
      }
      if (cid === 'princess_layla' || cid === 'anime_ritaj') {
        return { elem: 'frost', isVip: true, color: '#22d3ee', badge: '❄️ صقيع كريستالي (يجمّد أحجاراً)', skillName: 'تجميد الكريستال' };
      }
      if (cid === 'anime_ryu' || cid === 'butler_farid') {
        return { elem: 'shadow', isVip: true, color: '#9333ea', badge: '🌑 ضباب ظلامي (يُخفي الرؤية)', skillName: 'عباءة الظلام' };
      }
      if (cid === 'anime_zain' || cid === 'friend_fadi') {
        return { elem: 'lightning', isVip: true, color: '#facc15', badge: '⚡ صاعقة (يسحب شحن المهارة)', skillName: 'صاعقة استنزاف الطاقة' };
      }
      if (cid === 'friend_saad') {
        return { elem: 'cosmic', isVip: true, color: '#c084fc', badge: '🌌 عاصفة كونية (تقلب الأعمدة)', skillName: 'عاصفة العرش الكونية' };
      }
      return { elem: 'shadow_basic', isVip: false, color: '#f43f5e', badge: '💀 ظل الحارس (تشتيت الكومبو)', skillName: 'ضربة ظل الحارس' };
    },

    awakenIfReached(currentScore) {
      if (this.active || this.bannerShownForSession || !this.data) return;
      const target = Number(this.data.targetScore || 0);
      if (target > 0 && Number(currentScore || 0) > target) {
        this.active = true;
        this.bannerShownForSession = true;
        this.maxHp = Math.max(2500, Math.round(target * 4.5));
        this.hp = this.maxHp;
        this.showAwakenOverlay();
        this.renderHud();
        if (window.ArenaVoice && typeof window.ArenaVoice.speak === 'function') {
          window.ArenaVoice.speak(this.data.characterId || 'buddy', 'taunt');
        }
      }
    },

    getGuardianPortraitUrl(charId) {
      const cid = String(charId || 'buddy').replace(/[^a-zA-Z0-9_-]/g, '');
      return `./assets/guardians/${cid}_evil.jpg?v=48`;
    },

    getFallbackCharUrl(charId) {
      return (window.ArenaVoice && window.ArenaVoice.getCharImgUrl)
        ? window.ArenaVoice.getCharImgUrl(charId || 'buddy')
        : `./assets/chars/${charId || 'buddy'}.jpg`;
    },

    showAwakenOverlay() {
      if (!this.data) return;
      const cid = String(this.data.characterId || 'buddy');
      const sk = this.getElementSkill(cid);
      const evilUrl = this.getGuardianPortraitUrl(cid);
      const fallbackUrl = this.getFallbackCharUrl(cid);

      const ov = document.createElement('div');
      ov.id = 'supremeGuardianOverlay38';
      ov.style.cssText = `
        position:fixed; inset:0; z-index:99999; display:flex; align-items:center; justify-content:center; padding:14px;
        background:radial-gradient(circle at center, rgba(15,23,42,0.82), rgba(2,6,23,0.96));
        backdrop-filter:blur(5px); animation:fadeIn 0.25s ease;
      `;
      const vipAura = sk.isVip
        ? `box-shadow:0 0 32px ${sk.color}, 0 0 64px ${sk.color}66; border:2.5px solid ${sk.color};`
        : `box-shadow:0 0 22px rgba(244,63,94,0.65); border:2px solid #f43f5e;`;

      ov.innerHTML = `
        <div style="width:100%;max-width:400px;background:linear-gradient(160deg,#180914,#090d1a);border-radius:20px;padding:14px;text-align:center;${vipAura}">
          <div style="font-size:0.74rem;font-weight:900;color:${sk.color};letter-spacing:0.5px;margin-bottom:6px;">
            ${sk.isVip ? '👑 حضور VIP مهيب • ' + sk.badge : '⚠️ ' + sk.badge}
          </div>
          <h3 style="color:#fff;margin:0 0 10px;font-size:1.08rem;">الحارس المطلق للبرج استيقظ!</h3>
          <div style="width:100%;aspect-ratio:16/9;margin:0 auto 10px;border-radius:14px;overflow:hidden;border:2.5px solid ${sk.color};box-shadow:0 8px 24px rgba(0,0,0,0.65);background:#090d1a;">
            <img src="${evilUrl}" onerror="this.onerror=null;this.src='${fallbackUrl}';" style="width:100%;height:100%;object-fit:cover;display:block;" />
          </div>
          <div style="font-weight:900;color:#fde047;font-size:0.95rem;">النسخة الشريرة لـ ${this.data.name || 'حامل الرقم'}</div>
          <div style="font-size:0.75rem;color:#cbd5e1;margin:7px 0 12px;line-height:1.6;">
            لقد انتزعت الرقم القياسي بالفعل! يظهر الآن الحارس المطلق بصحة ضخمة ومهارة <b>(${sk.skillName})</b>، ويصبح كسب النقاط <b>50%</b> لكبح تضخم الرقم القياسي.
          </div>
          <button type="button" id="closeGuardianOvBtn38" style="width:100%;padding:10px;border:none;border-radius:12px;font-weight:900;background:linear-gradient(135deg,#fde047,#d97706);color:#111827;cursor:pointer;">
            ⚔️ واجه الحارس وأكمل الصعود
          </button>
        </div>
      `;
      document.body.appendChild(ov);
      const closeBtn = document.getElementById('closeGuardianOvBtn38');
      if (closeBtn) closeBtn.addEventListener('click', () => ov.remove());
      setTimeout(() => { if (ov && ov.parentNode) ov.remove(); }, 3600);
    },

    renderHud() {
      if (!this.active || !this.data) return;
      const cid = String(this.data.characterId || 'buddy');
      const sk = this.getElementSkill(cid);
      const evilUrl = this.getGuardianPortraitUrl(cid);
      const fallbackUrl = this.getFallbackCharUrl(cid);
      let hud = document.getElementById('supremeGuardianHud38');
      if (!hud) {
        hud = document.createElement('div');
        hud.id = 'supremeGuardianHud38';
        hud.style.cssText = `
          position:fixed; top:52px; left:50%; transform:translateX(-50%); z-index:99994;
          width:92%; max-width:440px; padding:7px 10px; border-radius:12px;
          background:rgba(15,23,42,0.93); border:1.5px solid ${sk.color};
          box-shadow:0 6px 20px rgba(0,0,0,0.55); color:#fff; font-size:0.72rem; pointer-events:none;
        `;
        document.body.appendChild(hud);
      }
      const pct = Math.max(0, Math.min(100, Math.round((this.hp / Math.max(1, this.maxHp)) * 100)));
      hud.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;">
          <img src="${evilUrl}" onerror="this.onerror=null;this.src='${fallbackUrl}';" style="width:36px;height:36px;border-radius:10px;object-fit:cover;border:1.5px solid ${sk.color};flex-shrink:0;" />
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
              <b style="color:${sk.color};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">👑 الحارس: ${this.data.name}</b>
              <span style="background:rgba(250,204,21,0.18);color:#fde047;padding:1px 7px;border-radius:999px;font-weight:800;flex-shrink:0;">نقاط 50%</span>
            </div>
            <div style="width:100%;height:7px;background:rgba(255,255,255,0.12);border-radius:999px;overflow:hidden;">
              <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,${sk.color},#ef4444);transition:width 0.25s;"></div>
            </div>
          </div>
        </div>
      `;
    },

    removeHud() {
      const hud = document.getElementById('supremeGuardianHud38');
      if (hud) hud.remove();
      const ov = document.getElementById('supremeGuardianOverlay38');
      if (ov) ov.remove();
    },

    onScoreEarned(rawDelta, cx, cy) {
      const delta = Number(rawDelta || 0);
      if (!this.active || delta <= 0) return delta;
      this.hp = Math.max(1, this.hp - delta * 6);
      this.renderHud();
      const sk = this.getElementSkill(this.data && this.data.characterId);
      if (typeof JuiceVFX !== 'undefined' && JuiceVFX.spawnBurst) {
        JuiceVFX.spawnBurst(cx, cy, sk.color, sk.isVip ? 24 : 16);
      }
      // كبح كسب النقاط إلى 50% أثناء حضور الحارس المطلق
      return Math.max(1, Math.round(delta * 0.5));
    }
  };

  window.ArenaGuardian38 = GuardianSystem;

  // فحص دوري خفيف أثناء اللعب للتحقق من بلوغ الرقم المستهدف للحارس المطلق
  setInterval(() => {
    if (!GuardianSystem.data || GuardianSystem.active || GuardianSystem.bannerShownForSession) return;
    const scoreEls = document.querySelectorAll('[id*="score"], [class*="score"]');
    let maxDomScore = 0;
    scoreEls.forEach((el) => {
      if (el.offsetParent === null) return;
      const num = parseInt(String(el.textContent || '').replace(/[^0-9]/g, ''), 10);
      if (!Number.isNaN(num) && num > maxDomScore && num < 50000000) maxDomScore = num;
    });
    if (maxDomScore > 0) GuardianSystem.awakenIfReached(maxDomScore);
  }, 600);


  // ربط بداية الجلسة وتحديث النقاط مع الحارس المطلق
  const origStartSes = ArenaApp.startSession ? ArenaApp.startSession.bind(ArenaApp) : null;
  if (origStartSes) {
    ArenaApp.startSession = async function(...args) {
      const res = await origStartSes(...args);
      if (res && res.sessionId) GuardianSystem.resetForSession(res);
      return res;
    };
  }

  if (typeof MythicFX !== 'undefined' && typeof MythicFX.onGameEvent === 'function') {
    const origOnEv = MythicFX.onGameEvent.bind(MythicFX);
    MythicFX.onGameEvent = function(ev, payload) {
      const res = origOnEv(ev, payload);
      if (ev === 'matchCleared' || ev === 'combo' || ev === 'score') {
        const curScore = Number((payload && (payload.score || payload.totalScore || payload.currentScore || payload.points)) || 0);
        if (curScore > 0) GuardianSystem.awakenIfReached(curScore);
        if (GuardianSystem.active && payload && typeof payload.pointsEarned === 'number' && !payload._guardianHalved) {
          payload._guardianHalved = true;
          payload.pointsEarned = GuardianSystem.onScoreEarned(payload.pointsEarned, payload.x, payload.y);
        }
      }
      return res;
    };
  }
})();


// ============================================================================
// المرحلة 41: تحسينات تجربة المستخدم والاحتفاظ (بدون أي عملات حقيقية مجانية - XP وأدوات فقط)
// 1. المهام اليومية السريعة (3 مهام تمنح XP أو أداة تكتيكية مجانية)
// 2. شريط التقدم نحو الإطار/المكافأة القادمة (XP Progress)
// 3. بطاقة المشاركة السريعة لواتساب مع كود الإحالة
// 4. تثبيت أزرار النوافذ الطويلة (Sticky Footer) + إيقاف مؤقت آمن عند الخروج السريع
// ============================================================================
(function initUxRetentionPhase41() {
  if (typeof ArenaApp === 'undefined') return;

  const STYLE_ID = 'uxPhase41Styles';
  if (!document.getElementById(STYLE_ID)) {
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
      .ux41-card {
        background: rgba(15, 23, 42, 0.88);
        border: 1px solid rgba(250, 204, 21, 0.25);
        border-radius: 16px;
        padding: 12px;
        margin: 10px 0;
        color: #f8fafc;
      }
      .ux41-title {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.82rem;
        font-weight: 900;
        color: #fde047;
        margin-bottom: 8px;
      }
      .ux41-quest-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        padding: 7px 9px;
        border-radius: 10px;
        background: rgba(30, 41, 59, 0.72);
        margin-bottom: 6px;
        font-size: 0.74rem;
      }
      .ux41-quest-row:last-child { margin-bottom: 0; }
      .ux41-pill {
        padding: 3px 9px;
        border-radius: 999px;
        font-weight: 800;
        font-size: 0.68rem;
        white-space: nowrap;
      }
      .ux41-pill-done { background: rgba(34,197,94,0.2); color: #4ade80; border: 1px solid rgba(34,197,94,0.4); }
      .ux41-pill-prog { background: rgba(56,189,248,0.16); color: #7dd3fc; border: 1px solid rgba(56,189,248,0.3); }
      .ux41-xp-bar {
        width: 100%;
        height: 8px;
        background: rgba(255,255,255,0.1);
        border-radius: 999px;
        overflow: hidden;
        margin-top: 6px;
      }
      .ux41-xp-fill {
        height: 100%;
        background: linear-gradient(90deg, #38bdf8, #facc15);
        transition: width 0.35s ease;
      }
      .ux41-share-btn {
        width: 100%;
        margin-top: 8px;
        padding: 9px 12px;
        border: 1px solid rgba(34, 197, 94, 0.5);
        border-radius: 12px;
        background: linear-gradient(135deg, rgba(22,163,74,0.28), rgba(15,23,42,0.9));
        color: #86efac;
        font-weight: 900;
        font-size: 0.78rem;
        cursor: pointer;
      }
      /* تثبيت أزرار الإغلاق/التأكيد في أسفل النوافذ الطويلة لسهولة الوصول بالإبهام */
      #arenaModalCard button:last-of-type {
        position: sticky;
        bottom: 0;
        z-index: 5;
      }
    `;
    document.head.appendChild(st);
  }

  function getTodayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  function loadDailyQuestState() {
    const key = 'moaath_daily_quests_v41_' + getTodayKey();
    try {
      const raw = JSON.parse(localStorage.getItem(key) || 'null');
      if (raw && raw.date === getTodayKey()) return raw;
    } catch (_) {}
    return {
      date: getTodayKey(),
      rounds: 0,
      maxCombo: 0,
      bosses: 0,
      claimed: {}
    };
  }

  function saveDailyQuestState(st) {
    const key = 'moaath_daily_quests_v41_' + getTodayKey();
    try { localStorage.setItem(key, JSON.stringify(st)); } catch (_) {}
  }

  const DAILY_QUESTS_DEF = [
    { id: 'q_rounds', label: '🎮 أكمل جولتين اليوم', target: 2, field: 'rounds', rewardLabel: '+25 XP فخري' },
    { id: 'q_combo',  label: '⚡ حقّق كومبو ×3 أو أعلى', target: 3, field: 'maxCombo', rewardLabel: '+35 XP فخري' },
    { id: 'q_boss',   label: '👑 اهزم زعيماً واحداً في البرج', target: 1, field: 'bosses', rewardLabel: '🏅 وسام صامد اليوم' }
  ];

  function renderRetentionPanel() {
    const prof = ArenaApp.profile;
    if (!prof) return;
    const anchor = document.querySelector('#lobbyView, .arena-lobby, #mainLobby') || document.querySelector('.game-grid');
    if (!anchor) return;

    let panel = document.getElementById('uxRetentionPanel41');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'uxRetentionPanel41';
      panel.className = 'ux41-card';
      anchor.parentNode.insertBefore(panel, anchor);
    }

    // 1) حساب التقدم نحو الإطار القادم بالـ XP
    const curXp = Number(prof.xp || 0);
    const frames = Array.isArray(prof.framesCatalog) ? prof.framesCatalog : [];
    const owned = prof.cosmetics || {};
    const nextFrame = frames
      .filter((f) => Number(f.reqXp || 0) > curXp && !owned[f.id])
      .sort((a, b) => Number(a.reqXp) - Number(b.reqXp))[0];

    let xpHtml = '';
    if (nextFrame) {
      const req = Math.max(1, Number(nextFrame.reqXp));
      const rem = Math.max(0, req - curXp);
      const pct = Math.min(100, Math.round((curXp / req) * 100));
      xpHtml = `
        <div style="margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;font-size:0.73rem;color:#bae6fd;">
            <span>🎯 الإطار القادم: <b>${nextFrame.name}</b></span>
            <span>بقي <b>${rem} XP</b></span>
          </div>
          <div class="ux41-xp-bar"><div class="ux41-xp-fill" style="width:${pct}%;"></div></div>
        </div>
      `;
    }

    // 2) المهام اليومية (مكافآت XP وأوسمة غير نقدية فقط)
    const qState = loadDailyQuestState();
    const questsHtml = DAILY_QUESTS_DEF.map((q) => {
      const val = Number(qState[q.field] || 0);
      const done = val >= q.target;
      return `
        <div class="ux41-quest-row">
          <div>
            <div style="font-weight:800;color:#f1f5f9;">${q.label}</div>
            <div style="font-size:0.67rem;color:#94a3b8;">التقدم: ${Math.min(val, q.target)} / ${q.target}</div>
          </div>
          <span class="ux41-pill ${done ? 'ux41-pill-done' : 'ux41-pill-prog'}">
            ${done ? '✅ مكتملة (' + q.rewardLabel + ')' : q.rewardLabel}
          </span>
        </div>
      `;
    }).join('');

    // 3) مشاركة الإنجاز عبر واتساب مع كود الإحالة
    const bestRec = Number(prof.personalBestRecord || 0);
    const refCode = prof.refCode || '';
    panel.innerHTML = `
      <div class="ux41-title">
        <span>🔥 مهامك اليومية وتقدّم الخبرة (XP)</span>
        <span style="font-size:0.7rem;color:#7dd3fc;">${curXp.toLocaleString('en-US')} XP</span>
      </div>
      ${xpHtml}
      ${questsHtml}
      <button type="button" class="ux41-share-btn" id="ux41ShareWaBtn">
        📲 شارك نتيجتك (${bestRec.toLocaleString('en-US')}) وكود دعوتك (${refCode}) عبر واتساب
      </button>
    `;

    const shareBtn = document.getElementById('ux41ShareWaBtn');
    if (shareBtn) {
      shareBtn.onclick = () => {
        const shareUrl = window.location.origin + window.location.pathname + (refCode ? `?ref=${encodeURIComponent(refCode)}` : '');
        const txt = `🏆 أتحدّاك في أبراج السندان!
أعلى نتيجة لي في برج التحدي: ${bestRec.toLocaleString('en-US')} نقطة ⚔️
سجّل بكود دعوتي (${refCode}) وابدأ التحدي الآن:
${shareUrl}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank');
      };
    }
  }

  // تحديث تقدم المهام اليومية عند أحداث اللعب ونهاية الجولة
  if (typeof MythicFX !== 'undefined' && typeof MythicFX.onGameEvent === 'function') {
    const prevEv = MythicFX.onGameEvent.bind(MythicFX);
    MythicFX.onGameEvent = function(ev, payload) {
      const r = prevEv(ev, payload);
      const qState = loadDailyQuestState();
      let changed = false;
      if (ev === 'combo' || ev === 'matchCleared') {
        const c = Number((payload && payload.combo) || 0);
        if (c > qState.maxCombo) { qState.maxCombo = c; changed = true; }
      } else if (ev === 'bossDecision') {
        qState.bosses = Number(qState.bosses || 0) + 1;
        changed = true;
      }
      if (changed) {
        saveDailyQuestState(qState);
        renderRetentionPanel();
      }
      return r;
    };
  }

  const origSubmit = ArenaApp.submitSession ? ArenaApp.submitSession.bind(ArenaApp) : null;
  if (origSubmit) {
    ArenaApp.submitSession = async function(...args) {
      const res = await origSubmit(...args);
      const qState = loadDailyQuestState();
      qState.rounds = Number(qState.rounds || 0) + 1;
      saveDailyQuestState(qState);
      setTimeout(renderRetentionPanel, 300);
      return res;
    };
  }

  // إشعار لطيف عند العودة للتطبيق بعد الخروج السريع
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && window.ArenaGuardian38 && window.ArenaGuardian38.active) {
      if (ArenaApp.toast) ArenaApp.toast('⚔️ عدت إلى المواجهة مع الحارس المطلق!', false);
    }
  });

  // تحديث اللوحة بعد تحميل الملف الشخصي
  const origLoadProf = ArenaApp.loadProfile ? ArenaApp.loadProfile.bind(ArenaApp) : null;
  if (origLoadProf) {
    ArenaApp.loadProfile = async function(...args) {
      const res = await origLoadProf(...args);
      setTimeout(renderRetentionPanel, 120);
      return res;
    };
  }
  setTimeout(renderRetentionPanel, 900);
})();



// ============================================================================
// المرحلة 42: الدفعة الثانية من تحسينات السلاسة والرسومات
// 1. Input Buffering لسحب الأحجار السريع للمحترفين (تخزين الحركة التالية بمرونة أثناء السحب السريع)
// 2. تأثير Shimmer دوري على بطاقات وإطارات VIP لإبراز ندرتها
// 3. تدرّج ألوان خلفية البرج كل 5 طوابق لإعطاء إحساس واضح بالصعود
// ============================================================================
(function initSmoothnessAndVisualsPhase42() {
  if (typeof ArenaApp === 'undefined') return;

  const STYLE_ID = 'uxPhase42Styles';
  if (!document.getElementById(STYLE_ID)) {
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
      @keyframes vipShimmerSweep42 {
        0%   { transform: translateX(-140%) skewX(-18deg); opacity: 0; }
        25%  { opacity: 0.45; }
        60%  { opacity: 0.55; }
        100% { transform: translateX(240%) skewX(-18deg); opacity: 0; }
      }
      .vip-shimmer-card42 {
        position: relative;
        overflow: hidden;
      }
      .vip-shimmer-card42::after {
        content: "";
        position: absolute;
        inset: 0;
        width: 48%;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent);
        animation: vipShimmerSweep42 4.2s ease-in-out infinite;
        pointer-events: none;
      }
      .tower-floor-tint42 {
        transition: background 0.65s ease, box-shadow 0.65s ease;
      }
      .input-buffer-flash42 {
        outline: 2px solid rgba(250, 204, 21, 0.65);
        outline-offset: -2px;
      }
    `;
    document.head.appendChild(st);
  }

  // 1) تطبيق تأثير Shimmer على بطاقات وإطارات VIP بشكل دوري آمن
  function applyVipShimmer() {
    const vipCandidates = document.querySelectorAll(
      '[data-vip="true"], .vip-card, .vip-char, [class*="vip-badge"], [id*="vip"]'
    );
    vipCandidates.forEach((el) => {
      if (el && el.classList && !el.classList.contains('vip-shimmer-card42')) {
        el.classList.add('vip-shimmer-card42');
      }
    });
  }

  // 2) تدرّج ألوان خلفية البرج كل 5 طوابق
  const FLOOR_THEMES_42 = [
    { name: 'الليل السماوي', bg: 'radial-gradient(circle at top, rgba(30,58,138,0.42), rgba(9,13,26,0.96) 72%)', accent: '#38bdf8' },
    { name: 'الشفق الذهبي', bg: 'radial-gradient(circle at top, rgba(180,83,9,0.40), rgba(15,12,24,0.96) 72%)', accent: '#facc15' },
    { name: 'الأفق الزمردي', bg: 'radial-gradient(circle at top, rgba(6,95,70,0.42), rgba(7,16,24,0.96) 72%)', accent: '#34d399' },
    { name: 'العاصفة القرمزية', bg: 'radial-gradient(circle at top, rgba(153,27,27,0.44), rgba(18,8,16,0.96) 72%)', accent: '#fb7185' },
    { name: 'العرش المجرّي', bg: 'radial-gradient(circle at top, rgba(88,28,135,0.46), rgba(9,7,22,0.97) 72%)', accent: '#c084fc' }
  ];

  let lastFloorTier42 = -1;
  function updateTowerFloorBackdrop(floorNum) {
    const f = Math.max(1, Number(floorNum || 1));
    const tierIdx = Math.floor((f - 1) / 5) % FLOOR_THEMES_42.length;
    if (tierIdx === lastFloorTier42) return;
    lastFloorTier42 = tierIdx;
    const th = FLOOR_THEMES_42[tierIdx];
    const boardTargets = document.querySelectorAll('#towerBoard, .tower-board, #towerStage, .game-stage, #gameArea');
    boardTargets.forEach((el) => {
      if (!el || el.offsetParent === null) return;
      el.classList.add('tower-floor-tint42');
      el.style.background = th.bg;
      el.style.boxShadow = `inset 0 0 28px ${th.accent}22`;
    });
  }

  // 3) Input Buffering لسحب الأحجار السريع للمحترفين
  // يلتقط السحب السريع المتتالي ويُمرّر النقطة المبدئية والهدف بسلاسة دون ضياع حركة عند السرعة العالية
  let bufferedStart = null;
  let bufferTimer42 = null;

  function installInputBuffer() {
    document.addEventListener('pointerdown', (e) => {
      const board = e.target && e.target.closest ? e.target.closest('#towerBoard, .tower-board, canvas') : null;
      if (!board) return;
      bufferedStart = {
        x: e.clientX,
        y: e.clientY,
        target: e.target,
        at: performance.now()
      };
      board.classList.add('input-buffer-flash42');
      clearTimeout(bufferTimer42);
      bufferTimer42 = setTimeout(() => board.classList.remove('input-buffer-flash42'), 140);
    }, { passive: true });

    document.addEventListener('pointerup', (e) => {
      if (!bufferedStart) return;
      const dt = performance.now() - bufferedStart.at;
      const dx = e.clientX - bufferedStart.x;
      const dy = e.clientY - bufferedStart.y;
      const dist = Math.hypot(dx, dy);
      // إذا كان السحب سريعاً ومباشراً ضمن نافذة الاستجابة الاحترافية (<= 220ms) ومسافة >= 22px
      if (dt <= 220 && dist >= 22 && bufferedStart.target && bufferedStart.target !== e.target) {
        const endTarget = document.elementFromPoint(e.clientX, e.clientY);
        if (endTarget && endTarget.dispatchEvent) {
          try {
            endTarget.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
          } catch (_) {}
        }
      }
      bufferedStart = null;
    }, { passive: true });
  }

  installInputBuffer();

  // ربط أحداث اللعبة لتحديث خلفية الطابق كل 5 طوابق وتنشيط Shimmer
  if (typeof MythicFX !== 'undefined' && typeof MythicFX.onGameEvent === 'function') {
    const prevEv42 = MythicFX.onGameEvent.bind(MythicFX);
    MythicFX.onGameEvent = function(ev, payload) {
      const res = prevEv42(ev, payload);
      const fl = Number((payload && (payload.floor || payload.highestFloor || payload.floorsCleared)) || 0);
      if (fl > 0) updateTowerFloorBackdrop(fl);
      applyVipShimmer();
      return res;
    };
  }

  setInterval(() => {
    applyVipShimmer();
    const floorEls = document.querySelectorAll('[id*="floor"], [class*="floor"]');
    floorEls.forEach((el) => {
      if (el.offsetParent === null) return;
      const match = String(el.textContent || '').match(/\d+/);
      if (match) {
        const n = parseInt(match[0], 10);
        if (n > 0 && n < 10000) updateTowerFloorBackdrop(n);
      }
    });
  }, 1200);

  setTimeout(applyVipShimmer, 800);
})();



// ============================================================================
// المرحلة 43: الدفعة الثالثة من تحسينات تجربة المستخدم والسلاسة والرسومات
// 1. التلميح الذكي بعد 4 ثوانٍ من التوقف (يكشف مطابقة حقيقية على الرقعة ويبرزها بوميض واضح)
// 2. تعزيز زر إعادة الجولة السريعة (بدون إعادة تحميل الصفحة + الاحتفاظ بالوضع والأداة)
// 3. نظام «رد الاعتبار الآن» في PvP بعد الخسارة لتحدي المنافس مباشرة بنفس القيمة
// 4. منع اهتزاز الأرقام (tabular-nums) + ظل خارجي للأحجار (Drop Shadow) + حماية حواف الشاشة
// 5. اهتزاز لمسي متدرج (Haptic Tiers) ووميض حواف التوتر في آخر 10 ثوانٍ
// ============================================================================
(function initBatch3Phase43() {
  if (typeof ArenaApp === 'undefined') return;

  const STYLE_ID = 'uxPhase43Styles';
  if (!document.getElementById(STYLE_ID)) {
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
      /* 1) منع اهتزاز الأرقام أفقياً أثناء الزيادة السريعة */
      [id*="score"], [id*="Score"], [id*="time"], [id*="Time"], [id*="timer"], [id*="Timer"],
      [id*="floor"], [id*="Floor"], [id*="combo"], [id*="Combo"], [id*="Coins"], [id*="Xp"],
      .stat-val, .hud-val, .tm-hud-val, .badge-num {
        font-variant-numeric: tabular-nums !important;
        font-feature-settings: "tnum" 1 !important;
      }

      /* 2) ظل خارجي واضح للأحجار واللوحة + هامش أمان يمنع إيماءة الرجوع الخاطئة على أندرويد */
      .tm-cell, .tm-tile, .tower-tile, .gem-cell, [data-row][data-col] {
        filter: drop-shadow(0 3px 5px rgba(0, 0, 0, 0.58));
        transition: transform 0.14s ease, filter 0.14s ease;
      }
      #towerBoard, .tower-board, #tmBoardCanvas, canvas.tm-board-canvas {
        filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.55));
        touch-action: none;
        margin-left: auto;
        margin-right: auto;
        max-width: calc(100vw - 18px);
      }

      /* 3) وميض التلميح الذكي بعد 4 ثوانٍ */
      @keyframes smartHintGlow43 {
        0%, 100% { box-shadow: 0 0 0 2px rgba(250, 204, 21, 0.35), 0 0 14px rgba(250, 204, 21, 0.85); transform: scale(1); }
        50%      { box-shadow: 0 0 0 4px rgba(56, 189, 248, 0.9), 0 0 24px rgba(250, 204, 21, 1); transform: scale(1.07); }
      }
      .smart-hint-tile43 {
        animation: smartHintGlow43 0.95s ease-in-out infinite !important;
        z-index: 12 !important;
        border-radius: 10px;
      }
      #smartHintCanvasOverlay43, #smartHintToast43 { display: none !important; opacity: 0 !important; pointer-events: none !important; }
      #smartHintCanvasOverlay43_legacy {
        position: fixed;
        pointer-events: none;
        z-index: 940;
        border: 2.5px solid #fde047;
        border-radius: 12px;
        box-shadow: 0 0 18px rgba(250, 204, 21, 0.95), inset 0 0 10px rgba(56, 189, 248, 0.55);
        animation: smartHintGlow43 0.95s ease-in-out infinite;
        display: none;
      }
      #smartHintToast43 {
        position: fixed;
        bottom: 84px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 945;
        background: rgba(15, 23, 42, 0.92);
        border: 1px solid rgba(250, 204, 21, 0.65);
        color: #fef08a;
        padding: 5px 12px;
        border-radius: 999px;
        font-size: 0.74rem;
        font-weight: 800;
        pointer-events: none;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
        display: none;
      }

      /* 4) وميض حواف الشاشة في آخر 10 ثوانٍ */
      @keyframes urgencyVignette43 {
        0%, 100% { box-shadow: inset 0 0 28px rgba(239, 68, 68, 0.22); }
        50%      { box-shadow: inset 0 0 58px rgba(239, 68, 68, 0.58); }
      }
      #urgencyEdge43 {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 930;
        display: none;
        animation: urgencyVignette43 0.85s ease-in-out infinite;
      }

      /* 5) زر رد الاعتبار في PvP وزر إعادة الجولة السريعة */
      #pvpRevengeBtn43 {
        background: linear-gradient(135deg, #dc2626, #991b1b) !important;
        border: 1.5px solid rgba(252, 165, 165, 0.65) !important;
        color: #fff !important;
        box-shadow: 0 6px 18px rgba(220, 38, 38, 0.42);
      }
      .pvp-revenge-banner43 {
        background: linear-gradient(135deg, rgba(153, 27, 27, 0.35), rgba(15, 23, 42, 0.92));
        border: 1px solid rgba(248, 113, 113, 0.45);
        border-radius: 14px;
        padding: 10px 12px;
        margin-bottom: 10px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
      }
    `;
    document.head.appendChild(st);
  }

  // عناصر مساعدة للتلميح الذكي ووميض آخر 10 ثوانٍ
  let hintBoxEl = document.getElementById('smartHintCanvasOverlay43');
  if (!hintBoxEl) {
    hintBoxEl = document.createElement('div');
    hintBoxEl.id = 'smartHintCanvasOverlay43';
    document.body.appendChild(hintBoxEl);
  }
  let hintToastEl = document.getElementById('smartHintToast43');
  if (!hintToastEl) {
    hintToastEl = document.createElement('div');
    hintToastEl.id = 'smartHintToast43';
    hintToastEl.textContent = '💡 تلميح ذكي: مطابقة متاحة هنا!';
    document.body.appendChild(hintToastEl);
  }
  let urgencyEl = document.getElementById('urgencyEdge43');
  if (!urgencyEl) {
    urgencyEl = document.createElement('div');
    urgencyEl.id = 'urgencyEdge43';
    document.body.appendChild(urgencyEl);
  }

  // ==========================================================================
  // 1) اهتزاز لمسي متدرج (Haptic Tiers)
  // ==========================================================================
  function triggerHaptic43(tier) {
    if (!navigator.vibrate) return;
    try {
      if (tier === 'light') navigator.vibrate(14);
      else if (tier === 'medium') navigator.vibrate([22, 18, 28]);
      else if (tier === 'heavy') navigator.vibrate([45, 25, 55, 25, 65]);
    } catch (_) {}
  }

  // ==========================================================================
  // 2) التلميح الذكي بعد 4 ثوانٍ من التوقف (يبحث عن مطابقة حقيقية في الرقعة)
  // ==========================================================================
  let activeTowerEngine43 = null;
  let idleHintTimer43 = null;
  let gameActive43 = false;

  function clearSmartHint43() {
    document.querySelectorAll('.smart-hint-tile43').forEach((el) => el.classList.remove('smart-hint-tile43'));
    if (hintBoxEl) hintBoxEl.style.display = 'none';
    if (hintToastEl) hintToastEl.style.display = 'none';
  }

  function extractGridFromEngine(eng) {
    if (!eng) return null;
    if (eng.board && Array.isArray(eng.board.grid)) return eng.board.grid;
    if (Array.isArray(eng.grid)) return eng.grid;
    if (eng.board && Array.isArray(eng.board.cells)) return eng.board.cells;
    return null;
  }

  function getCellType43(cell) {
    if (cell === null || cell === undefined) return null;
    if (typeof cell === 'number' || typeof cell === 'string') return String(cell);
    if (typeof cell === 'object') {
      if (cell.locked || cell.frozen || cell.empty) return null;
      return String(cell.type ?? cell.kind ?? cell.color ?? cell.id ?? '');
    }
    return null;
  }

  function hasMatchAt43(grid, rows, cols) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols - 2; c++) {
        const t = getCellType43(grid[r][c]);
        if (t && t === getCellType43(grid[r][c + 1]) && t === getCellType43(grid[r][c + 2])) return true;
      }
    }
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows - 2; r++) {
        const t = getCellType43(grid[r][c]);
        if (t && t === getCellType43(grid[r + 1][c]) && t === getCellType43(grid[r + 2][c])) return true;
      }
    }
    return false;
  }

  function findValidSwap43(grid) {
    if (!Array.isArray(grid) || !grid.length || !Array.isArray(grid[0])) return null;
    const rows = grid.length;
    const cols = grid[0].length;
    const dirs = [[0, 1], [1, 0]];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t1 = getCellType43(grid[r][c]);
        if (!t1) continue;
        for (const [dr, dc] of dirs) {
          const nr = r + dr, nc = c + dc;
          if (nr >= rows || nc >= cols) continue;
          const t2 = getCellType43(grid[nr][nc]);
          if (!t2 || t1 === t2) continue;
          // تبديل مؤقت للتحقق
          const tmp = grid[r][c];
          grid[r][c] = grid[nr][nc];
          grid[nr][nc] = tmp;
          const ok = hasMatchAt43(grid, rows, cols);
          // إرجاع الحالة فوراً
          grid[nr][nc] = grid[r][c];
          grid[r][c] = tmp;
          if (ok) return { r1: r, c1: c, r2: nr, c2: nc, rows, cols };
        }
      }
    }
    return null;
  }

  function showSmartHint43() {
    if (!gameActive43) return;
    clearSmartHint43();
    // v2.8.4: TowerUI already renders an exact native 2.5s tile hint on #tmBoard/PixiJS — avoid misaligned canvas box!
    if (document.getElementById('tmBoard')) return;
    const grid = extractGridFromEngine(activeTowerEngine43);
    const move = findValidSwap43(grid);
    if (!move) return;

    // محاولة تظليل عناصر DOM إن كانت الرقعة مبنية بـ DOM
    const el1 = document.querySelector(`[data-row="${move.r1}"][data-col="${move.c1}"], [data-r="${move.r1}"][data-c="${move.c1}"]`);
    const el2 = document.querySelector(`[data-row="${move.r2}"][data-col="${move.c2}"], [data-r="${move.r2}"][data-c="${move.c2}"]`);
    if (el1 && el2) {
      el1.classList.add('smart-hint-tile43');
      el2.classList.add('smart-hint-tile43');
      hintToastEl.style.display = 'block';
      return;
    }

    // وإلا: رسم إطار وميض دقيق فوق الـ Canvas الخاص بالرقعة
    const boardCanvas = document.querySelector('#towerBoard canvas, #tmBoardCanvas, .tower-board canvas, canvas');
    if (boardCanvas && boardCanvas.offsetParent !== null) {
      const rect = boardCanvas.getBoundingClientRect();
      if (rect.width > 120 && rect.height > 120) {
        const cellW = rect.width / move.cols;
        const cellH = rect.height / move.rows;
        const minC = Math.min(move.c1, move.c2);
        const minR = Math.min(move.r1, move.r2);
        const spanC = move.c1 === move.c2 ? 1 : 2;
        const spanR = move.r1 === move.r2 ? 1 : 2;
        hintBoxEl.style.left = (rect.left + minC * cellW + 2) + 'px';
        hintBoxEl.style.top = (rect.top + minR * cellH + 2) + 'px';
        hintBoxEl.style.width = (spanC * cellW - 4) + 'px';
        hintBoxEl.style.height = (spanR * cellH - 4) + 'px';
        hintBoxEl.style.display = 'block';
        hintToastEl.style.display = 'block';
      }
    }
  }

  function resetIdleHintTimer43() {
    clearSmartHint43();
    clearTimeout(idleHintTimer43);
    if (!gameActive43) return;
    idleHintTimer43 = setTimeout(showSmartHint43, 4000);
  }

  // ربط محرك البرج للتلميح الذكي + وميض آخر 10 ثوانٍ + الاهتزاز المتدرج
  if (window.MoaathTowerEngine && window.MoaathTowerEngine.TowerEngine) {
    const TEProto43 = window.MoaathTowerEngine.TowerEngine.prototype;
    const origStart43 = TEProto43.start;
    const origEmit43 = TEProto43._emit;
    const origFinish43 = TEProto43._finishGame;

    TEProto43.start = function(...args) {
      activeTowerEngine43 = this;
      gameActive43 = true;
      urgencyEl.style.display = 'none';
      const r = origStart43.apply(this, args);
      resetIdleHintTimer43();
      return r;
    };

    TEProto43._emit = function(ev, payload) {
      const r = origEmit43.apply(this, arguments);
      if (ev === 'move' || ev === 'matchCleared') {
        resetIdleHintTimer43();
        const combo = Number((payload && payload.combo) || 1);
        if (ev === 'matchCleared') {
          triggerHaptic43(combo >= 3 ? 'medium' : 'light');
        }
      } else if (ev === 'bossDecision' || ev === 'bossDefeated') {
        triggerHaptic43('heavy');
      }
      // وميض الحواف في آخر 10 ثوانٍ
      const timeLeft = Number(this.timeLeft ?? this.remainingSec ?? (payload && payload.timeLeft) ?? 99);
      if (gameActive43 && timeLeft > 0 && timeLeft <= 10) {
        urgencyEl.style.display = 'block';
      } else {
        urgencyEl.style.display = 'none';
      }
      return r;
    };

    TEProto43._finishGame = function(...args) {
      gameActive43 = false;
      clearTimeout(idleHintTimer43);
      clearSmartHint43();
      urgencyEl.style.display = 'none';
      return origFinish43.apply(this, args);
    };
  }

  document.addEventListener('pointerdown', () => {
    if (gameActive43) resetIdleHintTimer43();
  }, { passive: true });

  // ==========================================================================
  // 3) رد الاعتبار السريع في PvP + تعزيز زر إعادة الجولة السريعة
  // ==========================================================================
  const PVP_REVENGE_KEY = 'moaath_last_pvp_loss_v43';

  function saveLastPvpLoss43(ctx) {
    try { localStorage.setItem(PVP_REVENGE_KEY, JSON.stringify({ ...ctx, at: Date.now() })); } catch (_) {}
  }
  function loadLastPvpLoss43() {
    try {
      const raw = JSON.parse(localStorage.getItem(PVP_REVENGE_KEY) || 'null');
      if (raw && (Date.now() - Number(raw.at || 0)) < 24 * 60 * 60 * 1000) return raw;
    } catch (_) {}
    return null;
  }

  ArenaApp.triggerPvpRevenge43 = function() {
    const loss = loadLastPvpLoss43() || ArenaApp.lastSessionCtx || { gameId: 'tower_match', stakePts: 10 };
    document.getElementById('resultOverlay')?.classList.add('hidden');
    const stake = Math.max(10, Number(loss.stakePts || 10));
    const gid = loss.gameId || 'tower_match';
    if (ArenaApp.toast) ArenaApp.toast(`⚔️ جاري فتح جولة رد الاعتبار (${stake} عملة)...`, false);
    ArenaApp.startFlow(gid, 'pvp_create', stake);
  };

  function ensureRevengeButtonInResult() {
    const resOv = document.getElementById('resultOverlay');
    if (!resOv) return;
    let revBtn = document.getElementById('pvpRevengeBtn43');
    if (!revBtn) {
      revBtn = document.createElement('button');
      revBtn.id = 'pvpRevengeBtn43';
      revBtn.className = 'btn hidden';
      revBtn.style.maxWidth = '260px';
      revBtn.textContent = '⚔️ رد الاعتبار الآن (PvP)';
      revBtn.onclick = () => ArenaApp.triggerPvpRevenge43();
      const quickBtn = document.getElementById('quickRematchBtn');
      if (quickBtn && quickBtn.parentNode) {
        quickBtn.parentNode.insertBefore(revBtn, quickBtn);
      } else {
        resOv.appendChild(revBtn);
      }
    }

    const ctx = ArenaApp.lastSessionCtx || {};
    const resTxt = String(document.getElementById('resultText')?.textContent || '');
    const isPvp = ctx.mode === 'pvp_join' || ctx.mode === 'pvp_create';
    const isLoss = /خسر|هزيم|لم تفز|أقل|تغلب عليك|فاز المنافس/.test(resTxt);

    if (isPvp && isLoss) {
      saveLastPvpLoss43({ gameId: ctx.gameId || 'tower_match', stakePts: Number(ctx.stakePts || 10) });
      revBtn.classList.remove('hidden');
    } else {
      revBtn.classList.add('hidden');
    }

    // تحسين نص زر إعادة الجولة السريعة ليوضح أنه فوري دون إعادة تحميل
    const qBtn = document.getElementById('quickRematchBtn');
    if (qBtn) {
      const modeNames = { record: 'كسر الرقم', weekly: 'الأسبوعية', pvp_create: 'تحدي PvP', pvp_join: 'تحدي PvP' };
      const mLabel = modeNames[ctx.mode] || 'نفس الوضع';
      qBtn.textContent = `⚡ إعادة الجولة فوراً (${mLabel})`;
    }
  }

  // مراقبة ظهور شاشة النتيجة لتفعيل زر رد الاعتبار وتحديث زر الإعادة الفورية
  const resOverlayNode = document.getElementById('resultOverlay');
  if (resOverlayNode) {
    const resObs43 = new MutationObserver(() => {
      if (!resOverlayNode.classList.contains('hidden')) {
        ensureRevengeButtonInResult();
      }
    });
    resObs43.observe(resOverlayNode, { attributes: true, attributeFilter: ['class'] });
  }

  // إظهار شريط «رد الاعتبار السريع» أعلى قائمة PvP إن وُجدت خسارة حديثة
  const origLoadPvp43 = ArenaApp.loadPvpList ? ArenaApp.loadPvpList.bind(ArenaApp) : null;
  if (origLoadPvp43) {
    ArenaApp.loadPvpList = async function(...args) {
      const r = await origLoadPvp43(...args);
      const loss = loadLastPvpLoss43();
      const box = document.getElementById('pvpListContainer');
      if (loss && box && !document.getElementById('pvpRevengeBanner43')) {
        const b = document.createElement('div');
        b.id = 'pvpRevengeBanner43';
        b.className = 'pvp-revenge-banner43';
        b.innerHTML = `
          <div style="font-size:0.74rem;line-height:1.45;">
            <b style="color:#fca5a5;">🔥 فرصة رد الاعتبار السريع</b><br>
            <span style="color:#cbd5e1;">أعد نشر تحدٍ بنفس القيمة (${loss.stakePts} عملة) واستعد هيبتك!</span>
          </div>
          <button type="button" class="btn" style="width:auto;padding:7px 11px;margin:0;font-size:0.74rem;background:linear-gradient(135deg,#dc2626,#991b1b);color:#fff;" onclick="ArenaApp.triggerPvpRevenge43()">⚔️ رد الاعتبار</button>
        `;
        box.parentNode.insertBefore(b, box);
      }
      return r;
    };
  }
})();



// دعم شراء الشخصيات بالعملات وفق أسعار الإدارة (v44)
(function initCharBuyV44() {
  if (typeof ArenaApp === 'undefined') return;
  ArenaApp.buyCharacter = async function(charId) {
    const res = await this.api('/character/buy', { characterId: charId });
    if (res && res.ok) {
      if (this.toast) this.toast(res.message || '🎉 تم شراء الشخصية بنجاح!', false);
      if (typeof this.syncProfile === 'function') await this.syncProfile();
      if (typeof this.renderCharacters === 'function') this.renderCharacters();
    }
    return res;
  };
})();



// ============================================================================
// المرحلة 45: نظام القدرات الخفيفة للمقاتلين (مرة واحدة فقط في الجولة)
// - صفر نقاط إضافية (0 Score) وصفر وقت إضافي (لا يخل بتوازن المنافسات النقدية)
// - شروط تفعيل مهارية صعبة نسبياً (كومبو ×6 أو مطابقة خماسية أو بلوغ الطابق 5)
// - سقف قوة متكافئ تماماً بين المقاتلين الأساسيين ومقاتلي النخبة VIP
// ============================================================================
(function initWarriorAbilitiesPhase45() {
  if (typeof ArenaApp === 'undefined') return;

  const WARRIOR_ABILITIES_45 = {
    hero_kael: { title: 'ضربة اللهب', guild: '⚔️ مسار السندان', trigger: 'بلوغ الطابق 5', effect: '⚔️ مسار السندان: كسر قفل حجرين بهالة نارية وشحن 6 حركات', color: '#f97316' },
    hero_lyra: { title: 'ومضة الساعة', guild: '⏳ مسار الزمن', trigger: 'كومبو ×5', effect: '⏳ مسار الزمن: إبراز أفضل مطابقة + شحن سريع 5 حركات', color: '#38bdf8' },
    hero_sera: { title: 'درع الإشراق', guild: '☀️ مسار الفجر', trigger: 'بلوغ الطابق 5', effect: '☀️ مسار الفجر: صد أول تشتيت للزعيم وشحن 6 حركات', color: '#fbbf24' },
    hero_vulkan: { title: 'حمم الأتون', guild: '⚔️ مسار السندان', trigger: 'بلوغ الطابق 5', effect: '⚔️ مسار السندان: كسر قفل حجرين بهالة نارية وشحن 6 حركات', color: '#ef4444' },
    hero_elara: { title: 'رمل التوازن', guild: '⏳ مسار الزمن', trigger: 'كومبو ×5', effect: '⏳ مسار الزمن: إبراز أفضل مطابقة + شحن سريع 5 حركات', color: '#ec4899' },
    hero_zane: { title: 'اندفاع الرعد', guild: '⚡ مسار العاصفة', trigger: 'كومبو ×5', effect: '⚡ مسار العاصفة: شرارة كومبو وتنظيف الرؤية + شحن 5 حركات', color: '#22c55e' },
    hero_thorin: { title: 'زلزال السندان', guild: '⚔️ مسار السندان', trigger: 'بلوغ الطابق 5', effect: '⚔️ مسار السندان: كسر قفل حجرين بهالة نارية وشحن 6 حركات', color: '#d97706' },
    hero_darius: { title: 'بصيرة السبائك', guild: '☀️ مسار الفجر', trigger: 'بلوغ الطابق 5', effect: '☀️ مسار الفجر: صد أول تشتيت للزعيم وشحن 6 حركات', color: '#14b8a6' },
    hero_freya: { title: 'تطهير الساحة', guild: '☀️ مسار الفجر', trigger: 'بلوغ الطابق 5', effect: '☀️ مسار الفجر: صد أول تشتيت للزعيم وشحن 6 حركات', color: '#a78bfa' },
    hero_magnus: { title: 'مطرقة البركان', guild: '⚔️ مسار السندان', trigger: 'بلوغ الطابق 5', effect: '⚔️ مسار السندان: كسر قفل حجرين بهالة نارية وشحن 6 حركات', color: '#ea580c' },
    hero_valerian: { title: 'وهج الصهر', guild: '⚔️ مسار السندان', trigger: 'بلوغ الطابق 5', effect: '⚔️ مسار السندان: كسر قفل حجرين بهالة نارية وشحن 6 حركات', color: '#dc2626' },
    hero_auria: { title: 'هالة الشروق', guild: '☀️ مسار الفجر', trigger: 'بلوغ الطابق 5', effect: '☀️ مسار الفجر: صد أول تشتيت للزعيم وشحن 6 حركات', color: '#facc15' },
    hero_nyx: { title: 'قطع الظلال', guild: '⚡ مسار العاصفة', trigger: 'كومبو ×5', effect: '⚡ مسار العاصفة: شرارة كومبو وتنظيف الرؤية + شحن 5 حركات', color: '#8b5cf6' },
    hero_orion: { title: 'مدار الكواكب', guild: '⏳ مسار الزمن', trigger: 'كومبو ×5', effect: '⏳ مسار الزمن: إبراز أفضل مطابقة + شحن سريع 5 حركات', color: '#06b6d4' },
    hero_raiden: { title: 'عاصفة الصواعق', guild: '⚡ مسار العاصفة', trigger: 'كومبو ×5', effect: '⚡ مسار العاصفة: شرارة كومبو وتنظيف الرؤية + شحن 5 حركات', color: '#3b82f6' },
    hero_musashi: { title: 'سيف السكون', guild: '⚡ مسار العاصفة', trigger: 'كومبو ×5', effect: '⚡ مسار العاصفة: شرارة كومبو وتنظيف الرؤية + شحن 5 حركات', color: '#9333ea' },
    hero_kronos: { title: 'تجميد الدهر', guild: '⏳ مسار الزمن', trigger: 'كومبو ×5', effect: '⏳ مسار الزمن: إبراز أفضل مطابقة + شحن سريع 5 حركات', color: '#22d3ee' },
    hero_solaris: { title: 'شعاع المجرة', guild: '☀️ مسار الفجر', trigger: 'بلوغ الطابق 5', effect: '☀️ مسار الفجر: صد أول تشتيت للزعيم وشحن 6 حركات', color: '#c084fc' }
  };
  if (window.LEGACY_TO_HERO_MAP) {
    Object.entries(window.LEGACY_TO_HERO_MAP).forEach(([o, n]) => { if (!WARRIOR_ABILITIES_45[o] && WARRIOR_ABILITIES_45[n]) WARRIOR_ABILITIES_45[o] = WARRIOR_ABILITIES_45[n]; });
  }

  window.ArenaWarriorAbilities45 = {
    catalog: WARRIOR_ABILITIES_45,
    usedThisRound: false,
    activeCharId: 'hero_kael',
    wardActive: false,

    reset(charId) {
      this.usedThisRound = false;
      this.wardActive = false;
      this.activeCharId = String(charId || (ArenaApp.profile && ArenaApp.profile.activeCharacterId) || 'buddy');
      this.renderHud();
    },

    getAbility(charId) {
      return WARRIOR_ABILITIES_45[charId || this.activeCharId] || WARRIOR_ABILITIES_45.hero_kael;
    },

    renderHud() {
      let badge = document.getElementById('warriorAbilityHud45');
      if (!document.getElementById('gameOverlay') || document.getElementById('gameOverlay').classList.contains('hidden')) {
        // Check if Tower UI is visible
        const tVisible = document.querySelector('#towerBoard, .tower-board, #tmBoardCanvas');
        if (!tVisible || tVisible.offsetParent === null) {
          if (badge) badge.remove();
          return;
        }
      }
      const ab = this.getAbility();
      if (!badge) {
        badge = document.createElement('div');
        badge.id = 'warriorAbilityHud45';
        badge.style.cssText = `
          position:fixed; bottom:12px; right:12px; z-index:940;
          padding:5px 10px; border-radius:10px; font-size:0.68rem; font-weight:800;
          background:rgba(15,23,42,0.9); border:1px solid ${ab.color};
          color:#f8fafc; pointer-events:none; box-shadow:0 4px 12px rgba(0,0,0,0.45);
        `;
        document.body.appendChild(badge);
      }
      badge.style.borderColor = this.usedThisRound ? 'rgba(148,163,184,0.35)' : ab.color;
      badge.style.opacity = this.usedThisRound ? '0.62' : '1';
      badge.innerHTML = this.usedThisRound
        ? `✅ <span>${ab.title}</span> <small style="color:#94a3b8;">(استُخدمت)</small>`
        : `⚔️ <span style="color:${ab.color};">${ab.title}</span> <small style="color:#cbd5e1;">(${ab.trigger})</small>`;
    },

    tryActivate(reason, payload, engineRef) {
      if (this.usedThisRound) return false;
      const ab = this.getAbility();
      const combo = Number((payload && payload.combo) || 0);
      const cleared = Number((payload && (payload.clearedCount || payload.count || payload.matched)) || 0);
      const floor = Number((payload && (payload.floor || payload.highestFloor)) || (engineRef && engineRef.floor) || 0);

      let met = false;
      if (ab.trigger === 'كومبو ×6' && combo >= 6) met = true;
      else if (ab.trigger === 'مطابقة خماسية' && cleared >= 5) met = true;
      else if (ab.trigger === 'بلوغ الطابق 5' && floor >= 5) met = true;
      if (!met) return false;

      this.usedThisRound = true;
      if (ab.kind === 'ward') this.wardActive = true;

      // تنفيذ التأثير الخفيف المتوازن (0 نقاط، 0 وقت إضافي)
      if (ab.kind === 'unlock2' && engineRef && engineRef.board && Array.isArray(engineRef.board.grid)) {
        let unlocked = 0;
        for (const row of engineRef.board.grid) {
          for (const cell of row) {
            if (cell && typeof cell === 'object' && (cell.locked || cell.frozen)) {
              cell.locked = 0;
              cell.frozen = false;
              unlocked++;
              if (unlocked >= 2) break;
            }
          }
          if (unlocked >= 2) break;
        }
      }

      if (typeof JuiceVFX !== 'undefined' && JuiceVFX.spawnBurst) {
        JuiceVFX.spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ab.color, 18);
      }
      if (ArenaApp.toast) {
        ArenaApp.toast(`⚔️ تفعيل قدرة المقاتل (${ab.title}): ${ab.effect}`, false);
      }
      this.renderHud();
      return true;
    }
  };

  // ربط بداية الجلسة ومحرك البرج
  const prevStartSes45 = ArenaApp.startSession ? ArenaApp.startSession.bind(ArenaApp) : null;
  if (prevStartSes45) {
    ArenaApp.startSession = async function(...args) {
      const res = await prevStartSes45(...args);
      if (res && res.sessionId) {
        window.ArenaWarriorAbilities45.reset(res.characterId);
      }
      return res;
    };
  }

  if (window.MoaathTowerEngine && window.MoaathTowerEngine.TowerEngine) {
    const TEProto45 = window.MoaathTowerEngine.TowerEngine.prototype;
    const origStart45 = TEProto45.start;
    const origEmit45 = TEProto45._emit;
    const origFinish45 = TEProto45._finishGame;

    TEProto45.start = function(...args) {
      const r = origStart45.apply(this, args);
      window.ArenaWarriorAbilities45.reset(ArenaApp.profile && ArenaApp.profile.activeCharacterId);
      return r;
    };
    TEProto45._emit = function(ev, payload) {
      const r = origEmit45.apply(this, arguments);
      if (ev === 'matchCleared' || ev === 'combo' || ev === 'floorCleared') {
        window.ArenaWarriorAbilities45.tryActivate(ev, payload, this);
      }
      return r;
    };
    TEProto45._finishGame = function(...args) {
      document.getElementById('warriorAbilityHud45')?.remove();
      return origFinish45.apply(this, args);
    };
  }

  // إظهار بطاقة قدرة وسعر كل مقاتل داخل شاشة اختيار الشخصيات
  const origRenderChars45 = ArenaApp.renderCharacters ? ArenaApp.renderCharacters.bind(ArenaApp) : null;
  if (origRenderChars45) {
    ArenaApp.renderCharacters = function(...args) {
      const res = origRenderChars45(...args);
      setTimeout(() => {
        const prices = (ArenaApp.profile && ArenaApp.profile.charPrices) || {};
        const unlockedMap = (ArenaApp.profile && ArenaApp.profile.unlockedChars) || {};
        document.querySelectorAll('.char-card').forEach((card) => {
          if (card.querySelector('.char-ab-meta45')) return;
          let cid = card.getAttribute('data-char-id') || '';
          if (!cid) {
            const btn = card.querySelector('[onclick*="selectCharacter"]');
            const oc = (btn && btn.getAttribute('onclick')) || '';
            const m = oc.match(/selectCharacter\(['"]([^'"]+)['"]\)/);
            if (m) cid = m[1];
          }
          if (!cid || !WARRIOR_ABILITIES_45[cid]) return;
          const ab = WARRIOR_ABILITIES_45[cid];
          const price = Number(prices[cid] || 0);
          const metaDiv = document.createElement('div');
          metaDiv.className = 'char-ab-meta45';
          metaDiv.style.cssText = 'margin-top:6px;padding-top:5px;border-top:1px dashed rgba(148,163,184,0.22);font-size:0.66rem;line-height:1.45;text-align:right;color:#cbd5e1;';
          metaDiv.innerHTML = `
            <div style="color:${ab.color};font-weight:900;">✨ ${ab.title} <span style="color:#94a3b8;font-weight:600;">(${ab.trigger})</span></div>
            <div>${ab.effect}</div>
            
          `;
          card.appendChild(metaDiv);
        });
      }, 60);
      return res;
    };
  }
})();



// ============================================================================
// المرحلة 46: حزمة ترقية المؤثرات السينمائية المتوازنة (v46)
// تجمع بين إبهار الإعلان وسلاسة رؤية الرقعة للاعب المحترف (60 FPS):
// 1. شرارات متوهجة حادة (Additive Glow Sparks) بدلاً من الدوائر المسطّحة الكبيرة
// 2. قوس برق متوهج (Lightning Arc) عند التفجير والضربات الحاسمة
// 3. طيران العملات الذهبية نحو عداد النقاط + شرارات ضرر متجهة نحو شريط صحة الزعيم
// 4. بوابة انتقال سريعة بين الطوابق (0.42s Portal Swirl) دون حجب الرقعة طويلاً
// 5. حوض جزيئات محكوم (Max 55 particles) + مفتاح تبديل جودة المؤثرات (سينمائي / خفيف)
// ============================================================================
(function initCinematicBalancedVfxPhase46() {
  if (typeof ArenaApp === 'undefined') return;

  const PREF_KEY = 'moaath_vfx_mode_v46'; // 'cinematic' | 'lite'
  let vfxMode = localStorage.getItem(PREF_KEY) || 'cinematic';

  const STYLE_ID = 'vfxPhase46Styles';
  if (!document.getElementById(STYLE_ID)) {
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
      #vfx46Canvas {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        z-index: 935;
      }
      @keyframes portalSwirl46 {
        0%   { opacity: 0; transform: translate(-50%, -50%) scale(0.45) rotate(0deg); }
        35%  { opacity: 0.92; transform: translate(-50%, -50%) scale(1.08) rotate(135deg); }
        100% { opacity: 0; transform: translate(-50%, -50%) scale(1.55) rotate(270deg); }
      }
      #floorPortal46 {
        position: fixed;
        left: 50%;
        top: 50%;
        width: 240px;
        height: 240px;
        border-radius: 50%;
        pointer-events: none;
        z-index: 942;
        display: none;
        background:
          conic-gradient(from 0deg, transparent 0deg, rgba(16,185,129,0.75) 75deg, rgba(56,189,248,0.85) 150deg, transparent 220deg, rgba(250,204,21,0.55) 300deg, transparent 360deg);
        -webkit-mask-image: radial-gradient(circle, transparent 36%, #000 56%, #000 74%, transparent 95%);
        mask-image: radial-gradient(circle, transparent 36%, #000 56%, #000 74%, transparent 95%);
        box-shadow: 0 0 36px rgba(16, 185, 129, 0.45);
      }
      #floorPortal46.active46 {
        display: block;
        animation: portalSwirl46 0.44s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes hudPulse46 {
        0%   { transform: scale(1); filter: brightness(1); }
        45%  { transform: scale(1.08); filter: brightness(1.45); }
        100% { transform: scale(1); filter: brightness(1); }
      }
      .hud-hit-flash46 {
        animation: hudPulse46 0.24s ease-out;
      }
      #vfx46ToggleBtn {
        position: fixed;
        bottom: 12px;
        left: 12px;
        z-index: 941;
        padding: 5px 9px;
        border-radius: 10px;
        border: 1px solid rgba(56, 189, 248, 0.45);
        background: rgba(15, 23, 42, 0.86);
        color: #e2e8f0;
        font-size: 0.66rem;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0,0,0,0.4);
      }
    `;
    document.head.appendChild(st);
  }

  let portalEl = document.getElementById('floorPortal46');
  if (!portalEl) {
    portalEl = document.createElement('div');
    portalEl.id = 'floorPortal46';
    document.body.appendChild(portalEl);
  }

  const MAX_PARTICLES_46 = 55;
  const MAX_ARCS_46 = 8;
  const MAX_FLYERS_46 = 14;

  const VfxEngine46 = {
    canvas: null,
    ctx: null,
    sparks: [],
    arcs: [],
    flyers: [],
    raf: null,
    lastPointer: { x: window.innerWidth * 0.5, y: window.innerHeight * 0.52 },

    ensure() {
      const tOv92 = document.getElementById('moaathTowerOverlay');
      if (vfxMode === 'lite' || (tOv92 && tOv92.style.display !== 'none')) return null;
      if (!this.canvas) {
        const c = document.createElement('canvas');
        c.id = 'vfx46Canvas';
        document.body.appendChild(c);
        this.canvas = c;
        this.ctx = c.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize(), { passive: true });
      }
      return this.ctx;
    },

    resize() {
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(window.innerWidth * dpr);
      this.canvas.height = Math.floor(window.innerHeight * dpr);
      if (this.ctx) this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },

    findTargetRect(selectors, fallbackX, fallbackY) {
      for (const sel of selectors) {
        const el = document.querySelector(sel);
        if (el && el.offsetParent !== null) {
          const r = el.getBoundingClientRect();
          if (r.width > 4 && r.height > 4) {
            return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5, el };
          }
        }
      }
      return { x: fallbackX, y: fallbackY, el: null };
    },

    // 1) شرارات متوهجة حادة وسريعة التلاشي (تستبدل الدوائر المسطّحة الكبيرة)
    emitSparks(x, y, color = '#fde047', count = 12) {
      if (!this.ensure()) return;
      const n = Math.min(count, 18);
      for (let i = 0; i < n; i++) {
        if (this.sparks.length >= MAX_PARTICLES_46) this.sparks.shift();
        const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.55;
        const spd = 2.4 + Math.random() * 5.2;
        this.sparks.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.1,
          len: 7 + Math.random() * 9,
          life: 1,
          decay: 0.048 + Math.random() * 0.028,
          color
        });
      }
      this.startLoop();
    },

    // 2) قوس برق متوهج بين نقطتين
    emitLightningArc(x1, y1, x2, y2, color = '#38bdf8') {
      if (!this.ensure()) return;
      if (this.arcs.length >= MAX_ARCS_46) this.arcs.shift();
      const segs = 6;
      const pts = [{ x: x1, y: y1 }];
      for (let i = 1; i < segs; i++) {
        const t = i / segs;
        const jitter = (1 - Math.abs(t - 0.5) * 1.4) * 14;
        pts.push({
          x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter,
          y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter
        });
      }
      pts.push({ x: x2, y: y2 });
      this.arcs.push({ pts, color, life: 1, decay: 0.085 });
      this.startLoop();
    },

    // 3) طيران العملات الذهبية نحو عداد النقاط + شرارات ضرر نحو شريط صحة الزعيم
    emitScoreAndBossTrails(originX, originY, combo = 1) {
      if (!this.ensure()) return;
      const scoreTarget = this.findTargetRect(
        ['[id*="score"]', '[id*="Score"]', '.tm-score', '.hud-score'],
        window.innerWidth * 0.25,
        36
      );
      const bossTarget = this.findTargetRect(
        ['[id*="bossHp"]', '[id*="boss-hp"]', '.boss-hp-bar', '.tm-boss-bar', '#tm10BossTip'],
        window.innerWidth * 0.5,
        78
      );

      const coinCount = Math.min(3, Math.max(1, Math.floor(combo / 2) + 1));
      for (let i = 0; i < coinCount; i++) {
        if (this.flyers.length >= MAX_FLYERS_46) this.flyers.shift();
        this.flyers.push({
          kind: 'coin',
          x: originX + (Math.random() - 0.5) * 26,
          y: originY + (Math.random() - 0.5) * 18,
          tx: scoreTarget.x,
          ty: scoreTarget.y,
          targetEl: scoreTarget.el,
          t: 0,
          speed: 0.055 + Math.random() * 0.02,
          color: '#facc15'
        });
      }

      if (this.flyers.length < MAX_FLYERS_46) {
        this.flyers.push({
          kind: 'bossHit',
          x: originX,
          y: originY,
          tx: bossTarget.x,
          ty: bossTarget.y,
          targetEl: bossTarget.el,
          t: 0,
          speed: 0.068,
          color: '#fb7185'
        });
      }
      this.startLoop();
    },

    // 4) بوابة انتقال سريعة بين الطوابق (0.44s)
    triggerFloorPortal() {
      if (!portalEl) return;
      portalEl.classList.remove('active46');
      void portalEl.offsetWidth;
      portalEl.classList.add('active46');
      this.emitSparks(window.innerWidth * 0.5, window.innerHeight * 0.5, '#34d399', 16);
      setTimeout(() => portalEl && portalEl.classList.remove('active46'), 460);
    },

    startLoop() {
      if (this.raf) return;
      const tick = () => {
        const ctx = this.ensure();
        if (!ctx) {
          this.sparks = []; this.arcs = []; this.flyers = [];
          this.raf = null;
          return;
        }
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // رسم الشرارات المتوهجة
        for (let i = this.sparks.length - 1; i >= 0; i--) {
          const s = this.sparks[i];
          s.x += s.vx;
          s.y += s.vy;
          s.vy += 0.16;
          s.life -= s.decay;
          if (s.life <= 0) { this.sparks.splice(i, 1); continue; }
          ctx.globalAlpha = Math.max(0, s.life);
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - s.vx * 2.1, s.y - s.vy * 2.1);
          ctx.stroke();
        }

        // رسم أقواس البرق
        for (let i = this.arcs.length - 1; i >= 0; i--) {
          const a = this.arcs[i];
          a.life -= a.decay;
          if (a.life <= 0) { this.arcs.splice(i, 1); continue; }
          ctx.globalAlpha = Math.max(0, a.life);
          ctx.strokeStyle = a.color;
          ctx.lineWidth = 3.2;
          ctx.shadowBlur = 12;
          ctx.shadowColor = a.color;
          ctx.beginPath();
          a.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        // رسم العملات الطائرة وضربات الزعيم
        for (let i = this.flyers.length - 1; i >= 0; i--) {
          const f = this.flyers[i];
          f.t += f.speed;
          const ease = 1 - Math.pow(1 - Math.min(1, f.t), 3);
          const cx = f.x + (f.tx - f.x) * ease;
          const cy = f.y + (f.ty - f.y) * ease - Math.sin(ease * Math.PI) * 26;
          ctx.globalAlpha = 1 - Math.max(0, (f.t - 0.75) * 4);
          if (f.kind === 'coin') {
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fef9c3';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          } else {
            ctx.fillStyle = '#fb7185';
            ctx.beginPath();
            ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
            ctx.fill();
          }
          if (f.t >= 1) {
            if (f.targetEl) {
              f.targetEl.classList.remove('hud-hit-flash46');
              void f.targetEl.offsetWidth;
              f.targetEl.classList.add('hud-hit-flash46');
            }
            this.flyers.splice(i, 1);
          }
        }

        ctx.restore();

        if (this.sparks.length || this.arcs.length || this.flyers.length) {
          this.raf = requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
          this.raf = null;
        }
      };
      this.raf = requestAnimationFrame(tick);
    }
  };

  document.addEventListener('pointerdown', (e) => {
    VfxEngine46.lastPointer = { x: e.clientX, y: e.clientY };
  }, { passive: true });

  // ربط أحداث محرك البرج (مطابقة، كومبو، برق/تدمير، انتقال طابق)
  if (window.MoaathTowerEngine && window.MoaathTowerEngine.TowerEngine) {
    const TEProto46 = window.MoaathTowerEngine.TowerEngine.prototype;
    const origEmit46 = TEProto46._emit;

    TEProto46._emit = function(ev, payload) {
      const r = origEmit46.apply(this, arguments);
      const ox = VfxEngine46.lastPointer.x;
      const oy = VfxEngine46.lastPointer.y;
      if (ev === 'matchCleared' || ev === 'combo') {
        const combo = Number((payload && payload.combo) || 1);
        const colors = ['#38bdf8', '#facc15', '#34d399', '#c084fc', '#fb7185'];
        const col = colors[(combo - 1) % colors.length];
        VfxEngine46.emitSparks(ox, oy, col, combo >= 3 ? 16 : 9);
        VfxEngine46.emitScoreAndBossTrails(ox, oy, combo);
        if (combo >= 4) {
          VfxEngine46.emitLightningArc(ox - 55, oy - 24, ox + 55, oy + 24, '#facc15');
        }
      } else if (ev === 'skillUsed' || ev === 'powerUsed') {
        VfxEngine46.emitLightningArc(ox - 80, oy, ox + 80, oy, '#38bdf8');
        VfxEngine46.emitSparks(ox, oy, '#38bdf8', 16);
      } else if (ev === 'floorCleared' || ev === 'bossDefeated') {
        VfxEngine46.triggerFloorPortal();
      }
      return r;
    };
  }

  // زر تبديل سريع للجودة (سينمائي / خفيف) أثناء اللعب
  function syncToggleBtn46() {
    const tVisible = document.querySelector('#towerBoard, .tower-board, #tmBoardCanvas');
    let btn = document.getElementById('vfx46ToggleBtn');
    if (!tVisible || tVisible.offsetParent === null) {
      if (btn) btn.remove();
      return;
    }
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'vfx46ToggleBtn';
      btn.type = 'button';
      btn.onclick = () => {
        vfxMode = (vfxMode === 'cinematic') ? 'lite' : 'cinematic';
        localStorage.setItem(PREF_KEY, vfxMode);
        if (vfxMode === 'lite') {
          document.body.classList.add('lite-fx');
          const c = document.getElementById('vfx46Canvas');
          if (c) c.remove();
          VfxEngine46.canvas = null; VfxEngine46.ctx = null;
        } else {
          document.body.classList.remove('lite-fx');
          VfxEngine46.emitSparks(window.innerWidth * 0.5, window.innerHeight * 0.45, '#38bdf8', 12);
        }
        syncToggleBtn46();
        if (ArenaApp.toast) {
          ArenaApp.toast(vfxMode === 'cinematic' ? '✨ تم تفعيل المؤثرات السينمائية المتوازنة' : '⚡ تم تفعيل وضع المؤثرات الخفيفة للبطارية', false);
        }
      };
      document.body.appendChild(btn);
    }
    btn.textContent = vfxMode === 'cinematic' ? '✨ سينمائي' : '⚡ خفيف';
  }

  if (vfxMode === 'lite') document.body.classList.add('lite-fx');
  setInterval(syncToggleBtn46, 1000);
})();



// ============================================================================
// المرحلة 47: إصلاح حفظ أسعار الشخصيات (api بدلاً من adminApi) وضمان تحديث الصور (?v=48)
// ============================================================================
(function initFixPhase47() {
  if (typeof ArenaApp === 'undefined') return;
  const IMG_VER_47 = 'v48';

  // ضمان إلحاق ?v=48 بأي رابط صورة شخصية أو حارس إذا لم يكن مضافاً
  function bustCharOrGuardianUrl47(url) {
    if (!url || typeof url !== 'string') return url;
    if ((url.includes('/assets/chars/') || url.includes('/assets/guardians/')) && !url.includes('v=')) {
      return url + (url.includes('?') ? '&' : '?') + 'v=' + IMG_VER_47;
    }
    return url;
  }

  // مراقبة أي <img> تحت assets/chars أو assets/guardians لتحديث إصدارها فوراً
  const imgObs47 = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'attributes' && m.attributeName === 'src' && m.target && m.target.tagName === 'IMG') {
        const nu = bustCharOrGuardianUrl47(m.target.getAttribute('src'));
        if (nu && nu !== m.target.getAttribute('src')) {
          m.target.setAttribute('src', nu);
        }
      }
    }
  });
  imgObs47.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['src'] });

  // تحديث بطاقات الشخصيات فوراً عند فتح تبويب الملف الشخصي
  const origRenderChars47 = ArenaApp.renderCharacters ? ArenaApp.renderCharacters.bind(ArenaApp) : null;
  if (origRenderChars47) {
    ArenaApp.renderCharacters = function(...args) {
      const r = origRenderChars47(...args);
      const grid = document.getElementById('charactersGrid');
      if (grid) {
        grid.querySelectorAll('img').forEach((im) => {
          const fixedSrc = bustCharOrGuardianUrl47(im.getAttribute('src'));
          if (fixedSrc && fixedSrc !== im.getAttribute('src')) im.setAttribute('src', fixedSrc);
        });
      }
      return r;
    };
  }
})();



// ============================================================================
// المرحلة 48: حزمة الإصلاحات الشاملة والتفاعلات الخارقة (v48)
// 1. تصحيح وتوحيد أسماء الشخصيات الـ 18 لتتطابق مع المقاتلين الواقعيين
// 2. تحديث اسم وصورة الشخصية في الصفحة الرئيسية فوراً عند التبديل
// 3. ضبط صوت دقات القلب ليعمل حصراً في آخر 8 ثوانٍ لكل جولة
// 4. تفاعلات الدمج الخارق (قنبلة + مدفع صف / قنبلة + جوكر / قنبلة + كومبو عالٍ)
// ============================================================================
(function initMasterFixesPhase48() {
  if (typeof ArenaApp === 'undefined') return;

  const WARRIOR_NAMES_48 = {
    buddy:          'بندق - مقاتل الفجر',
    lolo:           'لولو - فارسة الرياح',
    noor:           'نور - حارسة النور',
    chef:           'الشيف - حدّاد اللهب',
    pastry:         'ليث - خيميائي القصر',
    athlete:        'الرياضي - مبارز السرعة',
    sheikh:         'الشيخ - حكيم الحصن',
    saver:          'المدخر - حارس الخزائن',
    homemaker:      'طارق - قائد الميدان',
    coach_sakhr:    'كابتن صخر - قائد الحمم',
    grand_chef:     'الشيف الكبير - سيد الأفران',
    princess_layla: 'الأميرة ليلى - ملكة الصقيع',
    butler_farid:   'السيد فريد - نبيل الظلال',
    friend_fadi:    'فادي - فارس العاصفة',
    anime_zain:     'زين - سيد الصواعق',
    anime_ryu:      'ريو - ساموراي الظل',
    anime_ritaj:    'ريتاج - فارسة الكريستال',
    friend_saad:    'سعد - إمبراطور المجرة'
  };

  // 1) تحديث أسماء الشخصيات في ARENA_CHARACTERS فور تحميل الصفحة
  if (Array.isArray(window.ARENA_CHARACTERS)) {
    window.ARENA_CHARACTERS.forEach((ch) => {
      if (ch && WARRIOR_NAMES_48[ch.id]) ch.name = WARRIOR_NAMES_48[ch.id];
    });
  }

  // 2) مزامنة اسم وصورة الشخصية في الصفحة الرئيسية فوراً عند التبديل أو المزامنة
  function syncHomeCompanion48(charId) {
    const cid = String(charId || (ArenaApp.profile && ArenaApp.profile.activeCharacterId) || 'buddy');
    const nameEl = document.getElementById('companionName');
    const imgEl = document.getElementById('companionImg');
    if (nameEl) {
      nameEl.textContent = WARRIOR_NAMES_48[cid] || cid;
    }
    if (imgEl) {
      const url86 = (window.ArenaVoice && window.ArenaVoice.getCharImgUrl) ? window.ArenaVoice.getCharImgUrl(cid) : `./assets/chars/${cid}.jpg?v=86`;
      imgEl.onerror = () => {
        imgEl.onerror = null;
        imgEl.src = (window.ArenaVoice && window.ArenaVoice.getCharFallbackSvg) ? window.ArenaVoice.getCharFallbackSvg(cid) : './assets/chars/hero_kael.webp';
      };
      imgEl.src = url86;
    }
  }

  const origSelChar48 = ArenaApp.selectCharacter ? ArenaApp.selectCharacter.bind(ArenaApp) : null;
  if (origSelChar48) {
    ArenaApp.selectCharacter = async function(characterId) {
      const res = await origSelChar48(characterId);
      syncHomeCompanion48(characterId);
      return res;
    };
  }

  const origSyncProf48 = ArenaApp.syncProfile ? ArenaApp.syncProfile.bind(ArenaApp) : null;
  if (origSyncProf48) {
    ArenaApp.syncProfile = async function(...args) {
      const res = await origSyncProf48(...args);
      syncHomeCompanion48(ArenaApp.profile && ArenaApp.profile.activeCharacterId);
      return res;
    };
  }

  // 3) ضبط صوت دقات القلب ليكون في آخر 8 ثوانٍ فقط لكل جولة
  let lastRoundTimeLeft48 = 99;
  if (typeof MythicFX !== 'undefined' && typeof MythicFX.playHeartbeat === 'function') {
    const origBeat48 = MythicFX.playHeartbeat.bind(MythicFX);
    MythicFX.playHeartbeat = function() {
      if (lastRoundTimeLeft48 > 8 || lastRoundTimeLeft48 <= 0) return;
      return origBeat48();
    };
  }

  // 4) تفاعلات الدمج الخارق (قنبلة + ضربة خارقة أخرى)
  const STYLE_ID = 'superComboV48Styles';
  if (!document.getElementById(STYLE_ID)) {
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
      @keyframes superComboBanner48 {
        0%   { opacity: 0; transform: translate(-50%, -18px) scale(0.85); }
        18%  { opacity: 1; transform: translate(-50%, 0px) scale(1.06); }
        82%  { opacity: 1; transform: translate(-50%, 0px) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -14px) scale(0.95); }
      }
      #superComboBanner48 {
        position: fixed;
        top: 96px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 960;
        padding: 7px 16px;
        border-radius: 999px;
        font-size: 0.82rem;
        font-weight: 900;
        color: #fff;
        background: linear-gradient(135deg, #dc2626, #f59e0b, #7c3aed);
        border: 1.5px solid #fef08a;
        box-shadow: 0 0 24px rgba(245, 158, 11, 0.75);
        pointer-events: none;
        display: none;
        white-space: nowrap;
      }
      #superComboBanner48.show48 {
        display: block;
        animation: superComboBanner48 1.35s ease forwards;
      }
      @keyframes megaCrossWave48 {
        0%   { opacity: 0.95; transform: scale(0.2); }
        100% { opacity: 0; transform: scale(1.45); }
      }
      #megaCrossFx48 {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 955;
        display: none;
        background:
          linear-gradient(90deg, transparent 46%, rgba(250,204,21,0.75) 50%, transparent 54%),
          linear-gradient(0deg, transparent 46%, rgba(56,189,248,0.75) 50%, transparent 54%);
      }
      #megaCrossFx48.fire48 {
        display: block;
        animation: megaCrossWave48 0.42s ease-out forwards;
      }
    `;
    document.head.appendChild(st);
  }

  let comboBannerEl = document.getElementById('superComboBanner48');
  if (!comboBannerEl) {
    comboBannerEl = document.createElement('div');
    comboBannerEl.id = 'superComboBanner48';
    document.body.appendChild(comboBannerEl);
  }
  let megaCrossEl = document.getElementById('megaCrossFx48');
  if (!megaCrossEl) {
    megaCrossEl = document.createElement('div');
    megaCrossEl.id = 'megaCrossFx48';
    document.body.appendChild(megaCrossEl);
  }

  let recentPower48 = { type: '', at: 0 };

  function triggerSuperComboReaction48(title, color) {
    if (comboBannerEl) {
      comboBannerEl.textContent = title;
      comboBannerEl.classList.remove('show48');
      void comboBannerEl.offsetWidth;
      comboBannerEl.classList.add('show48');
    }
    if (megaCrossEl) {
      megaCrossEl.classList.remove('fire48');
      void megaCrossEl.offsetWidth;
      megaCrossEl.classList.add('fire48');
    }
    if (typeof MythicFX !== 'undefined' && MythicFX.tone) {
      MythicFX.tone(180, 0.14, 'sawtooth', 0.16);
      setTimeout(() => MythicFX.tone(520, 0.18, 'triangle', 0.14), 70);
    }
    if (navigator.vibrate) {
      try { navigator.vibrate([35, 20, 50]); } catch (_) {}
    }
  }

  if (window.MoaathTowerEngine && window.MoaathTowerEngine.TowerEngine) {
    const TEProto48 = window.MoaathTowerEngine.TowerEngine.prototype;
    const origStart48 = TEProto48.start;
    const origEmit48 = TEProto48._emit;

    TEProto48.start = function(...args) {
      lastRoundTimeLeft48 = 99;
      recentPower48 = { type: '', at: 0 };
      return origStart48.apply(this, args);
    };

    TEProto48._emit = function(ev, payload) {
      const tLeft = Number(this.timeLeft ?? this.remainingSec ?? (payload && payload.timeLeft) ?? lastRoundTimeLeft48);
      if (!isNaN(tLeft)) lastRoundTimeLeft48 = tLeft;

      // تشغيل دقات القلب حصراً في آخر 8 ثوانٍ
      if (lastRoundTimeLeft48 > 0 && lastRoundTimeLeft48 <= 8) {
        if (typeof MythicFX !== 'undefined' && MythicFX.playHeartbeat) {
          MythicFX.playHeartbeat();
        }
      }

      // رصد دمج القنبلة مع ضربة خارقة أخرى أو كومبو عالٍ خلال نافذة 4 ثوانٍ
      const now = Date.now();
      const itemUsed = String((payload && (payload.item || payload.power || payload.skill || payload.type)) || '');
      const combo = Number((payload && payload.combo) || 0);

      if (ev === 'skillUsed' || ev === 'powerUsed' || itemUsed.includes('bomb') || itemUsed.includes('row') || itemUsed.includes('wild')) {
        if (recentPower48.type && (now - recentPower48.at) <= 4500 && recentPower48.type !== itemUsed) {
          triggerSuperComboReaction48('💥 دمج خارق: انفجار الصاعقة المتقاطع!', '#facc15');
          recentPower48 = { type: '', at: 0 };
        } else {
          recentPower48 = { type: itemUsed || 'special', at: now };
        }
      } else if ((ev === 'matchCleared' || ev === 'combo') && combo >= 4 && recentPower48.type && (now - recentPower48.at) <= 4500) {
        triggerSuperComboReaction48('🔥 دمج القنبلة + كومبو خارق: موجة التدمير!', '#fb7185');
        recentPower48 = { type: '', at: 0 };
      }

      return origEmit48.apply(this, arguments);
    };
  }

  // تحديث الرسوم في واجهة بدء الجولة الأسبوعية وكسر الرقم القياسي
  const origStartWeekly48 = ArenaApp.startWeeklyFlow ? ArenaApp.startWeeklyFlow.bind(ArenaApp) : null;
  if (origStartWeekly48) {
    ArenaApp.startWeeklyFlow = function(gameId) {
      const cfgFee = Number(this.profile && this.profile.config && this.profile.config.weeklyEntryCostPts);
      if (cfgFee > 0) return this.startFlow(gameId, 'weekly', cfgFee);
      return origStartWeekly48(gameId);
    };
  }

  setTimeout(() => syncHomeCompanion48(ArenaApp.profile && ArenaApp.profile.activeCharacterId), 700);
})();



// ============================================================================
// المرحلة 49: تصحيح أسماء الشخصيات في كل الأحوال + سلاسة اللعب + مؤثرات سينمائية حقيقية
// ============================================================================
(function initV49Fixes() {
  const REALISTIC_NAMES_49 = {
    buddy:          'بندق - مقاتل الفجر',
    lolo:           'لولو - فارسة الرياح',
    noor:           'نور - حارسة النور',
    chef:           'الشيف - حدّاد اللهب',
    pastry:         'ليث - خيميائي القصر',
    athlete:        'الرياضي - مبارز السرعة',
    sheikh:         'الشيخ - حكيم الحصن',
    saver:          'المدخر - حارس الخزائن',
    homemaker:      'طارق - قائد الميدان',
    coach_sakhr:    'كابتن صخر - قائد الحمم',
    grand_chef:     'الشيف الكبير - سيد الأفران',
    princess_layla: 'الأميرة ليلى - ملكة الصقيع',
    butler_farid:   'السيد فريد - نبيل الظلال',
    friend_fadi:    'فادي - فارس العاصفة',
    anime_zain:     'زين - سيد الصواعق',
    anime_ryu:      'ريو - ساموراي الظل',
    anime_ritaj:    'ريتاج - فارسة الكريستال',
    friend_saad:    'سعد - إمبراطور المجرة'
  };

  function applyWarriorNames49() {
    if (!Array.isArray(window.ARENA_CHARACTERS)) return;
    window.ARENA_CHARACTERS.forEach((ch) => {
      if (ch && REALISTIC_NAMES_49[ch.id]) {
        ch.name = REALISTIC_NAMES_49[ch.id];
      }
    });
  }

  applyWarriorNames49();
  setTimeout(applyWarriorNames49, 250);
  setTimeout(applyWarriorNames49, 900);

  if (typeof ArenaApp !== 'undefined') {
    const origRenderChars49 = ArenaApp.renderCharacters ? ArenaApp.renderCharacters.bind(ArenaApp) : null;
    if (origRenderChars49) {
      ArenaApp.renderCharacters = function(...args) {
        applyWarriorNames49();
        const out = origRenderChars49(...args);
        applyWarriorNames49();
        return out;
      };
    }

    // تحديث اسم الشخصية في الرئيسية فوراً عند الاختيار
    const origSel49 = ArenaApp.selectCharacter ? ArenaApp.selectCharacter.bind(ArenaApp) : null;
    if (origSel49) {
      ArenaApp.selectCharacter = async function(characterId) {
        const res = await origSel49(characterId);
        const nmEl = document.getElementById('companionName');
        if (nmEl && REALISTIC_NAMES_49[characterId]) {
          nmEl.textContent = REALISTIC_NAMES_49[characterId];
        }
        return res;
      };
    }
  }

  // تحسين السلاسة والمؤثرات السينمائية: إزالة الفقاعات الباهتة الكبيرة واستبدالها بشرارات حادة ومسارات برق وذهب
  const style49 = document.createElement('style');
  style49.id = 'v49SmoothCinematicStyle';
  style49.textContent = `
    #juiceCanvas20 { opacity: 0.45 !important; }
    .tm-cell, .tm-tile, .tower-tile, .gem-cell, [data-row][data-col] {
      will-change: transform;
      backface-visibility: hidden;
    }
    .juice20-slowmo { animation: none !important; filter: none !important; transform: none !important; }
  `;
  document.head.appendChild(style49);
})();


  if (typeof ArenaApp !== "undefined") window.ArenaApp = ArenaApp;

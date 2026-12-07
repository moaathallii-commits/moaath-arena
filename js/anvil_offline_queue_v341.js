// Anvil Towers (أبراج السندان) — Offline-Safe Result Queue & Guest Cache Isolation v3.4.1 (Build #154)
(function initAnvilOfflineQueueV341(global) {
  "use strict";

  const QUEUE_KEY = "anvil_pending_results_v341";

  function readQueue() {
    try {
      const arr = JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function writeQueue(list) {
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify((list || []).slice(0, 25)));
    } catch (_) {}
  }

  function enqueueResult(item) {
    const q = readQueue();
    const idx = q.findIndex((x) => x && x.sessionId && x.sessionId === item.sessionId);
    if (idx >= 0) q[idx] = Object.assign({}, q[idx], item);
    else q.unshift(item);
    writeQueue(q);
    return item;
  }

  function removeQueued(sessionId) {
    if (!sessionId) return;
    writeQueue(readQueue().filter((x) => x && x.sessionId !== sessionId));
  }

  function getWorkerBase() {
    if (typeof WORKER_URL === "string" && WORKER_URL) return WORKER_URL;
    return "https://moaath-arena-worker.moaathallii.workers.dev";
  }

  async function postResultDirect(app, payload) {
    if (!navigator.onLine) return null;
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 9000) : null;
    try {
      const res = await fetch(`${getWorkerBase()}/session/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${(app && app.token) || localStorage.getItem("arena_device_token") || ""}`,
          "X-Device-Id": localStorage.getItem("arena_device_fp") || ""
        },
        body: JSON.stringify(payload),
        signal: ctrl ? ctrl.signal : undefined
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data) return data;
      // Non-retryable logic response (e.g. session already submitted or invalid)
      if (res.status === 400 || res.status === 404 || res.status === 409) {
        return { _dropFromQueue: true, ok: false, message: (data && data.message) || "" };
      }
      return null;
    } catch (_) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function submitWithAutoRetry(app, payload) {
    const entry = enqueueResult({
      sessionId: payload.sessionId,
      payload,
      score: Number(payload.score || 0),
      savedAt: Date.now(),
      attempts: 0
    });

    const delays = [0, 1500, 3000, 5000];
    for (let i = 0; i < delays.length; i++) {
      if (delays[i] > 0) await new Promise((r) => setTimeout(r, delays[i]));
      entry.attempts = i + 1;
      enqueueResult(entry);
      const res = await postResultDirect(app, payload);
      if (res) {
        removeQueued(payload.sessionId);
        if (res._dropFromQueue) return null;
        return res;
      }
    }
    return { _offlineQueued: true, ok: false, score: Number(payload.score || 0), sessionId: payload.sessionId };
  }

  function renderOfflineBannerHtml(score) {
    const scTxt = Number(score || 0).toLocaleString("en-US");
    return `
      <div style="font-weight:900;color:#fde047;margin-bottom:4px;">📡 الاتصال ضعيف — نتيجتك (${scTxt}) محفوظة بأمان على جهازك</div>
      <div style="font-size:0.72rem;color:#cbd5e1;margin-bottom:7px;">ستُعتمد تلقائياً فور عودة الإنترنت، أو اضغط الزر لإعادة الإرسال الآن:</div>
      <button type="button" class="btn btn-gold btn-sm" style="margin:0;padding:7px 12px;" onclick="if(window.ArenaApp&&ArenaApp.flushPendingResults341)ArenaApp.flushPendingResults341(true)">🔄 إعادة إرسال النتيجة الآن</button>
    `;
  }

  function clearGuestLocalArtifacts() {
    try {
      localStorage.removeItem("moaath_sham_immutable_ledger_v1");
      localStorage.removeItem("anvil_thrones_ledger_cache_v303");
    } catch (_) {}
    if (global.MoaathForgeHub) {
      global.MoaathForgeHub.playerState = null;
      if (global.MoaathForgeTowerClient) global.MoaathForgeTowerClient.activeRun = null;
    }
    const wvLed = document.getElementById("wvImmutableLedger");
    if (wvLed) wvLed.innerHTML = "";
  }

  function hookAppV341() {
    const app = global.ArenaApp;
    if (!app) {
      setTimeout(hookAppV341, 200);
      return;
    }
    if (app.__v341OfflineQueueWired) return;
    app.__v341OfflineQueueWired = true;

    app.getPendingResultsCount341 = () => readQueue().length;
    app.renderOfflineBannerHtml341 = renderOfflineBannerHtml;

    app.flushPendingResults341 = async function (manual = false) {
      const q = readQueue();
      if (!q.length) {
        if (manual && typeof this.toast === "function") this.toast("✅ جميع نتائجك معتمدة ولا توجد نتائج معلّقة.");
        return 0;
      }
      if (!navigator.onLine) {
        if (manual && typeof this.toast === "function") this.toast("📡 لا يزال الإنترنت مقطوعاً — نتيجتك محفوظة بأمان.");
        return 0;
      }
      if (manual && typeof this.toast === "function") this.toast("🔄 جاري إعادة إرسال النتيجة المحفوظة...");
      let syncedCount = 0;
      let lastMsg = "";
      for (const item of q) {
        if (!item || !item.payload) continue;
        const res = await postResultDirect(this, item.payload);
        if (res) {
          removeQueued(item.sessionId);
          if (!res._dropFromQueue) {
            syncedCount++;
            if (res.message) lastMsg = res.message;
          }
        }
      }
      if (syncedCount > 0) {
        const endBanner = document.getElementById("tmEndSubmitBanner93");
        if (endBanner) {
          endBanner.classList.add("is-ok93");
          endBanner.style.background = "";
          endBanner.style.borderColor = "";
          endBanner.textContent = lastMsg ? `✅ ${lastMsg}` : `✅ تم اعتماد ${syncedCount} نتيجة معلّقة وتحديث الترتيب بنجاح!`;
        }
        document.querySelectorAll(".anvil-offline-retry341").forEach((el) => el.remove());
        if (typeof this.toast === "function") {
          this.toast(`✅ تم اعتماد ${syncedCount} نتيجة معلّقة وتحديث الترتيب بنجاح!`);
        }
        if (typeof this.syncProfile === "function") await this.syncProfile().catch(() => {});
        if (typeof this.loadWeeklyStatus === "function") await this.loadWeeklyStatus(true).catch(() => {});
      } else if (manual && typeof this.toast === "function") {
        this.toast("⏳ تعذر الوصول للخادم حالياً — نتيجتك ما زالت محفوظة بأمان.");
      }
      return syncedCount;
    };

    // Intercept /session/submit in ArenaApp.api so results are ALWAYS queued locally before sending
    const origApi = app.api.bind(app);
    app.api = async function (path, body = {}) {
      if (path === "/session/submit" && body && body.sessionId) {
        const res = await submitWithAutoRetry(this, body);
        if (res && res._offlineQueued) {
          const resOv = document.getElementById("resultOverlay");
          if (resOv && !resOv.classList.contains("hidden")) {
            let box = resOv.querySelector(".anvil-offline-retry341");
            if (!box) {
              box = document.createElement("div");
              box.className = "anvil-offline-retry341";
              box.style.cssText = "margin:10px auto;max-width:330px;width:100%;padding:11px 12px;border-radius:14px;background:rgba(120,53,15,0.45);border:1.5px solid #f59e0b;color:#fef3c7;font-size:0.78rem;text-align:center;";
              resOv.appendChild(box);
            }
            box.innerHTML = renderOfflineBannerHtml(body.score || 0);
          }
          return res;
        }
        return res;
      }
      return origApi(path, body);
    };

    // Auto-flush pending results as soon as device reconnects to the internet
    global.addEventListener("online", () => {
      if (readQueue().length > 0) {
        setTimeout(() => app.flushPendingResults341(false), 900);
      }
    });

    // Strict Guest Cache Cleanup on Logout & Guest Play + Immediate Header Ingots/Embers Sync
    if (typeof app.logoutAccount === "function") {
      const origLogout = app.logoutAccount.bind(app);
      app.logoutAccount = function (...args) {
        clearGuestLocalArtifacts();
        return origLogout(...args);
      };
    }

    if (typeof app.doGuestPlay === "function") {
      const origGuest = app.doGuestPlay.bind(app);
      app.doGuestPlay = async function (...args) {
        clearGuestLocalArtifacts();
        const r = await origGuest(...args);
        if (this.profile) {
          const cEl = document.getElementById("coinsDisplay");
          const eEl = document.getElementById("hdrEmbersDisplay");
          if (cEl) cEl.textContent = Math.floor(Number(this.profile.points || 0)).toLocaleString("en-US");
          if (eEl) eEl.textContent = Math.floor(Number(this.profile.bonusPoints || 0)).toLocaleString("en-US");
        }
        if (global.MoaathForgeHub && typeof global.MoaathForgeHub.syncLiveData === "function") {
          global.MoaathForgeHub.syncLiveData().catch(() => {});
        }
        return r;
      };
    }

    // Fix login preview wording ("عملة السندان" -> "سبيكة سندان")
    if (typeof app.loadPublicPreview === "function") {
      const origPrev = app.loadPublicPreview.bind(app);
      app.loadPublicPreview = async function (...args) {
        const r = await origPrev(...args);
        const pill = document.getElementById("loginLivePrize");
        if (pill && pill.textContent && pill.textContent.includes("عملة السندان")) {
          pill.textContent = pill.textContent.replace(/عملة السندان/g, "سبيكة سندان");
        }
        return r;
      };
    }

    // Sync guest referral placeholder + auto-flush queued results on profile sync
    const origSync = app.syncProfile.bind(app);
    app.syncProfile = async function (...args) {
      const r = await origSync(...args);
      if (this.profile) {
        const isGuest = Boolean(this.profile.isGuest || String(this.profile.phone || "").startsWith("guest_"));
        if (isGuest) {
          const refBox = document.getElementById("myRefLinkBox");
          if (refBox) refBox.textContent = "حساب ضيف (سجّل حساباً لتفعيل الإحالة)";
        }
        if (readQueue().length > 0 && navigator.onLine) {
          setTimeout(() => this.flushPendingResults341(false), 1200);
        }
      }
      return r;
    };
  }

  hookAppV341();
})(typeof window !== "undefined" ? window : globalThis);

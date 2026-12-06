// Anvil Towers (أبراج السندان) — Shareable Victory & Milestone Card Generator v2.8.5 (P3-1)
(function (global) {
  "use strict";

  function loadImgSafe(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = "anonymous";
      const timer = setTimeout(() => resolve(null), 2200);
      img.onload = () => { clearTimeout(timer); resolve(img); };
      img.onerror = () => { clearTimeout(timer); resolve(null); };
      img.src = src;
    });
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  async function renderCardBlob(opts = {}) {
    const W = 720;
    const H = 960;
    const cvs = document.createElement("canvas");
    cvs.width = W;
    cvs.height = H;
    const ctx = cvs.getContext("2d");

    const extracted = Boolean(opts.extracted);
    const towerName = String(opts.towerName || "برج الرماد والحديد");
    const floorNum = Math.max(1, Number(opts.highestFloor || 1));
    const playerName = String(opts.playerName || "بطل السندان").slice(0, 26);
    const weaponName = String(opts.weaponName || "نصل الحديد الخام");
    const weaponLvl = Number(opts.weaponLvl || 0);
    const lootCount = Number(opts.lootCount || 0);
    const lootVal = Number(opts.lootVal || 0);
    const refCode = String(opts.refCode || "").trim();
    const accent = extracted ? "#22c55e" : "#f59e0b";

    // 1) Rich dark anvil background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#180d29");
    bg.addColorStop(0.45, "#0b1120");
    bg.addColorStop(1, "#040710");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial ember glow
    const glow = ctx.createRadialGradient(W / 2, 260, 20, W / 2, 260, 360);
    glow.addColorStop(0, extracted ? "rgba(34,197,94,0.28)" : "rgba(245,158,11,0.30)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 2) Outer gilded border
    roundRectPath(ctx, 22, 22, W - 44, H - 44, 30);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 4;
    ctx.stroke();

    roundRectPath(ctx, 34, 34, W - 68, H - 68, 22);
    ctx.strokeStyle = "rgba(250,204,21,0.28)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 3) Header Title
    ctx.textAlign = "center";
    ctx.direction = "rtl";
    ctx.fillStyle = "#fde047";
    ctx.font = "900 38px system-ui, Tahoma, sans-serif";
    ctx.fillText("⚒️ أبراج السندان — ANVIL TOWERS", W / 2, 102);

    ctx.fillStyle = accent;
    ctx.font = "900 28px system-ui, Tahoma, sans-serif";
    ctx.fillText(extracted ? "🛡️ استخراج ناجح من البرج!" : "🔥 إنجاز صعود جديد!", W / 2, 150);

    // 4) Hero Portrait & Weapon Emblem
    const [heroImg, wpnImg] = await Promise.all([
      loadImgSafe(opts.heroImgUrl),
      loadImgSafe(opts.weaponImgUrl)
    ]);

    const cx = W / 2;
    const cy = 285;
    const rad = 96;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, rad + 6, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.clip();
    if (heroImg) {
      ctx.drawImage(heroImg, cx - rad, cy - rad, rad * 2, rad * 2);
    } else {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
    ctx.restore();

    if (wpnImg) {
      ctx.save();
      roundRectPath(ctx, cx + 62, cy + 36, 86, 86, 18);
      ctx.fillStyle = "#0b1120";
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.drawImage(wpnImg, cx + 70, cy + 44, 70, 70);
      ctx.restore();
    }

    // 5) Player Name & Floor Highlight
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 34px system-ui, Tahoma, sans-serif";
    ctx.fillText(playerName, W / 2, 434);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 24px system-ui, Tahoma, sans-serif";
    ctx.fillText(towerName, W / 2, 474);

    // Floor Banner
    roundRectPath(ctx, 90, 505, W - 180, 126, 22);
    ctx.fillStyle = "rgba(15,23,42,0.92)";
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = "#fde047";
    ctx.font = "900 62px system-ui, Tahoma, sans-serif";
    ctx.fillText(`الطابق ${floorNum}`, W / 2, 588);

    // 6) Stats Cards (Weapon & Loot)
    const boxY = 656;
    const boxH = 122;
    const boxW = (W - 140) / 2;

    // Right box: Weapon
    roundRectPath(ctx, W - 60 - boxW, boxY, boxW, boxH, 18);
    ctx.fillStyle = "rgba(30,41,59,0.75)";
    ctx.fill();
    ctx.strokeStyle = "rgba(250,204,21,0.45)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 20px system-ui, Tahoma, sans-serif";
    ctx.fillText("⚔️ السلاح المجهّز", W - 60 - boxW / 2, boxY + 40);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 22px system-ui, Tahoma, sans-serif";
    ctx.fillText(`${weaponName.slice(0, 18)}`, W - 60 - boxW / 2, boxY + 78);
    ctx.fillStyle = "#fde047";
    ctx.font = "900 20px system-ui, Tahoma, sans-serif";
    ctx.fillText(`التطوير +${weaponLvl}`, W - 60 - boxW / 2, boxY + 108);

    // Left box: Loot
    roundRectPath(ctx, 60, boxY, boxW, boxH, 18);
    ctx.fillStyle = "rgba(30,41,59,0.75)";
    ctx.fill();
    ctx.strokeStyle = "rgba(34,197,94,0.45)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 20px system-ui, Tahoma, sans-serif";
    ctx.fillText("🎁 الغنائم", 60 + boxW / 2, boxY + 40);
    ctx.fillStyle = "#4ade80";
    ctx.font = "900 26px system-ui, Tahoma, sans-serif";
    ctx.fillText(lootVal > 0 ? `🪙 ${lootVal.toLocaleString("en-US")} سبيكة` : `${lootCount} غنيمة`, 60 + boxW / 2, boxY + 84);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "700 18px system-ui, Tahoma, sans-serif";
    ctx.fillText(extracted ? "مؤمّنة في الحقيبة ✓" : "جولة تحدّي واستكشاف", 60 + boxW / 2, boxY + 110);

    // 7) Footer Invite Banner
    roundRectPath(ctx, 60, 808, W - 120, 94, 18);
    ctx.fillStyle = "rgba(245,158,11,0.16)";
    ctx.fill();
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#fef08a";
    ctx.font = "900 24px system-ui, Tahoma, sans-serif";
    ctx.fillText("هل تستطيع تجاوز طابقي في أبراج السندان؟ 🔥", W / 2, 850);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "800 20px system-ui, Tahoma, sans-serif";
    ctx.fillText(refCode ? `كود الدعوة: ${refCode} • مكافأة ترحيبية للاعبين الجدد` : "تحدّي أبراج السندان • Anvil Towers", W / 2, 886);

    return new Promise((resolve) => {
      cvs.toBlob((blob) => resolve({ blob, dataUrl: cvs.toDataURL("image/png") }), "image/png", 0.95);
    });
  }

  async function shareExtractionCard(opts = {}) {
    const hub = global.MoaathForgeHub;
    const p = (global.ArenaApp && global.ArenaApp.profile) || {};
    const cid = (global.normalizeAnvilHeroId ? global.normalizeAnvilHeroId(p.activeCharacterId) : (p.activeCharacterId || "hero_kael"));
    const heroImgUrl = (global.ArenaVoice && global.ArenaVoice.getCharImgUrl) ? global.ArenaVoice.getCharImgUrl(cid) : `./assets/chars/${cid}.webp`;
    const refCode = p.refCode || "";
    const shareUrl = refCode ? `https://moaathallii-commits.github.io/moaath-arena/?ref=${encodeURIComponent(refCode)}` : "https://moaathallii-commits.github.io/moaath-arena/";
    const shareText = `🔥 وصلتُ إلى الطابق ${opts.highestFloor || 5} في ${opts.towerName || "أبراج السندان"} بسلاح «${opts.weaponName || "نصل الحديد"} +${opts.weaponLvl || 0}»! هل تستطيع تحطيم رقمي؟\n${shareUrl}`;

    if (hub && hub.showToast) hub.showToast("🎨 جاري تجهيز بطاقة الإنجاز المصوّرة...");
    try {
      const { blob, dataUrl } = await renderCardBlob(Object.assign({}, opts, {
        playerName: p.displayName || p.name || "بطل السندان",
        heroImgUrl,
        refCode
      }));

      if (blob && navigator.share && typeof File !== "undefined") {
        const file = new File([blob], `anvil_towers_F${opts.highestFloor || 5}.png`, { type: "image/png" });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({ title: "إنجاز أبراج السندان", text: shareText, files: [file] });
          if (hub && hub.showToast) hub.showToast("✅ تمت مشاركة بطاقة إنجازك!");
          return true;
        }
      }

      // Fallback: Save PNG + Open WhatsApp share intent
      if (dataUrl) {
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = `anvil_towers_F${opts.highestFloor || 5}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
      window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank");
      if (hub && hub.showToast) hub.showToast("📸 تم حفظ البطاقة وفتح واتساب للمشاركة!");
      return true;
    } catch (err) {
      if (err && err.name === "AbortError") return false;
      window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank");
      return false;
    }
  }

  global.AnvilShareCardV3 = {
    version: "2.8.5",
    renderCardBlob,
    shareExtractionCard
  };
})(typeof window !== "undefined" ? window : globalThis);

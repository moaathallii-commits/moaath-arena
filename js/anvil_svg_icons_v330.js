// Anvil Towers (أبراج السندان) — Custom RPG Vector Icon Suite v3.3.0
// Replaces flat OS emojis across Dock, Header, Valley, Rooms & Menus with cohesive metallic RPG vector emblems.
(function (global) {
  "use strict";

  const ICONS = {
    valley: `<svg class="av-svg-ico" viewBox="0 0 24 24" fill="none"><defs><linearGradient id="gVal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs><path d="M3 19L8.5 8L13 15L16.5 10.5L21 19H3Z" fill="url(#gVal)" stroke="#78350f" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 3L13.5 6.5L12 8L10.5 6.5L12 3Z" fill="#38bdf8"/></svg>`,
    hero: `<svg class="av-svg-ico" viewBox="0 0 24 24" fill="none"><defs><linearGradient id="gHer" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#2563eb"/></linearGradient></defs><path d="M12 2.5L19.5 6V12C19.5 16.8 16.3 20.4 12 22C7.7 20.4 4.5 16.8 4.5 12V6L12 2.5Z" fill="url(#gHer)" stroke="#e0f2fe" stroke-width="1.3"/><path d="M12 7.5L14.5 12L12 16.5L9.5 12L12 7.5Z" fill="#fde047"/></svg>`,
    forge: `<svg class="av-svg-ico" viewBox="0 0 24 24" fill="none"><defs><linearGradient id="gFrg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fb923c"/><stop offset="100%" stop-color="#dc2626"/></linearGradient></defs><path d="M4 11H16L20 9.5V12.5L16.5 14.5H15L16.5 19H6.5L8 14.5H5.5L4 11Z" fill="url(#gFrg)" stroke="#fef08a" stroke-width="1.3" stroke-linejoin="round"/><path d="M10.5 4.5L14 8L12.2 9.8L8.7 6.3L10.5 4.5Z" fill="#cbd5e1"/></svg>`,
    arena: `<svg class="av-svg-ico" viewBox="0 0 24 24" fill="none"><defs><linearGradient id="gArn" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><path d="M7 4H17V9.5C17 12.5 14.8 14.8 12 14.8C9.2 14.8 7 12.5 7 9.5V4Z" fill="url(#gArn)" stroke="#fff" stroke-width="1.2"/><path d="M7 6H4V8.5C4 10 5.2 11 7 11M17 6H20V8.5C20 10 18.8 11 17 11" stroke="#fde047" stroke-width="1.5" stroke-linecap="round"/><path d="M12 14.8V19M8.5 19H15.5" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    ember: `<svg class="av-svg-ico" viewBox="0 0 24 24" fill="none"><path d="M12.5 2.5C14.8 6.5 18.5 9.2 18.5 13.8C18.5 17.6 15.6 20.8 12 20.8C8.4 20.8 5.5 17.6 5.5 13.8C5.5 11.2 7.1 8.8 8.8 7.2C8.9 9.2 10.2 10.1 10.7 10.1C10.5 7.4 11.2 4.6 12.5 2.5Z" fill="#f97316" stroke="#fde047" stroke-width="1.3"/><path d="M12 12.5C13.4 14.2 14.2 15.4 14.2 16.9C14.2 18.4 13.2 19.4 12 19.4C10.8 19.4 9.8 18.4 9.8 16.9C9.8 15.4 10.6 14.2 12 12.5Z" fill="#fef08a"/></svg>`,
    sword: `<svg class="av-svg-ico" viewBox="0 0 24 24" fill="none"><path d="M19.5 4.5L14 10L10.5 13.5L8.5 11.5L12 8L17.5 2.5L19.5 4.5Z" fill="#e2e8f0" stroke="#38bdf8" stroke-width="1.2"/><path d="M6.5 10.5L13.5 17.5M8.5 15.5L4.5 19.5" stroke="#facc15" stroke-width="2" stroke-linecap="round"/></svg>`,
    crown: `<svg class="av-svg-ico" viewBox="0 0 24 24" fill="none"><path d="M3.5 17.5L5.5 8L10 12L12 5.5L14 12L18.5 8L20.5 17.5H3.5Z" fill="#facc15" stroke="#fef08a" stroke-width="1.2" stroke-linejoin="round"/><rect x="4" y="18.5" width="16" height="2.2" rx="1" fill="#d97706"/></svg>`,
    market: `<svg class="av-svg-ico" viewBox="0 0 24 24" fill="none"><path d="M4 9L6 4H18L20 9M4 9V19H20V9M4 9H20" stroke="#fde047" stroke-width="1.5" stroke-linejoin="round"/><rect x="9" y="13" width="6" height="6" fill="#38bdf8" fill-opacity="0.45" stroke="#7dd3fc" stroke-width="1.2"/></svg>`,
    user: `<svg class="av-svg-ico" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" fill="#7dd3fc" stroke="#e0f2fe" stroke-width="1.2"/><path d="M4.5 20C5.3 16 8.3 14 12 14C15.7 14 18.7 16 19.5 20" stroke="#7dd3fc" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    music: `<svg class="av-svg-ico" viewBox="0 0 24 24" fill="none"><path d="M9 18V6L19 4V16" stroke="#fde047" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.5" fill="#f59e0b"/><circle cx="16.5" cy="16" r="2.5" fill="#f59e0b"/></svg>`,
    sfx: `<svg class="av-svg-ico" viewBox="0 0 24 24" fill="none"><path d="M5 9.5H9L14 5V19L9 14.5H5V9.5Z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.2" stroke-linejoin="round"/><path d="M17.5 8.5C19 10.2 19 13.8 17.5 15.5" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    globe: `<svg class="av-svg-ico" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="#38bdf8" stroke-width="1.6"/><ellipse cx="12" cy="12" rx="4" ry="8.5" stroke="#7dd3fc" stroke-width="1.2"/><path d="M3.8 12H20.2M5.2 8H18.8M5.2 16H18.8" stroke="#38bdf8" stroke-width="1.1"/></svg>`,
    scroll: `<svg class="av-svg-ico" viewBox="0 0 24 24" fill="none"><path d="M6 4H17C18.7 4 20 5.3 20 7V17C20 18.7 18.7 20 17 20H7C5.3 20 4 18.7 4 17V6C4 4.9 4.9 4 6 4Z" fill="#f59e0b" fill-opacity="0.25" stroke="#fde047" stroke-width="1.4"/><path d="M8 9H16M8 13H15M8 16.5H12.5" stroke="#fef08a" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    chat: `<svg class="av-svg-ico" viewBox="0 0 24 24" fill="none"><path d="M4 6.5C4 5.1 5.1 4 6.5 4H17.5C18.9 4 20 5.1 20 6.5V14.5C20 15.9 18.9 17 17.5 17H9L5 20V17H6.5" fill="#22c55e" fill-opacity="0.25" stroke="#4ade80" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
    menu: `<svg class="av-svg-ico" viewBox="0 0 24 24" fill="none"><path d="M4 7H20M4 12H20M4 17H20" stroke="#fde047" stroke-width="2.1" stroke-linecap="round"/></svg>`
  };

  function svg(name, sizePx) {
    const raw = ICONS[name] || ICONS.sword;
    if (!sizePx) return raw;
    return raw.replace('<svg ', `<svg style="width:${sizePx}px;height:${sizePx}px;" `);
  }

  function upgradeShellIcons() {
    const dockMap = { home: "valley", hero: "hero", forge: "forge", arena: "arena" };
    document.querySelectorAll("#bottomDock .dock-btn").forEach((btn) => {
      const ico = btn.querySelector(".dock-ico");
      const key = dockMap[btn.dataset.tab];
      if (ico && key) ico.innerHTML = svg(key, 22);
    });

    const embWrap = document.getElementById("hdrEmbersDisplay");
    if (embWrap && embWrap.previousElementSibling) {
      embWrap.previousElementSibling.innerHTML = svg("ember", 16);
    }
    const menuBtn = document.getElementById("hdrMenuBtn310");
    if (menuBtn) menuBtn.innerHTML = svg("menu", 18);

    const subMap = { weekly: "arena", pvp: "sword", market: "market", thrones: "crown", profile: "user" };
    document.querySelectorAll("#arenaRoomSubBar300 [data-subtab]").forEach((btn) => {
      const k = btn.getAttribute("data-subtab");
      if (!k || !subMap[k] || btn.querySelector(".av-svg-ico")) return;
      const cleanTxt = btn.textContent.replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\s]+/u, "").trim();
      btn.innerHTML = `${svg(subMap[k], 14)} <span data-subtab-lbl="${k}">${cleanTxt}</span>`;
    });

    const cxBtn = document.getElementById("av25d-codex-top-btn");
    if (cxBtn && !cxBtn.querySelector(".av-svg-ico")) {
      const t = cxBtn.textContent.replace(/^[^\u0600-\u06FFA-Za-z]+/, "").trim();
      cxBtn.innerHTML = `${svg("scroll", 14)} <span>${t}</span>`;
    }
  }

  global.AnvilIcons = { version: "3.3.0", ICONS, svg, upgradeShellIcons };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", upgradeShellIcons);
  } else {
    upgradeShellIcons();
  }
  setTimeout(upgradeShellIcons, 900);
  global.addEventListener("moaath:forge:synced", upgradeShellIcons);
})(typeof window !== "undefined" ? window : globalThis);

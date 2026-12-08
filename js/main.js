/**
 * Infinite Evolution — Application Entry Point (Phase 1 v1.0.0 #200)
 */
import { registerPhase1Catalog } from './config/catalog.js';
import { registerPhase1Commanders } from './config/commanders.js';
import { assets } from './engine/asset_loader.js';
import { GameLoop } from './engine/game_loop.js';
import { HudUI } from './ui/hud_ui.js';
import { ReferralUI } from './ui/referral_ui.js';
import { AppUI } from './ui/app_ui.js';
import { api } from './net/api_client.js';

async function boot() {
  // 1. Register core extensible content packs
  registerPhase1Catalog();
  registerPhase1Commanders();

  // 2. Register Service Worker (PWA offline shell)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // 3. Load pixel-accurate muzzle anchors
  await assets.loadAnchors();

  // 4. Initialize engine & modular UI controllers
  const gameCanvas = document.getElementById('game-canvas');
  const gameLoop = new GameLoop(gameCanvas);
  const referralUI = new ReferralUI();
  let appUI = null;

  const hudUI = new HudUI(gameLoop, {
    onExitToHome: () => appUI?.exitToHome(),
    onReplayStage: (stage) => appUI?.launchStage(stage)
  });

  appUI = new AppUI(gameLoop, hudUI, referralUI);

  // 5. Bootstrap cloud session + live config + check Midnight Referral Payout!
  await api.bootstrap();
  appUI.refreshAll();
  appUI.switchTab('home');

  // Hide splash overlay smoothly
  const splash = document.getElementById('boot-splash');
  if (splash) {
    splash.classList.add('fade-out');
    setTimeout(() => splash.remove(), 350);
  }
}

window.addEventListener('DOMContentLoaded', boot);

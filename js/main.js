/**
 * Infinite Evolution — Application Entry Point (Phase 2 v1.1.0 #201)
 */
import { registerFullCatalog } from './config/catalog.js';
import { registerAll7Commanders } from './config/commanders.js';
import { assets } from './engine/asset_loader.js';
import { GameLoop } from './engine/game_loop.js';
import { HudUI } from './ui/hud_ui.js';
import { GarageUI } from './ui/garage_ui.js';
import { CommanderUI } from './ui/commander_ui.js';
import { ShopUI } from './ui/shop_ui.js';
import { ReferralUI } from './ui/referral_ui.js';
import { AppUI } from './ui/app_ui.js';
import { api } from './net/api_client.js';

async function boot() {
  registerFullCatalog();
  registerAll7Commanders();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  await assets.loadAnchors();

  const gameCanvas = document.getElementById('game-canvas');
  const gameLoop = new GameLoop(gameCanvas);
  const shopUI = new ShopUI();
  const referralUI = new ReferralUI();
  const garageUI = new GarageUI({ onOpenShamCash: (order) => shopUI.openShamCashModal(order) });
  const commanderUI = new CommanderUI({ onOpenShamCash: (order) => shopUI.openShamCashModal(order) });
  let appUI = null;

  const hudUI = new HudUI(gameLoop, {
    onExitToHome: () => appUI?.exitToHome(),
    onReplayStage: (stage) => appUI?.launchStage(stage)
  });

  appUI = new AppUI(gameLoop, hudUI, garageUI, commanderUI, shopUI, referralUI);

  // Instant initial paint from cached player so app opens fast even on slow connections
  appUI.refreshAll();
  appUI.switchTab('home');

  // Hide splash immediately after local paint, then sync live server seamlessly
  const splash = document.getElementById('boot-splash');
  if (splash) {
    splash.classList.add('fade-out');
    setTimeout(() => splash.remove(), 320);
  }

  await api.bootstrap();
  appUI.refreshAll();
}

window.addEventListener('DOMContentLoaded', boot);

import { initFtueGuide } from './ui/ftue_guide.js';
import { initCodexUI } from './ui/codex_ui.js';
/**
 * Infinite Evolution — Application Entry Point (Phase A v2.0.0 #210 — Three.js 3D Master)
 */
import { registerFullCatalog } from './config/catalog.js';
import { registerAll7Commanders } from './config/commanders.js';
import { assets } from './engine/asset_loader.js';
import { modelLoader } from './engine3d/model_loader.js';
import { assetStreamer } from './core/asset_streamer.js';
import { Game3D } from './engine3d/game_3d.js';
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

  await Promise.all([assets.loadAnchors(), modelLoader.loadManifest()]);
  assetStreamer.init().catch(() => {});

  const gameCanvas = document.getElementById('game-canvas');
  let gameEngine = null;
  try {
    gameEngine = new Game3D(gameCanvas);
    console.log('[Boot] Three.js 3D WebGL Engine initialized!');
  } catch (err) {
    console.warn('[Boot] WebGL unavailable, falling back safely to 2D Canvas engine:', err.message);
    gameEngine = new GameLoop(gameCanvas);
  }

  const shopUI = new ShopUI();
  const referralUI = new ReferralUI();
  const garageUI = new GarageUI({ onOpenShamCash: (order) => shopUI.openShamCashModal(order) });
  const commanderUI = new CommanderUI({ onOpenShamCash: (order) => shopUI.openShamCashModal(order) });
  let appUI = null;

  const hudUI = new HudUI(gameEngine, {
    onExitToHome: () => appUI?.exitToHome(),
    onReplayStage: (stage) => appUI?.launchStage(stage)
  });

  appUI = new AppUI(gameEngine, hudUI, garageUI, commanderUI, shopUI, referralUI);

  // Instant initial paint
  appUI.refreshAll();
  appUI.switchTab('home');

  const splash = document.getElementById('boot-splash');
  if (splash) {
    splash.classList.add('fade-out');
    setTimeout(() => splash.remove(), 320);
  }

  await api.bootstrap();
  appUI.refreshAll();

  // Launch 25s AAA Prologue automatically for brand-new players (Decision 39)!
  if (!api.player?.prologueDone && (api.player?.campaignStage || 1) === 1 && typeof gameEngine.startPrologue === 'function') {
    appUI.launchPrologue();
  }
}

window.addEventListener('DOMContentLoaded', boot);

if (typeof window !== 'undefined') { if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => initCodexUI(), { once: true }); else initCodexUI(); }
if (typeof window !== 'undefined') { if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => initFtueGuide(), { once: true }); else initFtueGuide(); }

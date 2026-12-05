'use strict';
/* =========================================================
   DÉMARRAGE + BOUCLE (60 FPS : logique, rendu canvas, HUD à 10 Hz)
   Ordre imposé par Playgama : SDK initialisé → jeu lancé → 100 % → game_ready
   ========================================================= */
let paused = false, lastFrame = performance.now(), uiT = 0;
function frame(t) {
  requestAnimationFrame(frame);
  let dt = (t - lastFrame) / 1000; lastFrame = t; if (dt > 0.1) dt = 0.1; if (dt < 0) dt = 0;
  if (paused || PG.adOpen || G.adBusy || (window.CG && CG.adOn)) return;               // pause pendant les pubs (et quand la plateforme le demande)
  G.tick(dt); Snd.tick(dt); FX.draw(dt);
  uiT += dt; if (uiT > 0.1) { uiT = 0; UI.update(); }
}
function start() {
  LANG = PG.language().toLowerCase().slice(0, 2) === 'fr' ? 'fr' : 'en'; document.documentElement.lang = LANG;
  const sv = PG.store.get(SAVE_KEY, null); const loaded = sv && loadSave(sv);
  if (!loaded) { S.chestAt = now(); }                       // premier coffre disponible tout de suite
  Snd.setMuted(!!S.muted); Snd.setVol(S.vol.s, S.vol.m);
  FX.init($('scene')); UI.build(); G.Q.ensure();
  window.addEventListener('resize', () => FX.resize());
  if ('ResizeObserver' in window) new ResizeObserver(() => FX.resize()).observe($('stage'));
  // Entrées : toucher la scène (multi-touch : chaque doigt compte)
  const cv = $('scene');
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); Snd.init(); Snd.startMusic();
    const r = cv.getBoundingClientRect(); G.pointer(e.clientX - r.left, e.clientY - r.top);
  });
  window.addEventListener('pointerdown', () => { Snd.init(); Snd.startMusic(); }, { once: true });
  // boss : glisser à gauche / à droite pour changer de couloir (flèches au clavier)
  let sw = null;
  cv.addEventListener('pointerdown', e => { sw = { x: e.clientX, y: e.clientY }; });
  window.addEventListener('pointerup', e => { if (!sw || !G.boss) { sw = null; return; } const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null; if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) G.bossSwipe(dx > 0 ? 1 : -1); });
  window.addEventListener('keydown', e => { if (!G.boss) return; if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'q') G.bossSwipe(-1); if (e.key === 'ArrowRight' || e.key === 'd') G.bossSwipe(1); });
  window.addEventListener('contextmenu', e => e.preventDefault());
  // Pause et son imposés par la plateforme
  PG.onPause(p => { paused = p; lastFrame = performance.now(); if (p) save(); });
  document.addEventListener('visibilitychange', () => (document.hidden ? CG.gameplayStop() : !R.dead && CG.gameplayStart()));
  PG.onAudio(on => Snd.setPlat(on)); Snd.setPlat(PG.audioAllowed);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else lastFrame = performance.now(); });
  window.addEventListener('pagehide', save);
  UI.update();
  if (loaded) G.offline();
  S.last = now(); save();
  requestAnimationFrame(t => { lastFrame = t; frame(t); firstFrame(); });
}
// game_ready : envoyé quand la première image jouable est à l'écran
function firstFrame() { document.documentElement.classList.remove('pg-boot'); requestAnimationFrame(() => { PG.progress(100); PG.gameReady(); CG.loadingStop(); CG.gameplayStart(); }); }
(function boot() {
  PG.progress(88);
  Promise.race([PG.init(), new Promise(r => setTimeout(() => r(false), 8000))]).catch(() => false)
    .then(ok => (ok ? true : Promise.race([CG.init(), new Promise(r => setTimeout(() => r(false), 6000))]).catch(() => false)))
    .then(() => {
    CG.loadingStart(); PG.progress(90); start();
  });
})();

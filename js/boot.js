'use strict';
/* Démarrage imposé par Playgama : 1) Bridge initialisé (rien du jeu chargé ni affiché) → 2) chargement du jeu avec progression → 3) game_ready à la première image */
(function () {
  const B = window.bridge;
  const init = B ? B.initialize().then(() => true, () => false) : Promise.resolve(false);
  window.__bridgeInit = Promise.race([init, new Promise(r => setTimeout(() => r(false), 8000))]);
  const CSS = ['fonts/fonts.css', 'css/style.css'];
  const JS = ['i18n', 'data', 'pg', 'audio', 'state', 'crazy', 'game', 'crea', 'rpg', 'fx', 'ui', 'main'].map(n => 'js/' + n + '.js');
  const prog = (ok, p) => { if (ok) try { B.setGameLoadingProgress(Math.round(p)); } catch (e) {} };
  const css = h => new Promise(r => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; l.onload = l.onerror = r; document.head.appendChild(l); });
  const js = s => new Promise(r => { const e = document.createElement('script'); e.src = s; e.async = false; e.onload = e.onerror = r; document.body.appendChild(e); });
  window.__bridgeInit.then(async ok => {
    window.__pgOk = ok; prog(ok, 5);
    await Promise.all(CSS.map(css)); prog(ok, 15);
    for (let i = 0; i < JS.length; i++) { prog(ok, 15 + 70 * i / JS.length); await js(JS[i]); }   // main.js termine : 88 → 90 → 100 + game_ready
  });
})();

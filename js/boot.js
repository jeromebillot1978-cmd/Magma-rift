'use strict';
/* Démarrage imposé par Playgama : 1) Bridge initialisé (rien du jeu chargé ni affiché) → 2) chargement du jeu avec progression → 3) game_ready à la première image */
(function () {
  const B = window.bridge;
  const init = B ? B.initialize().then(() => true, () => false) : Promise.resolve(false);
  window.__bridgeInit = Promise.race([init, new Promise(r => setTimeout(() => r(false), 8000))]);
  const CSS = ['fonts/fonts.css', 'css/style.css'];
  const JS = ['i18n', 'data', 'pg', 'audio', 'state', 'crazy', 'game', 'crea', 'rpg', 'fx', 'ui', 'main'].map(n => 'js/' + n + '.js');
  const prog = (ok, p) => { if (ok) try { B.setGameLoadingProgress(Math.round(p)); } catch (e) {} };
  // un fichier qui ne se charge pas est redemandé (jusqu'à 3 fois) : sans style.css le jeu serait illisible
  const css = (h, n = 0) => new Promise(r => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h + (n ? '?r=' + n : ''); l.onload = r;
    l.onerror = () => { l.remove(); if (n < 3) setTimeout(() => css(h, n + 1).then(r), 400 * (n + 1)); else r(); }; document.head.appendChild(l); });
  const js = (s, n = 0) => new Promise(r => { const e = document.createElement('script'); e.src = s + (n ? '?r=' + n : ''); e.async = false; e.onload = r;
    e.onerror = () => { e.remove(); if (n < 3) setTimeout(() => js(s, n + 1).then(r), 400 * (n + 1)); else r(); }; document.body.appendChild(e); });
  window.__bridgeInit.then(async ok => {
    window.__pgOk = ok; prog(ok, 5);
    await Promise.all(CSS.map(css)); prog(ok, 15);
    for (let i = 0; i < JS.length; i++) { prog(ok, 15 + 70 * i / JS.length); await js(JS[i]); }   // main.js termine : 88 → 90 → 100 + game_ready
  });
})();

'use strict';
/* =========================================================
   HOOKS CRAZYGAMES SDK v3
   Actif uniquement sur crazygames.com (ou si le SDK est déjà présent).
   Sur Playgama, le Bridge gère CrazyGames : ces hooks restent inactifs.
   ========================================================= */
const CG = (() => {
  let sdk = null, ready = false, playing = false;
  const onCG = () => /(^|\.)crazygames\.(com|fr)$/.test(location.hostname) || !!window.CrazyGames;
  const load = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  async function init() {
    if (!onCG() || (window.bridge && window.bridge.platform && window.bridge.platform.id && window.bridge.platform.id !== 'mock')) return false;
    try {
      if (!window.CrazyGames) await load('https://sdk.crazygames.com/crazygames-sdk-v3.js');
      sdk = window.CrazyGames.SDK; await sdk.init(); ready = sdk.environment !== 'disabled';
    } catch (e) { ready = false; }
    return ready;
  }
  const call = fn => { if (!ready) return; try { fn(); } catch (e) {} };
  function rewarded() {
    return new Promise(res => {
      if (!ready) { res('failed'); return; }
      let done = false; const fin = r => { if (!done) { done = true; res(r); } };
      try {
        sdk.ad.requestAd('rewarded', {
          adStarted: () => { Snd.setAd(false); },
          adFinished: () => { Snd.setAd(true); fin('rewarded'); },
          adError: () => { Snd.setAd(true); fin('failed'); },
        });
      } catch (e) { fin('failed'); }
    });
  }
  let adOn = false;
  function midgame() {
    return new Promise(res => {
      if (!ready) { res(false); return; }
      try { sdk.ad.requestAd('midgame', { adStarted: () => { adOn = true; }, adFinished: () => { adOn = false; res(true); }, adError: () => { adOn = false; res(false); } }); } catch (e) { adOn = false; res(false); }
    });
  }
  return {
    init, rewarded, midgame, get ready() { return ready; }, get adOn() { return adOn; },
    loadingStart: () => call(() => sdk.game.loadingStart()), loadingStop: () => call(() => sdk.game.loadingStop()),
    gameplayStart: () => { if (!playing) { playing = true; call(() => sdk.game.gameplayStart()); } },
    gameplayStop: () => { if (playing) { playing = false; call(() => sdk.game.gameplayStop()); } },
    happytime: () => call(() => sdk.game.happytime()),
    save: (k, v) => call(() => sdk.data.setItem(k, v)), load: k => { try { return ready ? sdk.data.getItem(k) : null; } catch (e) { return null; } },
  };
})();

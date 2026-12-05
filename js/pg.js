'use strict';
/* =========================================================
   COUCHE PLAYGAMA (Bridge SDK) — compatible CrazyGames via le Bridge
   Initialisation, sauvegarde (bridge.storage), pubs, pause / son imposés par la plateforme
   ========================================================= */
const PG = (() => {
  const B = () => window.bridge;
  let ready = false, audioOn = true;
  const pauseFns = [], audioFns = [], cache = {}, dirty = new Set();
  const KEYS = ['mr3_save'];
  let flushT = null;
  async function init() {
    ready = !!(await (window.__bridgeInit || Promise.resolve(false)));   // initialisé par boot.js avant tout chargement du jeu
    if (!ready) return false;
    const b = B();
    audioOn = b.platform.isAudioEnabled !== false;
    b.platform.on(b.EVENT_NAME.AUDIO_STATE_CHANGED, on => { audioOn = !!on; audioFns.forEach(f => f(audioOn)); });
    b.platform.on(b.EVENT_NAME.PAUSE_STATE_CHANGED, p => { pauseFns.forEach(f => f(!!p)); if (p) flush(); });
    try {
      const v = await b.storage.get(KEYS);
      KEYS.forEach((k, i) => { const x = Array.isArray(v) ? v[i] : v && v[k]; if (x !== null && x !== undefined) cache[k] = typeof x === 'string' ? x : JSON.stringify(x); });
    } catch (e) {}
    document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
    window.addEventListener('pagehide', flush);
    return true;
  }
  const store = {
    get: (k, d) => { if (!(k in cache) && window.CG && CG.ready) { const v = CG.load(k); if (v != null) cache[k] = v; } return k in cache ? cache[k] : d; },
    set(k, v) { v = String(v); if (cache[k] === v) return; cache[k] = v; dirty.add(k); flushLater(); },
  };
  // écritures groupées et espacées (au plus une toutes les 10 s), immédiates à la pause / fermeture
  let lastFlush = 0;
  function flushLater() { clearTimeout(flushT); flushT = setTimeout(flush, Math.max(4000, 10000 - (Date.now() - lastFlush))); }
  function flush() {
    clearTimeout(flushT); lastFlush = Date.now(); if (dirty.size && !ready && window.CG && CG.ready) { dirty.forEach(k => CG.save(k, cache[k])); dirty.clear(); return; }
    if (!dirty.size || !ready) { dirty.clear(); return; }
    const ks = [...dirty]; dirty.clear();
    try { B().storage.set(ks, ks.map(k => cache[k])).catch(() => {}); } catch (e) {}
  }
  let adOpen = false;              // jeu en pause pendant la pub
  function interstitial(pl) {
    if (!ready && window.CG && CG.ready) return CG.midgame();
    return new Promise(res => {
      if (!ready || !B().advertisement.isInterstitialSupported) { res(false); return; }
      const b = B(); let done = false, opened = false;
      const on = st => { if (st === 'opened') { opened = true; adOpen = true; } if (st === 'closed') fin(true); if (st === 'failed') fin(false); };
      const fin = ok => { if (done) return; done = true; adOpen = false; clearTimeout(t); try { b.advertisement.off(b.EVENT_NAME.INTERSTITIAL_STATE_CHANGED, on); } catch (e) {} res(ok); };
      const t = setTimeout(() => { if (!opened) fin(false); }, 3000);
      try { b.advertisement.on(b.EVENT_NAME.INTERSTITIAL_STATE_CHANGED, on); b.advertisement.showInterstitial(pl); } catch (e) { fin(false); }
    });
  }
  // Hors Playgama (aperçu local, sans Bridge) : mode test, la pub est simulée pour pouvoir essayer les boutons
  const testMode = () => { if (!ready) return !(window.CG && CG.ready); try { return B().platform.id === 'mock'; } catch (e) { return false; } };
  const rewardedOk = () => { if (testMode()) return true; try { return !!B().advertisement.isRewardedSupported; } catch (e) { return false; } };
  /** Récompense uniquement à l'état « rewarded ». Résout 'rewarded' | 'skipped' | 'failed' (jamais bloquée : 4 s sans ouverture = failed) */
  let rwBusy = false;
  function rewarded(pl) {
    if (!ready && window.CG && CG.ready) return CG.rewarded(pl);
    return new Promise(res => {
      if (testMode()) { if (rwBusy) { res('failed'); return; } rwBusy = true; setTimeout(() => { rwBusy = false; try { toast(T('adTest')); } catch (e) {} res('rewarded'); }, 700); return; }
      if (!rewardedOk() || rwBusy) { res('failed'); return; }
      const b = B(); let got = false, opened = false, done = false; rwBusy = true;
      const fin = r => { if (done) return; done = true; rwBusy = false; clearTimeout(t); try { b.advertisement.off(b.EVENT_NAME.REWARDED_STATE_CHANGED, on); } catch (e) {} res(r); };
      const on = st => { if (st === 'opened') opened = true; if (st === 'rewarded') got = true; if (st === 'closed') fin(got ? 'rewarded' : 'skipped'); if (st === 'failed') fin(got ? 'rewarded' : 'failed'); };
      const t = setTimeout(() => { if (!opened) fin(got ? 'rewarded' : 'failed'); }, 4000);
      try { b.advertisement.on(b.EVENT_NAME.REWARDED_STATE_CHANGED, on); b.advertisement.showRewarded(pl); } catch (e) { fin('failed'); }
    });
  }
  return {
    get adOpen() { return adOpen; }, init, store, flush, interstitial, rewarded, rewardedOk, testMode,
    get ready() { return ready; }, get audioAllowed() { return audioOn; },
    isTouch() { try { const t = ready && B().device.type; return t === 'mobile' || t === 'tablet'; } catch (e) { return false; } },
    // type d'appareil donné par le Bridge (les consignes suivent device.type, pas la largeur d'écran)
    isDesktop() { try { const coarse = matchMedia('(pointer:coarse)').matches; return ready ? B().device.type === 'desktop' && !coarse : !coarse; } catch (e) { return true; } },
    language() { try { return (ready && B().platform.language) || 'en'; } catch (e) { return 'en'; } },
    progress(p) { if (ready) try { B().setGameLoadingProgress(Math.round(p)); } catch (e) {} },
    gameReady() { if (ready) try { B().platform.sendMessage('game_ready'); } catch (e) {} },
    onPause(f) { pauseFns.push(f); }, onAudio(f) { audioFns.push(f); },
  };
})();


/* ---------- Classements (Bridge leaderboards) : envoyés si la plateforme les gère, records locaux sinon ---------- */
const LB = (() => {
  const B = () => window.bridge;
  const type = () => { try { return (PG.ready && B().leaderboards && B().leaderboards.type) || 'not_available'; } catch (e) { return 'not_available'; } };
  const on = () => type() !== 'not_available';
  function submit(id, score) {
    if (!on() || !(score > 0)) return;
    try { B().leaderboards.setScore(id, Math.floor(score)).catch(() => {}); } catch (e) {}
  }
  function entries(id) {
    if (type() !== 'in_game') return Promise.resolve(null);
    try { return B().leaderboards.getEntries(id).catch(() => null); } catch (e) { return Promise.resolve(null); }
  }
  function popup(id) { if (type() === 'native_popup') try { B().leaderboards.showNativePopup(id).catch(() => {}); } catch (e) {} }
  return { type, on, submit, entries, popup };
})();

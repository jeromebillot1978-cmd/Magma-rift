'use strict';
/* =========================================================
   SONS — fichiers mp3 CC0 joués via Web Audio (pas de son synthétisé, Playgama 3.3.2)
   Volume effets + volume ambiance réglables, muet, grondements volcaniques aléatoires
   ========================================================= */
const Snd = (() => {
  const N = ['smash', 'hit', 'blue', 'warn', 'penalty', 'shield_break', 'pop', 'power', 'record', 'level', 'coin', 'music', 'quiz_open'];
  const buf = {}, raw = {};
  let ac, master, sfx, mus, musSrc = null, musOn = false, muted = false, plat = true, ad = true, hid = false, volS = 0.8, volM = 0.45;
  const g = () => (muted || !plat || !ad || hid) ? 0 : 1;
  const loaded = Promise.all(N.map(n => fetch('audio/' + n + '.mp3').then(r => (r.ok ? r.arrayBuffer() : null)).then(b => { raw[n] = b; }).catch(() => {})));
  function dec() {
    for (const n of N) {
      if (buf[n] || !raw[n]) continue; const b = raw[n]; raw[n] = null;
      try { ac.decodeAudioData(b, d => { buf[n] = d; if (n === 'music' && musOn && !musSrc) startMusic(); }, () => {}); } catch (e) {}
    }
  }
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); const c = ac.createDynamicsCompressor(); master = ac.createGain(); master.gain.value = g();
    c.connect(master); master.connect(ac.destination);
    sfx = ac.createGain(); sfx.gain.value = volS; sfx.connect(c);
    mus = ac.createGain(); mus.gain.value = volM * 0.55; mus.connect(c);
    loaded.then(dec);
  }
  // Limite de voix : évite la saturation quand on tape très vite
  let voices = 0;
  function play(n, v = 0.6, r = 1) {
    if (!ac || !buf[n] || voices > 14) return;
    const s = ac.createBufferSource(), gg = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = r; gg.gain.value = v;
    s.connect(gg); gg.connect(sfx); voices++; s.onended = () => { voices--; }; s.start();
  }
  // Ambiance : boucle musicale ralentie (grave) + grondements du volcan
  function startMusic() {
    if (!ac) return; musOn = true; if (musSrc || !buf.music) return;
    musSrc = ac.createBufferSource(); musSrc.buffer = buf.music; musSrc.loop = true; musSrc.playbackRate.value = 0.8;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
    musSrc.connect(lp); lp.connect(mus); musSrc.start();
  }
  let rumbleT = 6;
  function tick(dt) { if (!ac || !musOn) return; rumbleT -= dt; if (rumbleT <= 0) { rumbleT = 7 + Math.random() * 10; play('hit', 0.18 + Math.random() * 0.12, 0.45 + Math.random() * 0.15); } }
  const apply = () => { if (master) master.gain.value = g(); };
  document.addEventListener('visibilitychange', () => { hid = document.hidden; apply(); if (ac) (hid ? ac.suspend() : ac.resume()).catch(() => {}); });
  return {
    init, play, startMusic, tick,
    get muted() { return muted; }, setMuted(m) { muted = m; apply(); },
    setPlat(o) { plat = o !== false; apply(); }, setAd(o) { ad = o !== false; apply(); },
    setVol(s, m) { volS = s; volM = m; if (sfx) sfx.gain.value = volS; if (mus) mus.gain.value = volM * 0.55; },
  };
})();
/* Vibration mobile (silencieuse si non supportée) */
const buzz = p => { try { if (navigator.vibrate && !Snd.muted) navigator.vibrate(p); } catch (e) {} };

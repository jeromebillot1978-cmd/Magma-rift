'use strict';
/* =========================================================
   SYSTÈMES DE JEU (managers)
   Économie · Combo · Instabilité · Évènements · Boss · Créatures · Artefacts
   Zones · Prestige · Talents · Quêtes · Succès · Quotidien · Coffre · Hors ligne · Pubs
   ========================================================= */
const G = (() => {
  /* ---------- Multiplicateurs ---------- */
  const lvl = id => S.tools[id] || 0;
  const tal = id => S.talents[id] || 0;
  const creaB = key => (key === 'drop' ? K.bonus('coll') : key === 'all' || key === 'dragon' ? 0 : K.bonus(key));
  const artV = k => { let s = 0; for (const a of D.ARTIFACTS) if (a.k === k && S.art.includes(a.id)) s += a.v; return s; };
  const achN = () => Object.keys(S.ach).length;
  const trophies = () => Object.keys(S.bossWin).length;
  const rank = () => D.RANKS.filter(n => S.prestiges >= n).length;
  const worldEv = () => D.WORLD_EVENTS[Math.floor((new Date(new Date().toDateString()).getTime()) / 864e5) % 3];
  const msCount = l => D.MILESTONES.filter(m => l >= m).length;
  function prodMult() {
    return Math.pow(D.ZONE_MULT, S.zonesOpen - 1) * (1 + D.SOUL_PROD * S.soulsLife) * (1 + 0.005 * achN()) * (1 + D.BOSS_TROPHY * trophies())
      * (1 + creaB('prod') + creaB('dragon')) * (1 + creaB('all')) * (1 + artV('prod')) * (1 + D.TALENTS[0].v * tal('speed'))
      * (rank() >= 5 ? 3 : 1) * (worldEv() === 'lavatide' ? 1.5 : 1) * R.levelMult() * Math.pow(2, S.titans) * (1 + D.ENR.relic * Object.keys(S.enr || {}).length);
  }
  let halted = 0, rush = null, rushT = D.RUSH.first;
  const rushOn = () => !!rush && rush.phase === 'on';                                   // catastrophe : production stoppée (s)
  const fusion = () => false;
  const evOn = k => ev && ev.type === k && ev.t > 0;
  function tempMult() {
    if (halted > 0 || R.dead) return 0;
    return (evOn('eruption') ? 3 : 1) * (S.speedUntil > now() ? 2 : 1) * (S.masterUntil > now() ? D.DROP.masterMult : 1);
  }
  const dangerMalus = () => 0;
  const dangerMult = () => 1 - dangerMalus();
  const toolOff = () => false;
  const toolMps = t => (toolOff(t.id) ? 0 : t.mps * lvl(t.id) * Math.pow(2, msCount(lvl(t.id))));
  const baseMps = () => D.TOOLS.reduce((a, t) => a + toolMps(t), 0);
  const mpsStable = () => baseMps() * prodMult();          // sans bonus temporaires (hors ligne, récompenses)
  const mps = () => mpsStable() * tempMult();
  const clickBase = () => 1 + D.TOOLS.reduce((a, t) => a + t.click * lvl(t.id), 0);
  const clickVal = () => (clickBase() * prodMult() + mpsStable() * D.CLICK_FROM_MPS) * (1 + artV('click')) * (1 + creaB('all')) * tempMult();
  const critChance = () => Math.min(0.75, (0.03 + creaB('critC') + artV('critC') + D.TALENTS[1].v * tal('crit')) * (evOn('ash') ? 3 : 1));
  const critDmg = () => 10 * (1 + creaB('critD') + artV('critD') + 0.2 * tal('crit') + (worldEv() === 'bloodmoon' ? 0.5 : 0));
  const dropMult = () => (evOn('eruption') ? 1.5 : 1) * (1 + creaB('drop') + creaB('all') + artV('drop') + D.TALENTS[2].v * tal('luck'));
  const comboMaxMult = () => 2 + artV('combo');
  let combo = 0, comboT = 0;
  const comboMult = () => 1 + Math.min(combo, 100) / 100 * (comboMaxMult() - 1);

  /* ---------- Gains ---------- */
  function earn(v) {
    if (!(v > 0)) return;
    S.magma += v; S.runEarn += v; S.cnt.earnAll += v;
    Q.add('earnT', v / Math.max(1, mpsStable()));
  }
  /** Donne une récompense { magma, msec, crystals, embers, obsidian, runes, souls, egg, artifact } x mult */
  function give(r, mult = 1) {
    const out = {};
    for (const k in r) {
      if (k === 'big') continue;
      if (k === 'msec') { const m = Math.max(50, mpsStable() * r.msec) * mult; earn(m); out.magma = (out.magma || 0) + m; continue; }
      if (k === 'magma') { earn(r.magma * mult); out.magma = (out.magma || 0) + r.magma * mult; continue; }
      if (k === 'egg') { for (let i = 0; i < r.egg * mult; i++) K.hatch(1); out.egg = r.egg * mult; continue; }
      if (k === 'xp') { R.gainXp(r.xp * mult); out.xp = r.xp * mult; continue; }
      if (k === 'artifact') { for (let i = 0; i < r.artifact; i++) forge(true); out.artifact = r.artifact; continue; }
      const v = Math.round(r[k] * mult); S[k] += v; out[k] = v;
      if (k === 'souls') S.soulsLife += v;
    }
    return out;
  }

  /* ---------- Couche 1 : toucher le cœur de magma ---------- */
  let lastTap = 0, autoAcc = 0;
  function tap(px, py, auto) {
    const t = performance.now();
    if (!auto) {
      if (t - lastTap < 700) combo = Math.min(combo + 1, 999); else combo = Math.max(1, combo * 0.5 | 0);
      lastTap = t; comboT = 0;
      if (combo > S.cnt.bestCombo) S.cnt.bestCombo = combo;
      Q.max('combo', combo);
    }
    const cm = auto ? 1 : comboMult();
    let v = clickVal() * cm, crit = false, mega = false;
    if (Math.random() < critChance()) { crit = true; v *= critDmg(); if (Math.random() < 0.05) { mega = true; v *= 5; } }
    if (boss) { bossHit(v, crit, px, py); }
    else { v = 0; rockHit(crit ? 3 : 1, auto); }
    S.cnt.clicks++; Q.add('clicks', 1); if (!auto) R.gainXp(0.1);
    if (crit) { S.cnt.crits++; Q.add('crit', 1); S.embers += mega ? 5 : 1; buzz(mega ? 40 : 12); }
    // butin d'exploration (ressource unique de la zone + cristaux), après la découverte guidée
    if (S.onb >= ONB_DONE) {
      if (Math.random() < 0.04 * dropMult()) dropZone(px, py, 1);
      if (Math.random() < 0.004 * dropMult()) { const c = worldEv() === 'starfall' ? 2 : 1; S.crystals += c; FX.float('+' + c, px, py - 30, D.RES_COL.crystals, 15, 'crystals'); }
    }
    FX.tap(boss ? px : FX.rockX(), boss ? py : FX.rockY(), v, crit, mega, auto);
    if (!auto) Snd.play(crit ? 'smash' : 'pop', crit ? 0.55 : 0.32, crit ? 1.1 : 0.85 + Math.min(0.6, combo / 160) + Math.random() * 0.06);
  }
  /* ---------- Roches : chaque frappe fissure la roche, elle éclate en magma ---------- */
  const ONB_DONE = 4;
  let rock = null;
  const rockForce = () => 1 + Math.floor(lvl('pickB') / 10) + Math.floor(lvl('pickO') / 10) + K.rockEase();
  function newRock() {
    const onb = S.onb < ONB_DONE, hp = onb ? D.ROCK.tutHp : D.ROCK.hp(S.zone);
    let kind = 'rock';
    if (!onb && Math.random() < D.ROCK.special * (S.titans >= 2 ? 2 : 1)) { const r = Math.random(); kind = r < 0.5 ? 'gold' : r < 0.85 ? 'crystal' : 'fossil'; }
    rock = { hp, max: hp, kind, born: performance.now() };
  }
  // valeur d'une roche = nombre de frappes nécessaires × ~12 % de la production/s (la force des pioches ajoute +10 % par point)
  const rockGain = () => Math.max(D.ROCK.min, mpsStable() * D.ROCK.perTap * Math.ceil((rock ? rock.max : 4) / rockForce()) * (1 + D.ROCK.forceK * (rockForce() - 1))) * (tempMult() || 1) * (1 + K.bonus('frap'));
  function rockHit(force, auto) {
    if (!rock) newRock();
    rock.hp -= rushOn() ? rock.hp : force * rockForce(); FX.rockHit(auto);
    if (rushOn() && !auto) { rush.heat += D.RUSH.heatTap; rush.taps++; }
    if (rock.hp > 0) return;
    const k = rock.kind, x = FX.rockX(), y = FX.rockY();
    let m = rockGain(); if (k === 'gold') m *= D.ROCK.goldX;
    earn(m); S.cnt.rocks = (S.cnt.rocks || 0) + 1; if (rushOn()) rushBank(m);
    FX.rockBreak(k, m);
    if (k === 'gold') { FX.float(T('rock.gold'), x, y - 70, '#ffd23a', 20); Snd.play('record', 0.6, 1.3); buzz([20, 20, 40]); }
    else if (k === 'crystal') { S.crystals += 2; FX.float('+2', x + 30, y - 60, D.RES_COL.crystals, 20, 'crystals'); FX.float(T('rock.crystal'), x, y - 90, D.RES_COL.crystals, 16); Snd.play('blue', 0.6, 1.3); }
    else if (k === 'fossil') { FX.float(T('rock.fossil'), x, y - 80, '#ffe6b0', 18); Snd.play('record', 0.6, 1.1); setTimeout(() => K.hatch(0), 300); }
    else Snd.play('coin', auto ? 0.15 : 0.4, 1 + Math.random() * 0.15);
    if (!auto) buzz(10);
    newRock();
  }
  /* ---------- Découverte guidée (2 premières minutes) ---------- */
  // 0 frapper la roche · 1 acheter une pioche · 2 attraper une goutte bonus · 3 faire éclore la salamandre · 4 terminé
  let onbT = 0;
  function onbTick(dt) {
    if (S.onb >= ONB_DONE) return;
    onbT += dt;
    if (S.onb === 0 && (S.magma >= D.TOOLS[0].base || lvl('pickB') > 0)) { S.onb = 1; onbT = 0; Snd.play('quiz_open', 0.5, 1.2); }
    else if (S.onb === 1 && lvl('pickB') > 0) { S.onb = 2; onbT = 0; }
    else if (S.onb === 2 && onbT > 6 && !objs.some(o => o.tutDrop)) {
      if (!S.onbDrop) { S.onbDrop = 1; spawnDrop(true); Snd.play('quiz_open', 0.5, 1.3); }
      else { S.onb = 3; onbT = 0; }
    }
    else if (S.onb === 3 && onbT > 2 && !objs.some(o => o.type === 'egg')) objs.push({ type: 'egg', x: 0.5 + (Math.random() < 0.5 ? -0.28 : 0.28), y: 0.74, t: 0, life: 1e9, hp: 1 });
  }
  function onbEgg(o) {
    o.dead = true; if (!S.crea.sala) K.add('sala', true);
    S.onb = ONB_DONE; S.evNext = 60; FX.flash('#ffd23a'); Snd.play('record', 0.9); buzz([40, 30, 80]);
    UI.onbDone(D.CREATURES.find(c => c.id === 'sala')); save();
  }
  const zoneResMul = () => [1, 2, 1, 1, 1, 2, 3, 3][S.zone];
  function dropZone(px, py, scale) {
    const z = D.ZONES[S.zone], n = Math.max(1, Math.round(rnd(1, 3.5) * scale * zoneResMul() * (1 + 0.1 * tal('disc')) * (1 + creaB('drop'))));
    S[z.res] += n; FX.float('+' + n, px + rnd(-30, 30), py - 50, D.RES_COL[z.res], 15, z.res);
    return n;
  }

  /* ---------- Danger : instabilité volcanique ---------- */
  let catasLost = 0, catasAdDone = false;
  function addInst() { S.inst = 0; }
  function vent() {
    if (now() < S.ventAt || boss) return;
    S.inst = Math.max(0, S.inst - 60); S.ventAt = now() + 20e3; S.cnt.vents++; Q.add('vent', 1);
    FX.vent(); Snd.play('blue', 0.5, 0.8); buzz(20); R.shield(3);
  }
  function catastrophe() {
    catasLost = S.magma * 0.15; S.magma -= catasLost; halted = 10; S.inst = 30; catasAdDone = false;
    S.cnt.catas++; combo = 0; R.damage(R.maxHp() * 0.35, 'catas');
    FX.catastrophe(); Snd.play('penalty', 0.8, 0.7); Snd.play('hit', 0.9, 0.6); buzz([120, 60, 160]);
    UI.catastrophe(catasLost, halted);
  }
  function catasAd() {
    if (catasAdDone || catasLost <= 0) return;
    ad('revive', () => { catasAdDone = true; earn(catasLost); halted = 0; UI.toast(T('catasBack'), 'good'); UI.closeCatas(); });
  }

  /* ---------- Évènements aléatoires ---------- */
  let ev = null, zevT = 70, bubbleT = 8;
  const objs = [];                                   // objets à toucher : meteor, dragon, zone, bubble (coordonnées 0..1)
  function evPick() {
    const tot = Object.values(D.EVENTS).reduce((a, e) => a + e.w, 0); let r = Math.random() * tot;
    for (const k in D.EVENTS) { r -= D.EVENTS[k].w; if (r <= 0) return k; } return 'eruption';
  }
  function startEvent(k) {
    k = k || evPick();
    const e = D.EVENTS[k], dur = e.dur * (k === 'eruption' || k === 'ash' ? 1 + artV('evDur') : 1);
    ev = { type: k, t: dur, dur, doubled: false };
    if (k === 'meteor') objs.push({ type: 'meteor', x: rnd(0.25, 0.75), y: -0.15, ty: rnd(0.3, 0.55), t: 0, life: dur, hp: 1 });
    if (k === 'dragon') objs.push({ type: 'dragon', x: -0.15, y: rnd(0.15, 0.35), t: 0, life: dur, hp: 5, max: 5 });
    if (k === 'eruption' || k === 'ash') { S.cnt.events++; Q.add('event', 1); }
    FX.eventStart(k); UI.eventBanner(ev);
    Snd.play(k === 'eruption' ? 'hit' : k === 'dragon' ? 'record' : 'warn', 0.8, k === 'eruption' ? 0.7 : 1); buzz(60);
  }
  function evDouble() {
    if (!ev || ev.doubled || ev.t <= 0 || !(ev.type === 'eruption' || ev.type === 'ash')) return;
    ad('event_x2', () => { ev.doubled = true; ev.t += ev.dur; ev.dur *= 2; UI.toast(T('doubled'), 'good'); UI.eventBanner(ev); });
  }
  function hitObj(o, px, py) {
    if (o.type === 'drop') { dropCatch(o, px, py, false); buzz(8); return; }
    if (o.type === 'egg') { onbEgg(o); return; }
    if (o.type === 'bomb') { bombHit(o, px, py); return; }
    if (o.type === 'bubble') {
      o.dead = true; S.cnt.bubbles++; Q.add('bubble', 1); Snd.play('pop', 0.6, 1.4); buzz(10);
      const r = Math.random();
      if (r < 0.7) { const m = Math.max(mpsStable() * 5, clickVal() * 4, 8); earn(m); FX.float('+' + fmt(m), px, py, '#ffd23a', 22, 'magma'); }
      else if (r < 0.9) { const c = 1 + (Math.random() * 3 | 0); S.crystals += c; FX.float('+' + c, px, py, D.RES_COL.crystals, 22, 'crystals'); }
      else { const e = 3 + (Math.random() * 6 | 0); S.embers += e; FX.float('+' + e, px, py, D.RES_COL.embers, 22, 'embers'); }
      FX.burst(px, py, 18, '#ffb347');
      return;
    }
    if (o.type === 'zone') {
      o.dead = true; S.cnt.zevents++; Q.add('zevent', 1); Snd.play('blue', 0.7, 1.2); buzz(25);
      const n = dropZone(px, py, 6 * dropMult()); const m = Math.max(20, mpsStable() * 6); earn(m);
      FX.float(T('zev.' + D.ZONES[S.zone].ev), px, py - 40, D.ZONES[S.zone].lava, 18); FX.burst(px, py, 40, D.ZONES[S.zone].lava); void n;
      return;
    }
    o.hp--; FX.burst(px, py, 14, o.type === 'dragon' ? '#ff5ad2' : '#ffc23a'); Snd.play('smash', 0.5, 1.2); buzz(15);
    if (o.hp > 0) return;
    o.dead = true; S.cnt.events++; Q.add('event', 1);
    let loot;
    if (o.type === 'meteor') loot = { msec: 20 * dropMult(), crystals: Math.round(rnd(8, 15) * (worldEv() === 'starfall' ? 2 : 1)), obsidian: Math.round(rnd(3, 8)) };
    else { S.cnt.dragon++; loot = { msec: 80 * dropMult(), crystals: 30, runes: 10, embers: 80 }; }
    const got = give(loot); if (o.type === 'dragon') { if (!K.has('serpent') && Math.random() < 0.5) K.add('serpent'); else K.hatch(2); }
    if (ev && (ev.type === 'meteor' || ev.type === 'dragon')) ev.t = 0;
    FX.catchFx(px, py, o.type); Snd.play('record', 0.7); buzz([40, 30, 60]);
    UI.loot(o.type, got, loot);
  }
  function lootDouble(loot) { ad('loot_x2', () => { const g = give(Object.assign({}, loot, { egg: 0 })); UI.toast(T('doubled') + ' +' + fmt(g.magma || 0), 'good'); }); }

  /* ---------- Boss ---------- */
  /* ---------- Boss à patterns : 3 couloirs, attaques annoncées, points faibles, 3 phases ---------- */
  // toucher = frapper · glisser ou toucher la bande du bas = changer de couloir · 5 cœurs
  let boss = null, bossEndT = 0;
  const bossReady = b => {
    if (b.world) { if (!S.bossWin[D.BOSSES[b.after].id]) return 'lock'; if (b.final && S.titans < 4) return 'titans'; }
    else if (b.zone >= S.zonesOpen) return 'zone';
    if (!S.runBoss[b.id]) return 'ok';
    const cd = (S.bossAt[b.id] || 0) + D.BOSS_CD - now(); return cd > 0 ? cd : 'ok';
  };
  const bossIdx = b => (b.depth ? 4 + (b.depth % 4) : b.world ? (b.final ? 9 : 8) : b.zone);
  function bossStart(id, force, def) {
    const b = def || D.BOSSES.find(x => x.id === id); if (!b || boss || rushOn() || (!force && !def && bossReady(b) !== 'ok')) return;
    const keep = def ? 0 : Math.min(b.hp * 0.9, S.bossDmg[b.id] || 0);
    if (ko) return;
    const idx = b.pat != null ? b.pat : bossIdx(b.base || b);
    boss = { b, hp: b.hp - keep, max: b.hp, t: b.time || D.BOSS_TIME, revived: false, hitT: 0, dealt: 0, hearts: Math.max(1, hearts), maxHearts: maxHearts(), lane: 1, inv: 0, speed: b.speed || 1,
      phase: 0, atkT: 2, atks: [], balls: [], adds: [], weak: null, pat: D.BOSS_PAT[idx] || D.BOSS_PAT[4], shield: idx === 2, t0: now() };
    combo = 0; R.clear(); if (!def && !S.dex[b.id]) S.dex[b.id] = { k: 0, seen: now(), best: 0 };
    for (const o of objs) if (o.type === 'drop') o.dead = true;
    FX.bossIn(b); UI.bossStart(boss); Snd.play('warn', 0.8, 0.7); Snd.play('hit', 0.8, 0.5); buzz(80);
    if (window.CG) CG.gameplayStart();
  }
  const bossDmg = () => Math.max(clickVal(), mpsStable() * D.BOSS.tapK) * (1 + artV('boss')) * (1 + K.bonus('boss'));
  function bossHit(v, crit, px, py) {
    if (!boss) return;
    const W = boss.weak, onWeak = W && Math.hypot(px - FX.bossWX(W), py - FX.bossWY(W)) < D.BOSS.weakR;
    let d = bossDmg() * (crit ? 3 : 1);
    if (onWeak) { d *= D.BOSS.weakX; boss.weak = null; FX.weakHit(px, py); Snd.play('record', 0.5, 1.5); buzz([20, 20, 40]); FX.float(T('weakHit'), px, py - 50, '#ffd23a', 20); }
    else if (boss.shield) { d *= D.BOSS.shieldK; FX.float(T('shielded'), px, py - 40, '#9ab0c0', 13); }
    if (!onWeak) { for (const a of boss.adds) if (!a.dead && Math.hypot(px - FX.addX(a), py - FX.addY(a)) < 46) { a.dead = true; FX.burst(px, py, 20, '#ffb347', 260); Snd.play('pop', 0.6, 1.2); return; } }
    boss.hp -= d; boss.dealt += d; boss.hitT = 0.15;
    if (boss.hp <= 0) bossWin();
  }
  /** Changer de couloir (glisser, ou toucher la bande du bas) */
  function bossLane(l) { if (!boss) return; boss.lane = clamp(l, 0, 2); FX.laneMove(); }
  function bossSwipe(dir) { if (boss) bossLane(boss.lane + dir); }
  function bossAttack() {
    const P = boss.pat[boss.phase], kind = P[Math.random() * P.length | 0], L = () => Math.random() * 3 | 0, warn = D.BOSS.warn[boss.phase] * boss.speed;
    const hit = (lanes, w = warn, sh = 'slam') => boss.atks.push({ lanes, t: w, w, sh });
    switch (kind) {
      case 'slam': hit([L()]); break;
      case 'double': { const a = L(); hit([a]); setTimeout(() => boss && hit([a === 1 ? (Math.random() < 0.5 ? 0 : 2) : 1]), 600); break; }
      case 'wave': { const safe = L(); hit([0, 1, 2].filter(x => x !== safe), warn * 1.15, 'wave'); break; }
      case 'roll': { const a = Math.random() < 0.5 ? 0 : 1; hit([a, a + 1], warn * 1.1, 'roll'); break; }
      case 'burrow': hit([L()], warn * 1.1, 'burrow'); break;
      case 'burrow2': { hit([L()], warn * 1.1, 'burrow'); setTimeout(() => boss && hit([L()], warn, 'burrow'), 700); break; }
      case 'collapse': { const safe = L(); hit([0, 1, 2].filter(x => x !== safe), warn * 1.3, 'collapse'); break; }
      case 'balls': for (let i = 0; i < 3; i++) setTimeout(() => boss && boss.balls.push({ lane: L(), t: 0, dur: 1.25 }), i * 380); break;
      case 'eggs': for (let i = 0; i < 2; i++) boss.adds.push({ side: i ? 1 : -1, t: 0, life: 4.2, dead: false }); break;
      case 'weakmove': hit([L()]); boss.weakMove = true; break;
    }
    Snd.play('warn', 0.4, 1.1);
  }
  function bossHurt() {
    if (boss.inv > 0) return;
    boss.hearts--; hearts = boss.hearts; boss.inv = 0.9; FX.hurt(0.25); Snd.play('hit', 0.7, 1.2); buzz([60, 30, 60]); regenT = D.HEART_REGEN;
    if (boss.hearts <= 0) { bossLose(true); koStart(boss ? 'boss' : 'boss'); }
  }
  function bossTick(dt) {
    boss.t -= dt; boss.hitT = Math.max(0, boss.hitT - dt); boss.inv = Math.max(0, boss.inv - dt);
    const k = boss.hp / boss.max, ph = k < 0.25 ? 2 : k < 0.6 ? 1 : 0;
    if (ph !== boss.phase) { boss.phase = ph; FX.bossPhase(ph); UI.toast(T('bossPhase')[ph - 1], 'bad'); Snd.play('warn', 0.8, 0.6); buzz([80, 40, 80]); }
    const pass = mpsStable() * tempMult() * D.BOSS.passK * (1 + artV('boss')) * (1 + K.bonus('boss')) * (boss.shield ? 0.25 : 1) * dt;
    boss.hp -= pass; boss.dealt += pass;
    boss.atkT -= dt;
    if (boss.atkT <= 0 && !boss.atks.length) { boss.atkT = D.BOSS.every[boss.phase] * boss.speed * rnd(0.85, 1.15); bossAttack(); }
    for (const a of boss.atks) {
      a.t -= dt;
      if (a.t <= 0 && !a.done) {
        a.done = true; FX.bossImpact(a.lanes, a.sh);
        if (a.lanes.includes(boss.lane)) bossHurt();
        if (!boss) return;
        // point faible : apparaît après chaque attaque
        boss.weak = { x: rnd(-0.55, 0.55), y: rnd(-0.45, 0.35), t: D.BOSS.weakDur };
      }
    }
    boss.atks = boss.atks.filter(a => !a.done || a.t > -0.35);
    for (const bl of boss.balls) { bl.t += dt; if (bl.t >= bl.dur && !bl.done) { bl.done = true; FX.bossImpact([bl.lane], 'ball'); if (bl.lane === boss.lane) bossHurt(); if (!boss) return; } }
    boss.balls = boss.balls.filter(bl => !bl.done);
    for (const a of boss.adds) { if (a.dead) continue; a.t += dt; if (a.t >= a.life) { a.dead = true; boss.hp = Math.min(boss.max, boss.hp + boss.max * 0.06); FX.float(T('bossHeal'), FX.coreX(), FX.coreY() - 80, '#5cff9d', 18); } }
    boss.adds = boss.adds.filter(a => !a.dead);
    if (boss.weak) { boss.weak.t -= dt; if (boss.weakMove && boss.weak.t > 0.3) { boss.weak.x += Math.sin(now() / 200) * dt * 0.5; } if (boss.weak.t <= 0) boss.weak = null; }
    if (boss.hp <= 0) bossWin(); else if (boss.t <= 0) bossLose();
  }
  function bossWin() {
    const b = boss.b, first = !S.bossWin[b.id], secs = (now() - boss.t0) / 1000, hLeft = boss.hearts; boss = null;
    hearts = Math.max(1, hLeft);
    if (b.depth) { depthWin(b, secs); return; }
    if (b.elite) { eliteWin(b, secs); return; }
    if (b.enr) { enrWin(b, secs); return; }
    const r = Object.assign({}, b.reward); if (!first) for (const k in r) r[k] = Math.ceil(r[k] / 2);
    r.msec = (first ? 30 : 10);
    const got = give(r); S.bossWin[b.id] = 1; S.runBoss[b.id] = 1; S.bossAt[b.id] = now(); delete S.bossDmg[b.id];
    S.cnt.bosses++; Q.add('boss', 1); S.dex[b.id].k++; R.gainXp(120 * (b.world ? 20 : b.zone + 1)); if (window.CG) CG.happytime();
    const best = S.rec.boss || {}; const recB = !best[b.id] || secs < best[b.id]; if (recB) { best[b.id] = Math.round(secs * 10) / 10; S.rec.boss = best; }
    if (hLeft >= maxHearts()) S.rec.flawless = Object.assign(S.rec.flawless || {}, { [b.id]: 1 });
    // créature de boss ou fragment de légendaire
    const cr = D.CREATURES.find(c => c.src === 'b' + b.zone || c.src === 'f' + b.zone || (b.world && c.src === 'b' + b.id));
    if (cr) setTimeout(() => (cr.src[0] === 'f' ? K.fragment(cr.id) : K.add(cr.id)), 900);
    FX.bossOut(true); Snd.play('record', 0.9); buzz([60, 40, 120]);
    UI.bossEnd(true, b, got, first, false, secs, recB); bossEndT = now();
    if (b.final && first) { S.rec.riftDays = Math.round((now() - S.first) / 864e5 * 10) / 10; LB.submit('rift_speed', Math.max(1, Math.round((now() - S.first) / 60000))); setTimeout(() => UI.ending(), 2500); }
  }
  function bossLose(byKo) {
    const b = boss.b; FX.bossOut(false); Snd.play('penalty', 0.6); hearts = Math.max(0, boss.hearts);
    if (b.elite) { UI.eliteEnd(false, b, null, 0, byKo); boss = null; return; }
    if (!b.depth && !b.enr) S.bossDmg[b.id] = Math.max(S.bossDmg[b.id] || 0, (b.hp - Math.max(0, boss.hp)) * D.BOSS.keep);
    UI.bossEnd(false, b, null, false, !boss.revived && !byKo && PG.rewardedOk(), 0, false, { enr: b.enr, ko: byKo });
    pendingRevive = boss; boss = null;
  }
  let pendingRevive = null;
  function bossRevive() {
    if (!pendingRevive || pendingRevive.revived) return;
    ad('revive', () => { boss = pendingRevive; pendingRevive = null; boss.revived = true; boss.t = Math.max(boss.t, 20); boss.hearts = Math.max(boss.hearts, 0) + 2; hearts = boss.hearts; boss.inv = 2; boss.atks = []; boss.balls = []; FX.bossIn(boss.b); UI.bossStart(boss); UI.closeModal(); });
  }
  function bossRetry() { const p = pendingRevive; pendingRevive = null; if (p && !p.b.elite) setTimeout(() => (p.b.depth ? depthFight() : p.b.enr ? bossEnraged(p.b.id) : bossStart(p.b.id, true)), 300); }
  function bossGiveUp() { if (!boss) return; boss.t = 0; }

  /* ---------- Profondeurs : étages infinis après le boss final ---------- */
  const depthHp = n => D.BOSSES.find(b => b.final).hp * 0.05 * Math.pow(1.6, n - 1);
  function depthFight() {
    if (boss || !S.bossWin.w1) return;
    const n = (S.depth || 0) + 1, z = D.ZONES[(n - 1) % 8];
    bossStart(null, true, { id: 'd' + n, depth: n, hp: depthHp(n), shape: ['golem', 'worm', 'dragon', 'kraken', 'titan', 'priest', 'bat', 'salamander'][n % 8], col: z.lava, world: n % 5 === 0, reward: {} });
  }
  function depthWin(b, secs) {
    S.depth = b.depth; S.rec.depth = Math.max(S.rec.depth || 0, b.depth);
    const got = give({ obsidian: 10 + 4 * b.depth, crystals: 15 + 5 * b.depth, msec: 60 }); if (b.depth % 10 === 0) K.hatch(3);
    FX.bossOut(true); Snd.play('record', 0.9); buzz([60, 40, 120]);
    UI.depthEnd(b.depth, got, secs); LB.submit('depth', S.rec.depth);
  }

  /* ---------- Couche 2 : outils ---------- */
  const toolCost = (t, n = 1) => D.costSum(t.base, lvl(t.id), n) * (1 - artV('cost'));
  /** Achat le plus rentable : coût le plus bas par magma/s gagné (outils visibles seulement) */
  function bestBuy() {
    let best = null;
    D.TOOLS.forEach((t, i) => {
      const l = lvl(t.id), seen = i === 0 || lvl(D.TOOLS[i - 1].id) > 0 || S.magma >= t.base * 0.5; if (!seen && l === 0) return;
      const c = toolCost(t, 1), gain = t.mps * ((l + 1) * Math.pow(2, msCount(l + 1)) - l * Math.pow(2, msCount(l))) * prodMult();
      const score = c / Math.max(1e-9, gain) + Math.max(0, c - S.magma) / Math.max(1e-9, mps() || 1) * 0.5;
      if (!best || score < best.score) best = { t, c, gain, score, l };
    });
    return best;
  }
  function maxBuy(t) { let n = 0, lo = 0, hi = 1000; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (toolCost(t, m) <= S.magma) lo = m; else hi = m - 1; } n = lo; return n; }
  function buyTool(id, n) {
    const t = D.TOOLS.find(x => x.id === id); if (n === 0) n = maxBuy(t); if (n <= 0) return false;
    const c = toolCost(t, n); if (c > S.magma) return false;
    const before = msCount(lvl(id));
    S.magma -= c; S.tools[id] += n; S.cnt.levels += n; Q.add('levels', n);
    const ms = msCount(lvl(id)) > before, first = lvl(id) === n, big = c >= Math.max(60, mpsStable() * 90), evo = D.toolTier(lvl(id)) > D.toolTier(lvl(id) - n);
    if (first || ms || big || evo) {           // gros achat : « Enfin ! Je l'ai débloqué. »
      UI.bigBuy(id, lvl(id), evo ? 'evo' : first ? 'new' : ms ? 'ms' : 'big'); FX.bigBuy(); Snd.play('record', 0.8, 1.05); Snd.play('level', 0.6); buzz([30, 30, 60]);
    } else Snd.play('power', 0.45, 1 + Math.min(0.4, lvl(id) / 400));
    return true;
  }

  /* ---------- Couche 3 : créatures ---------- */
  const hatch = (paid, type = 0) => K.hatch(type, paid);
  const creaUp = id => K.levelUp(id);
  function eggAd() { if (S.eggAdAt > now()) return; ad('free_egg', () => { S.eggAdAt = now() + D.EGG_AD_CD; K.hatch(1); }); }

  /* ---------- Couche 6 : artefacts ---------- */
  function forge(free) {
    const left = D.ARTIFACTS.filter(a => !S.art.includes(a.id)); if (!left.length) return null;
    if (!free) {
      const c = D.forgeCost(S.art.length);
      if (S.obsidian < c.obsidian || S.runes < c.runes) { UI.toast(F(T('notEnough'), { r: S.obsidian < c.obsidian ? T('res.obsidian') : T('res.runes') }), 'bad'); return null; }
      S.obsidian -= c.obsidian; S.runes -= c.runes;
    }
    const a = left[Math.random() * left.length | 0]; S.art.push(a.id); S.cnt.artifacts++; Q.add('artifact', 1);
    UI.forged(a); Snd.play('record', 0.8); buzz([40, 40, 80]);
    return a;
  }

  /* ---------- Couche 4 : zones ---------- */
  function unlockZone(i) {
    if (i !== S.zonesOpen || i >= D.ZONES.length || zoneLock(i)) return;
    const c = D.ZONES[i].cost; if (S.magma < c) return;
    S.magma -= c; S.zonesOpen++; S.zone = i; FX.setZone(); R.clear(); Snd.play('record', 0.8); buzz([30, 30, 60]);
    UI.toast(F(T('zoneNew'), { z: T('zones.' + D.ZONES[i].id)[0] }), 'gold');
    setTimeout(() => inter('zone'), 900);                        // changement de zone : pause naturelle
  }
  /** Une zone s'ouvre quand le boss de la précédente est vaincu (et le Rift Infernal après 4 Titans) */
  const zoneLock = i => (i === 7 && S.titans < 4 ? 'titans' : !S.runBoss['b' + (i - 1)] ? 'boss' : '');
  function travel(i) { if (i < S.zonesOpen && i !== S.zone && !boss) { S.zone = i; FX.setZone(); R.clear(); Snd.play('blue', 0.6); setTimeout(() => inter('zone'), 900); } }

  /* ---------- Couche 5 : prestige ---------- */
  /* Réveil des Titans : battre le boss 2, 4, 6 puis 8 réveille un Titan (bonus permanent x2 + nouvelle progression) */
  const titanBoss = () => (S.titans < 4 ? 'b' + (2 * S.titans + 1) : null);
  const titanReady = () => !!titanBoss() && !!S.runBoss[titanBoss()];
  const soulsGain = () => {
    const n = Math.floor(D.soulsFor(S.runEarn) * (1 + artV('souls')) * (rank() >= 4 ? 1.5 : 1));
    return titanReady() ? Math.max(n, 3 + 3 * S.titans) : n;
  };
  const canRebirth = () => titanReady() || (S.titans >= 4 && soulsGain() >= 1);
  function rebirth() {
    const n = soulsGain(); if (!canRebirth() || boss) return;
    const awaken = titanReady();
    S.souls += n; S.soulsLife += n; S.prestiges++; Q.add('prestige', 1);
    if (awaken) { S.titans++; if (S.titans === 4) setTimeout(() => K.add('titanE'), 1500); }
    Object.assign(S, freshRun());
    if (rank() >= 2) S.zonesOpen = 2;
    if (rank() >= 3) { S.tools.pickB = 10; S.tools.pickO = 10; }
    S.inst = 0; combo = 0; FX.setZone(); FX.flash('#ff5ad2'); Snd.play('record', 0.9); buzz([80, 40, 120]);
    save(); if (awaken) UI.titan(S.titans); else setTimeout(() => inter('rebirth'), 600);
  }
  function buyTalent(id) {
    const t = D.TALENTS.find(x => x.id === id), l = tal(id); if (l >= t.max) return;
    const c = D.talentCost(l); if (S.souls < c) return;
    S.souls -= c; S.talents[id]++; S.cnt.talents++; Snd.play('level', 0.7, 1.1); FX.flash('#ff5ad2');
  }

  /* ---------- Quêtes ---------- */
  const Q = (() => {
    function roll(list, n, seed) { const idx = list.map((_, i) => i); let h = hashStr(seed); for (let i = idx.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const j = h % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; } return idx.slice(0, n).map(i => ({ i, p: 0, claimed: false })); }
    function ensure() {
      const d = dayKey(), w = weekKey();
      if (!S.dq || S.dq.day !== d) S.dq = { day: d, list: roll(D.DAILY_Q, 3, 'd' + d) };
      if (!S.wq || S.wq.week !== w) S.wq = { week: w, list: roll(D.WEEKLY_Q, 3, 'w' + w) };
    }
    const ABS = { tool: q => lvl(q.id), zone: () => S.zonesOpen, earn: () => S.cnt.earnAll, talent: () => S.cnt.talents };
    const prog = (q, p) => (ABS[q.t] ? ABS[q.t](q) : p);
    const each = fn => {
      const m = D.MAIN[S.mainQ]; if (m) fn(m, { get p() { return S.mainP; }, set p(v) { S.mainP = v; } });
      if (S.dq) S.dq.list.forEach(st => !st.claimed && fn(D.DAILY_Q[st.i], st));
      if (S.wq) S.wq.list.forEach(st => !st.claimed && fn(D.WEEKLY_Q[st.i], st));
    };
    function add(type, n) { each((q, st) => { if (q.t === type) st.p += n; }); }
    function max(type, v) { each((q, st) => { if (q.t === type && v > st.p) st.p = v; }); }
    const done = (q, st) => prog(q, st.p) >= q.n;
    function claimMain() {
      const q = D.MAIN[S.mainQ]; if (!q || !done(q, { p: S.mainP })) return;
      const got = give(Object.assign({ xp: 8 * (S.mainQ + 1) }, q.r)); S.mainQ++; S.mainP = 0;
      Snd.play('coin', 0.8, 1.2); Snd.play('level', 0.5); buzz(25); UI.rewardFx(got);
    }
    function claim(scope, k) {
      const box = scope === 'd' ? S.dq : S.wq, st = box.list[k], q = (scope === 'd' ? D.DAILY_Q : D.WEEKLY_Q)[st.i];
      if (st.claimed || !done(q, st)) return;
      st.claimed = true; const got = give(Object.assign({ xp: (scope === 'd' ? 40 : 150) * Math.max(1, S.pl.lv / 3) }, q.r)); Snd.play('coin', 0.8, 1.1); buzz(25); UI.rewardFx(got);
    }
    return { ensure, add, max, prog, done, claimMain, claim };
  })();

  /* ---------- Succès ---------- */
  function achStat(a) {
    switch (a.cat) {
      case 'clicks': return S.cnt.clicks; case 'earn': return S.cnt.earnAll; case 'tool': return lvl(a.key);
      case 'crea': return S.crea[a.key] ? 1 : 0; case 'clvl': return Math.max(0, ...Object.values(S.crea).map(o => o.l));
      case 'zone': return S.zonesOpen; case 'bossK': return S.bossWin[a.key] ? 1 : 0; case 'prestige': return S.prestiges;
      case 'crit': return S.cnt.crits; case 'event': return S.cnt.events; case 'dragon': return S.cnt.dragon; case 'combo': return S.cnt.bestCombo;
      case 'flawless': return Object.keys(S.rec.flawless || {}).length; case 'depth': return S.rec.depth || 0; case 'collmax': return K.counts().max; case 'riftfast': return S.rec.riftDays != null && S.rec.riftDays <= 3 ? 1 : 0; case 'titans': return S.titans;
      case 'chest': return S.cnt.chests; case 'catas': return S.cnt.catas; case 'streak': return S.cnt.bestStreak || 0; case 'artifact': return S.art.length;
    }
    return 0;
  }
  function checkAch() {
    const got = [];
    for (const a of D.ACH) { if (S.ach[a.id] || achStat(a) < a.n) continue; S.ach[a.id] = 1; got.push(a); }
    if (got.length) { UI.achToast(got); Snd.play('record', 0.5, 1.2); }
  }

  /* ---------- Rétention : quotidien, coffre, hors ligne ---------- */
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); };
  const dailyReady = () => S.dailyLast !== dayKey();
  function claimDaily() {
    if (!dailyReady()) return;
    S.streak = (S.streak || 0) + 1; S.dailyLast = dayKey();                      // jamais de remise à zéro : un jour manqué reprend au suivant
    S.cnt.bestStreak = Math.max(S.cnt.bestStreak || 0, S.streak);
    S.dayIdx = (S.streak - 1) % 30; const r = D.DAILY[S.dayIdx];
    const got = give(Object.assign({}, r, { egg: 0 })); for (let i = 0; i < (r.egg || 0); i++) K.hatch(r.big >= 3 ? 3 : r.big >= 2 ? 2 : 1);
    Snd.play('record', 0.8); buzz([40, 30, 80]); UI.rewardFx(got); save();
    if (!r.egg) setTimeout(() => inter('daily'), 1200);           // les œufs ouvrent une fenêtre : la pause pub viendra à sa fermeture
  }
  const chestReady = () => now() >= S.chestAt;
  function openChest() {
    if (!chestReady()) return;
    const k = (1 + artV('chest')) * (1 + K.bonus('sout') * 0.5), r = { msec: 180, crystals: Math.round(rnd(20, 40)), embers: Math.round(rnd(40, 90)) };
    const got = give(r, k); S.chestAt = now() + D.CHEST_EVERY; S.cnt.chests++; Q.add('chest', 1);
    Snd.play('record', 0.8); Snd.play('coin', 0.7); buzz([30, 30, 60]);
    UI.chest(got, r, k); save();
  }
  function chestDouble(r, k) { ad('chest_x2', () => { const g = give(r, k); UI.toast(T('doubled') + ' ' + UI.rewardTxt(g), 'good'); }); }
  function offline() {
    const away = (now() - (S.last || now())) / 1000;
    if (away < 60) return;
    const cap = (D.OFF_BASE_H + tal('off') + K.offHours()) * 3600, eff = (D.OFF_EFF + 0.05 * tal('off') + artV('offline')) * (1 + K.bonus('sout'));
    const sec = Math.min(away, cap), gain = mpsStable() * sec * eff;
    const big = away >= 86400;
    // pendant l'absence : les créatures ramassent des gouttes, trouvent des braises, des cristaux et parfois un œuf
    const pick = Math.min(1, autoCatch() + K.missedFrac());
    const found = { drops: S.onb >= ONB_DONE ? Math.floor(sec / 4 * pick) : 0, embers: Math.floor(sec / 60 * (1 + K.bonus('embers'))), crystals: Math.floor(sec / 900 * (1 + K.bonus('sout'))), eggs: Math.floor(sec / 7200) };
    found.dropMagma = found.drops * dropValue() * 0.5;
    if (gain > 0 || big) UI.offline(gain, sec, big, found);
  }
  function offCollect(gain, x2, f) {
    const fin = m => { earn(gain * m + (f ? f.dropMagma : 0)); if (f) { S.embers += f.embers; S.crystals += f.crystals; S.cnt.dropsOk += f.drops; for (let i = 0; i < f.eggs; i++) setTimeout(() => K.hatch(0), 600 + i * 300); }
      UI.rewardFx({ magma: gain * m }); UI.closeModal(); save(); };
    if (x2) ad('offline_x2', () => fin(2)); else fin(1);
  }
  function return24() { const got = give(Object.assign({}, D.RETURN_24H, { egg: 0 })); K.hatch(1); UI.rewardFx(got); }

  /* ---------- Pubs (jamais obligatoires, toujours récompensées) ---------- */
  let adBusy = false, interAt = 0;
  function ad(pl, onReward) {
    if (adBusy) return; adBusy = true; Snd.setAd(false); CG.gameplayStop();
    PG.rewarded(pl).then(r => {
      adBusy = false; Snd.setAd(true); if (!R.dead) CG.gameplayStart();
      if (r === 'rewarded') { onReward(); save(); } else UI.toast(r === 'failed' ? T('adNoFill') : T('adNone'), 'bad');
      UI.dirty();
    });
  }
  function speedAd() { ad('speed_x2', () => { S.speedUntil = Math.min(now() + 30 * 60e3, Math.max(now(), S.speedUntil) + D.SPEED_AD); FX.flash('#3ff0ff'); }); }
  /** Pause pub (interstitielle) : seulement aux pauses naturelles, jamais pendant un boss, une Ruée ou la découverte guidée.
      Le délai minimal entre deux pubs est géré par le Bridge (pas de minuterie dans le jeu). */
  function inter(pl) {
    if (adBusy || boss || rush || S.onb < ONB_DONE) return;
    Snd.setAd(false); if (window.CG && CG.ready) CG.gameplayStop();
    PG.interstitial(pl).then(() => { Snd.setAd(true); if (window.CG && CG.ready && !R.dead) CG.gameplayStart(); });
  }

  /* ---------- Gouttes de magma : chaque goutte qui touche le sol est pénalisée ---------- */
  let dropT = 3, dropSeen = false;
  const difficulty = () => S.zonesOpen - 1 + Math.min(S.prestiges, 5) * 0.5 + Math.min(4, S.pl.lv / 10);
  const guardL = id => S.guard[id] || 0;
  const dropsLeft = () => Math.ceil((100 - S.danger) / (D.DROP.dangerPerLoss * (1 + difficulty() * 0.08)));
  const autoCatch = () => Math.min(D.DROP.autoCap, guardL('coll') * D.GUARD[0].v + guardL('drone') * D.GUARD[2].v + K.bonus('coll') * 0.25);
  const dropValue = () => Math.max(5, mpsStable() * D.DROP.value, clickBase() * prodMult() * D.DROP.value);
  const guardCost = g => Math.ceil(g.base * Math.pow(g.gr, guardL(g.id)) * Math.pow(D.ZONE_MULT, Math.max(0, S.zonesOpen - 1)));
  function buyGuard(id) {
    const g = D.GUARD.find(x => x.id === id); if (!g || guardL(id) >= g.max) return false;
    const c = guardCost(g); if (S.magma < c) return false;
    S.magma -= c; S.guard[id]++; Snd.play('power', 0.6, 1.1); FX.flash('#3ff0ff'); return true;
  }
  function spawnDrop(tut) {
    const cy = FX.coreY() / Math.max(1, FX.H()), slow = 1 - Math.min(0.6, guardL('pump') * D.GUARD[1].v);
    const o = { type: 'drop', x: 0.5 + rnd(-0.04, 0.04), y: cy - 0.08, vx: rnd(-0.32, 0.32), vy: rnd(-0.8, -0.5), g: D.DROP.grav(difficulty()) * slow, t: 0, life: 30, hp: 1, rot: Math.random() * 6 };
    if (tut) Object.assign(o, { tutDrop: true, kind: 'gold', x: 0.5, vx: 0.04, vy: -0.45, g: 0.16 });
    else if (S.onb >= ONB_DONE) { const r = Math.random(); o.kind = r < (S.titans > 0 ? D.DROP.titanP : 0) ? 'titan' : r < 0.05 ? 'crystal' : r < 0.13 ? 'gold' : 'normal'; }
    else o.kind = 'normal';
    o.gold = o.kind === 'gold';
    objs.push(o); dropSeen = true;
  }
  function dropCatch(o, px, py, auto) {
    o.dead = true; const v = o.tutDrop ? 25 : dropValue() * (o.gold ? 5 : 1); earn(v); S.cnt.dropsOk++; Q.add('drop', 1);
    dropExtra(o, px, py, 1); if (rushOn()) { rush.catches++; rushBank(v); rush.heat = Math.max(0, rush.heat - D.RUSH.heatCatch); }
    if (o.tutDrop) { S.onb = 3; onbT = 0; FX.flash('#ffd23a'); UI.toast(T('onb.dropOk'), 'gold'); }
    if (++S.perfectT >= D.DROP.masterCatches) {      // 30 gouttes attrapées → Maître de la Lave
      S.perfectT = 0; S.masterUntil = now() + D.DROP.masterDur * 1000;
      const got = give({ msec: 30, crystals: 5, embers: 20 }); FX.flash('#ffd23a'); Snd.play('record', 0.9); buzz([40, 40, 80]); UI.master(got);
    }
    FX.float('+' + fmt(v), px, py - 20, auto ? '#3ff0ff' : '#ffd23a', auto ? 14 : 18, 'magma');
    if (auto) FX.float(T('dropAuto'), px, py - 44, '#3ff0ff', 11);
    FX.burst(px, py, auto ? 10 : 16, auto ? '#3ff0ff' : '#ffb347', 220);
    Snd.play('coin', auto ? 0.25 : 0.45, 1.3 + Math.random() * 0.2);
  }
  /** Bonus des gouttes spéciales : cristal (+1 cristal), Titan (+1 âme) */
  function dropExtra(o, px, py, k) {
    if (o.kind === 'crystal' && Math.random() < k) { S.crystals++; FX.float('+1', px + 20, py - 40, D.RES_COL.crystals, 16, 'crystals'); }
    if (o.kind === 'titan' && Math.random() < k) { S.souls++; S.soulsLife++; FX.float('+1', px + 20, py - 40, D.RES_COL.souls, 18, 'souls'); Snd.play('blue', 0.6, 1.4); }
  }
  /** Goutte ratée : aucune pénalité. La salamandre la ramasse plus tard (50 % de sa valeur). */
  function dropLost(o) {
    o.dead = true; const q = FX.objXY(o);
    S.cnt.dropsLost++;
    FX.dropSplash(q.x, q.y); Snd.play('pop', 0.25, 0.7);
    if (o.tutDrop) { S.onb = 3; onbT = 0; UI.toast(T('onb.dropMiss'), ''); return; }
    if (K.missedFrac() > 0) {
      const v = dropValue() * (o.gold ? 5 : 1) * K.missedFrac();
      setTimeout(() => { earn(v); dropExtra(o, q.x, q.y, K.missedFrac()); FX.salaPick(q.x, q.y); FX.float('+' + fmt(v), q.x, q.y - 30, '#ffb347', 13, 'magma'); }, 900);
    }
  }
  function dropCatas() {
    const k = ['explosion', 'fire', 'collapse', 'creatures'][Math.random() * 4 | 0];
    if (k === 'explosion') { const lost = {}; for (const r of ['magma', 'embers', 'obsidian', 'crystals', 'runes']) { const v = S[r] * D.DROP.explosionLoss; if (r === 'magma') S.magma -= v; else S[r] = Math.floor(S[r] - v); lost[r] = v; } FX.catastrophe(); Snd.play('hit', 0.8, 0.8); UI.dropCatas(k, lost); }
    if (k === 'fire') { S.fireUntil = Math.max(now(), S.fireUntil) + D.DROP.fireDur * 1000; FX.fire(); Snd.play('warn', 0.7, 0.7); UI.dropCatas(k); }
    if (k === 'collapse') { const own = D.TOOLS.filter(t => lvl(t.id) > 0 && !toolOff(t.id)); if (!own.length) { S.fireUntil = Math.max(now(), S.fireUntil) + D.DROP.fireDur * 1000; FX.fire(); UI.dropCatas('fire'); return; } const t = own[Math.random() * own.length | 0]; S.off[t.id] = now() + D.DROP.collapseDur * 1000; FX.shake(18); Snd.play('shield_break', 0.8, 0.7); UI.dropCatas(k, t.id); }
    if (k === 'creatures') { const n = 1 + (Math.random() < 0.4 ? 1 : 0); for (let i = 0; i < n; i++) R.spawn(true); FX.shake(10); UI.dropCatas(k); }
    buzz([60, 40, 90]);
  }
  function majorEruption(death) {
    combo = 0; S.speedUntil = 0; S.masterUntil = 0; S.fireUntil = 0; if (ev) ev.t = 0;
    if (!death) for (const r of ['magma', 'embers', 'obsidian', 'crystals', 'runes']) { if (r === 'magma') S.magma *= 1 - D.DROP.majorLoss; else S[r] = Math.floor(S[r] * (1 - D.DROP.majorLoss)); }
    S.danger = D.DROP.majorReset; S.cnt.catas++;
    for (const o of objs) if (o.type === 'drop') o.dead = true;
    FX.majorEruption(); Snd.play('hit', 1, 0.45); Snd.play('penalty', 0.9, 0.6); buzz([200, 80, 200, 80, 300]);
    UI.majorEruption(death);
    if (death) { S.danger = 100; setTimeout(() => R.die('drops'), 1400); return; }   // trop de magma au sol : il faut ressusciter
    const b = D.BOSSES.find(x => !x.world && x.zone === S.zone);
    if (b) setTimeout(() => { if (!R.dead) bossStart(b.id, true); }, 2600);
  }
  function dropTick(dt) {
    if (R.dead || boss) return;
    S.danger = 0;
    if (S.onb >= ONB_DONE) { dropT -= dt; if (dropT <= 0) { dropT = rushOn() ? D.RUSH.dropEvery : evOn('eruption') ? D.PRESS.dropEvery : D.DROP.every(difficulty()) * rnd(0.75, 1.25); spawnDrop(); if (Math.random() < D.DROP.burst) { const n = 1 + (Math.random() < 0.4 ? 2 : 1); for (let i = 0; i < n; i++) setTimeout(() => { if (!R.dead && !boss) spawnDrop(); }, 180 * (i + 1)); } } }
    for (const o of objs) {
      if (o.type !== 'drop' || o.dead) continue;
      o.vy += o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.rot += dt * 3;
      if (o.x < 0.03 || o.x > 0.97) { o.vx = -o.vx; o.x = clamp(o.x, 0.03, 0.97); }
      if (o.y >= D.DROP.ground) {
        const q = FX.objXY(o);
        if (Math.random() < autoCatch()) { FX.droneCatch(q.x, q.y); dropCatch(o, q.x, q.y, true); }
        else dropLost(o);
      }
    }
  }

  /* ---------- Ruée à risque : la cagnotte grimpe par paliers, la chaleur aussi. ENCAISSER ou CONTINUER ? ---------- */
  // explosion à 100 % de chaleur : la cagnotte de la Ruée est perdue, rien d'autre (aucune ressource existante n'est détruite)
  const rushTier = r => { const T0 = D.RUSH.tiers; let i = 0; for (let k = 0; k < T0.length; k++) if (r.el >= T0[k][0]) i = k; return i; };
  const rushMultAt = i => (i === 0 && K.rushStart() > 3 ? K.rushStart() : D.RUSH.tiers[i][1]);
  function rushBank(v) { if (rushOn()) rush.bank += v * (rush.mult - 1); }
  function rushTick(dt) {
    if (S.onb < ONB_DONE || boss) return;
    if (!rush) { if (elite || ko) return; rushT -= dt; if (rushT <= 0) { rush = { phase: 'offer', t: D.RUSH.offer }; UI.rush(); Snd.play('warn', 0.7, 1.2); buzz(40); } return; }
    if (rush.phase === 'offer') { rush.t -= dt; if (rush.t <= 0) { rush = null; rushT = rnd(D.RUSH.min, D.RUSH.max); UI.rush(); } return; }
    rush.el += dt;
    const ti = rushTier(rush); if (ti !== rush.ti) { rush.ti = ti; rush.mult = rushMultAt(ti); FX.rushTier(ti); Snd.play('record', 0.6, 1 + ti * 0.12); buzz([30, 20, 30]); }
    // chaleur : monte de plus en plus vite ; frapper chauffe, attraper des gouttes refroidit ; poussées aléatoires
    rush.heat += (D.RUSH.heatBase + D.RUSH.heatAcc * rush.el) * (1 - K.synV('bird', 1) / 30) * dt;
    rush.surgeT -= dt; if (rush.surgeT <= 0) { rush.surgeT = rnd(5, 9); const a = rnd(4, 9); rush.heat += a; FX.shake(6); FX.float(T('rushSurge'), FX.coreX(), FX.coreY() - 90, '#ff5a3a', 22); Snd.play('warn', 0.5, 0.8); }
    rush.bank += mpsStable() * tempMult() * (rush.mult - 1) * dt;
    if (rush.heat >= 100) { rushEnd(true); return; }
    if (rush.el >= D.RUSH.maxDur) rushEnd(false);
  }
  function rushStart() {
    if (!rush || rush.phase !== 'offer') return;
    rush = { phase: 'on', el: 0, ti: 0, heat: 0, mult: rushMultAt(0), bank: 0, catches: 0, taps: 0, cooled: false, surgeT: rnd(6, 10) };
    S.cnt.rushes = (S.cnt.rushes || 0) + 1; Q.add('event', 1); dropT = 0;
    FX.eventStart('eruption'); Snd.play('hit', 0.9, 0.7); Snd.play('record', 0.6, 1.2); buzz([60, 40, 80]); UI.rush();
  }
  /** ENCAISSER : la cagnotte est versée tout de suite */
  function rushCash() { if (rushOn()) rushEnd(false, true); }
  function rushEnd(boom, cashed) {
    if (!rushOn()) return;
    const bank = rush.bank, mult = rush.mult, el = rush.el;
    if (boom) { FX.majorEruption(); Snd.play('hit', 1, 0.5); buzz([120, 60, 160]); pressAdd(D.PRESS.boom); }
    else { earn(bank); UI.rewardFx({ magma: bank }); Snd.play('coin', 0.9, 0.8); Snd.play('record', 0.7, 1.3); FX.flash('#ffd23a'); buzz([40, 30, 80]); }
    const score = boom ? 0 : Math.round(bank / Math.max(1, mpsStable()));
    const rec = score > (S.rec.rush || 0); if (rec) S.rec.rush = score;
    if (score > (S.rec.rushWk === weekKey() ? S.rec.rushW || 0 : 0)) { S.rec.rushW = score; S.rec.rushWk = weekKey(); }
    S.rec.rushMult = Math.max(S.rec.rushMult || 0, boom ? 0 : mult);
    UI.rushEnd({ bank, boom, cashed, mult, el, score, rec });
    rush = null; rushT = rnd(D.RUSH.min, D.RUSH.max) * (S.titans >= 3 ? 0.7 : 1); UI.rush(); save(); LB.submit('weekly_rush', S.rec.rushW || 0);
    setTimeout(() => inter('rush_end'), 1800);                 // fin de Ruée : pause naturelle
  }
  /** Pub facultative, une fois par Ruée : refroidit la chaleur */
  function rushAd() { if (!rushOn() || rush.cooled) return; ad('event_x2', () => { if (rushOn()) { rush.cooled = true; rush.heat = Math.max(0, rush.heat - D.RUSH.adCool); UI.toast(T('rushCooled'), 'good'); } }); }

  /* ---------- Pression volcanique : monte pendant Ruées, combats et évènements → ÉRUPTION (une opportunité) ---------- */
  let eru = null, bombT = 0;
  function pressAdd(a) { if (!evOn('eruption')) S.press = clamp((S.press || 0) + a, 0, 100); }
  function pressTick(dt) {
    if (S.onb < ONB_DONE) return;
    if (evOn('eruption')) {
      S.press = Math.max(0, 100 * ev.t / ev.dur);
      bombT -= dt; if (bombT <= 0 && !boss) { bombT = rnd(D.PRESS.bombMin, D.PRESS.bombMax); objs.push({ type: 'bomb', x: rnd(0.12, 0.88), y: -0.05, vy: 0, g: D.PRESS.bombG, t: 0, life: 60, hp: 1 }); Snd.play('warn', 0.35, 1.4); }
      return;
    }
    const r = rushOn() ? D.PRESS.rush : boss ? D.PRESS.fight : ev ? D.PRESS.ev : -D.PRESS.decay;
    if (S.press >= 100) S.pressFull = 1;
    pressAdd(r * dt);
    if (S.press >= 100) S.pressFull = 1;                       // pleine : l'éruption part dès que le combat ou la Ruée est fini
    if (S.pressFull) { S.press = 100; if (!boss && !rushOn() && !elite && !ko) { S.pressFull = 0; eruptionStart(); } }
  }
  function eruptionStart() {
    if (ev) { ev = null; UI.eventBanner(null); }
    eru = { bombs: 0, defused: 0 }; bombT = 2; startEvent('eruption'); FX.majorEruption(); FX.shake(18);
    UI.toast(T('eruptStart'), 'gold'); S.cnt.erupts = (S.cnt.erupts || 0) + 1;
  }
  function eruptionEnd(ko) {
    for (const o of objs) if (o.type === 'bomb') o.dead = true;
    if (!eru) return; const e = eru; eru = null; S.press = 0;
    if (ko) { UI.toast(T('eruptLost'), 'bad'); return; }
    const z = S.zonesOpen, got = give({ crystals: 15 + 5 * z + e.defused * 2, embers: 40 + 15 * z, obsidian: 4 + 2 * z, msec: 60 });
    if (Math.random() < 0.5) setTimeout(() => K.hatch(1), 600);
    UI.eruptEnd(got, e.defused);
  }
  function bombHit(o, px, py) { o.dead = true; if (eru) eru.defused++; FX.burst(px, py, 26, '#ffd23a', 300); Snd.play('smash', 0.5, 1.3); S.crystals++; FX.float('+1', px, py - 30, D.RES_COL.crystals, 16, 'crystals'); }
  function bombLand(o) { o.dead = true; const q = FX.objXY(o); FX.bossImpact([Math.floor(o.x * 3)], 'collapse'); FX.dropSplash(q.x, q.y); hurt('eruption'); }

  /* ---------- Cœurs et KO : la mort fait peur, mais ne coûte que le butin de l'évènement en cours ---------- */
  const maxHearts = () => D.HEARTS + K.bossHearts();
  let hearts = D.HEARTS, regenT = 0, ko = null;
  function hurt(why) {
    if (ko) return;
    if (boss) { bossHurt(); return; }
    hearts--; FX.hurt(0.3); Snd.play('hit', 0.7, 1.2); buzz([60, 30, 60]); regenT = D.HEART_REGEN;
    if (hearts <= 0) koStart(why);
  }
  function koStart(why) {
    ko = { why, t: D.KO_TIME }; hearts = 0;
    if (why === 'eruption' && evOn('eruption')) { ev.t = 0; eruptionEnd(true); }
    FX.death(); Snd.play('penalty', 0.8); buzz([200, 80, 200]); UI.ko(why);
  }
  function koTick(dt) {
    if (ko) { ko.t -= dt; if (ko.t <= 0) { ko = null; hearts = maxHearts(); UI.ko(null); FX.flash('#5cff9d'); } return; }
    if (!boss && hearts < maxHearts()) { regenT -= dt; if (regenT <= 0) { regenT = D.HEART_REGEN; hearts++; } }
    hearts = Math.min(hearts, maxHearts());
  }

  /* ---------- Créatures sauvages dangereuses (élites) : IGNORER ou COMBATTRE ---------- */
  let elite = null, eliteT = D.ELITE.first;
  function eliteTick(dt) {
    if (S.onb < ONB_DONE || boss) return;
    if (elite) { elite.t -= dt * (rush ? 0 : 1); if (elite.t <= 0) { elite = null; UI.elite(); UI.toast(T('eliteGone'), ''); } return; }
    if (rush || ko || S.cnt.play < D.ELITE.minPlay) return;
    eliteT -= dt * (evOn('eruption') ? 3 : 1);
    if (eliteT <= 0) {
      eliteT = rnd(D.ELITE.min, D.ELITE.max);
      const fams = Object.keys(D.ELITES), fam = fams[Math.random() * fams.length | 0];
      elite = { fam, t: D.ELITE.offer }; UI.elite(); Snd.play('warn', 0.9, 0.6); buzz([80, 40, 80]); FX.shake(10);
    }
  }
  function eliteFight() {
    if (!elite || boss || rush) return;
    const E = D.ELITES[elite.fam], z = S.zonesOpen - 1, hp = Math.max(2500, mpsStable() * D.ELITE.hpSec * (1 + 0.15 * z) + clickVal() * 60);
    const def = { id: 'e_' + elite.fam, elite: true, fam: elite.fam, hp, shape: E.shape, col: E.col, zone: z, pat: E.pat, speed: 0.9, time: D.ELITE.time, reward: {} };
    elite = null; UI.elite(); bossStart(null, true, def);
  }
  function eliteIgnore() { if (!elite) return; elite = null; UI.elite(); }
  function eliteWin(b, secs) {
    const z = Math.max(0, b.zone), got = give({ crystals: 30 + 10 * z, embers: 80 + 25 * z, obsidian: 8 + 4 * z, msec: 120 });
    S.cnt.elites = (S.cnt.elites || 0) + 1; R.gainXp(80 * (z + 1));
    // capture de l'épique de sa famille (ou œuf épique/rare)
    const fam = D.CREATURES.filter(c => c.fam === b.fam && c.rar === 2 && c.src === 'w');
    if (fam.length && Math.random() < D.ELITE.catch) setTimeout(() => K.add(fam[Math.random() * fam.length | 0].id), 900);
    else setTimeout(() => K.hatch(Math.random() < 0.35 ? 2 : 1), 900);
    FX.bossOut(true); Snd.play('record', 0.9); buzz([60, 40, 120]); UI.eliteEnd(true, b, got, secs);
  }

  /* ---------- Boss enragés : plus rapides, récompenses x3, reliques uniques, classement ---------- */
  function bossEnraged(id) {
    const b = D.BOSSES.find(x => x.id === id); if (!b || boss || rush || !S.bossWin[id]) return;
    bossStart(null, true, Object.assign({}, b, { enr: true, hp: b.hp * D.ENR.hp, speed: D.ENR.speed, base: b }));
  }
  function enrWin(b, secs) {
    const first = !S.enr[b.id], r = {}; for (const k in b.reward) r[k] = b.reward[k] * D.ENR.mult; r.msec = 90;
    const got = give(r);
    if (first || secs < S.enr[b.id]) S.enr[b.id] = Math.round(secs * 10) / 10;
    LB.submit('enraged', Object.keys(S.enr).length);
    FX.bossOut(true); Snd.play('record', 0.9); buzz([60, 40, 120]);
    UI.bossEnd(true, b, got, false, false, secs, false, { enr: true, relic: first });
  }

  /* ---------- Boucle ---------- */
  let secT = 0;
  function tick(dt) {
    S.cnt.play += dt; Q.add('play', dt); R.tick(dt); onbTick(dt); rushTick(dt); pressTick(dt); koTick(dt); eliteTick(dt);
    if (halted > 0) { halted -= dt; if (halted <= 0) UI.closeCatas(); }
    const m = mps(); if (m > 0) earn(m * dt);
    // combo : retombe si on arrête de taper
    comboT += dt; if (comboT > 1.1 && combo > 0) combo = Math.max(0, combo - 40 * dt);
    // instabilité : se refroidit quand on ne tape plus
    S.inst = 0;
    // touche automatique (rang Braise)
    if (rank() >= 1 && !boss) { autoAcc += dt * 2; while (autoAcc >= 1) { autoAcc--; tap(FX.coreX(), FX.coreY(), true); } }
    // évènements
    if (ev) { ev.t -= dt; if (ev.t <= 0) { if (ev.type === 'eruption') eruptionEnd(false); if (ev.type === 'meteor' || ev.type === 'dragon') { if (objs.some(o => (o.type === ev.type) && !o.dead)) UI.toast(T('evMissed'), 'bad'); } ev = null; UI.eventBanner(null); } }
    if (!ev && !boss && !elite && S.onb >= ONB_DONE) { S.evNext -= dt * (1 + 0.06 * tal('disc') + creaB('dragon') * 0.08); if (S.evNext <= 0) { S.evNext = rnd(D.EV_MIN, D.EV_MAX); startEvent(); } }
    zevT -= dt * (1 + 0.06 * tal('disc')); if (zevT <= 0 && !boss && S.onb >= ONB_DONE) { zevT = rnd(60, 110); objs.push({ type: 'zone', x: rnd(0.15, 0.85), y: rnd(0.5, 0.78), t: 0, life: 10, hp: 1 }); Snd.play('quiz_open', 0.5); }
    bubbleT -= dt; if (bubbleT <= 0 && !boss && S.onb >= ONB_DONE) { bubbleT = rnd(D.BUBBLE_MIN, D.BUBBLE_MAX); objs.push({ type: 'bubble', x: rnd(0.12, 0.88), y: 1.05, t: 0, life: 8, hp: 1, ph: Math.random() * 6 }); }
    for (const o of objs) {
      o.t += dt;
      if (o.type === 'meteor') { o.y = Math.min(o.ty, o.y + dt * 1.4); }
      else if (o.type === 'dragon') { o.x += dt * 0.12; o.y += Math.sin(o.t * 2) * dt * 0.05; }
      else if (o.type === 'bomb') { o.vy += o.g * dt; o.y += o.vy * dt; if (o.y >= D.DROP.ground) bombLand(o); }
      else if (o.type === 'bubble') { o.y -= dt * 0.11; o.x += Math.sin(o.t * 2 + o.ph) * dt * 0.03; }
      if (o.type === 'egg') o.y = 0.74 + Math.sin(o.t * 3) * 0.004;
      if (o.type !== 'drop' && (o.t > o.life || o.x > 1.2 || o.y < -0.2)) o.dead = true;
    }
    dropTick(dt);
    for (let i = objs.length - 1; i >= 0; i--) if (objs[i].dead) objs.splice(i, 1);
    // boss
    if (boss) bossTick(dt);
    secT += dt; if (secT >= 1) { secT = 0; checkAch(); Q.ensure(); }
    saveT += dt; if (saveT > 30) { saveT = 0; save(); }          // sauvegarde périodique espacée (+ à chaque étape importante, pause et fermeture)
  }

  /** Toucher dans la scène : objets d'abord, puis boss, puis cœur de magma */
  function pointer(px, py) {
    if (R.dead) return;
    for (const o of objs) { if (o.dead) continue; const q = FX.objXY(o), r = o.type === 'dragon' ? 70 : o.type === 'bubble' ? 42 : o.type === 'drop' ? (o.tutDrop ? 70 : 46) : o.type === 'egg' || o.type === 'bomb' ? 70 : 55; if (Math.hypot(q.x - px, q.y - py) < r) { hitObj(o, px, py); return; } }
    if (!boss && R.hit(px, py)) return;
    if (boss && py > FX.H() * D.BOSS.laneBand) { bossLane(Math.floor(px / FX.W() * 3)); return; }
    tap(px, py, false);
  }

  return {
    ONB_DONE, bestBuy, get rush() { return rush; }, rushStart, rushAd, rushCash, get hearts() { return hearts; }, maxHearts, get ko() { return ko; }, get elite() { return elite; }, eliteFight, eliteIgnore, bossEnraged, pressAdd, erupting: () => evOn('eruption'), get rock() { if (!rock) newRock(); return rock; }, rockForce, rockGain, dropsLeft, dangerMalus, toolOff, autoCatch, guardCost, buyGuard, guardL, majorEruption,
    lvl, tal, creaB, artV, achN, trophies, rank, worldEv, msCount, prodMult, tempMult, toolMps, baseMps, mps, mpsStable, clickVal, critChance, critDmg, dropMult,
    get combo() { return combo; }, comboMult, get halted() { return halted; }, fusion, get ev() { return ev; }, objs, get boss() { return boss; },
    earn, give, tap, pointer, vent, catasAd, startEvent, evDouble, lootDouble,
    zoneLock, bossReady, bossStart, bossRevive, bossRetry, bossGiveUp, bossLane, bossSwipe, depthFight, depthHp, toolCost, maxBuy, buyTool, hatch, creaUp, eggAd, forge, unlockZone, travel,
    titanBoss, titanReady, canRebirth, soulsGain, rebirth, buyTalent, Q, checkAch, achStat, dailyReady, claimDaily, chestReady, openChest, chestDouble, offline, offCollect, return24,
    ad, speedAd, inter, tick, get adBusy() { return adBusy; },
  };
})();

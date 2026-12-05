'use strict';
/* =========================================================
   IDLE RPG : niveaux, expérience, points de vie, monstres sauvages,
   combats, dégâts environnementaux, mort / réapparition, magmadex
   ========================================================= */
const R = (() => {
  const mons = [];
  let spawnT = 30, bombT = 2, invulT = 0, dead = false, cause = '', burnFx = 0, hurtCd = 0;

  /* ---------- Statistiques du joueur ---------- */
  const lv = () => S.pl.lv;
  const dexN = () => Object.keys(S.dex).length;
  const maxHp = () => Math.round(D.PLAYER.hp * Math.pow(D.PLAYER.hpGrowth, lv() - 1) * (1 + 0.05 * G.trophies()) * (1 + G.creaB('all') * 0.5));
  const atk = () => (D.PLAYER.atk + G.lvl('pickB') * 0.6 + G.lvl('pickO') * 2.5 + G.lvl('drillM') * 0.3 + G.lvl('drillI') * 1)
    * Math.pow(D.PLAYER.atkGrowth, lv() - 1) * (1 + G.artV('boss')) * (1 + D.DEX_ATK * dexN()) * (1 + 0.1 * G.trophies()) * (1 + G.creaB('all'));
  const xpNext = () => D.xpNext(lv());
  const levelMult = () => 1 + 0.02 * (lv() - 1);           // +2 % de production par niveau

  function gainXp(n) {
    if (!(n > 0)) return;
    S.pl.xp += n; let up = false;
    while (S.pl.xp >= xpNext()) { S.pl.xp -= xpNext(); S.pl.lv++; up = true; }
    if (up) {
      S.pl.hp = maxHp(); FX.levelUp(); UI.levelUp(S.pl.lv); Snd.play('level', 0.9, 1.1); Snd.play('record', 0.5, 1.3); buzz([30, 30, 60]);
      if (window.CG) CG.happytime();
    }
  }

  /* ---------- Monstres sauvages ---------- */
  const tier = z => Math.floor((S.zk[z] || 0) / D.MON_TIER_KILLS);
  function stats(def, z) {
    const t = tier(z);
    return {
      hp: def.hp * Math.pow(D.MON_HP_Z, z) * Math.pow(D.MON_TIER_HP, t),
      dmg: def.dmg * Math.pow(D.MON_DMG_Z, z) * Math.pow(D.MON_TIER_DMG, t),
      xp: def.xp * Math.pow(D.MON_XP_Z, z) * (1 + 0.1 * t),
      loot: Object.fromEntries(Object.entries(def.loot).map(([k, v]) => [k, k === 'msec' ? v : Math.ceil(v * Math.pow(D.MON_LOOT_Z, z) * (1 + 0.05 * t))])),
      tier: t,
    };
  }
  /** Créatures sauvages de la zone : à vaincre pour les capturer */
  const WILD_HP = [30, 120, 300], WILD_XP = [8, 25, 60], WILD_W = [60, 30, 10], CATCH = [0.15, 0.08, 0.04];
  const wildDef = c => ({ id: c.id, crea: true, rar: c.rar, hp: WILD_HP[c.rar], dmg: 0, xp: WILD_XP[c.rar], shape: c.shape, col: c.col, loot: { embers: [4, 10, 20][c.rar], msec: [2, 5, 10][c.rar] } });
  const mn = def => (def.crea ? K.name(def.id, 0) : T('mon.' + def.id));
  function spawn(fromCrack) {
    const z = S.zone, L = G.tal('luck');
    let cs = D.CREATURES.filter(c => c.src === 'w' && c.rar <= 2 && c.zone <= z && c.zone >= z - 1); if (!cs.length) cs = D.CREATURES.filter(c => c.src === 'w' && c.zone === 0);
    const pool = cs.map(wildDef);
    const er = G.erupting(), w = pool.map(m => WILD_W[m.rar] * (m.rar ? (1 + 0.08 * L) * (er ? 4 : 1) : 1)), tot = w.reduce((a, b) => a + b);
    let r = Math.random() * tot, def = pool[0]; for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) { def = pool[i]; break; } }
    const st = stats(def, z), dir = Math.random() < 0.5 ? 1 : -1;
    const m = { crack: !!fromCrack, def, z, key: def.id + '@' + z, hp: st.hp, max: st.hp, dmg: st.dmg, xp: st.xp, loot: st.loot, tier: st.tier, x: fromCrack ? 0.5 - dir * rnd(0.3, 0.42) : dir > 0 ? -0.08 : 1.08, dir, t: 0, atkT: 0.8, hitT: 0, fight: false };
    mons.push(m);
    const e = S.dex[m.key] || (S.dex[m.key] = { k: 0, seen: now(), best: 0 });
    const nw = !S.seen[def.id] && !K.has(def.id); S.seen[def.id] = 1;
    UI.toast(F(T(nw ? 'wildNew' : 'monAppear'), { m: mn(def) }), def.rar >= 1 || nw ? 'gold' : '');
    Snd.play(def.rar >= 2 ? 'warn' : 'quiz_open', 0.5, 0.8);
  }
  const monName = m => `${mn(m.def)} · ${T('zones.' + D.ZONES[m.z].id)[0]}`;
  const monXY = m => ({ x: m.x * FX.W(), y: FX.groundY() - 20 });
  function hit(px, py) {
    if (dead) return true;
    for (const m of mons) {
      const q = monXY(m), r = 34 + m.def.rar * 8;
      if (Math.hypot(q.x - px, q.y - py) > r + 14) continue;
      let d = atk() * G.comboMult() * (1 + K.bonus('chas')), crit = Math.random() < G.critChance();
      if (crit) d *= 3;
      m.hp -= d; m.hitT = 0.15; m.x -= m.dir * 0.006;
      FX.float('-' + fmt(d), q.x + rnd(-16, 16), q.y - 40, crit ? '#ff3355' : '#ffffff', crit ? 22 : 16);
      FX.burst(q.x, q.y - 10, crit ? 18 : 8, m.def.col, 220); FX.shake(crit ? 6 : 2);
      Snd.play('smash', 0.4, 1.3 + Math.random() * 0.2); buzz(crit ? 20 : 8);
      const e = S.dex[m.key]; if (e) e.best = Math.max(e.best || 0, d);
      if (m.hp <= 0) kill(m);
      return true;
    }
    return false;
  }
  function kill(m) {
    m.dead = true; const q = monXY(m);
    G.pressAdd(D.PRESS.kill);
    const got = G.give(Object.assign({ crystals: Math.random() < 0.5 ? 1 : 0 }, m.loot)); gainXp(m.xp);
    S.cnt.kills++; S.zk[m.z] = (S.zk[m.z] || 0) + 1; G.Q.add('kill', 1);
    const e = S.dex[m.key]; e.k++;
    FX.burst(q.x, q.y - 10, 50, m.def.col, 420); FX.float('+' + fmt(m.xp) + ' XP', q.x, q.y - 70, '#5cff9d', 18);
    UI.toast(F(T('monKill'), { m: mn(m.def) }) + ' ' + UI.rewardTxt(got), 'good');
    if (m.def.crea && Math.random() < CATCH[m.def.rar] * (1 + K.bonus('chas'))) { FX.float(T('caught'), q.x, q.y - 100, '#ffd23a', 22); setTimeout(() => K.add(m.def.id), 450); }   // capture !
    else if (Math.random() < 0.12 + 0.05 * m.def.rar) setTimeout(() => K.hatch(0), 400);                       // sinon, parfois un œuf
    Snd.play('record', 0.5, 1.2); buzz([20, 20, 40]);
    if ((S.zk[m.z] % D.MON_TIER_KILLS) === 0) UI.toast(F(T('tierUp'), { z: T('zones.' + D.ZONES[m.z].id)[0], n: tier(m.z) }), 'gold');
  }

  /* ---------- Dégâts, mort, réapparition ---------- */
  /** Plus aucun dégât hors combat de boss : le volcan ne tue plus personne. */
  function damage(a, why) {
    if (!G.boss || dead || invulT > 0 || !(a > 0)) return;
    S.pl.hp -= a;
    if (hurtCd <= 0) { FX.hurt(a / maxHp()); hurtCd = 0.25; if (a / maxHp() > 0.05) { Snd.play('hit', 0.5, 1.3); buzz(30); } }
    if (S.pl.hp <= 0) die(why);
  }
  function die(why) {
    dead = true; cause = why; S.pl.hp = 0; mons.length = 0; S.cnt.deaths++;
    FX.death(); Snd.play('penalty', 0.9, 0.6); buzz([150, 80, 200]);
    if (window.CG) CG.gameplayStop();
    UI.death(why); save();
  }
  function respawn(withAd) {
    if (!dead) return;
    const back = full => { if (cause === 'drops') { S.danger = full ? 20 : 60; for (const o of G.objs) if (o.type === 'drop') o.dead = true; } dead = false; S.pl.hp = Math.round(maxHp() * (full ? 1 : 0.5)); invulT = 4; spawnT = 15; UI.closeDeath(); FX.flash('#5cff9d'); Snd.play('blue', 0.7); if (window.CG) CG.gameplayStart(); save(); };
    if (withAd) G.ad('revive', () => back(true));
    else back(true);                       // aucune pénalité de réapparition
  }
  const shield = s => { invulT = Math.max(invulT, s); };

  /* ---------- Boucle ---------- */
  function tick(dt) {
    if (S.pl.hp > maxHp()) S.pl.hp = maxHp();
    if (dead) return;
    invulT = Math.max(0, invulT - dt); hurtCd -= dt;
    const fighting = mons.some(m => m.fight);
    if (!fighting && S.inst < 70) S.pl.hp = Math.min(maxHp(), S.pl.hp + maxHp() * D.PLAYER.regen * dt);
    // monstres
    if (!G.boss && !G.halted) {
      spawnT -= dt * (1 + 0.06 * G.tal('disc')) * (G.erupting() ? 4 : 1);
      if (spawnT <= 0 && mons.length < (S.zone >= 4 ? 2 : 1) && S.onb >= G.ONB_DONE) { spawnT = rnd(D.MON_SPAWN[0], D.MON_SPAWN[1]); spawn(); }
    }
    for (const m of mons) {
      m.t += dt; m.hitT = Math.max(0, m.hitT - dt);
      const target = 0.5 - m.dir * (0.16 + 0.04 * m.def.rar);
      // le monstre s'arrête près du volcan, reste un moment, puis repart : l'ignorer ne coûte rien
      if (m.t > D.MON_STAY) { m.fight = false; m.x -= m.dir * dt * 0.12; if (m.x < -0.15 || m.x > 1.15) m.dead = true; }
      else if (!m.fight) { m.x += m.dir * dt * 0.06; if ((m.dir > 0 && m.x >= target) || (m.dir < 0 && m.x <= target)) { m.x = target; m.fight = true; } }
      m.lunge = Math.max(0, (m.lunge || 0) - dt);
    }
    for (let i = mons.length - 1; i >= 0; i--) if (mons[i].dead) mons.splice(i, 1);
  }
  function clear() { mons.length = 0; }

  return { die, spawn, mons, monXY, monName, stats, tier, atk, maxHp, xpNext, levelMult, gainXp, hit, damage, respawn, shield, tick, clear, dexN, get dead() { return dead; }, get cause() { return cause; }, get invul() { return invulT; } };
})();

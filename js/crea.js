'use strict';
/* =========================================================
   CRÉATURES : 50 espèces, équipe de 4, rôles, familles et synergies,
   évolutions (niv. 20 et 50), œufs par rareté, fragments de boss, collection
   ========================================================= */
const K = (() => {
  const C = D.CREA_BY;
  const lv = id => (S.crea[id] ? S.crea[id].l : 0);
  const has = id => !!S.crea[id];
  const team = () => S.team.filter(has).map(id => C[id]);
  const inTeam = id => S.team.includes(id);
  const stage = id => D.evo(lv(id));
  const name = (id, st) => { const n = T('crea.' + id); return Array.isArray(n) ? n[st == null ? stage(id) : st] : String(n); };

  /* ---------- Bonus de l'équipe ---------- */
  function famCount() { const m = {}; for (const c of team()) m[c.fam] = (m[c.fam] || 0) + 1; return m; }
  const syn = f => { const n = famCount()[f] || 0; return n >= 4 ? 2 : n >= 2 ? 1 : 0; };
  const synV = (f, i) => (syn(f) >= i ? D.SYN[f][i - 1] : 0);
  function role(r) { let s = 0; for (const c of team()) if (c.role === r) s += D.creaVal(c, lv(c.id)); return s; }
  const val = id => D.creaVal(C[id], Math.max(1, lv(id)));

  /* ---------- Collection : vue 1 point · possédée 2 · forme finale 3 ---------- */
  const pts = c => (has(c.id) ? (lv(c.id) >= D.EVO_LV[1] ? 3 : 2) : S.seen[c.id] ? 1 : 0);
  const points = () => D.CREATURES.reduce((a, c) => a + pts(c), 0);
  const pct = () => points() / (D.CREATURES.length * 3);
  const counts = () => ({ seen: D.CREATURES.filter(c => S.seen[c.id] || has(c.id)).length, own: D.CREATURES.filter(c => has(c.id)).length, max: D.CREATURES.filter(c => lv(c.id) >= D.EVO_LV[1]).length });
  const collProd = () => D.COLL_TIERS.reduce((a, t, i) => a + (S.collClaim[i] ? t.prod : 0), 0);
  function claimColl(i) {
    const t = D.COLL_TIERS[i]; if (!t || S.collClaim[i] || pct() < t.p) return;
    S.collClaim[i] = 1; S.crystals += t.crystals; Snd.play('record', 0.9); FX.flash('#ffd23a'); buzz([40, 30, 80]);
    UI.rewardFx({ crystals: t.crystals }); UI.toast(F(T('collTierOk'), { p: Math.round(t.p * 100), v: Math.round(t.prod * 100) }), 'gold');
  }

  function bonus(k) {
    switch (k) {
      case 'prod': return role('prod') + synV('golem', 1) + synV('golem', 2) + collProd();
      case 'coll': return role('coll') + synV('sala', 1);
      case 'frap': return role('frap');
      case 'chas': return role('chas');
      case 'sout': return role('sout') + synV('spirit', 1);
      case 'boss': return role('frap') * 0.5 + synV('dragon', 1);
      case 'embers': return synV('worm', 1) + role('sout') * 0.5;
    }
    return 0;
  }
  const missedFrac = () => (syn('sala') >= 2 ? 1 : team().some(c => c.role === 'coll') ? 0.5 : 0);
  const rushExtra = () => synV('bird', 1);
  const rushStart = () => (syn('bird') >= 2 ? 4 : 3);
  const bossHearts = () => synV('dragon', 2);
  const offHours = () => synV('spirit', 2);
  const rockEase = () => (syn('worm') >= 2 ? 1 : 0);

  /* ---------- Obtenir une créature ---------- */
  function add(id, silent) {
    const c = C[id]; if (!c) return null;
    S.seen[id] = 1;
    if (has(id)) {
      const e = Math.round(D.DUPE_EMBERS[c.rar] * (1 + bonus('embers'))); S.embers += e;
      if (!silent) UI.hatch(c, false, e);
      return { c, isNew: false, embers: e };
    }
    S.crea[id] = { l: 1 }; S.cnt.eggs++; G.Q.add('egg', 1);
    if (S.team.length < D.TEAM_MAX) S.team.push(id);
    if (!silent) UI.hatch(c, true);
    return { c, isNew: true };
  }
  /** Fragment de légendaire : 3 fragments = la créature */
  function fragment(id) {
    if (has(id)) { add(id); return; }
    S.frag[id] = (S.frag[id] || 0) + 1; S.seen[id] = 1;
    if (S.frag[id] >= D.FRAG_NEED) { delete S.frag[id]; add(id); }
    else UI.toast(F(T('fragGot'), { c: name(id, 0), a: S.frag[id], b: D.FRAG_NEED }), 'gold');
  }
  function eggPool(rar) {
    const z = S.zonesOpen;
    let p = D.CREATURES.filter(c => c.rar === rar && c.src === 'w' && c.zone <= z);
    if (!p.length) { const all = D.CREATURES.filter(c => c.rar === rar && c.src === 'w'), mz = Math.min(...all.map(c => c.zone)); p = all.filter(c => c.zone === mz); }
    return p;
  }
  /** Œuf : type 0 commun · 1 rare · 2 épique · 3 légendaire */
  function hatch(type = 0, paid = false, boost = false) {
    const E = D.EGGS[Math.max(0, Math.min(3, type))];
    if (paid) { if (S.crystals < E.cost) { UI.toast(F(T('notEnough'), { r: T('res.crystals') }), 'bad'); return null; } S.crystals -= E.cost; }
    const L = G.tal('luck'), BX = boost ? [1, 2, 3, 3] : [1, 1, 1, 1], w = E.w.map((v, i) => v * (i >= 2 ? 1 + 0.08 * L : 1) * BX[i]);
    let r = Math.random() * w.reduce((a, b) => a + b), rar = 0; for (; rar < 3; rar++) { r -= w[rar]; if (r <= 0) break; }
    // œuf incubé : risque d'échec partiel (une rareté de moins, quelques braises en consolation)
    if (boost && Math.random() < D.INCUB.fail) { rar = Math.max(0, rar - 1); S.embers += D.INCUB.consol; UI.toast(F(T('incubFail'), { n: D.INCUB.consol }), 'bad'); }
    if (rar === 3) {
      const legs = D.CREATURES.filter(c => c.rar === 3 && c.src[0] === 'f' && !has(c.id));
      if (legs.length) { fragment(legs[Math.random() * legs.length | 0].id); return null; }
      rar = 2;
    }
    const pool = eggPool(rar), c = pool[Math.random() * pool.length | 0];
    return add(c.id);
  }
  /* ---------- Œufs instables : incuber 15 min (rare x2, épique x3) avec un risque d'échec partiel ---------- */
  function incubate(type) {
    const E = D.EGGS[type]; if (!E || S.incub.length >= D.INCUB.slots) return;
    if (S.crystals < E.cost) { UI.toast(F(T('notEnough'), { r: T('res.crystals') }), 'bad'); return; }
    S.crystals -= E.cost; S.incub.push({ type, at: Date.now() + D.INCUB.time }); Snd.play('power', 0.6, 0.9); save();
  }
  function incubClaim(i) {
    const o = S.incub[i]; if (!o || o.at > Date.now()) return;
    S.incub.splice(i, 1); hatch(o.type, false, true); save();
  }
  function levelUp(id) {
    const o = S.crea[id]; if (!o || o.l >= D.CREA_MAX) return;
    const k = D.creaUpCost(o.l); if (S.embers < k) { UI.toast(F(T('notEnough'), { r: T('res.embers') }), 'bad'); return; }
    const st = D.evo(o.l); S.embers -= k; o.l++; S.cnt.clvl++; G.Q.add('clvl', 1);
    const c = C[id];
    if (D.evo(o.l) > st) { UI.evolve(c, D.evo(o.l)); Snd.play('record', 0.9); FX.flash(D.RARITY[c.rar].col); buzz([40, 30, 80]); }
    else { Snd.play('level', 0.6, 1 + o.l / 120); buzz(15); }
  }
  function equip(id) {
    if (!has(id)) return;
    if (inTeam(id)) { S.team = S.team.filter(x => x !== id); Snd.play('pop', 0.4, 0.8); return; }
    if (S.team.length >= D.TEAM_MAX) { UI.toast(T('teamFull'), 'bad'); return; }
    S.team.push(id); Snd.play('power', 0.5, 1.2);
  }
  /** Anciennes parties (7 créatures) : conversion vers les 50 espèces */
  function migrate() {
    const map = { scorp: 'iguane', bat: 'chauve', golem: 'gobsi', worm: 'anguille', dragon: 'dragonnet', titan: 'djinn' };
    for (const k of Object.keys(S.crea)) {
      const o = S.crea[k]; if (!C[k] || map[k]) { delete S.crea[k]; const n = map[k]; if (n && !S.crea[n]) S.crea[n] = { l: Math.min(D.CREA_MAX, (o.l || 1) * 2) }; }
      else S.crea[k] = { l: o.l || 1 };
    }
    S.team = (S.team || []).filter(has);
    for (const id of Object.keys(S.crea)) { S.seen[id] = 1; if (S.team.length < D.TEAM_MAX && !inTeam(id)) S.team.push(id); }
  }
  return { incubate, incubClaim, lv, has, team, inTeam, stage, name, syn, synV, famCount, role, val, bonus, missedFrac, rushExtra, rushStart, bossHearts, offHours, rockEase, points, pct, counts, claimColl, add, fragment, hatch, levelUp, equip, migrate };
})();

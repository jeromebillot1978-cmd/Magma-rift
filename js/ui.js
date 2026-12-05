'use strict';
/* =========================================================
   INTERFACE (DOM)
   Rendu des panneaux par chaînes comparées (aucun reflow si rien ne change),
   délégation d'évènements, file de fenêtres, toasts.
   ========================================================= */
const UI = (() => {
  const ic = (id, cls = 'ico') => `<svg class="${cls}"><use href="#i-${id}"/></svg>`;
  const RES_SHOW = ['embers', 'crystals', 'obsidian', 'runes', 'souls'];
  const roman = n => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][n] || n;
  let tab = 'tools', buyN = 1, dirtyF = true, showAll = false;

  /* ---------- Toasts ---------- */
  function toast(msg, kind = '') {
    const box = $('toasts'); const el = document.createElement('div'); el.className = 'toast ' + kind; el.innerHTML = msg;
    box.appendChild(el); const mx = matchMedia('(orientation:portrait)').matches ? 2 : 4; while (box.children.length > mx) box.firstChild.remove();
    setTimeout(() => el.remove(), 3100);
  }
  const rewardTxt = got => Object.entries(got || {}).filter(([k, v]) => v && (D.RES.includes(k) || k === 'xp')).map(([k, v]) => `<span style="display:inline-flex;align-items:center;gap:3px;margin:0 4px">${k === 'xp' ? '<b style="color:var(--green)">XP</b>' : ic(k)} +${fmt(v)}</span>`).join('');
  function rewardFx(got) { const t = rewardTxt(got); if (t) toast(t, 'gold'); FX.burst(FX.coreX(), FX.coreY() - 40, 40, '#ffc23a', 400); }

  /* ---------- Fenêtres (file d'attente) ---------- */
  const queue = []; let cur = null;
  function modal(o) { queue.push(o); if (!cur) next(); }
  function next() {
    cur = queue.shift(); const m = $('modal');
    if (!cur) { m.classList.add('hidden'); return; }
    const w = $('mWin'); w.style.setProperty('--rc', cur.rc || '#ff7a1a');
    w.innerHTML = (cur.title ? `<h2>${cur.title}</h2>` : '') + (cur.html || '') + `<div class="acts">${(cur.buttons || [{ t: T('ok') }]).map((b, i) => `<button class="${b.ad ? 'adb' : 'btn ' + (b.cls || '')}" data-mb="${i}">${b.ad ? ic('video') : ''}${b.t}</button>`).join('')}</div>`;
    m.classList.remove('hidden'); Snd.play('quiz_open', 0.4);
    w.querySelectorAll('[data-mb]').forEach(el => el.addEventListener('click', () => { const b = cur.buttons ? cur.buttons[+el.dataset.mb] : null; if (b && b.keep) { b.fn && b.fn(); return; } closeModal(); if (b && b.fn) b.fn(); }));
    if (cur.onShow) cur.onShow(w);
  }
  // pause pub : après une fenêtre marquée « pause », quand plus aucune fenêtre n'attend (pause naturelle du jeu)
  function closeModal() { const pl = cur && cur.pause; if (cur && cur.onClose) cur.onClose(); cur = null; next(); if (pl && !cur) setTimeout(() => G.inter(pl), 350); }
  const lootHtml = got => `<div class="loot">${Object.entries(got).filter(([k, v]) => v && D.RES.includes(k)).map(([k, v]) => `<span>${ic(k)}+${fmt(v)}</span>`).join('')}</div>`;

  /* ---------- Noms ---------- */
  const toolName = id => { const tr = D.toolTier(G.lvl(id)); return tr ? T('toolEvo.' + id)[tr - 1] : T('tools.' + id)[0]; };
  const creaName = (id, st) => K.name(id, st);
  const HEART = '<svg class="hic" viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="currentColor"/></svg>';
  const bossName = id => (id && id[0] === 'd' ? F(T('depthBoss'), { n: id.slice(1) }) : T('bosses.' + id));
  function qText(q) {
    const n = q.t === 'earn' ? fmt(q.n) : q.n;
    return F(T('q.' + q.t), { n, tool: q.id ? toolName(q.id) : '' });
  }
  const rText = r => Object.entries(r).map(([k, v]) => k === 'msec' ? `${ic('magma')}${fmtTime(v)}` : k === 'magma' ? `${ic('magma')}${fmt(v)}` : `${ic(k)}${fmt(v)}`).join(' ');
  function achName(a) {
    const t = T('ach.' + a.cat), o = { n: a.cat === 'earn' ? fmt(a.n) : fmt(a.n), tool: a.key && a.cat === 'tool' ? toolName(a.key) : '', c: a.cat === 'crea' ? creaName(a.key) : '', b: a.cat === 'bossK' ? bossName(a.key) : '' };
    const tier = D.ACH.filter(x => x.cat === a.cat && x.key === a.key).indexOf(a);
    const multi = D.ACH.filter(x => x.cat === a.cat && x.key === a.key).length > 1;
    return [F(t[0], o) + (multi ? ' ' + roman(tier) : ''), F(t[1], o)];
  }

  /* ---------- Construction ---------- */
  function build() {
    $('resList').innerHTML = RES_SHOW.map(r => `<div class="res" id="r_${r}" title="${T('res.' + r)}">${ic(r)}<div><b id="v_${r}">0</b><small>${T('res.' + r)}</small></div></div>`).join('');
    const tabs = [['tools', 'pick'], ['crea', 'egg'], ['dex', 'skull'], ['map', 'map'], ['soul', 'phoenix'], ['quests', 'scroll'], ['ach', 'trophy'], ['more', 'star']];
    $('tabs').innerHTML = tabs.map(([k, i]) => `<button class="tab${k === tab ? ' on' : ''}" data-tab="${k}">${ic(i)}<span>${T('tabsS.' + k)}</span><span class="dot hidden" id="dot_${k}"></span></button>`).join('');
    $('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; if (b.dataset.tab === 'more') moreSheet(); else setTab(b.dataset.tab); });
    $('sGoal').addEventListener('click', () => { const q = D.MAIN[S.mainQ]; if (q && G.Q.prog(q, S.mainP) >= q.n) G.Q.claimMain(); else setTab('quests'); });
    $('sDanger').addEventListener('click', () => toast(`${T('stab')} : ${Math.floor(S.danger)} % · ${F(T('dropsLeft'), { n: G.dropsLeft() })}${G.dangerMalus() ? ' · -' + Math.round(G.dangerMalus() * 100) + ' % production' : ''}`, S.danger >= 50 ? 'bad' : ''));
    $('panel').addEventListener('click', onPanel);
    $('panel').addEventListener('pointerdown', () => { holding = true; });
    window.addEventListener('pointerup', () => setTimeout(() => { holding = false; }, 0)); window.addEventListener('pointercancel', () => { holding = false; });
    $('instBox').querySelector('small').textContent = T('inst');
    $('goal').addEventListener('click', () => G.Q.claimMain());
    $('vent').addEventListener('click', e => { e.stopPropagation(); G.vent(); });
    $('btnDaily').addEventListener('click', () => { setTab('quests'); });
    $('btnChest').addEventListener('click', () => G.openChest());
    $('btnSet').addEventListener('click', settings);
    $('bossHud').querySelector('button').addEventListener('click', () => G.bossGiveUp());
    $('pLvL').textContent = T('lvShortP');
    $('dRes').addEventListener('click', () => R.respawn(false));
    $('dAd').addEventListener('click', () => R.respawn(true));
  }
  function setTab(k) {
    tab = k; const sec = ['dex', 'soul', 'ach'].includes(k);
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('on', b.dataset.tab === k || (sec && b.dataset.tab === 'more')));
    document.querySelectorAll('.pane').forEach(p => p.classList.toggle('hidden', p.id !== 'p-' + k));
    $('panel').scrollTop = 0; last[k] = ''; renderPane(); Snd.play('pop', 0.3, 1.3);
    if (k === 'ach' && LB.type() === 'in_game') LB.entries('weekly_rush').then(list => { const el = $('lbList'); if (el && list && list.length) el.innerHTML = '<div class="stats" style="padding:6px 0 0">' + list.slice(0, 10).map(e => `<span>${e.rank}. ${String(e.name || '—').replace(/[<>&]/g, '')}</span><b>${fmt(e.score)}</b>`).join('') + '</div>'; });
  }

  /* ---------- Actions des panneaux (délégation) ---------- */
  function onPanel(e) {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const a = b.dataset.act, id = b.dataset.id;
    switch (a) {
      case 'buyx': buyN = +id; break;
      case 'buycycle': buyN = buyN === 1 ? 10 : buyN === 10 ? 0 : 1; break;
      case 'nbuy': if (G.buyTool(id, 1)) { const c = b.closest('.nextBuy'); if (c) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } } break;
      case 'allt': showAll = !showAll; break;
      case 'tool': if (G.buyTool(id, buyN)) { const c = b.closest('.card'); if (c) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } } break;
      case 'speed': G.speedAd(); break;
      case 'guard': G.buyGuard(id); break;
      case 'egg': { const ty = +id || 0, E = D.EGGS[ty], full = S.incub.length >= D.INCUB.slots;
        modal({ title: F(T('eggChoice'), { e: T('eggN')[ty] }), rc: E.col, html: `<div class="rays"><svg style="width:80px;height:96px;color:${E.col}"><use href="#i-egg"/></svg></div><p>${T('eggChoiceTxt')}</p>`,
          buttons: [{ t: T('eggOpen'), cls: 'gold', fn: () => K.hatch(ty, true) }, { t: full ? T('incubFull') : T('eggIncub'), cls: full ? 'ghost' : 'pink', fn: () => { if (!full) K.incubate(ty); } }, { t: T('close'), cls: 'ghost' }] }); break; }
      case 'incub': K.incubClaim(+id); break;
      case 'equip': K.equip(id); break;
      case 'coll': K.claimColl(+id); break;
      case 'cfilter': cFilter = id; break;
      case 'eggad': G.eggAd(); break;
      case 'cup': K.levelUp(id); break;
      case 'forge': G.forge(false); break;
      case 'zunlock': G.unlockZone(+id); break;
      case 'zgo': G.travel(+id); break;
      case 'boss': G.bossStart(id); break;
      case 'depth': G.depthFight(); break;
      case 'enr': G.bossEnraged(id); break;
      case 'lbshow': LB.popup(id); break;
      case 'rebirth': modal({ title: G.titanReady() ? T('awakenTitle') : T('rebirthTitle'), html: `<p>${F(T('rebirthTxt'), { n: G.soulsGain() })}</p>${G.titanReady() ? `<p style="color:var(--gold)">${T('titanFx')[S.titans]}</p>` : ''}<div class="keepGrid"><div><b>${T('keepT')}</b>${T('keepL')}</div><div><b>${T('resetT')}</b>${T('resetL')}</div></div>`, rc: '#ff5ad2', buttons: [{ t: T('rebirth'), cls: 'pink', fn: () => G.rebirth() }, { t: T('cancel'), cls: 'ghost' }] }); break;
      case 'tal': G.buyTalent(id); break;
      case 'qmain': G.Q.claimMain(); break;
      case 'qd': G.Q.claim('d', +id); break;
      case 'qw': G.Q.claim('w', +id); break;
      case 'daily': G.claimDaily(); break;
    }
    dirtyF = true; renderPane();
  }

  /* ---------- Panneaux ---------- */
  const last = {};
  let holding = false;      // pas de re-rendu pendant un appui (sinon le clic serait perdu)
  function setHtml(k, html) {
    if (holding || last[k] === html) return; last[k] = html;
    const el = $('p-' + k), map = el.querySelector('#map'), sx = map ? map.scrollLeft : 0;
    el.innerHTML = html;
    const m2 = el.querySelector('#map'); if (m2) m2.scrollLeft = sx;
  }
  /** Carte « Prochain achat recommandé » : gain attendu, temps restant, bouton acheter */
  function nextBuy() {
    const bb = G.bestBuy(); if (!bb) return '';
    const { t, c, gain, l } = bb, can = c <= S.magma, m = G.mps();
    const left = can ? T('nbReady') : m > 0 ? F(T('eta'), { t: fmtTime((c - S.magma) / m) }) : T('nbTap');
    return `<div class="nextBuy${can ? ' can' : ''}${S.onb === 1 ? ' tutGlow' : ''}" style="--tc:${t.col}"><div class="nbH">${ic('star', 'ic')}${T('nbT')}</div>
      <div class="nbRow"><div class="art tier${D.toolTier(l)}" style="color:${t.col}">${ic(t.icon)}</div><div class="nbI"><b class="nm">${toolName(t.id)}</b><span class="lv">${F(T('lv'), { n: l })} → ${l + 1}</span><div class="nbG">+${fmt(gain)}${T('perSec')}</div></div>
      <button class="btn buyBtn nbBtn" data-act="nbuy" data-id="${t.id}" ${can ? '' : 'disabled'}><span class="bl">${T('buy')}</span><span class="bp">${ic('magma', 'ic')}${fmt(c)}</span></button></div>
      <div class="bar need"><i style="width:${Math.min(100, S.magma / c * 100).toFixed(0)}%"></i></div><div class="eta">${left}</div></div>`;
  }
  function paneTools() {
    if (S.onb < G.ONB_DONE) return `<h3 class="tl">${ic('pick')}${T('tabs.tools')}</h3>` + nextBuy();
    const sp = S.speedUntil > now();
    let h = `<h3 class="tl">${ic('pick')}${T('tabs.tools')}<span class="sub">${F(T('rockInfo'), { n: G.rockForce(), m: fmt(G.rockGain()) })}</span></h3>`;
    h += nextBuy();
    h += `<button class="allT" data-act="allt">${showAll ? T('hideAll') : T('showAll')} ${showAll ? '▴' : '▾'}</button>`;
    if (!showAll) return h + (!PG.rewardedOk() ? '' : `<button class="adb" style="width:100%;margin-top:8px" data-act="speed" ${G.adBusy || S.speedUntil - now() > 25 * 60e3 ? 'disabled' : ''}>${ic('video')}${sp ? F(T('speedOn'), { t: fmtTime((S.speedUntil - now()) / 1000) }) + ' · +5 MIN' : T('speedAd')}</button>`);
    if (PG.rewardedOk()) h += `<button class="adb" style="width:100%" data-act="speed" ${G.adBusy || S.speedUntil - now() > 25 * 60e3 ? 'disabled' : ''}>${ic('video')}${sp ? F(T('speedOn'), { t: fmtTime((S.speedUntil - now()) / 1000) }) + ' · +5 MIN' : T('speedAd')}</button>`;
    h += `<div class="buyx" style="margin-top:8px">${[[1, 'x1'], [10, 'x10'], [100, 'x100'], [0, 'MAX']].map(([n, l]) => `<button data-act="buyx" data-id="${n}" class="${buyN === n ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    D.TOOLS.forEach((t, i) => {
      const l = G.lvl(t.id), prev = i === 0 || G.lvl(D.TOOLS[i - 1].id) > 0 || S.magma >= t.base * 0.5;
      const n = buyN === 0 ? Math.max(1, G.maxBuy(t)) : buyN, c = G.toolCost(t, n), can = c <= S.magma;
      if (!prev && l === 0) { h += `<div class="card lock"><div class="art">${ic('lock')}</div><div><b class="nm">???</b><div class="ds">${ic('magma', 'ic')} ${fmt(t.base)}</div></div><div></div></div>`; return; }
      const nx = D.MILESTONES.find(m => m > l), prevM = [...D.MILESTONES].reverse().find(m => m <= l) || 0;
      const mpsT = G.toolMps(t) * G.prodMult(), msx = Math.pow(2, G.msCount(l));
      const eff = (t.click ? `+${fmt(t.click * G.prodMult())} ${T('perHit')} · ` : '') + `${fmt(t.mps * msx * G.prodMult())}${T('perSec')}/${T('lv').replace(' {n}', '').toLowerCase()}`;
      const tr = D.toolTier(l), ne = D.TOOL_EVO.find(v => v > l);
      h += `<div class="card${can ? ' can' : ''}" style="--tc:${t.col}"><div class="art tier${tr}" style="color:${t.col}">${ic(t.icon)}${tr ? `<em>${'I'.repeat(tr + 1)}</em>` : ''}</div>
        <div><b class="nm">${toolName(t.id)}</b><span class="lv">${F(T('lv'), { n: l })}</span>
        <div class="ds">${l ? `<i>${fmt(mpsT)}${T('perSec')}</i> · ` : ''}${eff}</div>
        <div class="ms">${ne ? F(T('nextEvo'), { n: ne }) + ' · ' : ''}${nx ? F(T('nextMs'), { n: nx }) : T('allMs')}${nx ? `<div class="bar"><i style="width:${((l - prevM) / (nx - prevM) * 100).toFixed(0)}%"></i></div>` : ''}</div></div>
        <div class="cost"><button class="btn buyBtn" data-act="tool" data-id="${t.id}" ${can ? '' : 'disabled'}><span class="bl">${buyN === 1 ? T('buy') : 'x' + n}</span><span class="bp">${ic('magma', 'ic')}${fmt(c)}</span></button><div class="price">${ic('magma', 'ic')}${fmt(c)}</div>${can ? '' : `<div class="bar need"><i style="width:${Math.min(100, S.magma / c * 100).toFixed(0)}%"></i></div><div class="eta">${G.mps() > 0 ? F(T('eta'), { t: fmtTime((c - S.magma) / G.mps()) }) : ''}</div>`}</div></div>`;
    });
    return h;
  }
  function paneGuard() {
    let h = `<h3>${ic('vent')}${T('guardT')}<span class="sub">${(G.autoCatch() * 100).toFixed(0)} %</span></h3><p class="note">${F(T('guardTxt'), { p: (G.autoCatch() * 100).toFixed(0) })}${S.crea.sala ? ' · ' + F(T('salaCatch'), { p: (S.crea.sala.l * D.SALA_CATCH * 100).toFixed(0) }) : ''}</p>`;
    D.GUARD.forEach(gd => {
      const l = G.guardL(gd.id), max = l >= gd.max, c = G.guardCost(gd), can = !max && S.magma >= c;
      h += `<div class="card guard${can ? ' can' : ''}"><div class="art">${ic(gd.icon)}</div><div><b class="nm">${T('guard.' + gd.id)[0]}</b><span class="lv">${F(T('lv'), { n: l })}/${gd.max}</span><div class="ds">${T('guard.' + gd.id)[1]}</div></div>
        <div class="cost">${max ? `<span class="trophy">${T('max')}</span>` : `<button class="btn" data-act="guard" data-id="${gd.id}" ${can ? '' : 'disabled'}>${T('buy')}</button><div class="price">${ic('magma', 'ic')}${fmt(c)}</div>`}</div></div>`;
    });
    return h;
  }
  let cFilter = 'all';
  const roleTxt = c => F(T('roleFx.' + c.role), { v: Math.round(K.val(c.id) * 100) });
  const srcTxt = c => c.src === 'w' ? F(T('srcZone'), { z: T('zones.' + D.ZONES[c.zone].id)[0] }) : c.src === 'v' ? T('srcEvent') : c.src === 't' ? T('srcTitan')
    : F(T(c.src[0] === 'f' ? 'srcFrag' : 'srcBoss'), { b: bossName(c.src.startsWith('bw') ? 'w' + c.src[2] : 'b' + c.src.slice(1)) });
  function creaCard(c) {
    const l = K.lv(c.id), rc = D.RARITY[c.rar].col, st = K.stage(c.id), max = l >= D.CREA_MAX, k = D.creaUpCost(l), on = K.inTeam(c.id);
    const nx = D.EVO_LV.find(v => v > l);
    return `<div class="cre${on ? ' team' : ''}" style="--rc:${rc}"><img src="${FX.creaIcon(c.shape, c.col, 96)}" alt="" style="transform:scale(${1 + st * 0.12})"><div class="nm">${creaName(c.id)}</div>
      <div class="rr">${T('rar')[c.rar]} · ${F(T('lv'), { n: l })}${st ? ' · ' + 'I'.repeat(st + 1) : ''}</div><div class="bn">${T('role.' + c.role)} : ${roleTxt(c)}</div>
      <div style="font-size:11px;color:var(--dim)">${T('fam.' + c.fam)}${nx ? ' · ' + F(T('evoAt'), { n: nx }) : ' · ' + T('evoMax')}</div>
      <div class="cb"><button class="btn ${on ? 'ghost' : ''}" data-act="equip" data-id="${c.id}">${on ? T('unequip') : T('equip')}</button>
      ${max ? `<span class="trophy">${T('max')}</span>` : `<button class="btn" data-act="cup" data-id="${c.id}" ${S.embers >= k ? '' : 'disabled'}>+1 ${ic('embers', 'ic')}${fmt(k)}</button>`}</div></div>`;
  }
  function paneCrea() {
    const tm = K.team(), cdEgg = S.eggAdAt - now(), fc = K.famCount();
    let h = `<h3>${ic('egg')}${T('teamT')}<span class="sub">${tm.length}/${D.TEAM_MAX}</span></h3><div class="teamRow">`;
    for (let i = 0; i < D.TEAM_MAX; i++) {
      const c = tm[i];
      h += c ? `<div class="slot" style="--rc:${D.RARITY[c.rar].col}"><img src="${FX.creaIcon(c.shape, c.col, 72)}" alt=""><b>${creaName(c.id)}</b><small>${roleTxt(c)}</small></div>` : `<div class="slot empty">${ic('lock', 'ic')}<small>${T('slotFree')}</small></div>`;
    }
    h += `</div><div class="syns">` + Object.keys(D.FAMILIES).map(f => { const n = fc[f] || 0, lv2 = K.syn(f); return `<span class="syn${lv2 ? ' on' : ''}" title="${T('synTxt.' + f)[0]} / ${T('synTxt.' + f)[1]}">${T('fam.' + f)} ${n}/4${lv2 ? ' · ' + T('synTxt.' + f)[lv2 - 1] : ''}</span>`; }).join('') + `</div>`;
    h += `<h3>${ic('egg')}${T('eggT')}<span class="sub">${ic('crystals', 'ic')} ${fmt(S.crystals)}</span></h3><div class="eggs">` + D.EGGS.map((e, i) =>
      `<button class="eggB" data-act="egg" data-id="${i}" style="--ec:${e.col}" ${S.crystals >= e.cost ? '' : 'disabled'}><i class="eggArt"></i><b>${T('eggN')[i]}</b><span>${ic('crystals', 'ic')}${fmt(e.cost)}</span></button>`).join('') + `</div>`;
    h += `<div class="incub"><b>${T('incubT')}</b>` + [0, 1].map(i => { const o = S.incub[i]; if (!o) return `<div class="slot empty"><small>${T('incubEmpty')}</small></div>`;
      const left = o.at - Date.now(), E = D.EGGS[o.type];
      return `<div class="slot" style="--rc:${E.col}"><svg style="width:30px;height:36px;color:${E.col}" class="${left > 0 ? 'wob' : ''}"><use href="#i-egg"/></svg><small>${T('eggN')[o.type]}</small>${left > 0 ? `<small>${fmtTime(left / 1000)}</small>` : `<button class="btn gold" data-act="incub" data-id="${i}">${T('incubOpen')}</button>`}</div>`; }).join('') + `</div>`;
    if (PG.rewardedOk()) h += `<button class="adb" style="width:100%;margin-top:6px" data-act="eggad" ${cdEgg > 0 || G.adBusy ? 'disabled' : ''}>${ic('video')}${cdEgg > 0 ? F(T('eggCd'), { t: fmtTime(cdEgg / 1000) }) : T('eggAd')}</button>`;
    const own = D.CREATURES.filter(c => K.has(c.id) && (cFilter === 'all' || c.role === cFilter)).sort((a, b) => (K.inTeam(b.id) - K.inTeam(a.id)) || b.rar - a.rar || K.lv(b.id) - K.lv(a.id));
    h += `<h3>${ic('star')}${T('myCrea')}<span class="sub">${K.counts().own}/${D.CREATURES.length}</span></h3><div class="buyx">` + ['all', ...D.ROLES].map(r => `<button data-act="cfilter" data-id="${r}" class="${cFilter === r ? 'on' : ''}">${r === 'all' ? T('all') : T('role.' + r)}</button>`).join('') + `</div>`;
    h += own.length ? `<div class="grid" style="margin-top:8px">${own.map(creaCard).join('')}</div>` : `<p class="note">${T('noCrea')}</p>`;
    h += `<h3>${ic('obsidian')}${T('forgeT')}<span class="sub">${S.art.length}/${D.ARTIFACTS.length}</span></h3><p class="note">${T('forgeTxt')}</p>`;
    if (S.art.length < D.ARTIFACTS.length) {
      const fcst = D.forgeCost(S.art.length), ok = S.obsidian >= fcst.obsidian && S.runes >= fcst.runes;
      h += `<button class="btn gold wide" data-act="forge" ${ok ? '' : 'disabled'}>${T('forge')} · ${ic('obsidian', 'ic')}${fcst.obsidian} ${ic('runes', 'ic')}${fcst.runes}</button>`;
    } else h += `<p class="note">${T('artifactsAll')}</p>`;
    h += `<div class="grid arts" style="margin-top:8px">` + D.ARTIFACTS.map((a, i) => {
      const on = S.art.includes(a.id), col = ['#ff5ad2', '#b48cff', '#ffc23a', '#ff7a1a', '#c9b8a8', '#ff3d00', '#3ff0ff', '#5cff9d', '#ff9a2a', '#ffd23a', '#ffb347', '#5cff9d', '#ff2a5a'][i];
      return `<div class="artc${on ? ' on' : ''}"><svg style="color:${on ? col : '#2a2220'}"><use href="#i-gem"/></svg><b>${on ? T('art.' + a.id)[0] : T('notFound')}</b><span>${on ? T('art.' + a.id)[1] : ''}</span></div>`;
    }).join('') + `</div>`;
    return h;
  }
  function bossRow(b) {
    const st = G.bossReady(b), win = S.bossWin[b.id];
    let btn;
    if (st === 'ok') btn = `<button class="btn" data-act="boss" data-id="${b.id}" ${G.boss ? 'disabled' : ''}>${T('bossFight')}</button>`;
    else if (st === 'lock') btn = `<span style="font-size:11px;color:var(--dim)">${F(T('bossLock'), { b: bossName(D.BOSSES[b.after].id) })}</span>`;
    else if (st === 'zone') btn = `${ic('lock')}`;
    else if (st === 'titans') btn = `<span style="font-size:11px;color:var(--dim)">${F(T('needTitans'), { n: S.titans })}</span>`;
    else btn = `<span style="font-size:11px;color:var(--dim)">${F(T('bossCd'), { t: fmtTime(st / 1000) })}</span>`;
    const enr = win ? `<button class="btn red enrB" data-act="enr" data-id="${b.id}" ${G.boss || G.rush ? 'disabled' : ''}>${T('enrBtn')}${S.enr[b.id] ? ' · ' + S.enr[b.id] + ' s' : ''}</button>` : '';
    return `<div class="boss"><img src="${FX.creaIcon(b.shape, b.col, 72)}" alt=""><div class="t"><b>${bossName(b.id)}</b>${ic('skull', 'ic')} ${fmt(b.hp)} ${win ? `<span class="trophy">${ic('trophy', 'ic')}</span>` : ''}${S.enr[b.id] ? ` <span class="relic" title="${T('relicT')}">${ic('gem', 'ic')}</span>` : ''}</div><div class="bb">${btn}${enr}</div></div>`;
  }
  function paneMap() {
    let h = `<h3>${ic('map')}${T('mapT')}<span class="sub">${S.zonesOpen}/8</span></h3><p class="note">${T('mapTxt')}</p><div id="map">`;
    D.ZONES.forEach((z, i) => {
      const open = i < S.zonesOpen, here = i === S.zone, nx = i === S.zonesOpen;
      const art = `background:linear-gradient(180deg,${z.sky[0]},${z.sky[1]} 60%,${z.hill[2]}),radial-gradient(circle at 50% 100%,${z.lava},transparent 60%);background-blend-mode:screen`;
      let st;
      if (here) st = `<button class="btn ghost wide" disabled>${T('zoneHere')}</button>`;
      else if (open) st = `<button class="btn wide" data-act="zgo" data-id="${i}">${T('zoneGo')}</button>`;
      else if (nx && G.zoneLock(i)) st = `<button class="btn ghost wide" disabled>${ic('lock', 'ic')} ${G.zoneLock(i) === 'titans' ? F(T('needTitans'), { n: S.titans }) : F(T('bossLock'), { b: bossName('b' + (i - 1)) })}</button>`;
      else if (nx) st = `<button class="btn gold wide" data-act="zunlock" data-id="${i}" ${S.magma >= z.cost ? '' : 'disabled'}>${T('zoneUnlock')} · ${ic('magma', 'ic')}${fmt(z.cost)}</button>`;
      else st = `<button class="btn ghost wide" disabled>${ic('lock', 'ic')} ${fmt(z.cost)}</button>`;
      h += `<div class="zn${here ? ' cur' : ''}${open ? '' : ' lock'}" style="--zl:${z.lava}"><div class="za" style="${art}">
        <svg viewBox="0 0 230 110" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%"><path d="M0 110 L0 70 L40 52 L70 64 L100 30 L130 30 L160 60 L200 48 L230 66 L230 110Z" fill="${z.hill[1]}"/><path d="M100 30 L130 30" stroke="${z.lava}" stroke-width="4"/><circle cx="115" cy="24" r="10" fill="${z.lava}" opacity=".6"/></svg></div>
        <div class="zb"><b class="nm">${i + 1}. ${T('zones.' + z.id)[0]}</b><div class="rs">${ic(z.res, 'ic')}${F(T('zoneRes'), { r: T('zones.' + z.id)[1] })}</div>${st}${bossRow(D.BOSSES[i])}</div></div>`;
    });
    if (S.bossWin.w1) h += `</div><h3>${ic('skull')}${T('depthT')}<span class="sub">${T('depthRec')} ${S.rec.depth || 0}</span></h3><div class="glass" style="padding:10px"><p class="note">${T('depthTxt')}</p><button class="btn gold wide" data-act="depth" ${G.boss ? 'disabled' : ''}>${F(T('depthNext'), { n: (S.depth || 0) + 1 })} · ${ic('skull', 'ic')}${fmt(G.depthHp((S.depth || 0) + 1))}</button>`;
    h += `</div><h3>${ic('skull')}${T('worldBoss')}</h3><div class="wb">` + D.BOSSES.filter(b => b.world).map(b => `<div class="zn" style="--zl:${b.col};flex:auto"><div class="zb">${bossRow(b)}</div></div>`).join('') + `</div>`;
    return h;
  }
  function paneSoul() {
    const n = G.soulsGain(), rk = G.rank(), tb = G.titanBoss(), tr = G.titanReady();
    let h = `<h3>${ic('phoenix')}${T('titansT')}<span class="sub">${S.titans}/4</span></h3><div class="titans">` + [0, 1, 2, 3].map(i => {
      const on = i < S.titans, nx = i === S.titans;
      return `<div class="titan${on ? ' on' : ''}${nx && tr ? ' ready' : ''}"><svg><use href="#i-phoenix"/></svg><b>${T('titanN')[i]}</b><span>${on ? T('titanFx')[i] : F(T('titanNeed'), { b: bossName('b' + (2 * i + 1)) })}</span></div>`;
    }).join('') + `</div>`;
    h += `<div class="glass soulBox"><div style="font:900 14px var(--fh);letter-spacing:2px;color:#ffcff0">${T('soulT')}</div><div class="big">${ic('souls')} ${fmt(S.souls)}</div>
      <div style="font-size:13px;color:var(--dim)">+${fmt(S.soulsLife * 10)} % · x${Math.pow(2, S.titans)} ${T('titansProd')}</div>
      <p class="note" style="margin:8px 0">${T('awakenTxt')}</p>
      ${G.canRebirth() ? `<button class="btn pink wide" data-act="rebirth">${tr ? F(T('awakenBtn'), { t: T('titanN')[S.titans], n }) : F(T('soulGain'), { n })}</button>`
        : `<p class="note">${tb ? F(T('titanNeed'), { b: bossName(tb) }) : F(T('soulNeed'), { m: fmt(D.PRES_MIN) }) + ' (' + fmt(S.runEarn) + ')'}</p>`}</div>`;
    h += `<h3>${ic('star')}${T('rankT')}</h3><div class="ranks">` + T('ranks').map((r, i) => `<div class="rk${i < rk ? ' on' : ''}"><b>${r[0]}</b>${r[1]}<div style="margin-top:3px;font:700 10px var(--fn)">${D.RANKS[i]}</div></div>`).join('') + `</div>`;
    h += `<h3>${ic('souls')}${T('talentsT')}</h3>`;
    D.TALENTS.forEach(t => {
      const l = G.tal(t.id), c = D.talentCost(l), max = l >= t.max;
      h += `<div class="tal"><div><b>${T('talents.' + t.id)[0]}</b> <span style="font-size:13px;color:var(--dim)">${T('talents.' + t.id)[1]}</span><div class="pips">${Array.from({ length: t.max }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div></div>
        ${max ? `<span class="trophy">${T('max')}</span>` : `<button class="btn pink" data-act="tal" data-id="${t.id}" ${S.souls >= c ? '' : 'disabled'}>${ic('souls', 'ic')}${c}</button>`}</div>`;
    });
    return h;
  }
  function qCard(q, st, act, k) {
    const p = Math.min(q.n, G.Q.prog(q, st.p)), ok = p >= q.n, cl = st.claimed;
    return `<div class="qc${ok && !cl ? ' ok' : ''}${cl ? ' cl' : ''}"><div class="qt"><span>${qText(q)}</span>${cl ? `<span class="trophy">${T('claimed')}</span>` : ok ? `<button class="btn gold" data-act="${act}" data-id="${k}">${T('claim')}</button>` : `<span style="font:700 12px var(--fn);color:var(--dim)">${fmt(Math.floor(p))}/${fmt(q.n)}</span>`}</div>
      <div class="bar"><i style="width:${(p / q.n * 100).toFixed(1)}%"></i></div><div class="qr">${T('reward')} : ${rText(q.r)}</div></div>`;
  }
  function paneQuests() {
    G.Q.ensure();
    const ready = G.dailyReady(), y = (() => { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); })();
    const todayIdx = ready ? (S.streak || 0) % 30 : S.dayIdx;
    let h = `<h3>${ic('cal')}${T('dailyT')}<span class="sub">${F(T('streak'), { n: S.streak || 0 })}</span></h3><div class="cal">`;
    D.DAILY.forEach((r, i) => {
      const done = i < todayIdx || (!ready && i === todayIdx), today = ready && i === todayIdx;
      const main = r.egg ? ic('egg', 'ic') : r.artifact ? ic('gem', 'ic') : r.crystals ? ic('crystals', 'ic') : ic('embers', 'ic');
      h += `<div class="day${r.big ? ' big' : ''}${done ? ' done' : ''}${today ? ' today' : ''}">${i + 1}<small>${main}</small></div>`;
    });
    h += `</div><div style="margin-top:8px">${ready ? `<button class="btn gold wide" data-act="daily">${F(T('dailyClaim'), { n: todayIdx + 1 })} · ${rText(Object.fromEntries(Object.entries(D.DAILY[todayIdx]).filter(([k]) => k !== 'big' && k !== 'egg' && k !== 'artifact')))}${D.DAILY[todayIdx].egg ? ' ' + ic('egg', 'ic') + 'x' + D.DAILY[todayIdx].egg : ''}</button>` : `<p class="note" style="text-align:center">${T('dailyDone')}</p>`}</div>`;
    const m = D.MAIN[S.mainQ];
    h += `<h3>${ic('scroll')}${T('mainQ')}<span class="sub">${Math.min(S.mainQ, D.MAIN.length)}/${D.MAIN.length}</span></h3>`;
    h += m ? qCard(m, { p: S.mainP, claimed: false }, 'qmain', 0) : `<p class="note">${T('allMain')}</p>`;
    const tl = (() => { const d = new Date(); const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); return (t - d) / 1000; })();
    h += `<h3>${ic('star')}${T('dailyQ')}<span class="sub">${F(T('resetIn'), { t: fmtTime(tl) })}</span></h3>` + S.dq.list.map((st, k) => qCard(D.DAILY_Q[st.i], st, 'qd', k)).join('');
    const wl = (() => { const d = new Date(); const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (8 - (d.getDay() || 7))); return (t - d) / 1000; })();
    h += `<h3>${ic('trophy')}${T('weeklyQ')}<span class="sub">${F(T('resetIn'), { t: fmtTime(wl) })}</span></h3>` + S.wq.list.map((st, k) => qCard(D.WEEKLY_Q[st.i], st, 'qw', k)).join('');
    return h;
  }
  let achHtmlKey = '';
  function paneAch() {
    const n = G.achN();
    const key = n + '|' + Math.floor(S.cnt.play / 5);
    if (key === achHtmlKey && last.ach) return last.ach; achHtmlKey = key;
    const wk = S.rec.rushWk === weekKey() ? S.rec.rushW || 0 : 0, bt = S.rec.boss || {};
    let h = `<h3>${ic('star')}${T('weeklyT')}</h3><div class="glass" style="padding:10px"><p class="note">${T('weeklyTxt')}</p><div class="stats" style="padding:0"><span>${T('weeklyScore')}</span><b>${fmt(wk)}</b></div>${LB.on() ? `<button class="btn ghost wide" data-act="lbshow" data-id="weekly_rush">${T('lbOpen')}</button>` : ''}<div id="lbList"></div></div>`;
    h += `<h3>${ic('trophy')}${T('recT')}</h3><div class="glass stats">` + [[T('recRush'), fmt(S.rec.rush || 0)], [T('recCombo'), fmt(S.cnt.bestCombo)], [T('recDepth'), fmt(S.rec.depth || 0)], [T('recFlaw'), Object.keys(S.rec.flawless || {}).length + '/10'], [T('recRift'), S.rec.riftDays != null ? S.rec.riftDays + ' j' : '—'], ...Object.keys(bt).map(k => [bossName(k), bt[k] + ' s'])].map(([a, v]) => `<span>${a}</span><b>${v}</b>`).join('') + `</div>`;
    h += `<h3>${ic('trophy')}${F(T('achT'), { a: n, b: D.ACH.length })}<span class="sub">${F(T('achBonus'), { v: n })}</span></h3><div class="achs">`;
    D.ACH.forEach(a => {
      const on = !!S.ach[a.id], [nm, ds] = achName(a);
      h += `<div class="ach${on ? ' on' : ''}" title="${on || !a.hid ? nm + ' — ' + ds : T('hidden')}">${ic(on ? 'trophy' : a.hid ? 'lock' : 'star')}</div>`;
    });
    h += `</div><h3>${ic('scroll')}${T('statsT')}</h3><div class="glass stats">` +
      [['level', S.pl.lv], ['kills', S.cnt.kills], ['deaths', S.cnt.deaths], ['dropsOk', S.cnt.dropsOk], ['dropsLost', S.cnt.dropsLost], ['clicks', S.cnt.clicks], ['earnAll', S.cnt.earnAll], ['crits', S.cnt.crits], ['eggs', S.cnt.eggs], ['bosses', S.cnt.bosses], ['events', S.cnt.events], ['prestiges', S.prestiges], ['bestCombo', S.cnt.bestCombo]]
        .map(([k, v]) => `<span>${T('st.' + k)}</span><b>${fmt(v)}</b>`).join('') + `<span>${T('st.play')}</span><b>${fmtTime(S.cnt.play)}</b></div>`;
    return h;
  }
  function paneDex() {
    const n = K.counts(), p = K.pct();
    let h = `<h3>${ic('star')}${F(T('collT'), { a: n.own, b: D.CREATURES.length })}<span class="sub">${Math.floor(p * 100)} %</span></h3>
      <div class="glass collBox"><div class="cc"><b>${n.seen}</b><span>${T('collSeen')}</span></div><div class="cc"><b>${n.own}</b><span>${T('collOwn')}</span></div><div class="cc"><b>${n.max}</b><span>${T('collMax')}</span></div>
      <div class="bar" style="grid-column:1/-1"><i style="width:${(p * 100).toFixed(1)}%"></i></div></div><div class="tiers">` +
      D.COLL_TIERS.map((t, i) => { const ok = p >= t.p, cl = S.collClaim[i];
        return `<div class="tier${ok ? ' ok' : ''}${cl ? ' cl' : ''}"><b>${Math.round(t.p * 100)} %</b><span>+${Math.round(t.prod * 100)} % ${T('prodS')}<br>${ic('crystals', 'ic')}${t.crystals}</span>${cl ? `<span class="trophy">${T('claimed')}</span>` : `<button class="btn gold" data-act="coll" data-id="${i}" ${ok ? '' : 'disabled'}>${T('claim')}</button>`}</div>`; }).join('') + `</div>`;
    h += `<p class="note">${T('collTxt')}</p>`;
    Object.keys(D.FAMILIES).forEach(f => {
      const list = D.CREATURES.filter(c => c.fam === f);
      h += `<h3>${T('fam.' + f)}<span class="sub">${list.filter(c => K.has(c.id)).length}/${list.length}</span></h3><div class="dex">` + list.map(c => {
        const own = K.has(c.id), seen = own || S.seen[c.id], rc = D.RARITY[c.rar].col, fr = S.frag[c.id];
        return `<div class="dx${own ? '' : ' no'}" style="border-color:${own ? rc + '88' : ''}"><img src="${FX.creaIcon(c.shape, c.col, 80, !own)}" alt="" style="${seen && !own ? 'opacity:.75' : ''}"><b>${seen ? creaName(c.id, own ? null : 0) : '???'}</b>
          <div class="rr" style="color:${rc}">${T('rar')[c.rar]}${own ? ' · ' + F(T('lv'), { n: K.lv(c.id) }) : ''}</div><div style="font-size:10.5px;color:var(--dim)">${fr ? F(T('fragN'), { a: fr, b: D.FRAG_NEED }) : srcTxt(c)}</div></div>`;
      }).join('') + `</div>`;
    });
    h += `<h3>${ic('skull')}${T('dexBoss')}</h3><div class="dex">` + D.BOSSES.map(b => {
      const e = S.dex[b.id];
      return e ? `<div class="dx" style="border-color:${b.col}88"><img src="${FX.creaIcon(b.shape, b.col, 80)}" alt=""><b>${bossName(b.id)}</b><div class="sts"><span>${T('sKills')}</span>${fmt(e.k)}</div></div>`
        : `<div class="dx no"><img src="${FX.creaIcon(b.shape, b.col, 80, true)}" alt=""><b>${T('notFound')}</b></div>`;
    }).join('') + `</div>`;
    return h;
  }
  const PANES = { dex: paneDex, tools: () => paneTools() + (showAll && S.onb >= G.ONB_DONE ? paneGuard() : ''), crea: paneCrea, map: paneMap, soul: paneSoul, quests: paneQuests, ach: paneAch };
  function renderPane() { setHtml(tab, PANES[tab]()); }

  /* ---------- HUD (10 fois par seconde) ---------- */
  let lastMag = 0;
  function update() {
    const m = G.mps();
    $('vMagma').textContent = fmt(S.magma); $('vMps').textContent = fmt(m) + T('perSec');
    $('vMagma2').textContent = fmt(S.magma); $('vMps2').textContent = '+' + fmt(m) + T('perSec');
    if (S.magma > lastMag * 1.15 + 5) { const b = $('mpsBox'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
    lastMag = S.magma;
    RES_SHOW.forEach(r => { const el = $('v_' + r); const v = fmt(S[r]); if (el.textContent !== v) { el.textContent = v; const p = el.closest('.res'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); } });
    const we = G.worldEv(); $('worldEv').textContent = T('world.' + we)[0] + ' · ' + T('world.' + we)[1];
    // objectif
    const q = D.MAIN[S.mainQ], gl = $('goal');
    if (q) {
      const p = Math.min(q.n, G.Q.prog(q, S.mainP)), ok = p >= q.n;
      gl.querySelector('.gt').textContent = T('objective') + ' ' + (S.mainQ + 1) + '/' + D.MAIN.length;
      gl.querySelector('.gx').textContent = ok ? T('claim') + ' !' : qText(q);
      gl.querySelector('.bar i').style.width = (p / q.n * 100) + '%';
      const rt = T('reward') + ' : ' + rText(q.r); if (gl.querySelector('.gr').innerHTML !== rt) gl.querySelector('.gr').innerHTML = rt;
      gl.classList.toggle('done', ok); gl.classList.remove('hidden');
    } else gl.classList.add('hidden');
    // combo
    const c = G.combo, cb = $('combo');
    cb.classList.toggle('on', c >= 3);
    if (c >= 3) { cb.querySelector('b').textContent = T('combo') + ' ' + Math.floor(c); cb.querySelector('span').textContent = 'x' + G.comboMult().toFixed(2); }
    // instabilité
    const ib = $('instBar'); ib.querySelector('i').style.height = S.inst + '%'; ib.classList.toggle('hot', S.inst >= 70);
    const vb = $('vent'), cd = (S.ventAt - now()) / 1000;
    vb.disabled = cd > 0 || !!G.boss; vb.querySelector('span').textContent = cd > 0 ? F(T('ventCd'), { s: Math.ceil(cd) }) : T('vent'); vb.classList.toggle('urge', S.inst >= 75 && cd <= 0);
    // bonus actifs
    const bf = []; if (S.inst >= 70) bf.push(`<div class="chip r">${T('instHot')}</div>`);
    if (S.speedUntil > now()) bf.push(`<div class="chip c">${ic('bolt', 'ic')}${F(T('speedOn'), { t: fmtTime((S.speedUntil - now()) / 1000) })}</div>`);
    if (G.ev && (G.ev.type === 'eruption' || G.ev.type === 'ash')) bf.push(`<div class="chip r">${T('ev.' + G.ev.type)[1]} · ${Math.ceil(G.ev.t)}s</div>`);
    if (S.masterUntil > now()) bf.push(`<div class="chip g">${ic('star', 'ic')}${F(T('masterChip'), { t: fmtTime((S.masterUntil - now()) / 1000) })}</div>`);
    if (S.fireUntil > now()) bf.push(`<div class="chip r">${F(T('fireChip'), { t: fmtTime((S.fireUntil - now()) / 1000) })}</div>`);
    D.TOOLS.forEach(t => { if (G.toolOff(t.id)) bf.push(`<div class="chip r">${F(T('offChip'), { t: toolName(t.id), s: fmtTime((S.off[t.id] - now()) / 1000) })}</div>`); });
    if (G.rank() >= 1) bf.push(`<div class="chip p">${ic('souls', 'ic')}${T('ranks')[G.rank() - 1][0]}</div>`);
    const bh = bf.join(''); if ($('buffs').innerHTML !== bh) $('buffs').innerHTML = bh;
    $('tapHint').textContent = G.boss ? T(PG.isDesktop() ? 'bossTapD' : 'bossTap') : '';
    const onb = S.onb < G.ONB_DONE; document.body.classList.toggle('onb', onb);
    const ob = $('onb'), ot = onb ? T('onb.s' + S.onb) : ''; if (ob.textContent !== ot) ob.textContent = ot; ob.classList.toggle('hidden', !onb || !!G.boss);
    if (onb && tab !== 'tools') setTab('tools');
    if (!dropHintDone && S.onb >= G.ONB_DONE && G.objs.some(o => o.type === 'drop' && !o.tutDrop)) { dropHintDone = true; if (S.cnt.dropsOk + S.cnt.dropsLost < 3) toast(T('dropHint'), 'gold'); }
    // coffre + quotidien
    const cr = G.chestReady(), ch = $('btnChest'); ch.classList.toggle('ready', cr); $('chestTxt').textContent = cr ? T('chestReady') : fmtTime((S.chestAt - now()) / 1000);
    $('btnDaily').classList.toggle('ready', G.dailyReady()); $('dailyDot').classList.toggle('hidden', !G.dailyReady());
    // points rouges sur les onglets
    G.Q.ensure();
    const qReady = G.dailyReady() || (q && G.Q.prog(q, S.mainP) >= q.n) || [...S.dq.list.map(st => [D.DAILY_Q[st.i], st]), ...S.wq.list.map(st => [D.WEEKLY_Q[st.i], st])].some(([qq, st]) => !st.claimed && G.Q.prog(qq, st.p) >= qq.n);
    $('dot_quests').classList.toggle('hidden', !qReady);
    $('dot_crea').classList.toggle('hidden', !(S.crystals >= D.EGG_COST || S.eggAdAt <= now() || (K.team().length < D.TEAM_MAX && K.counts().own > K.team().length)));
    $('dot_dex').classList.toggle('hidden', !D.COLL_TIERS.some((t, i) => !S.collClaim[i] && K.pct() >= t.p));
    $('dot_map').classList.toggle('hidden', !(S.zonesOpen < 8 && S.magma >= D.ZONES[S.zonesOpen].cost));
    $('dot_more').classList.toggle('hidden', !(G.canRebirth() || D.TALENTS.some(t => G.tal(t.id) < t.max && S.souls >= D.talentCost(G.tal(t.id)))));
    $('dot_soul').classList.toggle('hidden', !(G.canRebirth() || D.TALENTS.some(t => G.tal(t.id) < t.max && S.souls >= D.talentCost(G.tal(t.id)))));
    // bandeau d'infos (mobile) : objectif, bonus actifs, stabilité
    if (q) {
      const p = Math.min(q.n, G.Q.prog(q, S.mainP)), ok = p >= q.n, sg = $('sGoal');
      sg.querySelector('.sgt').textContent = (S.mainQ + 1) + '/' + D.MAIN.length; sg.querySelector('.sgx').textContent = ok ? T('claim') + ' !' : qText(q);
      sg.querySelector('.sgb i').style.width = (p / q.n * 100) + '%'; sg.classList.toggle('done', ok);
    } else { $('sGoal').querySelector('.sgx').textContent = T('tabs.quests'); }
    const chs = [];
    if (S.speedUntil > now()) chs.push(`<span class="sc c">x2 ${fmtTime((S.speedUntil - now()) / 1000)}</span>`);
    if (G.ev && (G.ev.type === 'eruption' || G.ev.type === 'ash')) chs.push(`<span class="sc r">${G.ev.type === 'eruption' ? 'x3' : 'CRIT x3'} ${Math.ceil(G.ev.t)}s</span>`);
    if (S.masterUntil > now()) chs.push(`<span class="sc g">+50% ${fmtTime((S.masterUntil - now()) / 1000)}</span>`);
    if (S.fireUntil > now()) chs.push(`<span class="sc r">-30% ${fmtTime((S.fireUntil - now()) / 1000)}</span>`);
    const chh = chs.join(''); if ($('sChips').innerHTML !== chh) $('sChips').innerHTML = chh;
    const sd = $('sDanger'); sd.querySelector('b').textContent = Math.floor(S.danger) + '%'; sd.querySelector('.sdb i').style.width = S.danger + '%'; sd.classList.toggle('hot', S.danger >= 50);
    // stabilité du volcan
    const dg = $('danger'), mal = G.dangerMalus();
    dg.querySelector('b').textContent = T('stab'); dg.querySelector('span').textContent = Math.floor(S.danger) + ' %' + (mal ? ' · -' + Math.round(mal * 100) + ' %' : '') + ' · ' + F(T('dropsLeft'), { n: G.dropsLeft() });
    dg.querySelector('.dbar i').style.width = S.danger + '%'; dg.classList.toggle('hot', S.danger >= 75);
    // joueur : niveau, vie, expérience
    const mh = R.maxHp(), hpk = Math.max(0, S.pl.hp / mh), xn = R.xpNext();
    $('pLv').textContent = S.pl.lv;
    const pl = $('player'); pl.querySelector('.hpb i').style.width = (hpk * 100) + '%'; pl.querySelector('.hpb span').textContent = `${T('hpL')} ${fmt(Math.max(0, S.pl.hp))}/${fmt(mh)}`;
    pl.querySelector('.xpb i').style.width = (S.pl.xp / xn * 100) + '%'; pl.querySelector('.xpb span').textContent = `${T('xpL')} ${fmt(S.pl.xp)}/${fmt(xn)}`;
    pl.classList.toggle('low', hpk < 0.25);
    const hh = G.hearts, mh2 = G.maxHearts(), hs = HEART.repeat(Math.max(0, hh)) + '<i>' + HEART.repeat(Math.max(0, mh2 - hh)) + '</i>'; const he = $('hrt'); if (he.innerHTML !== hs) he.innerHTML = hs; pl.classList.toggle('hurt', hh <= 2);
    const pr = S.press || 0, pe = $('press'); pe.classList.toggle('hidden', pr < 3 || !!G.boss || S.onb < G.ONB_DONE);
    pe.querySelector('b').textContent = G.erupting() ? T('eruptL') : T('pressL'); pe.querySelector('.pb i').style.height = pr + '%';
    pe.querySelector('small').textContent = Math.floor(pr) + ' %'; pe.className = 'ov' + (pe.classList.contains('hidden') ? ' hidden' : '') + (G.erupting() ? ' erupt' : pr >= 75 ? ' p75' : pr >= 50 ? ' p50' : pr >= 25 ? ' p25' : '');
    if (G.elite) { const eb = $('eliteB').querySelector('.eb i'); if (eb) eb.style.width = Math.max(0, G.elite.t / D.ELITE.offer * 100) + '%'; }
    // boss
    const B = G.boss, hud = $('bossHud');
    if (B) { const hh = HEART.repeat(Math.max(0, B.hearts)) + '<i>' + HEART.repeat(Math.max(0, B.maxHearts - B.hearts)) + '</i>'; const he = hud.querySelector('.hearts'); if (he.innerHTML !== hh) he.innerHTML = hh; hud.querySelector('.ph').textContent = T('phaseL') + ' ' + (B.phase + 1) + '/3';
      hud.classList.remove('hidden'); hud.querySelector('b').textContent = bossName(B.b.id); hud.querySelector('.bar i').style.width = Math.max(0, B.hp / B.max * 100) + '%'; hud.querySelector('.hp').textContent = fmt(Math.max(0, B.hp)); hud.querySelector('.tm').textContent = Math.ceil(B.t) + 's'; hud.querySelector('button').textContent = T('bossGiveUp'); }
    else hud.classList.add('hidden');
    $('goal').style.display = B ? 'none' : ''; $('mpsBox').style.display = B ? 'none' : '';
    document.body.classList.toggle('bossOn', !!B);
    // évènement
    if (G.ev && !$('evBanner').classList.contains('hidden')) { const e = G.ev; const i = $('evBanner').querySelector('.bar i'); if (i) i.style.width = Math.max(0, e.t / e.dur * 100) + '%'; }
    rushHud();
    renderPane();
  }

  /* ---------- Évènements, boss, catastrophes ---------- */
  function eventBanner(e) {
    const el = $('evBanner');
    $('stage').classList.toggle('evOn', !!e);
    if (!e) { el.classList.add('hidden'); return; }
    const d = D.EVENTS[e.type], t = T('ev.' + e.type);
    el.style.borderColor = d.col; el.classList.remove('hidden');
    el.innerHTML = `<b style="color:${d.col};text-shadow:0 0 16px ${d.col}">${t[0]}</b><span>${t[1]}</span><div class="bar"><i style="width:100%;background:${d.col}"></i></div>` +
      ((e.type === 'eruption' || e.type === 'ash') && !e.doubled && PG.rewardedOk() ? `<button class="adb" id="evX2">${ic('video')}${T('evDouble')}</button>` : '');
    const b = $('evX2'); if (b) b.addEventListener('click', ev => { ev.stopPropagation(); G.evDouble(); });
  }
  function catastrophe(lost, s) {
    const el = $('catas'); el.classList.remove('hidden');
    el.innerHTML = `<b>${T('catas')}</b><p>${F(T('catasTxt'), { m: fmt(lost), s })}</p>` + (PG.rewardedOk() && lost > 0 ? `<button class="adb" id="catAd">${ic('video')}${T('catasAd')}</button>` : '');
    const b = $('catAd'); if (b) b.addEventListener('click', e => { e.stopPropagation(); G.catasAd(); });
  }
  const closeCatas = () => $('catas').classList.add('hidden');
  function bossStart() { $('evBanner').classList.add('hidden'); }
  function bossEnd(win, b, got, first, canRevive, secs, rec, x = {}) {
    const nz = !b.world && first && b.zone + 1 < 8 ? `<p style="color:#5cff9d">${F(T('zoneOpened'), { z: T('zones.' + D.ZONES[b.zone + 1].id)[0] })}</p>` : '';
    if (win && x.enr) { modal({ pause: 'boss', title: T('enrWin'), rc: '#ff2a2a', html: `<div class="rays"><img class="hero" src="${FX.creaIcon(b.shape, b.col, 160)}" alt=""></div><p><b>${bossName(b.id)}</b> · ${fmtTime(secs || 0)}</p>${x.relic ? `<p style="color:var(--gold)">${T('enrRelic')}</p>` : ''}${lootHtml(got)}`, buttons: [{ t: T('claim'), cls: 'gold' }] }); return; }
    if (win) modal({ title: T('bossWin'), rc: '#ffc23a', html: `<div class="rays"><img class="hero" src="${FX.creaIcon(b.shape, b.col, 160)}" alt=""></div><p><b>${bossName(b.id)}</b> · ${fmtTime(secs || 0)}${rec ? ` · <b style="color:var(--gold)">${T('newRec')}</b>` : ''}</p>${first ? `<p style="color:var(--gold)">${T('bossTrophy')}</p>` : ''}${nz}${lootHtml(got)}`,
      buttons: [...(PG.rewardedOk() ? [{ t: T('evDouble'), ad: true, fn: () => G.lootDouble(Object.assign({}, b.reward, { msec: 10 })) }] : []), { t: T('claim'), cls: 'gold' }], pause: 'boss' });
    else modal({ title: T('bossLose'), rc: '#ff3355', html: `<img class="hero" style="opacity:.6" src="${FX.creaIcon(b.shape, b.col, 160)}" alt=""><p>${bossName(b.id)}</p>${x.ko ? `<p style="color:#ff7a7a"><b>KO !</b> ${T('koBoss')}</p>` : ''}<p style="color:#5cff9d">${b.depth || b.enr ? T('enrLose') : T('bossKeep')}</p>`,
      buttons: [{ t: T('bossRetry'), cls: 'gold', fn: () => G.bossRetry() }, ...(canRevive ? [{ t: T('bossRevive'), ad: true, keep: true, fn: () => G.bossRevive() }] : []), { t: T('close'), cls: 'ghost' }], pause: 'boss' });
  }
  function depthEnd(n, got, secs) { modal({ title: F(T('depthWin'), { n }), rc: '#ff2a5a', html: `<p>${fmtTime(secs)} · ${T('depthRec')} ${S.rec.depth}</p>${lootHtml(got)}`, buttons: [{ t: F(T('depthNext'), { n: n + 1 }), cls: 'gold', fn: () => setTimeout(() => G.depthFight(), 300) }, { t: T('close'), cls: 'ghost' }], pause: 'depth' }); }
  function titan(n) { modal({ title: T('titanAwake'), rc: '#ff5ad2', html: `<div class="rays"><svg style="width:110px;height:110px;color:#ffd23a"><use href="#i-phoenix"/></svg></div><p style="font:900 18px var(--fh)">${T('titanN')[n - 1]}</p><p>${T('titanFx')[n - 1]}</p>`, buttons: [{ t: T('ok'), cls: 'gold' }], pause: 'rebirth' }); }
  function ending() { modal({ title: T('endT'), rc: '#ff2a5a', html: `<div class="rays"><svg style="width:110px;height:110px;color:#ff2a5a"><use href="#i-phoenix"/></svg></div><p>${T('endTxt')}</p>`, buttons: [{ t: T('endBtn'), cls: 'gold' }] }); }
  function loot(type, got, lootDef) {
    modal({ pause: 'event', title: T('evLoot'), rc: type === 'dragon' ? '#ff5ad2' : '#ffc23a', html: `<p>${T('ev.' + type)[0]}</p>${lootHtml(got)}`, buttons: [...(PG.rewardedOk() ? [{ t: T('evDouble'), ad: true, fn: () => G.lootDouble(lootDef) }] : []), { t: T('claim'), cls: 'gold' }] });
  }

  /* ---------- Récompenses ---------- */
  function evolve(c, st) { modal({ title: T('evolved'), rc: D.RARITY[c.rar].col, html: `<div class="rays"><img class="hero" src="${FX.creaIcon(c.shape, c.col, 160)}" alt="" style="transform:scale(${1 + st * 0.12})"></div><p style="font:900 18px var(--fh)">${creaName(c.id, st - 1)} → ${creaName(c.id, st)}</p><p>${T('evolvedTxt')}</p>`, buttons: [{ t: T('ok'), cls: 'gold' }] }); }
  function hatch(c, isNew, emb) {
    const rc = D.RARITY[c.rar].col;
    modal({
      title: isNew ? T('hatch') : T('dupe'), rc, pause: 'egg',
      html: `<div class="hatchEgg eggArt"></div>`,
      buttons: [{ t: T('ok'), cls: 'gold' }],
      onShow: w => {
        const acts = w.querySelector('.acts'); acts.style.visibility = 'hidden'; w.querySelector('h2').style.visibility = 'hidden';
        Snd.play('warn', 0.4, 1.4);
        setTimeout(() => {
          const e = w.querySelector('.hatchEgg'); if (!e) return;
          e.outerHTML = `<div class="rays"><img class="hero" src="${FX.creaIcon(c.shape, c.col, 160)}" alt=""></div><p style="font:900 18px var(--fh)">${creaName(c.id, 0)}</p>${isNew ? `<p style="font-size:13px">${T('role.' + c.role)} · ${T('fam.' + c.fam)}${K.inTeam(c.id) ? ' · ' + T('joinedTeam') : ''}</p>` : `<p>${ic('embers', 'ic')} +${fmt(emb || 0)}</p>`}<p style="font:900 12px var(--fn);color:${rc};letter-spacing:2px">${T('rar')[c.rar]}</p><p>${F(T('bonus.' + c.bonus), { v: (c.v * 100).toFixed(0) })}</p>`;
          acts.style.visibility = ''; w.querySelector('h2').style.visibility = '';
          Snd.play(c.rar >= 2 ? 'record' : 'level', 0.8); buzz(c.rar >= 2 ? [40, 30, 80] : 20); FX.flash(rc);
        }, 900);
      },
    });
  }
  function forged(a) { modal({ pause: 'forge', title: T('forged'), rc: '#ffc23a', html: `<div class="rays"><svg style="width:120px;height:120px;color:#ffc23a;filter:drop-shadow(0 0 20px #ffc23a)"><use href="#i-gem"/></svg></div><p style="font:900 18px var(--fh)">${T('art.' + a.id)[0]}</p><p>${T('art.' + a.id)[1]}</p>` }); }
  function chest(got, r, k) {
    modal({ pause: 'chest', title: T('chestOpen'), rc: '#ffc23a', html: `<div class="rays"><svg style="width:110px;height:110px"><use href="#i-chest"/></svg></div>${lootHtml(got)}`, buttons: [...(PG.rewardedOk() ? [{ t: T('chestAd'), ad: true, fn: () => G.chestDouble(r, k) }] : []), { t: T('claim'), cls: 'gold' }] });
  }
  function offline(gain, secs, big) {
    if (big) modal({ title: T('off24'), rc: '#ff5ad2', html: `<p>${T('off24Txt')}</p><div class="rays"><svg style="width:100px;height:100px"><use href="#i-chest"/></svg></div>`, buttons: [{ t: T('claim'), cls: 'pink', fn: () => G.return24() }] });
    const f = arguments[3] || {};
    if (gain > 0) modal({ pause: 'offline', title: T('offT'), html: `<p>${F(T('offTxt'), { t: fmtTime(secs) })}</p><div class="offList">
      <div>${ic('magma')}<span>${T('offMagma')}</span><b>+${fmt(gain + (f.dropMagma || 0))}</b></div>
      ${f.drops ? `<div>${ic('magma')}<span>${T('offDrops')}</span><b>${fmt(f.drops)}</b></div>` : ''}
      ${f.embers ? `<div>${ic('embers')}<span>${T('offFound')}</span><b>+${fmt(f.embers)}</b></div>` : ''}
      ${f.crystals ? `<div>${ic('crystals')}<span>${T('offFound')}</span><b>+${fmt(f.crystals)}</b></div>` : ''}
      ${f.eggs ? `<div>${ic('egg')}<span>${T('offEggs')}</span><b>${f.eggs}</b></div>` : ''}</div>`,
      buttons: [...(PG.rewardedOk() ? [{ t: T('offAd'), ad: true, keep: true, fn: () => G.offCollect(gain, true, f) }] : []), { t: T('offOk'), cls: 'gold', keep: true, fn: () => G.offCollect(gain, false, f) }] });
  }
  function achToast(list) { const [nm] = achName(list[0]); toast(`${ic('trophy')}<span>${F(T('achNew'), { n: nm })}${list.length > 1 ? ` <small style="color:var(--gold)">+${list.length - 1}</small>` : ''}</span>`, 'achT'); }

  /* ---------- Réglages ---------- */
  function moreSheet() {
    const it = [['soul', 'phoenix'], ['dex', 'skull'], ['ach', 'trophy']];
    modal({
      title: T('tabsS.more'),
      html: `<div class="more">${it.map(([k, i]) => `<button class="mItem" data-go="${k}">${ic(i)}<b>${T('tabs.' + k)}</b>${$('dot_' + k) && !$('dot_' + k).classList.contains('hidden') ? '<span class="dot"></span>' : ''}</button>`).join('')}
        <button class="mItem" data-go="set">${ic('gear')}<b>${T('settings')}</b></button></div>`,
      buttons: [{ t: T('close'), cls: 'ghost' }],
      onShow: w => w.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.go; closeModal(); if (k === 'set') settings(); else setTab(k); })),
    });
  }
  function settings() {
    modal({
      title: T('settings'), pause: 'menu',
      html: `<div class="vol"><span>${T('vol')}</span><input type="range" min="0" max="1" step="0.05" id="volS" value="${S.vol.s}"></div>
        <div class="vol"><span>${T('music')}</span><input type="range" min="0" max="1" step="0.05" id="volM" value="${S.vol.m}"></div>
        <div class="vol"><span>${T('mute')}</span><input type="checkbox" id="muteC" ${S.muted ? 'checked' : ''} style="width:22px;height:22px;accent-color:#ff7a1a"></div>
        <h3 style="font:900 13px var(--fh);margin:12px 0 6px;color:#ffcf9a">${T('save')}</h3>
        <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap"><button class="btn ghost" id="bExp">${T('export')}</button><button class="btn ghost" id="bImp">${T('import')}</button><button class="btn ghost" id="bRst" style="color:var(--red)">${T('reset')}</button></div>
        <textarea id="saveBox" class="hidden" spellcheck="false"></textarea><p id="saveMsg" style="font-size:13px;color:var(--dim)"></p><p style="font-size:12px;color:var(--dim);margin-top:10px">${T('credits')}</p>`,
      buttons: [{ t: T('close'), cls: 'ghost' }],
      onShow: w => {
        const sv = () => { S.vol.s = +w.querySelector('#volS').value; S.vol.m = +w.querySelector('#volM').value; Snd.setVol(S.vol.s, S.vol.m); save(); };
        w.querySelector('#volS').addEventListener('input', sv); w.querySelector('#volM').addEventListener('input', sv);
        w.querySelector('#volS').addEventListener('change', () => Snd.play('coin', 0.7));
        w.querySelector('#muteC').addEventListener('change', e => { S.muted = e.target.checked; Snd.setMuted(S.muted); save(); });
        const box = w.querySelector('#saveBox'), msg = w.querySelector('#saveMsg');
        w.querySelector('#bExp').addEventListener('click', () => { box.classList.remove('hidden'); box.value = exportSave(); box.select(); msg.textContent = T('exported'); });
        w.querySelector('#bImp').addEventListener('click', () => {
          if (box.classList.contains('hidden') || !box.value.trim()) { box.classList.remove('hidden'); box.value = ''; msg.textContent = T('importHint'); return; }
          if (importSave(box.value)) { msg.textContent = T('importOk'); FX.setZone(); dirty(); } else msg.textContent = T('importBad');
        });
        w.querySelector('#bRst').addEventListener('click', () => { closeModal(); modal({ title: T('resetT'), html: `<p>${T('resetTxt')}</p>`, buttons: [{ t: T('resetYes'), cls: '', fn: () => { S = fresh(); S.chestAt = now(); save(); FX.setZone(); dirty(); } }, { t: T('cancel'), cls: 'ghost' }] }); });
      },
    });
  }

  let dropHintDone = false;
  let bigT = 0;
  function bigBuy(id, l, kind) {
    const el = $('bigBuy'); clearTimeout(bigT);
    el.querySelector('small').textContent = kind === 'evo' ? T('bigEvo') : kind === 'new' ? T('bigNew') : kind === 'ms' ? T('bigMs') : T('bigBig');
    el.querySelector('b').textContent = toolName(id); el.querySelector('span').textContent = F(T('lv'), { n: l });
    el.classList.add('hidden'); void el.offsetWidth; el.classList.remove('hidden');
    bigT = setTimeout(() => el.classList.add('hidden'), 1800);
  }
  function dropCatas(k, x) {
    const t = T('dcat.' + k);
    toast(`<b style="color:#ff5a3a">${t[0]}</b> ${F(t[1], { t: x && typeof x === 'string' ? toolName(x) : '' })}${k === 'explosion' && x ? ' ' + Object.entries(x).filter(([, v]) => v >= 1).map(([r, v]) => `${ic(r, 'ic')}-${fmt(v)}`).join(' ') : ''}`, 'bad');
  }
  function majorEruption(death) {
    const el = $('major'); el.querySelector('b').textContent = T('majorT'); el.querySelector('span').textContent = death ? T('deathCause.drops') : T('majorTxt');
    el.classList.remove('hidden'); setTimeout(() => el.classList.add('hidden'), death ? 1400 : 2600);
  }
  /** Ruée à risque : proposition, puis paliers, cagnotte, chaleur et bouton ENCAISSER */
  function rush() {
    const r = G.rush, el = $('rush');
    if (!r) { el.classList.add('hidden'); el.innerHTML = ''; $('stage').classList.remove('rushOn'); document.body.classList.remove('rushOn'); return; }
    el.classList.remove('hidden'); el.className = 'ov ' + r.phase; $('stage').classList.toggle('rushOn', r.phase === 'on'); document.body.classList.toggle('rushOn', r.phase === 'on');
    if (r.phase === 'offer') el.innerHTML = `<button id="rushGo"><b>${T('rushT')}</b><span>${T(PG.isDesktop() ? 'rushOfferD' : 'rushOffer')}</span><i class="rt"><i></i></i></button>`;
    else el.innerHTML = `<div class="rh"><span class="rm"></span><span class="rn"></span><span class="rb"></span></div><div class="heat"><i></i><em>${T('heatL')}</em></div>
      <button id="rushCash"><b>${T('rushCash')}</b><span class="rcv"></span></button>` + (PG.rewardedOk() ? `<button class="adb" id="rushAd">${ic('video')}${T('rushAd')}</button>` : '');
    const on = (id, f) => { const e = $(id); if (e) e.addEventListener('pointerdown', ev => { ev.stopPropagation(); ev.preventDefault(); f(); }); };
    on('rushGo', G.rushStart); on('rushAd', G.rushAd); on('rushCash', G.rushCash);
    rushHud();
  }
  function rushHud() {
    const r = G.rush, el = $('rush'); if (!r) return;
    if (r.phase === 'offer') { const i = el.querySelector('.rt i'); if (i) i.style.width = Math.max(0, r.t / D.RUSH.offer * 100) + '%'; return; }
    const m = el.querySelector('.rm'); if (!m) return;
    const nx = D.RUSH.tiers[r.ti + 1];
    m.textContent = 'x' + r.mult; el.querySelector('.rn').textContent = nx ? F(T('rushNext'), { m: nx[1], t: Math.ceil(nx[0] - r.el) }) : T('rushMax');
    el.querySelector('.rb').textContent = '+' + fmt(r.bank); el.querySelector('.rcv').textContent = '+' + fmt(r.bank);
    const h = Math.min(100, r.heat); el.querySelector('.heat i').style.width = h + '%'; el.classList.toggle('hot', h > 70); el.classList.toggle('crit', h > 88);
    if (r.cooled) { const a = $('rushAd'); if (a) a.remove(); }
  }
  function rushEnd(o) {
    if (o.boom) toast(`${ic('magma')}<span><b>${T('rushBoom')}</b> ${F(T('rushLost'), { v: fmt(o.bank) })}</span>`, 'bad');
    else toast(`${ic('magma')}<span><b>${o.cashed ? T('rushCashed') : T('rushDone')}</b> +${fmt(o.bank)} · x${o.mult}${o.rec ? ' · <b style="color:var(--gold)">' + T('newRec') + '</b>' : ''}</span>`, 'gold');
  }
  /** Créature dangereuse : IGNORER ou COMBATTRE */
  function elite() {
    const e = G.elite, el = $('eliteB');
    if (!e) { el.classList.add('hidden'); el.innerHTML = ''; return; }
    const E = D.ELITES[e.fam];
    el.innerHTML = `<img src="${FX.creaIcon(E.shape, E.col, 96)}" alt=""><div class="et"><b>${T('eliteN.' + e.fam)}</b><span>${T('eliteTxt')}</span><i class="eb"><i></i></i></div>
      <div class="ea"><button class="btn ghost" id="eIgn">${T('eliteIgnore')}</button><button class="btn gold" id="eFight">${T('eliteFight')}</button></div>`;
    el.classList.remove('hidden');
    $('eIgn').addEventListener('pointerdown', ev => { ev.stopPropagation(); G.eliteIgnore(); });
    $('eFight').addEventListener('pointerdown', ev => { ev.stopPropagation(); G.eliteFight(); });
  }
  function eliteEnd(win, b, got, secs, byKo) {
    if (win) modal({ pause: 'boss', title: T('eliteWin'), rc: '#ffb000', html: `<div class="rays"><img class="hero" src="${FX.creaIcon(b.shape, b.col, 160)}" alt=""></div><p><b>${T('eliteN.' + b.fam)}</b> · ${fmtTime(secs)}</p>${lootHtml(got)}<p style="font-size:13px">${T('eliteCatch')}</p>`, buttons: [{ t: T('claim'), cls: 'gold' }] });
    else modal({ pause: 'boss', title: byKo ? 'KO !' : T('eliteFled'), rc: '#ff3355', html: `<img class="hero" style="opacity:.6" src="${FX.creaIcon(b.shape, b.col, 160)}" alt=""><p>${T('eliteFledTxt')}</p>`, buttons: [{ t: T('ok'), cls: 'ghost' }] });
  }
  function ko(why) {
    const el = $('koOv');
    if (!why) { el.classList.add('hidden'); return; }
    el.querySelector('span').textContent = F(T('koTxt'), { e: T('koWhy.' + why) || '' }); el.classList.remove('hidden');
  }
  function eruptEnd(got, n) { toast(`${ic('chest')}<span><b>${T('eruptEnd')}</b> ${F(T('eruptBombs'), { n })} · ${rewardTxt(got)}</span>`, 'gold'); rewardFx(got); }
  function onbDone(c) {
    modal({ title: T('onb.doneT'), rc: '#ffd23a', html: `<div class="rays"><img src="${FX.creaIcon(c.shape, c.col, 128)}" alt="" style="width:110px;height:110px"></div><p>${T('onb.doneTxt')}</p>`, buttons: [{ t: T('onb.doneBtn'), cls: 'gold' }] });
    document.body.classList.remove('onb'); build2();
  }
  function build2() { last.tools = ''; dirtyF = true; }
  function master(got) { modal({ pause: 'event', title: T('masterT'), rc: '#ffd23a', html: `<div class="rays"><svg style="width:110px;height:110px"><use href="#i-chest"/></svg></div><p>${T('masterTxt')}</p>${lootHtml(got)}`, buttons: [{ t: T('claim'), cls: 'gold' }] }); }
  function death(why) {
    const [k, mid] = why.split(':');
    $('dTitle').textContent = T('death');
    $('dCause').textContent = F(T('deathCause.' + k), { m: mid ? T('mon.' + mid) : '' });
    $('dStats').textContent = F(T('deathStats'), { l: S.pl.lv, k: fmt(S.cnt.kills), d: S.cnt.deaths });
    const dr = k === 'drops'; $('dRes').textContent = T(dr ? 'respawnDrops' : 'respawn'); $('dRes').className = dr ? 'btn ghost' : 'btn'; $('dAd').innerHTML = `${ic('video')}${T(dr ? 'reviveDrops' : 'reviveAd')}`; $('dAd').classList.toggle('hidden', !PG.rewardedOk());
    $('death').classList.remove('hidden');
  }
  const closeDeath = () => $('death').classList.add('hidden');
  function levelUp(n) {
    toast(`${ic('star')} ${F(T('levelUpTxt'), { n })}`, 'gold');
    const pl = $('player'); pl.classList.remove('lvup'); void pl.offsetWidth; pl.classList.add('lvup');
  }
  function dirty() { dirtyF = true; Object.keys(last).forEach(k => { last[k] = ''; }); achHtmlKey = ''; }
  return { titan, depthEnd, ending, elite, eliteEnd, ko, eruptEnd, rush, rushEnd, evolve, onbDone, bigBuy, dropCatas, majorEruption, master, death, closeDeath, levelUp, build, update, toast, rewardFx, rewardTxt, modal, closeModal, eventBanner, catastrophe, closeCatas, bossStart, bossEnd, loot, hatch, forged, chest, offline, achToast, dirty, setTab, get tab() { return tab; } };
})();
/* Raccourci utilisé par la couche Playgama */
const toast = (m, k) => UI.toast(m, k);

'use strict';
/* =========================================================
   ÉTAT DU JEU + SAUVEGARDE (bridge.storage, Playgama 3.2.1)
   ========================================================= */
const SAVE_KEY = 'mr3_save';
const now = () => Date.now();
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rnd = (a, b) => a + Math.random() * (b - a);

/** État neuf. Les champs « run » repartent à zéro à chaque renaissance. */
function freshRun() {
  return {
    magma: 0, runEarn: 0, runBoss: {}, tools: Object.fromEntries(D.TOOLS.map(t => [t.id, 0])), zonesOpen: 1, zone: 0,
  };
}
function fresh() {
  return Object.assign(freshRun(), {
    v: 3, embers: 0, obsidian: 0, crystals: 0, runes: 0, souls: 0, soulsLife: 0, prestiges: 0,
    crea: {}, team: [], bossDmg: {}, depth: 0, seen: {}, frag: {}, collClaim: {}, eggAdAt: 0, art: [], talents: Object.fromEntries(D.TALENTS.map(t => [t.id, 0])),
    bossWin: {}, bossAt: {}, inst: 0, ventAt: 0, speedUntil: 0, evNext: 45,
    chestAt: 0, dailyLast: '', streak: 0, dayIdx: 0,
    mainQ: 0, mainP: 0, dq: null, wq: null,
    cnt: { rocks: 0, dropsOk: 0, dropsLost: 0, kills: 0, deaths: 0, clicks: 0, crits: 0, eggs: 0, clvl: 0, bosses: 0, vents: 0, events: 0, chests: 0, bubbles: 0, levels: 0, earnAll: 0, zevents: 0, play: 0, catas: 0, dragon: 0, bestCombo: 0, talents: 0, artifacts: 0 },
    pl: { lv: 1, xp: 0, hp: D.PLAYER.hp }, dex: {}, zk: {},
    danger: 0, guard: { coll: 0, pump: 0, drone: 0 }, fireUntil: 0, masterUntil: 0, off: {}, perfectT: 0,
    ach: {}, last: now(), first: now(), vol: { s: 0.8, m: 0.45 }, muted: false, rec: {}, titans: 0, press: 0, enr: {}, incub: [], tut: 0, onb: 0, onbDrop: 0,
  });
}
let S = fresh();

/* ---------- Format des nombres ---------- */
const SUF = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
function fmt(n) {
  if (!isFinite(n)) return '∞';
  if (n < 0) return '-' + fmt(-n);
  if (n < 10) return (Math.round(n * 10) / 10).toString().replace('.', LANG === 'fr' ? ',' : '.');
  if (n < 1000) return Math.floor(n).toString();
  let e = Math.floor(Math.log10(n) / 3);
  let suf;
  if (e < SUF.length) suf = SUF[e];
  else { const k = e - SUF.length; suf = String.fromCharCode(97 + Math.floor(k / 26)) + String.fromCharCode(97 + (k % 26)); }
  const v = n / Math.pow(1000, e);
  const s = v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2);
  return (LANG === 'fr' ? s.replace('.', ',') : s) + suf;
}
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h ? `${h}h${String(m).padStart(2, '0')}` : m ? `${m}:${String(s).padStart(2, '0')}` : `${s}s`;
}
const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const weekKey = (d = new Date()) => { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate()); const dn = (t.getDay() + 6) % 7; t.setDate(t.getDate() - dn); return dayKey(t); };
const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

/* ---------- Sauvegarde ---------- */
let saveT = 0;
function save() { S.last = now(); try { PG.store.set(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
function loadSave(str) {
  try {
    const o = JSON.parse(str); if (!o || o.v !== 3) return false;
    const f = fresh();
    S = Object.assign(f, o);
    S.tools = Object.assign(f.tools, o.tools); S.talents = Object.assign(f.talents, o.talents); S.cnt = Object.assign(f.cnt, o.cnt);
    if (!('onb' in o)) S.onb = (o.cnt && o.cnt.clicks > 30) || (o.tools && o.tools.pickB > 0) ? 4 : 0;   // anciennes parties : découverte déjà faite
    if (!o.runBoss) S.runBoss = Object.assign({}, o.bossWin || {});
    K.migrate(); S.danger = 0; S.inst = 0; S.fireUntil = 0; S.off = {};
    S.vol = Object.assign(f.vol, o.vol); S.pl = Object.assign(f.pl, o.pl); S.guard = Object.assign(f.guard, o.guard);
    return true;
  } catch (e) { return false; }
}
const exportSave = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function importSave(txt) { try { const s = decodeURIComponent(escape(atob(txt.trim()))); if (!loadSave(s)) return false; save(); return true; } catch (e) { return false; } }

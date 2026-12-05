'use strict';
/* =========================================================
   MAGMA RIFT — DONNÉES DU JEU (équivalent JSON)
   Tout l'équilibrage économique est regroupé ici.
   ========================================================= */
const D = {};

/* ---------- 6 ressources ---------- */
// magma : monnaie principale (outils, zones) · embers (braises) : niveaux des créatures
// obsidian + runes : forge des artefacts · crystals : œufs de créatures · souls (âmes) : talents (prestige)
D.RES = ['magma', 'embers', 'obsidian', 'crystals', 'runes', 'souls'];
D.RES_COL = { magma: '#ff7a1a', embers: '#ffb347', obsidian: '#b48cff', crystals: '#3ff0ff', runes: '#5cff9d', souls: '#ff5ad2' };

/* ---------- Couche 2 : outils ---------- */
// mps = magma/s par niveau · click = puissance de clic par niveau · paliers : production x2
D.TOOLS = [
  { id: 'pickB', base: 15, mps: 0.5, click: 0.25, icon: 'pick', col: '#c9b8a8' },
  { id: 'pickO', base: 300, mps: 4, click: 1, icon: 'drill', col: '#b48cff' },
  { id: 'drillM', base: 5000, mps: 28, click: 0, icon: 'pump', col: '#ff7a1a' },
  { id: 'drillI', base: 80000, mps: 190, click: 0, icon: 'refinery', col: '#ff3d00' },
  { id: 'extract', base: 1.35e6, mps: 1300, click: 0, icon: 'drill', col: '#ffc23a' },
  { id: 'titan', base: 2.5e7, mps: 9000, click: 0, icon: 'gem', col: '#3ff0ff' },
];
// coût en deux temps : ×1,15 par niveau jusqu'au niveau 10, puis ×1,35
D.COST_EARLY = 1.15; D.COST_LATE = 1.35; D.COST_SWITCH = 10;
D.costSum = (base, l, n) => {
  const a = D.COST_EARLY, b = D.COST_LATE, k = D.COST_SWITCH, end = l + n; let s = 0;
  const e0 = l, e1 = Math.min(end, k); if (e1 > e0) s += base * (Math.pow(a, e1) - Math.pow(a, e0)) / (a - 1);
  const l0 = Math.max(l, k); if (end > l0) s += base * Math.pow(a, k) * (Math.pow(b, end - k) - Math.pow(b, l0 - k)) / (b - 1);
  return s;
};
D.MILESTONES = [10, 25, 50, 75, 100, 150, 200, 300];
D.TOOL_EVO = [25, 100, 200];         // évolution visuelle des bâtiments
D.toolTier = l => D.TOOL_EVO.filter(v => l >= v).length;
/* ---------- Roches à frapper (le clic rapporte du magma) ---------- */
// hp = frappes nécessaires · gain = max(min, production × sec) · roche spéciale 1 fois sur 12
D.ROCK = { hp: z => 4 + Math.floor(z / 2), tutHp: 3, perTap: 0.12, forceK: 0.1, min: 5, special: 1 / 12, goldX: 10 };   // chaque frappe vaut ~12 % de la production/s
D.CLICK_FROM_MPS = 0.02;          // chaque clic vaut aussi 3 % de la production/s

/* ---------- Couche 3 : créatures du magma (collection) ---------- */
// rar : 0 commune, 1 rare, 2 épique, 3 légendaire · bonus par niveau
D.RARITY = [
  { w: 60, col: '#c9c1b8' }, { w: 27, col: '#3fa0ff' }, { w: 10, col: '#c05cff' }, { w: 3, col: '#ffb000' }, { w: 0, col: '#ff3d6a' },
];
// 6 familles : forme du dessin + synergie (2 et 4 membres dans l'équipe)
D.FAMILIES = {
  sala: { shape: 'salamander', col: '#ff8a2a' }, golem: { shape: 'golem', col: '#ff6a00' }, worm: { shape: 'worm', col: '#ffaa00' },
  bird: { shape: 'bat', col: '#e0503a' }, dragon: { shape: 'dragon', col: '#ff2a00' }, spirit: { shape: 'priest', col: '#ff5ad2' },
};
// 5 rôles : Collecteur (gouttes), Frappeur (roches, boss), Producteur (production), Chasseur (monstres, œufs), Soutien (hors ligne, coffres, braises)
D.ROLES = ['coll', 'frap', 'prod', 'chas', 'sout'];
// [id, famille, rareté 0-4, rôle, zone, source, couleur] · source : w sauvage + œufs · b récompense de boss · f fragments de boss · v évènement · t 4e Titan
D.CREATURES = [
  ['sala', 'sala', 0, 'coll', 0, 'w', '#ff8a2a'], ['lezard', 'sala', 0, 'coll', 0, 'w', '#c9a090'], ['triton', 'sala', 0, 'prod', 0, 'w', '#ff6a3a'], ['gecko', 'sala', 0, 'frap', 1, 'w', '#ffe04a'],
  ['iguane', 'sala', 1, 'chas', 1, 'w', '#ff3355'], ['basilic', 'sala', 1, 'sout', 2, 'w', '#ffb347'], ['reine', 'sala', 2, 'coll', 1, 'b1', '#ff4a8a'],
  ['caillou', 'golem', 0, 'prod', 0, 'w', '#a08070'], ['scories', 'golem', 0, 'prod', 0, 'w', '#8a6a5a'], ['basalte', 'golem', 0, 'frap', 1, 'w', '#6a5a5a'], ['ponce', 'golem', 0, 'sout', 1, 'w', '#d8c8b8'],
  ['gcristal', 'golem', 1, 'prod', 2, 'w', '#3ff0ff'], ['gardien', 'golem', 1, 'frap', 3, 'w', '#ff7a1a'], ['gobsi', 'golem', 2, 'prod', 3, 'w', '#b48cff'], ['cbasalte', 'golem', 3, 'prod', 2, 'f2', '#ffd23a'],
  ['larve', 'worm', 0, 'chas', 0, 'w', '#ff9a4a'], ['vscories', 'worm', 0, 'prod', 1, 'w', '#a07050'], ['millep', 'worm', 0, 'frap', 1, 'w', '#ff5a1a'], ['vsoufre', 'worm', 0, 'sout', 2, 'w', '#d8e04a'],
  ['anguille', 'worm', 1, 'chas', 2, 'w', '#5ab0ff'], ['tunnelier', 'worm', 1, 'prod', 3, 'w', '#c07a3a'], ['vprof', 'worm', 2, 'chas', 3, 'b3', '#ff6a00'], ['hydre', 'worm', 3, 'frap', 4, 'f4', '#ff2a2a'],
  ['moineau', 'bird', 0, 'coll', 0, 'w', '#c8a8a0'], ['chauve', 'bird', 0, 'chas', 1, 'w', '#e0503a'], ['corbeau', 'bird', 0, 'sout', 2, 'w', '#6a6a8a'], ['colibri', 'bird', 0, 'coll', 2, 'w', '#5cff9d'],
  ['aigle', 'bird', 1, 'frap', 3, 'w', '#ffc23a'], ['hibou', 'bird', 1, 'sout', 4, 'w', '#c09060'], ['griffon', 'bird', 2, 'frap', 4, 'w', '#ffb000'], ['phenix', 'bird', 3, 'sout', 5, 'f5', '#ff3df0'],
  ['dragonnet', 'dragon', 0, 'frap', 2, 'w', '#ff5a3a'], ['wyverne', 'dragon', 1, 'frap', 4, 'w', '#ff7a5a'], ['drake', 'dragon', 1, 'prod', 4, 'w', '#8a7a6a'], ['serpent', 'dragon', 1, 'chas', 3, 'v', '#7ad0ff'],
  ['dforge', 'dragon', 2, 'frap', 6, 'b6', '#c0c0d0'], ['dcristal', 'dragon', 2, 'sout', 5, 'w', '#9af4ff'], ['dprim', 'dragon', 3, 'frap', 7, 'f7', '#ff2a00'],
  ['follet', 'spirit', 0, 'sout', 0, 'w', '#9affe0'], ['fantome', 'spirit', 0, 'coll', 1, 'w', '#c8c8d8'], ['lanterne', 'spirit', 0, 'prod', 3, 'w', '#ffd23a'], ['flamme', 'spirit', 0, 'sout', 4, 'w', '#5a9aff'],
  ['djinn', 'spirit', 1, 'prod', 5, 'w', '#c05cff'], ['esprit', 'spirit', 1, 'sout', 6, 'w', '#ff7a3a'], ['ifrit', 'spirit', 2, 'frap', 6, 'w', '#ff3d00'], ['gforgeron', 'golem', 2, 'sout', 6, 'w', '#ffb347'],
  ['oracle', 'spirit', 2, 'sout', 7, 'w', '#ff9ae6'], ['titanE', 'spirit', 3, 'prod', 7, 't', '#ffd23a'], ['jumeaux', 'dragon', 4, 'frap', 7, 'bw0', '#ff3d6a'], ['gardienR', 'spirit', 4, 'sout', 7, 'bw1', '#ff2a5a'],
].map(([id, fam, rar, role, zone, src, col]) => ({ id, fam, rar, role, zone, src, col, shape: rar >= 3 && fam === 'spirit' ? 'titan' : D.FAMILIES[fam].shape }));
D.CREA_BY = Object.fromEntries(D.CREATURES.map(c => [c.id, c]));
D.CREA_MAX = 60; D.EVO_LV = [20, 50]; D.EVO_MULT = [1, 1.6, 2.5];
D.CREA_BASE = [0.05, 0.10, 0.18, 0.30, 0.50];        // bonus de base par rareté (5 / 10 / 18 / 30 / 50 %)
D.evo = l => (l >= D.EVO_LV[1] ? 2 : l >= D.EVO_LV[0] ? 1 : 0);
D.creaVal = (c, l) => D.CREA_BASE[c.rar] * (1 + 0.08 * (l - 1)) * D.EVO_MULT[D.evo(l)];
D.creaUpCost = l => Math.ceil(10 * Math.pow(1.18, l));
D.DUPE_EMBERS = [20, 60, 200, 600, 2000];            // un doublon rapporte des braises, jamais rien d'inutile
D.TEAM_MAX = 4; D.FRAG_NEED = 3;
D.SYN = { sala: [0.15, 0.5], golem: [0.2, 0.5], worm: [0.25, 0.6], bird: [3, 1], dragon: [0.2, 1], spirit: [0.2, 4] };
// œufs : coût en cristaux et poids des raretés [commune, rare, épique, légendaire (fragment)]
D.EGGS = [
  { id: 'common', cost: 50, w: [80, 18, 2, 0], col: '#c9c1b8' }, { id: 'rare', cost: 150, w: [0, 75, 22, 3], col: '#3fa0ff' },
  { id: 'epic', cost: 400, w: [0, 0, 85, 15], col: '#c05cff' }, { id: 'legend', cost: 1000, w: [0, 0, 40, 60], col: '#ffb000' },
];
D.EGG_COST = 50;
D.INCUB = { time: 15 * 60e3, slots: 2, fail: 0.2, consol: 60 };
D.EGG_AD_CD = 15 * 60e3;               // œuf gratuit (pub) toutes les 15 min
// collection : vue 1 point, possédée 2, forme finale 3 → 150 points · paliers 25/50/75/100 %
D.COLL_TIERS = [{ p: 0.25, prod: 0.1, crystals: 100 }, { p: 0.5, prod: 0.25, crystals: 300 }, { p: 0.75, prod: 0.5, crystals: 800 }, { p: 1, prod: 1, crystals: 2000 }];

/* ---------- Couche 4 : exploration (8 zones) ---------- */
D.ZONES = [
  { id: 'crater', cost: 0, res: 'embers', sky: ['#14040a', '#5a1306'], hill: ['#1c0806', '#2c0d08', '#3d130a'], lava: '#ff5a1a', glow: '255,90,20', inst: 1, ev: 'geyser', boss: 'golem' },
  { id: 'forest', cost: 2.5e4, res: 'embers', sky: ['#0d0504', '#3a1a0a'], hill: ['#140a06', '#1f1009', '#2b160c'], lava: '#ff8a2a', glow: '255,140,40', inst: 1.1, ev: 'cinders', boss: 'salamander' },
  { id: 'canyon', cost: 6e5, res: 'obsidian', sky: ['#1a0604', '#7a2208'], hill: ['#2a0a06', '#3d1008', '#55180a'], lava: '#ff3d00', glow: '255,70,0', inst: 1.2, ev: 'flow', boss: 'golem' },
  { id: 'cave', cost: 1.5e7, res: 'crystals', sky: ['#04040e', '#102a3a'], hill: ['#0a0e18', '#0f1824', '#152230'], lava: '#3ff0ff', glow: '63,240,255', inst: 1.3, ev: 'echo', boss: 'worm' },
  { id: 'forge', cost: 4e8, res: 'runes', sky: ['#0e0806', '#4a2a0a'], hill: ['#1a1208', '#261a0c', '#332210'], lava: '#ffc23a', glow: '255,194,58', inst: 1.4, ev: 'anvil', boss: 'kraken' },
  { id: 'temple', cost: 1.2e10, res: 'runes', sky: ['#0a0a0c', '#3a3434'], hill: ['#121012', '#1c1a1c', '#2a2628'], lava: '#ff5ad2', glow: '255,90,210', inst: 1.5, ev: 'ritual', boss: 'bat' },
  { id: 'isle', cost: 4e11, res: 'obsidian', sky: ['#02040a', '#0a1a3a'], hill: ['#05070e', '#0a0d18', '#101426'], lava: '#b48cff', glow: '180,140,255', inst: 1.7, ev: 'tide', boss: 'titan' },
  { id: 'rift', cost: 1.5e13, res: 'crystals', sky: ['#000000', '#2a0016'], hill: ['#0a0006', '#14000c', '#200012'], lava: '#ff2a5a', glow: '255,42,90', inst: 2, ev: 'void', boss: 'dragon' },
];
D.ZONE_COST_K = 4800;                   // calibré sur un joueur attentif (bot) : boss 1 vers 10 min, zone 2 vers 20 min, boss 2 vers 25 min
D.ZONES.forEach(z => { z.cost *= D.ZONE_COST_K; });
D.ZONE_MULT = 1.35;                    // production x1,35 par zone débloquée

/* ---------- Boss (8 de zone + 2 mondiaux) ---------- */
D.BOSS_TIME = 75;                      // secondes de combat
// combat : 5 cœurs, 3 couloirs, attaques annoncées 1 s avant, point faible x3 après chaque attaque, phases à 60 % et 25 %
D.BOSS = { hearts: 5, warn: [1.05, 0.95, 0.85], every: [2.4, 1.9, 1.5], weakDur: 1.8, weakR: 46, weakX: 3, shieldK: 0.15, tapK: 0.25, passK: 1, keep: 0.5, laneBand: 0.8 };
// attaques par boss et par phase : 0 Gardien · 1 Reine Salamandre · 2 Golem (bouclier) · 3 Ver · 4-7 mélange · 8 Jumeaux · 9 Cœur du Rift
D.BOSS_PAT = [
  [['slam'], ['slam', 'double'], ['wave', 'double']],
  [['balls'], ['balls', 'eggs'], ['balls', 'eggs', 'slam']],
  [['slam'], ['slam', 'weakmove'], ['roll', 'weakmove']],
  [['burrow'], ['burrow2'], ['collapse', 'burrow2']],
  [['slam', 'balls'], ['double', 'roll', 'eggs'], ['wave', 'collapse', 'balls']],
  [['balls', 'burrow'], ['roll', 'balls', 'eggs'], ['collapse', 'double', 'balls']],
  [['double', 'roll'], ['wave', 'balls'], ['collapse', 'wave', 'eggs']],
  [['wave', 'balls'], ['roll', 'collapse', 'eggs'], ['collapse', 'wave', 'balls', 'double']],
  [['double', 'eggs'], ['roll', 'balls', 'eggs'], ['wave', 'collapse', 'double']],
  [['balls', 'eggs', 'slam'], ['collapse', 'roll', 'eggs'], ['collapse', 'wave', 'balls', 'burrow2']],
];
D.BOSS_CD = 10 * 60e3;                 // revanche toutes les 10 min
D.BOSSES = [
  ...D.ZONES.map((z, i) => ({ id: 'b' + i, zone: i, hp: Math.max(3000, (D.ZONES[i + 1] ? D.ZONES[i + 1].cost : z.cost * 30) * 0.065), shape: z.boss, col: z.lava, reward: { obsidian: 12 * (i + 1), runes: 6 * (i + 1), crystals: 25 + 10 * i } })),
  { id: 'w0', zone: -1, after: 3, hp: 1.3e12, shape: 'dragon', col: '#ff2a00', world: true, reward: { obsidian: 300, runes: 150, crystals: 300, souls: 5 } },
  { id: 'w1', zone: -1, after: 7, hp: 2.5e17, shape: 'priest', col: '#ff2a5a', world: true, final: true, reward: { obsidian: 2000, runes: 1000, crystals: 1500, souls: 25 } },
];
D.BOSS_TROPHY = 0.08;                 // +15 % de production par boss vaincu (1re victoire)

/* ---------- Couche 6 : artefacts légendaires (forge) ---------- */
D.ARTIFACTS = [
  { id: 'phoenix', k: 'offline', v: 0.5 }, { id: 'crown', k: 'prod', v: 0.5 }, { id: 'eye', k: 'critC', v: 0.05 },
  { id: 'hammer', k: 'click', v: 1 }, { id: 'hourglass', k: 'evDur', v: 0.5 }, { id: 'scale', k: 'critD', v: 1 },
  { id: 'lantern', k: 'drop', v: 0.5 }, { id: 'seal', k: 'inst', v: 0.3 }, { id: 'chalice', k: 'chest', v: 1 },
  { id: 'horn', k: 'boss', v: 1 }, { id: 'feather', k: 'combo', v: 1 }, { id: 'rune', k: 'souls', v: 0.25 },
  { id: 'key', k: 'cost', v: 0.1 },
];
D.forgeCost = n => ({ obsidian: 40 * (n + 1), runes: 15 * (n + 1) });

/* ---------- Couche 5 : prestige (Renaissance Volcanique) ---------- */
D.PRES_MIN = 1e8;                      // magma gagné dans la partie pour 1 âme
D.soulsFor = m => (m < D.PRES_MIN ? 0 : Math.floor(Math.pow(m / D.PRES_MIN, 0.5)));
D.SOUL_PROD = 0.1;                     // +10 % de production par âme gagnée (à vie)
D.RANKS = [1, 3, 6, 10, 15];           // 5 rangs de prestige (nombre de renaissances)
D.TALENTS = [
  { id: 'speed', max: 10, v: 0.15 },   // +15 % production
  { id: 'crit', max: 10, v: 0.01 },    // +1 % chance, +20 % dégâts critiques
  { id: 'luck', max: 10, v: 0.08 },    // meilleurs œufs, +8 % butin
  { id: 'disc', max: 10, v: 0.06 },    // évènements plus fréquents, +10 % ressources de zone
  { id: 'off', max: 10, v: 1 },        // +1 h hors ligne, +5 % d'efficacité
];
D.talentCost = l => Math.ceil(Math.pow(1.7, l));

/* ---------- Évènements aléatoires ---------- */
D.EVENTS = {
  eruption: { w: 0, dur: 30, col: '#ff3d00' },    // remplacée par la Ruée magmatique
  ash: { w: 30, dur: 30, col: '#9a9aa8' },        // x3 critiques
  meteor: { w: 22, dur: 14, col: '#ffc23a' },     // gros butin à toucher
  dragon: { w: 8, dur: 11, col: '#ff5ad2' },      // rare, 5 touches
};
D.EV_MIN = 150; D.EV_MAX = 260;
// Ruée : proposée toutes les 2 à 3 min, 10 s pour accepter, 25 s · la Chaleur ne monte qu'en frappant
// Ruée à risque : paliers [secondes, multiplicateur] ; la chaleur monte de plus en plus vite ; frapper chauffe, attraper refroidit
D.RUSH = { min: 120, max: 180, first: 240, offer: 10, maxDur: 58, dropEvery: 0.35, tiers: [[0, 3], [10, 5], [20, 8], [30, 12], [40, 20]],
  heatBase: 1.0, heatAcc: 0.055, heatTap: 0.22, heatCatch: 2.5, adCool: 35 };
// Pression volcanique : monte en Ruée, en combat, pendant les évènements → éruption (pluie de magma, monstres rares, butin)
D.PRESS = { rush: 1.1, fight: 0.45, ev: 0.25, decay: 0.1, boom: 25, kill: 1.5, dropEvery: 0.45, bombMin: 1.8, bombMax: 2.8, bombG: 0.11 };
D.HEARTS = 5; D.HEART_REGEN = 40; D.KO_TIME = 3;
// Créatures dangereuses (élites)
D.ELITE = { first: 420, min: 240, max: 360, minPlay: 360, offer: 15, hpSec: 90, time: 50, catch: 0.3 };
D.ELITES = {
  dragon: { shape: 'dragon', col: '#ff3a1a', pat: 5 }, worm: { shape: 'worm', col: '#ff9a00', pat: 3 }, golem: { shape: 'golem', col: '#c04a2a', pat: 2 },
  sala: { shape: 'salamander', col: '#ff2a6a', pat: 1 }, bird: { shape: 'bat', col: '#ffb000', pat: 6 }, spirit: { shape: 'priest', col: '#c05cff', pat: 4 },
};
// Boss enragés : PV x2, attaques 35 % plus rapides, récompenses x3, une relique unique (+5 % de production) par boss
D.ENR = { hp: 2, speed: 0.65, mult: 3, relic: 0.05 };                    // secondes entre deux évènements
D.WORLD_EVENTS = ['bloodmoon', 'lavatide', 'starfall'];   // 3 évènements mondiaux (rotation quotidienne)

/* ---------- Rétention ---------- */
D.CHEST_EVERY = 3 * 3600e3;            // coffre gratuit toutes les 3 h
D.BUBBLE_MIN = 11; D.BUBBLE_MAX = 19;  // bulle de magma : quelque chose toutes les 10–20 s
D.OFF_BASE_H = 4; D.OFF_EFF = 0.5;
D.SPEED_AD = 5 * 60e3;                 // pub : production x2 pendant 5 min
// Calendrier de 30 jours (récompenses spectaculaires les jours 1, 2, 3, 7, 14, 30)
D.DAILY = Array.from({ length: 30 }, (_, i) => {
  const d = i + 1;
  if (d === 1) return { crystals: 30, big: 1 };
  if (d === 2) return { crystals: 40, embers: 60, big: 1 };
  if (d === 3) return { egg: 1, crystals: 30, big: 1 };
  if (d === 7) return { egg: 2, crystals: 150, embers: 200, big: 2 };
  if (d === 14) return { egg: 3, crystals: 300, obsidian: 80, runes: 40, big: 2 };
  if (d === 21) return { egg: 2, crystals: 400, embers: 600, big: 3 };
  if (d === 30) return { egg: 3, artifact: 1, souls: 10, crystals: 500, big: 3 };
  return d % 2 ? { crystals: 15 + d * 3 } : { embers: 30 + d * 6, msec: 300 };
});
D.RETURN_24H = { crystals: 60, egg: 1, msec: 900 };

/* ---------- Quêtes : 30 principales + 12 quotidiennes + 8 hebdomadaires = 50 ---------- */
// r : récompense (crystals, embers, souls, obsidian, runes, magma = fixe, msec = secondes de production)
D.MAIN = [
  // 30 premières minutes : pioche (1 min) · créature (2 min) · Ruée (5 min) · boss 1 (10 min) · créature rare (15 min) · zone 2 (20 min) · boss 2 (25 min) · Titan (30 min)
  { t: 'clicks', n: 15, r: { magma: 40 } }, { t: 'tool', id: 'pickB', n: 3, r: { magma: 60 } }, { t: 'drop', n: 3, r: { crystals: 15 } },
  { t: 'tool', id: 'pickO', n: 1, r: { crystals: 40 } }, { t: 'egg', n: 1, r: { embers: 40 } }, { t: 'event', n: 1, r: { crystals: 25 } },
  { t: 'tool', id: 'pickB', n: 10, r: { msec: 60 } }, { t: 'boss', n: 1, r: { egg: 1, crystals: 30 } }, { t: 'tool', id: 'drillM', n: 1, r: { crystals: 30 } },
  { t: 'clvl', n: 3, r: { msec: 120 } }, { t: 'zone', n: 2, r: { crystals: 40 } }, { t: 'kill', n: 3, r: { embers: 80 } },
  { t: 'boss', n: 1, r: { crystals: 60, obsidian: 10 } }, { t: 'prestige', n: 1, r: { crystals: 150 } },
  { t: 'combo', n: 25, r: { crystals: 20 } }, { t: 'tool', id: 'drillI', n: 1, r: { crystals: 30 } }, { t: 'event', n: 3, r: { embers: 120 } }, { t: 'zone', n: 3, r: { crystals: 60 } },
  { t: 'egg', n: 5, r: { msec: 600 } }, { t: 'tool', id: 'pickO', n: 25, r: { crystals: 60 } }, { t: 'tool', id: 'extract', n: 1, r: { embers: 200 } },
  { t: 'boss', n: 3, r: { crystals: 80, obsidian: 20 } }, { t: 'artifact', n: 1, r: { msec: 900 } }, { t: 'zone', n: 4, r: { crystals: 100 } },
  { t: 'combo', n: 75, r: { embers: 250 } }, { t: 'tool', id: 'titan', n: 1, r: { crystals: 150 } }, { t: 'prestige', n: 2, r: { crystals: 200 } },
  { t: 'talent', n: 3, r: { embers: 300 } }, { t: 'zone', n: 6, r: { crystals: 250, runes: 40 } }, { t: 'boss', n: 10, r: { souls: 10 } },
];
D.DAILY_Q = [
  { t: 'clicks', n: 400, r: { crystals: 15 } }, { t: 'earnT', n: 900, r: { crystals: 15 } }, { t: 'event', n: 2, r: { embers: 60 } },
  { t: 'egg', n: 2, r: { embers: 50 } }, { t: 'boss', n: 1, r: { crystals: 25 } }, { t: 'combo', n: 40, r: { crystals: 15 } },
  { t: 'chest', n: 1, r: { embers: 50 } }, { t: 'kill', n: 8, r: { crystals: 15, embers: 30 } }, { t: 'levels', n: 25, r: { crystals: 20 } },
  { t: 'crit', n: 60, r: { embers: 60 } }, { t: 'zevent', n: 2, r: { crystals: 20 } }, { t: 'play', n: 600, r: { crystals: 25 } },
];
D.WEEKLY_Q = [
  { t: 'clicks', n: 6000, r: { crystals: 120, souls: 2 } }, { t: 'egg', n: 10, r: { embers: 400 } }, { t: 'boss', n: 6, r: { obsidian: 80, runes: 40 } },
  { t: 'kill', n: 80, r: { crystals: 150, runes: 20 } }, { t: 'chest', n: 7, r: { crystals: 120, embers: 200 } }, { t: 'combo', n: 100, r: { souls: 3 } },
  { t: 'crit', n: 800, r: { obsidian: 60, crystals: 80 } }, { t: 'prestige', n: 1, r: { souls: 5 } },
];

/* ---------- 100 succès (+1 % de production chacun, certains cachés) ---------- */
D.ACH = (() => {
  const A = [], add = (cat, key, n, hid) => A.push({ id: cat + '_' + (key ? key + '_' : '') + n, cat, key, n, hid: !!hid });
  [10, 100, 500, 1e3, 5e3, 1e4, 5e4].forEach(n => add('clicks', '', n)); add('clicks', '', 1e5, 1);                 // 8
  [100, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 1e10, 1e12, 1e15].forEach(n => add('earn', '', n)); add('earn', '', 1e18, 1);   // 12
  D.TOOLS.forEach(t => [1, 10, 25, 50, 100].forEach(n => add('tool', t.id, n)));                                   // 30
  D.CREATURES.filter(c => c.rar >= 3).forEach(c => add('crea', c.id, 1, c.rar === 4)); add('clvl', '', 20); add('clvl', '', 50, 1);   // 9
  [2, 3, 4, 5, 6, 7, 8].forEach(n => add('zone', '', n));                                                          // 7
  D.BOSSES.forEach(b => add('bossK', b.id, 1, !!b.world));                                                         // 10
  D.RANKS.forEach((n, i) => add('prestige', '', n, i === 4));                                                      // 5
  [10, 100, 1000].forEach(n => add('crit', '', n)); add('crit', '', 1e4, 1);                                       // 4
  [1, 10].forEach(n => add('event', '', n)); add('dragon', '', 1, 1);                                              // 3
  [25, 50].forEach(n => add('combo', '', n)); add('combo', '', 100, 1);                                            // 3
  [1, 10].forEach(n => add('chest', '', n)); add('catas', '', 1, 1);                                               // 3
  [3, 7, 30].forEach(n => add('streak', '', n));                                                                   // 3
  [1, 5, 13].forEach(n => add('artifact', '', n));                                                                 // 3
  // succès prestigieux
  add('titans', '', 1); add('titans', '', 4); add('flawless', '', 10, 1); add('depth', '', 10); add('depth', '', 100, 1); add('collmax', '', 50, 1); add('riftfast', '', 1, 1);
  return A;
})();

/* =========================================================
   IDLE RPG : joueur, monstres sauvages, magmadex
   ========================================================= */
D.PLAYER = { hp: 100, hpGrowth: 1.1, atk: 6, atkGrowth: 1.12, regen: 0.03, xpBase: 60, xpGrowth: 1.28 };
D.xpNext = lv => Math.floor(D.PLAYER.xpBase * Math.pow(D.PLAYER.xpGrowth, lv - 1));
// rar : 0 commun, 1 rare, 2 épique, 3 légendaire · minZ : zone minimale d'apparition
D.MONSTERS = [
  { id: 'sala', rar: 0, hp: 30, dmg: 4, xp: 8, w: 60, minZ: 0, shape: 'salamander', col: '#ff8a2a', loot: { embers: 4, msec: 2 } },
  { id: 'golem', rar: 1, hp: 120, dmg: 9, xp: 25, w: 28, minZ: 0, shape: 'golem', col: '#ff6a00', loot: { embers: 10, obsidian: 2, msec: 5 } },
  { id: 'worm', rar: 2, hp: 300, dmg: 16, xp: 60, w: 10, minZ: 1, shape: 'worm', col: '#ffaa00', loot: { crystals: 4, embers: 20, msec: 10 } },
  { id: 'dragon', rar: 3, hp: 900, dmg: 30, xp: 180, w: 2, minZ: 2, shape: 'dragon', col: '#ff2a00', loot: { crystals: 12, runes: 4, msec: 25 } },
];
D.MON_HP_Z = 2.2; D.MON_DMG_Z = 1.7; D.MON_XP_Z = 1.6; D.MON_LOOT_Z = 1.5;
D.MON_TIER_KILLS = 25; D.MON_TIER_HP = 1.15; D.MON_TIER_DMG = 1.08;   // progression infinie : chaque palier de 25 victoires renforce la zone
D.MON_ATK_EVERY = 1.6; D.MON_SPAWN = [60, 90]; D.MON_STAY = 14;   // un monstre toutes les 60 à 90 s, reste 14 s puis repart
D.DEX = [...D.ZONES.flatMap((z, zi) => D.MONSTERS.map(m => ({ key: m.id + '@' + zi, m: m.id, z: zi }))), ...D.BOSSES.map(b => ({ key: b.id, boss: b.id }))];
D.DEX_ATK = 0.01;
D.DEATH_LOSS = 0.1;

/* =========================================================
   GOUTTES DE MAGMA : bonus à attraper, jamais punition
   ========================================================= */
D.DROP = {
  every: z => Math.max(2.5, 4 - 0.15 * z),          // secondes entre deux gouttes (z = niveau de difficulté)
  burst: 0.12,                                       // chance d'une salve de 2 à 3 gouttes
  grav: z => 0.55 + 0.05 * z,                         // gravité (écran / s²)
  ground: 0.84, value: 1.0, titanP: 0.02, missedBySala: 0.5, masterCatches: 30, dangerPerLoss: 0.5, dangerDecay: 0.04,
  malus: [[90, 0.5], [75, 0.25], [50, 0.15], [25, 0.05]],   // seuil de danger → perte de production
  catasFrom: 50, catasChance: 0.18, explosionLoss: 0.05, fireMult: 0.7, fireDur: 30, collapseDur: 45,
  majorLoss: 0.1, majorReset: 40, perfectTime: 300, masterDur: 120, masterMult: 1.25, autoCap: 0.85,
};
D.GUARD = [
  { id: 'coll', base: 250, gr: 1.65, max: 10, v: 0.05, icon: 'chest' },    // collecteurs : +5 % de récupération auto
  { id: 'pump', base: 600, gr: 1.7, max: 10, v: 0.06, icon: 'pump' },      // pompes : gouttes 6 % plus lentes
  { id: 'drone', base: 4000, gr: 1.9, max: 8, v: 0.06, icon: 'vent' },     // drones récupérateurs : +6 %
];
D.SALA_CATCH = 0.04;                                   // salamandres collectrices : +4 % par niveau

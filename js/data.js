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
  { id: 'pickO', base: 300, mps: 4, click: 1, icon: 'pick', col: '#b48cff' },
  { id: 'drillM', base: 5000, mps: 28, click: 0, icon: 'drill', col: '#ff7a1a' },
  { id: 'drillI', base: 80000, mps: 190, click: 0, icon: 'drill', col: '#ff3d00' },
  { id: 'extract', base: 1.35e6, mps: 1300, click: 0, icon: 'pump', col: '#ffc23a' },
  { id: 'titan', base: 2.5e7, mps: 9000, click: 0, icon: 'refinery', col: '#3ff0ff' },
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
/* ---------- Roches à frapper (le clic rapporte du magma) ---------- */
// hp = frappes nécessaires · gain = max(min, production × sec) · roche spéciale 1 fois sur 12
D.ROCK = { hp: z => 4 + Math.floor(z / 2), tutHp: 3, sec: 1.2, min: 5, special: 1 / 12, goldX: 10 };
D.CLICK_FROM_MPS = 0.02;          // chaque clic vaut aussi 3 % de la production/s

/* ---------- Couche 3 : créatures du magma (collection) ---------- */
// rar : 0 commune, 1 rare, 2 épique, 3 légendaire · bonus par niveau
D.RARITY = [
  { w: 60, col: '#c9c1b8' }, { w: 27, col: '#3fa0ff' }, { w: 10, col: '#c05cff' }, { w: 3, col: '#ffb000' },
];
D.CREATURES = [
  { id: 'sala', rar: 0, bonus: 'prod', v: 0.15, shape: 'salamander', col: '#ff8a2a' },
  { id: 'scorp', rar: 1, bonus: 'critC', v: 0.01, shape: 'scorpion', col: '#ff4a2a' },
  { id: 'bat', rar: 1, bonus: 'drop', v: 0.15, shape: 'bat', col: '#e0503a' },
  { id: 'golem', rar: 2, bonus: 'prod', v: 0.35, shape: 'golem', col: '#ff6a00' },
  { id: 'worm', rar: 2, bonus: 'critD', v: 0.6, shape: 'worm', col: '#ffaa00' },
  { id: 'dragon', rar: 3, bonus: 'dragon', v: 0.6, shape: 'dragon', col: '#ff2a00' },
  { id: 'titan', rar: 3, bonus: 'all', v: 0.45, shape: 'titan', col: '#ffd23a' },
];
D.EGG_COST = 30;                       // cristaux
D.EGG_AD_CD = 15 * 60e3;               // œuf gratuit (pub) toutes les 15 min
D.CREA_MAX = 10;
D.creaUpCost = l => ({ copies: l, embers: Math.ceil(15 * Math.pow(2.2, l - 1)) });

/* ---------- Couche 4 : exploration (8 zones) ---------- */
D.ZONES = [
  { id: 'crater', cost: 0, res: 'embers', sky: ['#14040a', '#5a1306'], hill: ['#1c0806', '#2c0d08', '#3d130a'], lava: '#ff5a1a', glow: '255,90,20', inst: 1, ev: 'geyser', boss: 'golem' },
  { id: 'forest', cost: 2.5e4, res: 'embers', sky: ['#0d0504', '#3a1a0a'], hill: ['#140a06', '#1f1009', '#2b160c'], lava: '#ff8a2a', glow: '255,140,40', inst: 1.1, ev: 'cinders', boss: 'ent' },
  { id: 'canyon', cost: 6e5, res: 'obsidian', sky: ['#1a0604', '#7a2208'], hill: ['#2a0a06', '#3d1008', '#55180a'], lava: '#ff3d00', glow: '255,70,0', inst: 1.2, ev: 'flow', boss: 'worm' },
  { id: 'cave', cost: 1.5e7, res: 'crystals', sky: ['#04040e', '#102a3a'], hill: ['#0a0e18', '#0f1824', '#152230'], lava: '#3ff0ff', glow: '63,240,255', inst: 1.3, ev: 'echo', boss: 'scorpion' },
  { id: 'forge', cost: 4e8, res: 'runes', sky: ['#0e0806', '#4a2a0a'], hill: ['#1a1208', '#261a0c', '#332210'], lava: '#ffc23a', glow: '255,194,58', inst: 1.4, ev: 'anvil', boss: 'titan' },
  { id: 'temple', cost: 1.2e10, res: 'runes', sky: ['#0a040e', '#3a0a3a'], hill: ['#160818', '#200c22', '#2c102e'], lava: '#ff5ad2', glow: '255,90,210', inst: 1.5, ev: 'ritual', boss: 'priest' },
  { id: 'isle', cost: 4e11, res: 'obsidian', sky: ['#02040a', '#0a1a3a'], hill: ['#05070e', '#0a0d18', '#101426'], lava: '#b48cff', glow: '180,140,255', inst: 1.7, ev: 'tide', boss: 'kraken' },
  { id: 'rift', cost: 1.5e13, res: 'crystals', sky: ['#000000', '#2a0016'], hill: ['#0a0006', '#14000c', '#200012'], lava: '#ff2a5a', glow: '255,42,90', inst: 2, ev: 'void', boss: 'dragon' },
];
D.ZONE_MULT = 1.35;                    // production x1,35 par zone débloquée

/* ---------- Boss (8 de zone + 2 mondiaux) ---------- */
D.BOSS_TIME = 30;                      // secondes de combat
D.BOSS_CD = 10 * 60e3;                 // revanche toutes les 10 min
D.BOSSES = [
  ...D.ZONES.map((z, i) => ({ id: 'b' + i, zone: i, hp: Math.max(2500, z.cost * 0.5), shape: z.boss, col: z.lava, reward: { obsidian: 12 * (i + 1), runes: 6 * (i + 1), crystals: 25 + 10 * i } })),
  { id: 'w0', zone: -1, after: 3, hp: 4e10, shape: 'dragon', col: '#ff2a00', world: true, reward: { obsidian: 300, runes: 150, crystals: 300, souls: 5 } },
  { id: 'w1', zone: -1, after: 7, hp: 4e15, shape: 'titan', col: '#ff5ad2', world: true, reward: { obsidian: 2000, runes: 1000, crystals: 1500, souls: 25 } },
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
  eruption: { w: 40, dur: 30, col: '#ff3d00' },   // x5 production
  ash: { w: 30, dur: 30, col: '#9a9aa8' },        // x3 critiques
  meteor: { w: 22, dur: 14, col: '#ffc23a' },     // gros butin à toucher
  dragon: { w: 8, dur: 11, col: '#ff5ad2' },      // rare, 5 touches
};
D.EV_MIN = 90; D.EV_MAX = 170;                    // secondes entre deux évènements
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
  if (d === 30) return { egg: 3, artifact: 1, souls: 10, crystals: 500, big: 3 };
  return d % 2 ? { crystals: 15 + d * 3 } : { embers: 30 + d * 6, msec: 300 };
});
D.RETURN_24H = { crystals: 60, egg: 1, msec: 900 };

/* ---------- Quêtes : 30 principales + 12 quotidiennes + 8 hebdomadaires = 50 ---------- */
// r : récompense (crystals, embers, souls, obsidian, runes, magma = fixe, msec = secondes de production)
D.MAIN = [
  { t: 'clicks', n: 15, r: { magma: 40 } }, { t: 'tool', id: 'pickB', n: 3, r: { magma: 60 } }, { t: 'combo', n: 15, r: { crystals: 10 } },
  { t: 'bubble', n: 1, r: { crystals: 10 } }, { t: 'tool', id: 'pickB', n: 10, r: { msec: 60 } }, { t: 'tool', id: 'pickO', n: 1, r: { crystals: 15 } },
  { t: 'drop', n: 5, r: { embers: 25 } }, { t: 'earn', n: 5e3, r: { crystals: 20 } }, { t: 'egg', n: 1, r: { embers: 40 } },
  { t: 'tool', id: 'drillM', n: 1, r: { msec: 120 } }, { t: 'crit', n: 25, r: { crystals: 20 } }, { t: 'zone', n: 2, r: { crystals: 30 } },
  { t: 'boss', n: 1, r: { embers: 60 } }, { t: 'zevent', n: 1, r: { crystals: 20 } }, { t: 'clvl', n: 1, r: { msec: 300 } },
  { t: 'tool', id: 'drillI', n: 1, r: { crystals: 30 } }, { t: 'event', n: 2, r: { embers: 80 } }, { t: 'zone', n: 3, r: { crystals: 40 } },
  { t: 'egg', n: 5, r: { msec: 600 } }, { t: 'tool', id: 'pickO', n: 25, r: { crystals: 40 } }, { t: 'tool', id: 'extract', n: 1, r: { embers: 120 } },
  { t: 'boss', n: 3, r: { crystals: 60, obsidian: 20 } }, { t: 'artifact', n: 1, r: { msec: 900 } }, { t: 'zone', n: 4, r: { crystals: 80 } },
  { t: 'combo', n: 75, r: { embers: 150 } }, { t: 'tool', id: 'titan', n: 1, r: { crystals: 100 } }, { t: 'prestige', n: 1, r: { crystals: 150 } },
  { t: 'talent', n: 3, r: { embers: 250 } }, { t: 'zone', n: 6, r: { crystals: 200, runes: 40 } }, { t: 'boss', n: 10, r: { souls: 10 } },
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
  D.CREATURES.forEach(c => add('crea', c.id, 1, c.rar === 3)); add('clvl', '', 5); add('clvl', '', 10, 1);          // 9
  [2, 3, 4, 5, 6, 7, 8].forEach(n => add('zone', '', n));                                                          // 7
  D.BOSSES.forEach(b => add('bossK', b.id, 1, !!b.world));                                                         // 10
  D.RANKS.forEach((n, i) => add('prestige', '', n, i === 4));                                                      // 5
  [10, 100, 1000].forEach(n => add('crit', '', n)); add('crit', '', 1e4, 1);                                       // 4
  [1, 10].forEach(n => add('event', '', n)); add('dragon', '', 1, 1);                                              // 3
  [25, 50].forEach(n => add('combo', '', n)); add('combo', '', 100, 1);                                            // 3
  [1, 10].forEach(n => add('chest', '', n)); add('catas', '', 1, 1);                                               // 3
  [3, 7, 30].forEach(n => add('streak', '', n));                                                                   // 3
  [1, 5, 13].forEach(n => add('artifact', '', n));                                                                 // 3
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
  ground: 0.84, value: 1.0, missedBySala: 0.5, masterCatches: 30, dangerPerLoss: 0.5, dangerDecay: 0.04,
  malus: [[90, 0.5], [75, 0.25], [50, 0.15], [25, 0.05]],   // seuil de danger → perte de production
  catasFrom: 50, catasChance: 0.18, explosionLoss: 0.05, fireMult: 0.7, fireDur: 30, collapseDur: 45,
  majorLoss: 0.1, majorReset: 40, perfectTime: 300, masterDur: 120, masterMult: 1.5, autoCap: 0.85,
};
D.GUARD = [
  { id: 'coll', base: 250, gr: 1.65, max: 10, v: 0.05, icon: 'chest' },    // collecteurs : +5 % de récupération auto
  { id: 'pump', base: 600, gr: 1.7, max: 10, v: 0.06, icon: 'pump' },      // pompes : gouttes 6 % plus lentes
  { id: 'drone', base: 4000, gr: 1.9, max: 8, v: 0.06, icon: 'vent' },     // drones récupérateurs : +6 %
];
D.SALA_CATCH = 0.04;                                   // salamandres collectrices : +4 % par niveau

'use strict';
/* =========================================================
   TEXTES — anglais par défaut (Playgama 3.4), français
   ========================================================= */
const TXT = {
  en: {
    title: 'MAGMA RIFT',
    res: { magma: 'Magma', embers: 'Embers', obsidian: 'Obsidian', crystals: 'Fire Crystals', runes: 'Runes', souls: 'Magma Souls' },
    perSec: '/s', perClick: 'per tap', perHit: 'boss damage', lv: 'Lv {n}', max: 'MAX', buy: 'BUY', locked: 'LOCKED', ok: 'OK', cancel: 'CANCEL', claim: 'CLAIM', claimed: 'CLAIMED', close: 'CLOSE',
    tabs: { more: 'MORE', tools: 'TOOLS', crea: 'CREATURES', dex: 'MAGMADEX', map: 'MAP', soul: 'REBIRTH', quests: 'QUESTS', ach: 'TROPHIES' },
    tabsS: { tools: 'TOOLS', crea: 'PETS', dex: 'DEX', map: 'MAP', soul: 'SOULS', quests: 'QUESTS', ach: 'TROPHIES', more: 'MORE' },
    tapHint: 'TAP THE CORE TO BUILD YOUR COMBO',
    combo: 'COMBO', crit: 'CRITICAL!', mega: 'MEGA CRIT!',
    inst: 'INSTABILITY', instHot: 'FUSION ZONE x1.5', vent: 'VENT', ventCd: '{s}s', catas: 'CATASTROPHE!', catasTxt: 'The volcano exploded: {m} magma lost, production halted for {s}s.', catasAd: 'AD · RECOVER THE LOST MAGMA', catasBack: 'Magma recovered!',
    objective: 'GOAL', reward: 'Reward',
    tools: {
      pickB: ['Basalt Pickaxe', 'Stronger taps'], pickO: ['Obsidian Pickaxe', 'Much stronger taps'], drillM: ['Magma Drill', 'Steady flow of magma'],
      drillI: ['Inferno Drill', 'Bores through hot rock'], extract: ['Volcanic Extractor', 'Pumps the magma chamber'], titan: ['Titan Refinery', 'Industrial-scale smelting'],
    },
    nextMs: 'Lv {n}: production x2', allMs: 'All milestones reached', speedAd: 'AD · PRODUCTION x2 FOR 5 MIN', speedOn: 'PRODUCTION x2 · {t}', buyX: 'Buy',
    crea: { sala: 'Salamander', scorp: 'Lava Scorpion', bat: 'Magma Bat', golem: 'Volcanic Golem', worm: 'Fire Worm', dragon: 'Magma Dragon', titan: 'Infernal Titan' },
    rar: ['COMMON', 'RARE', 'EPIC', 'LEGENDARY'],
    bonus: { prod: '+{v} % production', critC: '+{v} % crit chance', drop: '+{v} % exploration loot', critD: '+{v} % crit damage', dragon: '+{v} % production, events more often', all: '+{v} % to everything' },
    eggT: 'MAGMA EGG', eggTxt: 'Hatch a random creature. Duplicates level them up.', eggBuy: 'HATCH', eggAd: 'AD · FREE EGG', eggCd: 'Free egg in {t}', hatch: 'NEW CREATURE!', dupe: 'DUPLICATE: +1 copy', copies: 'copies {a}/{b}', levelUp: 'LEVEL UP', notFound: '???',
    album: 'COLLECTION {a}/{b}', forgeT: 'THE LOST FORGE', forgeTxt: 'Forge a legendary artifact with obsidian and runes.', forge: 'FORGE', forged: 'ARTIFACT FORGED!', artifactsAll: 'All artifacts forged!',
    art: {
      phoenix: ['Phoenix Heart', '+50 % offline earnings'], crown: ['Obsidian Crown', '+50 % production'], eye: ['Eye of the Volcano', '+5 % crit chance'],
      hammer: ['Vulcan Hammer', 'Taps x2'], hourglass: ['Ash Hourglass', 'Events last 50 % longer'], scale: ['Dragon Scale', '+100 % crit damage'],
      lantern: ['Abyss Lantern', '+50 % exploration loot'], seal: ['Seal of Stability', '-30 % instability'], chalice: ['Magma Chalice', 'Chests x2'],
      horn: ['Titan Horn', 'Boss damage x2'], feather: ['Ember Feather', 'Max combo x3'], rune: ['Primordial Rune', '+25 % magma souls'], key: ['Rift Key', 'Tools 10 % cheaper'],
    },
    zones: {
      crater: ['Active Crater', 'Embers'], forest: ['Charred Forest', 'Embers x2'], canyon: ['Lava Canyon', 'Obsidian'], cave: ['Crystal Cave', 'Fire Crystals'],
      forge: ['Lost Forge', 'Runes'], temple: ['Magma Temple', 'Runes x2'], isle: ['Obsidian Isle', 'Obsidian x3'], rift: ['Infernal Rift', 'Crystals x3'],
    },
    zoneUnlock: 'UNLOCK', zoneGo: 'TRAVEL', zoneHere: 'YOU ARE HERE', zoneNew: 'NEW ZONE: {z}!', zoneRes: 'Unique resource: {r}', mapT: 'VOLCANIC MAP', mapTxt: 'Each zone gives production x1.35 forever, its own resource, event and monster.',
    bosses: { b0: 'Crater Warden', b1: 'Charred Ent', b2: 'Canyon Wyrm', b3: 'Crystal Stalker', b4: 'Fallen Smith', b5: 'Magma Priest', b6: 'Obsidian Kraken', b7: 'Rift Lord', w0: 'Lava Leviathan', w1: 'Primordial Titan' },
    worldBoss: 'WORLD BOSS', bossFight: 'FIGHT', bossCd: 'Rematch in {t}', bossLock: 'Defeat {b} first', bossWin: 'VICTORY!', bossLose: 'THE BOSS ESCAPED', bossRevive: 'AD · REVIVE: +15 S', bossTrophy: 'First victory: +8 % production forever',
    bossTap: 'TAP THE BOSS!', bossGiveUp: 'GIVE UP',
    soulT: 'VOLCANIC REBIRTH', soulTxt: 'Start over with magma souls. You keep creatures, artifacts, trophies, talents and quests. Each soul ever earned gives +10 % production.',
    soulGain: 'Rebirth now: +{n} souls', soulNeed: 'Earn {m} magma in this run to gain souls.', rebirth: 'REBIRTH', rebirthTitle: 'VOLCANIC REBIRTH?', rebirthTxt: 'Magma, tools and zones go back to zero. You gain {n} magma souls.',
    rankT: 'REBIRTH RANKS', ranks: [['Ember', 'Auto-tap 2 per second'], ['Flame', 'Start each run with the Charred Forest'], ['Blaze', 'Pickaxes start at level 10'], ['Inferno', '+50 % souls'], ['Phoenix', 'Production x3']],
    rankNeed: '{n} rebirths', talentsT: 'ETERNAL TALENTS',
    talents: { speed: ['Speed', '+15 % production'], crit: ['Criticals', '+1 % chance, +20 % damage'], luck: ['Luck', 'Rarer eggs, +8 % loot'], disc: ['Discovery', 'More events, +10 % zone resources'], off: ['Offline', '+1 h and +5 % while away'] },
    questsT: 'QUESTS', mainQ: 'STORY', dailyQ: 'DAILY', weeklyQ: 'WEEKLY', resetIn: 'resets in {t}', allMain: 'Story complete! Keep conquering the volcano.',
    q: {
      clicks: 'Hit the rock {n} times', tool: 'Get {tool} to level {n}', combo: 'Reach a combo of {n}', bubble: 'Pop {n} magma bubble', vent: 'Use the vent {n} time', earn: 'Earn {n} magma in total',
      earnT: 'Produce {n}s worth of magma', egg: 'Hatch {n} egg(s)', crit: 'Land {n} critical hits', zone: 'Unlock {n} zones', boss: 'Win {n} boss fight(s)', chest: 'Open {n} chest(s)', clvl: 'Level up a creature {n} time(s)',
      event: 'Catch {n} event(s)', artifact: 'Forge {n} artifact', prestige: 'Do {n} volcanic rebirth', talent: 'Buy {n} talent levels', levels: 'Buy {n} tool levels', zevent: 'Find {n} zone treasure(s)', play: 'Play for {n} seconds', kill: 'Defeat {n} wild monsters',
    },
    dailyT: 'DAILY REWARDS', dayN: 'Day {n}', streak: 'Streak: {n} days', dailyClaim: 'CLAIM DAY {n}', dailyDone: 'Come back tomorrow!',
    chestT: 'FREE CHEST', chestReady: 'OPEN', chestIn: '{t}', chestOpen: 'CHEST OPENED!', chestAd: 'AD · DOUBLE THE CHEST', doubled: 'DOUBLED!',
    offT: 'WHILE YOU WERE AWAY', offTxt: 'The volcano produced for {t}.', offAd: 'AD · COLLECT x2', offOk: 'COLLECT', off24: 'THE VOLCANO WAS WAITING FOR YOU...', off24Txt: 'Welcome back, magma master. A special gift awaits.',
    ev: {
      eruption: ['VOLCANIC ERUPTION', 'Production x3 · magma rain · tap the bombs!'], ash: ['ASH STORM', 'Critical hits x3'], meteor: ['METEOR STRIKE', 'Tap the meteor for huge loot!'], dragon: ['CELESTIAL DRAGON', 'Tap the dragon 5 times!'],
    },
    evDouble: 'AD · DOUBLE IT', evLoot: 'LOOT!', evMissed: 'Too late...',
    zev: { geyser: 'Lava Geyser', cinders: 'Living Cinders', flow: 'Obsidian Flow', echo: 'Crystal Echo', anvil: 'Ancient Anvil', ritual: 'Rune Ritual', tide: 'Black Tide', void: 'Void Shard' },
    world: { bloodmoon: ['BLOOD MOON', '+50 % crit damage today'], lavatide: ['LAVA TIDE', '+50 % production today'], starfall: ['STARFALL', 'Crystal loot x2 today'] },
    bubble: 'BUBBLE!',
    achT: 'TROPHIES {a}/{b}', achBonus: '+{v} % production', achNew: 'TROPHY: {n}', hidden: 'Hidden trophy',
    ach: {
      clicks: ['Hammer Hand', 'Tap {n} times'], earn: ['Magma Baron', 'Earn {n} magma'], tool: ['{tool} Master', '{tool} level {n}'], crea: ['Tamer: {c}', 'Find the {c}'],
      clvl: ['Beast Bond', 'A creature at level {n}'], zone: ['Explorer', 'Unlock {n} zones'], bossK: ['Slayer: {b}', 'Defeat {b}'], prestige: ['Reborn', '{n} rebirths'],
      crit: ['Sharp Eye', '{n} critical hits'], event: ['Storm Chaser', 'Catch {n} events'], dragon: ['Dragon Rider', 'Catch the celestial dragon'], combo: ['Rhythm', 'Combo {n}'],
      chest: ['Treasure Hunter', 'Open {n} chests'], catas: ['Survivor', 'Live through a catastrophe'], streak: ['Faithful', '{n}-day streak'], artifact: ['Forgemaster', 'Forge {n} artifacts'],
    },
    statsT: 'STATISTICS', st: { clicks: 'Taps', earnAll: 'Magma earned (all time)', crits: 'Critical hits', eggs: 'Eggs hatched', bosses: 'Bosses defeated', events: 'Events caught', prestiges: 'Rebirths', play: 'Play time', bestCombo: 'Best combo', level: 'Level', kills: 'Monsters slain', deaths: 'Deaths', dropsOk: 'Drops caught', dropsLost: 'Drops lost' },
    settings: 'SETTINGS', vol: 'Effects', music: 'Ambience', mute: 'Mute', save: 'SAVE', export: 'EXPORT', import: 'IMPORT', reset: 'RESET', exported: 'Save copied below.', importHint: 'Paste a save, then press IMPORT again.', importBad: 'Invalid save.', importOk: 'Save loaded!',
    resetT: 'ERASE EVERYTHING?', resetTxt: 'All progress will be lost forever.', resetYes: 'ERASE', credits: 'Music: Beatscribe (CC0). Sounds: Kenney (CC0).',
    lvShortP: 'LV', levelUp: 'LEVEL {n}!', levelUpTxt: 'Level {n}: +HP, +attack, +2 % production', hpL: 'HP', xpL: 'XP', burn: 'BURN!',
    mon: { sala: 'Salamander', golem: 'Lava Golem', worm: 'Infernal Worm', dragon: 'Magma Dragon' }, monAppear: '{m} appears! Tap it!', monKill: '{m} defeated!', tierUp: '{z} grows stronger: tier {n}', dexNew: 'MAGMADEX: {m} recorded!',
    dexT: 'MAGMADEX {a}/{b}', dexTxt: 'Every creature you meet is recorded. Each entry gives +1 % attack.', dexWild: 'WILD MONSTERS', dexBoss: 'BOSSES', sHp: 'HP', sDmg: 'DMG', sXp: 'XP', sKills: 'Slain', sBest: 'Best hit', atkL: 'Attack {a} · HP {h}',
    death: 'YOU DIED', deathCause: { drops: 'Too much magma hit the ground: the volcano swallowed you!', monster: 'Slain by: {m}', inst: 'Burned alive by the unstable volcano', catas: 'Crushed by the catastrophe', bomb: 'Hit by an eruption lava bomb' }, respawn: 'RESPAWN (-10 % magma)', respawnDrops: 'RESPAWN (-25 % magma, unstable volcano)', reviveAd: 'AD · REVIVE AT FULL HEALTH', reviveDrops: 'AD · REVIVE: NOTHING LOST, VOLCANO CALMED', deathStats: 'Level {l} · {k} monsters slain · {d} deaths',
    bigNew: 'FINALLY! UNLOCKED', bigMs: 'MILESTONE! PRODUCTION x2', bigBig: 'FINALLY!', eta: 'in {t}',
    stab: 'VOLCANO STABILITY', dropsLeft: '{n} drops before death', dropLost: 'MAGMA LOST!', dropAuto: 'COLLECTED', dropHint: 'Catch the falling magma drops before they hit the ground!',
    dcat: { explosion: ['EXPLOSION!', 'Lost 5 % of your resources'], fire: ['FIRE!', 'Production -30 % for 30 s'], collapse: ['COLLAPSE!', '{t} is out of order for 45 s'], creatures: ['CREATURE ATTACK!', 'Monsters crawl out of the cracks!'] },
    majorT: 'MAJOR ERUPTION!', majorTxt: '-10 % resources, combo and boosts lost. A volcanic boss awakens!', masterT: 'LAVA MASTER', masterTxt: '5 minutes without losing a drop: +50 % production for 2 min + bonus chest!', masterChip: 'LAVA MASTER +50 % · {t}', fireChip: 'FIRE -30 % · {t}', offChip: '{t} OUT · {s}',
    guardT: 'MAGMA PROTECTION', guardTxt: 'Each drop that hits the ground lowers the volcano stability. Auto-catch: {p} %', guard: { coll: ['Magma Collectors', '+5 % auto-catch'], pump: ['Pressure Pumps', 'Drops fall 6 % slower'], drone: ['Recovery Drones', '+6 % auto-catch'] }, salaCatch: 'Salamanders collect: +{p} %',
    adTest: 'TEST MODE: ad simulated', adNone: 'No reward: ad not finished', adNoFill: 'No ad available right now', notEnough: 'Not enough {r}',
    welcome: 'Your tools produce magma. Catch the falling drops and fight the monsters!',
  },
  fr: {
    title: 'MAGMA RIFT',
    res: { magma: 'Magma', embers: 'Braises', obsidian: 'Obsidienne', crystals: 'Cristaux de feu', runes: 'Runes', souls: 'Âmes de magma' },
    perSec: '/s', perClick: 'par touche', perHit: 'dégâts aux boss', lv: 'Niv. {n}', max: 'MAX', buy: 'ACHETER', locked: 'VERROUILLÉ', ok: 'OK', cancel: 'ANNULER', claim: 'RÉCUPÉRER', claimed: 'RÉCUPÉRÉ', close: 'FERMER',
    tabs: { more: 'PLUS', tools: 'OUTILS', crea: 'CRÉATURES', dex: 'MAGMADEX', map: 'CARTE', soul: 'RENAISSANCE', quests: 'QUÊTES', ach: 'SUCCÈS' },
    tabsS: { tools: 'OUTILS', crea: 'BÊTES', dex: 'DEX', map: 'CARTE', soul: 'ÂMES', quests: 'QUÊTES', ach: 'SUCCÈS', more: 'PLUS' },
    tapHint: 'TOUCHE LE CŒUR POUR LANCER TON COMBO',
    combo: 'COMBO', crit: 'CRITIQUE !', mega: 'MÉGA CRITIQUE !',
    inst: 'INSTABILITÉ', instHot: 'ZONE DE FUSION x1,5', vent: 'ÉVENT', ventCd: '{s} s', catas: 'CATASTROPHE !', catasTxt: 'Le volcan a explosé : {m} de magma perdu, production stoppée {s} s.', catasAd: 'PUB · RÉCUPÉRER LE MAGMA PERDU', catasBack: 'Magma récupéré !',
    objective: 'OBJECTIF', reward: 'Récompense',
    tools: {
      pickB: ['Pioche Basalte', 'Touches plus fortes'], pickO: ['Pioche Obsidienne', 'Touches bien plus fortes'], drillM: ['Foreuse Magmatique', 'Flux de magma continu'],
      drillI: ['Foreuse Inferno', 'Perce la roche brûlante'], extract: ['Extracteur Volcanique', 'Pompe la chambre magmatique'], titan: ['Raffinerie Titan', 'Fonte à l\'échelle industrielle'],
    },
    nextMs: 'Niv. {n} : production x2', allMs: 'Tous les paliers atteints', speedAd: 'PUB · PRODUCTION x2 PENDANT 5 MIN', speedOn: 'PRODUCTION x2 · {t}', buyX: 'Achat',
    crea: { sala: 'Salamandre', scorp: 'Scorpion de lave', bat: 'Chauve-souris de magma', golem: 'Golem volcanique', worm: 'Ver de feu', dragon: 'Dragon Magma', titan: 'Titan Infernal' },
    rar: ['COMMUNE', 'RARE', 'ÉPIQUE', 'LÉGENDAIRE'],
    bonus: { prod: '+{v} % de production', critC: '+{v} % de chance critique', drop: '+{v} % de butin d\'exploration', critD: '+{v} % de dégâts critiques', dragon: '+{v} % de production, évènements plus fréquents', all: '+{v} % à tout' },
    eggT: 'ŒUF DE MAGMA', eggTxt: 'Fais éclore une créature au hasard. Les doublons la font monter de niveau.', eggBuy: 'FAIRE ÉCLORE', eggAd: 'PUB · ŒUF GRATUIT', eggCd: 'Œuf gratuit dans {t}', hatch: 'NOUVELLE CRÉATURE !', dupe: 'DOUBLON : +1 copie', copies: 'copies {a}/{b}', levelUp: 'NIVEAU +1', notFound: '???',
    album: 'COLLECTION {a}/{b}', forgeT: 'LA FORGE PERDUE', forgeTxt: 'Forge un artefact légendaire avec de l\'obsidienne et des runes.', forge: 'FORGER', forged: 'ARTEFACT FORGÉ !', artifactsAll: 'Tous les artefacts sont forgés !',
    art: {
      phoenix: ['Cœur de Phénix', '+50 % de gains hors ligne'], crown: ['Couronne d\'Obsidienne', '+50 % de production'], eye: ['Œil du Volcan', '+5 % de chance critique'],
      hammer: ['Marteau de Vulcain', 'Touches x2'], hourglass: ['Sablier de Cendre', 'Évènements 50 % plus longs'], scale: ['Écaille de Dragon', '+100 % de dégâts critiques'],
      lantern: ['Lanterne des Abysses', '+50 % de butin d\'exploration'], seal: ['Sceau de Stabilité', '-30 % d\'instabilité'], chalice: ['Calice de Magma', 'Coffres x2'],
      horn: ['Corne de Titan', 'Dégâts aux boss x2'], feather: ['Plume de Braise', 'Combo max x3'], rune: ['Rune Primordiale', '+25 % d\'âmes'], key: ['Clé du Rift', 'Outils 10 % moins chers'],
    },
    zones: {
      crater: ['Cratère Actif', 'Braises'], forest: ['Forêt Calcinée', 'Braises x2'], canyon: ['Canyon de Lave', 'Obsidienne'], cave: ['Grotte Cristalline', 'Cristaux de feu'],
      forge: ['Forge Perdue', 'Runes'], temple: ['Temple du Magma', 'Runes x2'], isle: ['Île Obsidienne', 'Obsidienne x3'], rift: ['Rift Infernal', 'Cristaux x3'],
    },
    zoneUnlock: 'DÉBLOQUER', zoneGo: 'Y ALLER', zoneHere: 'TU ES ICI', zoneNew: 'NOUVELLE ZONE : {z} !', zoneRes: 'Ressource unique : {r}', mapT: 'CARTE VOLCANIQUE', mapTxt: 'Chaque zone donne production x1,35 pour toujours, sa ressource, son évènement et son monstre.',
    bosses: { b0: 'Gardien du Cratère', b1: 'Ent Calciné', b2: 'Wyrm du Canyon', b3: 'Traqueur de Cristal', b4: 'Forgeron Déchu', b5: 'Prêtre du Magma', b6: 'Kraken d\'Obsidienne', b7: 'Seigneur du Rift', w0: 'Léviathan de Lave', w1: 'Titan Primordial' },
    worldBoss: 'BOSS MONDIAL', bossFight: 'COMBATTRE', bossCd: 'Revanche dans {t}', bossLock: 'Bats d\'abord {b}', bossWin: 'VICTOIRE !', bossLose: 'LE BOSS S\'EST ÉCHAPPÉ', bossRevive: 'PUB · RESSUSCITER : +15 S', bossTrophy: 'Première victoire : +8 % de production pour toujours',
    bossTap: 'FRAPPE LE BOSS !', bossGiveUp: 'ABANDONNER',
    soulT: 'RENAISSANCE VOLCANIQUE', soulTxt: 'Recommence avec des âmes de magma. Tu gardes créatures, artefacts, trophées, talents et quêtes. Chaque âme gagnée donne +10 % de production.',
    soulGain: 'Renaître maintenant : +{n} âmes', soulNeed: 'Gagne {m} de magma dans cette partie pour obtenir des âmes.', rebirth: 'RENAÎTRE', rebirthTitle: 'RENAISSANCE VOLCANIQUE ?', rebirthTxt: 'Magma, outils et zones repartent à zéro. Tu gagnes {n} âmes de magma.',
    rankT: 'RANGS DE RENAISSANCE', ranks: [['Braise', 'Touche automatique 2 fois par seconde'], ['Flamme', 'Chaque partie commence avec la Forêt Calcinée'], ['Brasier', 'Les pioches commencent au niveau 10'], ['Inferno', '+50 % d\'âmes'], ['Phénix', 'Production x3']],
    rankNeed: '{n} renaissances', talentsT: 'TALENTS ÉTERNELS',
    talents: { speed: ['Vitesse', '+15 % de production'], crit: ['Critiques', '+1 % de chance, +20 % de dégâts'], luck: ['Chance', 'Œufs plus rares, +8 % de butin'], disc: ['Découverte', 'Plus d\'évènements, +10 % de ressources de zone'], off: ['Hors ligne', '+1 h et +5 % pendant l\'absence'] },
    questsT: 'QUÊTES', mainQ: 'HISTOIRE', dailyQ: 'DU JOUR', weeklyQ: 'DE LA SEMAINE', resetIn: 'nouvelles dans {t}', allMain: 'Histoire terminée ! Continue à conquérir le volcan.',
    q: {
      clicks: 'Frappe la roche {n} fois', tool: 'Monte {tool} au niveau {n}', combo: 'Atteins un combo de {n}', bubble: 'Éclate {n} bulle de magma', vent: 'Utilise l\'évent {n} fois', earn: 'Gagne {n} de magma au total',
      earnT: 'Produis {n} s de magma', egg: 'Fais éclore {n} œuf(s)', crit: 'Réussis {n} coups critiques', zone: 'Débloque {n} zones', boss: 'Gagne {n} combat(s) de boss', chest: 'Ouvre {n} coffre(s)', clvl: 'Monte une créature de niveau {n} fois',
      event: 'Attrape {n} évènement(s)', artifact: 'Forge {n} artefact', prestige: 'Fais {n} renaissance volcanique', talent: 'Achète {n} niveaux de talent', levels: 'Achète {n} niveaux d\'outils', zevent: 'Trouve {n} trésor(s) de zone', play: 'Joue {n} secondes', kill: 'Bats {n} monstres sauvages',
    },
    dailyT: 'RÉCOMPENSES QUOTIDIENNES', dayN: 'Jour {n}', streak: 'Série : {n} jours', dailyClaim: 'RÉCUPÉRER LE JOUR {n}', dailyDone: 'Reviens demain !',
    chestT: 'COFFRE GRATUIT', chestReady: 'OUVRIR', chestIn: '{t}', chestOpen: 'COFFRE OUVERT !', chestAd: 'PUB · DOUBLER LE COFFRE', doubled: 'DOUBLÉ !',
    offT: 'PENDANT TON ABSENCE', offTxt: 'Le volcan a produit pendant {t}.', offAd: 'PUB · RÉCUPÉRER x2', offOk: 'RÉCUPÉRER', off24: 'LE VOLCAN VOUS ATTENDAIT...', off24Txt: 'Bon retour, maître du magma. Un cadeau spécial t\'attend.',
    ev: {
      eruption: ['ÉRUPTION VOLCANIQUE', 'Production x3 · pluie de magma · touche les bombes !'], ash: ['TEMPÊTE DE CENDRES', 'Critiques x3'], meteor: ['PLUIE DE MÉTÉORE', 'Touche le météore pour un gros butin !'], dragon: ['DRAGON CÉLESTE', 'Touche le dragon 5 fois !'],
    },
    evDouble: 'PUB · DOUBLER', evLoot: 'BUTIN !', evMissed: 'Trop tard...',
    zev: { geyser: 'Geyser de lave', cinders: 'Braises vivantes', flow: 'Coulée d\'obsidienne', echo: 'Écho cristallin', anvil: 'Enclume ancienne', ritual: 'Rituel des runes', tide: 'Marée noire', void: 'Éclat du vide' },
    world: { bloodmoon: ['LUNE DE SANG', '+50 % de dégâts critiques aujourd\'hui'], lavatide: ['MARÉE DE LAVE', '+50 % de production aujourd\'hui'], starfall: ['PLUIE D\'ÉTOILES', 'Butin de cristaux x2 aujourd\'hui'] },
    bubble: 'BULLE !',
    achT: 'SUCCÈS {a}/{b}', achBonus: '+{v} % de production', achNew: 'SUCCÈS : {n}', hidden: 'Succès caché',
    ach: {
      clicks: ['Main de fer', 'Touche {n} fois'], earn: ['Baron du magma', 'Gagne {n} de magma'], tool: ['Maître : {tool}', '{tool} au niveau {n}'], crea: ['Dompteur : {c}', 'Trouve : {c}'],
      clvl: ['Lien bestial', 'Une créature au niveau {n}'], zone: ['Explorateur', 'Débloque {n} zones'], bossK: ['Tueur : {b}', 'Bats {b}'], prestige: ['Renaissant', '{n} renaissances'],
      crit: ['Œil vif', '{n} coups critiques'], event: ['Chasseur de tempêtes', 'Attrape {n} évènements'], dragon: ['Chevaucheur de dragon', 'Attrape le dragon céleste'], combo: ['Rythme', 'Combo {n}'],
      chest: ['Chasseur de trésors', 'Ouvre {n} coffres'], catas: ['Survivant', 'Survis à une catastrophe'], streak: ['Fidèle', 'Série de {n} jours'], artifact: ['Maître forgeron', 'Forge {n} artefacts'],
    },
    statsT: 'STATISTIQUES', st: { clicks: 'Touches', earnAll: 'Magma gagné (total)', crits: 'Coups critiques', eggs: 'Œufs éclos', bosses: 'Boss vaincus', events: 'Évènements attrapés', prestiges: 'Renaissances', play: 'Temps de jeu', bestCombo: 'Meilleur combo', level: 'Niveau', kills: 'Monstres vaincus', deaths: 'Morts', dropsOk: 'Gouttes récupérées', dropsLost: 'Gouttes perdues' },
    settings: 'RÉGLAGES', vol: 'Effets', music: 'Ambiance', mute: 'Muet', save: 'SAUVEGARDE', export: 'EXPORTER', import: 'IMPORTER', reset: 'EFFACER', exported: 'Sauvegarde copiée ci-dessous.', importHint: 'Colle une sauvegarde, puis appuie à nouveau sur IMPORTER.', importBad: 'Sauvegarde invalide.', importOk: 'Sauvegarde chargée !',
    resetT: 'TOUT EFFACER ?', resetTxt: 'Toute la progression sera perdue pour toujours.', resetYes: 'EFFACER', credits: 'Musique : Beatscribe (CC0). Sons : Kenney (CC0).',
    lvShortP: 'NIV', levelUp: 'NIVEAU {n} !', levelUpTxt: 'Niveau {n} : +PV, +attaque, +2 % de production', hpL: 'PV', xpL: 'XP', burn: 'BRÛLURE !',
    mon: { sala: 'Salamandre', golem: 'Golem de Lave', worm: 'Ver Infernal', dragon: 'Dragon Magmatique' }, monAppear: '{m} apparaît ! Frappe-le !', monKill: '{m} vaincu !', tierUp: '{z} se renforce : palier {n}', dexNew: 'MAGMADEX : {m} enregistré !',
    dexT: 'MAGMADEX {a}/{b}', dexTxt: 'Chaque créature rencontrée est enregistrée. Chaque entrée donne +1 % d\'attaque.', dexWild: 'MONSTRES SAUVAGES', dexBoss: 'BOSS', sHp: 'PV', sDmg: 'DÉG', sXp: 'XP', sKills: 'Vaincus', sBest: 'Meilleur coup', atkL: 'Attaque {a} · PV {h}',
    death: 'TU ES MORT', deathCause: { drops: 'Trop de magma a touché le sol : le volcan t\'a englouti !', monster: 'Tué par : {m}', inst: 'Brûlé vif par le volcan instable', catas: 'Écrasé par la catastrophe', bomb: 'Touché par une bombe de lave' }, respawn: 'RÉAPPARAÎTRE (-10 % de magma)', respawnDrops: 'RÉAPPARAÎTRE (-25 % de magma, volcan instable)', reviveAd: 'PUB · RESSUSCITER AVEC TOUS TES PV', reviveDrops: 'PUB · RESSUSCITER : RIEN PERDU, VOLCAN CALMÉ', deathStats: 'Niveau {l} · {k} monstres vaincus · {d} morts',
    bigNew: 'ENFIN ! DÉBLOQUÉ', bigMs: 'PALIER ! PRODUCTION x2', bigBig: 'ENFIN !', eta: 'dans {t}',
    stab: 'STABILITÉ DU VOLCAN', dropsLeft: 'mort dans {n} gouttes', dropLost: 'MAGMA PERDU !', dropAuto: 'RÉCUPÉRÉ', dropHint: 'Attrape les gouttes de magma avant qu\'elles touchent le sol !',
    dcat: { explosion: ['EXPLOSION !', '5 % de tes ressources perdues'], fire: ['INCENDIE !', 'Production -30 % pendant 30 s'], collapse: ['EFFONDREMENT !', '{t} est hors service pendant 45 s'], creatures: ['ATTAQUE DE CRÉATURES !', 'Des monstres sortent des fissures !'] },
    majorT: 'ÉRUPTION MAJEURE !', majorTxt: '-10 % de ressources, combo et bonus perdus. Un boss volcanique se réveille !', masterT: 'MAÎTRE DE LA LAVE', masterTxt: '5 minutes sans perdre une goutte : +50 % de production pendant 2 min + coffre bonus !', masterChip: 'MAÎTRE DE LA LAVE +50 % · {t}', fireChip: 'INCENDIE -30 % · {t}', offChip: '{t} HORS SERVICE · {s}',
    guardT: 'PROTECTION DU MAGMA', guardTxt: 'Chaque goutte qui touche le sol fait baisser la stabilité du volcan. Récupération auto : {p} %', guard: { coll: ['Collecteurs de magma', '+5 % de récupération auto'], pump: ['Pompes à pression', 'Gouttes 6 % plus lentes'], drone: ['Drones récupérateurs', '+6 % de récupération auto'] }, salaCatch: 'Salamandres collectrices : +{p} %',
    adTest: 'MODE TEST : pub simulée', adNone: 'Pas de récompense : pub non terminée', adNoFill: 'Aucune pub disponible pour le moment', notEnough: 'Pas assez de {r}',
    welcome: 'Tes outils produisent le magma. Attrape les gouttes qui tombent et combats les monstres !',
  },
};
let LANG = 'en';
const T = k => { const g = o => k.split('.').reduce((a, p) => (a == null ? a : a[p]), o); const v = g(TXT[LANG]); return v !== undefined ? v : g(TXT.en); };
const F = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m));

/* ---------- 3.0 : roches, découverte guidée, prochain achat, gouttes bonus ---------- */
Object.assign(TXT.en, {
  onb: {
    s0: 'Tap the rock to break it!', s1: 'Buy your first pickaxe: it mines for you!', s2: 'Catch the golden drop! Missing it costs nothing.', s3: 'An egg! Tap it to hatch your first creature.',
    dropOk: 'Drops are a bonus: catch them for extra magma!', dropMiss: 'No problem: missed drops never cost anything.',
    doneT: 'SALAMANDER HATCHED!', doneTxt: 'Creatures help you forever. Your Salamander picks up the drops you miss. New tabs are unlocked: explore!', doneBtn: 'LET\'S GO!',
  },
  rock: { gold: 'GOLDEN ROCK x10!', crystal: 'CRYSTAL ROCK!', fossil: 'FOSSIL EGG!' },
  nbT: 'NEXT RECOMMENDED BUY', nbReady: 'Available now!', nbTap: 'Break rocks to earn magma', showAll: 'All tools', hideAll: 'Hide tools',
  rockInfo: 'Strength {n} · rock +{m}',
  tapHint: 'TAP THE ROCK',
  dropLost: '', dropHint: 'Golden drops are a bonus: catch them for extra magma!',
  guardT: 'DROP COLLECTORS', guardTxt: 'They catch bonus drops for you. Auto-catch: {p} %',
  masterTxt: '30 drops caught: +50 % production for 2 min + bonus chest!',
  welcome: 'Break rocks, buy tools and collect creatures. Nothing is ever lost!',
});
Object.assign(TXT.fr, {
  onb: {
    s0: 'Frappe la roche pour la casser !', s1: 'Achète ta première pioche : elle mine pour toi !', s2: 'Attrape la goutte dorée ! La rater ne coûte rien.', s3: 'Un œuf ! Touche-le pour faire éclore ta première créature.',
    dropOk: 'Les gouttes sont un bonus : attrape-les pour gagner plus de magma !', dropMiss: 'Pas grave : une goutte ratée ne coûte jamais rien.',
    doneT: 'SALAMANDRE ÉCLOSE !', doneTxt: 'Les créatures t\'aident pour toujours. Ta Salamandre ramasse les gouttes que tu rates. De nouveaux onglets sont débloqués : explore !', doneBtn: 'C\'EST PARTI !',
  },
  rock: { gold: 'ROCHE DORÉE x10 !', crystal: 'ROCHE DE CRISTAL !', fossil: 'ŒUF FOSSILE !' },
  nbT: 'PROCHAIN ACHAT RECOMMANDÉ', nbReady: 'Disponible !', nbTap: 'Casse des roches pour gagner du magma', showAll: 'Tous les outils', hideAll: 'Masquer les outils',
  rockInfo: 'Force {n} · roche +{m}',
  tapHint: 'FRAPPE LA ROCHE',
  dropLost: '', dropHint: 'Les gouttes dorées sont un bonus : attrape-les pour gagner plus !',
  guardT: 'COLLECTEURS DE GOUTTES', guardTxt: 'Ils attrapent les gouttes bonus pour toi. Récupération auto : {p} %',
  masterTxt: '30 gouttes attrapées : +50 % de production pendant 2 min + coffre bonus !',
  welcome: 'Casse des roches, achète des outils et collectionne des créatures. Tu ne perds jamais rien !',
});

/* ---------- 3.0 : 50 créatures (base · évolution 1 · évolution 2), équipe, œufs, collection ---------- */
(() => {
  const N = `sala|Salamander;Blazing Salamander;Solar Salamander|Salamandre;Salamandre ardente;Salamandre solaire
lezard|Ash Lizard;Ember Lizard;Volcano Lizard|Lézard de cendre;Lézard de braise;Lézard volcan
triton|Lava Newt;Bubbling Newt;Magma Newt|Triton de lave;Triton bouillonnant;Triton magmatique
gecko|Spark Gecko;Thunder Gecko;Lightning Gecko|Gecko étincelle;Gecko foudre;Gecko éclair
iguane|Ruby Iguana;Garnet Iguana;Royal Iguana|Iguane rubis;Iguane grenat;Iguane royal
basilic|Fiery Basilisk;Flaming Basilisk;Ancestral Basilisk|Basilic ardent;Basilic flamboyant;Basilic ancestral
reine|Salamander Queen;Incandescent Queen;Empress|Salamandre Reine;Reine incandescente;Impératrice
caillou|Living Pebble;Living Boulder;Stone Colossus|Caillou vivant;Rocher vivant;Colosse de pierre
scories|Slag Golem;Cast Golem;Steel Golem|Golem de scories;Golem de fonte;Golem d'acier
basalte|Little Basalt;Basalt;Titan Basalt|Petit basalte;Basalte;Basalte titan
ponce|Pumice;Floating Pumice;Celestial Pumice|Ponce;Ponce flottante;Ponce céleste
gcristal|Crystal Golem;Prism Golem;Diamond Golem|Golem de cristal;Golem prisme;Golem diamant
gardien|Magma Guardian;Heavy Guardian;Eternal Guardian|Gardien de magma;Gardien lourd;Gardien éternel
gobsi|Obsidian Golem;Polished Obsidian;Runic Obsidian|Golem d'obsidienne;Obsidien poli;Obsidien runique
cbasalte|Basalt Heart;Primordial Basalt;Basalt Titan|Cœur de Basalte;Basalte primordial;Titan de basalte
larve|Lava Larva;Lava Worm;Great Worm|Larve de lave;Ver de lave;Grand ver
vscories|Slag Worm;Drill Worm;Piercer Worm|Ver de scories;Ver foreur;Ver perceur
millep|Ember Centipede;Scolopendra;Infernal Scolopendra|Mille-pattes braise;Scolopendre;Scolopendre infernale
vsoufre|Sulfur Worm;Toxic Worm;Alchemist Worm|Ver de soufre;Ver toxique;Ver alchimiste
anguille|Magma Eel;Electric Eel;Abyss Eel|Anguille magmatique;Anguille électrique;Anguille des abysses
tunnelier|Tunneler;Borer;Devourer|Ver tunnelier;Tunnelier;Dévoreur
vprof|Deep Worm;Colossal Worm;World Worm|Ver des Profondeurs;Ver colossal;Ver du monde
hydre|Lava Hydra;Five-Headed Hydra;Nine-Headed Hydra|Hydre de Lave;Hydre à 5 têtes;Hydre à 9 têtes
moineau|Ash Sparrow;Fiery Sparrow;Ash Falcon|Moineau de cendre;Moineau ardent;Faucon de cendre
chauve|Ember Bat;Fiery Bat;Lava Vampire|Chauve-souris braise;Chauve-souris ardente;Vampire de lave
corbeau|Smoke Raven;Black Raven;Prophet Raven|Corbeau de fumée;Corbeau noir;Corbeau prophète
colibri|Flame Hummingbird;Solar Hummingbird;Astral Hummingbird|Colibri flamme;Colibri solaire;Colibri astral
aigle|Lava Eagle;Incandescent Eagle;King Eagle|Aigle de lave;Aigle incandescent;Aigle roi
hibou|Ember Owl;Great Horned Owl;Wise Owl|Hibou des braises;Grand-duc;Hibou sage
griffon|Volcanic Griffin;Fiery Griffin;Royal Griffin|Griffon volcanique;Griffon ardent;Griffon royal
phenix|Black Phoenix;Ash Phoenix;Eternal Phoenix|Phénix Noir;Phénix des cendres;Phénix éternel
dragonnet|Whelp;Young Dragon;Dragon|Dragonnet;Jeune dragon;Dragon
wyverne|Ember Wyvern;Fiery Wyvern;Alpha Wyvern|Wyverne de braise;Wyverne ardente;Wyverne alpha
drake|Basalt Drake;Armored Drake;Fortress Drake|Drake de basalte;Drake cuirassé;Drake forteresse
serpent|Sky Serpent;Winged Serpent;Cosmic Serpent|Serpent céleste;Serpent ailé;Serpent cosmique
dforge|Forge Dragon;Steel Dragon;Smith Dragon|Dragon de forge;Dragon d'acier;Dragon forgeron
dcristal|Crystal Dragon;Prism Dragon;Diamond Dragon|Dragon de cristal;Dragon prisme;Dragon diamant
dprim|Primordial Dragon;Ancient Dragon;Original Dragon|Dragon Primordial;Dragon ancien;Dragon originel
follet|Will-o'-Wisp;Dancing Wisp;Ancient Wisp|Feu follet;Follet dansant;Follet ancien
fantome|Smoke Ghost;Specter;Specter King|Fantôme de fumée;Spectre;Spectre roi
lanterne|Living Lantern;Fiery Lantern;Lighthouse|Lanterne vivante;Lanterne ardente;Phare
flamme|Blue Flame;Azure Flame;White Flame|Flamme bleue;Flamme azur;Flamme blanche
djinn|Ash Djinn;Fiery Djinn;Great Djinn|Djinn de cendre;Djinn ardent;Grand djinn
esprit|Volcano Spirit;Lava Keeper;Volcano Soul|Esprit du volcan;Gardien des laves;Âme du volcan
ifrit|Ifrit;Major Ifrit;Sovereign Ifrit|Ifrit;Ifrit majeur;Ifrit souverain
gforgeron|Smith Golem;Master Smith;Titan Smith|Golem forgeron;Maître forgeron;Forgeron des Titans
oracle|Ash Oracle;Fiery Oracle;Rift Oracle|Oracle des cendres;Oracle ardent;Oracle du Rift
titanE|Sleeping Titan;Awakened Titan;Sovereign Titan|Titan endormi;Titan éveillé;Titan souverain
jumeaux|Magma Twins;United Twins;Twin Colossus|Jumeaux Magmatiques;Jumeaux unis;Colosse jumeau
gardienR|Rift Guardian;Awakened Rift;Infinite Rift|Gardien du Rift;Rift éveillé;Rift infini`;
  const en = {}, fr = {};
  N.split('\n').forEach(l => { const [id, a, b] = l.split('|'); en[id] = a.split(';'); fr[id] = b.split(';'); });
  TXT.en.crea = en; TXT.fr.crea = fr;
})();
Object.assign(TXT.en, {
  rar: ['Common', 'Rare', 'Epic', 'Legendary', 'Mythic'],
  role: { coll: 'Collector', frap: 'Striker', prod: 'Producer', chas: 'Hunter', sout: 'Support' },
  roleFx: { coll: '+{v} % drops', frap: '+{v} % rocks', prod: '+{v} % production', chas: '+{v} % hunting', sout: '+{v} % offline' },
  fam: { sala: 'Salamanders', golem: 'Golems', worm: 'Worms', bird: 'Firebirds', dragon: 'Dragons', spirit: 'Spirits' },
  synTxt: { sala: ['+15 % drops', 'missed drops 100 %'], golem: ['+20 % production', '+50 % production'], worm: ['+25 % embers', 'rocks 1 hit easier'], bird: ['Rushes +3 s', 'Rushes start x4'], dragon: ['+20 % boss damage', '+1 heart vs bosses'], spirit: ['+20 % offline', 'offline +4 h'] },
  teamT: 'TEAM', slotFree: 'Free slot', eggT: 'EGGS', eggN: ['Common', 'Rare', 'Epic', 'Legendary'], myCrea: 'MY CREATURES', all: 'All', noCrea: 'Hatch eggs or defeat wild creatures to catch them!',
  equip: 'TEAM', unequip: 'REMOVE', evoAt: 'evolves Lv {n}', evoMax: 'final form', teamFull: 'Team full (4): remove a creature first', joinedTeam: 'joins your team!',
  evolved: 'EVOLUTION!', evolvedTxt: 'Its bonus grows stronger!', fragGot: 'Fragment of {c}: {a}/{b}', fragN: 'Fragments {a}/{b}', caught: 'CAUGHT!',
  wildNew: 'New wild creature: {m}! Defeat it to catch it!', monAppear: 'Wild {m}! Tap it!',
  srcZone: 'Wild · {z}', srcBoss: 'Boss · {b}', srcFrag: 'Fragments · {b}', srcEvent: 'Sky Dragon event', srcTitan: '4th Titan awakening',
  collT: 'COLLECTION {a}/{b}', collSeen: 'discovered', collOwn: 'owned', collMax: 'final form', prodS: 'production', collTierOk: 'Collection {p} %: +{v} % production forever!',
  collTxt: 'Seen = 1 point, owned = 2, final form (Lv 50) = 3. Duplicates turn into embers.',
  tabs: Object.assign({}, TXT.en.tabs, { dex: 'COLLECTION' }), tabsS: Object.assign({}, TXT.en.tabsS, { dex: 'COLL.' }),
});
Object.assign(TXT.fr, {
  rar: ['Commune', 'Rare', 'Épique', 'Légendaire', 'Mythique'],
  role: { coll: 'Collecteur', frap: 'Frappeur', prod: 'Producteur', chas: 'Chasseur', sout: 'Soutien' },
  roleFx: { coll: '+{v} % gouttes', frap: '+{v} % roches', prod: '+{v} % production', chas: '+{v} % chasse', sout: '+{v} % hors ligne' },
  fam: { sala: 'Salamandres', golem: 'Golems', worm: 'Vers', bird: 'Oiseaux de feu', dragon: 'Dragons', spirit: 'Esprits' },
  synTxt: { sala: ['+15 % gouttes', 'gouttes ratées 100 %'], golem: ['+20 % production', '+50 % production'], worm: ['+25 % braises', 'roches 1 frappe plus tôt'], bird: ['Ruées +3 s', 'Ruées à x4'], dragon: ['+20 % dégâts aux boss', '+1 cœur contre les boss'], spirit: ['+20 % hors ligne', 'hors ligne +4 h'] },
  teamT: 'ÉQUIPE', slotFree: 'Place libre', eggT: 'ŒUFS', eggN: ['Commun', 'Rare', 'Épique', 'Légendaire'], myCrea: 'MES CRÉATURES', all: 'Toutes', noCrea: 'Fais éclore des œufs ou bats des créatures sauvages pour les capturer !',
  equip: 'ÉQUIPE', unequip: 'RETIRER', evoAt: 'évolue niv. {n}', evoMax: 'forme finale', teamFull: 'Équipe pleine (4) : retire d\'abord une créature', joinedTeam: 'rejoint ton équipe !',
  evolved: 'ÉVOLUTION !', evolvedTxt: 'Son bonus devient plus puissant !', fragGot: 'Fragment de {c} : {a}/{b}', fragN: 'Fragments {a}/{b}', caught: 'CAPTURÉ !',
  wildNew: 'Nouvelle créature sauvage : {m} ! Bats-la pour la capturer !', monAppear: '{m} sauvage ! Frappe-le !',
  srcZone: 'Sauvage · {z}', srcBoss: 'Boss · {b}', srcFrag: 'Fragments · {b}', srcEvent: 'Évènement Dragon céleste', srcTitan: 'Réveil du 4e Titan',
  collT: 'COLLECTION {a}/{b}', collSeen: 'découvertes', collOwn: 'possédées', collMax: 'formes finales', prodS: 'production', collTierOk: 'Collection {p} % : +{v} % de production pour toujours !',
  collTxt: 'Vue = 1 point, possédée = 2, forme finale (niv. 50) = 3. Les doublons se transforment en braises.',
  tabs: Object.assign({}, TXT.fr.tabs, { dex: 'COLLECTION' }), tabsS: Object.assign({}, TXT.fr.tabsS, { dex: 'COLL.' }),
});
Object.assign(TXT.en, { rushT: 'MAGMA RUSH!', rushOffer: 'TAP TO START · 25 s, everything x3', rushHeat: 'Hit faster: the heat raises the multiplier up to x5. At 100 % the volcano explodes in a bonus!', rushAd: 'AD · +15 s OF RUSH', rushExt: 'Rush extended by 15 s!', rushDone: 'Rush over!', rushBoom: 'BOOM! Rush exploded!', rushDrops: '{n} drops', newRec: 'NEW RECORD!' });
Object.assign(TXT.fr, { rushT: 'RUÉE MAGMATIQUE !', rushOffer: 'TOUCHE POUR LANCER · 25 s, tout x3', rushHeat: 'Frappe vite : la chaleur fait monter le multiplicateur jusqu\'à x5. À 100 %, le volcan explose en bonus !', rushAd: 'PUB · +15 s DE RUÉE', rushExt: 'Ruée prolongée de 15 s !', rushDone: 'Ruée terminée !', rushBoom: 'BOUM ! La Ruée explose !', rushDrops: '{n} gouttes', newRec: 'NOUVEAU RECORD !' });
Object.assign(TXT.en, {
  zones: { crater: ['Active Crater', 'Embers'], forest: ['Charred Forest', 'Embers x2'], canyon: ['Lava Canyon', 'Obsidian'], cave: ['Crystal Cave', 'Fire Crystals'], forge: ['Magma Temple', 'Runes'], temple: ['Ashlands', 'Runes x2'], isle: ['Volcanic Rift', 'Obsidian x3'], rift: ['Infernal Rift', 'Crystals x3'] },
  bosses: { b0: 'Crater Warden', b1: 'Salamander Queen', b2: 'Basalt Golem', b3: 'Deep Worm', b4: 'Lava Hydra', b5: 'Black Phoenix', b6: 'Cursed Smith', b7: 'Primordial Dragon', w0: 'Magma Twins', w1: 'Heart of the Rift' },
  tools: { pickB: ['Basalt Pickaxe', 'Stronger hits on rocks'], pickO: ['Drill', 'Rocks crack faster'], drillM: ['Lava Pump', 'Steady flow of magma'], drillI: ['Foundry', 'Smelts magma at scale'], extract: ['Excavator', 'Digs the deep chamber'], titan: ['Artificial Heart', 'A second heart for the volcano'] },
  toolEvo: { pickB: ['Iron Pickaxe', 'Obsidian Pickaxe', 'Runic Pickaxe'], pickO: ['Twin Drill', 'Steam Drill', 'Inferno Drill'], drillM: ['Triple Pump', 'Giant Pump', 'Titanic Pump'], drillI: ['Foundry II', 'Blast Furnace', 'Titan Forge'], extract: ['Excavator II', 'Tunnel Borer', 'Devourer'], titan: ['Heart II', 'Twin Heart', 'Underground Sun'] },
  bigEvo: 'EVOLUTION!', nextEvo: 'evolves Lv {n}',
  mapTxt: 'Defeat each zone boss to open the next zone. Every zone: production x1.35, new creatures, a unique boss.',
  zoneOpened: 'New zone available: {z}!', needTitans: 'Awaken 4 Titans ({n}/4)',
  bossTap: 'TAP TO HIT · SWIPE TO DODGE', bossPhase: ['PHASE 2: THE BOSS IS ENRAGED!', 'FINAL PHASE!'], phaseL: 'Phase', weakHit: 'WEAK POINT x3!', shielded: 'SHIELD', bossHeal: 'BOSS HEALS', bossKeep: '50 % of your damage is kept for the next try.', bossRetry: 'RETRY NOW', bossRevive: 'AD · +2 HEARTS',
  depthBoss: 'Depth {n} Guardian', depthWin: 'DEPTH {n} CLEARED!', depthRec: 'Record:', depthNext: 'DEPTH {n}',
  endT: 'THE RIFT IS SEALED', endTxt: 'The Heart of the Rift is defeated. The four Titans watch over the volcano again, and the magma flows in peace. But deep below, something stirs… The Depths are open: how far can you go?', endBtn: 'TO THE DEPTHS!',
});
Object.assign(TXT.fr, {
  zones: { crater: ['Cratère Actif', 'Braises'], forest: ['Forêt Calcinée', 'Braises x2'], canyon: ['Canyon de Lave', 'Obsidienne'], cave: ['Grotte Cristalline', 'Cristaux de feu'], forge: ['Temple du Magma', 'Runes'], temple: ['Terres de Cendres', 'Runes x2'], isle: ['Rift Volcanique', 'Obsidienne x3'], rift: ['Rift Infernal', 'Cristaux x3'] },
  bosses: { b0: 'Gardien du Cratère', b1: 'Reine Salamandre', b2: 'Golem de Basalte', b3: 'Ver des Profondeurs', b4: 'Hydre de Lave', b5: 'Phénix Noir', b6: 'Forgeron Maudit', b7: 'Dragon Primordial', w0: 'Jumeaux Magmatiques', w1: 'Cœur du Rift' },
  tools: { pickB: ['Pioche Basalte', 'Frappes plus fortes sur les roches'], pickO: ['Foreuse', 'Les roches cèdent plus vite'], drillM: ['Pompe à Lave', 'Flux continu de magma'], drillI: ['Fonderie', 'Fond le magma en masse'], extract: ['Excavatrice', 'Creuse la chambre profonde'], titan: ['Cœur Artificiel', 'Un second cœur pour le volcan'] },
  toolEvo: { pickB: ['Pioche de fer', 'Pioche d\'obsidienne', 'Pioche runique'], pickO: ['Foreuse double', 'Foreuse à vapeur', 'Foreuse infernale'], drillM: ['Pompe triple', 'Pompe géante', 'Pompe titanesque'], drillI: ['Fonderie II', 'Haut-fourneau', 'Forge des Titans'], extract: ['Excavatrice II', 'Tunnelier', 'Dévoreuse'], titan: ['Cœur II', 'Double cœur', 'Soleil souterrain'] },
  bigEvo: 'ÉVOLUTION !', nextEvo: 'évolue niv. {n}',
  mapTxt: 'Bats le boss de chaque zone pour ouvrir la suivante. Chaque zone : production x1,35, nouvelles créatures, un boss unique.',
  zoneOpened: 'Nouvelle zone disponible : {z} !', needTitans: 'Réveille 4 Titans ({n}/4)',
  bossTap: 'TOUCHE POUR FRAPPER · GLISSE POUR ESQUIVER', bossPhase: ['PHASE 2 : LE BOSS ENRAGE !', 'PHASE FINALE !'], phaseL: 'Phase', weakHit: 'POINT FAIBLE x3 !', shielded: 'BOUCLIER', bossHeal: 'LE BOSS SE SOIGNE', bossKeep: '50 % de tes dégâts sont gardés pour la prochaine tentative.', bossRetry: 'RÉESSAYER', bossRevive: 'PUB · +2 CŒURS',
  depthBoss: 'Gardien des Profondeurs {n}', depthWin: 'PROFONDEUR {n} VAINCUE !', depthRec: 'Record :', depthNext: 'PROFONDEUR {n}',
  endT: 'LE RIFT EST SCELLÉ', endTxt: 'Le Cœur du Rift est vaincu. Les quatre Titans veillent de nouveau sur le volcan et le magma coule en paix. Mais tout au fond, quelque chose remue… Les Profondeurs sont ouvertes : jusqu\'où iras-tu ?', endBtn: 'VERS LES PROFONDEURS !',
});
Object.assign(TXT.en, { offT: 'WHILE YOU WERE AWAY', offMagma: 'Magma produced', offDrops: 'Drops collected by your creatures', offFound: 'Found by your creatures', offEggs: 'Eggs found', streak: 'Day {n} · never resets' });
Object.assign(TXT.fr, { offT: 'PENDANT VOTRE ABSENCE', offMagma: 'Magma produit', offDrops: 'Gouttes ramassées par tes créatures', offFound: 'Trouvé par tes créatures', offEggs: 'Œufs trouvés', streak: 'Jour {n} · jamais de remise à zéro' });
(() => {
  const en = { titans: ['Titan awakener', 'Awaken {n} Titan(s)'], flawless: ['Not a scratch', 'Beat {n} bosses without losing a heart'], depth: ['Guardian of the Depths', 'Reach depth {n}'], collmax: ['Ultimate collector', '{n} creatures in final form'], riftfast: ['Rift Master', 'Seal the Rift in less than 3 days'] };
  const fr = { titans: ['Éveilleur de Titans', 'Réveille {n} Titan(s)'], flawless: ['Sans une égratignure', 'Bats {n} boss sans perdre un cœur'], depth: ['Gardien des Profondeurs', 'Atteins la profondeur {n}'], collmax: ['Collectionneur absolu', '{n} créatures en forme finale'], riftfast: ['Maître du Rift', 'Scelle le Rift en moins de 3 jours'] };
  Object.assign(TXT.en.ach, en); Object.assign(TXT.fr.ach, fr);
})();
Object.assign(TXT.en, {
  titansT: 'THE 4 TITANS', titanN: ['Obsidian Titan', 'Ash Titan', 'Forge Titan', 'Primordial Titan'],
  titanFx: ['Production x2 forever · Titan drops appear', 'Production x2 · special rocks twice as often', 'Production x2 · Rushes 30 % more frequent', 'Production x2 · the Infernal Rift opens · Sleeping Titan joins you'],
  titanNeed: 'Defeat {b} to awaken it', titansProd: 'Titans production', awakenTxt: 'Awakening a Titan restarts magma, tools and zones, but you keep creatures, artifacts, collection, talents and level, and gain a permanent bonus.',
  awakenBtn: 'AWAKEN THE {t} · +{n} souls', awakenTitle: 'AWAKEN A TITAN?', titanAwake: 'A TITAN AWAKENS!',
  keepT: 'You keep', keepL: 'creatures, artifacts, collection, talents, level, records', resetT: 'Restarts', resetL: 'magma, tools, zones (bosses to beat again)',
  depthT: 'THE DEPTHS', depthTxt: 'Endless floors of ever stronger guardians. Every 10 floors: a legendary egg.',
  weeklyT: 'WEEKLY CHALLENGE · BEST RUSH', weeklyTxt: 'Score = magma gained during one Rush, in seconds of production. Resets every Monday.', weeklyScore: 'Your best score this week', lbOpen: 'SEE THE LEADERBOARD',
  recT: 'PERSONAL RECORDS', recRush: 'Best Rush', recCombo: 'Longest combo', recDepth: 'Deepest floor', recFlaw: 'Flawless bosses', recRift: 'Rift sealed in',
});
Object.assign(TXT.fr, {
  titansT: 'LES 4 TITANS', titanN: ['Titan d\'Obsidienne', 'Titan des Cendres', 'Titan de la Forge', 'Titan Primordial'],
  titanFx: ['Production x2 pour toujours · les gouttes de Titan apparaissent', 'Production x2 · roches spéciales deux fois plus fréquentes', 'Production x2 · Ruées 30 % plus fréquentes', 'Production x2 · le Rift Infernal s\'ouvre · le Titan endormi te rejoint'],
  titanNeed: 'Bats {b} pour le réveiller', titansProd: 'production des Titans', awakenTxt: 'Réveiller un Titan relance magma, outils et zones, mais tu gardes créatures, artefacts, collection, talents et niveau, et tu gagnes un bonus permanent.',
  awakenBtn: 'RÉVEILLER LE {t} · +{n} âmes', awakenTitle: 'RÉVEILLER UN TITAN ?', titanAwake: 'UN TITAN SE RÉVEILLE !',
  keepT: 'Tu gardes', keepL: 'créatures, artefacts, collection, talents, niveau, records', resetT: 'Repart à zéro', resetL: 'magma, outils, zones (boss à rebattre)',
  depthT: 'LES PROFONDEURS', depthTxt: 'Des étages sans fin de gardiens toujours plus forts. Tous les 10 étages : un œuf légendaire.',
  weeklyT: 'DÉFI DE LA SEMAINE · MEILLEURE RUÉE', weeklyTxt: 'Score = magma gagné pendant une Ruée, en secondes de production. Remise à zéro chaque lundi.', weeklyScore: 'Ton meilleur score cette semaine', lbOpen: 'VOIR LE CLASSEMENT',
  recT: 'RECORDS PERSONNELS', recRush: 'Meilleure Ruée', recCombo: 'Plus long combo', recDepth: 'Étage le plus profond', recFlaw: 'Boss sans une égratignure', recRift: 'Rift scellé en',
});
Object.assign(TXT.en, {
  rushOffer: 'TAP TO START · x3 → x20, cash out before it explodes!', rushCash: 'CASH OUT', rushNext: 'x{m} in {t}s', rushMax: 'MAX MULTIPLIER!', heatL: 'HEAT',
  rushAd: 'AD · COOL DOWN -35 % HEAT', rushCooled: 'The volcano cools down!', rushSurge: 'HEAT SURGE!', rushBoom: 'EXPLOSION!', rushLost: 'The Rush bank ({v}) is lost. Nothing else.', rushCashed: 'CASHED OUT!', rushDone: 'The Rush calms down: cashed out.',
  pressL: 'PRESSURE', eruptL: 'ERUPTION', eruptStart: 'ERUPTION! Magma rain, rare monsters, better loot. Tap the lava bombs!', eruptEnd: 'Eruption over!', eruptBombs: '{n} bombs defused', eruptLost: 'KO: the eruption loot is lost (everything else is kept).',
  eliteN: { dragon: 'Ember Dragon', worm: 'Giant Worm', golem: 'Mad Golem', sala: 'Furious Salamander', bird: 'Wild Griffin', spirit: 'Wandering Ifrit' },
  eliteTxt: 'A dangerous creature! Big rewards if you win. If you lose, it just runs away.', eliteIgnore: 'IGNORE', eliteFight: 'FIGHT!', eliteGone: 'The dangerous creature left.',
  eliteWin: 'ELITE DEFEATED!', eliteCatch: 'Chance to catch an epic creature of its family!', eliteFled: 'IT RAN AWAY', eliteFledTxt: 'No loss: only this fight\'s loot escapes you.',
  koTxt: 'You keep everything. Only {e} is lost.', koWhy: { boss: 'this fight\'s loot', eruption: 'the eruption loot', elite: 'this fight\'s loot' }, koBoss: 'Hearts come back in a few seconds.',
  enrBtn: 'ENRAGED x3', enrWin: 'ENRAGED BOSS DEFEATED!', enrRelic: 'Unique relic: +5 % production forever!', enrLose: 'Only the enraged bonus is lost.', relicT: 'Enraged relic',
});
Object.assign(TXT.fr, {
  rushOffer: 'TOUCHE POUR LANCER · x3 → x20, encaisse avant l\'explosion !', rushCash: 'ENCAISSER', rushNext: 'x{m} dans {t} s', rushMax: 'MULTIPLICATEUR MAX !', heatL: 'CHALEUR',
  rushAd: 'PUB · REFROIDIR -35 % DE CHALEUR', rushCooled: 'Le volcan refroidit !', rushSurge: 'POUSSÉE DE CHALEUR !', rushBoom: 'EXPLOSION !', rushLost: 'La cagnotte de la Ruée ({v}) est perdue. Rien d\'autre.', rushCashed: 'ENCAISSÉ !', rushDone: 'La Ruée s\'apaise : encaissé.',
  pressL: 'PRESSION', eruptL: 'ÉRUPTION', eruptStart: 'ÉRUPTION ! Pluie de magma, monstres rares, meilleur butin. Touche les bombes de lave !', eruptEnd: 'Éruption terminée !', eruptBombs: '{n} bombes désamorcées', eruptLost: 'KO : le butin de l\'éruption est perdu (tout le reste est gardé).',
  eliteN: { dragon: 'Dragon de braise', worm: 'Ver géant', golem: 'Golem fou', sala: 'Salamandre furieuse', bird: 'Griffon sauvage', spirit: 'Ifrit errant' },
  eliteTxt: 'Une créature dangereuse ! Grosses récompenses si tu gagnes. Si tu perds, elle s\'enfuit simplement.', eliteIgnore: 'IGNORER', eliteFight: 'COMBATTRE !', eliteGone: 'La créature dangereuse est partie.',
  eliteWin: 'ÉLITE VAINCUE !', eliteCatch: 'Chance de capturer une créature épique de sa famille !', eliteFled: 'ELLE S\'ENFUIT', eliteFledTxt: 'Aucune perte : seul le butin de ce combat t\'échappe.',
  koTxt: 'Tu gardes tout. Seul {e} est perdu.', koWhy: { boss: 'le butin de ce combat', eruption: 'le butin de l\'éruption', elite: 'le butin de ce combat' }, koBoss: 'Tes cœurs reviennent dans quelques secondes.',
  enrBtn: 'ENRAGÉ x3', enrWin: 'BOSS ENRAGÉ VAINCU !', enrRelic: 'Relique unique : +5 % de production pour toujours !', enrLose: 'Seul le bonus du mode enragé est perdu.', relicT: 'Relique enragée',
});
Object.assign(TXT.en, { eggChoice: '{e} egg', eggChoiceTxt: 'Open it now, or incubate it 15 min: rare x2, epic x3… but 20 % risk of a partial failure (one rarity lower).', eggOpen: 'OPEN NOW', eggIncub: 'INCUBATE 15 MIN', incubFull: 'Incubator full', incubT: 'INCUBATOR', incubEmpty: 'Empty', incubOpen: 'HATCH', incubFail: 'Partial failure! The egg cracked: one rarity lower, +{n} embers.' });
Object.assign(TXT.fr, { eggChoice: 'Œuf {e}', eggChoiceTxt: 'Ouvre-le tout de suite, ou incube-le 15 min : rare x2, épique x3… mais 20 % de risque d\'échec partiel (une rareté de moins).', eggOpen: 'OUVRIR', eggIncub: 'INCUBER 15 MIN', incubFull: 'Incubateur plein', incubT: 'INCUBATEUR', incubEmpty: 'Vide', incubOpen: 'ÉCLORE', incubFail: 'Échec partiel ! L\'œuf s\'est fêlé : une rareté de moins, +{n} braises.' });
Object.assign(TXT.en, { bossTapD: 'CLICK TO HIT · ← → OR A / D TO DODGE', rushOfferD: 'CLICK TO START · x3 → x20, cash out before it explodes!', onb: Object.assign({}, TXT.en.onb, { s0: 'Hit the rock to break it!', s3: 'An egg! Open it to hatch your first creature.' }) });
Object.assign(TXT.fr, { bossTapD: 'CLIQUE POUR FRAPPER · ← → OU Q / D POUR ESQUIVER', rushOfferD: 'CLIQUE POUR LANCER · x3 → x20, encaisse avant l\'explosion !', onb: Object.assign({}, TXT.fr.onb, { s3: 'Un œuf ! Ouvre-le pour faire éclore ta première créature.' }) });

// Ashen Vigil — game content. Stats: might, wits, will, agility.

const heroes = {
  warden: { name: 'Warden Ysolde', cls: 'warden', hp: 9, res: 5, stats: { might: 4, wits: 2, will: 3, agility: 2 },
    blurb: 'Oath-bound shield of the vigil. Hits hard, takes harder.',
    deck: ['mace', 'shield', 'rally', 'rally', 'bulwark', 'bulwark', 'smite', 'smite', 'draught', 'draught', 'purse', 'grit', 'grit', 'dagger', 'nerve'] },
  hexblade: { name: 'Corvin the Hexblade', cls: 'hexblade', hp: 7, res: 7, stats: { might: 2, wits: 3, will: 4, agility: 2 },
    blurb: 'Bargains with the dark he hunts. Fights with Will.',
    deck: ['cursedEdge', 'shadowbolt', 'shadowbolt', 'ashward', 'ashward', 'dread', 'dread', 'pact', 'pact', 'lantern', 'draught', 'purse', 'grit', 'grit', 'nerve'] },
  ranger: { name: 'Maren Thornstep', cls: 'ranger', hp: 7, res: 6, stats: { might: 3, wits: 3, will: 2, agility: 4 },
    blurb: 'Swift tracker of the ashwood. Moves fast, finds trails.',
    deck: ['longbow', 'trackersEye', 'trackersEye', 'quickstep', 'quickstep', 'snare', 'snare', 'keen', 'keen', 'lantern', 'draught', 'purse', 'grit', 'grit', 'dagger'] },
  lorekeeper: { name: 'Archivist Oduya', cls: 'lorekeeper', hp: 6, res: 8, stats: { might: 1, wits: 5, will: 3, agility: 2 },
    blurb: 'Reads the rift like a book. Best at finding clues.',
    deck: ['tome', 'insight', 'insight', 'deduction', 'deduction', 'seal', 'study', 'study', 'lantern', 'draught', 'draught', 'purse', 'grit', 'grit', 'dagger'] },
  pyromancer: { name: 'Ignis Vale', cls: 'pyromancer', hp: 6, res: 7, stats: { might: 1, wits: 3, will: 5, agility: 2 },
    blurb: 'Burns the rift away, and a little of herself with it.',
    deck: ['emberStaff', 'fireball', 'fireball', 'flameLash', 'flameLash', 'kindle', 'kindle', 'cinderPact', 'cinderPact', 'draught', 'draught', 'purse', 'grit', 'grit', 'nerve'] },
  mender: { name: 'Sister Halwen', cls: 'mender', hp: 7, res: 7, stats: { might: 2, wits: 3, will: 4, agility: 2 },
    blurb: 'Keeps the vigil standing. Heals everyone beside her.',
    deck: ['satchel', 'mend', 'mend', 'mend', 'soothe', 'soothe', 'triage', 'triage', 'blessing', 'blessing', 'lantern', 'dagger', 'purse', 'grit', 'grit'] },
  skald: { name: 'Brann the Skald', cls: 'skald', hp: 7, res: 7, stats: { might: 2, wits: 3, will: 3, agility: 3 },
    blurb: 'His songs give the party coin, cards and extra actions.',
    deck: ['lute', 'warSong', 'warSong', 'tale', 'tale', 'verse', 'verse', 'encore', 'encore', 'lantern', 'dagger', 'draught', 'purse', 'grit', 'grit'] },
  shade: { name: 'Nyx Halloway', cls: 'shade', hp: 6, res: 6, stats: { might: 2, wits: 3, will: 2, agility: 5 },
    blurb: 'A thief in the ash. Slips past foes and strikes from shadow.',
    deck: ['cloak', 'backstab', 'backstab', 'vanish', 'vanish', 'lift', 'lift', 'nimble', 'nimble', 'lantern', 'dagger', 'draught', 'purse', 'grit', 'grit'] },
  gravecaller: { name: 'Morrow the Gravecaller', cls: 'gravecaller', hp: 6, res: 8, stats: { might: 1, wits: 4, will: 4, agility: 1 },
    blurb: 'Speaks with the dead for secrets and drains the living.',
    deck: ['boneCharm', 'drain', 'drain', 'commune', 'commune', 'deathsight', 'deathsight', 'gravewall', 'gravewall', 'lantern', 'draught', 'draught', 'purse', 'grit', 'grit'] },
  berserker: { name: 'Ragna Ironhowl', cls: 'berserker', hp: 10, res: 4, stats: { might: 5, wits: 1, will: 2, agility: 3 },
    blurb: 'All fury, little fear. Trades blood for more attacks.',
    deck: ['greataxe', 'cleave', 'cleave', 'bloodRage', 'bloodRage', 'roar', 'roar', 'shakeoff', 'shakeoff', 'dagger', 'nerve', 'draught', 'purse', 'grit', 'grit'] },
};

// type: asset (stays in play, mods), event (one-shot, play), skill (commit to tests for icons)
const cards = {
  // neutral
  lantern: { name: 'Hooded Lantern', cls: 'neutral', type: 'asset', cost: 2, mods: { invest: 1 }, text: '+1 when investigating.' },
  dagger: { name: 'Silver Dagger', cls: 'neutral', type: 'asset', cost: 1, mods: { fight: 1 }, text: '+1 when fighting.' },
  draught: { name: 'Healing Draught', cls: 'neutral', type: 'event', cost: 1, play: { heal: 3 }, text: 'Heal 3 Health.' },
  purse: { name: "Pilgrim's Purse", cls: 'neutral', type: 'event', cost: 0, fast: true, play: { gain: 3 }, text: 'Fast. Gain 3 coin.' },
  grit: { name: 'Grit', cls: 'neutral', type: 'skill', icons: { wild: 1 }, onSuccess: { draw: 1 }, text: 'Commit: +1 to any test. On success, draw 1.' },
  nerve: { name: 'Steady Nerve', cls: 'neutral', type: 'skill', icons: { will: 1, agility: 1 }, text: 'Commit: +1 Will or Agility.' },
  // warden
  mace: { name: 'Oathmace', cls: 'warden', type: 'asset', cost: 3, mods: { fight: 1, dmg: 1 }, text: 'Fight +1. Attacks deal +1 damage.' },
  shield: { name: 'Shield of Dawn', cls: 'warden', type: 'asset', cost: 3, mods: { hp: 2 }, text: '+2 max Health.' },
  rally: { name: 'Rallying Cry', cls: 'warden', type: 'event', cost: 1, play: { healResAll: 2 }, text: 'Every hero here recovers 2 Resolve.' },
  bulwark: { name: 'Bulwark', cls: 'warden', type: 'skill', icons: { might: 2 }, text: 'Commit: +2 Might.' },
  smite: { name: 'Smite', cls: 'warden', type: 'event', cost: 2, play: { attack: { stat: 'might', bonus: 2, dmg: 2 } }, text: 'Fight with Might +2. Deals 2 damage.' },
  // hexblade
  cursedEdge: { name: 'Cursed Edge', cls: 'hexblade', type: 'asset', cost: 3, mods: { fightStat: 'will', dmg: 1 }, text: 'Fight using Will. Attacks deal +1 damage.' },
  shadowbolt: { name: 'Shadow Bolt', cls: 'hexblade', type: 'event', cost: 2, play: { attack: { stat: 'will', bonus: 1, dmg: 2 } }, text: 'Fight with Will +1. Deals 2 damage.' },
  ashward: { name: 'Ash Ward', cls: 'hexblade', type: 'event', cost: 1, play: { healRes: 3 }, text: 'Recover 3 Resolve.' },
  dread: { name: 'Dread Focus', cls: 'hexblade', type: 'skill', icons: { will: 2 }, text: 'Commit: +2 Will.' },
  pact: { name: 'Dark Pact', cls: 'hexblade', type: 'event', cost: 0, fast: true, play: { horror: 1, gain: 2, draw: 1 }, text: 'Fast. Take 1 horror: gain 2 coin, draw 1.' },
  // ranger
  longbow: { name: 'Ashwood Longbow', cls: 'ranger', type: 'asset', cost: 3, mods: { fight: 1, dmg: 1 }, text: 'Fight +1. Attacks deal +1 damage.' },
  trackersEye: { name: "Tracker's Eye", cls: 'ranger', type: 'event', cost: 1, play: { clue: 1 }, text: 'Find 1 clue here, no test.' },
  quickstep: { name: 'Quickstep', cls: 'ranger', type: 'event', cost: 0, fast: true, play: { move: true }, text: 'Fast. Move to a connected place.' },
  snare: { name: 'Snare', cls: 'ranger', type: 'event', cost: 1, play: { exhaust: true }, text: 'Exhaust an enemy here (it will not attack this round).' },
  keen: { name: 'Keen Senses', cls: 'ranger', type: 'skill', icons: { agility: 1, wits: 1 }, text: 'Commit: +1 Agility or Wits.' },
  // lorekeeper
  tome: { name: 'Annotated Codex', cls: 'lorekeeper', type: 'asset', cost: 2, mods: { invest: 1, res: 1 }, text: 'Investigate +1. +1 max Resolve.' },
  insight: { name: 'Flash of Insight', cls: 'lorekeeper', type: 'event', cost: 1, play: { draw: 3 }, text: 'Draw 3 cards.' },
  deduction: { name: 'Deduction', cls: 'lorekeeper', type: 'skill', icons: { wits: 1 }, onSuccess: { clue: 1 }, text: 'Commit: +1 Wits. If you find a clue, find 1 more.' },
  seal: { name: 'Warding Sigil', cls: 'lorekeeper', type: 'event', cost: 2, play: { doom: -1 }, text: 'Remove 1 doom.' },
  study: { name: 'Careful Study', cls: 'lorekeeper', type: 'skill', icons: { wits: 2 }, text: 'Commit: +2 Wits.' },
  // upgrades (level = XP cost)
  mace2: { name: 'Oathmace, Rekindled', cls: 'warden', type: 'asset', cost: 3, level: 2, upgradeOf: 'mace', mods: { fight: 2, dmg: 1 }, text: 'Fight +2. Attacks deal +1 damage.' },
  aegis: { name: 'Aegis of the Vigil', cls: 'warden', type: 'asset', cost: 4, level: 3, mods: { hp: 3, res: 1 }, text: '+3 max Health, +1 max Resolve.' },
  shadowbolt2: { name: 'Umbral Bolt', cls: 'hexblade', type: 'event', cost: 2, level: 2, upgradeOf: 'shadowbolt', play: { attack: { stat: 'will', bonus: 2, dmg: 3 } }, text: 'Fight with Will +2. Deals 3 damage.' },
  eclipse: { name: 'Black Eclipse', cls: 'hexblade', type: 'event', cost: 3, level: 4, play: { aoe: 3 }, text: 'Deal 3 damage to every enemy here.' },
  longbow2: { name: 'Thornheart Longbow', cls: 'ranger', type: 'asset', cost: 3, level: 2, upgradeOf: 'longbow', mods: { fight: 2, dmg: 1 }, text: 'Fight +2. Attacks deal +1 damage.' },
  huntersMark: { name: "Hunter's Mark", cls: 'ranger', type: 'event', cost: 1, level: 3, play: { attack: { stat: 'agility', bonus: 3, dmg: 3 } }, text: 'Fight with Agility +3. Deals 3 damage.' },
  tome2: { name: 'Codex of the Rift', cls: 'lorekeeper', type: 'asset', cost: 2, level: 2, upgradeOf: 'tome', mods: { invest: 2, res: 2 }, text: 'Investigate +2. +2 max Resolve.' },
  revelation: { name: 'Revelation', cls: 'lorekeeper', type: 'event', cost: 2, level: 3, play: { clue: 2 }, text: 'Find 2 clues here, no test.' },
  elixir: { name: 'Vigil Elixir', cls: 'neutral', type: 'event', cost: 1, level: 1, play: { heal: 3, healRes: 3 }, text: 'Heal 3 Health and 3 Resolve.' },
  relic: { name: 'Saint\'s Relic', cls: 'neutral', type: 'asset', cost: 2, level: 2, mods: { hp: 1, res: 1, invest: 1 }, text: '+1 max Health and Resolve. Investigate +1.' },
  lucky: { name: 'Fortune Favors', cls: 'neutral', type: 'skill', level: 1, icons: { wild: 2 }, text: 'Commit: +2 to any test.' },
  // pyromancer
  emberStaff: { name: 'Ember Staff', cls: 'pyromancer', type: 'asset', cost: 3, mods: { fightStat: 'will', fight: 1 }, text: 'Fight using Will, +1.' },
  fireball: { name: 'Fireball', cls: 'pyromancer', type: 'event', cost: 3, play: { aoe: 2 }, text: 'Deal 2 damage to every enemy here.' },
  flameLash: { name: 'Flame Lash', cls: 'pyromancer', type: 'event', cost: 1, play: { attack: { stat: 'will', bonus: 0, dmg: 2 } }, text: 'Fight with Will. Deals 2 damage.' },
  kindle: { name: 'Kindle', cls: 'pyromancer', type: 'skill', icons: { will: 2 }, text: 'Commit: +2 Will.' },
  cinderPact: { name: 'Cinder Pact', cls: 'pyromancer', type: 'event', cost: 0, fast: true, play: { selfDmg: 1, gain: 3 }, text: 'Fast. Take 1 damage: gain 3 coin.' },
  flameLash2: { name: 'Searing Lash', cls: 'pyromancer', type: 'event', cost: 1, level: 2, upgradeOf: 'flameLash', play: { attack: { stat: 'will', bonus: 1, dmg: 3 } }, text: 'Fight with Will +1. Deals 3 damage.' },
  inferno: { name: 'Inferno', cls: 'pyromancer', type: 'event', cost: 4, level: 3, play: { aoe: 4 }, text: 'Deal 4 damage to every enemy here.' },
  // mender
  satchel: { name: "Healer's Satchel", cls: 'mender', type: 'asset', cost: 2, mods: { hp: 1, res: 1 }, text: '+1 max Health and Resolve.' },
  mend: { name: 'Mend Wounds', cls: 'mender', type: 'event', cost: 1, play: { healAll: 2 }, text: 'Every hero here heals 2 Health.' },
  soothe: { name: 'Soothing Prayer', cls: 'mender', type: 'event', cost: 1, play: { healResAll: 2 }, text: 'Every hero here recovers 2 Resolve.' },
  triage: { name: 'Triage', cls: 'mender', type: 'skill', icons: { wits: 1, will: 1 }, text: 'Commit: +1 Wits or Will.' },
  blessing: { name: 'Blessing', cls: 'mender', type: 'event', cost: 1, play: { allyDraw: 1, gain: 1 }, text: 'Every other hero here draws 1. Gain 1 coin.' },
  satchel2: { name: 'Field Hospital Kit', cls: 'mender', type: 'asset', cost: 2, level: 2, upgradeOf: 'satchel', mods: { hp: 2, res: 2 }, text: '+2 max Health and Resolve.' },
  miracle: { name: 'Miracle', cls: 'mender', type: 'event', cost: 2, level: 3, play: { healAll: 4, healResAll: 2 }, text: 'Every hero here heals 4 Health and 2 Resolve.' },
  // skald
  lute: { name: 'Battered Lute', cls: 'skald', type: 'asset', cost: 2, mods: { res: 1, invest: 1 }, text: 'Investigate +1. +1 max Resolve.' },
  warSong: { name: 'War Song', cls: 'skald', type: 'event', cost: 1, play: { allCoin: 2 }, text: 'Every hero here gains 2 coin.' },
  tale: { name: 'Old Tale', cls: 'skald', type: 'event', cost: 1, play: { draw: 2, allyDraw: 1 }, text: 'Draw 2. Every other hero here draws 1.' },
  verse: { name: 'Rousing Verse', cls: 'skald', type: 'skill', icons: { wits: 1, will: 1 }, onSuccess: { draw: 1 }, text: 'Commit: +1 Wits or Will. On success, draw 1.' },
  encore: { name: 'Encore', cls: 'skald', type: 'event', cost: 1, fast: true, play: { actions: 1 }, text: 'Fast. Gain 1 action.' },
  lute2: { name: 'Lute of Echoes', cls: 'skald', type: 'asset', cost: 2, level: 2, upgradeOf: 'lute', mods: { res: 2, invest: 2 }, text: 'Investigate +2. +2 max Resolve.' },
  anthem: { name: 'Anthem of Dawn', cls: 'skald', type: 'event', cost: 2, level: 3, fast: true, play: { actions: 2 }, text: 'Fast. Gain 2 actions.' },
  // shade
  cloak: { name: 'Ashen Cloak', cls: 'shade', type: 'asset', cost: 2, mods: { evade: 1 }, text: '+1 when evading.' },
  backstab: { name: 'Backstab', cls: 'shade', type: 'event', cost: 1, play: { attack: { stat: 'agility', bonus: 1, dmg: 2 } }, text: 'Fight with Agility +1. Deals 2 damage.' },
  vanish: { name: 'Vanish', cls: 'shade', type: 'event', cost: 0, fast: true, play: { exhaust: true }, text: 'Fast. Exhaust an enemy here.' },
  lift: { name: 'Light Fingers', cls: 'shade', type: 'event', cost: 1, play: { clue: 1, gain: 1 }, text: 'Find 1 clue here and gain 1 coin.' },
  nimble: { name: 'Nimble', cls: 'shade', type: 'skill', icons: { agility: 2 }, text: 'Commit: +2 Agility.' },
  cloak2: { name: 'Cloak of Nightfall', cls: 'shade', type: 'asset', cost: 2, level: 2, upgradeOf: 'cloak', mods: { evade: 2, fight: 1 }, text: 'Evade +2. Fight +1.' },
  assassinate: { name: 'Assassinate', cls: 'shade', type: 'event', cost: 2, level: 3, play: { attack: { stat: 'agility', bonus: 3, dmg: 4 } }, text: 'Fight with Agility +3. Deals 4 damage.' },
  // gravecaller
  boneCharm: { name: 'Bone Charm', cls: 'gravecaller', type: 'asset', cost: 2, mods: { res: 2 }, text: '+2 max Resolve.' },
  drain: { name: 'Life Drain', cls: 'gravecaller', type: 'event', cost: 2, play: { heal: 2, attack: { stat: 'will', bonus: 1, dmg: 2 } }, text: 'Heal 2. Fight with Will +1. Deals 2 damage.' },
  commune: { name: 'Commune with the Dead', cls: 'gravecaller', type: 'event', cost: 2, play: { horror: 1, clue: 2 }, text: 'Take 1 horror: find 2 clues here.' },
  deathsight: { name: 'Deathsight', cls: 'gravecaller', type: 'skill', icons: { wits: 1, will: 1 }, text: 'Commit: +1 Wits or Will.' },
  gravewall: { name: 'Grave Wall', cls: 'gravecaller', type: 'event', cost: 1, play: { exhaust: true }, text: 'Exhaust an enemy here.' },
  drain2: { name: 'Soul Siphon', cls: 'gravecaller', type: 'event', cost: 2, level: 2, upgradeOf: 'drain', play: { heal: 3, attack: { stat: 'will', bonus: 2, dmg: 3 } }, text: 'Heal 3. Fight with Will +2. Deals 3 damage.' },
  harvest: { name: 'Grim Harvest', cls: 'gravecaller', type: 'event', cost: 3, level: 3, play: { heal: 2, aoe: 2 }, text: 'Heal 2. Deal 2 damage to every enemy here.' },
  // berserker
  greataxe: { name: 'Greataxe', cls: 'berserker', type: 'asset', cost: 3, mods: { fight: 1, dmg: 1 }, text: 'Fight +1. Attacks deal +1 damage.' },
  cleave: { name: 'Cleave', cls: 'berserker', type: 'event', cost: 2, play: { aoe: 2 }, text: 'Deal 2 damage to every enemy here.' },
  bloodRage: { name: 'Blood Rage', cls: 'berserker', type: 'event', cost: 0, fast: true, play: { selfDmg: 1, actions: 1 }, text: 'Fast. Take 1 damage: gain 1 action.' },
  roar: { name: 'Battle Roar', cls: 'berserker', type: 'skill', icons: { might: 2 }, text: 'Commit: +2 Might.' },
  shakeoff: { name: 'Shake It Off', cls: 'berserker', type: 'event', cost: 0, play: { heal: 2 }, text: 'Heal 2 Health.' },
  greataxe2: { name: 'Howling Greataxe', cls: 'berserker', type: 'asset', cost: 3, level: 2, upgradeOf: 'greataxe', mods: { fight: 2, dmg: 2 }, text: 'Fight +2. Attacks deal +2 damage.' },
  rampage: { name: 'Rampage', cls: 'berserker', type: 'event', cost: 2, level: 3, play: { attack: { stat: 'might', bonus: 2, dmg: 4 } }, text: 'Fight with Might +2. Deals 4 damage.' },
};

const enemies = {
  ghoul: { name: 'Grave Ghoul', hp: 3, fight: 3, evade: 2, dmg: 1, horror: 0, hunter: false },
  hollowKnight: { name: 'Hollow Knight', hp: 4, fight: 4, evade: 3, dmg: 2, horror: 0, hunter: true },
  wraith: { name: 'Ash Wraith', hp: 2, fight: 3, evade: 4, dmg: 0, horror: 1, hunter: true },
  spawn: { name: 'Rift Spawn', hp: 1, fight: 2, evade: 2, dmg: 1, horror: 1, hunter: true },
  bellwarden: { name: 'The Bellwarden', hp: 6, hpPer: 3, fight: 4, evade: 5, dmg: 2, horror: 1, hunter: true, boss: true },
  rootmother: { name: 'The Rootmother', hp: 7, hpPer: 3, fight: 4, evade: 3, dmg: 2, horror: 2, hunter: false, boss: true },
};

const treacheries = {
  rot: { name: 'Creeping Rot', test: { stat: 'will', diff: 3 }, fail: { horror: 1 }, text: 'Will test (3). Fail: 1 horror.' },
  ashfall: { name: 'Ashfall', test: { stat: 'agility', diff: 3 }, fail: { damage: 2 }, text: 'Agility test (3). Fail: 2 damage.' },
  whispers: { name: 'Whispers in the Ash', effect: { doom: 1 }, text: 'Place 1 doom.' },
  grasp: { name: 'Grasping Roots', test: { stat: 'might', diff: 3 }, fail: { damage: 1, loseCoin: 2 }, text: 'Might test (3). Fail: 1 damage, lose 2 coin.' },
  visions: { name: 'Fevered Visions', test: { stat: 'wits', diff: 3 }, fail: { discard: 1, horror: 1 }, text: 'Wits test (3). Fail: discard a random card, 1 horror.' },
};

// Omen tokens drawn for every test. skull: -2. eye: auto fail. star: +2.
const bag = [1, 0, 0, -1, -1, -1, -2, -2, -3, -4, 'skull', 'skull', 'eye', 'star'];

const scenarios = [
  {
    name: 'The Hollow Bell',
    intro: 'Every night at the hour of ash, a bell rings in the tower no one has entered in a century. Tonight the dead answered it.',
    start: 'square',
    locations: {
      square: { name: 'Village Square', x: 50, y: 85, shroud: 1, clues: 0, links: ['chapel', 'mill', 'graveyard'] },
      chapel: { name: 'Ruined Chapel', x: 18, y: 58, shroud: 3, clues: 2, links: ['square', 'graveyard', 'tower'] },
      mill: { name: 'Old Mill', x: 82, y: 62, shroud: 2, clues: 2, links: ['square', 'ashwood'] },
      graveyard: { name: 'Sunken Graveyard', x: 50, y: 50, shroud: 3, clues: 2, links: ['square', 'chapel', 'ashwood', 'tower'] },
      ashwood: { name: 'Ashwood Edge', x: 82, y: 25, shroud: 4, clues: 3, links: ['mill', 'graveyard', 'tower'] },
      tower: { name: 'Bell Tower', x: 38, y: 14, shroud: 2, clues: 0, locked: true, links: ['chapel', 'graveyard', 'ashwood'] },
    },
    acts: [
      { name: 'Toll of the Hollow Bell', cluesPer: 2, text: 'Gather clues (2 per hero), then Advance from anywhere to unseal the Bell Tower.', onAdvance: { unlock: 'tower', spawn: 'bellwarden', at: 'tower' } },
      { name: 'Silence the Bell', text: 'Defeat the Bellwarden.' },
    ],
    agendas: [
      { name: 'The Ash Falls', doom: 8, text: 'When doom reaches 8, a Hollow Knight rises in the square.', onAdvance: { spawn: 'hollowKnight', at: 'square' } },
      { name: 'The Last Toll', doom: 8, text: 'When doom reaches 8 again, the bell claims the village. You lose.' },
    ],
    encounter: { ghoul: 3, hollowKnight: 2, wraith: 2, spawn: 3, rot: 3, ashfall: 2, whispers: 2, grasp: 2, visions: 2 },
    setup: [{ spawn: 'ghoul', at: 'graveyard' }],
  },
  {
    name: 'Roots of the Rift',
    intro: 'The bell is silent, but its echo split the earth. Something below the ashwood is drinking the land dry.',
    start: 'camp',
    locations: {
      camp: { name: 'Pilgrim Camp', x: 15, y: 82, shroud: 1, clues: 0, links: ['thicket', 'riverbed'] },
      thicket: { name: 'Bleeding Thicket', x: 22, y: 40, shroud: 3, clues: 2, links: ['camp', 'shrine', 'hollow'] },
      riverbed: { name: 'Dry Riverbed', x: 52, y: 75, shroud: 2, clues: 2, links: ['camp', 'shrine', 'hollow'] },
      shrine: { name: 'Toppled Shrine', x: 50, y: 42, shroud: 3, clues: 3, links: ['thicket', 'riverbed', 'heart'] },
      hollow: { name: 'Whispering Hollow', x: 82, y: 70, shroud: 4, clues: 3, links: ['riverbed', 'thicket', 'heart'] },
      heart: { name: 'Heart of the Rift', x: 80, y: 18, shroud: 3, clues: 0, locked: true, links: ['shrine', 'hollow'] },
    },
    acts: [
      { name: 'Follow the Roots', cluesPer: 3, text: 'Gather clues (3 per hero), then Advance to open the Heart of the Rift.', onAdvance: { unlock: 'heart', spawn: 'rootmother', at: 'heart' } },
      { name: 'Sever the Rootmother', text: 'Defeat the Rootmother.' },
    ],
    agendas: [
      { name: 'The Land Withers', doom: 7, text: 'At 7 doom, Ash Wraiths descend on the camp.', onAdvance: { spawn: 'wraith', at: 'camp' } },
      { name: 'Hunger Below', doom: 7, text: 'At 7 doom again, the rift swallows everything. You lose.' },
    ],
    encounter: { ghoul: 2, hollowKnight: 2, wraith: 3, spawn: 4, rot: 3, ashfall: 2, whispers: 3, grasp: 3, visions: 2 },
    setup: [{ spawn: 'spawn', at: 'riverbed' }, { spawn: 'ghoul', at: 'thicket' }],
  },
];

module.exports = { heroes, cards, enemies, treacheries, bag, scenarios };

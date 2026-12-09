// Ashen Vigil — server-authoritative rules.
// Log lines and errors are language-neutral keys + params; the client translates them.
const D = require('./data');

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let uidN = 1;
const uid = () => 'u' + (uidN++);
const MAX_PLAYERS = 6;

class GameError extends Error {
  constructor(key, p = {}) { super(key); this.key = key; this.p = p; }
}
const E = (key, p) => new GameError(key, p);

class Game {
  constructor(code, saved) {
    this.code = code;
    this.phase = 'lobby'; // lobby | play | camp
    this.players = []; // {name, hero, xp, deck:[cardIds], connected}
    this.scenarioIndex = 0;
    this.history = [];
    this.roster = []; // saved characters nobody is playing right now: {hero, xp, deck}
    this.log = [];
    this.s = null;
    this.lastTest = null;
    this.outcome = null;
    if (saved) Object.assign(this, saved, { s: null, roster: saved.roster || [], phase: saved.phase === 'play' ? 'camp' : saved.phase });
  }

  saveData() {
    return { phase: this.phase, players: this.players.map((p) => ({ ...p, connected: false })), scenarioIndex: this.scenarioIndex, history: this.history, outcome: this.outcome, roster: this.roster };
  }

  // Load a campaign save file (from any browser). Only between scenarios.
  // Saved characters are not tied to names: they go into the roster, and each player
  // in the room then claims one or starts a new character.
  loadSave(data) {
    if (this.phase === 'play') throw E('err.inProgress');
    const list = data && data.game === 'ashen-vigil' && (Array.isArray(data.characters) ? data.characters : data.players);
    if (!Array.isArray(list)) throw E('err.badSave');
    const roster = [];
    for (const c of list.slice(0, 20)) {
      if (!c || !D.heroes[c.hero]) continue;
      const deck = Array.isArray(c.deck) ? c.deck.filter((id) => D.cards[id]) : [];
      roster.push({ hero: c.hero, xp: Math.max(0, Math.min(999, Number(c.xp) || 0)), deck: deck.length ? deck : [...D.heroes[c.hero].deck] });
    }
    if (!roster.length) throw E('err.badSave');
    for (const p of this.players) { p.hero = null; p.xp = 0; p.deck = null; }
    this.roster = roster;
    this.scenarioIndex = Math.max(0, Number(data.scenarioIndex) || 0);
    this.history = Array.isArray(data.history) ? data.history.filter((h) => h && typeof h.sc === 'number').map((h) => ({ sc: h.sc, won: !!h.won })) : [];
    this.outcome = null;
    this.phase = this.history.length ? 'camp' : 'lobby';
    this.say('log.loaded', { x: this.history.length, c: roster.length });
  }

  // A player's current character goes back to the roster (keeping its XP and deck) when they switch or leave.
  shelve(p) {
    const starter = p.hero && D.heroes[p.hero].deck.join() === (p.deck || []).join();
    if (p.hero && p.deck && (p.xp > 0 || !starter)) this.roster.push({ hero: p.hero, xp: p.xp, deck: p.deck });
    p.hero = null; p.xp = 0; p.deck = null;
  }

  // Between scenarios: put your character on the saved list and pick again.
  unpick(name) {
    if (this.phase === 'play') throw E('err.heroLocked');
    const p = this.player(name); if (p) this.shelve(p);
  }

  claim(name, i) {
    if (this.phase === 'play') throw E('err.heroLocked');
    const c = this.roster[i], p = this.player(name);
    if (!c) throw E('err.unknownHero');
    if (this.players.some((x) => x.hero === c.hero && x.name !== name)) throw E('err.heroTaken');
    this.roster.splice(i, 1);
    this.shelve(p);
    Object.assign(p, { hero: c.hero, xp: c.xp, deck: c.deck });
  }

  say(k, p = {}, kind = 'info') { this.log.push({ k, p, kind }); if (this.log.length > 120) this.log.shift(); }
  player(name) { return this.players.find((p) => p.name === name); }

  // ---------- lobby ----------
  join(name) {
    let p = this.player(name);
    if (!p) {
      if (this.players.length >= MAX_PLAYERS) throw E('err.full', { max: MAX_PLAYERS });
      if (this.phase === 'play') throw E('err.inProgress');
      p = { name, hero: null, xp: 0, deck: null, connected: true };
      this.players.push(p);
      this.say('log.joined', { n: name });
    }
    p.connected = true;
    return p;
  }

  pickHero(name, heroId) {
    if (!D.heroes[heroId]) throw E('err.unknownHero');
    const p = this.player(name);
    if (this.phase === 'play') throw E('err.heroLocked');
    if (this.players.some((x) => x.hero === heroId && x.name !== name)) throw E('err.heroTaken');
    if (p.hero === heroId) return;
    this.shelve(p);
    p.hero = heroId; p.xp = 0; p.deck = [...D.heroes[heroId].deck];
  }

  leave(name) {
    if (this.phase === 'play') throw E('err.inProgress');
    const p = this.player(name); if (p) this.shelve(p);
    this.players = this.players.filter((p) => p.name !== name);
  }

  // ---------- scenario ----------
  start() {
    if (this.phase === 'play') throw E('err.alreadyPlaying');
    if (!this.players.length || this.players.some((p) => !p.hero)) throw E('err.pickHeroes');
    const away = this.players.filter((p) => !p.connected).map((p) => p.name);
    if (away.length) throw E('err.offline', { n: away.join(', ') });
    const scIdx = this.scenarioIndex % D.scenarios.length;
    const sc = D.scenarios[scIdx];
    const n = this.players.length;
    const locs = {};
    for (const [id, l] of Object.entries(sc.locations)) {
      locs[id] = { id, x: l.x, y: l.y, shroud: l.shroud, links: [...l.links], clues: l.clues ? l.clues + Math.floor(n / 2) : 0, locked: !!l.locked };
    }
    const enc = [];
    for (const [id, c] of Object.entries(sc.encounter)) for (let i = 0; i < c; i++) enc.push(id);
    // Larger parties: extra enemies in the encounter deck.
    for (let i = 4; i < n; i++) enc.push('spawn', 'ghoul');
    this.s = {
      scIdx, sc, locs, enemies: [], doom: 0, agenda: 0, act: 0, round: 1,
      encounter: shuffle(enc), encDiscard: [], bag: [...D.bag], turn: 0,
      heroes: {}, order: this.players.map((p) => p.name), defeated: 0,
    };
    for (const p of this.players) {
      const h = D.heroes[p.hero];
      const hero = {
        name: p.name, id: p.hero, baseHp: h.hp, baseRes: h.res, stats: { ...h.stats },
        dmg: 0, horror: 0, loc: sc.start, coin: 5, clues: 0, actions: 3,
        deck: shuffle(p.deck.map((id) => ({ uid: uid(), id }))), hand: [], discard: [], assets: [], downed: false,
      };
      this.s.heroes[p.name] = hero;
      this.draw(hero, 5);
    }
    this.log = [];
    this.lastTest = null;
    this.outcome = null;
    this.phase = 'play';
    this.say('log.scenario', { sc: scIdx }, 'story');
    for (const st of sc.setup) this.spawn(st.spawn, st.at);
    this.say('log.turn', { n: this.active().name });
  }

  active() { return this.s.heroes[this.s.order[this.s.turn]]; }
  mods(h) {
    const m = { fight: 0, dmg: 0, invest: 0, evade: 0, hp: 0, res: 0, fightStat: 'might' };
    for (const a of h.assets) {
      const c = D.cards[a.id].mods || {};
      for (const k of ['fight', 'dmg', 'invest', 'evade', 'hp', 'res']) m[k] += c[k] || 0;
      if (c.fightStat) m.fightStat = c.fightStat;
    }
    return m;
  }
  maxHp(h) { return h.baseHp + this.mods(h).hp; }
  maxRes(h) { return h.baseRes + this.mods(h).res; }

  draw(h, n = 1) {
    for (let i = 0; i < n; i++) {
      if (!h.deck.length) {
        if (!h.discard.length) return;
        h.deck = shuffle(h.discard); h.discard = [];
        this.say('log.reshuffle', { n: h.name }, 'bad');
        this.hurt(h, 0, 1);
        if (h.downed) return;
      }
      h.hand.push(h.deck.pop());
    }
    while (h.hand.length > 8) h.discard.push(h.hand.shift());
  }

  spawn(type, at) {
    const e = D.enemies[type];
    const hp = e.hp + (e.hpPer || 0) * this.players.length;
    const en = { uid: uid(), id: type, hp, maxHp: hp, loc: at, exhausted: false };
    this.s.enemies.push(en);
    this.say('log.appears', { e: type, l: at }, 'bad');
    return en;
  }

  hurt(h, dmg, horror) {
    if (h.downed) return;
    h.dmg += dmg; h.horror += horror;
    if (h.dmg >= this.maxHp(h) || h.horror >= this.maxRes(h)) {
      h.downed = true;
      this.say('log.fallen', { n: h.name, why: h.dmg >= this.maxHp(h) ? 'wounds' : 'madness' }, 'bad');
      this.s.locs[h.loc].clues += h.clues; h.clues = 0;
      if (Object.values(this.s.heroes).every((x) => x.downed)) this.end(false, { k: 'why.allFallen' });
    }
  }

  // Skill test: stat + mods + committed icons + omen token vs difficulty. label = {k, ...params}.
  test(h, stat, diff, commitUids = [], bonus = 0, label = {}) {
    const committed = [];
    let icons = 0;
    for (const u of commitUids) {
      const i = h.hand.findIndex((c) => c.uid === u);
      if (i < 0) continue;
      const card = D.cards[h.hand[i].id];
      if (card.type !== 'skill') continue;
      icons += (card.icons[stat] || 0) + (card.icons.wild || 0);
      committed.push(h.hand.splice(i, 1)[0]);
    }
    const tok = this.s.bag[Math.floor(Math.random() * this.s.bag.length)];
    const mod = typeof tok === 'number' ? tok : tok === 'star' ? 2 : tok === 'skull' ? -2 : 0;
    const base = h.stats[stat] + bonus + icons;
    const total = Math.max(0, base + mod);
    const success = tok !== 'eye' && total >= diff;
    this.lastTest = { hero: h.name, stat, base, token: tok, total, diff, success, id: uid() };
    this.say('log.test', { n: h.name, stat, label, base, tok, total, diff, ok: success }, success ? 'good' : 'bad');
    h.discard.push(...committed);
    if (success) for (const c of committed) {
      const os = D.cards[c.id].onSuccess;
      if (os && os.draw) this.draw(h, os.draw);
      if (os && os.clue) h._bonusClue = (h._bonusClue || 0) + os.clue;
    }
    return success;
  }

  takeClues(h, n) {
    const loc = this.s.locs[h.loc];
    const got = Math.min(n, loc.clues);
    loc.clues -= got; h.clues += got;
    if (got) this.say('log.clues', { n: h.name, x: got, l: h.loc }, 'good');
    else this.say('log.noClues', { l: h.loc });
  }

  damageEnemy(h, en, n) {
    if (!this.s.enemies.includes(en)) return;
    en.hp -= n;
    this.say('log.deal', { n: h.name, x: n, e: en.id }, 'good');
    if (en.hp <= 0) {
      this.s.enemies = this.s.enemies.filter((e) => e !== en);
      this.s.defeated++;
      this.say('log.destroyed', { e: en.id }, 'good');
      if (D.enemies[en.id].boss) this.end(true, { k: 'why.boss', e: en.id });
    }
  }

  enemiesAt(loc) { return this.s.enemies.filter((e) => e.loc === loc); }
  heroesAt(loc) { return Object.values(this.s.heroes).filter((x) => x.loc === loc && !x.downed); }
  findEnemy(h, euid) {
    const e = this.s.enemies.find((x) => x.uid === euid);
    if (!e || e.loc !== h.loc) throw E('err.chooseEnemy');
    return e;
  }

  // ---------- actions ----------
  act(name, m) {
    if (this.phase !== 'play') throw E('err.noScenario');
    const h = this.active();
    if (h.name !== name) throw E('err.notYourTurn', { n: h.name });
    const spend = () => { if (h.actions < 1) throw E('err.noActions'); h.actions--; };
    const commit = Array.isArray(m.commit) ? m.commit : [];
    switch (m.action) {
      case 'move': {
        const loc = this.s.locs[h.loc];
        const to = this.s.locs[m.to];
        if (!to || !loc.links.includes(m.to)) throw E('err.notConnected');
        if (to.locked) throw E('err.sealed', { l: m.to });
        spend(); h.loc = m.to; this.say('log.moves', { n: h.name, l: m.to }); break;
      }
      case 'investigate': {
        const loc = this.s.locs[h.loc];
        spend();
        h._bonusClue = 0;
        if (this.test(h, 'wits', loc.shroud, commit, this.mods(h).invest, { k: 'lbl.investigate', l: h.loc })) this.takeClues(h, 1 + h._bonusClue);
        h._bonusClue = 0;
        break;
      }
      case 'fight': {
        const en = this.findEnemy(h, m.enemy);
        spend();
        const md = this.mods(h);
        if (this.test(h, md.fightStat, D.enemies[en.id].fight, commit, md.fight, { k: 'lbl.fight', e: en.id })) this.damageEnemy(h, en, 1 + md.dmg);
        break;
      }
      case 'evade': {
        const en = this.findEnemy(h, m.enemy);
        spend();
        if (this.test(h, 'agility', D.enemies[en.id].evade, commit, this.mods(h).evade, { k: 'lbl.evade', e: en.id })) { en.exhausted = true; this.say('log.evaded', { e: en.id, n: h.name }, 'good'); }
        break;
      }
      case 'play': this.playCard(h, m, spend, commit); break;
      case 'draw': spend(); this.draw(h, 1); this.say('log.draws', { n: h.name }); break;
      case 'coin': spend(); h.coin++; this.say('log.coin', { n: h.name }); break;
      case 'advance': {
        const act = this.s.sc.acts[this.s.act];
        if (!act.cluesPer) throw E('err.actNoClues');
        const need = act.cluesPer * this.s.order.length;
        const heroes = Object.values(this.s.heroes);
        const have = heroes.reduce((a, x) => a + x.clues, 0);
        if (have < need) throw E('err.needClues', { need, have });
        spend();
        let left = need;
        for (const x of heroes) { const t = Math.min(left, x.clues); x.clues -= t; left -= t; }
        this.advanceAct();
        break;
      }
      case 'end': h.actions = 0; break;
      default: throw E('err.unknownAction');
    }
    if (this.phase === 'play') this.checkDoom();
    if (this.phase === 'play' && (h.actions <= 0 || h.downed)) this.nextTurn();
  }

  playCard(h, m, spend, commit) {
    const i = h.hand.findIndex((c) => c.uid === m.card);
    if (i < 0) throw E('err.notInHand');
    const inst = h.hand[i];
    const c = D.cards[inst.id];
    if (c.type === 'skill') throw E('err.skillCommit');
    if (h.coin < c.cost) throw E('err.needCoin', { x: c.cost });
    const p = c.play || {};
    let target = null;
    if (p.attack || p.exhaust) target = this.findEnemy(h, m.enemy);
    if (p.move) {
      const loc = this.s.locs[h.loc];
      if (!m.to || !loc.links.includes(m.to) || this.s.locs[m.to].locked) throw E('err.chooseMove');
    }
    if (!c.fast) spend();
    h.coin -= c.cost;
    h.hand.splice(i, 1);
    this.say('log.plays', { n: h.name, c: inst.id });
    if (c.type === 'asset') { h.assets.push(inst); return; }
    h.discard.push(inst);
    const here = this.heroesAt(h.loc);
    if (p.gain) h.coin += p.gain;
    if (p.draw) this.draw(h, p.draw);
    if (p.heal) h.dmg = Math.max(0, h.dmg - p.heal);
    if (p.healRes) h.horror = Math.max(0, h.horror - p.healRes);
    if (p.healAll) for (const x of here) x.dmg = Math.max(0, x.dmg - p.healAll);
    if (p.healResAll) for (const x of here) x.horror = Math.max(0, x.horror - p.healResAll);
    if (p.allCoin) for (const x of here) x.coin += p.allCoin;
    if (p.allyDraw) for (const x of here) if (x !== h) this.draw(x, p.allyDraw);
    if (p.actions) h.actions += p.actions;
    if (p.clue) this.takeClues(h, p.clue);
    if (p.doom) { this.s.doom = Math.max(0, this.s.doom + p.doom); this.say('log.doomRecede', {}, 'good'); }
    if (p.move) { h.loc = m.to; this.say('log.moves', { n: h.name, l: m.to }); }
    if (p.exhaust) { target.exhausted = true; this.say('log.held', { e: target.id }, 'good'); }
    if (p.aoe) for (const e of this.enemiesAt(h.loc)) if (this.phase === 'play') this.damageEnemy(h, e, p.aoe);
    if (p.attack && this.phase === 'play') {
      const md = this.mods(h);
      if (this.test(h, p.attack.stat, D.enemies[target.id].fight, commit, p.attack.bonus, { k: 'lbl.card', c: inst.id, e: target.id })) this.damageEnemy(h, target, p.attack.dmg + md.dmg);
    }
    if (p.horror || p.selfDmg) this.hurt(h, p.selfDmg || 0, p.horror || 0);
  }

  advanceAct() {
    const s = this.s;
    this.say('log.actDone', { sc: s.scIdx, i: s.act }, 'story');
    const a = s.sc.acts[s.act].onAdvance || {};
    if (a.unlock) { s.locs[a.unlock].locked = false; this.say('log.unsealed', { l: a.unlock }, 'story'); }
    if (a.spawn) this.spawn(a.spawn, a.at);
    s.act++;
    this.say('log.objective', { sc: s.scIdx, i: s.act }, 'story');
  }

  checkDoom() {
    if (this.phase !== 'play') return;
    const s = this.s;
    const ag = s.sc.agendas[s.agenda];
    if (s.doom < ag.doom) return;
    s.doom = 0;
    this.say('log.agenda', { sc: s.scIdx, i: s.agenda }, 'story');
    if (s.agenda + 1 >= s.sc.agendas.length) return this.end(false, { k: 'why.doom' });
    if (ag.onAdvance && ag.onAdvance.spawn) this.spawn(ag.onAdvance.spawn, ag.onAdvance.at);
    s.agenda++;
  }

  nextTurn() {
    const order = this.s.order;
    for (let k = this.s.turn + 1; k < order.length; k++) {
      if (!this.s.heroes[order[k]].downed) { this.s.turn = k; this.active().actions = 3; this.say('log.turn', { n: this.active().name }); return; }
    }
    this.endRound();
  }

  endRound() {
    const s = this.s;
    const alive = () => Object.values(s.heroes).filter((h) => !h.downed);
    // Enemy phase: hunters move, then enemies attack.
    for (const e of s.enemies) {
      if (e.exhausted || !D.enemies[e.id].hunter) continue;
      if (alive().some((h) => h.loc === e.loc)) continue;
      const step = this.stepToward(e.loc, alive().map((h) => h.loc));
      if (step) { e.loc = step; this.say('log.stalks', { e: e.id, l: step }, 'bad'); }
    }
    for (const e of [...s.enemies]) {
      if (e.exhausted) continue;
      const targets = alive().filter((h) => h.loc === e.loc);
      if (!targets.length) continue;
      const t = targets[Math.floor(Math.random() * targets.length)];
      const d = D.enemies[e.id];
      this.say('log.attacks', { e: e.id, n: t.name, d: d.dmg, h: d.horror }, 'bad');
      this.hurt(t, d.dmg, d.horror);
      if (this.phase !== 'play') return;
    }
    for (const e of s.enemies) e.exhausted = false;
    // Upkeep
    for (const h of alive()) { this.draw(h, 1); h.coin++; h.actions = 3; }
    if (this.phase !== 'play') return;
    // Mythos
    s.round++;
    s.doom++;
    this.say('log.round', { r: s.round }, 'story');
    this.checkDoom();
    for (const h of alive()) {
      if (this.phase !== 'play') return;
      this.encounter(h);
    }
    if (this.phase !== 'play') return;
    s.turn = s.order.findIndex((n) => !s.heroes[n].downed);
    if (s.turn < 0) return;
    this.active().actions = 3;
    this.say('log.turn', { n: this.active().name });
  }

  encounter(h) {
    const s = this.s;
    if (!s.encounter.length) { s.encounter = shuffle(s.encDiscard); s.encDiscard = []; }
    const id = s.encounter.pop();
    if (D.enemies[id]) { this.spawn(id, h.loc); return; }
    s.encDiscard.push(id);
    const t = D.treacheries[id];
    this.say('log.encounter', { n: h.name, t: id }, 'bad');
    if (t.effect && t.effect.doom) { s.doom += t.effect.doom; this.checkDoom(); return; }
    if (!this.test(h, t.test.stat, t.test.diff, [], 0, { k: 'lbl.treachery', t: id })) {
      const f = t.fail;
      if (f.loseCoin) h.coin = Math.max(0, h.coin - f.loseCoin);
      if (f.discard && h.hand.length) h.discard.push(h.hand.splice(Math.floor(Math.random() * h.hand.length), 1)[0]);
      this.hurt(h, f.damage || 0, f.horror || 0);
    }
  }

  stepToward(from, goals) {
    const prev = { [from]: null }; const q = [from];
    while (q.length) {
      const cur = q.shift();
      if (goals.includes(cur) && cur !== from) {
        let c = cur; while (prev[c] !== from) c = prev[c]; return c;
      }
      for (const n of this.s.locs[cur].links) if (!(n in prev) && !this.s.locs[n].locked) { prev[n] = cur; q.push(n); }
    }
    return null;
  }

  end(won, why) {
    const s = this.s;
    const xp = (won ? 5 : 2) + Math.min(3, Math.floor(s.defeated / 2));
    this.say('log.end', { won, why, xp }, won ? 'good' : 'bad');
    for (const p of this.players) p.xp += xp;
    this.history.push({ sc: s.scIdx, won, xp });
    if (won) this.scenarioIndex++;
    this.phase = 'camp';
    this.outcome = { won, why, xp };
  }

  // ---------- camp (deck upgrades) ----------
  buy(name, cardId) {
    if (this.phase === 'play') throw E('err.campOnly');
    const p = this.player(name);
    const c = D.cards[cardId];
    if (!p.hero) throw E('err.pickHeroes');
    if (!c || !c.level) throw E('err.notUpgrade');
    if (c.cls !== 'neutral' && c.cls !== D.heroes[p.hero].cls) throw E('err.wrongClass');
    if (p.xp < c.level) throw E('err.needXp', { x: c.level });
    p.xp -= c.level;
    const j = c.upgradeOf ? p.deck.indexOf(c.upgradeOf) : -1;
    if (j >= 0) p.deck[j] = cardId; else p.deck.push(cardId);
  }
  removeCard(name, cardId) {
    if (this.phase !== 'camp') throw E('err.campOnly');
    const p = this.player(name);
    if (p.xp < 1) throw E('err.needXp', { x: 1 });
    if (p.deck.length <= 12) throw E('err.minDeck');
    const j = p.deck.indexOf(cardId);
    if (j < 0) throw E('err.notInDeck');
    p.xp -= 1; p.deck.splice(j, 1);
  }

  // ---------- view ----------
  view() {
    const base = { roster: this.roster, code: this.code, phase: this.phase, players: this.players, scenarioIndex: this.scenarioIndex % D.scenarios.length, history: this.history, log: this.log.slice(-60), outcome: this.outcome, maxPlayers: MAX_PLAYERS };
    if (!this.s || this.phase !== 'play') return base;
    const s = this.s;
    const heroes = {};
    for (const [n, h] of Object.entries(s.heroes)) {
      heroes[n] = { ...h, deck: h.deck.length, discard: h.discard.length, maxHp: this.maxHp(h), maxRes: this.maxRes(h), mods: this.mods(h) };
    }
    return { ...base, game: {
      sc: s.scIdx, locs: s.locs, enemies: s.enemies, doom: s.doom, round: s.round,
      agendaNo: s.agenda, agendaDoom: s.sc.agendas[s.agenda].doom, actNo: s.act,
      cluesNeeded: (s.sc.acts[s.act].cluesPer || 0) * s.order.length,
      active: this.active().name, order: s.order, heroes, lastTest: this.lastTest,
    } };
  }
}

module.exports = { Game, GameError, MAX_PLAYERS };

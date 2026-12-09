// Ashen Vigil client
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let ws, me = null, DATA = null, S = null;
let sel = new Set(); // committed skill uids
let pending = null; // {card, needs:'enemy'|'move'}
let lastOmen = null;
const STAT_ICON = { might: '⚔', wits: '👁', will: '✶', agility: '➶', wild: '★' };

// ---------- i18n ----------
let lang = localStorage.avLang || (navigator.language || 'en').slice(0, 2);
if (!LANGS[lang]) lang = 'en';
function T(k, p = {}) {
  const s = (UI[lang] && UI[lang][k]) ?? UI.en[k] ?? k;
  return typeof s === 'string' ? s.replace(/\{(\w+)\}/g, (_, x) => (p[x] ?? `{${x}}`)) : s;
}
const C = () => CONTENT[lang] || {};
const N = {
  hero: (id) => (C().heroes && C().heroes[id] || [DATA.heroes[id].name, DATA.heroes[id].blurb]),
  card: (id) => (C().cards && C().cards[id] || [DATA.cards[id].name, DATA.cards[id].text]),
  enemy: (id) => (C().enemies && C().enemies[id]) || DATA.enemies[id].name,
  treach: (id) => (C().treacheries && C().treacheries[id] || [DATA.treacheries[id].name, DATA.treacheries[id].text]),
  loc: (id) => {
    if (C().locs && C().locs[id]) return C().locs[id];
    for (const sc of DATA.scenarios) if (sc.locations[id]) return sc.locations[id].name;
    return id;
  },
  sc: (i) => {
    const en = DATA.scenarios[i], tr = C().scenarios && C().scenarios[i];
    return {
      name: tr ? tr.name : en.name, intro: tr ? tr.intro : en.intro,
      acts: en.acts.map((a, j) => (tr ? tr.acts[j] : [a.name, a.text])),
      agendas: en.agendas.map((a, j) => (tr ? tr.agendas[j] : [a.name, a.text])),
    };
  },
};
function tokLabel(t) { return t === 'eye' ? '[👁]' : t === 'star' ? '[★ +2]' : t === 'skull' ? '[💀 −2]' : `[${t >= 0 ? '+' : ''}${t}]`; }
// Turn server params (ids) into display strings.
function resolve(p = {}) {
  const r = { ...p };
  if (p.e) r.e = N.enemy(p.e);
  if (p.l) r.l = N.loc(p.l);
  if (p.c) r.c = N.card(p.c)[0];
  if (p.t) { const t = N.treach(p.t); r.t = t[0]; r.tText = t[1]; }
  if (p.stat) r.stat = T(p.stat);
  if (p.label) r.label = T(p.label.k, resolve(p.label));
  if ('tok' in p) r.tok = tokLabel(p.tok);
  if ('ok' in p) r.ok = T(p.ok ? 'success' : 'fail');
  if (typeof p.why === 'string') r.why = T(p.why);
  if (p.why && p.why.k) r.whyText = T(p.why.k, resolve(p.why));
  if ('won' in p) r.result = T(p.won ? 'victory' : 'defeat');
  if ('sc' in p) {
    const sc = N.sc(p.sc);
    r.scName = sc.name; r.scIntro = sc.intro;
    if ('i' in p) { const a = sc.acts[p.i], g = sc.agendas[p.i]; if (a) { r.actName = a[0]; r.actText = a[1]; } if (g) r.agName = g[0]; }
  }
  return r;
}
function langPicker() {
  return `<select id="lang" title="${T('language')}" style="position:fixed;top:8px;right:8px;z-index:7">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === lang ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
}
function bindLang() { const l = $('#lang'); if (l) l.onchange = () => { lang = l.value; localStorage.avLang = lang; document.documentElement.lang = lang; render(); }; }

// ---------- network ----------
function connect(name, roomCode) {
  ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host);
  ws.onopen = () => ws.send(JSON.stringify({ t: 'join', name, room: roomCode }));
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.t === 'welcome') { me = m.name; DATA = m.data; localStorage.av = JSON.stringify({ name, room: roomCode }); }
    if (m.t === 'state') { S = m.state; backupSave(); render(); }
    if (m.t === 'error') { toast(DATA ? T(m.key, resolve(m.p)) : T(m.key, m.p)); if (!S) { ws.onclose = null; ws.close(); } }
  };
  ws.onclose = () => { if (!S) return; toast(T('reconnecting')); setTimeout(() => connect(name, roomCode), 2000); };
}
const send = (o) => ws.send(JSON.stringify(o));
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); }

function render() {
  if (!S) renderLogin();
  else if (S.phase === 'lobby') renderLobby();
  else if (S.phase === 'play') renderGame();
  else if (S.phase === 'camp') renderCamp();
  $('#app').insertAdjacentHTML('beforeend', langPicker());
  bindLang();
}

// ---------- login ----------
function renderLogin() {
  const saved = JSON.parse(localStorage.av || '{}');
  const nm = $('#nm') ? $('#nm').value : saved.name || '';
  const rc = $('#rc') ? $('#rc').value : q.get('room') || saved.room || Math.random().toString(36).slice(2, 7).toUpperCase();
  $('#app').innerHTML = `<div class="center" style="text-align:center;padding-top:10vh">
    <h1>ASHEN VIGIL</h1><p class="dim">${T('tagline')}</p>
    <div class="box" style="display:inline-block;text-align:left;margin-top:20px">
      <div class="row"><input id="nm" placeholder="${T('name')}" value="${esc(nm)}" maxlength="16">
      <input id="rc" placeholder="${T('room')}" value="${esc(rc)}" style="width:130px;text-transform:uppercase" maxlength="8">
      <button class="primary" id="go">${T('enter')}</button></div>
      <p class="dim" style="font-size:13px">${T('roomHint')}</p></div></div>`;
  $('#go').onclick = () => { const n = $('#nm').value.trim(), r = $('#rc').value.trim(); if (n && r) connect(n, r); };
}

// ---------- lobby ----------
function renderLobby() {
  const mine = S.players.find((p) => p.name === me);
  const heroes = Object.entries(DATA.heroes).map(([id, h]) => {
    const owner = S.players.find((p) => p.hero === id);
    const [hn, hb] = N.hero(id);
    return `<div class="hero-pick ${owner && owner.name === me ? 'mine' : owner ? 'taken' : ''}" data-h="${id}" style="border-left:5px solid var(--${h.cls})">
      <div class="row" style="gap:10px;flex-wrap:nowrap;align-items:center">${ART.hero(id, 52)}<div><h3 style="margin:0">${esc(hn)}</h3><div class="dim" style="font-size:13px">${esc(hb)}</div></div></div>
      <div class="stats" style="margin:6px 0">❤ <b>${h.hp}</b> 🜂 <b>${h.res}</b></div>
      <div class="stats">${Object.entries(h.stats).map(([k, v]) => `<span title="${T(k)}">${STAT_ICON[k]} <b>${v}</b></span>`).join(' ')}</div>
      ${owner ? `<div class="hint">${esc(owner.name)}</div>` : ''}</div>`;
  }).join('');
  $('#app').innerHTML = `<div class="center"><h1>ASHEN VIGIL</h1>
    <div class="row"><span class="pill">${T('roomLbl')} <b>${esc(S.code)}</b></span><span class="pill">${T('players', { x: S.players.length, max: S.maxPlayers })}</span>
      <span class="dim">${T('shareCode')} ${T('next')}: <b>${esc(N.sc(S.scenarioIndex).name)}</b></span></div>
    ${rosterHtml()}<h2 style="margin-top:18px">${T(S.roster.length ? 'newHero' : 'chooseHero')}</h2><div class="grid">${heroes}</div>
    <h2 style="margin-top:18px">${T('party')}</h2>
    <div class="box">${S.players.map((p) => `<div>${p.connected ? '🟢' : '⚫'} ${esc(p.name)} — ${p.hero ? esc(N.hero(p.hero)[0]) : `<span class="dim">${T('choosing')}</span>`}</div>`).join('')}</div>
    <div class="row" style="margin-top:14px"><button class="primary" id="start" ${S.players.every((p) => p.hero) && !offline().length ? '' : 'disabled'}>${T('begin')}</button>
    <span class="dim">${mine && mine.hero ? offlineHint() : T('pickFirst')}</span><button id="leave">${T('leave')}</button></div>
    ${saveBoxHtml()}${rulesHtml()}</div>`;
  bindSave();
  bindRoster();
  document.querySelectorAll('.hero-pick').forEach((el) => el.onclick = () => send({ t: 'hero', hero: el.dataset.h }));
  $('#start').onclick = () => send({ t: 'start' });
  $('#leave').onclick = () => { send({ t: 'leave' }); localStorage.removeItem('av'); ws.onclose = null; ws.close(); S = null; render(); };
}

function rulesHtml() {
  return `<details class="box" style="margin-top:18px"><summary>${T('howTo')}</summary><div class="dim" style="font-size:14px">${T('rules').map((r) => `<p>${r}</p>`).join('')}</div></details>`;
}

// ---------- game ----------
function renderGame() {
  const g = S.game, myH = g.heroes[me], myTurn = g.active === me;
  if (!myTurn) { sel.clear(); pending = null; }
  for (const u of [...sel]) if (!myH || !myH.hand.some((c) => c.uid === u)) sel.delete(u);
  const sc = N.sc(g.sc);
  const act = sc.acts[g.actNo], ag = sc.agendas[g.agendaNo];
  const here = myH ? g.locs[myH.loc] : null;
  const hereEnemies = myH ? g.enemies.filter((e) => e.loc === myH.loc) : [];
  const totalClues = Object.values(g.heroes).reduce((a, h) => a + h.clues, 0);

  $('#app').innerHTML = `<div id="game">
    <div id="top"><b style="color:var(--gold);font-size:20px">${esc(sc.name)}</b>
      <span class="pill">${T('round')} ${g.round}</span>
      <span class="pill doom">${T('doom')} <b>${g.doom}</b> / ${g.agendaDoom}</span>
      <span class="pill" title="${esc(ag[1])}">${T('agenda')} ${g.agendaNo + 1}: ${esc(ag[0])}</span>
      <span class="pill" title="${esc(act[1])}">${T('act')} ${g.actNo + 1}: ${esc(act[0])} ${g.cluesNeeded ? `— ${T('clues')} ${totalClues}/${g.cluesNeeded}` : ''}</span>
      <span class="dim actdesc">${esc(act[1])}</span></div>
    ${guideHtml(g, myH, myTurn, here, hereEnemies, totalClues)}
    <div id="mapwrap">${mapSvg(g, myH)}</div>
    <div id="side"><div id="party" class="box">${partyHtml(g)}</div><div id="log" class="box">${S.log.map((l) => `<div class="${l.kind}">${esc(T(l.k, resolve(l.p)))}</div>`).join('')}</div></div>
    <div id="bottom">
      <div id="here" class="box">${here ? `<h3>${esc(N.loc(here.id))}</h3><div class="dim" style="font-size:13px">${T('shroud')} ${here.shroud} · ${T('clues')} ${here.clues}</div>
        ${hereEnemies.map((e) => { const d = DATA.enemies[e.id]; return `<div class="enemy ${e.exhausted ? 'ex' : ''} ${pending && myTurn ? 'targetable' : ''}" data-e="${e.uid}">
          <div class="row" style="gap:8px;flex-wrap:nowrap">${ART.enemy(e.id, 42)}<div><b>${esc(N.enemy(e.id))}</b> ${e.exhausted ? `<span class="dim">(${T('exhausted')})</span>` : ''}<div class="dim" style="font-size:12px">❤ ${e.hp}/${e.maxHp} · ${T('fight')} ${d.fight} · ${T('evade')} ${d.evade} · ${T('hits')} ${d.dmg}/${d.horror}</div></div></div>
          ${myTurn && !pending ? `<div class="row" style="gap:4px"><button data-f="${e.uid}">${T('fight')}</button><button data-v="${e.uid}">${T('evade')}</button></div>` : ''}</div>`; }).join('')}` : ''}
        ${myH && myH.downed ? `<p class="hint">${T('fallenYou')}</p>` : ''}</div>
      <div class="box" id="tray">
        <div id="actions">${myTurn ? `
          <button data-a="investigate" ${here && here.clues ? 'class="primary"' : ''}>🔍 ${T('investigate')}</button>
          <button data-a="draw">🂠 ${T('drawCard')}</button><button data-a="coin">¤ ${T('gainCoin')}</button>
          <button data-a="advance" ${g.cluesNeeded && totalClues >= g.cluesNeeded ? 'class="primary"' : 'disabled'}>➤ ${T('advance')}</button>
          <button data-a="end">⏭ ${T('endTurn')}</button>
          ${pending ? `<button id="cancel">✖ ${T('cancel')}</button>` : ''}`
          : `<span class="dim">${T('waiting', { n: esc(g.active) })}</span>`}</div>
        <div id="hand">${myH ? myH.hand.map((c) => cardHtml(c.id, c.uid, sel.has(c.uid) || (pending && pending.card === c.uid))).join('') : ''}</div>
        ${myH ? `<div class="dim" style="font-size:12px;margin-top:4px">${T('deck')} ${myH.deck} · ${T('discard')} ${myH.discard} · ${T('coin')} ${myH.coin} · ${T('inPlay')}: ${myH.assets.map((a) => esc(N.card(a.id)[0])).join(', ') || T('none')}</div>` : ''}
      </div></div></div>`;
  const log = $('#log'); log.scrollTop = log.scrollHeight;
  bindGame(g, myH, myTurn);
  showOmen(g.lastTest);
}

// One plain sentence telling the player what to do next, plus the scenario goal.
function guideHtml(g, myH, myTurn, here, hereEnemies, totalClues) {
  let msg, cls = '';
  if (!myH) msg = T('waiting', { n: esc(g.active) });
  else if (myH.downed) { msg = T('fallenYou'); cls = 'bad'; }
  else if (!myTurn) msg = T('waiting', { n: esc(g.active) }) + ' ' + T('g.watch');
  else if (pending) msg = T(pending.needs === 'move' ? 'clickPlace' : 'clickEnemy');
  else if (sel.size) msg = T('committing', { x: sel.size });
  else if (hereEnemies.some((e) => !e.exhausted)) { msg = T('g.enemy'); cls = 'bad'; }
  else if (g.cluesNeeded && totalClues >= g.cluesNeeded) { msg = T('g.advance'); cls = 'good'; }
  else if (here && here.clues) msg = T('g.investigate');
  else if (g.cluesNeeded) msg = T('g.move');
  else msg = T('g.act');
  const goal = g.cluesNeeded ? T('g.goalClues', { x: totalClues, y: g.cluesNeeded, d: g.agendaDoom - g.doom }) : T('g.goalAct');
  return `<div id="guide" class="box ${cls}">
    ${myTurn && myH && !myH.downed ? `<span class="acts">${T('g.actionsLeft')} <b>${'●'.repeat(myH.actions)}${'○'.repeat(Math.max(0, 3 - myH.actions))}</b></span>` : ''}
    <div class="msg">${msg}</div><div class="goal">🎯 ${goal}</div>${myTurn && !pending ? `<div class="goal">🃏 ${T('g.tapCard')}</div>` : ''}</div>`;
}

function mapSvg(g, myH) {
  const links = new Set(); let lines = '';
  for (const l of Object.values(g.locs)) for (const n of l.links) {
    const k = [l.id, n].sort().join('-'); if (links.has(k)) continue; links.add(k);
    const o = g.locs[n]; lines += `<line class="link" x1="${l.x}" y1="${l.y}" x2="${o.x}" y2="${o.y}"/>`;
  }
  const adj = myH && !myH.downed && g.active === me ? g.locs[myH.loc].links : [];
  const nodes = Object.values(g.locs).map((l) => {
    const hs = Object.values(g.heroes).filter((h) => h.loc === l.id && !h.downed);
    const es = g.enemies.filter((e) => e.loc === l.id);
    const cls = ['loc', myH && myH.loc === l.id ? 'here' : '', adj.includes(l.id) && !l.locked ? 'adj' : '', l.locked ? 'locked' : ''].join(' ');
    return `<g class="${cls}" data-l="${l.id}">
      <rect x="${l.x - 12}" y="${l.y - 6}" width="24" height="12" rx="2"/>
      <text x="${l.x}" y="${l.y - 2}">${esc(N.loc(l.id))}</text>
      <text class="sub" x="${l.x}" y="${l.y + 1}">${l.locked ? '🔒 ' + T('sealed') : `${T('shroud')} ${l.shroud} · ${'◆'.repeat(l.clues) || T('noClues')}`}</text>
      ${hs.map((h, i) => `<circle cx="${l.x - 10 + i * 3.2}" cy="${l.y + 4}" r="1.4" fill="var(--${DATA.heroes[h.id].cls})" stroke="#000" stroke-width=".2"><title>${esc(h.name)}</title></circle>`).join('')}
      ${es.map((e, i) => `<rect x="${l.x + 8 - i * 3.4}" y="${l.y + 2.6}" width="2.8" height="2.8" fill="${DATA.enemies[e.id].boss ? '#ff3030' : '#b33'}" stroke="#000" stroke-width=".2"><title>${esc(N.enemy(e.id))}</title></rect>`).join('')}
    </g>`;
  }).join('');
  // Fit the view to the places so they fill the screen (matters most on phones).
  const L = Object.values(g.locs), xs = L.map((l) => l.x), ys = L.map((l) => l.y);
  const x0 = Math.min(...xs) - 14, y0 = Math.min(...ys) - 8, w = Math.max(...xs) - x0 + 14, h = Math.max(...ys) - y0 + 9;
  return `<svg id="map" viewBox="${x0} ${y0} ${w} ${h}" preserveAspectRatio="xMidYMid meet">${lines}${nodes}</svg>`;
}

function partyHtml(g) {
  return g.order.map((n) => { const h = g.heroes[n]; const hd = DATA.heroes[h.id];
    return `<div class="h ${g.active === n ? 'active' : ''} ${h.downed ? 'downed' : ''}" style="border-left-color:var(--${hd.cls})">
      <div class="row" style="gap:6px;flex-wrap:nowrap">${ART.hero(h.id, 30)}<div><b>${esc(n)}</b> <span class="dim" style="font-size:12px">${esc(N.hero(h.id)[0])}</span></div></div>
      <div style="font-size:12px">◆${h.clues} ¤${h.coin} ✋${h.hand.length}</div>
      <div class="bar" title="${T('hp')}"><i style="width:${100 * (h.maxHp - h.dmg) / h.maxHp}%;background:var(--blood)"></i></div>
      <div class="bar" title="${T('res')}"><i style="width:${100 * (h.maxRes - h.horror) / h.maxRes}%;background:var(--mind)"></i></div>
      <div class="dim" style="font-size:11px;grid-column:1/3">❤ ${h.maxHp - h.dmg}/${h.maxHp} · 🜂 ${h.maxRes - h.horror}/${h.maxRes} · ${Object.entries(h.stats).map(([k, v]) => STAT_ICON[k] + v).join(' ')}${h.downed ? ' · ' + T('fallenTag') : ''}</div></div>`; }).join('');
}

function cardHtml(id, u, selected) {
  const c = DATA.cards[id];
  const [cn, ct] = N.card(id);
  const icons = c.icons ? Object.entries(c.icons).map(([k, v]) => (STAT_ICON[k] || k).repeat(v)).join(' ') : '';
  return `<div class="card ${selected ? 'sel' : ''}" ${u ? `data-c="${u}"` : ''} style="border-color:${selected ? '' : `var(--${c.cls})`}">
    ${ART.card(c)}${c.cost != null ? `<div class="cost">${c.cost}</div>` : ''}
    <div class="nm">${esc(cn)}</div><div class="ty">${T(c.type)}${c.fast ? ' · ' + T('fast') : ''} ${c.level ? `<span class="lvl">· ${T('lvl')} ${c.level}</span>` : ''}</div>
    ${icons ? `<div class="icons">${icons}</div>` : ''}<div class="tx">${esc(ct)}</div></div>`;
}

function bindGame(g, myH, myTurn) {
  const act = (o) => { send({ t: 'act', commit: [...sel], ...o }); sel.clear(); pending = null; };
  document.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => act({ action: b.dataset.a }));
  document.querySelectorAll('[data-f]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); act({ action: 'fight', enemy: b.dataset.f }); });
  document.querySelectorAll('[data-v]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); act({ action: 'evade', enemy: b.dataset.v }); });
  const cancel = $('#cancel'); if (cancel) cancel.onclick = () => { pending = null; render(); };
  document.querySelectorAll('.enemy').forEach((el) => el.onclick = () => {
    if (pending && pending.needs === 'enemy') act({ action: 'play', card: pending.card, enemy: el.dataset.e });
  });
  document.querySelectorAll('.loc').forEach((el) => el.onclick = () => {
    if (!myTurn) return;
    if (pending && pending.needs === 'move') return act({ action: 'play', card: pending.card, to: el.dataset.l });
    if (g.locs[myH.loc].links.includes(el.dataset.l)) act({ action: 'move', to: el.dataset.l });
  });
  document.querySelectorAll('#hand .card').forEach((el) => el.onclick = () => {
    if (!myTurn) return;
    const u = el.dataset.c, c = DATA.cards[myH.hand.find((x) => x.uid === u).id];
    if (c.type === 'skill') { sel.has(u) ? sel.delete(u) : sel.add(u); return render(); }
    const p = c.play || {};
    if (p.attack || p.exhaust) {
      const es = g.enemies.filter((e) => e.loc === myH.loc);
      if (!es.length) return toast(T('noEnemy'));
      if (es.length === 1) return act({ action: 'play', card: u, enemy: es[0].uid });
      pending = { card: u, needs: 'enemy' }; return render();
    }
    if (p.move) { pending = { card: u, needs: 'move' }; return render(); }
    act({ action: 'play', card: u });
  });
}

function showOmen(t) {
  if (!t || t.id === lastOmen) return;
  const first = lastOmen === null; lastOmen = t.id;
  if (first) return;
  const sym = t.token === 'eye' ? '👁' : t.token === 'star' ? '★' : t.token === 'skull' ? '💀' : (t.token >= 0 ? '+' : '') + t.token;
  const o = $('#omen');
  o.innerHTML = `<div class="tok ${t.success ? 'ok' : 'fail'}">${sym}<small>${t.total} / ${t.diff}</small><small>${T(t.success ? 'success' : 'fail')}</small></div>`;
  o.classList.remove('hidden');
  clearTimeout(o._h); o._h = setTimeout(() => o.classList.add('hidden'), 1600);
}

// Every hero in the party must be online to start, or their turns would stall the game.
const offline = () => S.players.filter((p) => !p.connected).map((p) => p.name);
const offlineHint = () => (offline().length ? T('waitOffline', { n: offline().join(', ') }) : '');

// Saved characters from a loaded save: anyone can claim one (it keeps its XP and deck).
function rosterHtml() {
  if (!S.roster || !S.roster.length) return '';
  return `<h2 style="margin-top:18px">${T('savedChars')}</h2><p class="dim" style="font-size:13px">${T('savedHint')}</p><div class="grid">${S.roster.map((c, i) => {
    const taken = S.players.some((p) => p.hero === c.hero && p.name !== me);
    return `<div class="hero-pick ${taken ? 'taken' : ''}" style="border-left:5px solid var(--${DATA.heroes[c.hero].cls})">
      <div class="row" style="gap:10px;flex-wrap:nowrap;align-items:center">${ART.hero(c.hero, 52)}<div><h3 style="margin:0">${esc(N.hero(c.hero)[0])}</h3>
      <div class="dim" style="font-size:13px">${c.xp} XP · ${c.deck.length} ${T('cards')}</div></div></div>
      <button data-claim="${i}" ${taken ? 'disabled' : ''} style="margin-top:8px">${T('claim')}</button></div>`; }).join('')}</div>`;
}
function bindRoster() { document.querySelectorAll('[data-claim]').forEach((b) => b.onclick = () => send({ t: 'claim', i: +b.dataset.claim })); }

// ---------- campaign saves ----------
// The server keeps saves on disk, but free hosting wipes them. So every browser also keeps a copy,
// and any player can download it as a file and load it into a room later.
function hasProgress(st) { return st.history.length > 0 || (st.roster || []).length > 0 || st.players.some((p) => p.xp > 0 || (p.deck && p.deck.length)); }
function saveOf(st) { return { v: 1, game: 'ashen-vigil', room: st.code, at: new Date().toISOString(), phase: st.phase === 'play' ? 'camp' : st.phase, scenarioIndex: st.scenarioIndex, history: st.history, characters: [...st.players.filter((p) => p.hero).map((p) => ({ hero: p.hero, xp: p.xp, deck: p.deck })), ...(st.roster || [])] }; }
function backupSave() { if (S && S.phase !== 'play' && hasProgress(S)) localStorage['avCamp_' + S.code] = JSON.stringify(saveOf(S)); }
function saveBoxHtml() {
  const local = localStorage['avCamp_' + S.code];
  const canRestore = local && !hasProgress(S);
  return `<div class="box save-box"><b>${T('saveTitle')}</b> <span class="dim" style="font-size:13px">${T('saveHint')}</span>
    <div class="row" style="margin-top:8px">
      ${hasProgress(S) ? `<button id="saveDl">⬇ ${T('saveDl')}</button>` : ''}
      <label class="btn">⬆ ${T('saveLoad')}<input type="file" id="saveFile" accept=".json,application/json" hidden></label>
      ${canRestore ? `<button id="saveRestore" class="primary">↺ ${T('saveRestore')}</button>` : ''}</div></div>`;
}
function bindSave() {
  const dl = $('#saveDl');
  if (dl) dl.onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(saveOf(S), null, 1)], { type: 'application/json' }));
    a.download = `ashen-vigil-${S.code}-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const f = $('#saveFile');
  if (f) f.onchange = () => { const file = f.files[0]; if (!file) return; file.text().then((txt) => { try { loadSave(JSON.parse(txt)); } catch { toast(T('err.badSave')); } }); };
  const r = $('#saveRestore');
  if (r) r.onclick = () => loadSave(JSON.parse(localStorage['avCamp_' + S.code]));
}
function loadSave(data) {
  if (hasProgress(S) && !confirm(T('saveConfirm'))) return;
  send({ t: 'load', data });
}

// ---------- camp ----------
function renderCamp() {
  const p = S.players.find((x) => x.name === me);
  if (!p.hero) return renderLobby();
  const cls = DATA.heroes[p.hero].cls;
  const counts = {}; for (const id of p.deck) counts[id] = (counts[id] || 0) + 1;
  const shop = Object.entries(DATA.cards).filter(([, c]) => c.level && (c.cls === cls || c.cls === 'neutral'));
  const o = S.outcome;
  $('#app').innerHTML = `<div class="center">
    <div class="row" style="gap:14px">${ART.hero(p.hero, 64)}<h1>${o ? T(o.won ? 'victory' : 'defeat') : T('camp')}</h1></div>
    ${o ? `<p>${esc(T(o.why.k, resolve(o.why)))} ${T('earned', { x: o.xp })}</p>` : ''}
    <div class="row"><span class="pill">${T('roomLbl')} ${esc(S.code)}</span><span class="pill">${T('yourXp')}: <b style="color:var(--gold)">${p.xp}</b></span>
      <span class="dim">${T('nextScenario')}: <b>${esc(N.sc(S.scenarioIndex).name)}</b></span>
      <button id="switchHero">⇄ ${T('switchHero')}</button>
      <button class="primary" id="next" ${offline().length || S.players.some((x) => !x.hero) ? 'disabled' : ''}>${T('beginNext')}</button>
      <span class="hint">${offlineHint()}</span></div>
    <p class="dim">${T('campaign')}: ${S.history.map((h) => `${esc(N.sc(h.sc).name)} ${h.won ? '✔' : '✘'}`).join(' · ')}</p>
    ${rosterHtml()}
    <h2>${T('upgrades')}</h2><p class="dim">${T('upgradesHint')}</p>
    <div id="hand" style="flex-wrap:wrap">${shop.map(([id, c]) => `<div>${cardHtml(id, null, false)}<button data-buy="${id}" ${p.xp >= c.level ? '' : 'disabled'} style="width:128px;margin-top:4px">${T('buy', { x: c.level })}</button></div>`).join('')}</div>
    <h2>${T('yourDeck', { x: p.deck.length })}</h2><p class="dim">${T('removeHint')}</p>
    <div class="row">${Object.entries(counts).map(([id, n]) => `<span class="pill">${n}× ${esc(N.card(id)[0])} <button data-rm="${id}" style="padding:0 6px">−</button></span>`).join('')}</div>
    ${saveBoxHtml()}
    <h2>${T('party')}</h2><div class="box">${S.players.map((x) => `<div>${x.connected ? '🟢' : '⚫'} ${esc(x.name)} — ${x.hero ? esc(N.hero(x.hero)[0]) : T('choosing')} · ${x.xp} XP · ${x.deck ? x.deck.length : 0} ${T('cards')}</div>`).join('')}</div>
  </div>`;
  document.querySelectorAll('[data-buy]').forEach((b) => b.onclick = () => send({ t: 'buy', card: b.dataset.buy }));
  document.querySelectorAll('[data-rm]').forEach((b) => b.onclick = () => send({ t: 'remove', card: b.dataset.rm }));
  $('#next').onclick = () => send({ t: 'start' });
  bindSave(); bindRoster();
  $('#switchHero').onclick = () => { if (confirm(T('switchConfirm'))) send({ t: 'unpick' }); };
}

const q = new URLSearchParams(location.search);
const saved = JSON.parse(localStorage.av || '{}');
document.documentElement.lang = lang;
render();
if (saved.name && (q.get('room') || saved.room) && q.get('auto') !== '0') connect(saved.name, q.get('room') || saved.room);

// Ashen Vigil server: static files + WebSocket rooms.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');
const { Game, GameError } = require('./game');
const D = require('./data');

const PORT = process.env.PORT || 8080;
const PUB = path.join(__dirname, 'public');
const SAVES = path.join(__dirname, 'saves');
fs.mkdirSync(SAVES, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(PUB, url === '/' ? 'index.html' : url);
  if (!file.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(buf);
  });
});

const rooms = new Map(); // code -> {game, sockets:Set}
function room(code) {
  if (!rooms.has(code)) {
    const f = path.join(SAVES, code + '.json');
    const saved = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
    rooms.set(code, { game: new Game(code, saved), sockets: new Set() });
  }
  return rooms.get(code);
}
function broadcast(r) {
  const view = JSON.stringify({ t: 'state', state: r.game.view() });
  for (const ws of r.sockets) if (ws.readyState === 1) ws.send(view);
  if (r.game.phase !== 'play') fs.writeFile(path.join(SAVES, r.game.code + '.json'), JSON.stringify(r.game.saveData()), () => {});
}

const wss = new WebSocketServer({ server });
wss.on('connection', (ws) => {
  ws.on('message', (raw) => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    try {
      if (m.t === 'join') {
        const code = String(m.room || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
        const name = String(m.name || '').trim().slice(0, 16);
        if (!code || !name) throw new GameError('err.nameRoom');
        const r = room(code);
        r.game.join(name);
        ws.room = r; ws.name = name;
        r.sockets.add(ws);
        ws.send(JSON.stringify({ t: 'welcome', name, data: { heroes: D.heroes, cards: D.cards, enemies: D.enemies, treacheries: D.treacheries, scenarios: D.scenarios } }));
        return broadcast(r);
      }
      const r = ws.room;
      if (!r) throw new GameError('err.join');
      const g = r.game;
      if (m.t === 'hero') g.pickHero(ws.name, m.hero);
      else if (m.t === 'start') g.start();
      else if (m.t === 'act') g.act(ws.name, m);
      else if (m.t === 'buy') g.buy(ws.name, m.card);
      else if (m.t === 'remove') g.removeCard(ws.name, m.card);
      else if (m.t === 'unpick') g.unpick(ws.name);
      else if (m.t === 'claim') g.claim(ws.name, Number(m.i));
      else if (m.t === 'load') g.loadSave(m.data);
      else if (m.t === 'leave') g.leave(ws.name);
      broadcast(r);
    } catch (e) {
      ws.send(JSON.stringify(e instanceof GameError ? { t: 'error', key: e.key, p: e.p } : { t: 'error', key: 'err.generic', p: { m: e.message } }));
    }
  });
  ws.on('close', () => {
    const r = ws.room; if (!r) return;
    r.sockets.delete(ws);
    const p = r.game.player(ws.name);
    if (p && ![...r.sockets].some((s) => s.name === ws.name)) p.connected = false;
    broadcast(r);
  });
});

server.listen(PORT, () => console.log(`Ashen Vigil running on http://localhost:${PORT}`));

# Ashen Vigil

A co-op online deckbuilding RPG for 1–4 players. Dark fantasy heroes face a cosmic rift; the game runs the monsters, as in Arkham Horror.

## Run
```
npm install
node server.js        # http://localhost:8080  (PORT env var to change)
```
Each player opens the page, types a name and the same room code. Campaign progress (XP, decks) saves to `saves/<ROOM>.json` between scenarios.

## Files
- `data.js`: heroes, cards, enemies, encounters, scenarios (all content lives here)
- `game.js`: rules (server-authoritative)
- `server.js`: static server and WebSocket rooms
- `public/`: browser client

## Deploy to Render (free)
1. Create an empty repository on GitHub, then push this folder:
   `git remote add origin https://github.com/<you>/ashen-vigil.git` and `git push -u origin main`
2. On render.com: New > Blueprint, pick the repository. `render.yaml` sets everything up.
3. Share the `https://ashen-vigil-xxxx.onrender.com` link and a room code with friends.

Free plan notes: the server sleeps after 15 idle minutes (first visit then takes ~1 minute), and saved campaigns are wiped when it sleeps or redeploys.

## Languages
English, Thai and Spanish live in `public/i18n.js`. To add a language, copy the `en` block in `UI` and a `CONTENT` block, then add it to `LANGS`.

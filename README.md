# Ashen Vigil

A co-op online deckbuilding RPG for 1–6 players. Dark fantasy heroes hold a vigil against a cosmic rift, and the game runs the monsters (no game master needed), much like Arkham Horror.

**Play:** https://ashen-vigil-yish.onrender.com

## How to play
1. Everyone opens the link, types a name and the **same room code**.
2. Each player picks one of the 10 heroes, then anyone presses **Begin the scenario**.
3. On your turn you have 3 actions: move, investigate for clues, fight, evade, draw, gain coin or play cards. Skill cards are committed to tests for bonus icons.
4. After every round the monsters move and attack, doom rises and each hero draws an encounter card. Gather enough clues to advance the act, then defeat the boss before the last agenda falls.
5. Between scenarios, at camp, spend XP on upgraded cards and trim your deck.

The language menu (English, ไทย, Español) is in the top-right corner, and each player can pick their own.

### Heroes
Warden, Hexblade, Ranger, Lorekeeper, Pyromancer, Mender, Skald, Shade, Gravecaller and Berserker. Each has its own stats, health, resolve and 15-card starter deck.

## Saving your campaign
The free server forgets campaigns when it sleeps (after 15 idle minutes) or redeploys, so the game keeps copies on your side:
- **Browser copy:** every player's browser keeps the latest campaign for that room. If the server forgot it, open the same room code and press **Restore this browser's save** in the lobby.
- **Save file:** press **Download save** in the lobby or at camp to keep a `.json` file. Anyone can **Load save file** into any room later, from any device.

Saves hold every character (hero, XP and deck) plus which scenarios you have played. They are not tied to player names: after loading, the saved characters appear under **Saved characters**, and each player either presses **Play this character** to take one over or starts a new hero. Switching or leaving puts your character back on that list, so no progress is lost. Loading only works between scenarios, and a scenario only starts when everyone in the party is online.

## Run locally
```
npm install
node server.js        # http://localhost:8080  (PORT env var to change)
```
Locally, campaigns are also saved to `saves/<ROOM>.json`.

## Files
- `data.js`: heroes, cards, enemies, encounters, scenarios (all content lives here)
- `game.js`: rules (the server is authoritative)
- `server.js`: static server and WebSocket rooms
- `public/`: browser client (`app.js` screens, `i18n.js` languages, `art.js` SVG art, `style.css`)

## Art
All images are simple SVGs drawn in code in `public/art.js`: a medallion per hero class, a portrait per monster and a banner per card type. To change one, edit its path in `EMBLEM`, `ENEMY` or `TYPE`.

## Deploy to Render (free)
1. Put this folder in a GitHub repository.
2. On render.com: **New > Blueprint**, pick the repository. `render.yaml` sets everything up.
3. Share the `https://<name>.onrender.com` link and a room code with friends.

Render redeploys by itself whenever the repository changes. The first visit after the server sleeps takes about a minute.

## Languages
English, Thai and Spanish live in `public/i18n.js`. To add a language, copy the `en` block in `UI` and a `CONTENT` block, then add it to `LANGS`.

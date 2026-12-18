# Tic-Tac-Toe

Ad-free Tic-Tac-Toe in the browser. Play the computer (Easy / Normal / Hard), a friend on the same device, or a friend online.

A small Node server (no npm dependencies) serves `public/` and runs online matches over a WebSocket at `/ws`. Games against the computer and on one device run entirely client-side.

## Features

- **vs Computer**: Easy (often takes a win, sometimes blocks, otherwise random), Normal (perfect play most of the time, but sometimes settles for a merely safe-looking move), Hard (full minimax search, never loses). Win/loss/draw record per difficulty. Undo takes back your last move and the computer's reply.
- **Two players on this device**: pass and play, with undo and a running score.
- **vs Player online**: create a room and share the 4-letter code or invite link, or use *Quick match* to pair with whoever is waiting. The server validates every move and keeps the score across rematches. Reloading or a dropped connection rejoins the same seat.
- Who starts alternates between games. Marks draw themselves in, the winning line is struck through.
- Keyboard: arrow keys move between squares, `Enter` / `Space` places, `1`–`9` place straight into a square (reading order).
- Offline games auto-save to `localStorage`; light/dark theme.
- **Animated how-to-play guide**: the `?` button (or `?` key) walks through the rules on little animated boards.

## Run

```sh
docker compose up -d --build   # port 5000 (expects the external `proxy` network)
npm start                      # → http://localhost:5000 (Node >= 20)
```

The reverse proxy in front must forward WebSocket upgrades for `/ws`.

| Env | Default | |
| --- | --- | --- |
| `PORT` | `5000` | HTTP + WebSocket port |
| `MAX_CLIENTS` | `300` | Max concurrent WebSocket connections |
| `MAX_ROOMS` | `500` | Max open rooms |

## Test

```sh
npm test                       # logic, AI and room tests (node --test, no deps)
```

## Layout

| Path | Purpose |
| --- | --- |
| `public/js/tictactoe.js` | Pure game logic: placing marks, win detection, computer opponent (shared with the server) |
| `public/js/main.js` | Menu, board rendering, vs-computer, local and online game flow |
| `public/js/tutorial.js`, `public/js/howto.js` | Animated how-to-play guide (shared modal + this game's scripted pages) |
| `server/rooms.js` | Online room state and validation |
| `server/server.js` | Static file server, WebSocket message handling, room cleanup |
| `server/ws.js` | Minimal WebSocket implementation |
| `Dockerfile`, `docker-compose.yml` | Container image and compose file |

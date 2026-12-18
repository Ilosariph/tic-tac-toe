# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running

- `npm start` — Node server at http://localhost:5000 (static files + `/ws`).
- `npm test` — `node --test` (no dependencies).
- `docker compose up --build` — same server in a container on port 5000 (external `proxy` network).

## Architecture

No build step, no npm dependencies. Structure mirrors `../connect-four` (which mirrors `../battleships`).

- **`public/js/tictactoe.js`** — pure logic, imported by both the browser and the server. Board is a flat array of 9 cells in reading order, `0` empty, `1` X, `2` O. `play`, `winAt` (the completed line through a cell), `aiMove(board, mark, level)` (easy: heuristics; normal: perfect play 70% of the time, else win/block/random; hard: memoized negamax, never loses).
- **`public/js/main.js`** — all UI. `vm()` turns the local game (`ai` or `local`) or the latest server snapshot into one view model that `render()` draws. `paintBoard()` diffs against the last painted board so only a newly placed mark animates; the win is drawn as an SVG line over the grid.
- **`public/js/tutorial.js`** — animated "How to play" modal shared by the siwi.li games (copied, keep in sync; its CSS block sits at the end of `styles.css`): pages of text + a looping scene, `steps`/`pointer`/`caption`/`chips`/`keycap` helpers. Opened by the `?` top-bar button or the `?` key; swallows all keys while open.
- **`public/js/howto.js`** — this game's tutorial pages: scripted mini boards built with the game's own board markup/CSS (and logic where useful).
- **`server/rooms.js`** — `Room`: seats with reconnect tokens, phases `wait → play → over`, per-seat score across rematches. Seat 0 is X, seat 1 O; the starter is random, then alternates on rematch.
- **`server/server.js`** — HTTP + WebSocket, quick-match queue, idle room cleanup. `server/ws.js` is copied from games-landingpage.

**Key design decisions:**
- Marks are fixed per player (vs the computer you are always X); who starts alternates per game (`aiStarter` / `localStarter` in settings).
- Online the server is authoritative; clients send `create`/`quick`/`join`/`place`/`rematch`/`leave` and receive full `state` snapshots.
- localStorage keys: `ttt-settings` (incl. two-player `localScore`), `ttt-game` (vs-computer save), `ttt-local` (two-player save), `ttt-stats`, `ttt-online` (room code + seat token), `dark`.

# BREACH — Build 001

Standalone desktop browser FPS prototype. Existing website files are not required or changed.

## Run
Upload the entire `fps` directory to GitHub Pages, keeping the folders intact. Open `/fps/` relative to your published site (or `/games/fps/` if placed under `games`). For local use, run `python -m http.server 8000` from the parent folder and open `http://localhost:8000/fps/`. Internet access is required to load the pinned Three.js 0.170.0 module from jsDelivr. Use a desktop browser with WebGL2 and pointer lock. Do not open index.html directly using file://.

## Included
Industrial arena with procedural geometry, seven respawning AI opponents, five-minute solo round, automatic rifle and semiautomatic pistol, mouse aim, ADS, sprint, crouch, slide, jump, air steering, recoil, reloads, headshots, hits, tracers, generated audio, health and score HUD, three graphics presets. Escape pauses.

## Limits
This is a first prototype, not a finished competitive shooter. Models and audio are procedural placeholders. No multiplayer, matchmaking, account integration, persistence, real animations, texture assets, advanced physics, or measured performance targets. Bot movement is local heuristic steering, not navmesh AI. Clarity mode changes rendering quality only. No external assets other than Three.js are required. Runtime browser playtesting has not been completed in this environment.

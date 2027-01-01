# BREACH — Build 004
Standalone browser FPS prototype. Replace only the fps directory on GitHub Pages. The main website and Apps Script backend are not modified.

## Run
Serve this directory through HTTPS or localhost. Three.js 0.170.0 loads from jsDelivr; network access and WebGL2 are required. Deploy captures the pointer. Escape pauses. Restart Round applies mode, difficulty, and round duration settings to a fresh round. Combat allows redeployment; Survival ends on death; Shooting Range uses stationary opponents.

## Controls
WASD move, Shift sprint, Space jump, C crouch/slide, mouse aim, left click fire, right click ADS, R reload, 1–4/Q/wheel select weapon, F inspect, Tab scoreboard, Escape pause. Raw mouse input is optional and off by default.

## Changes
- A* bot navigation, staggered visibility/path checks and cover checks before firing.
- Combat respawn, survival, round duration, restart, local personal best, expanded scoreboard and feed.
- More arena cover and detailing, cosmetic-only clarity mode, pooled tracers, fewer raycast targets.
- Subtle weapon sway, bolt and magazine animation refinements.

## Validation
JavaScript syntax, local imports, HTML ID references, A* routing and ZIP integrity checked. Browser gameplay and performance have not been verified in this environment. Procedural models/audio and offline bots are still prototype assets; no online multiplayer.

## Build 005 — Momentum update
- Hold Space to automatically hop on landing. Turn smoothly while pressing A/D in the air to gain speed; horizontal speed is capped at 17 m/s.
- Sprint, then tap C or Ctrl at speed to slide. Sliding continues after release; jumping cancels the slide while retaining momentum.
- Movement is simulated in substeps no larger than 1/120 second. HUD displays speed and movement state.
- Added procedural bump detail and industrial fixtures. No new external assets required beyond existing Three.js CDN.
- Run `node tests/movement.test.mjs` to test movement math. Browser gameplay remains unverified.

# BREACH — Build 002
Standalone desktop browser FPS. Replace only your existing fps folder with this folder. No changes to the main website or backend.

## Launch
GitHub Pages: open /fps/ under the published site. Local: run python -m http.server 8000 from the parent directory and visit http://localhost:8000/fps/. Requires internet for pinned Three.js 0.170.0 from jsDelivr, WebGL2 and pointer lock. Use Ctrl+Shift+R after updating.

## Changes
Four weapons (1 rifle, 2 pistol, 3 SMG, 4 DMR), individual fire rates, damage, optics zoom and capacity; additional procedural weapon details; sensitivity and FOV sliders with local settings; previous raw input mouse fix preserved; slide boost; hit feedback, headshot notifications, accuracy, FPS and kill streak display; health regeneration after five seconds without damage; bot separation and spawn selection; procedural surface textures and arena detailing; transient impacts; reduced HUD refresh rate; round termination guard. Hold RMB to aim, LMB to shoot, R reload, WASD move, Shift sprint, C crouch/slide, Space jump, Escape pause. All weapons are available in training.

## Verification and limitations
JS syntax, DOM IDs and local imports checked. Three.js could not be downloaded in the build environment, so actual browser gameplay, GPU performance, and pointer lock behavior are not verified. Models, textures, and audio are still procedural; bot navigation is heuristic. No online multiplayer, external account integration, matchmaking, or real asset animations. No claim of zero bugs. Retain build 001.1 as a fallback.

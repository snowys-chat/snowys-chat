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

## Build 006 — Source-inspired movement
- Fixed 120 Hz physics steps, directional air acceleration with capped velocity projection, faster counter-strafing and shorter jump arc.
- Automatic hopping is on by default; turn it off for manually timed hops (105 ms jump buffer). Sprint, jump, then smoothly turn with A/D rather than holding W alone.
- Tap C/Ctrl at running speed to slide; jump out to retain speed. Slide boost cannot be repeatedly stacked at high speed. Speed cap 19 m/s.
- Optional speed-based FOV (off by default), lower slide camera, less bob, hop count. Existing weapon and mouse handling retained.
- Unit tests cover movement math, manual hopping, slide jumps, counter-strafing and wall/boundary response. Browser playtesting still required; not an exact CS2 recreation.

## Build 007 — Precision movement
Independent implementation inspired by the movement principles in Valve's public Source SDK 2013 (https://github.com/ValveSoftware/source-sdk-2013/blob/master/src/game/shared/gamemovement.cpp) and id Software's Quake III Arena (https://github.com/id-Software/Quake-III-Arena/blob/master/code/game/bg_pmove.c). These are not CS2 source code; values are tuned for BREACH, including sprinting and sliding.
- Ground friction increased, low-speed braking strengthened, normal grounded speed constrained to the selected stance. Camera bob defaults off.
- Air acceleration uses capped directional projection and a smaller acceleration budget; optimal strafing angle varies with speed. No input means no horizontal acceleration, even while turning.
- Slides retain momentum, with bounded directional steering and no acceleration from steering itself. Slide jumps preserve speed, and rearming is restricted.
- Automated test: `node tests/movement.test.mjs`. Sprint release measured 125 ms / 0.454 m versus Build 006's 225 ms / 0.719 m, using identical flat-ground conditions. Counter-strafe crosses zero after 42 ms. Identical fixed-step results when grouped into 30, 60, 144 and 240 FPS frames with the same physics-tick inputs. These are numerical results, not live browser measurements or direct comparisons against CS2.

## Build 008 — Sightline / visual update
- All four procedural weapon models rebuilt with open rear sights, centered front posts or a DMR optic dot, and more detailed tactical gloves, magazines, rails and receivers. Independent viewmodel rendering retained.
- Shared ADS pose aligns sight axis with camera center; smooth blend controls viewmodel, crosshair, and sensitivity. Reload/inspection temporarily lower sights. ADS recoil continues to move the gameplay camera while avoiding additional viewmodel tilt.
- C/Ctrl slides from normal running speed (5.7 m/s minimum, walk maximum 6 m/s) or sprint/hop momentum; cooldown and boost limits retained. No shift key needed. Build 007 ground/air acceleration otherwise unchanged.
- More detailed procedural soldiers, hip-pivot leg animation, updated industrial props, lighting and procedural materials. Decorative boxes batched by material using instancing. Existing cover collision geometry preserved.
- Validation: `node tests/movement.test.mjs` and `node tests/sight.test.mjs`. Sight tests check pose math, not actual rendered visibility. Live browser testing blocked by unavailable DNS access to Three.js CDN in test environment; no claim of verified visual quality or zero bugs.

## Build 009 — Gunplay
Four distinct recoil patterns, recovering accuracy bloom, radial shot spread, ADS accuracy and recoil tuning, staged reloads with magazine/bolt animation and sound cues, synthesized individual weapon audio, hit/headshot cues, empty click and saved volume. Movement module unchanged from 008. Tests: `node tests/gunplay.test.mjs`, `node tests/movement.test.mjs`, `node tests/sight.test.mjs`. Browser playtest required; audio is synthesized, not recorded.

## Build 010 — Materials and presentation
Original beveled weapon and soldier geometry, shared surface roughness textures, revised lighting, additional industrial facade details, and updated menu/HUD styling. Movement and gunplay calculations remain unchanged. Existing automated movement, sight and gunplay tests pass. No imported third-party art or browser rendering verification; external professional assets are deferred. Upload only changed files (index.html, css/main.css, src/main.js, src/weapons.js, src/arena.js, src/visuals.js), or replace the full fps folder. Other src files only have cache-version changes where applicable; full folder replacement is safest.

## Build 011 — Character articulation
Original procedural character rig with hip, knee and ankle pivots, distance-driven gait, smooth idle blending, upper-body movement and firing recoil. No imported assets; visual browser verification remains pending.

## Build 012 — Foundry yard
Adds deterministic exterior architecture, facade vents and parapets, sector signage, wood grain and revised lighting. All additions are decorative; collision and navigation geometry is unchanged. Existing clarity mode hides decoration. Models remain procedural. Live WebGL visuals and performance have not been verified.

## Build 013 — Map rotation foundation
- Three selectable arenas: original Foundry Yard, Dust Outpost and Metro Lockdown. Changing maps reloads the FPS and starts a new session. All existing modes work through the same game loop.
- Added deterministic map-specific cover and spawn locations. New layouts use the same obstacle and navigation interfaces.
- Run `node tests/maps.test.mjs` to verify clear spawn locations and navigation connectivity for both new maps. Live browser validation remains required.

## Build 014 — Tactical AI
Difficulty-specific reaction delay, range, burst fire, accuracy and movement. Bots patrol, pursue their last known player position for three seconds, strafe at medium distance and retreat at close range. Fresh line-of-sight checks before firing prevent damage through cover. No player movement or weapon changes. Offline bots only; live browser behavior requires playtesting.

## Build 015 — Rendering and materials overhaul
This is a larger, standalone visual update to Build 014. No website/backend edits and no changes to the movement, weapon balance, sight-axis, AI, map layout or navigation modules (except cache-version suffixes where applicable).

- Six original, tileable PBR material sets (18 local 512×512 JPEG maps: color, normal and roughness). Original material generator included in `tools/generate_materials.py`; generated images are ready to use and require no Python on the website.
- World-space-scaled texture UVs on solid arena boxes; separate concrete, asphalt, plaster, steel, wood and fabric surface response. New image-based lighting from an original generated HDR sky, map-specific color palettes, direct-light fallback, contact shadows and ACES tone mapping.
- Ultra, High, Competitive and Clarity render presets with hardware-capped shadow texture sizes and anisotropy. Clarity hides cosmetic detail only; all physical cover remains. Shadow updates run in the world pass, not the separate weapon pass.
- Rounded glove palms, curved fingers, cuffs, receiver markings, support-hand reload movement, additional cosmetic soldier equipment, additive muzzle flares, pooled impact dust/sparks and bounded surface marks. The original weapon models and soldier rigs are still procedural; decorative soldier attachments have raycasting disabled.
- Tests: `node --test tests/*.test.mjs` (9 suites). All 18 JPEGs decoded in local validation; syntax and local module/DOM references checked. Live WebGL/gameplay and performance are **not verified**: the Three.js CDN and external asset downloads are unavailable in this environment. No new network dependencies were added. This build does not include imported professional models or photogrammetry assets and is not COD-quality yet.

### Install
Replace the `fps` directory with the complete build, or overlay the Build 015 patch onto an existing Build 014 folder, retaining unchanged files. Include the entire `assets/materials` folder. Hard refresh after GitHub Pages publishes. Test High first on all three arenas, then Ultra and Competitive; check lighting, textures, all four weapon views, reloads, ADS and impact effects. Switch back to High/Competitive if Ultra is too expensive. Build 014 remains the rollback version.

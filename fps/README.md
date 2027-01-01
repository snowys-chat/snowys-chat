# BREACH — Build 019

Replace the complete fps directory on your site. Preserve vendor, assets and their subdirectories. Serve via GitHub Pages or run `python -m http.server 8000` inside fps and open http://localhost:8000 in a WebGL2 desktop browser. Deploy captures the mouse. Escape pauses. Choosing another arena starts a fresh session.

## Build 019

Open Armory to choose a weapon, drag to rotate, scroll to zoom and double-click to reset. With the viewer focused, the arrow keys rotate and Home resets. Deploy uses the selected weapon. Press F in a round to inspect it.

All four first-person weapons have original profile-based meshes. The gloves use finger skeletons and wrist-driven sleeves. Sprint, slide, jump, landing, draw, recoil, inspection and magazine exchange affect the first-person pose. The camera, dispersion, weapon balance and fixed air steering retain the prior gameplay settings.

Bots share a textured character model with independent animation mixers. The loadout uses a custom upper-body pose with idle, walk, jog and fall clips. Hit regions follow the bones. Eliminated bots stop receiving hits while their fall plays. The previous soldier geometry provides a fallback while the GLB loads or if the file is unavailable.

### Additional assets

- Mint Special Forces Soldier, animated GLB from https://mint.gg/free-3d-models/special-forces-soldier . The embedded credit identifies Mint for the character and Mesh2Motion for the movements under CC0 1.0. The original file is assets/models/operator.glb.
- Poly Haven CC0 materials from https://polyhaven.com/a/fabric_leather_02 (hide), https://polyhaven.com/a/denim_fabric_04 (weave) and https://polyhaven.com/a/metal_plate_02 (alloy).
- Three.js r170 GLTFLoader, SkeletonUtils and BufferGeometryUtils use the included MIT license in vendor/LICENSE.txt.

### Validation

Run `node --test tests/*.test.mjs` with Node 24. Chromium checks used software WebGL2. Hardware frame rates are unmeasured. The generated guns, sleeves and gloves remain stylized at close range. For low-end devices try Competitive first.

## Build 018

Breakwater and Relay are the new defaults. The arrows next to the arena name cycle through Breakwater, Foundry Yard, Dust Outpost and Metro Lockdown. Changing arena leaves the round. The browser keeps the mission, weapon, difficulty and timer selections when switching arenas.

### Relay

Follow the arrow to the amber circle. Hold each of the three points in order for five uncontested seconds. An enemy in the circle pauses capture. Leaving drains the current bar, and dying clears that bar. Secured points survive respawns. Beat the timer to win. Three bots prioritize the active point when they lose sight of you.

The minimap shows cover, your facing direction and objective locations. It never shows enemy positions. Disable it in Settings. Tab opens the field report. Personal elimination records are separate for each arena, mission, difficulty and round length. Records from older builds remain in local storage.

### Movement

Hold Space with auto-hop enabled. Use WASD to steer relative to the camera. To turn sharply right, release W and hold D. Hold W+D for a diagonal. Release all movement keys to coast. Opposite input brakes and then accelerates back. All players have the same steering rate. The top speed remains 17 m/s. The movement tests use a 120 Hz simulation and compare different render frame rates.

### Testing

Run `node --test tests/*.test.mjs` with Node 24. The included tests cover steering, air speed, capture timing, contesting, decay, victory, map paths and previously supported systems. Performance depends on the device. Competitive disables shadows and Clarity reduces visual detail.

## Build 017 weapons

Use 1–4 to switch, hold right mouse to aim, fire with left mouse, reload with R and inspect with F. Aiming or firing cancels inspection. The AR-04 has a segmented ring and dot, the P-9 has three luminous sight dots, the VX-7 uses an open reflex sight and the MR-12 has a graduated reticle. Each sight shares the view center with the original firing system. Damage, spread and zoom values are unchanged.

The first-person models use original procedural geometry. Receiver finishes, rail pieces, mag details, sleeve movement and the timing of magazine contact have changed. Rigid pieces are grouped by material. The magazine, bolt, support hand and sight reticles remain independently animated.

## Build 016 environments

Foundry Yard has sunset lighting, cranes and concrete. Dust Outpost has distant ridges, communications towers and dry earth. Metro Lockdown has asphalt and high-rise blocks. Sector plates and reinforced cover help identify lanes. Static untextured trim uses instanced drawing. Clarity hides the decorative layer. Collision and combat layouts remain unchanged. The sky starts with a procedural fallback while the full panorama loads.

## Sources

Three.js r170 and RGBELoader are bundled locally under the MIT license in vendor/LICENSE.txt. No external engine or asset requests are needed during play.

Poly Haven assets under CC0 (https://polyhaven.com/license)

- https://polyhaven.com/a/concrete_floor_02 — slab
- https://polyhaven.com/a/brown_mud_dry — dust
- https://polyhaven.com/a/asphalt_02 — road
- https://polyhaven.com/a/industrial_sunset_puresky — sunset
- https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky — day

Run `node --test tests/*.test.mjs` with Node 24. Previous versions are described in HISTORY.md. Use the installation instructions above for this release.

## Controls
WASD move, Shift sprint, Space jump, C crouch/slide, mouse aim, left click fire, right click ADS, R reload, 1–4/Q/wheel select weapon, F inspect, Tab scoreboard, Escape pause. Raw mouse input is optional and off by default.


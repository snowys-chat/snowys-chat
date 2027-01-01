# BREACH — Build 016

Replace the complete fps directory on your site. Preserve vendor, assets and their subdirectories. Serve via GitHub Pages or run `python -m http.server 8000` inside fps and open http://localhost:8000 in a WebGL2 desktop browser. Deploy captures the mouse. Escape pauses. Choosing another arena starts a fresh session.

## Environment update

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


# BREACH — Build 003
Standalone desktop FPS training prototype. Replace the complete `fps` folder on your static website. No changes to the parent website or its backend are required. Serve over HTTP/HTTPS; Three.js 0.170.0 is loaded from jsDelivr. Hard refresh after deployment.

## Controls
WASD movement, Shift sprint, Space jump, C crouch/slide, mouse aim, LMB fire, RMB ADS, R reload, 1–4/Q/mouse wheel switch weapons, F inspect, hold Tab for scoreboard, Escape pause.

## Build 003
Standard pointer lock default, optional raw input, per-frame mouse accumulation with large-event rejection, independent first-person weapon rendering, explicit loadout selection, three bot difficulties, stationary target range, inspection and procedural reload animation, optional camera bob. Four weapon slots remain available. No online multiplayer.

## Testing
Static syntax and HTML references checked. Browser playtesting is still required: CDN dependency was unavailable in the build environment. Mouse behavior is device-dependent. Report whether standard or raw input is selected, browser, and which weapon slot is missing if either issue persists.

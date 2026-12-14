# RoadLab — Browser 3D Driving Game

An original, offline-first 3D driving sandbox that runs directly in a modern web browser on phones and computers.

## Project rules
- **Browser game, not a native app:** players open the website and play; no Godot, Unity or other game engine.
- **Real-time 3D:** rendered with the browser's built-in WebGL API.
- **Repository-only source:** HTML, CSS, JavaScript and original assets are maintained in this GitHub repository.
- **No external runtime dependencies:** no third-party JS libraries, CDNs, remote assets, external APIs or asset downloads.
- **No game server:** the current single-player game and physics run locally in the browser. Static website hosting is sufficient.
- **Original content:** no BeamNG.drive code, proprietary assets, models, maps or branding.

## Current browser prototype
- Procedural 3D environment, road, scenery and collision obstacles.
- Four original procedural 3D vehicle variants (coupe, rally, pickup and van) with correctly scaled body-mounted parts, separate cabin/glazing, front and rear bumpers, grille, lamps, mirrors, door handles, side trim, model-specific pickup bed / van windows / rally aero, four rotating tires and multi-spoke alloy-style wheel faces.
- Local driving simulation with acceleration, braking, steering, lateral grip and collision response.
- Responsive simulator-style HUD with speed bar, gear, RPM and vehicle condition.
- Mobile touch controls for steering, throttle, brake and handbrake; desktop WASD/arrow keys and spacebar.
- Chase, hood and distant camera modes, pause/resume and vehicle reset.
- Four original procedural vehicle presets: coupe, rally car, pickup and cargo van, each with different dimensions and handling parameters.
- Weather selector with clear, cloudy, rain, fog and night visual conditions. Rain currently changes grip response slightly; full tire/water simulation is not implemented.
- Garage selection panel with vehicle descriptions and quick vehicle switching.
- Four procedural environments: industrial road, dirt rally park, wide airfield runway and an open-world free-roam map with a procedural road grid, buildings and park. The playable ground boundary is 11,160 × 11,160 world units (18× the previous 620-unit map width).
- Four independent spring/damper suspension units with visible wheel travel, front-wheel steering, animated wheel rotation and body pitch/roll response. This is an arcade approximation, not a full rigid-body tire solver.
- Original vehicle details including bumpers, headlights, tail lamps and steering front wheels.
- No install or account required.

Vehicle geometry is original procedural low-poly art with distinct silhouettes and separate modeled details, not photorealistic scanned or manufacturer-grade models. This is an early prototype, not a finished vehicle simulator. Vehicle dynamics and damage are simplified; there is no soft-body deformation, advanced tire contact solver, sound, traffic or multiplayer yet. Browser/device testing is still required. The interface uses an original motorsport-simulator layout and does not reproduce BeamNG.drive's proprietary UI assets.

## Run locally
Open `index.html` in a modern browser with WebGL enabled. For publishing, serve the repository's static files as a website. No backend or game server is needed.

## Files
- `index.html` — game page and HUD.
- `style.css` — responsive layout and touch controls.
- `game.js` — WebGL renderer, 3D scene, vehicle simulation and input.
- `PROJECT_RULES.md` — non-negotiable development constraints.

## Roadmap
1. Test and tune WebGL rendering and handling on real phones.
2. Improve suspension, tire forces and vehicle dynamics.
3. Add more convincing procedural damage and detachable components.
4. Add original vehicles, tracks, ramps and free-drive areas.
5. Optimize performance and browser compatibility.

# WILDWOOD — playable browser prototype

A procedural 3D woodland exploration prototype built with Three.js + Vite. It is a playable vertical slice, not yet the complete production-scale open world.

## Requirements
- Node.js 20.19+ or 22.12+
- npm
- Modern desktop or mobile browser with WebGL enabled

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (normally `http://localhost:5173`).

## Build and preview
```bash
npm run build
npm run preview
```
The production site is written to `dist/`. Deploy that directory using Vercel (Framework Preset: Vite; Build Command: `npm run build`; Output Directory: `dist`) or any static host.

## Controls
### Desktop
- W/A/S/D or arrow keys: move
- Shift: sprint
- Space: jump
- E: interact
- I: inventory
- M: map
- J: journal
- Escape: pause / close overlay
- Drag mouse: orbit camera
- Mouse wheel: zoom camera

### Touch
- Left virtual joystick: move
- Drag the scene: rotate camera
- ↑: jump
- RUN: sprint
- USE: interact
- Bottom navigation: map, bag, journal, settings

## Prototype features
- Procedurally generated forest, rocks, grass, path, pond, cabin and a placeholder horse
- Third-person movement, jump, sprint and basic obstacle collision
- Camera follow, orbit, zoom and raycast obstruction avoidance
- Cabin and horse interaction
- Discovery objectives, inventory, berries, hunger, thirst, stamina and health
- Day/night lighting cycle, fog and rain particle preset
- Responsive HUD and touch controls
- Local browser save using `localStorage`

## Known prototype limits
- The horse is a code-built placeholder, not a production rigged animal. Mounting currently toggles a simplified riding state.
- Character collision is a lightweight circular obstacle check. Production must replace this with Rapier capsule physics and authored colliders.
- Cabin interaction is a safe-rest interaction; the cabin is represented by geometry and a simple door pivot, not a full enterable multi-room interior.
- The map is a stylized field-guide panel, not a fully streamed world map.
- Audio, full quests, crafting, full wildlife AI, seasons, multiplayer and massive region streaming are specified in `GAME_SPEC.md` but are not implemented in this first slice.
- Current environment is one compact region with landmark markers. The other regions are production expansion targets.

## Asset policy
The initial playable prototype uses original code-generated geometry and materials. No third-party character, horse, vegetation or environment model files are bundled. Before adding external assets, record exact creator, asset URL, license name/version, required attribution and any redistribution restrictions in `public/credits/ASSET_LICENSES.md`.

## Performance notes
The prototype caps device pixel ratio, uses simple geometry and keeps the active scene compact. Production should add instancing, LOD, chunk streaming, compressed KTX2 textures, meshopt/Draco glTF compression, adaptive shadows and quality presets.

## License
Prototype source code: MIT. Third-party asset licenses, if added later, remain separate and must be followed individually.

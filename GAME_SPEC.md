# WILDWOOD — Complete Game Specification & Production Plan

## 1. Product definition
**Genre:** Cinematic open-world exploration + survival + mission adventure  
**Platforms:** Desktop browser and mobile browser (responsive controls and adaptive quality)  
**Rendering:** Realistic cinematic 3D  
**World:** Multiple large connected regions, streamed in chunks  
**Target experience:** Quiet wilderness discovery with meaningful survival systems, animal companionship, exploration rewards and optional guided missions.

The included prototype is a playable vertical slice demonstrating the core loop. This document defines the production game; items marked "planned" are not claimed to be implemented in the prototype.

## 2. Core loop
1. Explore a region and discover landmarks.
2. Collect wood, stone, berries, herbs and clean water.
3. Monitor health, stamina, hunger, thirst and temperature.
4. Return to shelter, craft tools or prepare food.
5. Complete main and side missions.
6. Unlock paths, cabins, stables and new regions.
7. Improve equipment, horse care and shelter.
8. Save progress and continue exploring.

## 3. World and region design
Use a connected world divided into streaming regions. Each region has a biome profile, terrain heightfield, vegetation palette, ambient audio, wildlife spawn table, points of interest and weather modifiers.

### Region A — Cabin Valley (starting area)
Main cabin, stable, meadow, pine edge, creek, trailhead, woodpile, small pond. Intro/tutorial missions and safe rest point.

### Region B — Crystal Lake
Large freshwater lake, reed beds, fishing docks, wetland birds, small islands, river outlet, lakeside campsite. Water collection, fishing and boat/raft opportunities.

### Region C — Northern Pinewood
Dense evergreen forest, logging ruins, old ranger station, narrow trails, fallen trunks, fox/deer habitats and fog pockets. Navigation and tracking missions.

### Region D — Mossy Highlands
Rolling hills, cliffs, alpine meadows, lookout tower, mountain pass, wind exposure and cold-temperature pressure. Climbing routes and panoramic discoveries.

### Region E — Forgotten Village
Abandoned settlement, ruined chapel, old mill, homes, cellar entrances, letters and environmental storytelling. Multi-stage investigation missions.

### Region F — Waterfall Gorge
River canyon, waterfall basin, bridges, caves, wet rock surfaces and rare plants. Traversal and collection challenges.

### Region G — Darkwood
Dense old-growth forest, low visibility, rare nocturnal wildlife, old stone structures and difficult navigation. Optional higher-risk exploration.

### Region H — Snowline
Snowy highlands, frozen lake, winter cabin, pine drifts and blizzards. Cold survival, tracks and seasonal routes.

### World scale strategy
Do not load one enormous scene. Use region manifests and 128–256m world chunks. Keep nearby chunks at full detail, neighboring chunks at medium LOD, distant regions represented by low-poly silhouettes/skyline. Stream collision data before enabling player movement into a chunk. Use deterministic seeds so procedural placement is stable between visits.

## 4. Player and character
### Movement states
Idle, walk, jog, sprint, crouch, jump, fall, land, swim, climb, interact, carry, sit, sleep, mount, dismount, horse-riding walk/trot/gallop.

### Character controls
Desktop:
- WASD / arrows: move
- Mouse drag: camera orbit
- Mouse wheel: zoom
- Shift: sprint
- Space: jump
- Ctrl: crouch
- E: interact
- F: mount/dismount
- I: inventory
- M: map
- J: journal
- Tab: quick wheel
- Esc: pause

Mobile:
- Left virtual joystick: move
- Right-side drag zone: camera orbit
- Contextual jump, sprint, crouch and interact buttons
- Tap HUD icons for map, inventory and journal
- Optional gyroscope camera mode
- Adjustable button size and left/right handed layout

### Animation requirements
Use a retargeted humanoid rig with locomotion blend tree. Blend idle/walk/run based on velocity; turn-in-place; footstep timing; jump/fall/land; slopes; interaction clips; upper-body item actions. Root motion should be used selectively; gameplay locomotion remains physics-driven.

## 5. Horse and animal systems
### Horse
Rigged quadruped with walk, trot, canter, gallop, stop, rear, turn, idle, graze, drink, mount and dismount clips. Use a horse-specific movement controller with acceleration, braking, turn radius, gait speed, stamina and obstacle response. Mounting uses a validated interaction zone and animation alignment. Horse follows player when commanded, returns to stable and can be named, fed, brushed and rested.

### Wildlife AI
Use finite state machines / utility behavior:
- Idle / graze / drink
- Wander within habitat bounds
- Detect player by distance, view cone and noise
- Alert / flee / hide
- Return to habitat
- Night/day activity modifiers
- Species-specific locomotion and animation

Animals are ambient wildlife, not combat targets in the base design. Avoid trapping them inside terrain or static obstacles by using navigation waypoints and steering.

## 6. Survival systems
Vitals:
- Health: damage and recovery; no unnecessary death spiral.
- Stamina: sprint, jump, climb and swim; recovers at rest.
- Hunger: decays slowly; food restores it.
- Thirst: decays faster; safe water restores it.
- Temperature: driven by biome, time, rain, wind and clothing.
- Fatigue: long travel reduces efficiency; sleep restores energy.
- Wetness: rain/water exposure; shelter/fire/clothing dries player.

Survival difficulty presets: Story (gentle), Explorer (balanced), Wilderness (challenging). Always communicate causes of damage or debuffs. Keep exploration accessible.

## 7. Inventory, crafting and economy
Inventory categories: resources, food, tools, quest items, documents, clothing and horse supplies. Stackable items have max stack sizes and weight. Equipment slots: hand tool, backpack, outfit, boots, outerwear and horse tack.

Crafting examples:
- Campfire: sticks + stones
- Storage crate: timber + rope
- Simple shelter: timber + cloth
- Torch/lantern: wood + fuel + container
- Fishing rod: branch + line + hook
- Cabin repair: timber + nails + stone

Crafting requires proximity to a suitable station for advanced recipes. Use recipe data in JSON, not hard-coded UI branches.

## 8. Mission and discovery framework
Mission types:
- Main story chapters
- Region discovery
- Collection
- Tracking
- Shelter repair
- Horse care
- Photography
- Navigation / waypoint
- Timed trail challenges (optional)

Mission data fields: id, title, summary, regionId, prerequisites, objectives, rewards, marker, state, optional flag. Objectives are typed (reach, collect, interact, photograph, feed, craft, survive). Save objective progress independently of UI.

## 9. Cabin, buildings and interaction
Cabin rooms: porch, living room, kitchen, bedroom, storage, loft and utility room. Each room uses modular wall/floor/roof pieces with door/window sockets. Use authored collision meshes separate from visual meshes. Doors use hinge pivots, interaction prompts and open/closed collider state. Furniture supports inspect, storage, sleep, cooking, lighting and customization.

Other building archetypes: ranger station, stable, abandoned cottage, bridge, watchtower, cave entrance, campsite, mill and ruined village. Build a modular kit with consistent scale and texel density.

## 10. Weather, time and seasons
Continuous 24-hour time. Drive sun direction, sky color, exposure, ambient intensity, shadow length, cabin emissive lights and animal schedule from normalized time.

Weather states: clear, overcast, drizzle, rain, storm, mist, snow and blizzard. Use transition curves, not abrupt toggles. Rain uses GPU-friendly particles, wetness shader parameter, puddle decals and audio layers. Snow uses particles plus region surface blend. Wind drives tree/grass shader sway and particle direction. Lightning uses brief exposure/lightning events with thunder delay.

Seasons: spring bloom, summer lush growth, autumn foliage and winter snow. Season state changes foliage palettes, ground material blend, daylight duration, animal behavior and resource availability.

## 11. Physics, collisions and camera
Production recommendation: Rapier WASM physics via `@react-three/rapier` with Three.js / React Three Fiber.

Player:
- Kinematic rigid body with capsule collider.
- Fixed timestep physics.
- Ground probe and slope limit.
- Step offset and coyote-time jump.
- Separate interaction raycast.
- Collision groups for player, terrain, props, animals and triggers.
- Movement velocity projected onto ground normal.

World:
- Heightfield collider per terrain chunk.
- Simplified convex/cuboid colliders for buildings and large rocks.
- Tree trunks use capsules/cylinders; foliage is non-colliding.
- Avoid mesh colliders for every leaf/grass object.
- Doors use hinge joints or controlled kinematic bodies.
- Horse has its own capsule/compound collider; no foot-by-foot physics.

Camera:
- Third-person spring arm / follow camera.
- Raycast or shape cast from target to desired camera point.
- Pull camera forward on obstruction; ease back after clearance.
- Player head/upper body fade when camera is close.
- Never allow camera to cross cabin walls.
- First-person optional with separate camera collision.
- Mobile pinch zoom and drag orbit.
- Adjustable FOV, sensitivity and inversion.

## 12. Rendering and performance
Targets: 60 FPS desktop on midrange hardware; 30 FPS mobile baseline with quality scaling. These are targets, not guarantees across devices.

Required:
- InstancedMesh for repeated vegetation, stones and flowers.
- LOD groups / impostors for trees.
- Frustum culling and spatial chunk visibility.
- Chunk-based streaming and disposal.
- KTX2/Basis texture compression.
- GLB/glTF assets with meshopt or Draco where suitable.
- Shadow distance and cascade tuning.
- Limit dynamic shadow casters.
- GPU particle effects for rain/snow.
- Avoid excessive transparent foliage overdraw.
- Reuse geometries/materials.
- Adaptive DPR and quality presets.
- Performance telemetry: FPS, frame time, draw calls, triangles, memory estimates.
- Mobile thermal/performance fallback.

## 13. UI/UX
Main menu: New Journey, Continue, World Atlas, Settings, Credits.
In-game HUD: health, stamina, hunger, thirst, temperature, compass, clock, weather, current objective and contextual interaction.
Panels: map, inventory, journal, crafting, bestiary, settings and save slots.
Accessibility: scalable UI, subtitles, remappable keys, color-safe vital states, reduced camera shake, motion sensitivity, optional aim/camera assist and high-contrast prompts.

## 14. Technical architecture
Recommended stack:
- TypeScript + Vite
- Three.js renderer and glTF loader
- React + React Three Fiber for UI/scene composition if the team prefers declarative scene components; plain Three.js is also valid
- `@react-three/rapier` / Rapier for physics
- Zustand for state
- Howler.js for spatial/ambient audio orchestration
- IndexedDB for local save slots and asset metadata
- Service worker for offline shell caching (large world assets remain cache-policy controlled)

Keep gameplay simulation independent of React UI. Use systems with explicit update(dt), events and data definitions.

## 15. Full production folder architecture
```text
wildwood/
├── public/
│   ├── assets/
│   │   ├── characters/{player,horse,wildlife}/
│   │   ├── environment/{trees,rocks,grass,flowers,water}/
│   │   ├── buildings/{cabin,stable,village,ruins}/
│   │   ├── animations/
│   │   ├── audio/{ambience,foley,music,ui}/
│   │   ├── textures/{terrain,wood,stone,foliage}/
│   │   └── worlds/{regions,chunks}/
│   ├── data/{items,recipes,quests,regions,wildlife}/
│   └── credits/ASSET_LICENSES.md
├── src/
│   ├── app/{App,Router,LoadingScreen}.tsx
│   ├── game/
│   │   ├── engine/{GameLoop,SceneManager,AssetManager,EventBus}.ts
│   │   ├── world/{WorldManager,RegionManager,ChunkStreamer,WorldSeed}.ts
│   │   ├── terrain/{Heightfield,TerrainMaterial,NavSurface}.ts
│   │   ├── environment/{ForestSpawner,VegetationInstances,Water,Weather,Seasons,DayNight}.ts
│   │   ├── buildings/{BuildingKit,Cabin,Door,Interior,Interactable}.ts
│   │   ├── physics/{PhysicsWorld,CollisionLayers,CharacterController,CameraCollision}.ts
│   │   ├── wildlife/{AnimalController,AnimalAI,HabitatSpawner}.ts
│   │   └── audio/{AudioManager,Ambience,Footsteps}.ts
│   ├── player/{PlayerController,PlayerAnimation,InputMap,CameraRig}.ts
│   ├── horse/{HorseController,HorseAI,HorseAnimation,MountSystem}.ts
│   ├── systems/
│   │   ├── survival/{Vitals,Temperature,FoodWater}.ts
│   │   ├── inventory/{Inventory,ItemRegistry,Equipment}.ts
│   │   ├── crafting/{CraftingSystem,RecipeRegistry}.ts
│   │   ├── missions/{QuestManager,ObjectiveEvaluators}.ts
│   │   ├── discovery/{DiscoveryManager,Bestiary}.ts
│   │   └── persistence/{SaveManager,SaveSchema,Migration}.ts
│   ├── ui/{hud,menus,map,inventory,journal,settings,accessibility}/
│   ├── state/{gameStore,settingsStore,saveStore}.ts
│   ├── data/
│   ├── utils/
│   └── main.tsx
├── tests/{unit,integration,playwright}/
├── docs/
├── package.json
├── vite.config.ts
└── README.md
```

## 16. Asset sourcing and legal compliance
Preferred sources:
- Poly Haven: CC0 environment assets, HDRIs, textures and models. CC0 allows broad reuse; attribution appreciated but not required.
- Kenney: inspect the license file attached to each pack; many packs use permissive CC0 terms.
- Quaternius: inspect the exact pack license and permitted use before bundling.
- Sketchfab: use downloadable assets only after checking the individual license. CC-BY assets require creator/source attribution and license information. Do not assume "downloadable" means unrestricted.
- Mixamo: use only within Adobe's applicable terms; do not redistribute raw source assets as a standalone asset library.
- Blender: create original cabin modules, collision proxies, LODs and custom hero assets.

For every external asset, record: asset name, creator, source URL, license identifier/version, required attribution text, modification status, download date, and whether redistribution in a web build is allowed. Do not ship any model whose license is unclear. Character and horse assets should be rigged GLB/GLTF files with documented animation clips and web redistribution permission.

## 17. Save and deployment
Prototype uses localStorage. Production should use IndexedDB with versioned save schema, transactional writes, autosave checkpoints and export/import backup. Cloud sync and accounts are optional backend features, not required for static hosting.

Build:
```bash
npm install
npm run build
npm run preview
```
Deploy `dist/` to Vercel or another static host. Vercel settings: Framework Vite, Build `npm run build`, Output `dist`. Configure SPA fallback only if adding client-side routes. Serve GLB, KTX2, WASM and audio with correct MIME types and cache headers. Test production build on desktop and mobile.

## 18. Milestones and acceptance criteria
### Milestone 1 — playable vertical slice
Character moves, camera does not clip through obstacles, one cabin is interactable, one horse can be mounted, one region loads, HUD updates, save/load works, mobile joystick functions.

### Milestone 2 — world systems
Chunk streaming, terrain collision, instanced forest, day/night, weather transitions, audio zones and wildlife behavior.

### Milestone 3 — survival and missions
Vitals, inventory, gathering, crafting, quest objectives, rewards, map markers and journal.

### Milestone 4 — content expansion
Additional regions, modular buildings, rigged horse, wildlife, seasonal materials and environmental storytelling.

### Milestone 5 — polish and release
Accessibility, performance profiles, asset credits, cross-browser testing, crash recovery, production hosting and QA.

### Definition of done
No nonfunctional visible buttons; no missing assets; stable save/load; no player fall-through; camera obstruction handling; keyboard and touch input; responsive UI; documented third-party licenses; production build passes; performance tested on target devices.

## 19. Scope honesty
The included prototype is a working foundation, not a finished AAA game. It has procedural geometry and simplified movement/collision. Full-scale multiple massive regions, realistic rigged character/horse animation, advanced Rapier simulation, interiors, animal AI, crafting, complete audio and production streaming require subsequent development and properly licensed assets.

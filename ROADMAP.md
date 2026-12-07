# Crystal Run — Browser Development Roadmap

Status: playable browser implementation complete; first-time-player validation, device testing, and public deployment remain.

Implementation decisions: TypeScript + Vite, native WebGL2, synthesized Web Audio, procedural geometry, desktop keyboard and touch controls. No runtime third-party dependencies. See [README.md](./README.md) for commands and deployment instructions.

Checked items indicate implemented functionality verified through build checks, simulation tests, browser automation, or visual inspection. Human playtest exit criteria are still pending. No public host has been selected.

Design reference: [GAME_DESIGN.md](./GAME_DESIGN.md).

## Objective and constraints

Build a polished, self-contained 3D browser game that can be published to static hosting. Preserve the brief's 3–5 minute slice: one compact island, five areas, five crystals, three lives, and a central portal that transforms as crystals are collected.

Use browser APIs directly, without third-party game engines or game frameworks. The planned stack is:

- TypeScript for game logic.
- WebGL2 for low-poly 3D rendering.
- HTML/CSS for menus and HUD.
- Web Audio API for sound.
- A development server and build tooling for compilation, bundling, and minification. These are development dependencies, not game engines.
- Static hosting with HTTPS; no backend or account system is required.

We will own the renderer, scene representation, collision, animation, and game loop. Keep these systems limited to what this slice needs.

## Decisions to settle during setup

- [x] Confirm desktop-only launch or desktop plus touch controls.
- [ ] Define supported browsers, minimum test hardware, and performance target.
- [ ] Select development/build tooling and a static hosting destination.
- [x] Confirm the asset approach: procedural geometry first, with custom meshes and local audio added as needed.

## Phase 1 — Web project foundation

- [x] Create a static web application with TypeScript compilation, a local development server, and a production build.
- [x] Add a canvas that resizes cleanly for the supported screen sizes.
- [x] Add a loading screen and clear startup/error handling, including unavailable WebGL2.
- [ ] Establish a repeatable build process and version control workflow.
- [x] Verify that the production output can be served as static files.

Suggested source structure:

```text
index.html
src/
  main.ts
  render/
  game/
  world/
  ui/
assets/
public/
```

**Exit criterion:** a blank WebGL2 canvas runs in the browser from a production build.

## Phase 2 — Minimal WebGL renderer

- [x] Implement mesh buffers, indexed triangles, transforms, and camera matrices.
- [x] Configure a fixed isometric camera, starting with orthographic projection.
- [x] Support vertex colors and simple material colors.
- [x] Add directional lighting, ambient lighting, and restrained fog.
- [x] Support transparent water, crystal effects, and portal effects with appropriate depth handling.
- [x] Add a stylized grounding shadow beneath the player.
- [x] Create procedural boxes/flat surfaces, cylinders, cones/spikes, crystals, spheres, and an arch assembled from masonry. The slice uses flat landing surfaces; ramps are unnecessary.
- [x] Measure rendering performance; add culling only where needed.

Start with solid-color geometry and one light. Avoid adding a general-purpose model importer before gameplay is proven.

**Exit criterion:** a low-poly island test scene renders at a stable frame rate with a readable fixed isometric view.

## Phase 3 — Player movement and camera readability

- [x] Support WASD/arrow-key movement and Space to jump.
- [x] Map movement to the screen using the camera orientation; normalize diagonal movement.
- [x] Align forward/backward input to nearby causeways and return bridges so one arrow follows each route without zigzag corrections. Preserve sideways movement, manual jumping, and free movement in the clearing. Verified all five challenges with single-arrow movement at multiple trap timings.
- [x] Implement acceleration, deceleration, and a predictable jump arc.
- [x] Add coyote time and jump input buffering.
- [x] Implement ground checks, collision, water/fall detection, and safe respawning.
- [x] Add shared solid-scenery geometry, rotated-box and rounded-footprint collision, edge sliding, jump clearance, landing support, and ceiling contact. Keep the portal opening passable and its masonry solid.
- [x] Add landing feedback and a persistent grounding shadow.
- [x] Keep camera rotation fixed and validate framing against the design brief; use bounded following only if playtesting requires it.
- [x] Centralize movement and camera tuning values.
- [x] Build the two forgiving gaps in a greybox Arrival Gardens.
- [x] Add touch movement and jump controls if mobile is included in launch scope.

**Exit criterion:** a new player can cross Arrival Gardens reliably, with readable takeoff and landing positions.

## Phase 4 — Game state and complete run loop

- [x] Separate simulation and game rules from rendering.
- [x] Establish frame-rate-independent simulation and safe handling of long frame delays.
- [x] Define playing, respawning, escaping, won, and lost states.
- [x] Track player state, three lives, collected crystal IDs, challenge checkpoint, portal level, opened shortcuts, and elapsed time.
- [x] Implement collection, damage, recovery, escape, game over, and retry.
- [x] Preserve collected crystals and shortcuts after damage within a run.
- [x] Reset all run state on retry.
- [x] Activate escape after five crystals; require entering the portal to win.
- [x] Define tab visibility/focus behavior so returning to the game does not cause surprise damage or a simulation jump.
- [x] Keep runs in memory; use local storage only for optional settings such as audio volume.

**Exit criterion:** a temporary level supports collecting five placeholder crystals, losing lives, activating the portal, winning, losing, and cleanly retrying.

## Phase 5 — Reusable gameplay objects

- [x] Implement crystals and non-blocking pickup effects with duplicate-collection protection.
- [x] Implement spikes and steam vents using a shared trap state machine.
- [x] Keep warning visuals, warning sounds, and damage synchronized with trap states.
- [x] Add gaps, water, challenge entrances, and safe checkpoint positions.
- [x] Add bridges or gates for shortcuts where retracing a challenge would be repetitive.
- [x] Implement portal sockets and all progression stages from zero to five crystals.
- [x] Guarantee one life lost per mistake and brief protection after respawning.
- [x] Define deterministic handling for simultaneous collection and damage.

Trap cycle:

```text
safe → warning → active → safe
```

**Exit criterion:** each object works independently in a test scene, with predictable hazards and reliable recovery.

## Phase 6 — Complete island and challenges

- [x] Build one connected island around the central portal.
- [x] Make all five areas and crystals accessible from the start.
- [x] Establish a welcoming path toward the easiest crystal and clear sightlines to several destinations.
- [x] Keep collision geometry separate from decorative geometry where useful.
- [x] Provide safe observation points, waiting spaces, and sensible checkpoints when approaching areas from different directions.
- [x] Add shortcuts and safe return routes to the portal.
- [x] Validate crystal collection in different orders.
- [ ] Tune successful runs toward 3–5 minutes.

| Area | Challenge | Visual identity |
| --- | --- | --- |
| Arrival Gardens | Two forgiving gaps | Green grass, pale ruins, flowers |
| Spike Courtyard | Short timed spike crossing | Sandstone and amber accents |
| Tidal Steps | Three readable jumps | Turquoise shallows and stepping stones |
| Ember Shrine | Two alternating steam vents | Dark stone and orange light |
| Portal Terrace | One jump plus a familiar timed hazard | Violet plants and crystal fragments |

**Exit criterion:** the complete greybox island is playable from start to escape, with any crystal order and no unnecessary backtracking.

## Phase 7 — Visual identity and animation

- [x] Create a readable explorer silhouette and lively run cycle.
- [x] Polish jumping, landing, damage, and recovery feedback.
- [x] Add a detailed procedural explorer with wide hat, teal scarf, satchel and boots; articulate idle/walk/jump/pickup poses and synthesize synchronized footsteps, jump effort, pickup cheers and fall/damage cries.
- [x] Establish shared pale stonework and vegetation shapes.
- [x] Weather the existing architecture with bevelled chipped blocks, masonry joints, broken ruin caps, pillar grooves, shallow paving courses and moss without changing gameplay geometry.
- [x] Add programmatic pointed leaf fans, layered green crowns, flared bark, hanging leaves and shrubs within existing vegetation footprints.
- [x] Distinguish areas through accent colors, scenery, and arrangement.
- [x] Dress the original island terraces with faceted coastal rock, layered ledges, moss, ground cover and shoreline foam while preserving the five routes and their collision geometry.
- [x] Add saturated water and strong separation between safe ground, gaps, and hazards.
- [x] Animate hovering crystals, pickup bursts, and energy trails to the portal.
- [x] Implement progressive symbol illumination, arch lighting, ring rotation, gathering energy, and the active portal surface.
- [x] Animate shortcut opening and the final escape.
- [x] Stage a 10.5-second ending: camera approach, an energy-wrapped walk through the portal, restored-island pullback, then victory. Lock movement and the completion timer during the sequence, retain either-side portal entry, and use a stationary camera with reduced motion.
- [x] Check visibility from the gameplay camera after adding scenery and effects.

Use procedural or lightweight custom mesh data initially. Keep tested collision shapes and traversal distances stable during the art pass.

**Exit criterion:** the island reads as a cohesive miniature world, each area is distinct, and every crystal visibly advances the portal.

## Phase 8 — Audio and interface

- [x] Initialize/resume audio after a player interaction.
- [x] Add a skippable 24-second opening using the live island, a portal approach, five shrine reveals, synthesized atmospheric music, and a fade into the menu. Include replay, Escape to skip, and reduced-motion handling; music is enabled by user interaction.
- [x] Add crystal chimes, spike rattles, steam warnings, damage feedback, and restrained ambience.
- [x] Introduce the portal hum at three crystals and build toward full activation.
- [x] Add a resonant activation sound and a celebratory final-return music cue.
- [x] Provide audio mute/volume controls.
- [x] Add three life icons and a crystal count out of five.
- [x] Add a brief opening movement/jump prompt.
- [x] Add completion time and lives remaining to the win screen.
- [x] Add a clear run-ended screen and immediate retry controls.
- [x] Ensure hazards and progress remain understandable with audio muted.

**Exit criterion:** UI and sound reinforce every important state without obscuring play or interrupting movement.

## Phase 9 — Browser testing and playtesting

- [ ] Test Chrome, Firefox, and Safari on the supported platforms.
- [x] Pass automated desktop checks in Chrome, Firefox, and WebKit; pass touch-layout checks in Chrome and WebKit. Actual Safari/iOS and physical-device checks remain pending.
- [x] Test keyboard controls and the touch layout if mobile is in scope.
- [x] Test resizing, device-pixel-ratio changes, tab switching, and focus loss.
- [ ] Test representative lower-performance hardware and profile the completed scene.
- [x] Add a development-only debug overlay for FPS, position, velocity, grounded state, area, and portal progress.
- [x] Verify buffered jumps, coyote time, and platform-edge behavior.
- [x] Verify overlapping hazards, damage during recovery, and collection near a damage event.
- [x] Verify duplicate pickups, inactive portal entry, final-life loss, and retry after both win and loss.
- [x] Verify refreshing starts a clean run.
- [ ] Observe first-time players without explaining the route.
- [ ] Record time to understand controls/objective, deaths by location/cause, time per area, and total completion time.
- [ ] Tune warning durations, gap distances, checkpoint positions, and camera framing from observations.
- [ ] Check that players notice portal progress and understand the final return.

**Exit criterion:** first-time players generally understand the game unaided, successful runs fit the intended duration, and repeated retries reset cleanly.

## Phase 10 — Static deployment

- [x] Produce a static distribution containing HTML, JavaScript, CSS, and local assets.
- [x] Add a single-file offline production export (`npm run export:single`) with embedded script, styles and favicon; verify isolated `file://` loading with networking disabled.
- [ ] Configure HTTPS and correct asset MIME types on the selected host.
- [ ] Verify asset paths work at the intended root or subdirectory URL.
- [ ] Use compressed delivery and cacheable, versioned assets where supported.
- [ ] Verify loading feedback on slower connections.
- [ ] Open the production URL and confirm rendering, asset loading, controls, and audio initialization.
- [ ] Complete a fresh run on the hosted build and verify retry.
- [x] Document local development, production build, and deployment commands.

Example production output; exact names depend on the build tooling:

```text
dist/
  index.html
  assets/
    game.[hash].js
    styles.[hash].css
    ...
```

**Exit criterion:** the hosted game loads from a shared URL and can be completed and restarted without a backend.

## Implementation order and scope control

Follow the phases in dependency order. Establish a plain but complete five-crystal loop before investing heavily in scenery, animation, or effects. Minimal functional HUD and feedback can be added earlier when needed for testing.

The main technical risk is the custom renderer. Prove geometry, lighting, camera framing, and performance early. Movement and collision are the next priority because every challenge depends on them.

Keep the design brief's exclusions: no combat, enemies, crafting, inventory, upgrades, healing, extra trap types, elaborate puzzles, additional islands, or timed final escape. If effort grows, reduce scenery variety and effect complexity while preserving responsive controls, readable hazards, reliable recovery, and portal progression.

Update checkboxes as work is verified. Record changes to implementation decisions here; keep gameplay design changes in GAME_DESIGN.md so both documents remain consistent.

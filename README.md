# Crystal Run

A small 3D island adventure for the browser. Find five crystals, restore the ancient portal, and step through it to escape. You have three lives. Crystals and opened return bridges survive a mistake; retry starts a fresh island.

Built with TypeScript, native WebGL2, HTML/CSS, and Web Audio. No game engine, rendering framework, physics library, runtime dependency, CDN, external font, account, or backend. Geometry, animation, effects, and sound are generated locally. Vite, TypeScript, tsx, and Playwright are development tools only.

## Run locally

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, normally http://127.0.0.1:5173.

On this workspace's machine, the system Node installation has a missing Homebrew library. The installed NVM Node 22 works:

```sh
export PATH="/Users/escuser/.nvm/versions/node/v22.22.3/bin:$PATH"
npm run dev
```

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move relative to the screen | WASD or arrow keys | Left movement pad |
| Jump | Space | Right jump button |
| Pause/resume | Escape or pause button | Pause button |
| Collect / escape | Walk into crystal / active portal | Same |

The musical-note button toggles sound. Volume is available in the pause/results panel. Switching tabs or losing window focus pauses play. The completion timer excludes pauses; there is no countdown.

The green Arrival Gardens are the suggested first destination. Observe the warning phase before crossing spikes or steam. A boardwalk opens alongside each completed challenge for a safe return to the portal.

Movement gently aligns to a nearby causeway or unlocked boardwalk when you press toward or away from its destination. Hold the arrow pointing most closely along the path to walk straight, including across jumps. Sideways input still lets you step off or change lanes; the central clearing keeps free screen-relative movement. Touch input uses the same assistance and preserves its analog speed.

## Build and host

```sh
npm run build
npm run preview
```

Publish the contents of `dist/` to any static HTTPS host. Build command: `npm ci && npm run build`. Output directory: `dist`. No environment variables or secrets are needed. Relative asset URLs support both a domain root and a subdirectory. Serve HTML as `text/html`, JavaScript as `text/javascript` or `application/javascript`, CSS as `text/css`, and SVG as `image/svg+xml`.

Enable gzip/Brotli on the host if available. Hashed files under `assets/` can use long immutable caching; keep `index.html` revalidated so releases take effect. The standard `dist/` build requires a web server. For direct offline opening, use the single-file export below.

## Single-file offline export

```sh
npm run export:single
```

The result is **`dist-single/index.html`**. Copy that one file anywhere and open it in a modern WebGL2-capable browser, including by double-clicking it. No server, installation, internet connection, or accompanying files are required to play. JavaScript, CSS, and the favicon are embedded; all graphics and audio are still generated locally by the same production game code. Cinematics, character sounds, controls, and gameplay are preserved. Click **Enable music** or **Begin adventure** to unlock browser audio as usual.

The normal hosted build remains available with `npm run build`. Re-run the export command after source changes. The exporter rejects unexpected extra output assets instead of silently producing an incomplete standalone file.

Run `npm run test:offline` to rebuild and check the export in Chrome, Firefox, and WebKit. These checks copy only `index.html` to a temporary directory, open it using `file://` with networking disabled, and verify rendering, controls, cinematics, audio initialization, pause/resume, and absence of external requests or development hooks. No development server is started.

No public deployment has been made: a hosting account/site destination has not been selected. Before release, complete a fresh run on the hosted URL and verify HTTPS, asset loading, sound after interaction, and retry.

## Verification

```sh
npm test
npm run build
npx playwright install firefox webkit
npm run test:browser
```

Browser tests use installed Google Chrome plus Playwright Firefox and WebKit. To use bundled Chromium instead of Chrome, run `npx playwright install chromium` and set `PW_CHANNEL=chromium`. Run just Chrome with `npm run test:browser -- --project=chrome`.

Simulation tests cover trap phases, fall recovery, invulnerability, crystal persistence, duplicate collection, portal gating, retry, coyote time, jump buffering, movement normalization, pausing, and actual traversal of all five challenges at multiple trap timings. Browser tests check rendering, input, state transitions, results, focus handling, and touch layout. Test-only state access is explicitly enabled by `?debug` on the development server and is excluded from production builds.

Verified on December 6, 2026: 16 simulation tests passed; 11 browser checks passed across installed Chrome, Playwright Firefox, and Playwright WebKit. Firefox's mobile-emulation case was skipped because that feature is unsupported by Playwright Firefox. Production compilation passed. The local production build was also checked separately for startup, asset errors, and absence of the debug hook.

After the path-alignment improvement: all 18 simulation tests, all 5 Chrome browser checks, and the production build passed. This includes traversing every challenge with a single directional arrow, keeping a straight line on return bridges, and preserving free movement and touch speed.

`?debug` also displays frame rate, draw calls, coordinates, velocity, grounded state, area, lives, and crystal count. The simulation uses a fixed 60 Hz step with capped catch-up; rendering uses `requestAnimationFrame`. Pixel density is capped at 1.7 to control fill cost. The target is 60 FPS on a recent desktop with hardware acceleration, but minimum hardware and real mobile performance remain to be measured.

Browser engine automation is not a substitute for testing actual Safari/iOS devices, lower-performance hardware, or first-time players. The 3–5 minute first-run pacing target remains a playtest goal, not a measured claim.

## Source map

| File | Responsibility |
| --- | --- |
| `src/main.ts` | Startup, fixed-step loop, UI, pause, browser lifecycle |
| `src/game/simulation.ts` | Movement, lives, collection, checkpoints, win/lose rules |
| `src/game/input.ts` | Keyboard and pointer-based touch controls |
| `src/game/audio.ts` | Synthesized cues, ambient notes, portal hum, settings |
| `src/render/renderer.ts` | WebGL2 shaders, indexed instancing, camera, primitive meshes |
| `src/world/island.ts` | Area layout, surfaces, traps, static scenery |
| `src/world/explorer.ts` | Procedural explorer details, articulated stride, jump tuck, idle breathing and pickup expression |
| `src/world/cinematic.ts` | Opening camera sequence and ending close-up/pullback |
| `src/game/ending.ts` | Shared 10.5-second ending timeline for crossing, disappearance and victory |
| `src/world/architecture.ts` | Render-only chipped masonry, stone courses, worn paving and moss; retains original collision layout |
| `src/world/vegetation.ts` | Procedural layered trees, hanging foliage, bark and leafy shrubs |
| `src/world/terrain-detail.ts` | Cosmetic fractured cliffs, recessed ledges, shoreline foam, moss and ground cover |
| `src/world/collision.ts` | Solid scenery footprints, edge sliding, landing support, ceiling contact |
| `src/world/scene.ts` | Player animation, portal stages, shortcuts, particles |
| `src/style.css` | Responsive HUD, onboarding, pause and result screens |

Movement tuning lives in `tuning` in `simulation.ts`. Area positions, gaps, and trap placement live in `island.ts`. Solid scenery is explicitly tagged in the shared geometry definitions: pillars, ruins, portal masonry, bushes, trees, rocks, decorative crystals, and opened bridge posts block the explorer. Oriented boxes and rounded footprints allow sliding around corners; jump height determines whether an obstacle can be cleared or landed on. Paving, shallow plinths, flowers, and visual effects remain non-blocking. The portal has separate frame colliders and a clear opening; escape requires entering that opening after collecting all five crystals.

See [GAME_DESIGN.md](./GAME_DESIGN.md) for the game brief and [ROADMAP.md](./ROADMAP.md) for completed implementation work and remaining validation.

Browser lifecycle references: [MDN requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) and [MDN Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices).

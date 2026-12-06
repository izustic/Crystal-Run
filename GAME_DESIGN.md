# Crystal Run — Game Design

## Purpose and scope

Crystal Run is a 3D low-poly adventure about an explorer trapped on a mysterious island of ancient ruins. Collecting five magical crystals gradually restores a central portal, which allows the explorer to escape.

This document defines a **polished visual slice with approximately 3–5 minutes of gameplay**, not a full game. The emphasis is on responsive movement, readable challenges, a cohesive miniature island, and the satisfying transformation of the portal.

The slice contains one compact island, five distinct areas, five crystals, three lives, simple movement and jumping, and a fixed isometric camera. This document is the design reference for the browser implementation. See [ROADMAP.md](./ROADMAP.md) for implementation progress and outstanding validation.

## Experience goals

- Make the objective understandable immediately: collect five crystals and escape through the portal.
- Make a small environment memorable through distinct scenery and clear traversal.
- Make every crystal feel rewarding through animation, light, and sound.
- Make hazards predictable and mistakes understandable.
- Give first-time players a good chance of finishing, with cleaner movement and faster completion providing replay value.

## Core gameplay loop

**Choose a nearby area → observe its obstacle → cross it → collect its crystal → watch the portal respond → continue.**

Each area contains one short traversal challenge and one crystal. The crystal is visible before the player begins the obstacle, making the destination and reward clear.

Crystals are collected on contact. Their energy automatically travels to the portal; there is no delivery step or inventory management. Where retracing a challenge would be repetitive, a small bridge or opened gate provides an easy exit.

Each area should take roughly 25–40 seconds. Allow approximately another minute for orientation, travel, and the final escape. These are pacing targets to validate during future playtesting.

## Player mechanics and camera

### Controls

- Directional movement.
- Jump.
- Automatic crystal collection on contact.
- Automatic escape when entering the fully activated portal.

Movement is relative to the screen in the central clearing. On a causeway or opened return bridge, directional input aimed along the route aligns with its length, so holding the nearest arrow walks straight without zigzag corrections. Sideways movement remains available, and jumping stays manual. The explorer moves at a consistent speed with quick acceleration and a predictable jump arc. There is no separate interaction action required for the core loop.

### Movement feel

- Responsive movement and a lively run cycle.
- Forgiving jump timing, including a brief allowance after stepping off an edge and for jump inputs made just before landing.
- Broad landing platforms and generous edge tolerance.
- A clear shadow directly beneath the explorer to help judge position during jumps.
- A crisp landing effect that reinforces contact with the ground.

### Camera and readability

Use a fixed isometric camera with no player-controlled rotation. Keep it steady during pickups and portal changes so the player retains their bearings.

Compose the island so the portal and several destinations are visible at once. Use low ruins and carefully positioned vegetation to avoid obscuring the explorer, hazards, or landing spots. Keep traversal mostly on one elevation, with shallow steps for visual interest. Avoid blind jumps and landings hidden behind architecture.

The exact framing and movement tuning remain implementation decisions to validate through playtesting.

## Environment and island layout

The central portal sits in a clearing surrounded by five compact areas, arranged in a loose loop with short routes back toward the center. All crystals are accessible from the start, and players can choose their direction. A welcoming starting path naturally leads toward the easiest crystal.

The five areas are corners of one cohesive island rather than separate levels. Reuse stonework and vegetation shapes while varying arrangement, color accents, and scenery. Avoid long stretches of empty terrain and unnecessary backtracking.

| Area | Visual identity | Traversal challenge |
| --- | --- | --- |
| Arrival Gardens | Green grass, pale ruins, and flowers | Two forgiving gaps introduce jumping. |
| Spike Courtyard | Sandstone tiles and amber accents | Time a crossing over a short spike strip. |
| Tidal Steps | Turquoise shallows and stepping stones | Make three clearly readable jumps. |
| Ember Shrine | Dark stone and warm orange light | Pass two alternating steam vents. |
| Portal Terrace | Violet plants and tall crystal fragments | Combine one jump with a familiar timed hazard. |

Portal Terrace is the culminating challenge in the suggested route, but it is not locked behind the other areas.

## Obstacles and fairness

Use only two active trap types: **spikes and steam vents**. Gaps and water provide an additional traversal challenge without adding another trap system.

Every active trap follows a readable cycle:

1. **Safe:** the player can cross.
2. **Warning:** animation and sound signal an upcoming activation.
3. **Active:** contact costs a life.

Spikes shake before rising. Steam vents hiss before releasing steam. Communicate danger through motion and sound as well as color.

Provide safe places to wait and observe. Keep patterns predictable and introduce hazards simply before combining a familiar hazard with a jump. The opening area should be especially forgiving. Difficulty should come from understanding timing and movement, not surprise damage or camera obstruction.

## Lives, damage, and recovery

- The player starts each run with three lives.
- Contact with an active trap costs one life.
- Falling into water costs one life.
- After a mistake, the explorer respawns at the entrance to the current challenge.
- Collected crystals and opened shortcuts remain saved for the current run.
- Brief protection after respawning prevents repeated damage during recovery.
- There is no healing or life replenishment in the slice.

## Portal progression

The portal is the visual and emotional centerpiece. Every crystal sends a bright energy trail toward it, accompanied by a brief pulse of light. Changes accumulate and remain visible throughout the run.

| Crystals collected | Portal response |
| --- | --- |
| 0 | The portal is inactive, with five empty crystal sockets. |
| 1 | The first socket lights and carved symbols awaken. |
| 2 | Light spreads across the stone arch. |
| 3 | An inner ring begins rotating and a soft hum emerges. |
| 4 | Energy gathers inside the opening. |
| 5 | The opening fills with shimmering light and a resonant activation sound plays. |

The five sockets communicate overall progress as the portal becomes increasingly rich in light, motion, and sound. Pickup feedback should not interrupt movement.

## Win and lose conditions

### Win

Collect all five crystals, return to the central clearing, and enter the activated portal. Collecting the fifth crystal enables escape but does not itself end the run.

The return journey uses safe paths and acts as a celebratory payoff. There is no final chase, countdown, or surprise lethal obstacle. A short escape animation leads to a simple completion screen with completion time and lives remaining.

### Lose

Losing the third life ends the run. Offer an immediate retry option. A retry resets the island and portal to their initial state, with three lives and no collected crystals.

## Art direction

Use a **low-poly diorama** aesthetic: chunky silhouettes, soft lighting, saturated water, pale ancient stone, and restrained glowing accents. The island should read as an inviting, mysterious miniature world from the chosen camera angle.

- Distinguish areas through color accents, scenery, and arrangement while maintaining a shared architectural language.
- Maintain strong contrast between walkable ground, gaps, and hazards.
- Keep structures low enough to preserve visibility.
- Use crystal and portal glow to draw attention to objectives and progress.
- Let the portal become the strongest visual focal point as the run approaches completion.

Prioritize a cohesive composition and polished repeated interactions over asset variety or environmental size.

## Animation and effects

Focus animation work on actions the player repeatedly sees and on the portal's transformation.

| Element | Animation or effect direction |
| --- | --- |
| Explorer movement | Lively, readable running that supports responsive controls. |
| Jump and landing | A clear jump arc, grounding shadow, and crisp landing effect. |
| Damage and recovery | A brief, readable hit response followed by a clear return to the safe challenge entrance. |
| Crystals | Gentle hovering before collection; a satisfying pickup effect and energy trail to the portal. |
| Spikes | Visible shaking warning, emergence, active hold, and retraction. |
| Steam vents | A readable warning followed by an unmistakable active steam release. |
| Shortcuts | A simple bridge-lowering or gate-opening motion where needed. |
| Portal | Progressive symbol illumination, spreading light, ring rotation, energy gathering, and a shimmering active surface. |
| Escape | A short animation confirming that the explorer has escaped. |

Keep effects brief and readable. They should reinforce movement, danger, and progress without concealing platforms or hazards.

## Audio direction

Audio should reinforce the island's atmosphere and make gameplay states understandable.

- Give crystal pickups a distinctive, satisfying chime.
- Use audible trap warnings: a rattle for spikes and a hiss for steam vents.
- Introduce a soft portal hum at the third crystal, then build its presence toward full activation.
- Mark the fifth crystal's portal activation with a resonant sound.
- Use a brief hit sound to support damage feedback.
- Keep environmental ambience restrained, with subtle differences between island areas.
- Let the music build during the final return to the portal, supporting a celebratory escape.

Trap warnings and pickup feedback should remain clear against ambience and music. Exact audio assets and mix levels are not yet specified.

## UI and onboarding

Keep the interface minimal:

- Three life icons.
- A crystal count out of five.
- A brief movement-and-jump prompt at the start that fades away.
- A simple completion screen showing completion time and lives remaining.
- A clear run-ended screen with an immediate retry option.

The inactive portal, five sockets, visible crystals, and welcoming first path provide environmental onboarding. Navigation relies on the island's composition and landmarks; the slice does not require a minimap or waypoint system.

There is no gameplay countdown. Completion time is a results metric rather than a failure condition.

## Scope exclusions

The visual slice does not include:

- Combat, enemies, or a boss.
- Crafting, inventory management, or upgrades.
- Sprint or stamina systems.
- A healing spring or other healing mechanic.
- Crystal Sense or a directional hint ability.
- Hidden journals, optional lore collectibles, or dialogue scenes.
- Elaborate puzzles or additional trap types.
- Multiple islands, large levels, or a campaign.
- A final chase or timed escape.

## Future validation priorities

During playtesting, evaluate whether:

- A new player understands the objective and controls immediately.
- A typical successful first run fits approximately 3–5 minutes.
- Isometric jumping feels predictable and landing positions remain clear.
- Each trap can be understood from a safe position before crossing.
- The three-life limit creates tension without making the slice overly punishing.
- Each of the five areas feels visually distinct within one cohesive island.
- Every crystal visibly advances the portal and feels worth collecting.
- The final return and escape provide a satisfying payoff.

Exact distances, jump parameters, trap timings, camera framing, and effect durations remain open for tuning. Additional features should only be considered if they directly improve these goals without expanding the slice's scope.

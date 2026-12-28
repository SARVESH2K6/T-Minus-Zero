# T Minus Zero

A 3D rocket adventure built with Three.js. Scoop glowing fuel, feed your rocket, then ride it above the clouds. Eject, glide onto floating islands and collect treasure to improve the next flight.

![T Minus Zero launch plaza](preview.png)

## Play

Download or clone the project and open **index.html** in a WebGL 2 browser. It is a complete offline build with the engine included. The game generates its models, textures, icons, music cues and sound effects in code. The preview above is a screenshot for this guide.

1. Hold **E** beside the orange cubes to fill your first 25-unit pack.
2. Walk forward with **W** into the green transfer ring. Wait for the rocket gauge to reach 100% for your first trip.
3. Press **E** to launch. Your starter rocket reaches about 140 m. Let it carry you toward Breezeway Bluff at 110 m.
4. Steer during descent. Press **E** beside the chest. The milestone and chest together earn enough gems for your first Basic capsule.
5. Open **F** to hatch a bot, **B** to upgrade, and **T** to return to your pad.

| Input | Action |
| --- | --- |
| WASD or arrows | Walk or steer in the air |
| Left drag / wheel | Orbit and zoom |
| E or click | Interact, hold to harvest |
| Space | Jump, eject during ascent, or toggle glider after ejection |
| B / F | Outfitters / FuelBots |
| T / R | Travel / rank skills |
| G / M / H | Crew / sound / flight manual |

Touch devices have a movement stick, contextual action button, and jump control. The flight manual includes a shadow toggle.

## Climbing the worlds

The four fuel fields become usable at equipment tiers 1, 2, 4 and 6. Any tank above 10% can launch. Higher fuel fractions increase peak altitude nonlinearly. Each of the eight rocket tiers has an ideal destination at its base full-tank range. You can eject early to revisit lower routes.

Land to unlock an island in Travel. Each chest refills after 15 minutes or a rank reset. Collect life orbs, try the springboards and moving platforms, or harvest the meteor field. Extra bot capacity, direct feed and the super glider come from island chests. Fuse three matching standard bots for a shiny bot with 2.5× power.

Reach a summit to enable Rank Up. This clears current equipment, wallets, travel discoveries, fuel and chest timers across all worlds. You keep earned skills, perks, gems, robots, life orbs, rank points and unlocked dimensions. Each dimension keeps its own equipment and wallet between visits.

| World | Access | Cash & price scale |
| --- | --- | --- |
| Terra Sky | Start here | 1× |
| Neon Zenith | Rank 2 and Terra Sky summit | 15× |
| Astral Void | Rank 5 and Neon Zenith summit | 250× |

Travel between unlocked worlds with T. Reach the Corona Temple in Astral Void for the Galactic Champion trophy and your completion time.

## Crew rooms

On Patch, press **G** to host or join with a six-character code. Patch handles connections and transfers hosting when the host leaves. Run `npm run build:patch` to produce `dist/index.html` for the Patch player. The regular build uses the local options below.

Each pilot has their own pad and progress. The host can start a synchronized countdown from the crew menu. Each participant must be on the launch island with fuel above 10%. The scoreboard shows each pilot’s current altitude.

- **Same browser** — Open the same HTML file in two to four tabs. Host with G, then enter the six characters in the other tabs. This relies on browser support for BroadcastChannel on local files.
- **Trusted local network** — On one computer with Node.js 20 or later, run `node room-server.cjs` or double-click **Play Co-op.cmd** on Windows. Everyone opens the network URL shown in that terminal and uses G to host or join. Keep the server and host tab open.
- **Hosting** — The bundled server serves index.html and a same-origin WebSocket relay. Static hosting alone supports solo play. Remote rooms require a running relay. Room codes are for friends on a trusted network. There is no account system, public lobby or authoritative anti-cheat service.

Saves use browser local storage at the current origin or file location. Changing browsers, paths or server addresses may select a different save. Same-browser guest tabs use a separate save slot to avoid overwriting the host. Keep the active game tab visible for smooth simulation.

## Development

Install dependencies with `npm install`. Run `npm run build` to bundle the ES modules and CSS into index.html and build the standalone room server. Run `npm test` for progression, flight, collision, inventory, save validation and room tests. Use `npm start` to serve a built game.

- `config/gameData.js` defines equipment, rewards, altitude scaling, world themes and island placement.
- `engine/world.js` and `engine/sky.js` build the plaza, challenges, sky and celestial scenery.
- `engine/player.js` handles motion, the six flight states and swept top-surface collision.
- `engine/rocket.js` controls launch curves, cash, fuel and camera motion.
- `engine/harvest.js`, `engine/fuelbots.js` and `engine/particles.js` control instanced fields, autonomous companions and pooled effects.
- `engine/progress.js` handles equipment, chests, rank resets and saved data.
- `engine/network.js` assigns pads and synchronizes poses and races.
- `ui/`, `template.html` and `main.js` contain the HUD, controls and client loop.

The game targets 60 FPS with adaptive resolution, a 50 ms simulation step limit, bounded flight coordinates and a fixed effects pool. Actual performance varies with hardware and browser. The bundles include third-party license notices.

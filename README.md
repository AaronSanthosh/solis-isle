# Solis Isle

Grow a floating garden with a capybara at your side. Ship your first turnips to the cloud café, build a greenhouse beside the falls, and light the island with lanterns at twilight.

[![Solis Isle gameplay trailer — a floating garden at sunrise](media/solis-isle.jpg)](media/solis-isle.mp4)

[Watch the gameplay trailer](media/solis-isle.mp4) · 29 seconds · 720p · Silent

## Play offline

Open `index.html` in a desktop browser and choose **Play**. Keep the folder together. The game draws its scenery and synthesizes its music locally. Sound starts with your first interaction.

Your island saves automatically when browser storage is available. Moving the folder, changing browsers, or switching to a hosted copy can start a separate island.

| Action | Control |
| --- | --- |
| Walk | WASD, arrows or click a tile |
| Gather, upgrade, activate the tree | Click the target |
| Plant turnips, corn or pumpkins | 7–9 or Farm, then click open grass |
| Water or harvest | Click a planted plot |
| Ship orders and see achievements | J or Island journal |
| Select a structure and place it | 1–6 or the dock, then click open ground |
| Demolish for a refund | X then click a building |
| Pet the capybara | Space |
| Pan and zoom | Drag, scroll or + / − |
| Preview the next time of day | T |
| Toggle sound | M |
| Cancel a tool or open the guide | Escape |
| Reset with confirmation | R |

## Your first expansion

1. Press **7** and click two open grass tiles to plant turnips. Click each dry plot again to water it for 2 Rainwater.
2. After 20 seconds of play, click the sparkling crops. Open the journal with **J** and choose **Ship order**.
3. Press **5** and place a flower arch for 14 Harmony. Press **Escape** to put the tool away, then click the ancient tree to expand into Terraced Grove.

The journal lists expansion costs and tracks nine achievements, each worth 3 permanent Harmony. Ponds automatically water nearby crops. A flower arch doubles the harvest within 2.5 tiles. Harvesting also returns your Bio-Seeds plus one extra.

Terraced Grove unlocks corn. Windspire Haven adds pumpkins and the airship. Complete six deliveries and reach 210 Harmony to restore the Grand Sky Sanctuary, then keep trading and building. Existing islands retain their tier and start with the corresponding number of orders completed.

Collect from sunflowers, wind ribbons, the spring and sky-berry bushes. Keep a greenhouse or berry bush near a pond for faster growth. Each building supports two upgrades. Demolishing returns half the materials spent, rounded down.

## Publish

Push the files with `index.html` at the repository root. In GitHub, open **Settings → Pages**, choose **Deploy from a branch**, select the published branch and **/ (root)**, then save. No package installation or build step is required.

## Code

Classic deferred scripts share the `window.SolisIsle` namespace. Game definitions live in `src/config.js`, gameplay and persistence in `src/engine/`, and Canvas and Web Audio in `src/render/`. The entry point is `src/main.js`.

Released under the MIT license. See `LICENSE`.

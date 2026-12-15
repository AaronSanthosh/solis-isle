<div align="center">

# Solis Isle

**A cozy floating-island garden, right in your browser.**

Grow a floating garden with a capybara at your side. Ship your first turnips to the cloud café, build a greenhouse beside the falls, and light the island with lanterns at twilight.

<img src="media/solis-isle.avif" alt="Solis Isle gameplay trailer" width="800" />

</div>

## Play

Open `index.html` in a desktop browser and choose **Play**. No install or build step needed. Keep the folder together: the game draws its scenery and synthesizes its music locally, and sound starts with your first interaction.

Your island saves automatically in browser storage. Moving the folder, changing browsers, or switching to a hosted copy starts a separate island.

## Controls

| Action | Control |
| --- | --- |
| Walk | WASD, arrows or click a tile |
| Gather, upgrade, activate the tree | Click the target |
| Plant turnips, corn or pumpkins | 7–9 or Farm, then click open grass |
| Water or harvest | Click a planted plot |
| Ship orders and see achievements | J or Island journal |
| Select a structure and place it | 1–6 or the dock, then click open ground |
| Demolish for a refund | X, then click a building |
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

## The island

| Tier | What it adds |
| --- | --- |
| Terraced Grove | Corn |
| Windspire Haven | Pumpkins and the airship |
| Grand Sky Sanctuary | Restored after six deliveries and 210 Harmony |

After the Sanctuary, keep trading and building. Existing islands keep their tier and start with the matching number of orders completed.

## Tips

- The journal lists expansion costs and tracks nine achievements, each worth 3 permanent Harmony.
- Ponds automatically water nearby crops.
- A flower arch doubles the harvest within 2.5 tiles.
- Harvesting returns your Bio-Seeds plus one extra.
- Collect from sunflowers, wind ribbons, the spring and sky-berry bushes.
- A greenhouse or berry bush near a pond grows faster.
- Each building supports two upgrades. Demolishing returns half the materials spent, rounded down.

## Stack

Plain HTML, CSS and JavaScript. Canvas for the scenery, Web Audio for the music. Classic deferred scripts share the `window.SolisIsle` namespace.

## Project layout

```
index.html            page and script order
style.css             menus, HUD and journal styles
src/main.js           entry point
src/config.js         game definitions
src/engine/           gameplay, input and saving
src/render/           Canvas drawing and Web Audio
media/                trailer and cover image
```

## License

[MIT](LICENSE)

# Hex Dice x Unciv: A New Skin for the Board

Hex Dice has always had a plain look: flat colored hexes and a menu of GIF sprite sets for the dice. This update adds a new option borrowed from another open-source project of ours: **[Unciv](https://github.com/yairm210/Unciv)**, the open-source Civilization V remake. Its art is a good fit for a hex tactics game, and a lot of it is under permissive licenses.

## Play it now

**[Play with the Unciv skin](https://hexdice.newsrss.org/?skin=unciv&players=2&preset=E_21)**

```
https://hexdice.newsrss.org/?skin=unciv&players=2&preset=E_21
```

That link turns on everything at once:

*   **Unciv terrain** on every hex, including plain grassland, and random Forest, Lake, Tower and Mountain tiles placed automatically.
*   **Unciv units** for every player, with no need to touch the Cosmetics dropdown.
*   **Per-player colors**, so two armies using the same sprites are still easy to tell apart.

Change `players`, `preset` or `version` in the URL as usual. For example `&players=4` gives a 4-player board and `&version=2` switches to Destiny Dice combat. The skin is a visual layer only, so the rules are unchanged.

## What we reused

| Hex Dice | Unciv asset |
|---|---|
| Plain | Plains |
| Forest | Forest |
| Lake | Lakes |
| Tower | Citadel |
| Mountain | Mountain |

| Die | Unit | Unciv sprite |
|---|---|---|
| 1 | Fencer | Swordsman |
| 2 | Archer | Archer |
| 3 | Hussar | Hussar |
| 4 | Knight | Knight |
| 5 | Tanker | Pikeman |
| 6 | Oracle | Great Prophet |

Terrain comes from the *Fantasy Hex* tileset and units from *AbsoluteUnits*. Both are pixel art, so the board is drawn with `image-rendering: pixelated` to keep the edges crisp.

## Telling players apart

The Unciv units are mostly gray and brown and carry no player color. Two armies would look identical. A CSS hue filter did not work for two reasons:

1.  A hex draws its terrain and its unit as two backgrounds of the same element, so a filter would tint the terrain as well.
2.  Hue rotation does almost nothing to near-gray pixels.

Instead we pre-render a tinted copy of each of the six sprites for every player color (blue, red, green, purple, yellow, plus a darkened one for black). The game picks the right file from the player's color.

## How it works

*   `?skin=unciv` sets a `terrainSkin` flag when the game starts.
*   `terrainSpriteUrl()` in `game.js` returns a local tile instead of the CDN terrain image when the flag is on.
*   With the flag on, new non-campaign games give every player the `unciv` sprite set and generate terrain.
*   The `unciv` set is also listed in the Cosmetics dropdown for anyone who wants Unciv units on the regular board.
*   Campaign mode is untouched.

## Credits

*   Terrain: *Fantasy Hex* tiles by CuddlyClover with Unciv contributors, **CC BY 4.0**.
*   Units: *AbsoluteUnits* by letstalkaboutdune, **CC BY 4.0**.

Full attribution is in `assets/sprites/unciv/CREDITS.md`. We skipped the HexaRealm tileset for now because its CC BY-SA 3.0 license would carry over to anything derived from it.

## What's next

*   Using the `-1` / `-2` unit frames for a simple idle animation.
*   A skin picker in the setup menu instead of a URL parameter.
*   Unciv's road, river and coast tiles for terrain with more variety.

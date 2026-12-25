# Fin's Ice Toss

Cornhole meets curling on a frozen Colorado lake: Mike pulls Fin out of the ice hole and tosses him toward a basket sitting in the center of three rings painted on the ice. Version 2 adds **Ice Challenge**, the default mode, where each round of 5 tosses gets harder.

**Play:** [flippinfinadventures.com/games/fins-ice-toss](https://flippinfinadventures.com/games/fins-ice-toss/) — or open `index.html` in any modern browser (desktop or phone). Listed on flippinfinadventures.com/games/ in the Just for Fun category.

## How to play

1. **Aim on the Launch Pad.** It is a 2D graph: **Power** runs along the bottom from Gentle (left) to Full Send (right), and **Height (Loft)** runs up the side from Low (bottom) to High (top). Press and drag the glowing puck with the mouse or a finger; Mike's launch arrow and the short dotted aim arc follow live.
2. **Let go to toss Fin!** Releasing anywhere on the pad launches immediately. Changed your mind mid-drag? Drag into the **Cancel** corner (bottom-left) and let go to back out without tossing. There is no numeric readout while aiming, so throws are played by feel. After Fin stops, tap the pad, press **Next Toss** (shown on the pad), or press Space to continue.
3. Fin scores where he **stops**:

| Where Fin stops | Points |
| --- | --- |
| Inside the basket (SWISH!) | 100 |
| Inner ring | 60 |
| Middle ring | 35 |
| Outer ring | 15 |
| Too short / way past | 0 |

High lobs drop steeply and barely slide, so they can drop straight into the basket. Low skimmers keep their speed and glide a long way across the ice. In v2 the ice is slicker, so those glides run about half again as far as before. Clip the basket rim and Fin bounces off with a DOINK; slide into the basket wall and he bumps off. Scoring throws in a row build a streak bonus (+5 per streak step, plus +10 on a swish during a streak). Every throw shows how far Fin stopped from the center, in feet and inches.

Fin reacts to every throw with a portrait, a speech bubble, and an on-ice quip.

## Ice Challenge (default)

Rounds of 5 tosses. Beat the **Round Goal** to advance to the next, harder round. Miss the goal and you can retry that round or start the challenge over.

| Round | Name | What changes | Goal |
| --- | --- | --- | --- |
| 1 | Warm-Up on the Ice | Classic Fin (2 lb) and calm wind. | 150 |
| 2 | Heavy Fish! | Hefty Fin (6 lb) and Lunker Fin (10 lb) join the regular 2 lb Fin. Heavier fish leave the hand slower, so the same basket needs more Power, and they land with a heavier thud. | 165 |
| 3 | Obstacles on the Ice! | Angle-forcing obstacles: an ice shanty or a drifted snowbank on the ice, an overhanging pine branch or an ice-fishing awning overhead, and snowbank + branch window combos. They block the favorite angle but always leave a clear path into the basket. Some tosses use Hefty Fin. | 175 |
| 4 | Wolf & Bear Bandits! | A gray wolf or a black bear prowls, then charges the bucket. Release while it is charging or guarding and it steals Fin (0 points). A swish while a bandit is out earns a **Bandit Dodge** bonus of +15. | 185 |
| 5+ | Full Mountain Mayhem! | Heavy fish, obstacles, wind, and bandits mixed fresh on each toss. From Round 7, Lunker Fin shows up more often. The goal rises by 7 each round, up to 250. | 192, then +7 per round |

## Other modes

- **Classic · 5 Toss** — 5 throws, gentle target-distance variety, aim preview dots for the first part of the arc.
- **Windy Lake** — 5 throws, changing wind gusts (flag + mph) and target distances, shorter aim preview.
- **Free Toss** — endless practice. Shows a small "Last toss" ghost dot on the Launch Pad (Classic and Windy Lake do not, so those are played by feel). A round picker lets you practice any Ice Challenge round (Round 1 Warm-Up through Round 5 Mayhem) or plain free practice.

After 5 throws, Classic and Windy Lake show a Round Summary with Total Score, Basket Swishes, Best Throw, Best Streak, and an Ice Angler Rank (Frozen Rookie, Ice Skimmer, Bucket Sniper, Lake Legend). Ice Challenge shows whether the Round Goal was cleared, the run total, the best round reached, and the best challenge score.

## Controls

- Mouse or touch: press and drag on the Launch Pad, release to toss. Release in the bottom-left Cancel corner to cancel. Between throws, tap the pad (or the Next Toss overlay) to continue.
- Keyboard: ↑ / ↓ Height, ← / → Power, Space / Enter to toss or continue.
- 🔊 button mutes sound.

## Saves

High Score, Best Streak, Total Swishes, Total Tosses, mute, last mode, Best Round, and Best Challenge Score are saved in `localStorage` under `fins_ice_toss_v1`. Saves from the earlier version still load.

## Files

- `index.html` — page structure
- `css/styles.css` — Flippin Fin Adventures styling
- `js/physics.js` — flight, rim bounce, basket, obstacle, fish-weight, and ice-slide physics (feet / seconds)
- `js/art.js` — original Canvas art, including Fin drawn to match Fin from Fin's Fly Box, plus the heavier fish, obstacles, wolf, and bear; `IceArt.loadImage(slot, url)` can swap in image art (slots: backdrop, mike, fin, basket)
- `js/audio.js` — procedural WebAudio sound effects; `IceAudio.loadSample(name, url)` swaps in recorded sounds
- `js/storage.js` — localStorage stats
- `js/game.js` — game flow, Ice Challenge rounds, 2D Launch Pad controls, camera, scoring, reactions
- `assets/preview.png` — 16:9 preview image (1280×720)
- `CREDITS.md` — asset credits

All art and sound are original and generated in code. No external scripts, fonts, trackers, or network requests. See `CREDITS.md`.

## Credits

Created by Flippin Fin Adventures. See `CREDITS.md`.

## License

Copyright (c) 2026 Flippin Fin Adventures — All Rights Reserved. See `LICENSE`.

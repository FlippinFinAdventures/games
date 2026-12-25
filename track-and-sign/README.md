# Track & Sign — Colorado Rockies Edition

Hike a Colorado Rockies trail, inspect wildlife tracks, scat, rubs & sign, and trail plants, and build your Tracking Skill Level.

**Status:** realistic visual + audio upgrade (local review build, not yet pushed). Photorealistic Colorado Rockies scenery, wildlife sighting photos, realistic track/scat/sign visuals, and real Public Domain / CC0 wildlife recordings.

## How to Play
- **Follow the Trail:** pick a target animal and follow its fresh sign through 3–4 branching junctions before daylight runs out. Brush away cover, read direction of travel, choose the Left/Center/Right fork, handle sudden Predator Alerts, and snap a Wildlife Camera Sighting at the end (real shutter click, then the animal's recorded call). Sightings are saved to the Wildlife Sightings Album.
- **Hands-on inspection:** drag to brush away snow, mud, pine needles, or trail dust, and drag the Field Ruler (inches/cm, rotate) over the realistic track image. The ruler scale matches real print size (image width = 12 in).
- **Trail Streak & Score:** consecutive correct IDs, forks, and safety calls build a streak multiplier and Trail Score; best streak and score are saved.
- **Trail Challenges:** 5 progressive runs — Trailhead Warmup (Tracks 101), Whose Scat Is That?, Predator Awareness, High Country Sign & Plants, and the timed Full Backcountry Run.
- **Free Trail Practice:** every species and sign type, with an optional Timed / Untimed toggle.
- **Inspect Sign:** tap a glowing hotspot on the trail (Mud Bank, Dusty Switchback, Aspen Trunk, Snowy Clearing, Creek Edge, Willow Thicket). Study the close-up photo, toggle the **Field Ruler** to see actual size in inches and cm, read the context clues, and pick from 4 choices. Feedback always explains the diagnostic clues.
- **Mike's Field Tips:** optional hint banner for beginners (toggle on the trail).
- **Pop-Up Field Questions:** after every 2 inspected signs, a situational backcountry question pops up. Use **Quick Field Quiz** on Home or the trail to try one anytime. Right or wrong, the game explains why the best answer is best; a first-time correct answer adds **+3%** Tracking Skill.
- **Tracking Skill Level:** always visible in the top bar. Low (0–39%), Med (40–74%), High (75–100%). +2% per newly mastered sign, +4% per completed challenge (60%+ accuracy), +3% per field question. Saved in `localStorage` (`ts_save_v1`).
- **Wildlife Field Guide:** Colorado Rockies pack, filterable by All, Tracks, Scat, Rubs & Sign, and Trail Plants.
- **Field Log:** skill level, challenges completed, field quiz accuracy, and species/sign mastery checklist.
- **Sound:** real recorded wildlife calls (Public Domain NPS / CC0). The animal calls right after you snap a sighting, and the bear or mountain lion calls when a Predator Alert fires. Every species card in the Field Guide and every unlocked Sightings Album card has a **Play Call** button. The 🌲 button plays or stops the subtle Rocky Mountain stream ambience; 🔊 mutes all sound. Synthesized cues remain as a fallback if a recording cannot play.

## Wildlife Covered
Black Bear, Mountain Lion, Rocky Mountain Elk, Mule Deer, Coyote, Moose, Red Fox, Snowshoe Hare, plus trail plants Wild Rose Hips (edible when positively identified) and Western Baneberry / Poison Hemlock (toxic — do not touch or eat).

## Modular Region Architecture & Photo Swap
Region data lives in `data/colorado-rockies.js` and registers into `window.TS_REGIONS["colorado-rockies"]`, so future region packs drop right in. Its `photos` catalog points to the realistic images in `assets/` (scenery, sightings, tracks, scat, sign, plants). If an entry is left empty, the built-in illustration is used as a fallback.

## Files
- `index.html` — app shell
- `css/styles.css` — Flippin Fin outdoor palette, mobile-first responsive layout
- `data/colorado-rockies.js` — species, plants, hotspots, challenges, field questions, photo catalog
- `js/art.js` — image renderer with illustration fallback
- `js/hunt.js` — Follow the Trail hunts, predator alerts, sightings album
- `js/inspectTools.js` — brush-away cover and draggable Field Ruler
- `js/trailRenderer.js` — interactive trail canvas with clickable hotspots
- `js/game.js` — game flow, skill level, pop-up questions, guide, log
- `js/audio.js` — recorded wildlife calls, shutter, ambience, with synthesized fallback
- `assets/` — realistic images and `assets/audio/` recordings
- `CREDITS.md` — license and source for every photo and audio clip
- `js/storage.js` — `localStorage` persistence (`ts_save_v1`)

## Credits
Created by **Flippin Fin Adventures**. Scenery and wildlife sighting photos are original AI-generated images (commercial rights). Track visuals are original renders on photographic ground, drawn to keep diagnostic features accurate. Scat and Rubs & Sign visuals are photorealistic original AI-generated images (commercial rights), except the black bear scat and the elk and moose sign, which are Public Domain photographs. Black bear scat, elk and moose sign, and the trail plant photos are Public Domain / CC0 photographs. Wildlife calls and ambience are Public Domain NPS or CC0 recordings. Full sources: [CREDITS.md](CREDITS.md). No external scripts or trackers. Field tips are attributed to the Fisch Family persona Mike.

Safety note: this is a practice trainer. Always follow local wildlife safety guidance and never eat a wild plant unless identified with 100% certainty.

## License
Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved. See [LICENSE](LICENSE).

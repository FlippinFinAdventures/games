# Knot Bench

Tie the right knot at camp, on the dock and out fishing, one clear step at a time.

**Play:** https://flippinfinadventures.com/games/knot-bench/

**Status:** v1.1, live (updated December 2026: redrawn diagrams and a step-by-step accuracy review of all 13 knots).

![Knot Bench](assets/preview.png)

## How to Play
- **Learn:** pick a knot and follow its numbered steps. Tap any underlined term for a quick definition. The **When & Where** panel shows where the knot is useful and when to skip it. Filter knots by Camp, Boat or Fishing.
- **Controls:** Back / Next, swipe the diagram, or use the arrow keys. Auto-play (▶), speeds from 0.5× to 2×, and a Mirror toggle for left-handed tyers. The working end is amber and the standing part is cream. Arrows show the direction of each move.
- **Rope Lingo:** six short lessons and a 10-question quiz. Tap the named part on the diagram.
- **Step Order:** put shuffled steps back in order with two misses or fewer.
- **Name That Knot:** identify finished knots by sight.
- **Pick the Knot:** situational field questions from the Fisch Family. They also pop up between rounds, and every answer comes with an explanation.
- **Skill Level:** Low (0–39%), Med (40–74%), High (75–100%). Per knot: Learned +2%, Ordered +2%, Named +1%. Each field question +2% (first correct answer). Passing Rope Lingo (7 of 10) +5%.
- **Progress:** saved on this device in `localStorage` (`knot_bench_v1`). Tap the Skill Level bar to see badges or reset. The menu has the glossary, sound and stream ambience.

## Knots
- **Bowline** (loop knot): The classic fixed loop. Holds under load and unties easily afterward.
- **Clove Hitch** (hitch): A quick, adjustable hitch around a rail or post for light, temporary jobs.
- **Two Half Hitches** (hitch): A simple, dependable way to tie a rope to a post, ring or tree for light jobs.
- **Round Turn & Two Half Hitches** (hitch): The go-to hitch for a loaded line. The round turn takes the strain.
- **Cleat Hitch** (hitch): The right way to make a dock line fast to a cleat.
- **Figure-Eight Stopper** (stopper knot): A bulky stopper that keeps a line from running through a hole.
- **Figure-Eight Follow-Through** (loop knot): A very secure fixed loop tied through a closed ring or around an anchor.
- **Sheet Bend** (bend): The best everyday knot for joining two ropes, even of different thickness.
- **Square (Reef) Knot** (binding knot): A flat knot for binding bundles. Never for joining critical lines.
- **Taut-Line Hitch** (friction hitch): An adjustable loop for tensioning guylines.
- **Trucker's Hitch** (hitch): A rope pulley that lets you cinch a line really tight.
- **Prusik** (friction hitch): A thinner cord loop that slides on a rope when slack and grips when loaded.
- **Improved Clinch** (hitch, fishing bonus): Fin's favorite: the classic knot for tying fishing line to a hook, lure or swivel.

The diagrams show knots opened up so every crossing is visible. The Two Half Hitches and Round Turn & Two Half Hitches share the same pair of half hitches, both turning the same way. The trucker's hitch uses a slipped overhand loop (slip knot) and is locked with two half hitches around the line below the loop. The taut-line hitch is the classic Scouting form (Ashley #1856): two turns inside the loop and one half hitch outside. The prusik uses a closed loop of cord, shown in amber.

## Safety
For learning and practice. Climbing, rescue and other life-safety knots need hands-on training.

## Files
- `index.html`, `css/styles.css`: app shell and mobile-first styles
- `data/knots.js`: terms, knots, When & Where scenarios, questions
- `data/geometry.js`, `js/rope.js`: rope paths and the over/under SVG renderer
- `js/game.js`, `js/storage.js`, `js/audio.js`: game flow, saves and sound

To run locally, serve this folder with any static web server.

## Credits
Created by **Flippin Fin Adventures**. Knot diagrams, text and code are original. The cover illustration is AI-generated. Sources and audio credit: [CREDITS.md](CREDITS.md).

## License
Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved. See [LICENSE](LICENSE).

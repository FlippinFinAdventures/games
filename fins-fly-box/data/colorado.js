/* Fin's Fly Box — Data-Driven Region Pack: Colorado Trout Edition (v1)
 * Designed so v2+ packs (ocean, other states, lakes, ice, wildlife, etiquette)
 * can register onto window.FFB_PACKS with the exact same schema.
 */
window.FFB_PACKS = window.FFB_PACKS || {};

window.FFB_PACKS.colorado = {
  id: "colorado",
  name: "Colorado Trout Edition",
  subtitle: "Mountain Creeks, Freestone Rivers & Technical Tailwaters",
  version: "1.0",

  timesOfDay: {
    dawn: {
      id: "dawn",
      label: "Dawn",
      icon: "🌅",
      light: "Low Golden Light",
      waterTint: ["#163847", "#1e4b5c", "#122f3c"],
      bankTint: "#2d4c3b",
      ambientNote: "Low light makes big browns bold on streamers and shallow banks."
    },
    midday: {
      id: "midday",
      label: "Midday",
      icon: "☀️",
      light: "Bright Alpine Sun",
      waterTint: ["#175973", "#1f6f8b", "#11465c"],
      bankTint: "#3f6a48",
      ambientNote: "Bright sun pushes cautious fish deeper or into shaded seams and riffles."
    },
    dusk: {
      id: "dusk",
      label: "Dusk",
      icon: "🌇",
      light: "Warm Evening Glow",
      waterTint: ["#1b3a4b", "#264e63", "#152c3b"],
      bankTint: "#324d3d",
      ambientNote: "Evening hatches ignite surface feeding—especially caddis and spinners."
    }
  },

  hatches: {
    none: {
      id: "none",
      label: "No Surface Hatch",
      short: "Sub-Surface",
      surfaceRings: false,
      preferredCategories: ["nymph", "streamer"],
      idealFlies: ["pheasant_tail", "hares_ear", "zebra_midge", "woolly_bugger", "mini_sculpin", "slumpbuster", "zonker", "muddler_minnow"],
      hint: "No bugs on top! Fish are feeding sub-surface—go with nymphs in the drift or swing a streamer."
    },
    mayfly: {
      id: "mayfly",
      label: "Mayfly Hatch",
      short: "Mayflies",
      surfaceRings: true,
      preferredCategories: ["dry", "nymph"],
      idealFlies: ["parachute_adams", "rs2_emerger", "pheasant_tail"],
      hint: "Sailboat-winged mayflies drifting downstream! Match them with a Parachute Adams, RS2 Emerger, or Pheasant Tail."
    },
    caddis: {
      id: "caddis",
      label: "Caddis Hatch",
      short: "Caddisflies",
      surfaceRings: true,
      preferredCategories: ["dry", "nymph"],
      idealFlies: ["elk_hair_caddis", "hares_ear", "parachute_adams"],
      hint: "Tent-winged caddis skittering on the surface! Elk Hair Caddis is king, with Hare's Ear underneath."
    },
    bwo: {
      id: "bwo",
      label: "Blue-Winged Olive (BWO)",
      short: "BWO Hatch",
      surfaceRings: true,
      preferredCategories: ["dry", "nymph"],
      idealFlies: ["bwo", "rs2_emerger", "pheasant_tail"],
      hint: "Overcast skies bring tiny olive mayflies! Think small (#18–#22) BWOs or RS2 Emergers on fine tippet."
    },
    midge: {
      id: "midge",
      label: "Tiny Midge Hatch",
      short: "Midges",
      surfaceRings: true,
      preferredCategories: ["nymph", "dry"],
      idealFlies: ["zebra_midge", "rs2_emerger", "bwo"],
      hint: "Sipping noses in slick tailwater! Tiny #18–#22 Zebra Midges or RS2s on 5X–6X tippet fool picky trout."
    },
    terrestrial: {
      id: "terrestrial",
      label: "Hopper & Terrestrial",
      short: "Terrestrials",
      surfaceRings: true,
      preferredCategories: ["dry"],
      idealFlies: ["foam_hopper", "elk_hair_caddis", "parachute_adams"],
      hint: "Warm breeze blowing grasshoppers off the grassy banks! Plop a Foam Hopper tight to the edges."
    },
    baitfish: {
      id: "baitfish",
      label: "Sculpin & Minnows",
      short: "Baitfish",
      surfaceRings: false,
      preferredCategories: ["streamer"],
      idealFlies: ["mini_sculpin", "woolly_bugger", "slumpbuster", "zonker", "muddler_minnow"],
      hint: "Predatory trout are hunting baitfish near undercut banks and deep runs—strip or swing a streamer!"
    }
  },

  species: {
    brown: {
      id: "brown",
      name: "Brown Trout",
      badge: "Predatory & Wary",
      color: "#c6923a",
      accent: "#8f5c1e",
      preferredZones: ["undercut_bank", "deep_pool", "eddy"],
      secondaryZones: ["main_seam"],
      bestTimes: ["dawn", "dusk"],
      spookiness: 0.85,
      idealLeaderMin: 9,
      idealTippetMaxRank: 4,
      minLength: 13,
      maxLength: 23,
      fightProfile: {
        stamina: 1.15,
        surgeFreq: 0.45,
        surgePower: 26,
        style: "Deep headshakes and heavy runs toward bank structure"
      },
      summary: "Structure-loving ambush predators. Hold tight to undercut banks and deep emerald pools. Aggressive on streamers at dawn/dusk, ultra-picky in bright tailwaters.",
      finTip: "Browns are the grumpy old professors of the river—hug the undercut banks, stay stealthy upstream, and don't show 'em thick rope in clear water!"
    },
    rainbow: {
      id: "rainbow",
      name: "Rainbow Trout",
      badge: "Current & Riffles",
      color: "#d96b8a",
      accent: "#4c956c",
      preferredZones: ["riffle", "main_seam"],
      secondaryZones: ["pocket_water", "deep_pool"],
      bestTimes: ["midday", "dusk"],
      spookiness: 0.55,
      idealLeaderMin: 9,
      idealTippetMaxRank: 4,
      minLength: 12,
      maxLength: 21,
      fightProfile: {
        stamina: 1.0,
        surgeFreq: 0.6,
        surgePower: 23,
        style: "Fast acrobatic runs and tail-walking surges"
      },
      summary: "Lovers of oxygenated fast water. Stack up in choppy riffles and main current seams feeding all midday on drifting nymphs, emergers, and dries.",
      finTip: "Rainbows love the fast lane! Drop a dead-drifted nymph or dry right along the main current seam where fast water kisses slow water."
    },
    cutthroat: {
      id: "cutthroat",
      name: "Cutthroat Trout",
      badge: "High-Country Risers",
      color: "#d95d39",
      accent: "#b58d3d",
      preferredZones: ["deep_pool", "main_seam", "undercut_bank"],
      secondaryZones: ["pocket_water", "eddy"],
      bestTimes: ["midday", "dawn"],
      spookiness: 0.6,
      idealLeaderMin: 7.5,
      idealTippetMaxRank: 4,
      minLength: 10,
      maxLength: 18,
      fightProfile: {
        stamina: 0.85,
        surgeFreq: 0.4,
        surgePower: 19,
        style: "Spirited dashes across clear alpine pools"
      },
      summary: "Colorado's native mountain jewel. Eager to crush dry flies and terrestrials in clear high-country creeks, pools, and grassy bank seams.",
      finTip: "Cutties are proper surface lovers! Float a dry fly or a juicy hopper from downstream up into the pool and watch 'em rise."
    },
    brook: {
      id: "brook",
      name: "Brook Trout",
      badge: "Pocket Water",
      color: "#3d8b6e",
      accent: "#e07a3f",
      preferredZones: ["pocket_water", "eddy", "undercut_bank"],
      secondaryZones: ["riffle", "deep_pool"],
      bestTimes: ["dawn", "midday"],
      spookiness: 0.4,
      idealLeaderMin: 7.5,
      idealTippetMaxRank: 3,
      minLength: 7,
      maxLength: 14,
      fightProfile: {
        stamina: 0.72,
        surgeFreq: 0.35,
        surgePower: 16,
        style: "Quick darting bursts around mossy boulders"
      },
      summary: "Jewels of cold, rocky mountain creeks. Tuck right into calm pocket water behind boulders and eagerly strike smaller dries and attractor nymphs.",
      finTip: "Brookies tuck right behind every mossy rock in the creek! A tidy 7.5 ft leader and an upstream tuck cast into pocket water does the trick."
    }
  },

  flies: [
    {
      id: "parachute_adams",
      imitatesName: "Adult Mayfly",
      imitatesImg: "assets/bug-mayfly.png",
      imitatesDesc: "Imitates adult mayfly duns (and general grey/brown hatches) riding upright on the surface film with sail-like wings while their wings dry before takeoff.",
      name: "Parachute Adams",
      category: "dry",
      column: "Surface",
      matches: ["mayfly", "caddis", "terrestrial"],
      idealHooks: ["14-16", "18-22"],
      idealTippets: ["4X", "5X", "6X"],
      idealApproach: "upstream",
      shortDesc: "The all-time classic mayfly dry fly with a high-visibility white post.",
      finHint: "If you only had one dry fly in Colorado, mate, it's the Parachute Adams. Dead-drift it upstream in #14–#16!"
    },
    {
      id: "elk_hair_caddis",
      imitatesName: "Adult Caddisfly",
      imitatesImg: "assets/bug-caddisfly.png",
      imitatesDesc: "Imitates adult caddisflies with their distinctive tent-shaped wings that flutter, skitter, and dive on the surface while laying eggs.",
      name: "Elk Hair Caddis",
      category: "dry",
      column: "Surface",
      matches: ["caddis", "terrestrial"],
      idealHooks: ["14-16", "10-12"],
      idealTippets: ["4X", "5X"],
      idealApproach: "upstream",
      shortDesc: "Buoyant deer-hair wing dry fly built for choppy riffles and evening caddis blitzes.",
      finHint: "Floats like a cork in choppy riffles! Deadly during an evening caddis hatch—give it a clean upstream drift."
    },
    {
      id: "bwo",
      imitatesName: "Adult Mayfly (Baetis)",
      imitatesImg: "assets/bug-mayfly.png",
      imitatesDesc: "Imitates small olive Baetis mayflies that hatch in huge numbers on cool, overcast days, drifting helplessly on the surface film.",
      name: "Blue-Winged Olive",
      category: "dry",
      column: "Surface",
      matches: ["bwo", "mayfly", "midge"],
      idealHooks: ["18-22", "14-16"],
      idealTippets: ["5X", "6X"],
      idealApproach: "upstream",
      shortDesc: "Delicate olive mayfly dry that rules overcast days and slick tailwaters.",
      finHint: "Cloudy skies mean BWO time! Tie it small (#18–#22) on light 5X or 6X tippet so it lands like a whisper."
    },
    {
      id: "foam_hopper",
      imitatesName: "Western Grasshopper",
      imitatesImg: "assets/bug-hopper.png",
      imitatesDesc: "Imitates terrestrial grasshoppers blown off warm grassy banks in mid-to-late summer, kicking noisily on the surface for opportunistic trout.",
      name: "Foam Hopper",
      category: "dry",
      column: "Surface",
      matches: ["terrestrial", "caddis"],
      idealHooks: ["10-12", "6-8"],
      idealTippets: ["3X", "4X"],
      idealApproach: "upstream",
      shortDesc: "Chunky unsinkable terrestrial that lands with a tasty splat near grassy banks.",
      finHint: "Big #10–#12 bug needs sturdier 3X–4X tippet so it turns over cleanly. Plop it right off the undercut grassy bank!"
    },
    {
      id: "pheasant_tail",
      imitatesName: "Mayfly Nymph",
      imitatesImg: "assets/bug-mayfly-nymph.png",
      imitatesDesc: "Imitates slender, dark swimming mayfly nymphs that cling to submerged cobbles and drift along the river bottom before hatching.",
      name: "Pheasant Tail Nymph",
      category: "nymph",
      column: "Sub-Surface",
      matches: ["none", "mayfly", "bwo"],
      idealHooks: ["14-16", "18-22"],
      idealTippets: ["4X", "5X", "6X"],
      idealApproach: "upstream",
      shortDesc: "Slim, natural mayfly nymph that drifts deep through riffles and current seams.",
      finHint: "Trout eat 80% of their meals underwater! Dead-drift a #14–#16 Pheasant Tail upstream through seams and riffles."
    },
    {
      id: "hares_ear",
      imitatesName: "Mayfly & Caddis Nymph",
      imitatesImg: "assets/bug-mayfly-nymph.png",
      imitatesDesc: "Imitates plump, buggy bottom-dwelling mayfly and caddis nymphs; its fuzzy fur traps tiny air bubbles just like real nymphs getting ready to rise.",
      name: "Hare's Ear Nymph",
      category: "nymph",
      column: "Sub-Surface",
      matches: ["none", "caddis", "mayfly"],
      idealHooks: ["14-16", "10-12"],
      idealTippets: ["4X", "5X"],
      idealApproach: "upstream",
      shortDesc: "Buggy, fuzzy all-purpose nymph that imitates caddis pupae, mayflies, and stoneflies.",
      finHint: "Scruffy and irresistible! Works in pocket water, riffles, and seams whenever trout are feeding down low."
    },
    {
      id: "zebra_midge",
      imitatesName: "Midge Larva & Pupa",
      imitatesImg: "assets/bug-midge-larva.png",
      imitatesDesc: "Imitates tiny segmented midge larvae and rising pupae that hatch year-round—especially in cold tailwaters—with a shiny bead mimicking the trapped gas bubble that lifts them.",
      name: "Zebra Midge",
      category: "nymph",
      column: "Sub-Surface",
      matches: ["midge", "none"],
      idealHooks: ["18-22"],
      idealTippets: ["5X", "6X"],
      idealApproach: "upstream",
      shortDesc: "Tiny wire-ribbed beadhead midge pupa—the secret weapon of Colorado tailwaters.",
      finHint: "Tiny #18–#22 snack for picky tailwater trout! Pair with a long 12 ft leader and ultra-fine 6X tippet."
    },
    {
      id: "rs2_emerger",
      imitatesName: "Emerging Mayfly",
      imitatesImg: "assets/bug-emerger.png",
      imitatesDesc: "Imitates a vulnerable mayfly trapped halfway out of its nymphal shuck right in the surface film, one of the easiest meals for selective trout.",
      name: "RS2 Emerger",
      category: "nymph",
      column: "Sub-Surface / Film",
      matches: ["bwo", "midge", "mayfly"],
      idealHooks: ["18-22", "14-16"],
      idealTippets: ["5X", "6X"],
      idealApproach: "upstream",
      shortDesc: "Colorado-born emerger pattern that hangs right in the surface film as bugs hatch.",
      finHint: "Born right here on the South Platte! When trout refuse dries during a BWO or midge hatch, they're eating RS2s just under the film."
    },
    {
      id: "woolly_bugger",
      imitatesName: "Stream Leech",
      imitatesImg: "assets/bug-leech.png",
      imitatesDesc: "Imitates undulating freshwater leeches (as well as large nymphs or baitfish) with its pulsing marabou tail swimming through deep pools and undercut banks.",
      name: "Woolly Bugger",
      category: "streamer",
      column: "Deep / Swung",
      matches: ["baitfish", "none"],
      idealHooks: ["6-8", "10-12"],
      idealTippets: ["3X", "4X"],
      idealApproach: "downstream",
      shortDesc: "Pulsating marabou streamer imitating leeches and minnows—triggers aggressive strikes.",
      howTo: "Cast across and downstream, then let the current swing it, adding short strips along undercut banks and through deep pools. Use a shorter 7.5 ft leader, heavier 3X–4X tippet, and #6–#8 or #10–#12 hooks.",
      finHint: "Cast across and swing it DOWNSTREAM past undercut banks and pools! Needs beefy 3X–4X tippet and #6–#10 hook."
    },
    {
      id: "mini_sculpin",
      imitatesName: "Mottled Sculpin",
      imitatesImg: "assets/bug-sculpin.png",
      imitatesDesc: "Imitates bottom-hugging mottled sculpin baitfish with big fan-like pectoral fins that dart from rock to rock—a prime high-calorie meal for big brown trout.",
      name: "Mini Sculpin",
      category: "streamer",
      column: "Deep / Swung",
      matches: ["baitfish", "none"],
      idealHooks: ["6-8", "10-12"],
      idealTippets: ["3X", "4X"],
      idealApproach: "downstream",
      shortDesc: "Weighted baitfish profile built to tempt big predatory Browns out of dark banks.",
      howTo: "Deadly at dawn and dusk for big Browns. Swing it downstream along undercut banks, or strip it slowly through deep pools so it hops like a fleeing sculpin. Use a shorter 7.5 ft leader, 3X–4X tippet, and #6–#8 or #10–#12 hooks.",
      finHint: "Big Browns can't resist a sculpin darting past their hideout at dawn. Swing it downstream on 3X–4X!"
    },
    {
      id: "slumpbuster",
      imitatesName: "Leech & Dark Baitfish",
      imitatesImg: "assets/bug-leech.png",
      imitatesDesc: "Imitates swimming dark leeches and darting creek baitfish; its heavy conehead dives fast while the pine-squirrel strip ripples lifelike in current.",
      name: "Slumpbuster",
      category: "streamer",
      column: "Deep / Swung",
      matches: ["baitfish", "none"],
      idealHooks: ["6-8", "10-12"],
      idealTippets: ["3X", "4X"],
      idealApproach: "downstream",
      shortDesc: "Conehead pine-squirrel streamer with a palmered schlappen collar—sinks fast and pulses along undercut banks and deep seams.",
      howTo: "Swing it downstream across deep seams, then strip it tight along undercut banks and through deep pools. Fish a shorter 7.5 ft leader with heavier 3X–4X tippet on #6–#8 or #10–#12 hooks.",
      finHint: "Colorado Browns and big Rainbows lose their minds over a Slumpbuster! Swing it downstream past the undercut bank on 3X–4X and hold on, mate!"
    },
    {
      id: "zonker",
      imitatesName: "Stream Minnow / Dace",
      imitatesImg: "assets/bug-minnow.png",
      imitatesDesc: "Imitates sleek, silvery river minnows and dace flashing through seams and riffle drop-offs, combining a reflective mylar body with a fluid rabbit-strip wing.",
      name: "Zonker",
      category: "streamer",
      column: "Deep / Swung",
      matches: ["baitfish", "none"],
      idealHooks: ["6-8", "10-12"],
      idealTippets: ["3X", "4X"],
      idealApproach: "downstream",
      shortDesc: "Flashy silver-mylar body under a flowing natural rabbit-strip wing that undulates like a darting minnow.",
      howTo: "Best in medium freestones and tailwaters at dawn or dusk. Cast across, let it sink, and swing it downstream with short strips through deep pools. Use a 7.5 ft leader, 3X–4X tippet, and #6–#8 or #10–#12 hooks.",
      finHint: "That rabbit strip wiggles like a panicked minnow! Fish a Zonker at dawn or dusk on freestones and tailwaters, swung downstream on 3X–4X."
    },
    {
      id: "muddler_minnow",
      imitatesName: "Mottled Sculpin & Minnow",
      imitatesImg: "assets/bug-sculpin.png",
      imitatesDesc: "Imitates big-headed sculpin and darting minnows; its buoyant spun deer-hair head pushes water and creates a lifelike dart-and-pause wobble.",
      name: "Muddler Minnow",
      category: "streamer",
      column: "Deep / Swung",
      matches: ["baitfish", "none"],
      idealHooks: ["6-8", "10-12"],
      idealTippets: ["3X", "4X"],
      idealApproach: "downstream",
      shortDesc: "Classic pattern with a spun, clipped deer-hair head that pushes water like a sculpin or minnow.",
      howTo: "Versatile: swing it deep downstream through runs, or strip it in short pulls near rocky banks and undercut edges. Pair with a shorter 7.5 ft leader, 3X–4X tippet, and #6–#8 or #10–#12 hooks.",
      finHint: "The old faithful Muddler! Its deer-hair head shoves water like a sculpin. Swing it deep or strip it past rocky banks downstream on 3X–4X."
    }
  ],

  hookSizes: [
    { id: "6-8", label: "#6–#8", tag: "Large", note: "Streamers & big hoppers" },
    { id: "10-12", label: "#10–#12", tag: "Med-Lg", note: "Hoppers, small streamers, big caddis" },
    { id: "14-16", label: "#14–#16", tag: "Standard", note: "Classic dries & everyday nymphs" },
    { id: "18-22", label: "#18–#22", tag: "Tiny", note: "Tailwater midges, BWOs & emergers" }
  ],

  leaders: [
    { id: "7.5", feet: 7.5, label: "7.5 ft", note: "Tight creeks & heavy streamers" },
    { id: "9", feet: 9, label: "9 ft", note: "All-around Colorado standard" },
    { id: "12", feet: 12, label: "12 ft", note: "Crystal-clear technical tailwaters" }
  ],

  tippets: [
    { id: "3X", rank: 3, label: "3X", strength: 1.35, visibility: 0.9, note: "Thick & strong—streamers/hoppers" },
    { id: "4X", rank: 4, label: "4X", strength: 1.12, visibility: 0.6, note: "All-around dry & nymph workhorse" },
    { id: "5X", rank: 5, label: "5X", strength: 0.88, visibility: 0.32, note: "Light & stealthy for clear rivers" },
    { id: "6X", rank: 6, label: "6X", strength: 0.68, visibility: 0.12, note: "Ultra-fine for tiny #18–#22 flies (snaps easy!)" }
  ],

  approaches: [
    {
      id: "upstream",
      label: "Upstream",
      icon: "⬆️",
      note: "Sneak behind trout (they face upstream) for natural dead-drifts."
    },
    {
      id: "downstream",
      label: "Downstream",
      icon: "⬇️",
      note: "Swing streamers across current—risks spooking clear-water risers."
    }
  ],

  waters: {
    small_creek: {
      id: "small_creek",
      name: "Small Mountain Creek",
      clarity: "Clear",
      clarityScore: 0.7,
      flowSpeed: 1.15,
      idealLeader: ["7.5", "9"],
      description: "Cold, boulder-strewn alpine creek with tight casting lanes, mossy pockets, and eager mountain trout.",
      bankLeft: 0.18,
      bankRight: 0.82,
      boulders: [
        { x: 0.38, y: 0.28, r: 0.055 },
        { x: 0.60, y: 0.44, r: 0.062 },
        { x: 0.43, y: 0.66, r: 0.052 }
      ],
      zones: [
        { id: "pocket_water", label: "Pocket Water", x: 0.32, y: 0.24, w: 0.36, h: 0.30, desc: "Calm cushions right behind mossy boulders—Brook Trout heaven." },
        { id: "undercut_bank", label: "Undercut Bank", x: 0.18, y: 0.48, w: 0.16, h: 0.38, desc: "Shaded grassy overhang hiding cautious trout." },
        { id: "deep_pool", label: "Alpine Pool", x: 0.46, y: 0.56, w: 0.30, h: 0.26, desc: "Clear, slow emerald pool where Cutthroats & Browns cruise." },
        { id: "riffle", label: "Creek Riffle", x: 0.35, y: 0.06, w: 0.36, h: 0.17, desc: "Fast oxygenated tumble pouring into the pockets." },
        { id: "eddy", label: "Willow Eddy", x: 0.66, y: 0.20, w: 0.16, h: 0.26, desc: "Gentle swirling backwater collecting drifting bugs." }
      ]
    },
    medium_river: {
      id: "medium_river",
      name: "Medium Freestone River",
      clarity: "Moderate-Clear",
      clarityScore: 0.65,
      flowSpeed: 1.35,
      idealLeader: ["9"],
      description: "Classic Colorado freestone with cobbled riffles, sweeping current seams, and willow-lined undercut banks.",
      bankLeft: 0.12,
      bankRight: 0.88,
      boulders: [
        { x: 0.29, y: 0.36, r: 0.042 },
        { x: 0.72, y: 0.62, r: 0.048 }
      ],
      zones: [
        { id: "riffle", label: "Cobble Riffle", x: 0.24, y: 0.07, w: 0.52, h: 0.20, desc: "Choppy, oxygen-rich fast water—prime Rainbow Trout feeding lane." },
        { id: "main_seam", label: "Main Current Seam", x: 0.38, y: 0.28, w: 0.26, h: 0.44, desc: "Conveyor belt where fast water meets slow water." },
        { id: "undercut_bank", label: "Undercut Bank", x: 0.12, y: 0.30, w: 0.17, h: 0.50, desc: "Dark, shadowed willow bank—classic Brown Trout ambush zone." },
        { id: "deep_pool", label: "Bend Pool", x: 0.58, y: 0.54, w: 0.27, h: 0.30, desc: "Deep slow run where big trout rest and feed." },
        { id: "eddy", label: "Tailout Eddy", x: 0.68, y: 0.24, w: 0.19, h: 0.25, desc: "Swirling foam line that traps hatching insects." }
      ]
    },
    large_tailwater: {
      id: "large_tailwater",
      name: "Large Tailwater River",
      clarity: "Crystal Clear",
      clarityScore: 0.95,
      flowSpeed: 0.95,
      idealLeader: ["12", "9"],
      description: "Gin-clear dam-controlled water packed with educated trout. Demands long leaders, fine tippet, and pinpoint drifts.",
      bankLeft: 0.09,
      bankRight: 0.91,
      boulders: [
        { x: 0.24, y: 0.54, r: 0.036 },
        { x: 0.77, y: 0.38, r: 0.038 }
      ],
      zones: [
        { id: "riffle", label: "Upper Riffle", x: 0.26, y: 0.06, w: 0.48, h: 0.18, desc: "Broken surface gives cover to active Rainbows." },
        { id: "main_seam", label: "Slick Main Seam", x: 0.36, y: 0.25, w: 0.28, h: 0.46, desc: "Glassy food lane—trout inspect every fly closely here." },
        { id: "deep_pool", label: "Emerald Pool", x: 0.56, y: 0.50, w: 0.30, h: 0.34, desc: "Deep crystal-clear run holding trophy Browns and midges." },
        { id: "undercut_bank", label: "Grassy Undercut", x: 0.09, y: 0.24, w: 0.17, h: 0.56, desc: "Quiet, grassy edge holding cautious Browns and hoppers." },
        { id: "eddy", label: "Foam Back-Eddy", x: 0.70, y: 0.20, w: 0.20, h: 0.26, desc: "Slow vortex where tiny BWOs and midges collect." }
      ]
    }
  },

  challenges: [
    {
      id: "ch1_brookies",
      num: 1,
      title: "Pocket Water Brookies",
      difficulty: "Beginner",
      species: "brook",
      water: "small_creek",
      timeOfDay: "dawn",
      hatch: "caddis",
      starThresholds: [65, 80, 92],
      brief: "Cold alpine creek at first light. Small caddis are fluttering—tuck an upstream cast behind the mossy boulders.",
      finIntro: "Welcome to Colorado, mate! Start easy: Brookies are tucked behind those boulders in the pocket water. Keep your leader tidy and sneak up from downstream!"
    },
    {
      id: "ch2_cutthroat",
      num: 2,
      title: "High-Country Cutthroat Rise",
      difficulty: "Beginner",
      species: "cutthroat",
      water: "small_creek",
      timeOfDay: "midday",
      hatch: "terrestrial",
      starThresholds: [68, 82, 92],
      brief: "Warm alpine breeze is blowing grasshoppers into the creek. Native Cutthroats are cruising the clear pool and grassy edges.",
      finIntro: "Hear that breeze? Hoppers are hitting the drink! Tie on something chunky with sturdy tippet and drop it cleanly into the pool or bank."
    },
    {
      id: "ch3_rainbows",
      num: 3,
      title: "Freestone Riffle Rainbows",
      difficulty: "Intermediate",
      species: "rainbow",
      water: "medium_river",
      timeOfDay: "midday",
      hatch: "mayfly",
      starThresholds: [70, 83, 93],
      brief: "Midday mayflies are popping on a medium freestone. Rainbows are stacked in the choppy riffles and main current seam.",
      finIntro: "Rainbows love oxygenated water—skip the sluggish eddies and put a #14–#16 mayfly pattern right down the riffle or main seam!"
    },
    {
      id: "ch4_caddis",
      num: 4,
      title: "Evening Caddis Blitz",
      difficulty: "Intermediate",
      species: "rainbow",
      water: "medium_river",
      timeOfDay: "dusk",
      hatch: "caddis",
      starThresholds: [70, 84, 93],
      brief: "The sun is dropping and tent-winged caddis are blanketing the freestone. Rings are popping all along the main seam!",
      finIntro: "Dusk caddis hatch—my favorite show on the river! Float a buoyant dry fly upstream through the seam and get ready to set the hook!"
    },
    {
      id: "ch5_dawn_browns",
      num: 5,
      title: "Dawn Undercut Browns",
      difficulty: "Intermediate",
      species: "brown",
      water: "medium_river",
      timeOfDay: "dawn",
      hatch: "baitfish",
      starThresholds: [72, 85, 94],
      brief: "First light on the freestone. Big predatory Browns are lurking under the willow bank hunting sculpins and minnows.",
      finIntro: "Time to switch gears! Big Browns want meat at dawn—tie a large streamer on sturdy 3X–4X, switch to a DOWNSTREAM swing, and hug that undercut bank!"
    },
    {
      id: "ch6_bwo",
      num: 6,
      title: "Overcast BWO Emerger",
      difficulty: "Advanced",
      species: "rainbow",
      water: "large_tailwater",
      timeOfDay: "midday",
      hatch: "bwo",
      starThresholds: [74, 86, 94],
      brief: "Gin-clear tailwater under gray clouds. Educated Rainbows are sipping tiny Blue-Winged Olives and emergers in the slick seam.",
      finIntro: "Welcome to the big leagues! Crystal-clear tailwater means long leader, fine 5X–6X tippet, and tiny #18–#22 BWO or RS2 patterns. Don't spook 'em!"
    },
    {
      id: "ch7_seam_nymph",
      num: 7,
      title: "Sub-Surface Seam Nymphing",
      difficulty: "Advanced",
      species: "brown",
      water: "large_tailwater",
      timeOfDay: "dawn",
      hatch: "none",
      starThresholds: [74, 86, 94],
      brief: "Not a single rise on the glassy tailwater. Big Browns are holding deep in the emerald pool and main seam feeding underwater.",
      finIntro: "Nothing rising on top, mate—put the dries away! Dead-drift a natural nymph upstream into the deep pool on stealthy tailwater gear."
    },
    {
      id: "ch8_technical_browns",
      num: 8,
      title: "Technical Tailwater Browns",
      difficulty: "Master",
      species: "brown",
      water: "large_tailwater",
      timeOfDay: "midday",
      hatch: "midge",
      starThresholds: [78, 88, 95],
      brief: "Bright midday sun, gin-clear water, PhD Brown Trout sipping microscopic midges in the emerald pool. Only a textbook 6X presentation fools them.",
      finIntro: "Final exam, angler! Bright sun, crystal water, tiny midges. 12 ft leader, ultra-fine 6X tippet, #18–#22 Zebra Midge or RS2, upstream into the deep pool—and mind the surges so you don't snap!"
    }
  ]
};

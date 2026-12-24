/* Backcountry Ready — Colorado Mountains (Fall) Environment Pack
 * Modular environment pack architecture: registers into window.BCR_ENVIRONMENTS.
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";
  window.BCR_ENVIRONMENTS = window.BCR_ENVIRONMENTS || {};

  window.BCR_ENVIRONMENTS["colorado-fall"] = {
    id: "colorado-fall",
    name: "Colorado Mountains — Fall",
    shortName: "Colorado Fall",
    region: "Rocky Mountains (9,200–11,400 ft)",
    season: "Late September – October",
    tagline: "Crisp golden aspens by noon, hard frost after sundown, and fast-moving alpine squalls.",
    overview:
      "Autumn in the Colorado high country rewards smart preparation. Daytime sun feels mild, but temperatures plunge below freezing as soon as the sun drops behind the ridge. Cold air sinks into creek bottoms, sudden rain-or-sleet squalls soak exposed tinder, and clear mountain streams can still harbor Giardia.",

    // Realistic reference imagery. Filenames are semantic & stable so future real
    // field photos from the Flippin Fin Adventures series can replace these files in place.
    photos: {
      terrain: { src: "assets/terrain-colorado-fall.jpg", caption: "Photorealistic Colorado Fall valley vista used as the live camp game view." },
      scene: { src: "assets/scene-colorado-fall.jpg", caption: "Colorado Mountains in fall — golden aspens, spruce, and a clear mountain creek." },
      tarpAframe: { src: "assets/build-tarp-aframe.jpg", caption: "A ripstop tarp pitched as an A-frame between two pines." },
      leanTo: { src: "assets/build-lean-to.jpg", caption: "A pine-bough lean-to with a thick evergreen roof and needle bed." },
      fireLay: { src: "assets/skill-fire-lay.jpg", caption: "Fire lay: bird's-nest tinder bundle, feathersticks, teepee kindling, and a ferro rod." },
      waterBoil: { src: "assets/skill-water-boil.jpg", caption: "Creek water at a rolling boil in a metal pot over the fire." },
      waterFilter: { src: "assets/skill-water-filter.jpg", caption: "Squeeze filter purifying creek water into a bottle." },
      forage: { src: "assets/skill-forage-rosehips.jpg", caption: "Wild rosehips and pine needles beside a cup of hot pine-needle tea." },
      snare: { src: "assets/skill-snare.jpg", caption: "A simple camp snare set on a small-game trail." },
      firstAid: { src: "assets/skill-firstaid.jpg", caption: "Field first-aid kit laid out with bandage, wrap, and supplies." },
      rescueNav: { src: "assets/skill-rescue-nav.jpg", caption: "Compass and topo map beside a signal mirror, with a rescue smoke column in the valley." }
    },

    heroPhoto: "assets/scene-colorado-fall.jpg",

    tools: [
      {
        id: "knife",
        name: "Fixed-Blade Knife",
        shortName: "Knife",
        category: "Cutting & Craft",
        weightOz: 6.2,
        tag: "Core",
        summary: "Full-tang carbon steel blade for feather sticks, shelter stakes, cordage, and camp craft.",
        bestUses: "Shaving dry fatwood tinder, striking a ferro rod spine, building lean-tos, and crafting snares.",
        withoutIt: "Slower shelter builds, weaker tinder prep, and harder improvised first aid or snare craft.",
        synergies: ["ferro", "paracord", "saw"]
      },
      {
        id: "ferro",
        name: "Ferrocerium Rod",
        shortName: "Ferro Rod",
        category: "Fire",
        weightOz: 1.8,
        tag: "Core",
        summary: "Weatherproof 5,000°F spark rod that works even after getting soaked in a creek or squall.",
        bestUses: "Fast, reliable ignition of dry pine needles, fatwood shavings, or paper-thin aspen bark.",
        withoutIt: "You must rely on slow, energy-draining bow-drill friction fire with a much tighter ignition window.",
        synergies: ["knife"]
      },
      {
        id: "pot",
        name: "Metal Pot / Canteen",
        shortName: "Metal Pot",
        category: "Water & Cooking",
        weightOz: 7.4,
        tag: "Core",
        summary: "Single-wall stainless pot for boiling creek water safe, brewing pine-needle tea, and cooking trout.",
        bestUses: "100% safe water purification over fire, warm drinks that restore Warmth, and boiling clean wound-rinse water.",
        withoutIt: "Cannot boil water or brew hot tea—you will need a water filter or risk untreated water.",
        synergies: ["ferro", "fishing"]
      },
      {
        id: "tarp",
        name: "Ripstop Tarp (8×10)",
        shortName: "Tarp",
        category: "Shelter & Signal",
        weightOz: 11.5,
        tag: "Shelter",
        summary: "High-visibility ripstop shelter sheet that blocks wind, rain, and sleet—and doubles as an aerial signal.",
        bestUses: "Fast Tarp A-Frame shelter in storms, plus laying out a bright meadow rescue signal.",
        withoutIt: "Must spend more daylight and energy constructing a natural lean-to or debris hut.",
        synergies: ["paracord"]
      },
      {
        id: "paracord",
        name: "550 Paracord (50 ft)",
        shortName: "Paracord",
        category: "Cordage",
        weightOz: 4.0,
        tag: "Utility",
        summary: "Seven-strand nylon cordage for taut shelter ridgelines, lashings, splints, and snare lines.",
        bestUses: "Speeds up Tarp A-Frame and Lean-To builds, secures splints, and boosts snare success.",
        withoutIt: "Shelter builds take extra time and energy using natural vines or weighted poles.",
        synergies: ["tarp", "knife"]
      },
      {
        id: "saw",
        name: "Folding Wood Saw",
        shortName: "Folding Saw",
        category: "Cutting & Craft",
        weightOz: 6.8,
        tag: "Firewood",
        summary: "Aggressive pull-cut saw that turns deadfall branches into long-burning night firewood fast.",
        bestUses: "Efficiently harvesting thick fuelwood for all-night fires and cutting clean shelter ridgepoles.",
        withoutIt: "Gathering fuelwood burns more Energy and yields shorter-burning kindling.",
        synergies: ["knife", "ferro"]
      },
      {
        id: "filter",
        name: "Squeeze Water Filter",
        shortName: "Water Filter",
        category: "Water & Cooking",
        weightOz: 2.5,
        tag: "Water",
        summary: "0.1-micron hollow-fiber filter that removes Giardia and bacteria from mountain creeks on demand.",
        bestUses: "Instant safe drinking water without needing a fire or metal pot—critical in wet squalls.",
        withoutIt: "Must build a fire and boil water in a metal pot, or risk Giardia from untreated creek water.",
        synergies: ["pot"]
      },
      {
        id: "firstaid",
        name: "Backcountry First-Aid Kit",
        shortName: "First-Aid Kit",
        category: "Medical",
        weightOz: 5.2,
        tag: "Medical",
        summary: "Sterile gauze, elastic wrap, antiseptic wipes, electrolytes, and trauma tape.",
        bestUses: "Faster, fuller recovery from lacerations, twisted ankles, dehydration, and cold exposure.",
        withoutIt: "You can still treat injuries using improvised field care (boiled water, cloth, rest), but recovery is slower.",
        synergies: ["pot", "bivy"]
      },
      {
        id: "compass",
        name: "Baseplate Compass",
        shortName: "Compass",
        category: "Navigation",
        weightOz: 1.4,
        tag: "Nav",
        summary: "Liquid-filled sighting compass with rotating bezel for taking true terrain bearings.",
        bestUses: "Gives clear bearing lock and wider margin of safety during Find Your Way Home self-rescue.",
        withoutIt: "You must navigate by sun angle and drainage clues alone—much tighter margin for error.",
        synergies: ["signal"]
      },
      {
        id: "bivy",
        name: "Emergency Thermal Bivy",
        shortName: "Thermal Bivy",
        category: "Shelter & Warmth",
        weightOz: 3.8,
        tag: "Warmth",
        summary: "Reflective heat-retaining emergency sack that blocks wind and reflects up to 80% of body heat.",
        bestUses: "Instant emergency shelter warmth, hypothermia recovery, and frost-night survival.",
        withoutIt: "Rely on insulated debris/tarp shelters and steady campfire heat through sub-freezing nights.",
        synergies: ["tarp", "firstaid"]
      },
      {
        id: "signal",
        name: "Signal Whistle & Mirror",
        shortName: "Whistle & Mirror",
        category: "Rescue",
        weightOz: 1.2,
        tag: "Rescue",
        summary: "Pealess 115 dB storm whistle (3-blast SOS) and aimed polycarbonate flash mirror.",
        bestUses: "Massive rescue boost during passing aircraft or SAR sweep windows without draining Energy.",
        withoutIt: "Must rely on daytime green-bough smoke signals or a high-visibility tarp layout.",
        synergies: ["tarp", "compass"]
      },
      {
        id: "fishing",
        name: "Pocket Fishing Line & Hooks",
        shortName: "Fishing Kit",
        category: "Food",
        weightOz: 1.6,
        tag: "Food",
        summary: "Compact spool of line, split shot, and barbless hooks for clear Colorado trout creeks.",
        bestUses: "High-calorie brook & cutthroat trout harvest—especially strong when cooked over fire.",
        withoutIt: "Rely on foraging rosehips/pine needles or spending more energy setting camp snares.",
        synergies: ["pot", "knife"]
      }
    ],

    terrainSpots: [
      {
        id: "pine-bench",
        name: "Sheltered Pine Bench",
        shortName: "Pine Bench",
        x: 0.17,
        y: 0.66,
        rating: "Optimal",
        tempOffset: 3,
        windFactor: 0.55,
        dryness: 0.9,
        signalBonus: 0.95,
        waterAccess: "Short walk",
        firewoodBonus: 1.15,
        hazard: null,
        pros: "Natural spruce windbreak, dry needle duff, abundant deadfall, safely above cold-air creek sink.",
        cons: "Dense canopy slightly trims open sky for aerial signaling.",
        mikeTip: "Classic backcountry pick—dry ground, solid windbreak, and well above the cold creek sink."
      },
      {
        id: "aspen-grove",
        name: "Aspen Grove Clearing",
        shortName: "Aspen Clearing",
        x: 0.52,
        y: 0.6,
        rating: "Balanced",
        tempOffset: 1,
        windFactor: 0.78,
        dryness: 0.85,
        signalBonus: 1.2,
        waterAccess: "Moderate walk",
        firewoodBonus: 1.0,
        hazard: null,
        pros: "Warm afternoon sun, open sky for smoke & tarp signals, dry paper-thin aspen bark.",
        cons: "Less wind protection when an alpine squall rolls in.",
        mikeTip: "Great open sky for signaling and afternoon sun—just anchor your shelter tight if wind picks up."
      },
      {
        id: "creek-bottom",
        name: "Creek Bottom Gravel",
        shortName: "Creek Bottom",
        x: 0.47,
        y: 0.86,
        rating: "Cold Sink",
        tempOffset: -8,
        windFactor: 0.85,
        dryness: 0.45,
        signalBonus: 0.8,
        waterAccess: "Instant",
        firewoodBonus: 0.85,
        hazard: "cold-sink",
        pros: "Steps from mountain creek water and trout pools.",
        cons: "Heavy cold air drains down to the creek after dark (-8°F), damp tinder, higher hypothermia risk.",
        mikeTip: "Heads up—cold air sinks into creek bottoms at night, and damp ground steals body heat fast."
      },
      {
        id: "dead-timber",
        name: "Dead-Standing Timber",
        shortName: "Dead Timber",
        x: 0.84,
        y: 0.4,
        rating: "Widowmaker Risk",
        tempOffset: 0,
        windFactor: 0.72,
        dryness: 0.82,
        signalBonus: 0.75,
        waterAccess: "Moderate walk",
        firewoodBonus: 1.35,
        hazard: "widowmaker",
        pros: "Easy access to abundant dry firewood and fatwood snags.",
        cons: "Overhead dead limbs ('widowmakers') can snap in high wind and injure you!",
        mikeTip: "Always look UP before pitching camp—dead-standing snags drop heavy limbs when gusts hit."
      },
      {
        id: "rocky-ridge",
        name: "High Rocky Ridge",
        shortName: "Rocky Ridge",
        x: 0.74,
        y: 0.17,
        rating: "Exposed",
        tempOffset: -10,
        windFactor: 1.45,
        dryness: 0.78,
        signalBonus: 1.35,
        waterAccess: "Long climb",
        firewoodBonus: 0.65,
        hazard: "wind-chill",
        pros: "Unmatched 360° visibility for compass sightings, mirror flashes, and smoke signals.",
        cons: "Brutal alpine wind chill (-10°F), scarce firewood, and rough footing in the dark.",
        mikeTip: "Great lookout for signaling or taking a compass bearing, but brutal to sleep on after sunset."
      }
    ],

    shelters: [
      {
        id: "tarp-aframe",
        photo: "assets/build-tarp-aframe.jpg",
        photoCaption: "Tarp A-frame pitched tight between two pines.",
        name: "Tarp A-Frame",
        requires: ["tarp"],
        bonusTools: ["paracord", "knife"],
        protection: 85,
        rainBlock: 0.92,
        warmthBonus: 7,
        energyCost: 12,
        timeMin: 35,
        desc: "Tight ridgeline pitch that sheds rain, sleet, and mountain gusts while leaving room for a reflector fire out front."
      },
      {
        id: "lean-to",
        photo: "assets/build-lean-to.jpg",
        photoCaption: "Pine-bough lean-to with a thick evergreen roof.",
        name: "Pine-Bough Lean-To",
        requires: [],
        bonusTools: ["knife", "saw", "paracord"],
        protection: 72,
        rainBlock: 0.72,
        warmthBonus: 6,
        energyCost: 22,
        timeMin: 55,
        desc: "Sturdy angled timber frame shingled with evergreen boughs to block wind and bounce campfire warmth onto your bed."
      },
      {
        id: "debris-hut",
        photo: "assets/build-lean-to.jpg",
        photoCaption: "Natural evergreen shelter — a debris hut uses the same boughs and needle bedding, piled thick.",
        name: "Insulated Debris Hut",
        requires: [],
        bonusTools: ["knife"],
        protection: 82,
        rainBlock: 0.78,
        warmthBonus: 10,
        energyCost: 30,
        timeMin: 75,
        desc: "Zero-gear survival cocoon packed 2 feet thick with dry pine needles and leaves—traps body heat even without fire."
      },
      {
        id: "emergency-bivy",
        photo: "assets/skill-firstaid.jpg",
        photoCaption: "Emergency warmth kit — use a bivy with dry insulation and first-aid supplies to stop heat loss.",
        name: "Emergency Thermal Bivy",
        requires: ["bivy"],
        bonusTools: ["tarp"],
        protection: 68,
        rainBlock: 0.65,
        warmthBonus: 11,
        energyCost: 5,
        timeMin: 10,
        desc: "Instant windproof heat-reflective sack—fastest way to stop rapid heat loss when frost hits."
      }
    ],

    tinders: [
      {
        id: "fatwood",
        photo: "assets/skill-fire-lay.jpg",
        photoCaption: "Dry tinder bundle, feathersticks, and kindling ready for sparks.",
        name: "Dry Pine Needles & Fatwood",
        shortName: "Pine & Fatwood",
        catchBonus: 1.25,
        rainResist: 0.85,
        tip: "Resinous pine knots (fatwood) and dry red needles light hot even in a damp breeze."
      },
      {
        id: "aspen-bark",
        photo: "assets/skill-fire-lay.jpg",
        photoCaption: "Fine shredded tinder catches sparks best when kept dry.",
        name: "Paper-Thin Aspen & Birch Bark",
        shortName: "Aspen Bark",
        catchBonus: 1.0,
        rainResist: 0.55,
        tip: "Shredded dry outer bark catches sparks cleanly in fair weather, but soaks quickly in rain."
      },
      {
        id: "damp-duff",
        photo: "assets/skill-fire-lay.jpg",
        photoCaption: "Compare: a good dry fire lay versus damp ground litter.",
        name: "Damp Forest Duff & Twigs",
        shortName: "Damp Duff",
        catchBonus: 0.62,
        rainResist: 0.3,
        tip: "Ground litter holds hidden moisture—expect smoke, stubborn sparks, and slow ignition."
      }
    ],

    waterMethods: [
      {
        id: "boil",
        photo: "assets/skill-water-boil.jpg",
        photoCaption: "Creek water at a rolling boil in a metal pot.",
        name: "Collect & Boil in Metal Pot",
        requires: ["pot"],
        needsFire: true,
        hydrationGain: 40,
        warmthGain: 8,
        energyCost: 6,
        timeMin: 25,
        safe: true,
        desc: "Rolling boil kills 100% of Giardia, bacteria, and viruses—and a warm cup boosts core warmth."
      },
      {
        id: "filter",
        photo: "assets/skill-water-filter.jpg",
        photoCaption: "Squeeze filter purifying creek water into a bottle.",
        name: "Squeeze Water Filter",
        requires: ["filter"],
        needsFire: false,
        hydrationGain: 38,
        warmthGain: 0,
        energyCost: 4,
        timeMin: 10,
        safe: true,
        desc: "Instant 0.1-micron filtration straight from the creek—no fire or waiting required."
      },
      {
        id: "untreated",
        photo: "assets/scene-colorado-fall.jpg",
        photoCaption: "Clear mountain creeks can still carry Giardia — treat before drinking.",
        name: "Drink Untreated Creek Water",
        requires: [],
        needsFire: false,
        hydrationGain: 28,
        warmthGain: -4,
        energyCost: 3,
        timeMin: 8,
        safe: false,
        illnessChance: 0.55,
        desc: "Emergency-only hydration. Crystal-clear alpine creeks can still carry Giardia parasites."
      }
    ],

    foods: [
      {
        id: "forage",
        photo: "assets/skill-forage-rosehips.jpg",
        photoCaption: "Rosehips and pine needles with hot pine-needle tea.",
        name: "Forage Rosehips & Pine Needles",
        requires: [],
        bonusTools: ["pot"],
        energyGain: 18,
        warmthGain: 3,
        firePotWarmthBonus: 9,
        hydrationGain: 8,
        energyCost: 6,
        timeMin: 25,
        desc: "Wild Colorado rosehips and vitamin-rich pine needles. Brew into hot tea with a metal pot & fire for a big warmth lift."
      },
      {
        id: "fishing",
        photo: "assets/scene-colorado-fall.jpg",
        photoCaption: "Clear Colorado mountain creek — trout hold in shaded pools and riffles.",
        name: "Creek Trout Line",
        requires: ["fishing"],
        bonusTools: ["pot", "knife"],
        energyGain: 36,
        cookedBonus: 12,
        warmthGain: 4,
        energyCost: 10,
        timeMin: 35,
        desc: "Work the shaded creek riffles for brook and cutthroat trout. High protein—cook over coals for maximum recovery."
      },
      {
        id: "snare",
        photo: "assets/skill-snare.jpg",
        photoCaption: "Camp snare set along a small-game trail.",
        name: "Camp Snare / Small Game",
        requires: [],
        bonusTools: ["paracord", "knife"],
        energyGain: 28,
        cookedBonus: 10,
        warmthGain: 3,
        energyCost: 14,
        timeMin: 45,
        desc: "Set a trailside snare along pine-squirrel and rabbit runs. Much faster and more reliable with paracord and a knife."
      }
    ],

    firstAidEvents: {
      hypothermia: {
        id: "hypothermia",
        title: "Mild Hypothermia / Cold Exposure",
        severity: "Urgent",
        symptom: "Uncontrollable shivering, clumsy fingers, and dropping core warmth.",
        healthDrain: 2.2,
        choices: [
          {
            id: "correct",
            label: "Get into dry shelter, insulate from the ground, build fire, and sip warm liquid",
            correct: true,
            feedback: "Spot on! Stopping heat loss first (shelter + ground insulation) and gently rewarming with fire and warm fluids is textbook field care."
          },
          {
            id: "rub-snow",
            label: "Vigorously rub cold hands and arms to force blood back to the skin",
            correct: false,
            feedback: "Careful—vigorous rubbing can push cold blood from limbs back to the core ('afterdrop') and damage chilled tissue. Insulate and rewarm gently instead."
          },
          {
            id: "sprint",
            label: "Pack up and hike fast uphill immediately to generate body heat",
            correct: false,
            feedback: "Risky move—heavy exertion burns your last glycogen reserves and sweat chills you faster once you stop. Stabilize warmth at camp first."
          }
        ]
      },
      dehydration: {
        id: "dehydration",
        title: "Severe Dehydration & Altitude Headache",
        severity: "Urgent",
        symptom: "Dry mouth, pounding headache, dizziness, and sluggish decision-making.",
        healthDrain: 1.9,
        choices: [
          {
            id: "correct",
            label: "Pause exertion, rest in shelter, and sip treated water steadily",
            correct: true,
            feedback: "Right call! Steady sips of safe water (plus electrolytes if you packed a First-Aid Kit) restore blood volume without triggering nausea."
          },
          {
            id: "gulp-raw",
            label: "Gulp down untreated creek water as fast as possible",
            correct: false,
            feedback: "Untreated water risks Giardia, which causes severe fluid loss later, and gulping cold water too fast can trigger vomiting."
          },
          {
            id: "push-through",
            label: "Ignore the headache and push harder to finish camp chores first",
            correct: false,
            feedback: "High-altitude dehydration accelerates fatigue and hypothermia. Treat hydration before heavy work."
          }
        ]
      },
      laceration: {
        id: "laceration",
        title: "Minor Woodcraft Laceration",
        severity: "Moderate",
        symptom: "Clean slice across the forearm from splitting deadfall—steady bleeding.",
        healthDrain: 1.5,
        choices: [
          {
            id: "correct",
            label: "Apply firm direct pressure, rinse with clean/boiled water, and bandage",
            correct: true,
            feedback: "Textbook field care! Direct pressure stops bleeding, clean water flushes debris, and a clean wrap prevents infection."
          },
          {
            id: "moss",
            label: "Pack the cut with damp forest moss to soak up the blood",
            correct: false,
            feedback: "Never pack open wounds with unsterile soil or moss—that invites serious backcountry infection. Use direct pressure and clean water."
          },
          {
            id: "ignore",
            label: "Wipe it on your sleeve and keep chopping firewood",
            correct: false,
            feedback: "Even small cuts lose heat and get infected fast in the woods. Take two minutes to stop bleeding and dress it properly."
          }
        ]
      },
      "sprained-ankle": {
        id: "sprained-ankle",
        title: "Twisted Ankle",
        severity: "Urgent",
        symptom: "Swollen, tender ankle after slipping on loose scree—weight-bearing hurts.",
        healthDrain: 1.3,
        blocksHiking: true,
        choices: [
          {
            id: "correct",
            label: "Follow the STOP rule: Rest, cool & elevate, wrap snug, stay put and signal for help",
            correct: true,
            feedback: "Smart judgment! Moving on an unstable ankle risks a severe fracture or fall. Stabilize camp and bring rescue to you."
          },
          {
            id: "hike-out",
            label: "Lace the boot loose and hike downhill toward the trailhead right away",
            correct: false,
            feedback: "Hiking downhill multiplies ankle torque and often turns a mild sprain into a crippling injury miles from shelter."
          },
          {
            id: "hot-soak",
            label: "Soak the freshly swollen ankle in hot water near the fire",
            correct: false,
            feedback: "Heat increases acute swelling on a fresh sprain. Use cool creek compresses, elevation, and a snug wrap instead."
          }
        ]
      },
      giardia: {
        id: "giardia",
        title: "Waterborne Stomach Illness",
        severity: "Moderate",
        symptom: "Cramps and nausea after drinking untreated creek water—draining Hydration and Energy.",
        healthDrain: 1.8,
        choices: [
          {
            id: "correct",
            label: "Rest in shelter and take small, frequent sips of boiled or filtered water",
            correct: true,
            feedback: "Good recovery plan—staying hydrated with safe treated water is the #1 defense against backcountry GI illness."
          },
          {
            id: "stop-drinking",
            label: "Stop drinking water completely until your stomach settles",
            correct: false,
            feedback: "Stopping fluids leads straight to dangerous dehydration at altitude. Sip safe water slowly instead."
          },
          {
            id: "raw-again",
            label: "Drink cold untreated creek water to cool your stomach",
            correct: false,
            feedback: "More untreated water adds more parasites. Always boil or filter first."
          }
        ]
      }
    },

    signalMethods: [
      {
        id: "smoke-signal",
        photo: "assets/skill-rescue-nav.jpg",
        photoCaption: "A smoke column rising from camp, visible across the valley.",
        name: "Green-Bough Smoke Signal",
        requires: [],
        needsFire: true,
        needsDaylight: true,
        rescueGain: 34,
        energyCost: 8,
        timeMin: 20,
        desc: "Pile green pine boughs onto hot coals to send up a thick white smoke column visible for miles across the valley."
      },
      {
        id: "tarp-meadow",
        photo: "assets/skill-rescue-nav.jpg",
        photoCaption: "Bright colors and open ground help searchers spot you.",
        name: "High-Visibility Tarp Layout",
        requires: ["tarp"],
        needsFire: false,
        needsDaylight: true,
        rescueGain: 30,
        energyCost: 7,
        timeMin: 15,
        desc: "Anchor your bright tarp flat in an open clearing so search aircraft can spot the geometric contrast from above."
      },
      {
        id: "whistle-mirror",
        photo: "assets/skill-rescue-nav.jpg",
        photoCaption: "Signal mirror and compass laid out for rescue signaling.",
        name: "3-Blast Whistle & Signal Mirror",
        requires: ["signal"],
        needsFire: false,
        needsDaylight: false,
        rescueGain: 38,
        sweepBonus: 22,
        energyCost: 4,
        timeMin: 10,
        desc: "Three sharp whistle blasts (universal distress signal) paired with aimed mirror flashes—huge bonus during a passing SAR aircraft sweep!"
      }
    ],

    navScenarios: [
      {
        id: "creek-valley",
        title: "Follow the Drainage to Trailhead",
        clue: "The mountain creek flows due South (180°) toward the highway valley. The jagged snow-capped peak sits due West (270°). Your map briefing placed the Trailhead parking lot Southeast—halfway between East and South.",
        targetBearing: 135,
        targetLabel: "SE (135°)",
        hint: "East is 90°, South is 180°. Halfway between them is Southeast (135°)."
      },
      {
        id: "afternoon-sun",
        title: "Late-Afternoon Sun & Ridge Bearing",
        clue: "In Colorado's northern hemisphere, the late-afternoon sun drops toward the West-Southwest. The ranger station lies straight across the aspen saddle to the Northeast—directly opposite Southwest.",
        targetBearing: 45,
        targetLabel: "NE (45°)",
        hint: "North is 0°, East is 90°. Northeast sits right at 45°."
      },
      {
        id: "divide-saddle",
        title: "Continental Divide Saddle",
        clue: "The snow-covered Continental Divide runs North-to-South directly behind you to the West (270°). To descend off the ridge back to the main forest road, travel straight away from the Divide—due East.",
        targetBearing: 90,
        targetLabel: "E (90°)",
        hint: "Directly opposite West (270°) is due East (90°)."
      },
      {
        id: "creek-fork",
        title: "Upper Creek Fork Bearing",
        clue: "Looking downstream, the valley opens to the South (180°). You hiked in from the North-Northwest trailhead along the timberline bench—halfway between West and North.",
        targetBearing: 315,
        targetLabel: "NW (315°)",
        hint: "West is 270°, North is 360°/0°. Northwest sits right at 315°."
      },
      {
        id: "meadow-exit",
        title: "South-Facing Meadow Exit",
        clue: "Moss and damp shade cling to the North side of the big spruce trunks. The county gravel road runs East-West along the valley floor directly South of your camp.",
        targetBearing: 180,
        targetLabel: "S (180°)",
        hint: "Directly opposite North (0°) is due South (180°)."
      }
    ],

    challenges: [
      {
        id: "sunset-freeze",
        number: 1,
        name: "Beat the Sunset Freeze",
        difficulty: "Beginner",
        toolLimit: 5,
        recommendedTools: ["knife", "ferro", "tarp", "paracord", "pot"],
        startHour: 15.0,
        startWeather: "clear",
        baseTemp: 46,
        nightLow: 26,
        brief: "It's 3:00 PM in late October and the sun drops behind the ridge at 5:45 PM. Pick a dry camp spot, build shelter, and get a fire going before frost drops the temperature to 26°F.",
        goalText: "Build a shelter, ignite a fire, and stay warm past 9:00 PM (Warmth ≥ 35%).",
        winCheck: function (s) {
          return s.shelter && s.fireLitEver && s.elapsedHours >= 6 && s.warmth >= 35;
        },
        progressText: function (s) {
          const parts = [];
          parts.push(s.shelter ? "✓ Shelter" : "○ Build Shelter");
          parts.push(s.fireLitEver ? "✓ Fire Lit" : "○ Ignite Fire");
          parts.push(s.elapsedHours >= 6 ? "✓ Past 9:00 PM" : "○ Survive " + Math.max(0, (6 - s.elapsedHours)).toFixed(1) + "h to 9 PM");
          return parts.join(" · ");
        }
      },
      {
        id: "clear-creek",
        number: 2,
        name: "Clear Creek, Safe Water",
        difficulty: "Beginner",
        toolLimit: 5,
        recommendedTools: ["pot", "filter", "ferro", "knife", "tarp"],
        startHour: 10.5,
        startWeather: "clear",
        baseTemp: 50,
        nightLow: 30,
        startHydration: 52,
        brief: "You hiked hard up to 10,200 feet and ran your bottle dry. Mountain streams look crystal clear, but untreated water risks Giardia. Secure safe drinking water twice and stabilize camp.",
        goalText: "Purify & drink safe water 2×, ignite a fire, and keep Hydration ≥ 55% for 6 hours.",
        winCheck: function (s) {
          return s.safeWaters >= 2 && s.fireLitEver && s.elapsedHours >= 6 && s.hydration >= 55;
        },
        progressText: function (s) {
          return (
            (s.safeWaters >= 2 ? "✓" : "○") + " Safe Water (" + s.safeWaters + "/2) · " +
            (s.fireLitEver ? "✓ Fire" : "○ Ignite Fire") + " · " +
            (s.elapsedHours >= 6 ? "✓ 6h Reached" : "○ " + Math.max(0, (6 - s.elapsedHours)).toFixed(1) + "h left")
          );
        }
      },
      {
        id: "mountain-squall",
        number: 3,
        name: "Mountain Squall",
        difficulty: "Intermediate",
        toolLimit: 5,
        recommendedTools: ["tarp", "paracord", "ferro", "knife", "bivy"],
        startHour: 13.0,
        startWeather: "squall",
        baseTemp: 39,
        nightLow: 25,
        brief: "Dark clouds roll over the Divide with cold rain, sleet, and 28 mph gusts. Avoid widowmakers and cold sinks, pick resinous tinder, keep your fire alive, and prevent hypothermia.",
        goalText: "Pitch a wind-safe shelter, light a fire in the squall, and hold Warmth ≥ 35% through 8:00 PM.",
        winCheck: function (s) {
          return s.shelter && s.fireLitEver && s.elapsedHours >= 7 && s.warmth >= 35 && !s.activeCondition;
        },
        progressText: function (s) {
          return (
            (s.shelter ? "✓ Shelter" : "○ Shelter") + " · " +
            (s.fireLitEver ? "✓ Fire" : "○ Wet-Weather Fire") + " · " +
            (s.elapsedHours >= 7 ? "✓ Storm Cleared" : "○ " + Math.max(0, (7 - s.elapsedHours)).toFixed(1) + "h to 8 PM")
          );
        }
      },
      {
        id: "stop-and-signal",
        number: 4,
        name: "Twisted Ankle — STOP & Signal",
        difficulty: "Intermediate",
        toolLimit: 5,
        recommendedTools: ["firstaid", "signal", "tarp", "ferro", "pot"],
        startHour: 11.0,
        startWeather: "breezy",
        baseTemp: 47,
        nightLow: 28,
        startCondition: "sprained-ankle",
        brief: "You rolled your ankle on loose scree two miles off the trail. Follow the backcountry STOP rule: treat the injury properly, stabilize camp, and bring Search & Rescue to you.",
        goalText: "Treat your twisted ankle properly and reach 100% Rescue Readiness via signaling.",
        winCheck: function (s) {
          return s.treatedConditions >= 1 && s.rescueProgress >= 100;
        },
        progressText: function (s) {
          return (
            (s.treatedConditions >= 1 ? "✓ Ankle Treated" : "○ Treat Ankle (First Aid)") + " · " +
            "Rescue Signal: " + Math.round(s.rescueProgress) + "%"
          );
        }
      },
      {
        id: "minimalist-night",
        number: 5,
        name: "Minimalist 3-Tool Night",
        difficulty: "Advanced",
        toolLimit: 3,
        recommendedTools: ["knife", "ferro", "pot"],
        startHour: 16.0,
        startWeather: "clear",
        baseTemp: 42,
        nightLow: 23,
        brief: "Only THREE tools in your pack and sunset is under two hours away. Lean on tool synergy, smart site selection, and natural bushcraft to survive until 6:00 AM sunrise.",
        goalText: "Survive until Day 2 · 6:00 AM (14h) with Warmth ≥ 30% and Health ≥ 40%.",
        winCheck: function (s) {
          return s.elapsedHours >= 14 && s.warmth >= 30 && s.health >= 40;
        },
        progressText: function (s) {
          return (
            (s.shelter ? "✓ Shelter" : "○ Shelter") + " · " +
            (s.fireLitEver ? "✓ Fire" : "○ Fire") + " · " +
            "Sunrise in " + Math.max(0, (14 - s.elapsedHours)).toFixed(1) + "h"
          );
        }
      },
      {
        id: "backcountry-48h",
        number: 6,
        name: "48-Hour Backcountry Self-Rescue",
        difficulty: "Master",
        toolLimit: 5,
        recommendedTools: ["knife", "ferro", "pot", "tarp", "compass"],
        startHour: 9.0,
        startWeather: "clear",
        baseTemp: 48,
        nightLow: 24,
        shiftWeather: true,
        brief: "The complete Colorado Fall test. Weather shifts from crisp sun to an afternoon squall and a freezing night. Manage all six survival pillars—then either signal Search & Rescue to 100% OR navigate safely back to the Trailhead.",
        goalText: "Establish shelter & fire, then achieve Rescue (100% Signal) OR Compass Self-Rescue.",
        winCheck: function (s) {
          return s.shelter && s.fireLitEver && (s.rescueProgress >= 100 || s.selfRescued);
        },
        progressText: function (s) {
          return (
            (s.shelter ? "✓ Shelter" : "○ Shelter") + " · " +
            (s.fireLitEver ? "✓ Fire" : "○ Fire") + " · " +
            "Signal " + Math.round(s.rescueProgress) + "% or Compass Nav"
          );
        }
      }
    ],

    manualEntries: [
      {
        id: "m-stop",
        photo: "assets/scene-colorado-fall.jpg",
        photoCaption: "Stop, sit, and read the terrain before deciding to stay or move.",
        category: "Rescue & Nav",
        title: "The Backcountry STOP Rule",
        badge: "Core Principle",
        summary: "Sit · Think · Observe · Plan — the first 5 minutes determine whether an outing stays safe.",
        body: "When lost, injured, or caught by fast Colorado weather, panic burns energy and pushes people into bad terrain. Sit down, drink safe water, check daylight and gear, observe wind and landmarks, and decide whether to stay put and signal or navigate out safely."
      },
      {
        id: "m-sites",
        photo: "assets/scene-colorado-fall.jpg",
        photoCaption: "Creek bottoms, timber, and higher benches — each site has trade-offs.",
        category: "Shelter",
        title: "Reading Colorado Fall Camp Sites",
        badge: "Terrain",
        summary: "Avoid cold-air creek sinks and overhead dead-standing widowmakers.",
        body: "Cold air is heavier than warm air and drains down into creek bottoms after sunset—often 8–10°F colder than a sheltered pine bench 40 feet higher. Always look UP before pitching camp to spot dead-standing limbs ('widowmakers') that snap in mountain gusts."
      },
      {
        id: "m-shelters",
        photo: "assets/build-lean-to.jpg",
        photoCaption: "Pine-bough lean-to; compare with the tarp A-frame build.",
        category: "Shelter",
        title: "Tarp A-Frame vs. Natural Shelters",
        badge: "Build Guide",
        summary: "Match your shelter to your kit, daylight left, and incoming weather.",
        body: "A Ripstop Tarp + 550 Paracord builds a storm-proof A-Frame in ~35 minutes. Without a tarp, a Pine-Bough Lean-To reflects campfire heat well, while a 2-foot-thick Debris Hut traps body warmth even without a fire—critical in minimalist kits."
      },
      {
        id: "m-fire-tinder",
        photo: "assets/skill-fire-lay.jpg",
        photoCaption: "Bird's-nest tinder bundle, feathersticks, teepee kindling, and ferro rod.",
        category: "Fire & Water",
        title: "Tinder Selection & Spark Control",
        badge: "Firecraft",
        summary: "Resinous pine fatwood beats damp forest duff every single time.",
        body: "90% of failed campfires come from weak tinder prep. Look for dead lower pine branches and resin-rich fatwood knots that light even in damp air. Keep a ferro rod dry or wipe it clean, strike firmly with a knife spine, and feed gentle steady airflow once the ember catches."
      },
      {
        id: "m-water-safety",
        photo: "assets/skill-water-boil.jpg",
        photoCaption: "Boiling creek water in a metal pot; a squeeze filter is the no-fire option.",
        category: "Fire & Water",
        title: "Mountain Creek Water Purification",
        badge: "Hydration",
        summary: "Clear alpine water can still harbor Giardia—always boil or filter.",
        body: "Snowmelt and mountain creeks look pristine, but wildlife upstream introduces Giardia and bacteria. Bring water to a rolling boil in a single-wall metal pot (1 minute at altitude) OR use a 0.1-micron squeeze filter. Boiling also gives you a warm drink that lifts core body temperature."
      },
      {
        id: "m-fall-food",
        photo: "assets/skill-forage-rosehips.jpg",
        photoCaption: "Rosehips, pine needles, and hot pine-needle tea.",
        category: "Food & First Aid",
        title: "Colorado Fall Food & Warm Tea",
        badge: "Foraging & Fishing",
        summary: "Rosehips, pine-needle tea, creek trout, and camp snares.",
        body: "While you can survive days without food, calories fuel body heat in sub-freezing nights. Wild rosehips cling to bushes well into October, green pine needles brew into vitamin-C-rich hot tea, and clear mountain creeks hold brook and cutthroat trout."
      },
      {
        id: "m-first-aid",
        photo: "assets/skill-firstaid.jpg",
        photoCaption: "Field first-aid kit with bandage and elastic wrap ready.",
        category: "Food & First Aid",
        title: "Field First Aid: Cold, Cuts & Ankles",
        badge: "Medical",
        summary: "Real-world priorities: stop heat loss, stop bleeding, and never hike out on a bad sprain.",
        body: "Mild hypothermia requires dry shelter, ground insulation, gentle rewarming, and warm fluids—never vigorous snow-rubbing. For cuts, apply firm direct pressure and rinse with clean boiled water. For a twisted ankle, follow STOP, cool/elevate/wrap, and signal for rescue."
      },
      {
        id: "m-signaling",
        photo: "assets/skill-rescue-nav.jpg",
        photoCaption: "Signal mirror and a rescue smoke column across the valley.",
        category: "Rescue & Nav",
        title: "Signaling Search & Rescue",
        badge: "Rescue",
        summary: "Make yourself big, bright, loud, and smoky during daylight and aircraft sweeps.",
        body: "Three whistle blasts is the universal distress call. A signal mirror flash can be seen over 10 miles away from an aircraft. On the ground, pile green pine boughs onto hot coals for a thick white daytime smoke column, and stake a bright tarp flat in an open meadow."
      },
      {
        id: "m-compass",
        photo: "assets/skill-rescue-nav.jpg",
        photoCaption: "Baseplate compass on a topo map for taking a trailhead bearing.",
        category: "Rescue & Nav",
        title: "Compass Bearings & Drainage Reading",
        badge: "Navigation",
        summary: "Combine a compass bearing with creek drainages, ridges, and sun angle.",
        body: "Only self-rescue on foot when you have daylight, Warmth ≥ 45%, Hydration ≥ 40%, and no ankle injury. Remember cardinal degrees: North = 0°/360°, East = 90°, South = 180°, West = 270°. In Colorado, the sun arcs across the southern sky and creeks drain downhill toward main valley roads."
      }
    ]
  };
})();

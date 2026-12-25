/* Track & Sign — Colorado Rockies Region Pack
 * Registers into window.TS_REGIONS["colorado-rockies"] so future region packs drop right in.
 * "photos" is the image catalog: each entry is a relative path to a realistic image.
 * If an entry is ever left empty (""), the built-in illustration is used as a fallback.
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";

  window.TS_REGIONS = window.TS_REGIONS || {};

  window.TS_REGIONS["colorado-rockies"] = {
    id: "colorado-rockies",
    name: "Colorado Rockies",
    subtitle: "Colorado Rockies Edition",
    elevation: "7,500–11,500 ft · Montane to Subalpine",

    /* ---------- Drop-in photo catalog (empty = placeholder SVG) ---------- */
    photos: {
      scenery: { trail: "assets/scene-main-trail.jpg", home: "assets/scene-hero.jpg" },
      species: {
        "black-bear":    { track: "assets/track-black-bear.jpg", scat: "assets/scat-black-bear.jpg", sign: "assets/sign-black-bear.jpg" },
        "mountain-lion": { track: "assets/track-mountain-lion.jpg", scat: "assets/scat-mountain-lion.jpg", sign: "assets/sign-mountain-lion.jpg" },
        "elk":           { track: "assets/track-elk.jpg", scat: "assets/scat-elk.jpg", sign: "assets/sign-elk.jpg" },
        "mule-deer":     { track: "assets/track-mule-deer.jpg", scat: "assets/scat-mule-deer.jpg", sign: "assets/sign-mule-deer.jpg" },
        "coyote":        { track: "assets/track-coyote.jpg", scat: "assets/scat-coyote.jpg", sign: "assets/sign-coyote.jpg" },
        "moose":         { track: "assets/track-moose.jpg", scat: "assets/scat-moose.jpg", sign: "assets/sign-moose.jpg" },
        "red-fox":       { track: "assets/track-red-fox.jpg", scat: "assets/scat-red-fox.jpg", sign: "assets/sign-red-fox.jpg" },
        "snowshoe-hare": { track: "assets/track-snowshoe-hare.jpg", scat: "assets/scat-snowshoe-hare.jpg", sign: "assets/sign-snowshoe-hare.jpg" }
      },
      plants: {
        "rose-hips": "assets/plant-rose-hips.jpg",
        "baneberry": "assets/plant-baneberry.jpg"
      },
      /* Wildlife Camera Sighting photos */
      sightings: {
        "elk": "assets/sighting-elk.jpg",
        "black-bear": "assets/sighting-black-bear.jpg",
        "mountain-lion": "assets/sighting-mountain-lion.jpg",
        "moose": "assets/sighting-moose.jpg",
        "mule-deer": "assets/sighting-mule-deer.jpg",
        "coyote": "assets/sighting-coyote.jpg",
        "red-fox": "assets/sighting-red-fox.jpg",
        "snowshoe-hare": "assets/sighting-snowshoe-hare.jpg"
      },
      sceneryHunt: "assets/scene-branching-trail.jpg"
    },

    /* ---------- Trail hotspots on the interactive map ---------- */
    hotspots: [
      { id: "mud-bank",    label: "Mud Bank",         x: 0.20, y: 0.66, substrate: "soft creek mud" },
      { id: "switchback",  label: "Dusty Switchback", x: 0.47, y: 0.56, substrate: "fine trail dust" },
      { id: "aspen",       label: "Aspen Trunk",      x: 0.70, y: 0.40, substrate: "aspen grove" },
      { id: "snow",        label: "Snowy Clearing",   x: 0.30, y: 0.30, substrate: "packed spring snow" },
      { id: "creek",       label: "Creek Edge",       x: 0.80, y: 0.74, substrate: "wet sand & gravel" },
      { id: "willow",      label: "Willow Thicket",   x: 0.56, y: 0.82, substrate: "willow bottom" }
    ],

    /* ---------- Species ---------- */
    species: [
      {
        id: "black-bear", name: "Black Bear", latin: "Ursus americanus", group: "Predator", icon: "🐻",
        track: {
          sizeIn: 6, sizeLabel: "Hind foot 5–7 in (13–18 cm) long; front foot shorter & wider",
          claws: "Yes — 5 claw marks usually show just ahead of the toes",
          gait: "Hind foot steps into or just past the front print; slightly pigeon-toed walk",
          shape: "5 toes in a curved arc ahead of a wide, human-like heel pad",
          summary: "Big, flat, human-looking hind print with 5 toes and claw marks."
        },
        scat: {
          sizeLabel: "1.5–2.5 in (4–6 cm) diameter, 5–12 in long",
          shape: "Large tubular pile or loose patty, often full of berries, seeds, grass, or insect parts",
          summary: "Large, blunt-ended tube packed with berries and seeds."
        },
        sign: {
          sizeLabel: "Claw marks often 3–6 ft up an aspen trunk",
          shape: "Vertical claw gouges & bite marks on aspen bark; flipped rotten logs and torn-apart stumps",
          summary: "Clawed aspen bark, flipped logs, shredded stumps."
        },
        habitat: "Aspen groves, oak brush, mixed forest, and berry patches from foothills to subalpine.",
        lookAlikes: "Human barefoot print (no claws, different toe arc); grizzly (rare in Colorado — longer, straighter claw marks).",
        safety: "Make calm noise on blind corners, keep bear spray handy, never approach cubs, and store food in a bear canister or hung properly.",
        mikeTip: "Count the toes: bears show 5, and the little claw dots sit just in front of each toe."
      },
      {
        id: "mountain-lion", name: "Mountain Lion", latin: "Puma concolor", group: "Predator", icon: "🐆",
        track: {
          sizeIn: 3.5, sizeLabel: "3–4 in (8–10 cm) wide",
          claws: "No — cats retract their claws, so no claw marks show",
          gait: "Direct register walk: hind foot lands neatly in the front print; straight trail",
          shape: "Round, 4 toes, with a heel pad that has 3 lobes on the rear edge and 2 on the front",
          summary: "Round 4-toed print, no claws, 3-lobed rear heel pad."
        },
        scat: {
          sizeLabel: "About 1–1.5 in (2.5–4 cm) diameter",
          shape: "Segmented tube with blunt or slightly tapered ends, full of hair and bone fragments; often partly buried by a scrape",
          summary: "Segmented, hair-and-bone filled, often covered by a scrape."
        },
        sign: {
          sizeLabel: "Scrape mounds about 8–12 in long",
          shape: "Scraped dirt/needle mounds (sometimes with scat or urine), plus clawed tree trunks and cached kills covered with debris",
          summary: "Ground scrape mounds and clawed trees."
        },
        habitat: "Rocky canyons, ridges, and forest edges where mule deer — their main prey — are common.",
        lookAlikes: "Bobcat (smaller, ~2 in), large dog (shows claws, more oval, single-lobed heel front).",
        safety: "If you see a lion: stop, stand tall, make yourself look big, keep eye contact, speak firmly, and back away slowly. Never run. Pick up small children.",
        mikeTip: "No claws + round shape + 3 bumps on the back of the heel = cat."
      },
      {
        id: "elk", name: "Rocky Mountain Elk", latin: "Cervus canadensis", group: "Hoofed", icon: "🦌",
        track: {
          sizeIn: 4, sizeLabel: "3.5–4.5 in (9–11 cm) long",
          claws: "Dewclaws show behind the hoof in soft mud or deep snow",
          gait: "Walking trail; hooves may drag and leave slide marks in snow",
          shape: "Large, rounded, 2-part cloven hoof with blunt, rounded tips",
          summary: "Large rounded cloven hoof, blunt tips."
        },
        scat: {
          sizeLabel: "Pellets about 0.5–0.8 in (1.3–2 cm) long",
          shape: "Piles of dark acorn- or olive-shaped pellets (dimpled on one end) in winter; moist clumps or patties in lush summer",
          summary: "Dark acorn/olive pellet piles; summer clumps."
        },
        sign: {
          sizeLabel: "Rubbed bark typically 4–6 ft (1.2–1.8 m) above ground",
          shape: "High rubbed saplings with shredded bark from antlers (late summer/fall), plus wallows",
          summary: "High rubbed saplings, 4–6 ft up."
        },
        habitat: "Meadows, aspen parks, and open forest; herds move to lower elevations in winter.",
        lookAlikes: "Moose (larger, more elongated & pointed hoof), mule deer (smaller, more pointed).",
        safety: "Give elk lots of space, especially during the fall rut and spring calving — bulls and cows can charge.",
        mikeTip: "Elk hooves are rounded like a spoon; deer hooves come to a sharper point."
      },
      {
        id: "mule-deer", name: "Mule Deer", latin: "Odocoileus hemionus", group: "Hoofed", icon: "🦌",
        track: {
          sizeIn: 2.75, sizeLabel: "2.5–3 in (6–8 cm) long",
          claws: "Dewclaws rarely show except in deep snow or mud",
          gait: "Walking or stotting (bounding) trail with all four feet landing together",
          shape: "Smaller, pointed, heart-shaped cloven hoof",
          summary: "Smaller pointed heart-shaped cloven hoof."
        },
        scat: {
          sizeLabel: "Pellets about 0.4–0.6 in (1–1.5 cm) long",
          shape: "Small piles of dark pellets, often pointed at one end",
          summary: "Smaller dark pointed pellet piles."
        },
        sign: {
          sizeLabel: "Rubbed bark typically 2–4 ft (0.6–1.2 m) above ground",
          shape: "Lower rubs on shrubs and small saplings; browsed twigs with ragged, torn ends",
          summary: "Lower shrub/sapling rubs, 2–4 ft up."
        },
        habitat: "Foothills, shrublands, forest edges, and aspen stands.",
        lookAlikes: "Elk (larger, rounder), bighorn sheep (more blocky, squared hoof).",
        safety: "Watch for deer crossing trails and roads at dawn and dusk; give does with fawns space.",
        mikeTip: "Deer tear twigs off, leaving ragged ends; rabbits and hares clip them clean at 45°."
      },
      {
        id: "coyote", name: "Coyote", latin: "Canis latrans", group: "Predator", icon: "🐺",
        track: {
          sizeIn: 2.5, sizeLabel: "2.2–2.7 in (5.5–7 cm) long",
          claws: "Yes — front claw marks usually show",
          gait: "Very straight, efficient trail; often trots in a nearly single line",
          shape: "Narrow oval 4-toed print; an X can be drawn in the negative space between toes and heel pad",
          summary: "Narrow oval, claws, X-shaped negative space."
        },
        scat: {
          sizeLabel: "About 0.75–1 in (2–2.5 cm) diameter",
          shape: "Twisted, rope-like tube with tapered ends, full of hair, bone bits, and berries; often dropped right in the trail center",
          summary: "Twisted rope-like hair/berry scat on trail center."
        },
        sign: {
          sizeLabel: "Scat deposits on trail centers, rocks, and trail junctions",
          shape: "Scent-marking spots along trails, scratched ground near scat, and group yip-howls at dusk",
          summary: "Trail-center scent marks and scratches."
        },
        habitat: "Almost everywhere — meadows, forest edges, foothills, and even near towns.",
        lookAlikes: "Domestic dog (wider, rounder, sloppier trail), red fox (smaller), mountain lion (rounder, no claws).",
        safety: "Coyotes usually avoid people. Keep dogs leashed and never feed wildlife.",
        mikeTip: "Draw an X between the toes and heel: if it fits cleanly, think coyote or fox."
      },
      {
        id: "moose", name: "Moose", latin: "Alces alces", group: "Hoofed", icon: "🫎",
        track: {
          sizeIn: 6, sizeLabel: "5–7 in (13–18 cm) long",
          claws: "Dewclaws often show behind the hoof, especially in mud or snow",
          gait: "Long stride; deep prints in mud and snow",
          shape: "Huge, elongated, pointed 2-part cloven hoof",
          summary: "Huge elongated pointed cloven hoof with dewclaws."
        },
        scat: {
          sizeLabel: "Pellets about 0.8–1.2 in (2–3 cm) long",
          shape: "Large oval or blocky pellets, tan to brown and fibrous like wood chips when browsing on twigs (winter); clumps in summer",
          summary: "Large tan/brown fibrous wood-chip oval pellets."
        },
        sign: {
          sizeLabel: "Bark stripping and broken branches often 5–8 ft up",
          shape: "High stripped willow and aspen bark, broken shrub stems, and browsed willow tops",
          summary: "High stripped willow/aspen bark."
        },
        habitat: "Willow bottoms, marshy creek edges, and subalpine forest near water.",
        lookAlikes: "Elk (smaller, rounder hoof; darker pellets).",
        safety: "Moose can be aggressive, especially cows with calves and bulls in the rut. Give them a wide berth and keep dogs away.",
        mikeTip: "Near willows, look for long pointed hooves and bark stripped high up — that's moose country."
      },
      {
        id: "red-fox", name: "Red Fox", latin: "Vulpes vulpes", group: "Predator", icon: "🦊",
        track: {
          sizeIn: 2, sizeLabel: "1.7–2.2 in (4–5.5 cm) long",
          claws: "Yes — small claw marks usually show",
          gait: "Neat, straight trotting line; often walks along logs and ridges",
          shape: "Small, delicate oval 4-toed print; in winter, fur fills the heel so it looks like a single bar across",
          summary: "Small delicate oval with furry bar-shaped heel pad."
        },
        scat: {
          sizeLabel: "About 0.5–0.75 in (1.3–2 cm) diameter",
          shape: "Small twisted tube with tapered ends, containing fur, berries, and seeds; often left on rocks or logs",
          summary: "Small tapered scat with fur/berries on rocks or logs."
        },
        sign: {
          sizeLabel: "Small scent marks on raised spots",
          shape: "Scat on prominent rocks, logs, or trail edges; small digs where it pounced on rodents under snow",
          summary: "Scent marks on rocks/logs and pounce holes."
        },
        habitat: "Forest edges, meadows, and high country; more common in northern and mountain Colorado.",
        lookAlikes: "Coyote (larger), gray fox (similar size).",
        safety: "Foxes are shy. Watch from a distance and never feed them.",
        mikeTip: "A fox track is like a small coyote track — look for the furry bar across the heel in snow."
      },
      {
        id: "snowshoe-hare", name: "Snowshoe Hare", latin: "Lepus americanus", group: "Small Mammal", icon: "🐇",
        track: {
          sizeIn: 5, sizeLabel: "Hind prints 4–5.5 in (10–14 cm) long",
          claws: "Claws may show; furry feet blur edges in snow",
          gait: "Bounding: the two big hind feet swing forward and land AHEAD of the two small front feet, making a Y / triangle pattern",
          shape: "Huge splayed hind prints in front, small front prints behind",
          summary: "Big hind prints land ahead of small front prints (Y pattern)."
        },
        scat: {
          sizeLabel: "Pellets about 0.3–0.5 in (0.8–1.2 cm) across",
          shape: "Small round, slightly flattened tan-brown pellets, woody and fibrous; often in scattered piles",
          summary: "Small round tan woody pellets."
        },
        sign: {
          sizeLabel: "Clipped twigs within about 2 ft of the ground (higher in deep snow)",
          shape: "Twigs and stems clipped cleanly at a 45° angle, plus packed runways under dense conifers",
          summary: "Clean 45° clipped twigs and runways."
        },
        habitat: "Dense spruce-fir forest, willow thickets, and snowy subalpine clearings.",
        habitatNote: "",
        lookAlikes: "Cottontail (smaller prints), white-tailed jackrabbit (larger, more open country).",
        safety: "Hares are prey for lynx, coyotes, and foxes — hare trails often lead you to predator tracks.",
        mikeTip: "Rabbits and hares fool people: the big back feet land in FRONT of the little front feet."
      }
    ],

    /* ---------- Trail plants ---------- */
    plants: [
      {
        id: "rose-hips", name: "Wild Rose Hips", latin: "Rosa woodsii", group: "Trail Plant", edible: true, icon: "🌹",
        sizeLabel: "Hips about 0.4–0.6 in (1–1.5 cm) across",
        shape: "Bright red-orange, round to pear-shaped fruit with dried flower sepals on top; thorny stems and serrated compound leaves (5–7 leaflets)",
        summary: "Red-orange hips on thorny stems — safe vitamin-C trail food when positively identified.",
        habitat: "Sunny forest edges, stream banks, and open slopes.",
        lookAlikes: "Other red berries — always check for thorns and compound rose leaves.",
        safety: "Edible and rich in vitamin C, but split open and remove the hairy seeds inside. Only eat wild plants you have identified with 100% certainty.",
        mikeTip: "Thorns + 5–7 serrated leaflets + red-orange hip = wild rose."
      },
      {
        id: "baneberry", name: "Western Baneberry / Poison Hemlock", latin: "Actaea rubra / Conium maculatum", group: "Trail Plant", edible: false, icon: "☠️",
        sizeLabel: "Baneberry berries about 0.3 in; hemlock grows 3–8 ft tall",
        shape: "Baneberry: clusters of glossy red or white berries, each with a dark dot, on a leafy woodland plant. Poison hemlock: tall plant with purple-blotched hollow stems and lacy leaves",
        summary: "Toxic look-alikes — do not touch or eat.",
        habitat: "Baneberry: moist shady forest. Poison hemlock: creek banks, ditches, and disturbed ground.",
        lookAlikes: "Can be confused with edible berries or wild carrot/parsley relatives.",
        safety: "Both are poisonous. All parts of baneberry are toxic, and poison hemlock is deadly if eaten. Do not touch, taste, or pick them — admire and move on.",
        mikeTip: "If you're not 100% sure what a plant is, don't touch it and never taste it."
      }
    ],

    /* ---------- Challenges ---------- */
    challenges: [
      {
        id: "warmup", num: 1, title: "Trailhead Warmup", tag: "Tracks 101",
        desc: "Learn the basics on four common tracks: Elk, Mule Deer, Coyote, and Snowshoe Hare.",
        kinds: ["track"], subjects: ["elk", "mule-deer", "coyote", "snowshoe-hare"], count: 6, timed: false
      },
      {
        id: "scat", num: 2, title: "Whose Scat Is That?", tag: "Scat ID",
        desc: "A dedicated scat run: Black Bear, Mountain Lion, Elk, Coyote, Moose, and Snowshoe Hare.",
        kinds: ["scat"], subjects: ["black-bear", "mountain-lion", "elk", "coyote", "moose", "snowshoe-hare"], count: 6, timed: false
      },
      {
        id: "predator", num: 3, title: "Predator Awareness", tag: "Tracks · Scat · Safety",
        desc: "Tell Black Bear, Mountain Lion, and Coyote apart by tracks, scat, and sign — and make the safe call.",
        kinds: ["track", "scat", "sign"], subjects: ["black-bear", "mountain-lion", "coyote"], count: 7, timed: false
      },
      {
        id: "highcountry", num: 4, title: "High Country Sign & Plants", tag: "Rubs · Scrapes · Plants",
        desc: "Read rubs, scrapes, and browse sign, and separate safe Wild Rose Hips from toxic look-alikes.",
        kinds: ["sign", "plant"], subjects: ["black-bear", "mountain-lion", "elk", "mule-deer", "moose", "snowshoe-hare", "red-fox", "coyote", "rose-hips", "baneberry"], count: 8, timed: false
      },
      {
        id: "full", num: 5, title: "Full Backcountry Run", tag: "Mixed · Timed",
        desc: "All 8 species plus trail plants, mixed tracks, scat, and sign — against the clock.",
        kinds: ["track", "scat", "sign", "plant"], subjects: ["black-bear", "mountain-lion", "elk", "mule-deer", "coyote", "moose", "red-fox", "snowshoe-hare", "rose-hips", "baneberry"], count: 10, timed: true, seconds: 240
      }
    ],

    freePractice: {
      id: "free", title: "Free Trail Practice", tag: "Sandbox",
      desc: "Wander the trail at your own pace with every species and sign type. Toggle Timed / Untimed.",
      kinds: ["track", "scat", "sign", "plant"], subjects: ["black-bear", "mountain-lion", "elk", "mule-deer", "coyote", "moose", "red-fox", "snowshoe-hare", "rose-hips", "baneberry"], count: 12, seconds: 300
    },

    /* ---------- Context clue pools ---------- */
    context: {
      "mud-bank":   { elevation: "8,400 ft · Montane", freshness: "Sharp edges — likely left within the last day", habitat: "Soft mud along a slow creek bend" },
      "switchback": { elevation: "9,100 ft · Montane", freshness: "Crisp outline in fine dust — fresh this morning", habitat: "Blind switchback through mixed pine and aspen" },
      "aspen":      { elevation: "9,600 ft · Subalpine edge", freshness: "Bark pale and freshly exposed", habitat: "Mature aspen grove" },
      "snow":       { elevation: "10,800 ft · Subalpine", freshness: "Clean edges in overnight snow", habitat: "Snowy clearing beside spruce-fir forest" },
      "creek":      { elevation: "8,900 ft · Montane", freshness: "Damp, well-defined — recent", habitat: "Gravel creek edge with overhanging shrubs" },
      "willow":     { elevation: "9,300 ft · Willow bottom", freshness: "Freshly broken or stripped stems", habitat: "Dense willow thicket along the creek" }
    },

    /* ---------- Pop-up field questions ---------- */
    questions: [
      {
        id: "q-lion-scrape", topic: "Predator Awareness",
        situation: "On a dusty switchback you find fresh, round, 4-toed tracks about 3.5 inches wide with NO claw marks, a heel pad with 3 lobes on the back edge, and a scraped mound of dirt nearby.",
        question: "What is the best response?",
        choices: [
          "Turn and run back down the trail as fast as you can",
          "Stand tall, make yourself look big, keep eye contact, and back away slowly — never run",
          "Crouch down low to inspect the scrape closely",
          "Follow the tracks to see where the animal went"
        ],
        answer: 1,
        why: "Round 4-toed tracks with no claws and a 3-lobed heel pad, plus a scrape, point to a mountain lion. Running can trigger a chase instinct, and crouching makes you look smaller like prey. Standing tall, looking big, keeping eye contact, and backing away slowly is the safest response."
      },
      {
        id: "q-bear-scat", topic: "Predator Awareness",
        situation: "Rounding a blind switchback, you spot a steaming, berry-filled tubular scat pile about 2 inches thick in the middle of the trail.",
        question: "What should you do?",
        choices: [
          "Stay silent and tiptoe past quickly",
          "Make calm noise, keep bear spray handy, and stay alert so you don't surprise a bear nearby",
          "Leave the trail and bushwhack straight downhill",
          "Taste a berry from the pile to see how fresh it is"
        ],
        answer: 1,
        why: "Large tubular scat packed with berries is classic black bear sign, and steaming means it was left very recently. Most bear encounters go wrong when a bear is surprised at close range, so calm noise warns it you're coming, and bear spray should be within reach."
      },
      {
        id: "q-coyote-vs-lion", topic: "Track ID",
        situation: "Two 4-toed tracks sit side by side in creek mud. Track A is narrow and oval with claw marks and an X-shaped gap between toes and heel. Track B is rounder, shows no claws, and has a 3-lobed rear heel pad.",
        question: "Which identification is correct?",
        choices: [
          "A is Mountain Lion, B is Coyote",
          "Both are domestic dogs",
          "A is Coyote, B is Mountain Lion",
          "A is Black Bear, B is Red Fox"
        ],
        answer: 2,
        why: "Canines like coyotes walk with their claws out, so claw marks show, and their narrow oval tracks leave an X-shaped negative space. Cats retract their claws, so mountain lion tracks show no claw marks, are rounder, and have a heel pad with 3 lobes on the rear edge."
      },
      {
        id: "q-moose-vs-elk", topic: "Track ID",
        situation: "Near a willow-lined creek you find cloven hoof prints about 6 inches long, elongated and pointed, with dewclaws pressed in behind them. Willow bark is stripped high up on the stems.",
        question: "Who left these tracks?",
        choices: ["Rocky Mountain Elk", "Mule Deer", "Moose", "Black Bear"],
        answer: 2,
        why: "Moose hooves are huge (about 5–7 inches), elongated, and pointed, and dewclaws often register. Moose also browse willows and strip bark high up. Elk hooves are smaller (about 3.5–4.5 inches) and more rounded with blunt tips."
      },
      {
        id: "q-hare-direction", topic: "Gait & Pattern",
        situation: "In a snowy clearing you find a bounding trail: pairs of big, splayed 5-inch prints, with pairs of small prints on one side of them.",
        question: "Which way was the Snowshoe Hare traveling?",
        choices: [
          "Toward the small front prints — the big feet land behind",
          "Toward the big hind prints — the big hind feet land AHEAD of the small front feet",
          "Sideways — hares hop perpendicular to their trail",
          "You can't tell direction from a hare trail"
        ],
        answer: 1,
        why: "When a hare or rabbit bounds, its front feet land first, then the long hind feet swing forward and land in front of them. So the big hind prints point in the direction of travel, and the small front prints sit behind them in a Y or triangle pattern."
      },
      {
        id: "q-rub-height", topic: "Rubs & Sign",
        situation: "You find two rubbed saplings. One has shredded bark about 5 feet up; the other has rubs on a shrub about 3 feet up.",
        question: "Which is the most likely match?",
        choices: [
          "5 ft rub = Mule Deer; 3 ft rub = Elk",
          "Both rubs were made by Black Bears",
          "5 ft rub = Elk; 3 ft rub = Mule Deer",
          "Both rubs were made by Snowshoe Hares"
        ],
        answer: 2,
        why: "Bull elk are much taller, so their antler rubs are typically higher — about 4–6 feet up. Mule deer bucks are smaller and usually rub shrubs and saplings lower, about 2–4 feet up. Rub height plus nearby tracks and scat helps confirm the ID."
      },
      {
        id: "q-coyote-scat", topic: "Scat ID",
        situation: "Right in the center of the trail you find a twisted, rope-like scat with tapered ends, full of hair and berry seeds.",
        question: "Who most likely left it, and why there?",
        choices: [
          "Moose — it drops pellets while browsing willows",
          "Coyote — coyotes often leave twisted, hair-filled scat on trail centers and junctions as scent marks",
          "Mountain Lion — it always leaves scat uncovered in the open",
          "Snowshoe Hare — hares leave rope-like scat on trails"
        ],
        answer: 1,
        why: "Coyote scat is typically twisted and rope-like with tapered ends and contains hair, bone, and berries. Coyotes commonly deposit it in the middle of trails and at junctions where other animals will notice the scent mark. Hares leave small round pellets, and lions often cover their scat with a scrape."
      },
      {
        id: "q-bear-vs-lion-track", topic: "Track ID",
        situation: "In soft mud you find a large, flat print about 6 inches long with 5 toes in a curved arc and claw marks ahead of the toes.",
        question: "Which animal made it?",
        choices: ["Mountain Lion", "Black Bear", "Coyote", "Moose"],
        answer: 1,
        why: "Black bears have 5 toes and usually show claw marks, and the hind foot looks somewhat like a human footprint. Mountain lions, coyotes, and other 4-toed walkers show only 4 toes, and cats don't leave claw marks."
      },
      {
        id: "q-plants", topic: "Trail Plants",
        situation: "During a snack break, BJ spots glossy white berries with a dark dot on each one, growing in a cluster in the shady woods.",
        question: "What is the best choice?",
        choices: [
          "Eat a few — white berries are usually safe",
          "Don't touch or eat them — they may be toxic Western Baneberry; only eat plants identified with 100% certainty",
          "Crush them on your skin to test if they sting",
          "Pick them all and save them for later"
        ],
        answer: 1,
        why: "Western Baneberry berries are poisonous, and all parts of the plant are toxic. Berry color is never a reliable safety test. The safe rule is simple: never touch or eat a wild plant unless you are 100% sure what it is. Wild Rose Hips, by contrast, are a safe vitamin-C trail food when positively identified by their thorns and rose leaves."
      },
      {
        id: "q-moose-safety", topic: "Trail Safety",
        situation: "In a willow bottom you see large fibrous, wood-chip-like oval pellets and fresh stripped willow bark. Then you spot a cow moose with a calf about 40 yards ahead on the trail.",
        question: "What is the best choice?",
        choices: [
          "Walk closer for a photo since moose are calm plant-eaters",
          "Give them a wide berth, back off, and wait or detour — cow moose can be very aggressive defending calves",
          "Send the dog ahead to move them off the trail",
          "Make yourself small and crawl past through the willows"
        ],
        answer: 1,
        why: "Fibrous oval pellets and high-stripped willow bark are moose sign. Despite being plant-eaters, moose injure more people in some areas than bears do, especially cows protecting calves. Giving them plenty of space and waiting or detouring is the safest choice."
      },
      {
        id: "q-freshness", topic: "Reading Sign",
        situation: "You find two sets of elk tracks in spring snow. Set A has sharp, crisp edges. Set B has rounded, melted edges and is much wider than a fresh elk hoof.",
        question: "Which set is fresher, and why does it matter?",
        choices: [
          "Set B — melted tracks are newer",
          "Set A — crisp edges mean fresh tracks; sun melts and widens older tracks, making them look bigger",
          "Both are the same age",
          "Neither — elk don't walk in snow"
        ],
        answer: 1,
        why: "Fresh tracks have sharp, well-defined edges. Sun and melting soften and widen tracks over time, which can make a deer track look elk-sized or an elk track look moose-sized. Judging freshness and melt helps you avoid misidentifying the animal and tells you how recently it passed."
      },
      {
        id: "q-fox-heel", topic: "Track ID",
        situation: "A small, delicate oval canine track about 2 inches long sits on a snowy log. The heel pad looks like a single furry bar across the print.",
        question: "Which animal is most likely?",
        choices: ["Coyote", "Red Fox", "Mountain Lion", "Mule Deer"],
        answer: 1,
        why: "Red fox tracks are small (about 1.7–2.2 inches) and delicate, and in winter fur often fills the heel pad so it looks like a single bar. Coyote tracks are larger (about 2.2–2.7 inches), and cats and deer have very different shapes."
      }
    ]
  };

  /* ---------- Follow the Trail hunts (branching tracking) ---------- */
  window.TS_REGIONS["colorado-rockies"].hunts = [
    {
      id: "hunt-elk", target: "elk", name: "Bull Elk", daylight: 180,
      intro: "Fresh, rounded cloven tracks about 4 inches long head up the valley. Follow the bull elk before dusk.",
      junctions: [
        { place: "Creek Bend", substrate: "mud",
          signs: [
            { subjectId: "elk", kind: "track", target: true, fresh: true, fork: "left", dir: "Toes point LEFT toward the creek", freshText: "Sharp, crisp edges with water still seeping in — made within the hour" },
            { subjectId: "mule-deer", kind: "track", target: false, fresh: false, fork: "right", dir: "Small pointed tracks heading RIGHT", freshText: "Rounded, crumbled edges with dry leaves inside — a day or more old" }
          ],
          correct: "left",
          explain: { left: "The fresh elk tracks, with rounded hooves about 4 inches long, point left toward the creek.", right: "Those were older mule deer tracks heading away — smaller and pointed, with crumbled edges. Your elk's fresh tracks went left toward the creek.", center: "The center fork only had old, melted tracks. Your elk's fresh tracks went left toward the creek." } },
        { place: "Aspen Bench", substrate: "dust",
          signs: [
            { subjectId: "elk", kind: "scat", target: true, fresh: true, fork: "center", dir: "A trail of pellet piles leads straight ahead up the CENTER fork", freshText: "Moist and shiny — dropped today" },
            { subjectId: "moose", kind: "scat", target: false, fresh: true, fork: "right", dir: "Large fibrous pellets lead RIGHT into the willows", freshText: "Fresh, but large, tan, and fibrous like wood chips — moose, not elk" }
          ],
          correct: "center",
          explain: { center: "Dark, acorn-shaped elk pellets lead straight up the center fork.", right: "Those big tan fibrous pellets were moose droppings heading into the willows. Your elk's pellet trail went up the center fork.", left: "The left fork had no fresh elk sign. The elk pellet trail continued up the center fork." } },
        { place: "Meadow Edge", substrate: "needles", predator: "black-bear",
          signs: [
            { subjectId: "elk", kind: "track", target: true, fresh: true, fork: "right", dir: "Deep elk tracks angle RIGHT toward the meadow", freshText: "Sharp edges, grass still springing back up" },
            { subjectId: "black-bear", kind: "track", target: false, fresh: true, fork: "left", dir: "Wide 5-toed tracks with claw marks heading LEFT", freshText: "Fresh black bear tracks — give the bear a wide berth" }
          ],
          correct: "right",
          explain: { right: "The deep, rounded elk tracks angle right toward the meadow.", left: "Those wide 5-toed prints with claw marks were a black bear. Your elk went right toward the meadow — and it's safer not to follow a fresh bear.", center: "No elk sign on the center fork. Your elk's tracks angled right toward the meadow." } },
        { place: "Ridge Saddle", substrate: "snow",
          signs: [
            { subjectId: "elk", kind: "sign", target: true, fresh: true, fork: "left", dir: "Fresh drag marks and tracks climb LEFT over the saddle", freshText: "Bark freshly shredded on a sapling about 5 ft up" },
            { subjectId: "elk", kind: "track", target: false, fresh: false, fork: "right", dir: "Elk tracks heading RIGHT", freshText: "Melted, widened, and crusted — several days old" }
          ],
          correct: "left",
          explain: { left: "Fresh drag marks and a newly rubbed sapling show the bull climbed left over the saddle.", right: "Those elk tracks were old — melted and crusted over. The fresh sign went left over the saddle.", center: "The center fork was windswept and bare. The fresh elk sign went left." } }
      ],
      sighting: "You crest the saddle and spot the bull elk grazing at the edge of a golden meadow, antlers catching the late light."
    },
    {
      id: "hunt-bear", target: "black-bear", name: "Black Bear", daylight: 180,
      intro: "Wide, flat tracks with 5 toes and claw marks cross the trail near a berry patch. Follow the black bear — carefully.",
      junctions: [
        { place: "Berry Patch", substrate: "dust", predator: "black-bear",
          signs: [
            { subjectId: "black-bear", kind: "track", target: true, fresh: true, fork: "right", dir: "Toes and claw marks point RIGHT into the aspens", freshText: "Sharp edges in dust, no debris inside" },
            { subjectId: "mountain-lion", kind: "track", target: false, fresh: true, fork: "left", dir: "Round 4-toed tracks with no claws heading LEFT", freshText: "Fresh, but round with no claw marks — a mountain lion" }
          ],
          correct: "right",
          explain: { right: "The 5-toed bear tracks with claw marks head right into the aspens.", left: "Those round tracks with no claws were a mountain lion. Your bear's 5-toed tracks went right.", center: "The center fork only had old tracks. The bear went right into the aspens." } },
        { place: "Aspen Grove", substrate: "needles",
          signs: [
            { subjectId: "black-bear", kind: "sign", target: true, fresh: true, fork: "center", dir: "Fresh claw marks climb the aspens toward the CENTER fork", freshText: "Pale, freshly exposed wood in the claw gouges" },
            { subjectId: "elk", kind: "sign", target: false, fresh: true, fork: "left", dir: "Rubbed bark about 5 ft up on the LEFT", freshText: "Shredded bark from antlers — elk rub, not bear claws" }
          ],
          correct: "center",
          explain: { center: "Fresh vertical claw gouges on the aspens lead toward the center fork.", left: "That shredded bark was an elk antler rub. The bear's claw marks led to the center fork.", right: "Nothing fresh on the right fork. The bear's clawed aspens led to the center fork." } },
        { place: "Rotten Log Hollow", substrate: "needles",
          signs: [
            { subjectId: "black-bear", kind: "scat", target: true, fresh: true, fork: "left", dir: "Berry-filled scat trail leads LEFT past the flipped logs", freshText: "Soft, steaming, full of berries — very recent" },
            { subjectId: "coyote", kind: "scat", target: false, fresh: true, fork: "right", dir: "Twisted scat on the RIGHT side trail", freshText: "Twisted and rope-like with hair — coyote" }
          ],
          correct: "left",
          explain: { left: "Large tubular, berry-filled scat and flipped rotten logs lead left.", right: "That twisted, hair-filled scat was coyote. Your bear went left past the flipped logs.", center: "The center fork was clean. The bear went left." } }
      ],
      sighting: "From a safe distance across the hollow, you see the black bear turning over logs for insects in the evening light."
    },
    {
      id: "hunt-lion", target: "mountain-lion", name: "Mountain Lion", daylight: 170,
      intro: "Round, 4-toed tracks with no claw marks follow a deer trail. Track the mountain lion from a respectful distance.",
      junctions: [
        { place: "Deer Trail", substrate: "dust", predator: "mountain-lion",
          signs: [
            { subjectId: "mountain-lion", kind: "track", target: true, fresh: true, fork: "center", dir: "Round tracks in a straight line head up the CENTER fork", freshText: "Crisp edges, dust not yet settled" },
            { subjectId: "coyote", kind: "track", target: false, fresh: true, fork: "right", dir: "Narrow oval tracks with claw marks heading RIGHT", freshText: "Fresh, but oval with claw marks and an X-shaped gap — coyote" }
          ],
          correct: "center",
          explain: { center: "Round lion tracks with no claws and a 3-lobed heel pad continue up the center fork.", right: "Those narrow oval tracks with claw marks were a coyote. Your lion's round tracks went up the center.", left: "The left fork had only deer tracks. The lion went up the center." } },
        { place: "Rocky Ledge", substrate: "dust",
          signs: [
            { subjectId: "mountain-lion", kind: "sign", target: true, fresh: true, fork: "left", dir: "Scrape mounds line the LEFT ledge trail", freshText: "Loose dirt freshly piled at the back of the scrape" },
            { subjectId: "mountain-lion", kind: "track", target: false, fresh: false, fork: "right", dir: "Lion tracks heading RIGHT", freshText: "Wind-blurred and filled with debris — old" }
          ],
          correct: "left",
          explain: { left: "Fresh scrape mounds show the lion marked the left ledge trail.", right: "Those lion tracks were old and wind-blurred. The fresh scrapes led left.", center: "The center fork dropped into loose rock with no sign. The lion went left." } },
        { place: "Pine Saddle", substrate: "needles", predator: "mountain-lion",
          signs: [
            { subjectId: "mountain-lion", kind: "scat", target: true, fresh: true, fork: "right", dir: "Segmented scat beside a scrape points RIGHT", freshText: "Still moist, hair and bone visible" },
            { subjectId: "black-bear", kind: "scat", target: false, fresh: true, fork: "left", dir: "Large berry-filled pile on the LEFT", freshText: "Large tubular scat with berries — black bear" }
          ],
          correct: "right",
          explain: { right: "Segmented scat with hair and bone beside a scrape leads right.", left: "That large berry-filled pile was black bear scat. Your lion went right.", center: "No lion sign on the center fork. The lion went right." } },
        { place: "Canyon Rim", substrate: "snow",
          signs: [
            { subjectId: "mountain-lion", kind: "track", target: true, fresh: true, fork: "left", dir: "Direct-register tracks (hind foot in front print) lead LEFT along the rim", freshText: "Clean edges in fresh snow" },
            { subjectId: "red-fox", kind: "track", target: false, fresh: true, fork: "center", dir: "Small tracks in a straight line along the CENTER", freshText: "Small, delicate, with a furry bar heel — red fox" }
          ],
          correct: "left",
          explain: { left: "The lion's direct-register trail follows the rim to the left.", center: "Those small delicate tracks were a red fox. The lion went left along the rim.", right: "The right fork had no tracks. The lion went left." } }
      ],
      sighting: "Across the canyon, the mountain lion pads silently along the rim, tail low, then slips into the pines."
    },
    {
      id: "hunt-moose", target: "moose", name: "Moose", daylight: 180,
      intro: "Huge, elongated pointed hoof prints sink into the mud by the willows. Follow the moose along the creek.",
      junctions: [
        { place: "Willow Bottom", substrate: "mud",
          signs: [
            { subjectId: "moose", kind: "track", target: true, fresh: true, fork: "right", dir: "Long pointed tracks with dewclaws head RIGHT along the creek", freshText: "Deep, sharp edges, muddy water pooling inside" },
            { subjectId: "elk", kind: "track", target: false, fresh: true, fork: "left", dir: "Smaller rounded hoof prints heading LEFT", freshText: "Fresh, but smaller (about 4 in) and rounded — elk" }
          ],
          correct: "right",
          explain: { right: "The huge elongated moose tracks with dewclaws follow the creek to the right.", left: "Those smaller rounded hooves were elk. Your moose went right along the creek.", center: "The center fork was dry gravel with no tracks. The moose went right." } },
        { place: "Beaver Pond", substrate: "mud",
          signs: [
            { subjectId: "moose", kind: "sign", target: true, fresh: true, fork: "center", dir: "Freshly stripped willow bark leads to the CENTER crossing", freshText: "Pale exposed wood, strips still hanging" },
            { subjectId: "mule-deer", kind: "sign", target: false, fresh: true, fork: "right", dir: "Low browsed twigs on the RIGHT", freshText: "Ragged torn twig ends about 3 ft up — mule deer" }
          ],
          correct: "center",
          explain: { center: "Willow bark stripped high up leads to the center crossing.", right: "That low browse was mule deer. The moose's high stripping led to the center.", left: "The left fork climbed away from the willows. The moose stayed by the water and went center." } },
        { place: "Marsh Outlet", substrate: "mud",
          signs: [
            { subjectId: "moose", kind: "scat", target: true, fresh: true, fork: "left", dir: "Piles of large fibrous pellets lead LEFT", freshText: "Moist, tan, fibrous — recent" },
            { subjectId: "moose", kind: "scat", target: false, fresh: false, fork: "right", dir: "Scattered pellets on the RIGHT", freshText: "Dry, gray, and cracked — old" }
          ],
          correct: "left",
          explain: { left: "Fresh, moist moose pellets lead left.", right: "Those pellets were dry, gray, and old. The fresh moose sign went left.", center: "The center fork had no pellets. The moose went left." } }
      ],
      sighting: "At the marsh outlet, a moose stands knee-deep in the willows, calmly stripping leaves from the stems."
    },
    {
      id: "hunt-deer", target: "mule-deer", name: "Mule Deer", daylight: 180,
      intro: "Small, pointed heart-shaped tracks cross the dusty trail. Follow the mule deer.",
      junctions: [
        { place: "Trailhead Dust", substrate: "dust",
          signs: [
            { subjectId: "mule-deer", kind: "track", target: true, fresh: true, fork: "left", dir: "Pointed tracks angle LEFT into the oak brush", freshText: "Sharp edges in fine dust" },
            { subjectId: "elk", kind: "track", target: false, fresh: true, fork: "center", dir: "Larger rounded tracks going CENTER", freshText: "Fresh, but larger and rounded — elk" }
          ],
          correct: "left",
          explain: { left: "Small pointed heart-shaped tracks lead left into the oak brush.", center: "Those larger rounded tracks were elk. Your deer went left.", right: "The right fork had only boot prints. The deer went left." } },
        { place: "Oak Brush Bench", substrate: "dust",
          signs: [
            { subjectId: "mule-deer", kind: "scat", target: true, fresh: true, fork: "right", dir: "Small pellet piles lead RIGHT", freshText: "Dark and moist — recent" },
            { subjectId: "snowshoe-hare", kind: "scat", target: false, fresh: true, fork: "left", dir: "Tiny round pellets on the LEFT", freshText: "Small, round, tan and woody — snowshoe hare" }
          ],
          correct: "right",
          explain: { right: "Small dark pointed deer pellets lead right.", left: "Those tiny round pellets were snowshoe hare. The deer went right.", center: "The center fork was bare. The deer went right." } },
        { place: "Sage Draw", substrate: "needles",
          signs: [
            { subjectId: "mule-deer", kind: "sign", target: true, fresh: true, fork: "center", dir: "Low rubs about 3 ft up lead to the CENTER draw", freshText: "Freshly shredded bark on a shrub" },
            { subjectId: "elk", kind: "sign", target: false, fresh: true, fork: "left", dir: "High rub about 5 ft up on the LEFT", freshText: "High antler rub — elk" }
          ],
          correct: "center",
          explain: { center: "Low rubs about 3 feet up show the deer buck moved into the center draw.", left: "That high rub was from an elk. The deer went center.", right: "No rubs on the right. The deer went center." } },
        { place: "Spring Seep", substrate: "mud", predator: "mountain-lion",
          signs: [
            { subjectId: "mule-deer", kind: "track", target: true, fresh: true, fork: "right", dir: "Deer tracks head RIGHT to the seep", freshText: "Sharp edges in wet mud" },
            { subjectId: "mountain-lion", kind: "track", target: false, fresh: true, fork: "left", dir: "Round tracks with no claws heading LEFT", freshText: "Fresh lion tracks — stay alert" }
          ],
          correct: "right",
          explain: { right: "The deer's pointed tracks lead right to the spring seep.", left: "Those round tracks with no claws were a mountain lion following deer. Your deer went right to the seep.", center: "The center fork had no tracks. The deer went right." } }
      ],
      sighting: "At the spring seep, a mule deer lifts its head, big ears turning toward you, then bounds into the brush."
    },
    {
      id: "hunt-coyote", target: "coyote", name: "Coyote", daylight: 170,
      intro: "Narrow oval tracks in a straight line trot down the trail. Follow the coyote.",
      junctions: [
        { place: "Meadow Trail", substrate: "dust",
          signs: [
            { subjectId: "coyote", kind: "track", target: true, fresh: true, fork: "center", dir: "Straight line of oval tracks continues CENTER", freshText: "Crisp edges, dust still loose" },
            { subjectId: "red-fox", kind: "track", target: false, fresh: true, fork: "left", dir: "Smaller tracks heading LEFT", freshText: "Fresh, but smaller (about 2 in) — red fox" }
          ],
          correct: "center",
          explain: { center: "The coyote's straight, efficient trail continues up the center.", left: "Those smaller tracks were a red fox. The coyote went center.", right: "The right fork had no tracks. The coyote went center." } },
        { place: "Trail Junction", substrate: "dust",
          signs: [
            { subjectId: "coyote", kind: "scat", target: true, fresh: true, fork: "right", dir: "Twisted scat in the middle of the RIGHT fork", freshText: "Moist, with hair and berries" },
            { subjectId: "coyote", kind: "scat", target: false, fresh: false, fork: "left", dir: "Scat on the LEFT fork", freshText: "Dry, white, and crumbly — old" }
          ],
          correct: "right",
          explain: { right: "Fresh twisted coyote scat marks the right fork.", left: "That scat was dry, white, and old. The fresh sign went right.", center: "The center fork had no scat. The coyote went right." } },
        { place: "Fence Line", substrate: "snow",
          signs: [
            { subjectId: "coyote", kind: "track", target: true, fresh: true, fork: "left", dir: "Trotting tracks angle LEFT along the fence", freshText: "Clean edges in new snow" },
            { subjectId: "coyote", kind: "track", target: false, fresh: false, fork: "center", dir: "Tracks going CENTER", freshText: "Melted and crusty — old" }
          ],
          correct: "left",
          explain: { left: "Fresh trotting tracks follow the fence line left.", center: "Those tracks were melted and old. The coyote went left.", right: "The right fork was untouched snow. The coyote went left." } }
      ],
      sighting: "Beyond the fence line, a coyote trots across the meadow, pauses to look back, and slips into the sage."
    },
    {
      id: "hunt-fox", target: "red-fox", name: "Red Fox", daylight: 170,
      intro: "Small, delicate tracks with a furry bar-shaped heel pad cross the snow. Follow the red fox.",
      junctions: [
        { place: "Snowy Log", substrate: "snow",
          signs: [
            { subjectId: "red-fox", kind: "track", target: true, fresh: true, fork: "right", dir: "Neat straight tracks walk RIGHT along the log", freshText: "Sharp edges in fresh snow" },
            { subjectId: "coyote", kind: "track", target: false, fresh: true, fork: "left", dir: "Larger oval tracks heading LEFT", freshText: "Fresh, but larger (about 2.5 in) — coyote" }
          ],
          correct: "right",
          explain: { right: "Small delicate fox tracks follow the log to the right.", left: "Those larger tracks were a coyote. The fox went right.", center: "The center fork had no tracks. The fox went right." } },
        { place: "Rock Outcrop", substrate: "snow",
          signs: [
            { subjectId: "red-fox", kind: "sign", target: true, fresh: true, fork: "center", dir: "Scent mark on a rock points to the CENTER path", freshText: "Fresh scat on top of a prominent rock" },
            { subjectId: "red-fox", kind: "scat", target: false, fresh: false, fork: "right", dir: "Scat on the RIGHT", freshText: "Dried and faded — old" }
          ],
          correct: "center",
          explain: { center: "A fresh scent mark on the outcrop points to the center path.", right: "That scat was dried and old. The fox went center.", left: "The left path was bare. The fox went center." } },
        { place: "Vole Meadow", substrate: "snow",
          signs: [
            { subjectId: "red-fox", kind: "track", target: true, fresh: true, fork: "left", dir: "Tracks with pounce holes lead LEFT", freshText: "Fresh pounce holes where it dove for voles" },
            { subjectId: "snowshoe-hare", kind: "track", target: false, fresh: true, fork: "right", dir: "Bounding tracks on the RIGHT", freshText: "Big hind prints ahead of small front prints — hare" }
          ],
          correct: "left",
          explain: { left: "Fox tracks and pounce holes lead left across the meadow.", right: "Those bounding tracks were a snowshoe hare. The fox went left.", center: "The center path had no tracks. The fox went left." } }
      ],
      sighting: "At the edge of the meadow, a red fox sits in the snow, ears perked, bushy tail curled around its feet."
    },
    {
      id: "hunt-hare", target: "snowshoe-hare", name: "Snowshoe Hare", daylight: 170,
      intro: "Big splayed prints in a bounding pattern cross the snowy clearing. Follow the snowshoe hare.",
      junctions: [
        { place: "Snowy Clearing", substrate: "snow",
          signs: [
            { subjectId: "snowshoe-hare", kind: "track", target: true, fresh: true, fork: "left", dir: "Big hind prints land ahead, pointing LEFT toward the firs", freshText: "Sharp edges in overnight snow" },
            { subjectId: "red-fox", kind: "track", target: false, fresh: true, fork: "right", dir: "Small straight-line tracks heading RIGHT", freshText: "Fresh, but small canine prints — red fox" }
          ],
          correct: "left",
          explain: { left: "The hare's big hind prints landed ahead of its small front prints, pointing left toward the firs.", right: "Those small straight-line tracks were a red fox. The hare bounded left.", center: "The center path had no tracks. The hare went left." } },
        { place: "Fir Thicket", substrate: "snow",
          signs: [
            { subjectId: "snowshoe-hare", kind: "sign", target: true, fresh: true, fork: "center", dir: "Runway of packed tracks leads CENTER under the firs", freshText: "Twigs freshly clipped at a clean 45° angle" },
            { subjectId: "mule-deer", kind: "sign", target: false, fresh: true, fork: "left", dir: "Browsed twigs on the LEFT", freshText: "Ragged, torn twig ends — deer" }
          ],
          correct: "center",
          explain: { center: "Clean 45° clipped twigs and a packed runway lead center under the firs.", left: "Those ragged twig ends were browsed by deer. The hare went center.", right: "The right path had no sign. The hare went center." } },
        { place: "Willow Edge", substrate: "snow",
          signs: [
            { subjectId: "snowshoe-hare", kind: "scat", target: true, fresh: true, fork: "right", dir: "Piles of small round pellets lead RIGHT", freshText: "Fresh, tan, slightly soft" },
            { subjectId: "mule-deer", kind: "scat", target: false, fresh: true, fork: "center", dir: "Larger pellets on the CENTER path", freshText: "Larger, darker, pointed pellets — mule deer" }
          ],
          correct: "right",
          explain: { right: "Small round tan hare pellets lead right along the willows.", center: "Those larger pointed pellets were mule deer. The hare went right.", left: "The left path was empty. The hare went right." } }
      ],
      sighting: "Under the willows, a snowshoe hare in its white winter coat freezes, then hops into the thicket."
    }
  ];

  /* ---------- Predator Alerts (immediate field safety calls) ---------- */
  window.TS_REGIONS["colorado-rockies"].predatorAlerts = {
    "black-bear": {
      title: "Predator Alert! Fresh Black Bear Sign",
      situation: "The sign here is fresh — a black bear is likely close by. Make your safety call now.",
      seconds: 12,
      choices: [
        "Give the bear a wide berth, get your bear spray ready, and make calm noise so you don't surprise it",
        "Run away as fast as you can",
        "Walk closer to get a better look or photo",
        "Hide quietly behind a tree and wait"
      ],
      answer: 0,
      why: "Give a black bear plenty of space, keep bear spray within reach, and make calm noise so it knows you're there. Running can trigger a chase, and approaching puts you in danger. If a black bear approaches, stand your ground, look big, and fight back if it makes contact."
    },
    "mountain-lion": {
      title: "Predator Alert! Fresh Mountain Lion Sign",
      situation: "Fresh round tracks with no claw marks — a mountain lion may be nearby. Make your safety call now.",
      seconds: 12,
      choices: [
        "Crouch down to look smaller and back away",
        "Turn and run back down the trail",
        "Face the lion, stand tall, make yourself look big, and back away slowly — never run",
        "Climb a tree immediately"
      ],
      answer: 2,
      why: "Face the lion, stand tall, raise your arms or open your jacket to look big, keep eye contact, speak firmly, and back away slowly. Running or crouching can trigger a chase instinct. Pick up small children, and fight back if attacked."
    }
  };

})();

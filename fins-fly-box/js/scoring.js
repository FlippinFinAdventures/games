/* Fin's Fly Box — 5-Factor Tactical Fly-Fishing Evaluation Engine */
window.FFB_SCORING = (function () {
  function findZoneAt(water, nx, ny) {
    if (nx < water.bankLeft || nx > water.bankRight) return null;
    for (let i = 0; i < water.zones.length; i++) {
      const z = water.zones[i];
      if (nx >= z.x && nx <= z.x + z.w && ny >= z.y && ny <= z.y + z.h) {
        return z;
      }
    }
    // Nearest zone inside water if clicking between zone boxes
    let best = water.zones[0];
    let bestDist = Infinity;
    for (let i = 0; i < water.zones.length; i++) {
      const z = water.zones[i];
      const cx = z.x + z.w * 0.5;
      const cy = z.y + z.h * 0.5;
      const d = Math.hypot(nx - cx, ny - cy);
      if (d < bestDist) {
        bestDist = d;
        best = z;
      }
    }
    return best;
  }

  function evaluateCast(pack, scenario, rig, targetZone) {
    const species = pack.species[scenario.species];
    const water = pack.waters[scenario.water];
    const hatch = pack.hatches[scenario.hatch];
    const fly = pack.flies.find((f) => f.id === rig.flyId) || pack.flies[0];
    const tippet = pack.tippets.find((t) => t.id === rig.tippet) || pack.tippets[1];
    const leader = pack.leaders.find((l) => l.id === rig.leader) || pack.leaders[1];
    const hook = pack.hookSizes.find((h) => h.id === rig.hookSize) || pack.hookSizes[2];

    const breakdown = [];
    let total = 0;

    // 1. Fly / Hatch & Water Column (0 - 30)
    let flyPts = 0;
    let flyStatus = "bad";
    let flyTip = "";
    const exactHatchFly = hatch.idealFlies.includes(fly.id);
    const catMatch = hatch.preferredCategories.includes(fly.category);
    const matchesTag = fly.matches.includes(hatch.id);

    if (exactHatchFly) {
      flyPts = 30;
      flyStatus = "good";
      flyTip = fly.name + " (" + fly.column + ") is a spot-on match for " + hatch.label + ".";
    } else if (matchesTag && catMatch) {
      flyPts = 24;
      flyStatus = "good";
      flyTip = fly.name + " works well for " + hatch.label + " at the " + fly.column.toLowerCase() + " level.";
    } else if (catMatch || matchesTag) {
      flyPts = 16;
      flyStatus = "warn";
      flyTip = fly.name + " is close, though " + hatch.label + " trout usually key harder on " + hatch.preferredCategories.join(" / ") + " patterns.";
    } else if (hatch.id === "none" && fly.category === "dry") {
      flyPts = 6;
      flyStatus = "bad";
      flyTip = "No surface hatch right now—dries float right over fish feeding sub-surface. Try a nymph or streamer!";
    } else {
      flyPts = 8;
      flyStatus = "bad";
      flyTip = fly.name + " doesn't match " + hatch.label + ". " + hatch.hint;
    }
    total += flyPts;
    breakdown.push({
      label: "Fly & Hatch",
      value: fly.name + " (" + fly.column + ")",
      pts: flyPts,
      max: 30,
      status: flyStatus,
      tip: flyTip
    });

    // 2. Target Stream Zone (0 - 25)
    let zonePts = 0;
    let zoneStatus = "bad";
    let zoneTip = "";
    if (!targetZone) {
      zonePts = 0;
      zoneStatus = "bad";
      zoneTip = "You cast onto the bank! Aim inside the river where trout hold.";
    } else if (species.preferredZones.includes(targetZone.id)) {
      zonePts = 25;
      zoneStatus = "good";
      zoneTip = targetZone.label + " is prime holding water for " + species.name + ".";
    } else if (species.secondaryZones.includes(targetZone.id)) {
      zonePts = 17;
      zoneStatus = "warn";
      zoneTip = species.name + " occasionally cruise the " + targetZone.label + ", but they stack thicker in " +
        species.preferredZones.map((id) => id.replace("_", " ")).join(" or ") + ".";
    } else {
      zonePts = 7;
      zoneStatus = "bad";
      zoneTip = targetZone.label + " rarely holds " + species.name + ". Look for " +
        species.preferredZones.map((id) => id.replace("_", " ")).join(" or ") + ".";
    }
    total += zonePts;
    breakdown.push({
      label: "Stream Zone",
      value: targetZone ? targetZone.label : "Riverbank",
      pts: zonePts,
      max: 25,
      status: zoneStatus,
      tip: zoneTip
    });

    // 3. Approach Direction: Upstream vs Downstream (0 - 15)
    let appPts = 0;
    let appStatus = "bad";
    let appTip = "";
    const wantsDownstream = fly.category === "streamer";
    if (wantsDownstream && rig.approach === "downstream") {
      appPts = 15;
      appStatus = "good";
      appTip = "Textbook downstream swing—gives your " + fly.name + " lifelike swimming motion across the current.";
    } else if (!wantsDownstream && rig.approach === "upstream") {
      appPts = 15;
      appStatus = "good";
      appTip = "Smart upstream approach! Trout face into the current, so sneaking up behind them avoids spooking and yields a natural dead-drift.";
    } else if (wantsDownstream && rig.approach === "upstream") {
      appPts = 9;
      appStatus = "warn";
      appTip = "Streamers swim best swung downstream across current rather than dead-drifted upstream.";
    } else {
      appPts = water.clarityScore >= 0.85 ? 2 : 6;
      appStatus = "bad";
      appTip = "Casting dries or nymphs downstream drags the fly unnaturally and puts you right in the trout's field of view!";
    }
    total += appPts;
    breakdown.push({
      label: "Approach",
      value: rig.approach === "upstream" ? "Upstream" : "Downstream",
      pts: appPts,
      max: 15,
      status: appStatus,
      tip: appTip
    });

    // 4. Leader Length & Tippet Thickness (0 - 15)
    let ltPts = 0;
    let ltStatus = "bad";
    let ltTip = "";
    const goodTippetForFly = fly.idealTippets.includes(tippet.id);
    const goodLeaderForWater = water.idealLeader.includes(leader.id);
    const tooThickTailwater = water.id === "large_tailwater" && fly.category !== "streamer" && tippet.rank <= 4;
    const tooThinHeavyFly = (fly.category === "streamer" || fly.id === "foam_hopper") && tippet.rank >= 5;

    if (tooThickTailwater) {
      ltPts = 4;
      ltStatus = "bad";
      ltTip = tippet.label + " looks like tow rope in crystal-clear tailwater! Step down to 5X or 6X with a 9–12 ft leader.";
    } else if (tooThinHeavyFly) {
      ltPts = 6;
      ltStatus = "warn";
      ltTip = tippet.label + " is too light to turn over a chunky " + fly.name + " cleanly—use 3X or 4X.";
    } else if (goodTippetForFly && goodLeaderForWater) {
      ltPts = 15;
      ltStatus = "good";
      ltTip = leader.label + " leader + " + tippet.label + " tippet gives stealthy turnover for " + water.name + ".";
    } else if (goodTippetForFly || goodLeaderForWater) {
      ltPts = 11;
      ltStatus = "warn";
      ltTip = goodTippetForFly
        ? tippet.label + " tippet fits the fly well, though a " + water.idealLeader[0] + " ft leader suits " + water.name + " better."
        : leader.label + " leader suits the water, but " + fly.name + " fishes best on " + fly.idealTippets.join("/") + " tippet.";
    } else {
      ltPts = 6;
      ltStatus = "bad";
      ltTip = "Match leader length to water clarity (" + water.idealLeader[0] + " ft here) and tippet to fly size (" + fly.idealTippets.join("/") + ").";
    }
    total += ltPts;
    breakdown.push({
      label: "Leader & Tippet",
      value: leader.label + " / " + tippet.label,
      pts: ltPts,
      max: 15,
      status: ltStatus,
      tip: ltTip
    });

    // 5. Hook Size (0 - 15)
    let hookPts = 0;
    let hookStatus = "bad";
    let hookTip = "";
    if (fly.idealHooks[0] === hook.id) {
      hookPts = 15;
      hookStatus = "good";
      hookTip = hook.label + " is the sweet-spot hook size for " + fly.name + ".";
    } else if (fly.idealHooks.includes(hook.id)) {
      hookPts = 12;
      hookStatus = "good";
      hookTip = hook.label + " is a solid working size for " + fly.name + ".";
    } else {
      hookPts = 4;
      hookStatus = "bad";
      hookTip = hook.label + " is off-scale for " + fly.name + "—tie it in " + fly.idealHooks.map((h) => "#" + h.replace("-", "–#")).join(" or ") + ".";
    }
    total += hookPts;
    breakdown.push({
      label: "Hook Size",
      value: hook.label,
      pts: hookPts,
      max: 15,
      status: hookStatus,
      tip: hookTip
    });

    // Determine outcome
    let outcome = "strike";
    let spookReason = "";
    if (!targetZone) {
      outcome = "spook";
      spookReason = "bank";
    } else if (tooThickTailwater && rig.approach === "downstream" && fly.category !== "streamer") {
      outcome = "spook";
      spookReason = "tailwater_spook";
    } else if (total < 48) {
      outcome = "spook";
      spookReason = "low_score";
    } else if (total < 64) {
      outcome = "bump";
    } else {
      outcome = "strike";
    }

    // Estimate fish length based on tactical score + slight natural variance
    const scoreFactor = Math.max(0, Math.min(1, (total - 60) / 40));
    const jitter = (Math.random() - 0.35) * 0.22;
    const rawLen = species.minLength + (species.maxLength - species.minLength) * Math.max(0.08, Math.min(1, scoreFactor * 0.85 + 0.15 + jitter));
    const length = Math.round(rawLen * 10) / 10;

    // Pick Fin's voice line based on outcome & biggest issue
    const worst = breakdown.slice().sort((a, b) => (a.pts / a.max) - (b.pts / b.max))[0];
    let finLine = "";
    let finMood = "smug";

    if (outcome === "strike") {
      finMood = total >= 88 ? "impressed" : "smug";
      if (total >= 92) {
        finLine = "Blimey, textbook presentation! Even I'd have chomped that " + fly.name + "—now set the hook and watch your tension!";
      } else {
        finLine = "Oi, nice drift! You fooled a hungry " + species.name + "—keep that line tight!";
      }
    } else if (outcome === "bump") {
      finMood = "tease";
      finLine = "Ha! Just gave your fly a cheeky little bump and turned away. Check your " + worst.label.toLowerCase() + "—I'm too smart for half-measures!";
    } else {
      finMood = "tease";
      if (spookReason === "bank") {
        finLine = "Fishing for squirrels, mate? That cast landed on dry ground! Drop it in the water next time.";
      } else if (tooThickTailwater) {
        finLine = tippet.label + " rope in crystal-clear tailwater? Mate, I can see that from the next county! Downsize to 5X or 6X.";
      } else if (rig.approach === "downstream" && fly.category !== "streamer") {
        finLine = "Saw you stomping right into my line of sight! Trout face upstream—sneak in from below for a proper dead-drift.";
      } else {
        finLine = "Spooked 'em clean out of the run! Too smart for that setup—check the breakdown below and tweak your " + worst.label.toLowerCase() + ".";
      }
    }

    return {
      baseScore: total,
      outcome,
      length,
      breakdown,
      finLine,
      finMood,
      fly,
      tippet,
      leader,
      hook,
      species,
      water,
      zone: targetZone
    };
  }

  function weightClass(species, length) {
    const ratio = (length - species.minLength) / Math.max(1, species.maxLength - species.minLength);
    if (ratio >= 0.8) return "Trophy";
    if (ratio >= 0.5) return "Solid";
    return "Scrappy";
  }

  return { findZoneAt, evaluateCast, weightClass };
})();

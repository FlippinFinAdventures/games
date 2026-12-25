# 🎣 Flippin Fin Adventures — Games

Browser games from **Flippin Fin Adventures**. Play them at **[flippinfinadventures.com/games/](https://flippinfinadventures.com/games/)**.

This repo is the home for every game. Each game lives in its own folder and is served by GitHub Pages at `https://flippinfinadventures.com/games/<game-slug>/`.

## Folder structure

```
games/
  index.html              Games menu (this page: flippinfinadventures.com/games/)
  README.md
  LICENSE
  .nojekyll
  <game-slug>/
    index.html            The playable game (relative paths only)
    README.md             Title, how to play, controls, credits, license
    LICENSE               "Copyright (c) 2026 Flippin Fin Adventures"
    CREDITS.md            Only if outside assets are used
    assets/
      preview.png         16:9 cover image, metadata stripped
```

## Guidelines

- **Relative paths only.** Games run from a subfolder, so links to scripts, styles, images, and audio must be relative (no leading `/`).
- **Runs in the browser.** No installs, no logins.
- **No trackers, no ads, and no secrets or API keys** in any file.
- **Works on desktop and mobile.**
- **Anonymity.** Credit only Flippin Fin Adventures or the Fisch family personas, and commit with the Flippin Fin Adventures noreply identity.

## Games

- **[Fin's Fly Box — Colorado Trout Edition](fins-fly-box/)** — A browser fly-fishing trainer and game where Fin the Fish coaches you through reading Colorado trout streams, matching the hatch, picking flies & streamers, and landing Brown, Rainbow, Cutthroat, and Brook trout. Play: https://flippinfinadventures.com/games/fins-fly-box/
- **[Backcountry Ready — Colorado Mountains, Fall Edition](backcountry-ready/)** — A browser bushcraft and survival trainer where you pack a limited kit and learn to build shelter, start a fire, purify water, find food, handle field first aid, and get rescued in the Colorado Fall backcountry. Play: https://flippinfinadventures.com/games/backcountry-ready/
- **[Track & Sign — Colorado Rockies Edition](track-and-sign/)** — A browser wildlife tracking trainer where you read Colorado Rockies tracks, scat, rubs, and trail plants, brush away cover and use a Field Ruler to inspect sign, follow branching trails on Bull Elk hunts, and hear real animal calls. Play: https://flippinfinadventures.com/games/track-and-sign/

---

© 2026 Flippin Fin Adventures · [flippinfinadventures.com](https://flippinfinadventures.com/)

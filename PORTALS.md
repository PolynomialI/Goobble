# Goobble on Poki and CrazyGames: the plan

Written 2026-12-19. The portals' rules come from Project Gel's `FULL_HANDOFF.md` Part 7.2 (read from their docs on
2026-12-18), plus pages read today: CrazyGames' ads, technical and gameplay requirements, and Poki's requirements
and thumbnail pages. **Read both portals' docs again before submitting**, because they change.

## Assumptions
- **One game, two copies.** `node build.mjs` keeps writing `dist/goobble.html` (no portal) and also writes
  `dist/poki/index.html` plus a zip, and `dist/crazygames/index.html` (CrazyGames' uploader takes the file). The
  copies differ only in which SDK they load; one adapter in the game talks to either one.
- **Reuse Project Gel's adapter** (`projectgel/src/16a-portal.js`). It already does both SDKs, the ad rules, mute
  and CrazyGames' cloud saves, and it passed its tests (33/33 Poki, 44/44 CrazyGames, plus CrazyGames' real SDK on
  localhost). It gets fitted to Goobble's screens, which are simpler.
- **No new gameplay** beyond what the portals need. The only new button is a rewarded "x2 coins" on the results
  screen, and only if you want it (D3).
- **I upload and submit nothing.** Accounts, uploads, forms and agreements stay yours.
- **Phones stay sideways only**, your rule, even though Poki recommends portrait (D2).

## Decisions for you
Answered (2026-12-19): "use your suggestions". So Poki first, phones sideways only, yes to x2, no control
hint for now. The name search found no game called Goobble (STATUS.md, round 6).

- **D1. Which portal first: Poki, CrazyGames or both.** Poki's preferred deal is web exclusive (5 years: open
  web, Discord, YouTube Playables), with a revenue share. Its other deal is non-exclusive, for a one-time fee.
  - On Poki's exclusive deal, Goobble can't also go on CrazyGames.
  - Poki's form asks whether the game is already out elsewhere, so a CrazyGames launch first may lose the exclusive
    deal.
  - **My suggestion: Poki first; CrazyGames if Poki passes on it or offers the non-exclusive deal.** If your Poki
    deal is already non-exclusive (as Project Gel being on both suggests), both at once is fine. Both copies get
    built either way: they come from one adapter, so the extra copy costs almost nothing.
- **D2. Phones at launch.**
  - Poki allows landscape-only but "strongly advises" portrait: more players reach gameplay, and portrait games
    can show Poki's Gamebar ads.
  - CrazyGames handles rotation itself (the site asks the player to turn the device).
  - My suggestion: keep sideways only (your rule). Tick "mobile" on either portal only after the game has run well
    on a real phone (see "Needs you" below). Portrait can be looked at again once real numbers come back.
- **D3. A rewarded ad: "x2 coins" on the results screen?**
  - The usual offer for a game like this. It doubles the round's coins, not the mission coins, so missions keep
    their worth.
  - Without it there are only midgame ads between rounds.
  - My suggestion: yes.
- **D4. A name check.** May I search the web for "Goobble", to see whether another game already uses the name? I
  haven't sent the name anywhere outside, and won't without your OK.
- **D5 (optional). A control hint in the first round, with no words:** arrow keys on a computer, a finger dragging
  on a touch screen; it fades once the goo moves. Both portals mark down games where new players don't know what
  to do. Your call; it's not required by either portal.

## What "done" means
**For the builds (my part):**
- [ ] Both copies build from `node build.mjs`; the plain file is unchanged in what it does.
- [ ] Every portal call in the table below goes where it says, proven by stand-in SDK tests for each portal, plus
  CrazyGames' real SDK script in its `local` mode on localhost.
- [ ] Ads:
  - the game is frozen and its input blocked during an ad;
  - the sound is off during an ad;
  - a reward is paid only when the ad finishes;
  - with ads off, an ad blocker, or on another site, the game plays normally and shows no dead 🎬 button.
- [ ] The game plays the same at 60, 144 and 165 Hz, which CrazyGames requires (see Step 2).
- [ ] Text reads at a pixel ratio of 1 in CrazyGames' smallest frame (821x462) and its mobile one (800x450), as well
  as at 640x360 and 1100x720.
- [ ] Listing art for both portals, rendered from the real game, in their sizes (Step 3), with several thumbnail
  options for you to pick from.
- [ ] Drafted answers for each portal's form.
- [ ] STATUS updated, committed, and the game file sent.

**For launch (needs you):** real-device checks, Poki's Inspector and CrazyGames' QA preview, then the submissions
(see "Needs you").

## Step 1: the adapter and the build
| Portal call | Where in Goobble |
| --- | --- |
| `init` | First thing in `boot()`. On CrazyGames, wait for it before loading the save, because the Data module holds it. |
| Loading | CrazyGames: `loadingStart` at boot, `loadingStop` when home shows. Poki: `gameLoadingFinished` when home shows. |
| `gameplayStart` | When a round starts (`startRound`) and on Resume. |
| `gameplayStop` | On pause, at time's up (TIME!) and on going home. On CrazyGames, not for a pause caused by losing focus (another tab, a click outside the game): their rule. |
| Midgame ad / `commercialBreak` | Before a round starts from PLAY on home and PLAY on results. The game waits and a screen-wide cover takes every click until the ad is done. Never on Resume, gear, sound or home. CrazyGames' SDK refuses one within 3 minutes of the last; the game just goes on. |
| Rewarded (if D3) | "🎬 x2" on results, beside PLAY and no bigger than it, and not green. Pays only when the ad finishes, never on an error. Once per results screen. On CrazyGames it stays hidden until an ad's answer shows ads are on: Basic Launch has none. No midgame ad straight after a rewarded one. |
| `happytime` (CrazyGames) | The third star, once a round. |
| Sound | CrazyGames' `muteAudio` setting, at start and live, overrides the game's sound switch. Ads: Poki mutes on the request, CrazyGames on `adStarted`. |
| Saves | CrazyGames: the Data module (cloud saves for signed-in players). The save, with missions, is about 1 KB against its 1 MB limit. It falls back to localStorage if the module is off, and a localStorage save is carried in once. Poki: localStorage, as now. |
| Touch layout | CrazyGames: its device type decides it (their rule), not the screen's pointer type, which is the test now. |

Already in line with both portals: no Escape key (P pauses), arrow keys, space and the mouse wheel kept from
scrolling the page, no fullscreen button, no text selection, sound unlocked by the first touch, no links, no outside
requests (the font is built in), no login. The build is 383 KB, and the game's JavaScript reaches home in about
230 ms on this machine.

## Step 2: checks the rules call for
1. **Frame rate.** Goobble steps each frame by the real time since the last one. CrazyGames requires the same
   play at 144 and 165 Hz.
   - The test: fixed steering and a fixed meal at 1/60, 1/144 and 1/165 s steps. Compare reversal time, top
     speed, the lean and the growth.
   - If they differ, pace the loop at 60 steps a second, as Project Gel does.
2. **Small frames at a pixel ratio of 1:** 821x462 and 800x450, every screen. Fix anything unreadable.
3. **Ads off, ad blocker, another site:** each plays exactly like the plain file.
4. **Size and loading,** measured on the portal copies.
5. **Tests:**
   - `test/portal-poki.mjs` and `test/portal-crazy.mjs` (new, modelled on Project Gel's `_poki.mjs` and
     `_crazy.mjs`): with a stand-in SDK, the order of the calls, the ads and their rules, mute, saves across
     reloads, an ad blocker, and running on another site;
   - CrazyGames' real SDK on localhost;
   - then pacing, phases at both sizes, smoke and missions as usual.

## Step 3: listing art
Rendered from the real game, not painted and not AI-made (Poki turns down AI art).
- **Poki:**
  - a static thumbnail: square, at least 628x628, edge to edge (Poki rounds the corners), **no text**, no colours
    near Poki's background `#83FFE7`, the goo in its default lime green;
  - later, for soft release: an animated thumbnail, a square MP4 at least 1080x1080, 50 fps or more, 4-6 s,
    silent, 100 MB at most;
  - three screenshots and a description.
- **CrazyGames:**
  - covers at 1920x1080, 800x1200 and 800x800, **with the game's name** and no other words: no borders, icons or
    store logos, and not just a screenshot;
  - preview videos of 15-20 s: one 16:9 at 1080p and one 2:3 portrait, silent, no black bars, no mouse cursor,
    starting on the cover;
  - category, tags, description and controls.
- **The picture:** the goo, big, in downtown with a landmark tipping into it and cars and people flying in. I'll
  make several versions to pick from; the thumbnail decides how many people click.
- **How:** port Project Gel's `_cover`, `_coverlogo` and `_preview` tools (frames stepped by hand, so smooth
  however slow the machine).

## Needs you
- **Real devices.** Nothing has been checked on a real GPU yet. This is the biggest risk:
  - CrazyGames turns a game off on Chromebooks if it isn't smooth on a 4 GB one;
  - much of Poki's audience plays on school Chromebooks;
  - a phone held sideways, and Edge and an iPhone (Safari) once each.

  I'll add a frame-time readout (`?fps` on the address) for these checks.
- **Poki:**
  - the Poki Inspector check;
  - the submission form;
  - 10 playtest recordings and the thumbnail before the player fit test.

  To pass, the average play must be over 3 minutes and at least 25% of plays over 3 minutes. A full round is
  3:00, so Goobble sits close to that line.
- **CrazyGames:**
  - the developer account;
  - uploading the file;
  - its QA preview;
  - the form. I'll draft the answers: Progress Save through the Data module, mutes through the SDK, mobile per D2,
    no multiplayer.

## Risks
1. **Speed on weak devices.** It's a full 3D city with about 14,000 moving things. The resolution already drops on
   slow frames. If a real Chromebook still struggles, the next steps are: shadows off, fewer distant things, and
   fewer things moving off screen. I'd only make those changes after a measurement.
2. **Poki's 3-minute bar.** Players who quit in the first minute pull the average down. The playtest recordings
   will show why; D5 is the cheap fix if it's controls.
3. **Sideways only on Poki** means fewer players on phones than a portrait game would get.
4. **Exclusivity** (D1): the order of launch can close the exclusive deal.

## Order
1. The adapter, the build and its tests. Then a game file for you to try (the plain one, same as now in play).
2. The frame-rate and small-frame checks, and any fixes.
3. The art and the form answers.
4. Your device checks, then fixes for whatever they show.
5. You submit.

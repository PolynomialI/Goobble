# Part 7 of Project Gel's full handoff (copied from PolynomialI/projectgel, FULL_HANDOFF.md, 2026-12-19)

## Part 7. The direction now: catchy web games for Poki and CrazyGames

### 7.1 The goal

The owner, after Round 20: "I have given up completely on the roblox idea. We are going to push out awesome,
catchy, great games for Poki and CrazyGames."

How this handoff reads that (confirm it with the owner):
- **Project Gel stays the flagship.** It is on Poki already; get it through Poki's tests and, if the deal allows,
  onto CrazyGames too.
- **New games come next.** Each is original and made from the start to do well on those two portals. Using a
  genre's conventions is fine; copying a specific existing game (its name, characters, art or levels) is not.
- **Roblox is dropped** (7.7).

### 7.2 The two portals: what they require

Read from their own developer docs on 2026-12-18. Check again before each launch, because they change.

**Read this first: exclusivity.**
- Poki's preferred deal is **web exclusive**: 5 years by default, covering the open web, Discord and YouTube
  Playables. Steam, app stores and consoles stay the developer's.
- Its other deal, **non-exclusive**, pays a one-time flat licence fee with no revenue share.
- Revenue on Poki: players who come directly (search, bookmarks, social media, your own community) pay the
  developer 100%; players Poki sends are split 50/50. Exact terms are in each agreement.
- **So if Project Gel signs (or has signed) an exclusive deal, it can't also go on CrazyGames.** A new game
  likewise goes to one portal or the other, unless its deal is non-exclusive. Decide per game, with the owner.

**CrazyGames**
- **Launch stages:**
  - **Basic Launch:** the game goes live as it is. The SDK is optional, and there are no ads or earnings.
  - It lasts at least 7 days and 500 plays; with fewer than 500 plays it ends after 21 days.
  - It is scored on play metrics, including click-through rate (CTR) for games starting from 23 November 2026.
  - A game that runs badly with ads off is rejected (freezes between levels, reward buttons that do nothing).
  - **Full Launch** is for selected games, and then every integration rule applies, SDK included.
- **Technical rules:**
  - Initial download at most 50 MB, measured up to the first `gameplayStart()`; **at most 20 MB to be shown on the
    mobile homepage**. In total at most 250 MB and 1,500 files.
  - Relative paths only, and a compressed build.
  - Must work on Chrome and Edge. A game that runs badly on Safari is turned off there, and one that isn't smooth
    on a 4 GB Chromebook is turned off on Chromebooks.
  - Mouse and keyboard, plus touch if it supports mobile. Desktop is landscape; portrait is allowed with bars.
  - Detect the device with the SDK's system info, not touch detection.
  - `user-select: none` on the body. On iOS, resume audio from a touch or click handler.
  - **No in-game fullscreen button** (CrazyGames provides it). **Avoid the Escape key** (it leaves fullscreen) and
    Ctrl/Cmd+W.
  - No cross-promotion. App store links are never allowed; other links only as the docs set out.
  - Save through the SDK's Data module (strings, 1 MB, chosen at submission), not only localStorage.
  - English is required. Respect the SDK's `muteAudio` setting.
  - Physics must be the same at 144 and 165 Hz. Text must be readable at a pixel ratio of 1. PEGI 12 content.
    Custom features must be original.
- **Ad rules** (a game that breaks them is rejected without feedback):
  - Only SDK ads.
  - A midgame ad never interrupts play and never fires on a menu, settings or shop button.
  - Pause the game and block the UI from the request until `adFinished` or `adError`. Mute on `adStarted`, not on
    the request.
  - At most one midgame ad every 3 minutes: an early request fails with `adCooldown`, and the game simply goes on.
  - Rewarded ads:
    - clearly optional and marked with a video icon;
    - never on an active gameplay screen, never chained, never too often;
    - always with a way to get the reward without an ad;
    - **never rewarded on `adError`**;
    - not offered after every death.
  - Never lock out players who use an ad blocker.
- **SDK v3:**
  1. Load `https://sdk.crazygames.com/crazygames-sdk-v3.js` in the head.
  2. `await window.CrazyGames.SDK.init()`, then check `SDK.environment` (local, crazygames or disabled).
  3. Read `SDK.game.settings.muteAudio`.
  4. Call `SDK.game.loadingStart()` and `loadingStop()` around loading.
  5. Call `SDK.game.gameplayStart()` and `gameplayStop()` around real play (not on focus loss).
  6. Call `SDK.game.happytime()` for big moments.
  7. Ads: `SDK.ad.requestAd('midgame' | 'rewarded', { adStarted, adFinished, adError })`. Use
     `SDK.ad.hasAdblock()` to detect blockers.
  8. Saves: `SDK.data.setItem/getItem/removeItem/clear`.
- **What they call strong** (Basic Launch figures for successful games):
  - average play time 10+ minutes;
  - day-1 retention 10-15%;
  - conversion 80%+, with loading under 10 seconds and a build under 20 MB;
  - CTR in the top 20% of the category;
  - new players dropped into gameplay at once, or after one click.

**Poki**
- **SDK:**
  1. Load `https://game-cdn.poki.com/scripts/v2/poki-sdk.js` in the head.
  2. Call `PokiSDK.init()`, and load the game even if it fails.
  3. Call `gameLoadingFinished()` when loading is done.
  4. Call `gameplayStart()` and `gameplayStop()` around play.
  5. Call `commercialBreak()` before every `gameplayStart()` where the player chose to go on.
  6. Call `rewardedBreak()`, and reward only if it resolves true.
  - Mute and ignore input during ads.
  - Stop arrow keys, space and the wheel from scrolling the page.
  - Test in the Poki Inspector. Project Gel's `16a-portal.js` already does all of this.
- **Submission:** a form with the team, title, description, engine, a playable build with no login, 3 screenshots,
  why it fits, and whether it is out elsewhere.
- **Player fit test:** automatic, with 500 Poki players. It needs 10 playtest recordings and a thumbnail first.
  To pass, the average playtime must be over 3 minutes **and** at least 25% of plays must last over 3 minutes.
- **Web fit test:**
  - about 10,000 players over 3-5 days, on real category pages;
  - scores CTR, time on page and conversion to play, each against the category average;
  - passing sends the game to final review.
- **What they call strong:** "Games that succeed on Poki average 5+ minutes (10+ for management and simulation
  games)." Early drop-off points to loading, onboarding or an unclear goal; watch first-session recordings.

### 7.3 What makes a game catchy here (the playbook)

1. **The thumbnail and the name sell it.** Both portals score CTR.
   - One clear, bold subject that reads at a small size and shows the fun.
   - An original, memorable name.
   - Make several thumbnails and pick with the owner.
2. **Playing within seconds.**
   - Under 10 s to load on a Chromebook.
   - A small build: under 20 MB, so CrazyGames' mobile homepage stays open. Project Gel is 5 MB.
   - No click, or one click, from the page into play. Teach by doing, not by text.
3. **A clear first minute.** An obvious goal, instant feedback, and a first win inside 30 seconds.
4. **A loop that lasts.** Short rounds ("one more try") inside long progression (unlocks, upgrades, collections),
   so sessions run 5-10+ minutes and players come back the next day.
5. **Juice, at Project Gel's standard:**
   - squash and stretch, damage numbers, bursts, shake, a sound for everything;
   - menus whose text fills its boxes;
   - no lag ("it must run smoothly" on Chromebooks and phones).
6. **Every device:**
   - desktop and Chromebook first, with mouse, keyboard and touch;
   - phones held sideways, by Project Gel's rule (whether a new game may be portrait is the owner's call, 7.6).
7. **Ads that respect the player.**
   - Rewarded ads only as optional bonuses (a revive, double coins), each with a free alternative.
   - Midgame ads only at natural breaks.
   - Follow 7.2 to the letter.
8. **Original and honest.** No copied games, no raw AI art (Poki declines it), no watermarks.

### 7.4 Project Gel on the portals: next steps

1. **Ask the owner** where Poki's review stands (player fit test, web fit test, final review) and which deal is on
   the table. Nobody in the repo knows yet.
2. **Fix what the tests point to:**
   - a low CTR means a better thumbnail;
   - short time on page means faster loading and a clearer first minute;
   - low conversion to play means checking `gameplayStart` and the first click.
3. **Loading is the biggest risk.** Every model is meshed from SDF when the game starts (cached in IndexedDB for
   return visits). Measure the time to the home screen and to first play on a slow machine (`test/_boottime.mjs`),
   and cut it if it is near 10 s.
4. **A CrazyGames build, only if the Poki deal allows it.** Built after this handoff was written (STATUS.md,
   "CrazyGames' copy"): `dist/crazygames/index.html`; every point below is done except two: Escape still pauses (P and
   the pause button do too), and the touch layout still follows the screen's pointer (CSS `pointer: coarse`), not
   the SDK's device type (it matters once "supports mobile" is ticked). The plan as it was:
   - Teach `16a-portal.js` the CrazyGames SDK v3 too, and have `build.mjs` write `dist/crazygames/` and a zip, as
     it does for Poki.
   - What must change:
     - Escape pauses the game today (`src/17-main.js`); keep P and the pause button, and don't depend on Escape;
     - saves through the Data module (check the save fits 1 MB as text);
     - `muteAudio`, and device detection through the SDK;
     - midgame ads only where Poki's commercial breaks are;
     - the 🎬 buttons checked against CrazyGames' rewarded rules: the revive once a run is fine; check the
       level-up reroll, since the card screen is a pause, not active play;
     - no fullscreen button (Project Gel has none).

### 7.5 Making a new game: the process

**Where:** each new game in its own GitHub repository, so each has its own build, portal zip and history. A chat
can offer the owner a new repository with its name filled in, and the owner creates it. Give each repo:
- its own `CLAUDE.md` with the owner's standing word;
- its own `STATUS.md`;
- a copy of this Part 7.

**How, step by step, with "done" for each:**
1. **Pitch.** Three to five original concepts. For each: a one-line hook, the core loop, the first minute, why it
   suits Poki and CrazyGames, and a thumbnail idea. *Done:* the owner picks one.
2. **Prototype.** The core loop only, rough looks, playable in a browser. *Done:* the owner plays it, says it's
   fun, and it is fun within 30 seconds.
3. **Vertical slice.** One level or mode at the final quality: look, juice, sound, menus, touch and phone layout.
   *Done:* screenshots at 1100x720 and 844x390 meet Project Gel's bar, and the owner approves.
4. **Content and progression.** Enough for sessions of 10+ minutes and reasons to come back. *Done:* a test bot or
   playthrough shows the session length; the owner has played it.
5. **Portal build.**
   - The portal adapter (Poki, CrazyGames, or none) and a zip for each portal.
   - Several thumbnails, 3 screenshots and a description.
   - Size and loading time measured on a slow machine.
   - Each rule in 7.2 checked one by one, then tested in the Poki Inspector or CrazyGames' developer portal.
   - *Done:* every item checked and reported.
6. **Submit.** The owner submits, through Poki's form or CrazyGames' developer portal.
7. **Read the results and improve.** Fix what the metrics show (CTR, time, conversion, retention), and resubmit
   or update.

After every update: build, test, look at the screenshots, update `STATUS.md`, commit and push, **send the game file
in the chat**, and report what changed and what isn't verified.

**Technology:** reuse what Project Gel proved. Keep:
- the one-file build (`build.mjs`);
- synthesized sound and music (no audio files, so the build stays tiny);
- everything bundled in (Poki blocks outside requests, including fonts);
- the portal adapter (`16a-portal.js`);
- the touch stick and the small-screen fit (`14n-fit.js`);
- the Playwright test harness and screenshot tools.

**Avoid by default** what makes Project Gel slow to start: minutes of meshing at start-up. A new game should reach
play in seconds. Pick the simplest graphics that look great for that game: Canvas 2D, plain WebGL2, or a small
library bundled into the build.

### 7.6 Decisions for the owner

- **Project Gel on Poki:** where the review stands, and which deal (exclusive or not). This decides whether it can
  go on CrazyGames.
- **The first new game:** pick from the pitches.
- **Which portal for each new game:** Poki (likely exclusive) or CrazyGames.
- **A CrazyGames developer account:** the owner makes it at developer.crazygames.com.
- **Agreements and payouts:** who signs the portal agreements and receives the money (check each portal's age and
  payout rules).
- **Phones:** sideways only for every game, as Project Gel, or portrait where a game suits it?
- **Repositories:** one per game (recommended), or folders in this repository.

### 7.7 Roblox (abandoned)

After Round 20 a Roblox Studio version was started: a chapter 1 slice in `roblox/`, documented in `ROBLOX.md`. The
owner has given it up completely. Don't work on it or suggest it. The folder is still in the repository; delete it
if the owner asks.

Sources:
- [CrazyGames requirements](https://docs.crazygames.com/requirements/intro/)
- [CrazyGames technical](https://docs.crazygames.com/requirements/technical/)
- [CrazyGames ads](https://docs.crazygames.com/requirements/ads/)
- [CrazyGames gameplay](https://docs.crazygames.com/requirements/gameplay/)
- [CrazyGames Basic Launch metrics](https://docs.crazygames.com/resources/basic-launch-metrics/)
- [CrazyGames SDK: game](https://docs.crazygames.com/sdk/game/)
- [CrazyGames SDK: video ads](https://docs.crazygames.com/sdk/video-ads/)
- [CrazyGames SDK: data](https://docs.crazygames.com/sdk/data/)
- [Poki HTML5 SDK](https://developers.poki.com/guide/sdk-html5)
- [Working with Poki](https://developers.poki.com/guide/working-with-poki)
- [Poki revenue and deal types](https://developers.poki.com/guide/revenue-deal-types)
- [Poki player fit test](https://developers.poki.com/guide/player-fit-test)
- [Poki web fit test](https://developers.poki.com/guide/web-fit-test)

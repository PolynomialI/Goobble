# Goobble

A web game for Poki and CrazyGames: a rolling ball of goo that magnets up everything in a city, from cans and rats
to cars, houses, skyscrapers and landmark towers. More maps open with stars (the jungle at 3, the farm at 7). Made by the same owner as Project Gel
(`PolynomialI/projectgel`), with Project Gel's look: its GUI style (bubbly outlined titles, jelly buttons, white
cards on sky blue), its Fredoka font, synthesized sound and a single HTML file.

Read `STATUS.md` first (where things stand, its standing rules at the top), then `PART7.md` (the portals' rules and
the playbook, copied from Project Gel's handoff). `test/TOOLS.md` lists the test tools.

Standing word from the owner, every session:
- **Phones: sideways only.** The game must work on phones and tablets held sideways: touch controls, and menus and
  HUD that fit small wide screens (640x360 up). An upright phone gets a "turn your phone sideways" screen; don't
  build portrait layouts. Desktop and laptop windows (Chromebooks included) are the main target: check 1100x720
  first.
- Work on `main`, commit often, push, keep `STATUS.md` current.
- **Send the game file after every update.** Whenever a change to the game is built and committed, send
  `dist/goobble.html` in the chat right away.
- State assumptions and define "done" before big tasks. Be honest about what was verified and what wasn't.
- **Ask the owner before anything that touches their portal accounts.**
- Quality bar: Project Gel's standard of looks, juice and smoothness, "no cheaping out". Don't add unnecessary text
  in the GUI.
- Original work only: genre conventions are fine; landmarks are original designs inspired by famous towers, not
  copies.
- No model names in commits; never open a pull request unless asked. Commits end with the Co-Authored-By and
  Claude-Session lines.

Build: `node build.mjs` writes `dist/goobble.html` from `src/index.html` and `src/*.js` (concatenated in name order).

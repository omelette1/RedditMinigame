# The Unreliable Map

## v0.4 expedition preview

The `v0.4-expedition` branch introduces a twelve-stage journey, class-exclusive actions, preparation, Health/Supplies/Knowledge/Trust thresholds, persistent setbacks, and a date-seeded illustrative survey map. The original visual components (cover, role cards, map sidebar, dice panels, ending parchment and Chronicle cards) are reused. There are now 24 authored base quests and 8,064 modular daily editions (24 × 7 × 8 × 6), not 8,064 wholly original story arcs. Expanding the daily rotation changes which quest appears on a given date; older active runs must be restarted, while completed chronicles remain available. Run `npm start` and open `http://localhost:8000/index.html`. Existing chronicles remain saved; an older active run must be restarted to enter the new rules. The descriptions below document the legacy v0.3 engine, which remains in the repository for compatibility. The new edition still needs browser and on-Reddit playtesting.


**An original branching daily fantasy expedition for Reddit Interactive Posts.**

Everyone gets the same quest on a given Pacific calendar day. You choose a role and a route through a map that may be partly outdated; a witness, a daily field report and one scouting lantern help you decide. At each encounter and final dilemma, choose one of three actions and roll a real D20. Successful and failed attempts have different consequences; a failed encounter opens a new recovery route with a different set of final choices. Your decisions and dice determine whether you arrive, keep your oath or uncover a secret. The ending card can be copied into the Reddit post's comments to compare outcomes.

## How the game actually plays

1. **Cover:** Preview the current episode and its central promise.
2. **Traveler:** Choose Warden (more Resolve), Scribe (a head start on Clues), or Tinker (extra Supplies).
3. **Map:** Compare three route claims with a witness account and a daily omen. Optionally scout one route. Maps are **not always wrong**.
4. **Encounter:** Your chosen route adds a cost and can reveal clues. Pick one of three authored responses (including an optional ally trade) and review its D20 target, bonus, and success chance. Then **roll the die** to determine whether your attempt succeeds. Failure opens a new recovery story with its own three options.
5. **Final decision:** Choose one of three actions specific to the successful route or the recovery branch. Roll the die again. Resolve must remain above zero to reach the destination. Keeping your oath requires at least 3 Promise **and a successful final roll**; 3 Clues reveals the hidden truth.
6. **Chronicle:** See both D20 results, narrative consequences, and an ending determined by your decisions and rolls. Copy the compact result to Reddit comments or replay another branch.

The **daily quest generator is deterministic**, but **D20 rolls are genuinely random**. The authored story branches are not a generative text chatbot, and the dice are never hidden. The same daily scene appears to everyone, but identical choices can produce different outcomes because of their real D20 rolls.

## Daily content and procedural replayability

- 12 authored settings with their own introductions, witness accounts, paths, encounters and final dilemmas.
- 7 rotating map conditions, 8 authored world complications and 6 distinct recurring travelers are now combined deterministically by the Pacific date. That gives **12 × 7 × 8 × 6 = 4,032 distinct modular combinations** before the entire combination cycle repeats. These are **NOT 4,032 wholly original story arcs**: each of the 12 main quests repeats with changed events, conditions, ally interactions and choices.
- 3 roles × 3 routes × 3 encounter choices × 3 final choices = **81 potential decision-choice combinations per daily edition**, plus two separate D20 checks that can each pass or fail. A failed encounter unlocks **three distinct recovery actions** in the final scene. Some ally choices cost Supplies and may be inaccessible if Supplies run out. Both rolls are persisted so reloading cannot reroll an attempt.
- The chapter changes at **midnight America/Los_Angeles** and rechecks while open; a previous day's in-progress run is not migrated to the new day.
- Progress now syncs with each signed-in player's Reddit account using Devvit's server-authenticated `context.userId` and Redis. The current quest, its choices, first result, and a bounded history of 40 completed journeys are saved. Reopening the game on another device in **the same subreddit installation** restores the same progress. Reddit's Redis is siloed by subreddit; there is no global cross-subreddit account profile or automatic new-post scheduler.

The standalone localhost preview uses a separate browser-only save. In the Reddit app there is **no silent local fallback** if authenticated storage is unavailable: the game displays an error rather than falsely claiming that progress was saved. Old localhost saves from the earlier prototype are not automatically migrated.

### Limits and next creative milestones

Journeys still have a compact structure (route → three-way encounter → D20 outcome → branched three-way finale → D20 outcome). The generator assembles compatible authored modules; it does not write new prose through a live AI model, invent wholly new chapters, or create an infinite procedural world. **D20 dice rolling is implemented; combat is intentionally not.** The writing and mechanics differ, and branches affect scores, fate and chronicle, but this is not yet an open-ended tabletop roleplaying engine. Further polish should prioritize **mid-journey branching scenes**, unlockable secrets, richer chapter-specific puzzles, and player research/playtests before claiming fully unique stories every day.

## Run in a regular browser

Node 24+ is used for the Devvit toolchain. For the standalone game:

```sh
python3 -m http.server 8000 --directory public
```

Visit `http://localhost:8000/index.html` to play the full game locally. The inline Reddit splash page requires a Devvit bundle and will not work from a plain Python server until built.

## Build, test and playtest on Reddit

```sh
npm install
npm run check
npm run devvit:playtest
```

The build bundles the Reddit client splash into `public/splash.js` and the Devvit Web server as CommonJS in `dist/server/index.js`. `devvit.json` declares `splash.html` as the compact inline preview and `index.html` as the expanded game; the opening button calls `requestExpandedMode` directly from a click.

Use the **Create today's Unreliable Map game** moderator subreddit action to create a game post once the app is installed. Alternatively use the Devvit CLI and Reddit developer tools to create a custom post. Moderators can enable or disable automatic daily posts using the subreddit menu. Enabling creates today's dated post and allows the Reddit-hosted scheduler to check every 15 minutes for a new Pacific day. The manual action shares the same daily reservation. New dated posts become read-only archives after midnight; older undated posts retain the legacy rolling behavior.

For upload and release, follow the current official [Devvit development docs](https://developers.reddit.com/docs/capabilities/devvit-web/devvit_web_overview). Before hackathon submission, run an actual on-Reddit desktop and mobile playtest, upload, set up the app listing, and submit a working public game-post link. Neither GitHub source inspection nor passing unit tests proves the packaged app operates on Reddit.

## Testing

`npm test` covers the 12 episode definitions, Pacific date boundaries, all 4,032 modular edition combinations, D20 checks and both success/failure branches, alternate recovery scenes, illegal dice rerolls, and UI element IDs. `npm run check` also checks JS syntax and bundles the Devvit client/server with esbuild. GitHub Actions runs these checks on new commits and pull requests. The new `tests/progress.test.js` also covers per-user isolation, save/resume, rejection of forged scores, stale revisions, day rollover, history bounds, and account data deletion.

## Hackathon

[Reddit Game of the Day Hackathon](https://redditgameofday2026.devpost.com/rules). Judges evaluate **Delightful UX**, **Polish**, **Reddity/community fit**, and **Daily Content**. The design aims to be a short daily challenge with clear shareable variation, not a generic collaborative writing prompt.

The README and GitHub repository provide the source, but do not replace the required app listing or a live public Reddit game post. A demo is optional; check official rules for the current submission specifics.

## Reddit account-linked progress

**No separate registration or Reddit password is required.** Reddit supplies the signed-in user's internal `t2_` identifier to the trusted Devvit server context. Save endpoints do not take a username or user ID. The server stores a record under a private account key in Reddit-hosted Redis for that subreddit installation. Clients send **actions** (select role, route, scout, choose one of three actions, roll, continue), rather than arbitrary stats, scores, or outcomes. The server generates the D20 result using Node's cryptographically secure `randomInt(1, 21)`, applies the game rules, and writes the new state atomically. The `WATCH`/transaction and revision checks reduce concurrent-device overwrite risks.

The **MY CHRONICLE** menu lists completed adventures and today's personal first ending. Use **DELETE MY SAVED ADVENTURES** in the Chronicle to delete that installation's save record. Data expires automatically after **30 days of inactivity** to minimize indefinitely retained account-linked data. A returning player after that period starts fresh; the game does not promise permanent lifetime saves. Account data is not shared between subreddit installations. The game doesn't post or comment automatically, and it doesn't store Reddit posts, comments, messages, or display names.

### API endpoints

- `GET /api/progress`: return the authenticated player's private current run and archive.
- `POST /api/progress/action`: accept a validated action and expected revision; reject stale revisions with HTTP 409.
- `DELETE /api/progress`: delete the requesting player's entire save record.

These use Reddit's built-in server identity, not client-submitted IDs. `devvit.json` enables Redis. To validate that sync works **inside Reddit**, run `npm run check` followed by `npm run devvit:playtest`; test as two distinct Reddit users and on two devices. No external identity provider or database is needed.

### How the generator works (without routine content updates)

`public/generator.js` contains two curated module sets: eight world complications (with new hazards, descriptions and scenes) and six traveling allies (each contributes an extra encounter option and a final choice). `public/story.js:getDispatch(dayKey)` selects a consistent quest/omen/twist/ally tuple using the Pacific calendar date. No AI API calls, background jobs, manual publishing or recurring code releases are required to change **the quest shown by the app** at midnight Pacific. Everyone sees the same **quest and options** on a given day. Individual dice results are random and may send different players down different branches.

**Publishing a new Reddit post each day is separate.** Moderators can enable the scheduler via the subreddit menu. Dated posts retain their own quest preview and close for new gameplay when the next Pacific day begins. A reserved day with an ambiguous post submission is not retried automatically to avoid duplicate posts; inspect developer logs and the subreddit if this occurs. Each day is a different *combination*, not an entirely new hand-crafted narrative. The 4,032-edition cycle is a mathematical combination count, not proof of literary uniqueness or quality. Before submission, human editing should ensure the assembled scenes are coherent and rewarding.

The original unreliable-map mechanic remains: some maps are correct, and the witness accounts and visible daily conditions help players decide. The world complication applies an extra hazard to one known route. Ally trade options cost 1 Supply; the Tinker has enough to use both the mid-journey and final trade. `tests/generator.test.js` verifies deterministic daily content, all 4,032 tuples, successful and failed skill-check branches, third-choice persistence, and Supply gating.

## Real D20 checks (no combat)

Choosing one of the three actions at the encounter or finale **does not immediately apply it**. Instead, the game saves the pending choice and shows its exact skill check: **D20 + ability bonus**, compared with a difficulty target (DC). Warden has a specialty on bold first actions, Scribe on investigative second actions, and Tinker on tool-using third actions; current stats also influence the bonus. The difficulty rises with the risk of the action. A **natural 20 always succeeds**, and a **natural 1 always fails**.

- **Success:** Apply the action's effects, show its authored outcome, and continue along the successful branch. A successful encounter uses the original final scene and actions.
- **Encounter failure:** Show a distinct failure scene, apply the setback (and still spend any committed Supplies), and open a **recovery detour** with three different final options and scenes. An unsuccessful investigation may reveal a clue despite the setback.
- **Finale failure:** The promise cannot be fully kept, even if the player's prior Promise points were sufficient. The game still tells a concrete failure-ending story; the character can survive, gain clues, and return to the Chronicle.

Two D20 results, target thresholds, decisions, consequences, and the branch taken are part of the saved history. A pending or resolved roll is stored on the Reddit account and cannot be rerolled by refreshing the post. **Explicitly replaying an adventure starts a new attempt with new dice**; the first result for the day remains recorded separately. The standalone localhost demo uses `crypto.getRandomValues` and labels its saves local-only; the deployed Reddit server uses `node:crypto` inside the `WATCH`/transaction flow.

The D20 mechanics and story content are original for this project. There are **no combat rules** and no usage of D&D-branded characters, settings, or published story text. The current quest is still a concise mini-adventure rather than a full tabletop campaign.

### Release validation

Run `npm run check` and `npm run devvit:playtest`, and test both successful and failed rolls on desktop and mobile, including save/reload, repeated clicks, another device, and another account. GitHub source checks don't guarantee that Reddit's deployment and WebView run successfully.

### Security and deployment notes

- Unrevealed threat rolls are omitted from server responses. A committed daily attempt cannot be restarted before an ending; later runs are practice.
- Community results use daily sorted sets, bounded count/top-ten reads, and transactions with account saves/deletions. The old v6 test ledger is not imported. New community keys expire after 48 hours; saves expire 30 days after the last saved action. Reads do not recreate deleted data or extend retention.
- Self-service deletion removes saved adventures and their community entries. A user who deletes all data can enter again; no persistent anti-cheat tombstone is retained. This is a privacy tradeoff, not a prize-grade anti-cheat system.
- Per-account API rate limits, strict JSON bodies, explicit moderator checks and loopback-only local preview are enabled. Run `npm audit` and verify real Devvit permissions, Redis transaction behavior and two-account isolation before release.

### Optional sound effects

Use SOUND OFF / SOUND ON in the game header. Sound is off on the first visit, remembered locally when possible, and begins only after a user gesture. Original Web Audio synthesis provides parchment, lantern, passage, dice, danger, success, setbacks, and three ending cues. There are no external audio files, new dependencies or network requests. Audio failure or muting cannot affect gameplay or scores. Test playback and mute in the actual Reddit expanded view on desktop and mobile.


## Hackathon release checklist (v0.4)

Use **Create always-playable Map demo post** once and submit that permanent link. Unlike a dated post, it opens the current Pacific day's quest even after midnight. Enable automatic posting only in the intended installation; the scheduler checks every 15 minutes. If a post submission fails after reserving a date, inspect logs and the subreddit rather than blindly creating duplicates.

The current implementation has 24 authored quests, twelve expedition stages, three classes, route scouting, resource requirements, D20 skill checks, account-linked saves and anonymous daily community scores. Modular variations are not separate hand-written adventures. The expanded game has an explicit exit button, and sharing copies the result for the player to paste into comments.

Before submission: verify post creation and moderator controls; run an expedition on desktop and mobile; exit and reopen midway; check account isolation with a second account; finish and compare the actual community ledger; test midnight rollover and the evergreen demo. Confirm the app listing and demo-post URL are accessible to judges. Follow the official hackathon rules for publication and access requirements.


### Illustrated scene assets

Optional local WebP paintings live in `public/art/<quest-id>/`. The renderer prefers `departure-<route-name-slug>.webp` for departures, `chapter-<stage>.webp` for story stages, and `ending-success.webp` or `ending-failure.webp` for the final chronicle. It falls back to `cover.webp` for that quest, then the original setting-specific SVG. The inline preview also uses the quest painting. Assets are bundled as static files, not generated or downloaded from external services during play. Install the separately supplied artwork pack at the repository root and commit its public/art files before deployment. The release pack contains all 24 painted quest covers plus all 24 routes for the eight illustrated launch quests. Other routes, chapters and endings use their quest painting unless a dedicated asset exists.

### Offline artwork generation pipeline

Install the existing 48-scene ZIP at the repository root first. Run `npm run art:manifest` to export all 312 prompts and inspect existing coverage. No API requests are made by the manifest or check commands. To generate one missing scene, set OPENAI_API_KEY in your local environment (never commit it), then run `npm run art:generate -- --limit 1`. Use `--quest ember-rail` or `--kind route` to narrow the selection. The default model is gpt-image-1-mini, medium quality, portrait 1024x1536 WebP; use --model, --quality, or --size to change those settings. Generation is billable separately from ChatGPT. After approving a sample, generate missing files in controlled batches, then run `npm run art:check` and visually review all artwork. The validator checks WebP headers and exact duplicate bytes, not narrative accuracy. Chapter art represents the authored location rather than every randomly selected hazard or player choice. Do not deploy API credentials; only static WebP files are shipped to Reddit. Commit the generated images after reviewing file size and Devvit upload limits. No image API is called during gameplay.

### Illustrated launch calendar

The public illustrated festival is scheduled for December 1–16, 2026 (Pacific dates). The November 30 edition remains unchanged (Drowned Library). December 1–8: Glass Orchard, Bell Marsh, Last Ember Train, Festival of Masks, Lanterns on Ghost Ridge, Salt Basilica, Threadwood, Drowned Library. December 9–16: Last Ember Train, Glass Orchard, Bell Marsh, Drowned Library, Festival of Masks, Lanterns on Ghost Ridge, Salt Basilica, Threadwood. The eight illustrated quests appear once in each eight-day window; daily modifiers still follow the date. The same deterministic schedule applies to all players, the inline preview, permanent demo and dated posts. From December 17, the standard 24-quest rotation resumes. The other quests are not removed. This is a fixed content calendar, not a user-specific judge mode.

Install the 48-scene pack in the repository root and run `npm run art:launch-check`, then `npm run check`. The release check requires all 24 covers and the 24 scheduled route paintings; `art:check` is reserved for the optional full 312-art expansion and is not a release requirement. Deploy before the submission deadline and verify the evergreen demo and public test-post access. Leave the submitted experience available throughout judging. Do not alter the submitted version after the deadline unless permitted by the organizers.

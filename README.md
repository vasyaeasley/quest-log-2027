# QUEST LOG 2027

A pixel-RPG quest log for UCR Winter 2027: rotating daily quests, a coursework queue, a 10-week hybrid strength plan, a Bingo card and weekly bosses. It is an offline-ready web app in plain HTML, CSS and JavaScript, with no build step and no libraries.

**v1.6.0: Campfire Fuel** adds a fuel-based save gate, guaranteed level-up chests, a form guide for every lift, new camp bosses and praise that sounds like a person wrote it. Phones keep the single column, safe areas and bottom navigation; screens at least 960px wide use two columns and top navigation. The save key (`quest2027_rpg_v2`) and schema (2) are unchanged. Finish an in-progress v1.1 workout with its original sets; repeating it starts the new plan. Older A/B/C circuits are still accessible under Home / Express for their original week.

## Run it locally

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>. Service workers need `localhost` or HTTPS, so opening `index.html` as a file will not work offline.

## Put it on GitHub Pages

1. Create an empty GitHub repository, then push this folder:

   ```sh
   git remote add origin https://github.com/YOUR_NAME/quest-log-2027.git
   git push -u origin main
   ```

2. In the repository, open **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. The app appears at `https://YOUR_NAME.github.io/quest-log-2027/`.

On the GitHub Free plan, Pages needs a public repository. Your progress is not published with the site. It stays in the browser unless you export it or enable cloud sync.

**Each time you deploy a change, raise `VERSION` in `sw.js`.** Otherwise installed copies keep the old files. The app then shows an UPDATE button.

## Install it on your phone

- **iPhone:** open the site in Safari, tap Share, then **Add to Home Screen**.
- **Android:** open the site in Chrome, open the menu, then **Install app** or **Add to Home screen**.

Open it once while online so it can store its files. On iPhone, the Home Screen app and Safari keep separate saves, so install first and play there.

## Back up your save

Clearing site data deletes the local save and sync credentials. Use **Settings > Export** periodically, especially before connecting devices or importing. Import and Reset disconnect this browser without erasing the Gist.

## Optional cloud sync

1. Start on the device with your existing progress. Create a GitHub personal access token with only **Gists: read and write** (classic scope: `gist`). Prefer an expiration date.
2. In **Settings > Cloud Sync**, paste the token and tap **Connect / Auto-setup**. The app finds or creates a secret `Quest Log 2027 Sync` Gist containing `quest-log-2027-sync.json`. Wait for **SYNCED** before connecting another device.
3. Repeat on the second device with a token for the same account. If you have multiple matching Gists, enter the desired Gist ID, not its URL.

Auto-sync checks on open and foreground (20-second cooldown) and waits two seconds after edits. Tap the HUD status or **Sync Now** to retry. Offline changes stay local. Records merge separately, including Learn notes, individual sets and logged activities. The browser keeps the last common save in `quest2027_sync_base_v1` to combine XP and gold changes. Undo and deletion markers expire after 30 days. Focus countdowns stay local. GitHub Gists do not offer atomic simultaneous edits; wait for **SYNCED** before switching devices when possible. Truncated files or saves at the 1 MiB limit stop sync without replacing the remote file.

**Privacy:** A secret Gist is unlisted, not encrypted or access-controlled. Anyone with its URL can read your notes, schedule and save history. The token is stored in this browser's `quest2027_sync_v1` key, never in the game save, exported backup or Gist. Use only trusted devices and origins: other scripts on the same origin (including other Pages projects under the same host) can read local storage. **Disconnect & Clear Token** removes the connection and snapshot from this browser. Revoke the token or delete the Gist separately on GitHub.

## Day Compass

Tap **Next Up** in Camp for today's timeline. **Settings > Class Schedule** edits each course label, day, time and Zoom flag. Wednesday's Zoom reminder runs from 10:30 to 11:20 AM local time. Suggested study, movement and rest windows are optional: they never affect HP or rewards, and the campfire doesn't check them. Class days still count toward the full-clear bonus. January 18 is a Rest Shrine, and the game day still changes at 4 AM.

**Settings > Day Compass** controls the expanded view and weekend anchors. Saturday defaults to a 10:30 AM wake target, outdoor run, Bingo and SRC from 3–7 PM. Sunday defaults to a 10 AM wake target, study, errands, SRC from 3–11 PM and an 8:30 PM Monday packing reminder. The Belay Wall note is Sunday–Thursday, 5:30–9:30 PM. Hours are editable defaults, not a live facility feed. Save each day's changes separately.

The weekend target favors unfinished weekly Bingo picks, then rotates other unfinished tiles. Before 1 PM, a run, climb, workout, Learn completion or two quests clears the morning nudge. Weekend habits enter future quest rolls without changing today's list. **Weekend Rest Mode** in Next Up replaces training prompts with easy mobility until the next 4 AM rollover. It protects that day from a missed-save penalty or a boss deadline strike without granting a save, streak increase or trophy. To light the fire on a rest day anyway, finish the usual weekend quests plus one gentle thing: a stretch, 15 minutes of Core & Stretch, any light activity, or the **Rest Check-in** button. Normal stakes resume the next game day. Weekend settings and dated rest choices sync with your save.

## House rules

- XP stays loose until you light the campfire. An unsaved day counts as missed, even if you did some work.
- The day rolls over at 4:00 AM local time.
- Before Jan 4, 2027 you are in Training Camp and nothing hurts. Settings has a sandbox for previewing damage and bosses.
- Stats hides future opponents behind sealed plaques. Each of the 11 encounters has its own sprite. The current boss is animated; defeated bosses display the date you beat them. Preview Boss in the sandbox reveals future encounters.
- From Jan 4 a missed day costs 25 HP and your streak. The first miss drops 40% of loose XP. Another miss shatters the Soul. While cursed, earn 0.75x XP. Escape in one day: reach 6 fuel with a class or real movement in it, complete two quests (shrunk counts), then light the fire to reclaim 75% of the Soul.
- A Soul Ward is used automatically on a missed day.
- You can keep earning after saving. "Stoke the fire" banks the extra XP.
- Head to Bed in the recap plays nightfall. Settings controls the bedtime reminder (45 minutes before 23:30 by default), ambient sound, reduced motion and animation previews. Test Sound checks the current audio session.

## Campfire fuel

Tap the bar above **Light Campfire** to see what you have and what one more thing would add. Fuel is worked out from the day's records, so synced devices always agree.

| Done today | Fuel |
| --- | --- |
| Class learned | 2 each |
| Living Room Mode on a class | +0.5, up to 1 |
| Finished workout, run, climb, or sport of 20+ min | 3 for each kind, once a day |
| Quest worth 10 / 20 / 35 XP | 0.5 / 1 / 2 |
| Shrunk quest | 0.5 |
| Stretch bonus or 15+ min Core & Stretch | 0.5, up to 1 |
| Focus sprint | 0.5, up to 1 |
| Warmup run | 0.5, up to 1 |

- **Weekdays:** 6 fuel, including at least one class or real movement. Cursed days also need two quests.
- **Weekends:** 4 of 6 daily quests (two thirds if there are fewer) plus a run, climb or finished workout. Other sports don't count here unless you set `FUEL.weekend.sportCounts` to `true` in `data.js`.
- **Weekend Rest Mode:** the same quests, with one gentle thing in place of movement.
- **Holidays:** optional, no penalty for skipping.

## Levels and chests

Levels 1 to 4 need 80, 100, 120 and 140 XP. After that each level needs 32 more than the last, so level 5 takes 172 and level 20 takes 652. Older saves keep their level and XP.

Every level gained leaves one chest in Camp. It holds 40 gold plus 10 per level and heals up to 15 HP unless you are Hollowed. Every third level adds a Defer Shield and every fifth adds a Soul Ward. If you are already full, a shield becomes 110 gold and a ward becomes 150. Sync remembers which chests were opened, so two devices can't open the same one twice.

## Living Sanctuary

Camp ascends at levels **1, 3, 5, 8, 11, 14 and 18**. Tap **FLR** by the date to revisit an unlocked floor. Your level determines the starting floor on older saves. New unlocks take you up automatically; losing a level never takes a floor away.

**Stats → Shrine Shop → Sanctuary** has 21 permanent collectibles. Buying equips the item. Equip or remove it later for free. Choose one flame, shelter, ground decoration, overhead decoration and pet. Both wildlife effects can run together. A third side prop replaces the oldest of the two on display. Gist sync keeps your collection and highest floor, and merges your teleport and each equipment slot separately.

**Stats → View Ranks** compares the five hero silhouettes. Use **Show Preview** to reveal future ranks. **Settings → Training Sandbox → Preview Floor & Sanctuary** lets you mix items on any floor without spending gold or changing your camp.

## Training

**Up Next** rotates Upper Push → Upper Pull → Legs & Core. Pick any split on any day. Going out of order or doing Home / Express pays in full and leaves the recommendation in place.

The Day Compass shows the queued muscle groups on Monday, Wednesday, Friday and weekends. Thursday evening suggests optional core and stretching instead. **Muscle Guide** groups the selected lifts by muscle; solid tags mark the main target and muted ones show supporting muscles. **Swap** compares equipment, difficulty and muscle emphasis. Custom exercises keep the original slot's intended targets. Tap **?** on any lift for setup, cues, target muscles and a growth tip.

Gym sessions use two hard working sets per lift, with exercise-specific reps in reserve (RIR). Tap the set badge for warm-up and rest guidance. Push-ups and pull-ups keep their 10-week progressions. The push finisher is one continuous drop set, or swap to two sets of pushdowns. Face pulls and calf raises are optional.

Tap **Log WT** beside **Swap** for individual sets, or check the whole block. Enter pounds using the displayed convention (for example, per hand for dumbbells) and reps, or seconds for planks. Gray numbers are the last session's values for that exact lift, not logged sets. Swapping resets only that exercise's current sets. Finish the session to add it to Stats.

**Log Other Machine** saves a standalone set to **Stats → Other** alongside Home / Express. Reuse the exact machine name. Each set syncs separately; the chart uses the best set per machine per day. These entries don't award XP or advance the split queue.

**Strength Timelines** compares each lift against its own first session. **Top WT** takes the heaviest set, breaking ties by reps. **Est. Max** selects the highest Epley estimate (`lb × (1 + reps / 30)`); timed holds use load only. Tap a square for set details, a lift or scoreboard row to isolate it in pounds, or **All** to return to percentage gains. A bodyweight start has no percentage denominator; use **LBS** to see later added load.

A split earns 55 XP, 50 damage and 12 gold. **Stretch & Mobility** is optional. Check every stretch and finish that session, in either order on the same game day, for 10 bonus XP, 5 damage and 2 gold once that day. Normal curse and boss limits apply. **Start Hold** uses the rest timer; restart it for the other side. Uncheck a stretch to undo the bonus before banking it.

Pair a workout with any run, climb or sport in either order for one daily hybrid bonus. Two warmups, one full run, one climb and two sports pay out each day. Further runs earn 10 XP; all entries count in Stats. A run, climb or 20+ minute sport counts as weekday movement for the campfire. **Core & Stretch (15 min)** adds a little fuel but is not a movement anchor: it logs one light wildcard, not a workout or finisher. Undo an unbanked activity the same day from Train or Camp's activity picker.

## Make it yours

New schedules use PHYS 130B Tue/Thu/Fri, PHYS 135B Mon/Wed/Thu/Fri, Chemistry Tue/Wed/Thu and Russian Mon–Thu. Change class days or edit the four rotating quest pools in Settings. One reroll is free per game day. Repeating custom quests stay separate from the rotation.

Defaults for new saves are in `app.js`; the strength plan, dates, rewards and penalties are in `data.js`. Run game, Compass and mock Gist checks with `node --test tests/*.test.js` (optional, no install or token).

With Chrome and Playwright already available, `node tests/strength.browser.js` checks TRAIN and STATS at 402, 960 and 1280px. `node tests/sanctuary.browser.js` checks the camp, ranks, shop and sandbox at those widths plus 1440px. `node tests/campfire.browser.js` checks fuel, chests, form guides and clipped edges from 375px to 1440px. The app itself needs neither tool.

| File | What it holds |
| --- | --- |
| `index.html`, `styles.css` | App shell and pixel design system |
| `sprites.js` | Pixel art, bosses and the campfire scene |
| `audio.js` | Synthesised sound effects |
| `data.js` | Calendar, plan, quests, Bingo, shop, form guides, praise lines, balance numbers |
| `sync.js` | Change tracking, record merging and optional Gist client |
| `app.js` | Rules engine, saving and screens |
| `sw.js`, `manifest.json` | Offline support and install details |
| `generate_icons.py` | Rebuilds `icons/` using only the Python standard library |

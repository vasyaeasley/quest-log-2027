# QUEST LOG 2027

A pixel-RPG quest log for UCR Winter 2027: rotating daily quests, a coursework queue, a 10-week hybrid strength plan, a Bingo card and weekly bosses. It is an offline-ready web app in plain HTML, CSS and JavaScript, with no build step and no libraries.

**v1.2.0** keeps the v2 save key (`quest2027_rpg_v2`) and backup format. Finish an in-progress v1.1 workout with its original sets; repeating it starts the new plan. Older A/B/C circuits are still accessible under Home / Express for their original week.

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

On the GitHub Free plan, Pages needs a public repository. The code becomes public, but your progress never leaves your device.

**Each time you deploy a change, raise `VERSION` in `sw.js`.** Otherwise installed copies keep the old files. The app then shows an UPDATE button.

## Install it on your phone

- **iPhone:** open the site in Safari, tap Share, then **Add to Home Screen**.
- **Android:** open the site in Chrome, open the menu, then **Install app** or **Add to Home screen**.

Open it once while online so it can store its files. On iPhone, the Home Screen app and Safari keep separate saves, so install first and play there.

## Back up your save

Progress lives only in this browser's storage. Clearing site data deletes it. Use **Settings > Export** now and then, and **Import** to restore or move to another device.

## House rules

- XP stays loose until you light the campfire. An unsaved day counts as missed, even if you did some work.
- The day rolls over at 4:00 AM local time.
- Before Jan 4, 2027 you are in Training Camp and nothing hurts. Settings has a sandbox for previewing damage and bosses.
- Stats hides future opponents behind sealed plaques. Each of the 11 encounters has its own sprite. The current boss is animated; defeated bosses display the date you beat them. Preview Boss in the sandbox reveals future encounters.
- From Jan 4 a missed day costs 25 HP and your streak. The first miss drops 40% of loose XP. Another miss shatters the Soul. While cursed, earn 0.75x XP. Escape in one day: learn or train, complete two quests (shrunk counts), then light the fire to reclaim 75% of the Soul.
- A Soul Ward is used automatically on a missed day.
- You can keep earning after saving. "Stoke the fire" banks the extra XP.
- Head to Bed in the recap plays nightfall. Settings controls the bedtime reminder (45 minutes before 23:30 by default), ambient sound, reduced motion and animation previews. Test Sound checks the current audio session.

## Training

**Up Next** rotates Upper Push → Upper Pull → Legs & Core. Pick any split on any day. Going out of order or doing Home / Express pays in full and leaves the recommendation in place.

Gym sessions use two hard working sets per lift, with exercise-specific reps in reserve (RIR). Tap the set badge for warm-up and rest guidance. Push-ups and pull-ups keep their 10-week progressions. The push finisher is one continuous drop set, or swap to two sets of pushdowns. Face pulls and calf raises are optional.

Tap an exercise for individual sets, or check the whole block. Enter actual pounds and reps for estimated one-rep max (Epley) and session volume records. Gray numbers are last session's values, not logged sets. Use seconds for planks. Swapping a lift resets only that exercise's current sets.

A split earns 55 XP, 50 damage and 12 gold. Pair it with any run, climb or sport in either order for one daily hybrid bonus. Two warmups, one full run, one climb and two sports pay out each day. Further runs earn 10 XP; all entries count in Stats. A run, climb or 20+ minute sport qualifies as movement for the campfire. Undo an unbanked activity the same day from Train or Camp's activity picker.

## Make it yours

New schedules use PHYS 130B Tue/Thu/Fri, PHYS 135B Mon/Wed/Thu/Fri, Chemistry Tue/Wed/Thu and Russian Mon–Thu. Change class days or edit the four rotating quest pools in Settings. One reroll is free per game day. Repeating custom quests stay separate from the rotation.

Defaults for new saves are in `app.js`; the strength plan, dates, rewards and penalties are in `data.js`. Run engine checks with `node --test tests/engine.test.js` (optional, no install).

| File | What it holds |
| --- | --- |
| `index.html`, `styles.css` | App shell and pixel design system |
| `sprites.js` | Pixel art, bosses and the campfire scene |
| `audio.js` | Synthesised sound effects |
| `data.js` | Calendar, plan, quests, Bingo, shop, balance numbers |
| `app.js` | Rules engine, saving and screens |
| `sw.js`, `manifest.json` | Offline support and install details |
| `generate_icons.py` | Rebuilds `icons/` using only the Python standard library |

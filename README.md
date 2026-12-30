# QUEST LOG 2027

A pixel-RPG quest log for UCR Winter 2027: daily quests, a coursework queue, a 10-week strength plan, a Bingo card and weekly bosses. It is an offline-ready web app in plain HTML, CSS and JavaScript, with no build step and no libraries.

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
- From Jan 4 a missed day costs 25 HP, your streak and 40% of loose XP. Save the next day to reclaim 75% of what dropped.
- A Soul Ward is used automatically on a missed day.
- You can keep earning after saving. "Stoke the fire" banks the extra XP.

## Make it yours

Classes and their days, quests and Bingo tiles are editable in the app. All four classes start as Monday to Friday, so set your real timetable in Settings.

Defaults for new saves, the strength plan, dates, rewards and penalties are in `data.js`.

| File | What it holds |
| --- | --- |
| `index.html`, `styles.css` | App shell and pixel design system |
| `sprites.js` | Pixel art, bosses and the campfire scene |
| `audio.js` | Synthesised sound effects |
| `data.js` | Calendar, plan, quests, Bingo, shop, balance numbers |
| `app.js` | Rules engine, saving and screens |
| `sw.js`, `manifest.json` | Offline support and install details |
| `generate_icons.py` | Rebuilds `icons/` using only the Python standard library |

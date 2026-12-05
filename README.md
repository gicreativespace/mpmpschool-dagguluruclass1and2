# GI Education – Learn · Inspire · Motivate

Offline-capable PWA for Grade 1 & 2 (75-day FLN plan, English A–Z tracing, daily exercises). Plain HTML/CSS/JS, no backend.

## Deploy on GitHub Pages
1. Create a new repository named `gi-education` on GitHub (Public).
2. Upload **everything in this folder** keeping the structure: `index.html`, `days.js`, `manifest.json`, `sw.js`, `README.md` and the `assets/` folder (`images/`, `pages/`, `icons/`) at the repository root.
3. Repository Settings → Pages → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)` → Save.
4. Open `https://<your-username>.github.io/gi-education/` (HTTPS is required for offline/install).
5. Open the link once online and wait ~1 minute so every file is cached. Then use *Add to Home Screen / Install app*.

## Updating
Change `const V='gi-education-v1'` in `sw.js` to `v2`, `v3`… after every edit so devices refresh their cache.

## Files
`index.html` (app), `days.js` (75-day data), `games.js` + `games.css` (all game engines), `sw.js` (offline cache), `manifest.json`, `assets/` (images, textbook pages, icons).

## Notes
- Progress is saved in the browser (localStorage key `gi.v1`).
- Voice uses the browser's Text-to-Speech; Telugu needs a te-IN voice installed on the device.
- Source of the 75-day content: Grade 1 & 2 75 Days Daywise Action Plan V7.

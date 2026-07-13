# Will You? 💌 — a cute interactive proposal site

A mobile-first, glassmorphic, visual-novel-style single page site: tap to begin → the ask → celebration → pick activities together → pick a date & time → booking confirmed with a countdown. Pure HTML/CSS/JS, no build step, no backend.

```
proposal-site/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── audio/
│   │   ├── intro.mp3        (placeholder, replace me)
│   │   ├── proposal.mp3     (placeholder, replace me)
│   │   ├── celebration.mp3  (placeholder, replace me)
│   │   ├── activities.mp3   (placeholder, replace me)
│   │   └── ending.mp3       (placeholder, replace me)
│   └── images/              (empty — drop any custom photos here)
└── README.md
```

---

## 1. Replacing the music

The `assets/audio/` folder ships with five **empty placeholder files**. Drop in your own `.mp3` files using the **exact same filenames** and the site will pick them up automatically — no code changes needed:

| File | Plays during |
|---|---|
| `intro.mp3` | Tap-to-begin & opening screen |
| `proposal.mp3` | The "will you go on a date with me" screen |
| `celebration.mp3` | Right after tapping YES |
| `activities.mp3` | Activities, date picker, and time picker screens |
| `ending.mp3` | The final "booked" screen |

The music cross-fades smoothly between screens, there's a mute button top-right, and — because mobile browsers block autoplay — sound only starts after the visitor taps "Tap to Begin" (a real user gesture), which is required for iOS/Android to allow audio.

## 2. Changing the text

Almost all copy lives directly in `index.html` — just search for the phrase you want to change and edit it. A few examples:

- Opening line: search for `Hey you… ❤️`
- The question itself: search for `Would you like to`
- The "NO" button's joke replies: open `js/script.js` and edit the `noTexts` array near the top of section 6.
- Activities list: open `js/script.js` and edit the `activities` array (section 8) — each entry is `{ icon: 'emoji', title: 'text' }`.

## 3. Changing the colors

All colors are CSS variables defined once at the top of `css/style.css` under `:root` (light mode) and `[data-theme="dark"]` (dark mode):

```css
--bg-a: #ffe3ef;     /* background gradient stop 1 */
--bg-b: #e9e6ff;     /* background gradient stop 2 */
--bg-c: #dcefff;     /* background gradient stop 3 */
--accent: #ff8fb1;   /* primary pink accent (buttons, headings) */
--accent-2: #b6a6f2; /* lavender accent (gradients) */
--accent-3: #8fd3ff; /* baby blue accent (focus rings) */
--ink: #5b4b66;      /* main text color */
```

Change any hex value and it updates everywhere it's used (buttons, gradients, glows, calendar highlights, etc). The site auto-detects the visitor's system light/dark preference on load, and there's also a manual toggle (moon/sun icon, top-right).

## 4. Hidden easter eggs

- Tap the 🌙 moon on the very first screen → stars twinkle across the sky.
- Tap the 🌸 flower on the final screen → butterflies flutter up.
- Tap the ❤️ heart logo on the opening screen **5 times** → a secret "you found the hidden ending" message appears.

## 5. Deploying

This is a fully static site — any static host works. Three easy options:

### GitHub Pages
1. Create a new GitHub repository and push this folder's contents to it (index.html at the repo root).
2. In the repo, go to **Settings → Pages**.
3. Under "Build and deployment", set **Source** to `Deploy from a branch`, branch `main`, folder `/ (root)`.
4. Save — your site will be live at `https://<your-username>.github.io/<repo-name>/` within a minute or two.

### Vercel
1. Push the folder to a GitHub repo (same as above), or install the Vercel CLI (`npm i -g vercel`).
2. Run `vercel` from inside the project folder and follow the prompts — no framework/build settings needed, it's a static site.
3. Vercel gives you a live URL immediately, and redeploys automatically on every push if you connected a GitHub repo.

### Replit
1. Create a new Replit using the **"Static HTML/CSS/JS"** template (or "Import from GitHub" if you pushed it there first).
2. Upload/drag in `index.html`, `css/`, `js/`, and `assets/` keeping the same folder structure.
3. Hit **Run** — Replit serves `index.html` automatically and gives you a shareable `.replit.app` URL.

---

Made with vanilla HTML, CSS, and JavaScript — no frameworks, no dependencies, no backend. 💌

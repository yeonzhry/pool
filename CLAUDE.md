# pool — brand website

pool is a fictional upcycling brand: clothes thrown away for one small reason
(missing buttons, a hole, out of trend, a stain) are sewn into mushroom lamps.
"pool" = to gather; read backwards it is "loop". Tagline: "What was thrown away comes back on."

This is a class project (AI-Driven Storytelling). The site is React + Vite, styled with styled-components (no UI library). Tokens (colours, fonts, `--ease-out`) and resets live in `src/styles/GlobalStyle.js`, along with the `mobile` / `reducedMotion` media query helpers; each component keeps its own styles in the same file. Use transient props (`$on`, `$dragging`) for state.

## Run

```
npm install
npm run dev
```

## Structure

- `src/pages/Onboarding.jsx` (`/onboarding`): the first visit to `/` in a tab redirects here (`Home` in `App.jsx`, flag in sessionStorage via `src/lib/intro.js`); intro on lime. Logo letters swap LOP → POL, then a View Transition to `/`: the big logo flies into the header's logo spot (`view-transition-name: pool-logo` on both) while the dark room fades in (`html.vt-intro` rules in `GlobalStyle.js`). Timing is the `swapL`/`swapP` keyframes in `Logo.jsx` (one 1.8s timeline).
- `src/pages/Main.jsx` (`/`): dark navy room, pointer is a flashlight (`--lx`/`--ly` CSS vars). A real red button fell off the Buttons Lamp; drag it back onto the empty spot (or press it) → page turns lime, the lamp lights up. Touch screens (`(hover: none)`): no drag and no finger-following light; drag a finger across the dark and the flashlight follows it (the stage is `touch-action: none` while dark, `data-follow` turns the glide off during the drag), or tap to move it there (`--lx`/`--ly` are `@property`-registered so they glide), tap the button to sew it. Once on: "Who decided it's useless?" left and "What was thrown away comes back on" right of the lamp (rust; above / below it on mobile) (left at 1.2s, right at 2.8s). On mobile the lamp is much smaller (`--lamp-h`). Corner text is commented out. Press the sewn button to switch off again. Sounds (click + warm glow on, softer click off) are synthesised in `src/lib/sounds.js` (Web Audio, no files). (`TrailDots.jsx` is no longer used.)
- `src/pages/Archive.jsx` (`/archive`): small polaroids of the 8 photos (garment + lamp of each piece), all one size, scattered round a navy "Archive" label (lime text) in the middle of one screen; hand-placed in `PLACES` (centre in %, desktop and mobile, depth); no floating, the pointer shifts them a little by depth; hover shows the name (garment, or the lamp's name). Click one → that piece's two photos fly into their places on `/archive/:id` (View Transitions, `src/lib/pieceTransition.js`; photos carry `data-vt="{id}-{n}"` on both pages; the detail's "Archive" link flies them back; transition CSS in `GlobalStyle.js`). Photos: `public/img/archive/{id}_1.webp` (garment), `{id}_2.webp` (lamp); piece text in `src/data/archive.js`. Detail (`ArchiveDetail.jsx`: first screen garment → lamp + number/name/garment; scroll down and the short film rises in and plays while on screen (pauses off screen), prev/next under it). Films: `public/video/{id}.mp4` (H.264 720p, autoplay loop with sound, seek bar under it) + poster `{id}.webp`, converted from the HEVC `public/img/ADS_Shorts_{n}.mov` originals. Pieces: 001 Buttons (denim shirt), 002 Stars, 003 Stripes, 004 Horses. Piece text lives in `src/data/archive.js`.
- `src/pages/About.jsx` (`/about`): 1) full-screen logo with the onboarding's LOP → POL swap (keyframes `swapL`/`swapP` from `Logo.jsx`; replays each time it comes back into view), with "Read pool backwards and it becomes loop..." under it; 2) "Clothes are thrown away for [reason]", the reason (rust, dashed underline) on its own line under the sentence, changing every 1.4s, one of them blank (invisible text `BLANK`, so its stitch sits where a real reason's does) for all the other reasons; 3) statement lit word by word on scroll (`--p` × `--n` / `--i` in CSS); 4) the brand film `public/video/main.mp4` (plays while on screen).
- `src/components/FilmControls.jsx`: `useFilm()` + a thin bar under a video: play/pause icon · seek bar (range input) · sound icon · full screen (iPhone: native player); clicking the video also plays/pauses (About, archive shorts). Start videos with `film.start()` (no `muted` attribute): sound on by default; if the browser refuses sound (no click on the site yet) it plays muted and unmutes at the first click/key, unless the viewer turned sound off. Once paused by hand, scrolling back doesn't restart it.
- `src/pages/Loop.jsx` (`/loop`): visitors upload a photo of a garment they threw away (+ optional story; no reason step), all on a lime box, polaroids straight → page goes dark with a running stitch while `/api/loop` makes the lamp → lights up with the lamp polaroid, reason, story; "Save the card" draws a PNG on canvas. `api/loop.js`: Cloudflare Workers AI FLUX.2 [klein] 4B (free daily allowance; only the garment as `input_image_0` (≤512 px) and the lamp shape described in `PROMPT`; given a lamp photo too, it copies that lamp and ignores the garment), keys in `.env` (`CF_ACCOUNT_ID`, `CF_API_TOKEN`; OpenAI `OPENAI_API_KEY` as paid fallback, see `.env.example`); served in dev by the `loop-api` plugin in `vite.config.js`, on Vercel as a serverless function.
- `src/pages/Shop.jsx` (`/shop`): 12 lamps (the 4 archive lamps + 8 shop-only, numbered 005–012; their photos keep their original numbers in `public/img/shop/`, see `file` in shop.js) as polaroids in a grid (3 columns, 2 on mobile); name and price (₩80,000–130,000), straight (no tilt); the 4 archive lamps open `/shop/:no` (`ShopDetail.jsx`: lamp, price, a Buy button that does nothing (disabled, styled as live), the garment it came from, back to Shop). Data in `src/data/shop.js`.
- `src/components/Header.jsx`: desktop is a 3-column grid with the logo in the exact centre, About · Archive left of it, Shop · Loop right; mobile (≤40rem) is logo + hamburger opening a full-screen menu. Navy text; pages on a dark background set `--header-ink` (Main does this while off). Same on every page except onboarding.
- `src/components/Footer.jsx`: thin navy line on every page (pool mark + © 2026 · Instagram icon (`INSTAGRAM_URL`, still `#`) · e-mail), mounted in `App.jsx`. One-screen pages (`/onboarding`, `/`, `/archive`) are exactly 100svh, so it shows only when you scroll.
- `src/components/Logo.jsx`: the mark as inline SVG from `public/Pool_Logo.svg` (box = `--logo-bg`, letters = `--logo-ink`); P / O / L are separate `<g>` (exported `LetterP/O/L`) and `swapL`/`swapP` move them in SVG units for the LOP → POL swap (Onboarding, About). Edit the letter paths here if the SVG changes.
- `public/img/`: cut-out images (transparent). `lamp-001-*-gap` = Buttons Lamp with the red button removed. `button-off/on` = the loose button (on = lit, with thread).

Favicon: `public/favicon.svg` (the logo's P on a navy square) + `public/apple-touch-icon.png` (180px, full mark), linked in `index.html`.

`vercel.json` rewrites every path except `/api/*` to `index.html` (client-side routes like `/onboarding`).

## Design rules

- Colors: only `--lime #EAEA92`, `--navy #072647`, `--rust #A53216` (rust = the reason something was thrown away, and the button). Page backgrounds use `--bg #F1F1B3` (a paler lime); `--lime` stays for lime text/lines on navy.
- Font: DX고딕 only, one family "DX Gothic" in `GlobalStyle.js` (files in `public/fonts/`, weight 100–700 = DX고딕10–70). Body 400, header 600.
- Mood: lots of empty space. One object per screen. Small text (14–17px). No boxes/cards/shadows for decoration.
- DX Gothic draws curly quotes (’) and colons wide (full-width): use straight ' and avoid `:` in running text.
- Hover effects go inside `hoverable` (`@media (hover: hover)`, from `GlobalStyle.js`) so touch screens never get them. The dashed rust "stitch" under a reason is the `stitch(top)` helper (a ::after line; iPhone Safari draws dashed text-decoration badly).
- Keep it accessible: real `<button>`/`<a>`, alt text, `prefers-reduced-motion`.

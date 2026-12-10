# Write Along

A handwriting practice site for kids and grown-ups, made for a tablet and an Apple Pencil (a finger or mouse works too).

## What's inside

**Kids**
- Pick a girl or boy look, each with its own colours, buddy and confetti.
- **Practise**: capital letters, small letters and numbers. Watch the animated stroke order, trace the grey letter and earn up to 3 stars. The letter is checked by itself once it's finished; the star button checks it any time. After a check with at least 1 star, a **Next** button appears beside the star button and goes on to the next character in the current set (capitals, small letters or numbers, wrapping round at the end); **Clear** writes the same one again. The voice reads letters and numbers in the chosen language (English or German), using only a voice installed for that language, so switching between capitals, small letters and numbers never drops back to English.
- **Challenges**: pages laid out like an exercise book (letter rows, A–Z, a–z, 1–10, short and long words with pictures, big numbers, the child's own name). Three levels: trace, trace and copy, or on my own. Finishing a challenge earns a bronze, silver or gold medal.
- **Treasures**: stars and medals unlock stickers, pens, pen trails, paper styles, buddies, dress-up, backgrounds, confetti styles, sticker scenes, a name card and more (see below).
- **Practice days**: a day counts once a letter or page gets at least 1 star. Days in a row grow a plant (seed, sprout, … sunflower, tree), shown beside the buddy and on the treasures page with a four-week calendar. A streak lasts until the end of the day after the last practice.
- **Sticker scenes**: drag won stickers onto a farm, seaside or space picture (or tap one to drop it in). Tap a placed sticker to change its size; drag it off the picture to take it away. Scenes are saved.
- **Name card**: once every letter of the child's name has 3 stars, a certificate shows the name in the child's own handwriting (their latest 3-star try of each letter; letters won before this feature use the model shape) and can be printed.

**Grown-ups**
- Trace a sentence in a joined, semi-joined or print style on lined paper, then copy it on the line below. Uses the Catppuccin Mocha colour theme.

**Languages**
- English (the default) and German. Switch on the "Pick your look" screen or in Settings. German changes all text, the voice, the word challenges, sticker words and the grown-ups sentences. In German, Ä Ö Ü ä ö ü ß unlock as a fourth practice set once every letter has a star; from then on the word challenges also use words with umlauts and ß (`shortB` and `longB` in `js/i18n.js`). The set and its treasure are hidden in English.

**Settings** (kids only; the grown-ups area has none)
- Language, kids look, icons only or icons with words, star rating (gentle, normal, strict), automatic checking, sound and voice, and the name for the "My name" challenge.
- Progress (stars, medals, look and rating) is saved in the browser. A link or QR code moves it to another device.

## Running it

It's a static site with no build step. Serve the folder with any static web server, for example:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. On an iPad, use *Add to Home Screen* to run it fullscreen like an app.

It's free, with every feature included. The landing page and the bottom of Settings link to [Ko-fi](https://ko-fi.com/Y3N82C6Z8C) for anyone who wants to support the work.

It needs an internet connection for the Google Fonts and for the QR code library (loaded from cdnjs). Everything else works offline.

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | All views, dialogs and SVG icons |
| `css/app.css` | Styles, kid themes and the grown-ups theme |
| `js/i18n.js` | All interface text in English and German, plus German word lists, sticker words and treasure names. Missing keys fall back to English |
| `js/glyphs.js` | Stroke paths for every letter and number, in drawing order, plus the German bonus letters |
| `js/rewards.js` | Unlockables: stickers, items, what unlocks them, buddy dress-up art, sticker scene pictures |
| `js/app.js` | Drawing pad, stroke animation, rating, challenges, settings and the progress link |
| `manifest.webmanifest`, `icons/` | Home-screen app icon and metadata |

## How rating works

Each letter is sampled along its strokes. A letter earns stars only when the ink both **covers** the letter's path and **stays on** it, so scribbles don't score. Normal and strict also need every line to start at its green number, with the right number of lines. Copied letters (when the child isn't tracing) are compared by shape, not by exact position.

## Unlockables

Unlocks are never stored: they are worked out from stars and medals each time, so they travel with the progress link. Only the choice of what to use is saved (in the browser). A new unlock is announced once, with a reveal; locked items show what is still needed.

| What | Unlocks when |
| --- | --- |
| Sticker for each letter and number | That character gets 3 stars |
| Red, green, purple, rainbow, glitter pen | 10, 25, 50, 100, 150 stars in total |
| Sparkles, little hearts, footprints pen trail | 20 stars, 3 stars on 20 characters, 5 medals |
| Maths paper, sandy beach, chalkboard, starry night | 3 stars on 10 characters, 3 medals, 75 stars, 2 gold medals |
| Farm, seaside, outer space sticker scenes | 1, 10, 25 stickers |
| Name card | 3 stars on every letter of the name set in Settings |
| Ä Ö Ü ß letters (German only) | A star on every capital and small letter |
| Party hat, glasses, bow tie | A star on every capital letter, small letter, number |
| Crown | 3 stars on all 62 letters and numbers |
| Dino, cat, unicorn buddies | 3 stars on every number, capital letter, small letter |
| Dragon buddy | 3 gold medals |
| Under the sea, jungle, space backgrounds | First medal, first silver, first gold |
| Fireworks, bubbles, snow confetti | 3 stars on 5, 15, 30 characters |
| Long words challenge | A medal in Short words |
| "On my own" level | 2 medals |

What is kept in this browser only and does **not** travel with the progress link: practice days, sticker scenes and the saved handwriting for the name card. Reset clears them too.

## Releasing a change

GitHub Pages lets browsers cache CSS and JS for 4 hours, but the page itself for only 10 minutes. When you change a file in `css/` or `js/`, raise the `?v=` number on its links at the bottom and top of `index.html`, or browsers may load the new page with the old scripts.

## Progress link format

`#p-{look}{labels}{rating}{69 star digits}-{medal digits}` (older 36- and 62-digit links still load). The character order is part of the format: new characters or challenges must be **appended** at the end so old links keep loading.

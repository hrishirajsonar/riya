# riya 🎁

A small birthday surprise site. Static HTML/CSS/JS, no build step, hosted on GitHub Pages.

**Live:** https://hrishirajsonar.github.io/riya/
**Test any day:** https://hrishirajsonar.github.io/riya/?preview=1
(add `&jump=jackpot`, `&jump=gifts` or `&jump=feed` to skip ahead; with `&jump=feed&at=995` the feed starts near gift 995, to check the deep notes)

## The flow

| # | Screen | File |
|---|--------|------|
| 1 | TRO West Lab "Birthday Clearance Portal": ID badge → Face ID-style verification panel (or an "Access denied" incident report with a way back in) | `js/screens/verify.js` |
| 2 | TRO West Lab birthday huddle: colleagues behind a lab bench post birthday wishes as chat messages while the song plays softly; tap anyone, and William talks back. The birthday question is "sign the birthday logbook" | `js/screens/sanctuary.js` |
| 3 | Slot-machine jackpot, confetti, fanfare | `js/screens/jackpot.js` |
| 4 | Gift A / Gift B → an incoming video call that keeps ringing until she answers. Mango or Bun-bun delivers Hrishi's flowers in a short script; she taps "Take the flowers", and tapping the video skips ahead | `js/screens/gifts.js` |
| 5 | "One gift was never enough" (or "Two gifts…" if she opened both): a feed of quiet gift rows that ends at gift 1000, with notes from Hrishi at 10, 25, 40, 60, 80, 100 and 101, hidden ones at 150, 200 and 500, and the last note at 1000, after which there is nothing more | `js/screens/feed.js` |

`js/app.js` is the tiny router: each screen is a full-viewport `<section>`, and the
active one gets the `.active` class. The CSS in `css/style.css` handles the transitions.

## Editing things

Everything personal is in **`js/config.js`**:

- `birthday` and `unlockDays`: the site opens on the birthday and stays open for 30 days.
  Once it's unlocked on a device, it stays unlocked there (localStorage).
- `allowPreview`: set to `false` to disable `?preview=1`.
- `MILESTONES`: the notes in the feed and the gift number each appears at. Change the text or the positions freely; after the last one there are only gifts.

### How the feed is designed to be read

- **Gifts are texture, notes are signal.** Gifts are short, light, identical rows. Notes break every pattern at once (size, dark colour, serif voice, red seal, space around them), so the eye spots one before it reads it.
- **Nothing gives a note away.** No countdown and no rising sound. After the second note at 100 ("That's it, Riya. Unless you're curious."), the notes at 150, 200, 500 and 1000 are only for someone curious enough to keep going.
- **Gift numbers skip notes.** Gift 10, the note, then Gift 11. The feed ends after Gift 1000 with the moon.
- **The way home.** The counter pill has a house icon; tapping it asks "Go home? Yes · Stay" in place (it closes by itself after 4 seconds). Every note also ends with a home link that warms up the deeper she goes: "Go home" → "Go home, Riya" → … → "Goodnight, Riya" under the moon. Both go back to the start, fresh.
- **The magnet.** Every note is a scroll-snap point: a scroll that ends near one settles on it, and a fast flick stops on it instead of flying past.
- **Colour.** Gifts are white rows; notes are dark wine with gold foil type; golden cards (25, 100) are gold foil; the last note is a night sky.
- **Sound.** Each gift plucks a wandering note on the song's pentatonic scale, like wind chimes. Notes get their own music-box chord, and the song ducks under every cue. At gift 1000 the music stops for good and a bare phrase plays in the silence.
  `finale: true` gives a card the confetti burst (card 100).

Captions, animal names and gift names for the procedural feed are at the top of `js/screens/feed.js`.

- **Huddle crew and their lines:** `CREW` at the top of `js/screens/sanctuary.js`. Colleagues only say warm,
  work-flavoured wishes; the flirting stays with the scan, Mango and Bun-bun.
- **Call scripts:** `GIFTS` in `js/screens/gifts.js`. A script is a list of beats: `say`, `flowers` and `end`.
- **Mango and Bun-bun art:** `assets/img/mango.webp`, `assets/img/bun.webp` (circular, 600 px).

## Design system

One canvas, one surface, one voice. It's all defined at the top of `css/style.css`:

- **Colour:** warm paper background, white cards, one ink colour, and one accent (red) used for at most one word per screen.
- **Type:** three roles, the same on every screen:
  - headlines (display, title, headline): **Bricolage Grotesque**
  - everything you read or tap (body, captions, eyebrows, buttons): the system font (SF Pro on iPhone, Roboto on Android)
  - the one flirty word per screen, written `<em class="accent">`: **Instrument Serif** italic, in red
  Both web fonts are SIL Open Font License, self-hosted in `assets/fonts/`.
- **Layout:** every screen is header → stage → actions, with the actions at the bottom in thumb reach.
- **Components:** one button style, one speech bubble, one card, one icon button. Art is Fluent 3D emoji, plus the two soft-clay character portraits for Mango and Bun-bun on the video calls.

## Design decisions

- **No framework or build.** Five screens don't need React, and with nothing to build there's nothing to break when deploying.
- **Sound is synthesised** (`js/audio.js`, Web Audio API), so there are no audio files. Browsers allow sound only after a tap,
  so the engine retries on every tap until it's running. On iPhone (Safari, Chrome, Instagram and WhatsApp all use the same engine),
  web audio counts as "ambient" sound and the silent switch mutes it. The site asks for "playback" audio instead,
  like a video, through `navigator.audioSession` or a silent `<audio>` fallback.
- **The score.** Everything plays through one mix: a gentle compressor (no clipping on phone speakers) and a
  soft room reverb. "Happy Birthday" has four arrangements in `birthdaySong({ style })`: `party` (a waltz with
  kick, claps and chord stabs) for the lab huddle, `grand` (brass, pads, bells, cymbal) for the jackpot, and
  `musicbox` / `lullaby`, which alternate verse by verse in the gift feed. Moments get their own sounds:
  a sparkle when the scan passes, a box opens or flowers land; a crowd cheer for the right date; a party popper
  at gift 100; a friendly two-note "nope" for wrong answers.
- **The feed is procedural.** About 48 animals × 46 gifts × 37 names × 26 caption templates, dealt from shuffled
  "bags" so there are no immediate repeats. Cards are added 8 at a time via `IntersectionObserver`, and
  `content-visibility: auto` lets the browser skip rendering off-screen cards.
- **All assets are local** (`assets/`): no external requests, so no broken links.
- Phone vibration works on Android only; iOS Safari doesn't support `navigator.vibrate`.

## Run locally

```bash
python3 -m http.server 8000
```
Then open http://localhost:8000. Use a server rather than opening the file directly, because ES modules don't load from `file://`.

## Credits

- 3D emoji: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT), see `assets/emoji/LICENSE`
- Fonts: [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) and [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif) (SIL Open Font License)
- Mango and Bun-bun portraits: AI-generated for this site
- Confetti: [canvas-confetti](https://github.com/catdad/canvas-confetti) (ISC), see `vendor/confetti.LICENSE`
- "Hrishi Fisher Scientific" is a parody. It is not affiliated with or endorsed by anyone.

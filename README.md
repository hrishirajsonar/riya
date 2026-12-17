# riya 🎁

A small birthday surprise site. Static HTML/CSS/JS, no build step, hosted on GitHub Pages.

**Live:** https://hrishirajsonar.github.io/riya/
**Test any day:** https://hrishirajsonar.github.io/riya/?preview=1
(add `&jump=jackpot`, `&jump=gifts` or `&jump=feed` to skip ahead)

## The flow

| # | Screen | File |
|---|--------|------|
| 1 | TRO West Lab "Birthday Clearance Portal": ID badge → Face ID-style verification panel (or an "Access denied" incident report with a way back in) | `js/screens/verify.js` |
| 2 | TRO West Lab birthday huddle: colleagues behind a lab bench post birthday wishes as chat messages while the song plays softly; tap anyone, and William talks back. The birthday question is "sign the birthday logbook" | `js/screens/sanctuary.js` |
| 3 | Slot-machine jackpot, confetti, fanfare | `js/screens/jackpot.js` |
| 4 | Gift A / Gift B → an incoming video call that keeps ringing until she answers. Mango or Bun-bun plays a short script: she takes the flowers and picks a reply, and lines change if the other one called first | `js/screens/gifts.js` |
| 5 | "Okay, I lied": an endless gift feed with milestone notes and a card-100 finale | `js/screens/feed.js` |

`js/app.js` is the tiny router: each screen is a full-viewport `<section>`, and the
active one gets the `.active` class. The CSS in `css/style.css` handles the transitions.

## Editing things

Everything personal is in **`js/config.js`**:

- `birthday` and `unlockDays`: the site opens on the birthday and stays open for 30 days.
  Once it's unlocked on a device, it stays unlocked there (localStorage).
- `allowPreview`: set to `false` to disable `?preview=1`.
- `MILESTONES`: the special cards in the feed (cards 10, 25, 40, 60, 80, 100). Change the text or the positions freely.
  `finale: true` gives a card the confetti burst (card 100).

Captions, animal names and gift names for the procedural feed are at the top of `js/screens/feed.js`.

- **Huddle crew and their lines:** `CREW` at the top of `js/screens/sanctuary.js`. Colleagues only say warm,
  work-flavoured wishes; the flirting stays with the scan, Mango and Bun-bun.
- **Call scripts:** `GIFTS` in `js/screens/gifts.js`. A script is a list of beats: `say`, `flowers`, `ask` (reply choices with
  their own branch) and `end`.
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

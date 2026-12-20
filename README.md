# Drink If

A pass-the-phone party game for the browser. A card says "Drink if you've ever …", and everyone it's true for takes a sip.

Plain HTML, CSS and JavaScript: no build step and no dependencies. It installs as a PWA and works offline.

## Run it

```sh
python3 -m http.server 8000   # or any static file server
```

Open http://localhost:8000. To host it, copy the folder to any static host: GitHub Pages, Netlify or Cloudflare Pages. Offline mode needs HTTPS or localhost.

## Features

- **5 packs, 145 cards:** Warm-up, Spicy (18+), Work Drinks, Throwback, Hen & Stag.
- **Card types:**
  - Drink if…
  - Most likely to… (vote)
  - Truth or drink
  - Showdowns between two players
  - New rules that last until the next rule card
  - Water breaks
- **Player names:** these unlock personal cards and a tally of sips per player.
- **Custom decks:** write your own and share them as a link (the deck is encoded in the URL `#deck=…`).
- **Responsible play:**
  - an age check, which forces points mode for anyone under drinking age
  - points mode, with no alcohol
  - a water break every 12 cards
  - a skip button on every card
  - stakes are only ever 1–2 sips
- **Resume:** a game in progress survives a page refresh, because state is saved to `localStorage`.

## Adding cards

Edit `prompts.js`. Each card is one string:

| Format | Card |
|---|---|
| `you've ever …` | Drink if… |
| `V:steal the last slice` | Most likely to… |
| `T:{p}, what's your worst habit?` | Truth or drink |
| `D:{p} vs {p2}: staring contest` | Showdown |
| `R:no phones at the table` | New rule |

`{p}` and `{p2}` are replaced with random player names. Cards that use names are left out when the game has no players.

Bump `CACHE` in `sw.js` when you change files, so installed copies update.

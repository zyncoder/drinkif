# Drink If

A pass-the-phone party card game. Draw a card from the pile. If it's true, drink (or score a point in no-alcohol mode).

Built with Next.js (App Router, TypeScript), exported as a static site. It has no backend and installs as a PWA that works offline.

## Run it

```sh
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in ./out
npm start        # serve ./out locally
npm run count    # count cards per pack, flag duplicates
```

**Cloudflare Workers:** `wrangler.jsonc` is set up, so `npx wrangler deploy` runs the build and uploads `out/` as static assets.

**Deploying elsewhere:** upload `out/` to any static host, such as Vercel, Netlify, Cloudflare Pages or GitHub Pages. If the site lives under a sub-path, build with that path set first:

```sh
NEXT_PUBLIC_BASE_PATH=/drinkif npm run build
```

Offline mode needs HTTPS or localhost.

## How it plays

- **Table:**
  - Cards are dealt face-up from a draw pile.
  - Swipe right or press Next to move on. Swipe left or press Skip to skip.
  - On a keyboard, use → / Enter for Next and ← for Skip.
- **Players** are poker-chip tokens. Tap whoever drank and the tally updates.
- **Card types:** each has its own symbol (suit) in the corners, like a playing card. The rank in the corner is the number of sips.

| Card | Suit | What happens |
|---|---|---|
| Drink if… | glass (star in points mode) | Everyone it's true for sips. 1 in 10 is a double. |
| Most likely to… | crown | Everyone points; the most-voted player sips 2 |
| Truth or drink | speech bubble | Answer, or sip 2 |
| Showdown | bolt | Two players face off; the loser sips |
| New rule | flag | Stays pinned until the next rule card |
| Water break | drop | Every 12 cards (toggle in House rules) |

- **Age check:** answering "no" locks the game into points mode.
- **Custom decks:** write your own and share them as a link (the deck is encoded in the `#deck=` URL fragment).
- **Resume:** players, packs, decks and a game in progress are saved in `localStorage`, so a refresh resumes the game.

## Packs (524 cards)

| Pack | Cards |
|---|---|
| Warm-up | 75 |
| Spicy (18+) | 61 |
| Work Drinks | 58 |
| Hen & Stag | 58 |
| Throwback | 56 |
| Travel | 55 |
| Screen Time | 55 |
| Foodies | 53 |
| Date Night | 53 |

### Adding cards

Packs live in `data/packs/*.ts`, one string per card:

| Format | Card |
|---|---|
| `you've ever …` | Drink if… |
| `V:steal the last slice` | Most likely to… |
| `T:{p}, what's your worst habit?` | Truth or drink |
| `D:{p} vs {p2}: staring contest` | Showdown |
| `R:no phones at the table` | New rule |

`{p}` and `{p2}` become random player names. Cards that need names are left out when nobody has entered any. Run `npm run count` afterwards to catch duplicates.

## Code map

```
app/            layout (fonts, metadata), page, globals.css
components/     Game (state + screens), AgeGate, Setup, Table, Summary,
                PlayingCard (face/back), Suit (icons), DeckEditor, ImportDialog
lib/game.ts     deck building, dealing, tallies, wording, share-link encoding
lib/storage.ts  localStorage helpers
data/packs/     card content
public/         manifest, icon, service worker
```

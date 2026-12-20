# "Drink If" games: research notes

Compiled 2026-12-20 from web searches. Third-party figures (revenue, pricing) are unverified estimates.

## 1. What the game is

A "Drink if…" game is a prompt-based party drinking game. A card or screen shows a statement ("Drink if you've ever lied about your age"). Everyone it applies to drinks. There's no turn-taking skill, no score and usually no winner.

- **Core rule:** be honest. Funktion Events' hen-party guide states only one rule: you must be truthful.
- **Common house rules:** the first person to rack up 10 confessions drinks a mix of everyone's drinks; anyone who uses their phone drinks (a house rule suggested for *Buzzed*).
- **Why it works:** it needs no setup or teaching, everyone plays every round (nobody waits for a turn), and the confessions drive the conversation.

### Close relatives (same "prompt → who drinks" loop)
| Game | Mechanic | Difference from Drink If |
|---|---|---|
| Never Have I Ever | Players drink if they *have* done the thing | Basically the same game, phrased negatively |
| Most Likely To / *Buzzed* | Group points at a person, who drinks | Targets one person by vote |
| Truth or Drink | Answer a personal question or drink | One player at a time |
| Do or Drink | Do a dare or drink (350+ cards in the original deck) | Physical dares |
| These Cards Will Get You Drunk | Draw an instruction card, sometimes pick who drinks | Mixed card types, no winner |
| King's Cup | Each card rank maps to a rule | Fixed rule table, no written prompts |

## 2. Existing products

### Physical card decks
- **"Drink If…" party card game** is sold on Walmart and GameNerdz. It's pitched as quick to learn and good as an icebreaker. I found no published rulebook.
- Similar decks: *These Cards Will Get You Drunk*, *Do or Drink*, *Buzzed*, *Drinks with Frenemies*.

### Apps
- **Drink If: Buzzed Drinking Game** (iOS, HayGrazer) is the only app named after the exact concept. It's free with in-app purchases and rated 17+/18+. Reviews are mixed, and users ask for more free content. I found no Android version.
- **Picolo** (Marmelapp) is the category leader. Players enter their names, pick a mode, and the app issues personalized prompts. It earns money from:
  - a soft paywall at launch with a 3-day trial that converts to a weekly subscription (monthly and yearly plans also exist)
  - themed packs at $3.99 each ("Getting Crazy", "Caliente", "Bar", "War")
  - in-app purchases ranging from $3.99 to $45.99
  - estimated revenue of about $100K–$550K a month, depending on the source
- **TOZ** claims 11 modes to Picolo's 5 and weekly updates. That claim comes from TOZ's own blog.
- Others: Game of Shots (free, dice and board modes), Drinkly (mixes several party games), Drink and Tell, Do or Drink, Drinkie, Drinktivity (team vs team), Drink Roulette.
- There is also an AI prompt generator (Shapes "drinkifgame") that writes themed "drink if" prompts for a given group.

### Free content
- Large free lists exist: Funktion Events (40 Drink If prompts), Best Life (225 Truth or Drink questions), AOL/Parade (175 questions).
- Content alone is a commodity. Apps compete on presentation, personalization (player names), modes and freshness.

## 3. Store policy and age ratings

- **Apple guideline 1.4.3:** apps that encourage *excessive* alcohol consumption aren't allowed, and apps that encourage minors to drink are rejected. Apple has no explicit "drinking games must be 17+" rule. Developers fill in the age-rating questionnaire and can choose a higher rating than Apple calculates, and existing drinking apps sit at 17+/18+. Check the current guideline text before you submit.
- **Google Play:** content ratings come from the IARC questionnaire. Alcohol references raise the rating.
- **Practical takeaways:**
  - Add an age gate.
  - Use "sip" or "drink" language, not "chug" or "shot until…".
  - Offer a non-alcoholic mode.
  - Avoid any reward for drinking more.
  - Avoid selling alcohol in the app (a forum reply suggests Apple would reject that under 1.4.3).

## 4. Product opportunities (if building `drinkif`)

1. **Personalization:** put player names into prompts, the way Picolo does.
2. **Intensity tiers / packs:** Chill, Spicy, Couples, Work-safe, Hen/Stag, Holiday.
3. **Custom decks:** let groups write and share their own prompts. Few competitors do this well.
4. **Mix in mechanics:** occasional Most Likely To votes, Truth or Drink, and a sip "multiplier" card to break up the repetition.
5. **Fair monetization:** reviews of Drink If and Picolo complain about paywalls. A generous free base with a one-time unlock could stand out from weekly subscriptions.
6. **Web/PWA first:** opens from a link with no install, works offline, and you can pass the phone around. This also avoids app-store review risk at first.
7. **Responsible-play features:** sip counter per player, water-break cards, and a "skip" option that doesn't cost a drink.

## Sources
- https://funktionevents.co.uk/hen-party/handbook/drink-if-game
- https://www.walmart.com/ip/17461713624
- https://www.gamenerdz.com/drink-if
- https://shapes.inc/drinkifgame/faq
- https://apps.apple.com/us/app/id1508189527 (Drink If: Buzzed Drinking Game)
- https://officialgamerules.org/game-rules/these-cards-will-get-you-drunk/
- https://officialgamerules.org/game-rules/do-or-drink/
- https://officialgamerules.org/game-rules/buzzed-rules/
- https://toz-app.com/en/blog/drinking-games/picolo-vs-toz
- https://adapty.io/paywall-library/picolo
- https://screensdesign.com/showcase/picolo-party-game
- https://alittlebithuman.com/13-best-drinking-game-apps-for-your-phone-free-and-paid/
- https://apps.apple.com/us/app/drinkly-party-game-fusion/id6449640104
- https://bestlifeonline.com/truth-or-drink-questions/
- https://developer.apple.com/forums/thread/688592
- https://developer.apple.com/help/app-store-connect/reference/age-ratings
- https://support.google.com/googleplay/answer/6209544

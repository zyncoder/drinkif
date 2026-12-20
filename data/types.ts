/*
  Card format (one string per card):
    plain text   -> "Drink if …" card. Write the condition only: "you've ever …"
    "V:" prefix  -> Most likely to … (group points, the chosen player sips)
    "T:" prefix  -> Truth or drink, aimed at {p}
    "D:" prefix  -> Showdown between {p} and {p2}; loser sips
    "R:" prefix  -> New rule that lasts until the next rule card
  Placeholders: {p} and {p2} become random distinct player names.
  Cards that need names are left out when nobody has entered any.
*/
export type Pack = {
  name: string;
  blurb: string;
  /** Accent colour for the pack's card back. */
  color: string;
  /** One short emoji-free glyph shown on the pack's card back. */
  mark: string;
  cards: string[];
};

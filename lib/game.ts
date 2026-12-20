import { PACKS } from "@/data/packs";

export type CardType = "drink" | "vote" | "truth" | "duel" | "rule" | "water";

export type Card = { type: CardType; text: string; needs: number; pack: string };

/** A card that has been drawn: names filled in and stakes set. */
export type Dealt = Card & { sips: number; p?: string; p2?: string; picked: string[] };

export type CustomDeck = { id: string; name: string; cards: string[] };

export type Settings = {
  ageOk: boolean | null;
  points: boolean;
  water: boolean;
  packs: string[];
  players: string[];
  decks: CustomDeck[];
};

export type GameState = {
  deck: Card[];
  i: number;
  rule: string | null;
  current: Dealt | null;
  tallies: Record<string, number>;
};

export const WATER_EVERY = 12;
export const MAX_PLAYERS = 16;
export const MAX_DECK_CARDS = 500;

export const DEFAULT_SETTINGS: Settings = {
  ageOk: null,
  points: false,
  water: true,
  packs: ["warmup"],
  players: [],
  decks: [],
};

const PREFIXES: Record<string, CardType> = { "V:": "vote", "T:": "truth", "D:": "duel", "R:": "rule" };

export function parseCard(raw: string, pack: string): Card {
  const line = raw.trim();
  const type = PREFIXES[line.slice(0, 2).toUpperCase()] ?? "drink";
  const text = type === "drink" ? line : line.slice(2).trim();
  const needs = text.includes("{p2}") ? 2 : text.includes("{p}") ? 1 : 0;
  return { type, text, needs, pack };
}

export const CUSTOM = "custom:";

export function packInfo(id: string, decks: CustomDeck[]) {
  if (id.startsWith(CUSTOM)) {
    const deck = decks.find((d) => CUSTOM + d.id === id);
    return deck ? { name: deck.name, color: "#f2d16b", mark: "+", cards: deck.cards } : null;
  }
  return PACKS[id] ?? null;
}

export function shuffle<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Every card the chosen packs allow with this many players, deduplicated. */
export function playableCards(settings: Settings): Card[] {
  const players = settings.players.length;
  const seen = new Set<string>();
  const cards: Card[] = [];
  for (const id of settings.packs) {
    const pack = packInfo(id, settings.decks);
    if (!pack) continue;
    for (const raw of pack.cards) {
      const card = parseCard(raw, id);
      if (!card.text || seen.has(card.text)) continue;
      if (card.needs > players) continue;
      // Votes need names to tap; showdowns need two players.
      if ((card.type === "vote" || card.type === "duel") && players < 2) continue;
      seen.add(card.text);
      cards.push(card);
    }
  }
  return cards;
}

export function buildDeck(settings: Settings): Card[] {
  const deck = shuffle(playableCards(settings));
  if (settings.water) {
    for (let i = WATER_EVERY; i < deck.length; i += WATER_EVERY + 1) {
      deck.splice(i, 0, { type: "water", text: "Everyone has a glass of water. Then carry on.", needs: 0, pack: "" });
    }
  }
  return deck;
}

export function deal(card: Card, players: string[]): Dealt {
  const [p, p2] = shuffle(players);
  const text = card.text.replaceAll("{p2}", p2 ?? "someone").replaceAll("{p}", p ?? "someone");
  let sips = 1;
  if (card.type === "drink" && Math.random() < 0.1) sips = 2;
  if (card.type === "vote" || card.type === "truth") sips = 2;
  return { ...card, text, sips, p, p2, picked: [] };
}

export function newGame(settings: Settings): GameState | null {
  const deck = buildDeck(settings);
  if (!deck.length) return null;
  return {
    deck,
    i: 0,
    rule: null,
    current: deal(deck[0], settings.players),
    tallies: Object.fromEntries(settings.players.map((p) => [p, 0])),
  };
}

/** Move to the next card. `commit` logs the picked players' sips and any new rule; a skip doesn't. */
export function advance(game: GameState, players: string[], commit: boolean): GameState {
  const c = game.current;
  const tallies = { ...game.tallies };
  let rule = game.rule;
  if (c && commit) {
    for (const name of c.picked) tallies[name] = (tallies[name] ?? 0) + c.sips;
    if (c.type === "rule") rule = c.text;
  }
  const i = game.i + 1;
  const current = i < game.deck.length ? deal(game.deck[i], players) : null;
  return { ...game, i, rule, tallies, current };
}

// ---------- wording ----------
export type Terms = { Verb: string; verb: string; noun: string; nouns: string; truth: string };

export const terms = (points: boolean): Terms => points
  ? { Verb: "Score", verb: "score", noun: "point", nouns: "points", truth: "Truth or point" }
  : { Verb: "Drink", verb: "drink", noun: "sip", nouns: "sips", truth: "Truth or drink" };

export const amount = (n: number, t: Terms) => `${n} ${n === 1 ? t.noun : t.nouns}`;

export const reword = (text: string, points: boolean) => points
  ? text.replace(/\bsips\b/g, "points").replace(/\bsip\b/g, "point")
  : text;

// ---------- share links ----------
export function encodeDeck(name: string, cards: string[]): string {
  const bytes = new TextEncoder().encode(JSON.stringify({ n: name, c: cards }));
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeDeck(str: string): { name: string; cards: string[] } | null {
  try {
    const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/"));
    const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0))));
    const cards = Array.isArray(data?.c)
      ? data.c.filter((s: unknown): s is string => typeof s === "string" && s.trim() !== "").slice(0, MAX_DECK_CARDS)
      : [];
    if (!cards.length) return null;
    return { name: String(data.n || "Shared deck").slice(0, 30), cards };
  } catch {
    return null;
  }
}

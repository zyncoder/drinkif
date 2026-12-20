// Same keys as the original static app, so saved players, decks and games carry over.
export const STORE_KEY = "drinkif:v1";
export const GAME_KEY = "drinkif:game";

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode or storage full: the game still plays, it just won't remember */
  }
}

import { amount, terms, type GameState, type Settings } from "@/lib/game";
import type { SummaryMode } from "./Game";
import { initials, tokenColor } from "./tokens";

type Props = {
  game: GameState | null;
  settings: Settings;
  mode: SummaryMode;
  onResume: () => void;
  onNewGame: () => void;
};

const TITLES: Record<SummaryMode, string> = {
  finished: "That's the deck!",
  paused: "The tally",
  ending: "Call it a night?",
};

export default function Summary({ game, settings, mode, onResume, onNewGame }: Props) {
  const t = terms(settings.points);
  const rows = Object.entries(game?.tallies ?? {}).sort((a, b) => b[1] - a[1]);
  const top = Math.max(1, ...rows.map(([, n]) => n));
  const total = rows.reduce((s, [, n]) => s + n, 0);
  const played = game ? Math.min(game.i + (game.current ? 1 : 0), game.deck.length) : 0;

  return (
    <section className="screen summary">
      <header className="summary__head">
        <h1 className="logo logo--sm">{TITLES[mode]}</h1>
        <p className="tagline">
          {played} cards played
          {rows.length > 0 && ` · ${amount(total, t)} logged`}
          {!settings.points && ". Have some water."}
        </p>
      </header>

      {rows.length > 0 ? (
        <ol className="tally">
          {rows.map(([name, n], i) => (
            <li key={name} className={i === 0 && n > 0 ? "is-top" : ""}>
              <span className="token" style={tokenColor(settings.players.indexOf(name))}>{initials(name)}</span>
              <span className="tally__name">{name}</span>
              <span className="tally__bar"><i style={{ width: `${(n / top) * 100}%`, ...tokenColor(settings.players.indexOf(name)) }} /></span>
              <b className="tally__n">{n}</b>
            </li>
          ))}
        </ol>
      ) : (
        <p className="hint center">Add player names next time to keep a tally.</p>
      )}

      <div className="dock">
        {mode !== "finished" && game?.current && (
          <button className="btn btn--go btn--big" onClick={onResume}>Keep playing</button>
        )}
        <button className={`btn btn--big ${mode === "finished" ? "btn--go" : "btn--ghost"}`} onClick={onNewGame}>
          New game
        </button>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { amount, packInfo, reword, terms, type Dealt, type GameState, type Settings } from "@/lib/game";
import { CardBack, CardFace } from "./PlayingCard";
import { initials, tokenColor } from "./tokens";

type Props = {
  game: GameState;
  settings: Settings;
  onNext: (commit: boolean) => void;
  onPick: (name: string, multi: boolean) => void;
  onTally: () => void;
  onEnd: () => void;
};

const THROW = 90; // px of drag that counts as a swipe

export default function Table({ game, settings, onNext, onPick, onTally, onEnd }: Props) {
  const t = terms(settings.points);
  const card = game.current!;
  const [drag, setDrag] = useState(0);
  const [thrown, setThrown] = useState<{ card: Dealt; dir: number; from: number; key: number } | null>(null);
  const startX = useRef<number | null>(null);

  const go = (commit: boolean, from = 0) => {
    setThrown({ card, dir: commit ? 1 : -1, from, key: game.i });
    setDrag(0);
    onNext(commit);
  };

  // Keyboard: → or Enter for next, ← for skip.
  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
      if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") { e.preventDefault(); goRef.current(true); }
      if (e.key === "ArrowLeft") { e.preventDefault(); goRef.current(false); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const down = (e: PointerEvent) => {
    startX.current = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => { if (startX.current !== null) setDrag(e.clientX - startX.current); };
  const up = () => {
    if (startX.current === null) return;
    startX.current = null;
    if (Math.abs(drag) > THROW) go(drag > 0, drag);
    else setDrag(0);
  };

  const remaining = game.deck.length - game.i - 1;
  const nextPack = remaining > 0 ? packInfo(game.deck[game.i + 1].pack, settings.decks) : null;
  const pct = Math.round(((game.i + 1) / game.deck.length) * 100);

  return (
    <section className="screen table">
      <header className="topbar">
        <button className="btn btn--ghost btn--sm" onClick={onEnd}>End</button>
        <div className="progress" aria-label={`Card ${game.i + 1} of ${game.deck.length}`}>
          <span className="progress__text">{game.i + 1} / {game.deck.length}</span>
          <span className="progress__bar"><i style={{ width: `${pct}%` }} /></span>
        </div>
        {settings.players.length > 0
          ? <button className="btn btn--ghost btn--sm" onClick={onTally}>Tally</button>
          : <span className="topbar__spacer" />}
      </header>

      {game.rule && (
        <aside className="house-rule">
          <b>House rule</b>
          <span>{reword(game.rule, settings.points)}</span>
        </aside>
      )}

      <div className="felt">
        <div className="pile" aria-hidden="true">
          {Array.from({ length: Math.min(remaining, 4) }, (_, i) => (
            <CardBack
              key={i}
              color={nextPack?.color}
              mark="if"
              className="pile__card"
              style={{ "--i": i } as CSSProperties}
            />
          ))}
          {remaining > 0 && <span className="pile__count">{remaining}</span>}
        </div>

        <Face
          key={game.i}
          card={card}
          settings={settings}
          className="is-dealt"
          style={{ "--dx": `${drag}px`, "--rot": `${drag / 18}deg` } as CSSProperties}
          stamp={drag}
          handlers={{ onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up }}
        />

        {thrown && (
          <Face
            key={`out-${thrown.key}`}
            card={thrown.card}
            settings={settings}
            className={`is-thrown ${thrown.dir > 0 ? "to-right" : "to-left"}`}
            style={{ "--from": `${thrown.from}px`, "--rot": `${thrown.from / 18}deg` } as CSSProperties}
            onDone={() => setThrown(null)}
          />
        )}
      </div>

      <Seats card={card} settings={settings} tallies={game.tallies} onPick={onPick} />

      <div className="controls">
        <button className="btn btn--ghost btn--round" onClick={() => go(false)} aria-label="Skip card">
          <span aria-hidden="true">✕</span><small>Skip</small>
        </button>
        <p className="controls__hint">Swipe the card<br />or tap a button</p>
        <button className="btn btn--go btn--round" onClick={() => go(true)} aria-label={remaining ? "Next card" : "Finish"}>
          <span aria-hidden="true">✓</span><small>{remaining ? "Next" : "Finish"}</small>
        </button>
      </div>
      <span className="sr-only" aria-live="polite">
        {kicker(card, t.Verb, t.truth)} {reword(card.text, settings.points)}
      </span>
      <p className="fine">Sips are only ever 1 or 2.</p>
    </section>
  );
}

function kicker(card: Dealt, Verb: string, truth: string) {
  return {
    drink: `${Verb} if…`,
    vote: "Most likely to…",
    truth,
    duel: "Showdown",
    rule: "New rule",
    water: "Water break",
  }[card.type];
}

function Face({ card, settings, className, style, stamp = 0, handlers, onDone }: {
  card: Dealt;
  settings: Settings;
  className: string;
  style?: CSSProperties;
  stamp?: number;
  handlers?: Record<string, (e: PointerEvent) => void>;
  onDone?: () => void;
}) {
  const t = terms(settings.points);
  const stake = {
    drink: card.sips > 1 ? `Double · ${amount(card.sips, t)}` : amount(card.sips, t),
    vote: `Most votes · ${amount(card.sips, t)}`,
    truth: `Refuse · ${amount(card.sips, t)}`,
    duel: `Loser · ${amount(card.sips, t)}`,
    rule: undefined,
    water: undefined,
  }[card.type];
  const rank = card.type === "rule" ? "R" : card.type === "water" ? "H₂O" : String(card.sips);

  return (
    <div
      className={`slot ${className}`}
      style={style}
      onAnimationEnd={(e) => { if (e.target === e.currentTarget) onDone?.(); }}
      {...handlers}
    >
      <div className="slot__flip">
        <CardFace
          type={card.type}
          rank={rank}
          kicker={kicker(card, t.Verb, t.truth)}
          text={reword(card.text, settings.points)}
          stake={stake}
          points={settings.points}
        >
          {stamp !== 0 && (
            <span
              className={`stamp ${stamp > 0 ? "stamp--go" : "stamp--skip"}`}
              style={{ opacity: Math.min(1, Math.abs(stamp) / THROW) }}
            >
              {stamp > 0 ? "Next" : "Skip"}
            </span>
          )}
        </CardFace>
        <CardBack className="slot__back" />
      </div>
    </div>
  );
}

function Seats({ card, settings, tallies, onPick }: {
  card: Dealt; settings: Settings; tallies: Record<string, number>; onPick: (name: string, multi: boolean) => void;
}) {
  const players = settings.players;
  if (!players.length) return <div className="seats-empty" />;
  const verb = settings.points ? "scores" : "drinks";
  const [names, label, multi] = ({
    drink: [players, `Tap everyone who ${verb}`, true],
    vote: [players, "Point on three. Tap who got the most votes", false],
    truth: [[card.p!], "Tap if they refused to answer", false],
    duel: [[card.p!, card.p2!], "Who lost?", false],
    rule: [[], "", false],
    water: [[], "", false],
  } as const)[card.type];

  if (!names.length) return <div className="seats-empty" />;
  return (
    <div className="seats-wrap">
      <p className="seats__label">{label}</p>
      <ul className="seats">
        {names.map((name) => {
          const on = card.picked.includes(name);
          return (
            <li key={name}>
              <button
                className={`seat${on ? " is-on" : ""}`}
                aria-pressed={on}
                onClick={() => onPick(name, multi)}
              >
                <span className="token" style={tokenColor(players.indexOf(name))}>
                  {initials(name)}
                  <i className="token__count">{tallies[name] ?? 0}</i>
                </span>
                <span className="seat__name">{name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

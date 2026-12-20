import { useMemo, useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import { PACKS } from "@/data/packs";
import { CUSTOM, MAX_PLAYERS, playableCards, terms, type CustomDeck, type Settings } from "@/lib/game";
import { CardBack, CardFace } from "./PlayingCard";
import DeckEditor from "./DeckEditor";
import { initials, tokenColor } from "./tokens";

type Props = {
  settings: Settings;
  setSettings: Dispatch<SetStateAction<Settings>>;
  onStart: () => void;
};

export default function Setup({ settings, setSettings, onStart }: Props) {
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<CustomDeck | "new" | null>(null);
  const t = terms(settings.points);
  const count = useMemo(() => playableCards(settings).length, [settings]);
  const update = (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch }));

  const addPlayer = (e: FormEvent) => {
    e.preventDefault();
    const clean = name.trim().replace(/\s+/g, " ").slice(0, 16);
    setName("");
    if (!clean || settings.players.length >= MAX_PLAYERS) return;
    if (settings.players.some((p) => p.toLowerCase() === clean.toLowerCase())) return;
    update({ players: [...settings.players, clean] });
  };

  const togglePack = (id: string) => update({
    packs: settings.packs.includes(id) ? settings.packs.filter((p) => p !== id) : [...settings.packs, id],
  });

  const saveDeck = (deck: CustomDeck | null, removeId?: string) => {
    setSettings((s) => {
      if (removeId) {
        return { ...s, decks: s.decks.filter((d) => d.id !== removeId), packs: s.packs.filter((p) => p !== CUSTOM + removeId) };
      }
      if (!deck) return s;
      const exists = s.decks.some((d) => d.id === deck.id);
      return exists
        ? { ...s, decks: s.decks.map((d) => (d.id === deck.id ? deck : d)) }
        : { ...s, decks: [...s.decks, deck], packs: [...s.packs, CUSTOM + deck.id] };
    });
    setEditing(null);
  };

  const note = !settings.packs.length
    ? "Pick at least one pack."
    : count === 0
      ? "No cards fit. Add players or pick another pack."
      : `${count} cards in the deck${settings.players.length < 2 ? ". Add 2+ names for votes and showdowns" : ""}.`;

  return (
    <section className="screen setup">
      <header className="hero">
        <div className="hero__fan" aria-hidden="true">
          <CardFace type="vote" rank="2" kicker="Most likely to…" text="still be awake at sunrise" className="fan fan--1" />
          <CardFace type="truth" rank="2" kicker="Truth or drink" text="what's the last lie you told?" className="fan fan--2" />
          <CardFace type="drink" rank="1" kicker="Drink if…" text="you've pushed a door that said pull" className="fan fan--3" points={settings.points} />
        </div>
        <h1 className="logo">Drink<em>if</em></h1>
        <p className="tagline">Read the card. If it&rsquo;s true, {t.verb}.</p>
      </header>

      <div className="panel">
        <h2 className="panel__title">Who&rsquo;s playing? <small>optional</small></h2>
        <form className="row" onSubmit={addPlayer} autoComplete="off">
          <input
            id="playerInput"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={16}
            placeholder="Add a name"
            aria-label="Player name"
          />
          <button className="btn btn--sm btn--go" type="submit">Add</button>
        </form>
        {settings.players.length > 0 && (
          <ul className="seats seats--setup">
            {settings.players.map((p, i) => (
              <li key={p}>
                <span className="token" style={tokenColor(i)}>{initials(p)}</span>
                <span className="seat__name">{p}</span>
                <button
                  className="seat__remove"
                  aria-label={`Remove ${p}`}
                  onClick={() => update({ players: settings.players.filter((x) => x !== p) })}
                >×</button>
              </li>
            ))}
          </ul>
        )}
        <p className="hint">Names unlock personal cards, votes and showdowns, plus a {t.noun} tally.</p>
      </div>

      <div className="panel">
        <h2 className="panel__title">Pick your packs</h2>
        <div className="packs">
          {Object.entries(PACKS).map(([id, pack]) => (
            <PackTile
              key={id}
              on={settings.packs.includes(id)}
              onToggle={() => togglePack(id)}
              name={pack.name}
              blurb={pack.blurb}
              color={pack.color}
              mark={pack.mark}
              count={pack.cards.length}
            />
          ))}
          {settings.decks.map((d) => (
            <PackTile
              key={d.id}
              on={settings.packs.includes(CUSTOM + d.id)}
              onToggle={() => togglePack(CUSTOM + d.id)}
              name={d.name}
              blurb="Your deck"
              color="#f2d16b"
              mark="+"
              count={d.cards.length}
              onEdit={() => setEditing(d)}
            />
          ))}
          <button className="pack pack--new" onClick={() => setEditing("new")}>
            <span className="pack__art pack__art--new">+</span>
            <span className="pack__name">Make a deck</span>
            <span className="pack__blurb">Write your own</span>
          </button>
        </div>
      </div>

      <div className="panel">
        <h2 className="panel__title">House rules</h2>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.points}
            disabled={settings.ageOk === false}
            onChange={(e) => update({ points: e.target.checked })}
          />
          <span>Points mode<small>No alcohol. Score points instead of sips.</small></span>
        </label>
        <label className="toggle">
          <input type="checkbox" checked={settings.water} onChange={(e) => update({ water: e.target.checked })} />
          <span>Water breaks<small>A water card every 12 cards.</small></span>
        </label>
      </div>

      <div className="dock">
        <button className="btn btn--go btn--big" disabled={count === 0} onClick={onStart}>Deal me in</button>
        <p className="fine" aria-live="polite">{note}</p>
      </div>
      <p className="fine">Know your limits. Any card can be skipped, no questions asked.</p>

      {editing && (
        <DeckEditor
          deck={editing === "new" ? null : editing}
          onSave={(d) => saveDeck(d)}
          onDelete={(id) => saveDeck(null, id)}
          onCancel={() => setEditing(null)}
        />
      )}
    </section>
  );
}

function PackTile({ on, onToggle, name, blurb, color, mark, count, onEdit }: {
  on: boolean; onToggle: () => void; name: string; blurb: string; color: string; mark: string; count: number;
  onEdit?: () => void;
}) {
  return (
    <div className={`pack${on ? " is-on" : ""}`}>
      <button className="pack__pick" aria-pressed={on} onClick={onToggle}>
        <CardBack color={color} mark={mark} className="pack__art" />
        <span className="pack__name">{name}</span>
        <span className="pack__blurb">{blurb} · {count}</span>
      </button>
      {onEdit && <button className="pack__edit" onClick={onEdit}>Edit</button>}
    </div>
  );
}

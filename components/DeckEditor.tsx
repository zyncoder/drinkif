import { useEffect, useRef, useState } from "react";
import { MAX_DECK_CARDS, encodeDeck, type CustomDeck } from "@/lib/game";

type Props = {
  deck: CustomDeck | null;
  onSave: (deck: CustomDeck) => void;
  onDelete: (id: string) => void;
  onCancel: () => void;
};

export default function DeckEditor({ deck, onSave, onDelete, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(deck?.name ?? "");
  const [text, setText] = useState(deck?.cards.join("\n") ?? "");
  const [note, setNote] = useState("");
  useEffect(() => { ref.current?.showModal(); }, []);

  const cards = text.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, MAX_DECK_CARDS);
  const deckName = name.trim() || "Our deck";

  const share = async () => {
    if (!cards.length) { setNote("Add some cards first."); return; }
    const url = `${location.origin}${location.pathname}#deck=${encodeDeck(deckName, cards)}`;
    try {
      await navigator.clipboard.writeText(url);
      setNote("Link copied. Anyone who opens it can add this deck.");
    } catch {
      setNote(url);
    }
  };

  return (
    <dialog ref={ref} className="dialog" onCancel={onCancel}>
      <form onSubmit={(e) => {
        e.preventDefault();
        if (cards.length) onSave({ id: deck?.id ?? Date.now().toString(36), name: deckName, cards });
      }}>
        <h2 className="dialog__title">{deck ? "Edit deck" : "New deck"}</h2>
        <label className="field">Deck name
          <input id="deckName" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} placeholder="Our deck" />
        </label>
        <label className="field">One card per line <small>{cards.length} cards</small>
          <textarea
            id="deckCards"
            rows={9}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={"you've ever missed a flight\nV:steal the last slice\nT:{p}, what's your worst habit?"}
          />
        </label>
        <details className="hint">
          <summary>Card codes</summary>
          <p>
            A plain line makes a &ldquo;Drink if…&rdquo; card. Start a line with <code>V:</code> for Most likely to,{" "}
            <code>T:</code> for Truth or drink, <code>D:</code> for a showdown, <code>R:</code> for a new rule.{" "}
            <code>{"{p}"}</code> and <code>{"{p2}"}</code> become player names.
          </p>
        </details>
        {note && <p className="hint share-note" aria-live="polite">{note}</p>}
        <div className="dialog__actions">
          {deck && <button type="button" className="btn btn--ghost btn--sm" onClick={() => onDelete(deck.id)}>Delete</button>}
          <button type="button" className="btn btn--ghost btn--sm" onClick={share}>Copy share link</button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn btn--go btn--sm" disabled={!cards.length}>Save</button>
        </div>
      </form>
    </dialog>
  );
}

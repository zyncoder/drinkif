import { useEffect, useRef } from "react";

export default function ImportDialog({ deck, onClose }: {
  deck: { name: string; cards: string[] };
  onClose: (add: boolean) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);

  return (
    <dialog ref={ref} className="dialog" onCancel={() => onClose(false)}>
      <h2 className="dialog__title">Add a shared deck?</h2>
      <p className="hint">&ldquo;{deck.name}&rdquo;, {deck.cards.length} cards. Someone sent you their own deck.</p>
      <div className="dialog__actions">
        <button className="btn btn--ghost btn--sm" onClick={() => onClose(false)}>No thanks</button>
        <button className="btn btn--go btn--sm" onClick={() => onClose(true)}>Add deck</button>
      </div>
    </dialog>
  );
}

import { CardBack, CardFace } from "./PlayingCard";

export default function AgeGate({ onAnswer }: { onAnswer: (ok: boolean) => void }) {
  return (
    <section className="screen gate">
      <h1 className="logo">Drink<em>if</em></h1>
      <div className="gate__stack">
        <CardBack className="gate__back" />
        <CardFace
          type="rule"
          rank="18"
          kicker="Before we deal"
          text="Are you of legal drinking age where you are?"
          className="gate__card"
        />
      </div>
      <div className="controls">
        <button className="btn btn--ghost" onClick={() => onAnswer(false)}>No</button>
        <button className="btn btn--go" onClick={() => onAnswer(true)}>Yes</button>
      </div>
      <p className="fine">Under age? You can still play. We&rsquo;ll switch to points instead of drinks.</p>
    </section>
  );
}

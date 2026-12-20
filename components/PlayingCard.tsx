import type { CSSProperties, ReactNode } from "react";
import type { CardType } from "@/lib/game";
import Suit from "./Suit";

type Props = {
  type: CardType;
  kicker: string;
  text: ReactNode;
  /** Shown in the corners like a playing card's rank. */
  rank: string;
  stake?: string;
  points?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

export function CardFace({ type, kicker, text, rank, stake, points, className = "", style, children }: Props) {
  const long = typeof text === "string" && text.length > 70;
  return (
    <div className={`pcard t-${type} ${className}`} style={style}>
      <Corner rank={rank} type={type} points={points} />
      <Corner rank={rank} type={type} points={points} flip />
      <div className="pcard__body">
        <p className="pcard__kicker">{kicker}</p>
        <p className={`pcard__text${long ? " is-long" : ""}`}>{text}</p>
        {stake && <span className="pcard__stake">{stake}</span>}
      </div>
      {children}
    </div>
  );
}

function Corner({ rank, type, points, flip }: { rank: string; type: CardType; points?: boolean; flip?: boolean }) {
  return (
    <span className={`pcard__corner${flip ? " is-flip" : ""}`} aria-hidden="true">
      <b>{rank}</b>
      <Suit type={type} points={points} size={18} />
    </span>
  );
}

export function CardBack({ color = "#f2a93b", mark = "if", className = "", style }: {
  color?: string; mark?: string; className?: string; style?: CSSProperties;
}) {
  return (
    <div className={`pback ${className}`} style={{ "--pack": color, ...style } as CSSProperties} aria-hidden="true">
      <span className="pback__oval">{mark}</span>
    </div>
  );
}

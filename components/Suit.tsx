import type { CardType } from "@/lib/game";

// One "suit" per card type, drawn on a 24px grid.
const PATHS: Record<CardType | "points", string> = {
  drink: "M5 3h14l-1.7 16.3A2 2 0 0 1 15.3 21H8.7a2 2 0 0 1-2-1.7L5 3Zm2.3 2 .6 5.5h8.2l.6-5.5H7.3Z",
  points: "m12 2 3 6.4 7 .9-5.1 4.8 1.3 6.9L12 17.6 5.8 21l1.3-6.9L2 9.3l7-.9L12 2Z",
  vote: "M3 7.5 7.5 11 12 4l4.5 7L21 7.5 19.2 18H4.8L3 7.5ZM5 19.5h14V21H5z",
  truth: "M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-5.5 4.5V17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z",
  duel: "M13.5 2 4 13.5h6.5L9 22l10-12.5h-6.5L13.5 2Z",
  rule: "M5 2h2.2v20H5V2Zm3.6 1H20l-3 4.8L20 13H8.6V3Z",
  water: "M12 2.5c-.4.6-7 8.5-7 12.8a7 7 0 0 0 14 0C19 11 12.4 3.1 12 2.5Z",
};

export default function Suit({ type, points = false, size = 24 }: { type: CardType; points?: boolean; size?: number }) {
  const key = type === "drink" && points ? "points" : type;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="suit">
      <path d={PATHS[key]} fill="currentColor" />
    </svg>
  );
}

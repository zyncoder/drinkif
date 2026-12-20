import type { CSSProperties } from "react";

// Each player gets a poker-chip token with their initials. Colours follow seat order, so neighbours never match.
const TOKEN_COLORS = ["#f2a93b", "#e4483c", "#1fa68a", "#8c5ac8", "#3f8fd2", "#e85d9e", "#f0703a", "#4bb7e6"];

export function tokenColor(seat: number): CSSProperties {
  return { "--token": TOKEN_COLORS[Math.max(0, seat) % TOKEN_COLORS.length] } as CSSProperties;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : name.slice(0, 2)).toUpperCase();
}

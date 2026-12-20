"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CUSTOM, DEFAULT_SETTINGS, advance, decodeDeck, newGame,
  type GameState, type Settings,
} from "@/lib/game";
import { GAME_KEY, STORE_KEY, load, save } from "@/lib/storage";
import AgeGate from "./AgeGate";
import Setup from "./Setup";
import Table from "./Table";
import Summary from "./Summary";
import ImportDialog from "./ImportDialog";

type Screen = "loading" | "gate" | "setup" | "play" | "summary";
export type SummaryMode = "finished" | "paused" | "ending";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function Game() {
  const [screen, setScreen] = useState<Screen>("loading");
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [game, setGame] = useState<GameState | null>(null);
  const [summaryMode, setSummaryMode] = useState<SummaryMode>("paused");
  const [incoming, setIncoming] = useState<{ name: string; cards: string[] } | null>(null);

  // Boot from localStorage once we're in the browser.
  useEffect(() => {
    const saved = { ...DEFAULT_SETTINGS, ...load<Partial<Settings>>(STORE_KEY, {}) };
    const savedGame = load<GameState | null>(GAME_KEY, null);
    setSettings(saved);
    setGame(savedGame?.current ? savedGame : null);
    setScreen(saved.ageOk === null ? "gate" : savedGame?.current ? "play" : "setup");

    const match = location.hash.match(/^#deck=([\w-]+)$/);
    if (match) {
      history.replaceState(null, "", location.pathname + location.search);
      setIncoming(decodeDeck(match[1]));
    }

    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
      navigator.serviceWorker.register(`${BASE}/sw.js`).catch(() => {});
    }
  }, []);

  useEffect(() => { if (screen !== "loading") save(STORE_KEY, settings); }, [settings, screen]);
  useEffect(() => { if (screen !== "loading") save(GAME_KEY, game); }, [game, screen]);

  const answerGate = (ok: boolean) => {
    setSettings((s) => ({ ...s, ageOk: ok, points: ok ? s.points : true }));
    setScreen("setup");
  };

  const start = () => {
    const g = newGame(settings);
    if (!g) return;
    setGame(g);
    setScreen("play");
  };

  const next = (commit: boolean) => {
    if (!game) return;
    const n = advance(game, settings.players, commit);
    setGame(n);
    if (!n.current) {
      setSummaryMode("finished");
      setScreen("summary");
    }
  };

  const pick = useCallback((name: string, multi: boolean) => {
    setGame((g) => {
      if (!g?.current) return g;
      const picked = g.current.picked.includes(name)
        ? g.current.picked.filter((n) => n !== name)
        : multi ? [...g.current.picked, name] : [name];
      return { ...g, current: { ...g.current, picked } };
    });
  }, []);

  const showSummary = (mode: SummaryMode) => { setSummaryMode(mode); setScreen("summary"); };

  const addDeck = (name: string, cards: string[]) => {
    const id = Date.now().toString(36);
    setSettings((s) => ({ ...s, decks: [...s.decks, { id, name, cards }], packs: [...s.packs, CUSTOM + id] }));
  };

  return (
    <main className={`app app--${screen}`}>
      {screen === "gate" && <AgeGate onAnswer={answerGate} />}
      {screen === "setup" && <Setup settings={settings} setSettings={setSettings} onStart={start} />}
      {screen === "play" && game?.current && (
        <Table
          game={game}
          settings={settings}
          onNext={next}
          onPick={pick}
          onTally={() => showSummary("paused")}
          onEnd={() => showSummary("ending")}
        />
      )}
      {screen === "summary" && (
        <Summary
          game={game}
          settings={settings}
          mode={summaryMode}
          onResume={() => setScreen("play")}
          onNewGame={() => { setGame(null); setScreen("setup"); }}
        />
      )}
      {incoming && screen !== "gate" && screen !== "loading" && (
        <ImportDialog
          deck={incoming}
          onClose={(add) => { if (add) addDeck(incoming.name, incoming.cards); setIncoming(null); }}
        />
      )}
    </main>
  );
}

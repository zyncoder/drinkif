(() => {
  "use strict";

  const STORE_KEY = "drinkif:v1";
  const GAME_KEY = "drinkif:game";
  const WATER_EVERY = 12;
  const MAX_PLAYERS = 16;

  const $ = (sel) => document.querySelector(sel);
  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    kids.forEach((k) => node.append(k));
    return node;
  };

  // ---------- storage ----------
  const load = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  };
  const save = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: play without saving */ }
  };

  const settings = Object.assign(
    { ageOk: null, points: false, water: true, packs: ["warmup"], players: [], decks: [] },
    load(STORE_KEY, {})
  );
  const saveSettings = () => save(STORE_KEY, settings);
  let game = load(GAME_KEY, null);
  const saveGame = () => save(GAME_KEY, game);

  // ---------- wording ----------
  const term = () => settings.points
    ? { Verb: "Score", verb: "score", noun: "point", nouns: "points", truth: "Truth or point" }
    : { Verb: "Drink", verb: "drink", noun: "sip", nouns: "sips", truth: "Truth or drink" };
  const amount = (n) => `${n} ${n === 1 ? term().noun : term().nouns}`;
  const reword = (text) => settings.points
    ? text.replace(/\bsips\b/g, "points").replace(/\bsip\b/g, "point")
    : text;

  function applyTerms() {
    const t = term();
    document.querySelectorAll("[data-term]").forEach((n) => {
      const key = n.dataset.term;
      n.textContent = key === "verb-lc" ? t.verb : t[key];
    });
  }

  // ---------- cards ----------
  const TYPES = {
    "V:": "vote", "T:": "truth", "D:": "duel", "R:": "rule"
  };

  function parseCard(raw) {
    const line = raw.trim();
    const prefix = line.slice(0, 2).toUpperCase();
    const type = TYPES[prefix] || "drink";
    const text = type === "drink" ? line : line.slice(2).trim();
    const needs = text.includes("{p2}") ? 2 : text.includes("{p}") ? 1 : 0;
    return { type, text, needs };
  }

  function sourceCards(id) {
    if (id.startsWith("custom:")) {
      const deck = settings.decks.find((d) => "custom:" + d.id === id);
      return deck ? deck.cards : [];
    }
    return window.PACKS[id]?.cards || [];
  }

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function playableCards() {
    const players = settings.players.length;
    const seen = new Set();
    const cards = [];
    settings.packs.forEach((id) => {
      sourceCards(id).forEach((raw) => {
        const card = parseCard(raw);
        if (!card.text || seen.has(card.text)) return;
        // Votes and duels only make sense with named players to tap.
        if (card.needs > players) return;
        if ((card.type === "vote" && players < 2) || (card.type === "duel" && players < 2)) return;
        seen.add(card.text);
        cards.push(card);
      });
    });
    return cards;
  }

  function buildDeck() {
    const deck = shuffle(playableCards());
    if (settings.water) {
      for (let i = WATER_EVERY; i < deck.length; i += WATER_EVERY + 1) {
        deck.splice(i, 0, { type: "water", text: "Everyone has a glass of water. Then carry on.", needs: 0 });
      }
    }
    return deck;
  }

  // Fill placeholders and decide stakes when a card is dealt.
  function deal(card) {
    const names = shuffle([...settings.players]);
    const p = names[0], p2 = names[1];
    const text = card.text.replaceAll("{p2}", p2 ?? "someone").replaceAll("{p}", p ?? "someone");
    let sips = 1;
    if (card.type === "drink" && Math.random() < 0.1) sips = 2;
    if (card.type === "vote" || card.type === "truth") sips = 2;
    return { ...card, text, sips, p, p2, picked: [] };
  }

  // ---------- screens ----------
  const screens = ["gate", "setup", "play", "summary"];
  function show(id) {
    screens.forEach((s) => { $("#" + s).hidden = s !== id; });
    window.scrollTo(0, 0);
  }

  // ---------- age gate ----------
  document.querySelectorAll("[data-gate]").forEach((btn) => {
    btn.addEventListener("click", () => {
      settings.ageOk = btn.dataset.gate === "yes";
      if (!settings.ageOk) settings.points = true;
      saveSettings();
      renderSetup();
      show("setup");
      checkImport();
    });
  });

  // ---------- setup ----------
  function renderPlayers() {
    const list = $("#playerList");
    list.replaceChildren(...settings.players.map((name, i) => {
      const remove = el("button", { type: "button", textContent: "×", ariaLabel: `Remove ${name}` });
      remove.addEventListener("click", () => {
        settings.players.splice(i, 1);
        saveSettings();
        renderPlayers();
        renderPacks();
      });
      return el("li", { className: "chip" }, el("span", { textContent: name }), remove);
    }));
  }

  $("#playerForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#playerInput");
    const name = input.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    const taken = settings.players.some((p) => p.toLowerCase() === name.toLowerCase());
    if (!taken && settings.players.length < MAX_PLAYERS) {
      settings.players.push(name);
      saveSettings();
      renderPlayers();
      renderPacks();
    }
    input.value = "";
    input.focus();
  });

  function packRow(id, name, blurb, count, editable) {
    const box = el("input", { type: "checkbox", checked: settings.packs.includes(id) });
    box.addEventListener("change", () => {
      settings.packs = box.checked
        ? [...settings.packs, id]
        : settings.packs.filter((x) => x !== id);
      saveSettings();
      updateStart();
    });
    const label = el("label", { className: "pack" },
      box,
      el("span", {}, el("span", { className: "pack__name", textContent: name }),
        el("span", { className: "pack__blurb", textContent: blurb })),
    );
    if (editable) {
      const edit = el("button", { type: "button", className: "pack__edit", textContent: "Edit" });
      edit.addEventListener("click", (e) => { e.preventDefault(); openDeckEditor(id.slice(7)); });
      label.append(edit);
    } else {
      label.append(el("span", { className: "pack__count", textContent: count }));
    }
    return label;
  }

  function renderPacks() {
    const rows = Object.entries(window.PACKS).map(([id, pack]) =>
      packRow(id, pack.name, pack.blurb, `${pack.cards.length}`, false));
    settings.decks.forEach((d) => {
      rows.push(packRow("custom:" + d.id, d.name, `Your deck · ${d.cards.length} cards`, "", true));
    });
    const add = el("button", { type: "button", className: "pack pack--new", textContent: "+ Make your own deck" });
    add.addEventListener("click", () => openDeckEditor(null));
    rows.push(add);
    $("#packList").replaceChildren(...rows);
    updateStart();
  }

  function updateStart() {
    const count = playableCards().length;
    const btn = $("#startBtn");
    btn.disabled = count === 0;
    const note = $("#startNote");
    if (!settings.packs.length) note.textContent = "Pick at least one pack.";
    else if (count === 0) note.textContent = "No cards fit. Add players or pick another pack.";
    else note.textContent = `${count} cards ready${settings.players.length ? "" : ". Add names for votes and showdowns"}.`;
  }

  function renderSetup() {
    const points = $("#optPoints");
    points.checked = settings.points;
    points.disabled = settings.ageOk === false;
    $("#optWater").checked = settings.water;
    applyTerms();
    renderPlayers();
    renderPacks();
  }

  $("#optPoints").addEventListener("change", (e) => {
    settings.points = e.target.checked;
    saveSettings();
    applyTerms();
  });
  $("#optWater").addEventListener("change", (e) => {
    settings.water = e.target.checked;
    saveSettings();
  });

  // ---------- custom decks ----------
  const deckDialog = $("#deckDialog");
  let editingId = null;

  function openDeckEditor(id) {
    editingId = id;
    const deck = settings.decks.find((d) => d.id === id);
    $("#deckName").value = deck ? deck.name : "";
    $("#deckCards").value = deck ? deck.cards.join("\n") : "";
    $("#deleteDeckBtn").hidden = !deck;
    $("#shareNote").textContent = "";
    deckDialog.showModal();
  }

  function readEditor() {
    return {
      name: $("#deckName").value.trim() || "Our deck",
      cards: $("#deckCards").value.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 500),
    };
  }

  deckDialog.addEventListener("close", () => {
    if (deckDialog.returnValue !== "save") return;
    const { name, cards } = readEditor();
    if (!cards.length) return;
    const existing = settings.decks.find((d) => d.id === editingId);
    if (existing) Object.assign(existing, { name, cards });
    else {
      const id = Date.now().toString(36);
      settings.decks.push({ id, name, cards });
      settings.packs.push("custom:" + id);
    }
    saveSettings();
    renderPacks();
  });

  $("#deleteDeckBtn").addEventListener("click", () => {
    settings.decks = settings.decks.filter((d) => d.id !== editingId);
    settings.packs = settings.packs.filter((p) => p !== "custom:" + editingId);
    saveSettings();
    deckDialog.close("deleted");
    renderPacks();
  });

  const encode = (obj) => {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = "";
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  const decode = (str) => {
    const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
  };

  $("#shareDeckBtn").addEventListener("click", async () => {
    const { name, cards } = readEditor();
    const note = $("#shareNote");
    if (!cards.length) { note.textContent = "Add some cards first."; return; }
    const url = `${location.origin}${location.pathname}#deck=${encode({ n: name, c: cards })}`;
    try {
      await navigator.clipboard.writeText(url);
      note.textContent = "Link copied. Anyone who opens it can add this deck.";
    } catch {
      note.textContent = url;
    }
  });

  function checkImport() {
    const match = location.hash.match(/^#deck=([\w-]+)$/);
    if (!match) return;
    history.replaceState(null, "", location.pathname + location.search);
    let data;
    try { data = decode(match[1]); } catch { return; }
    const cards = Array.isArray(data?.c) ? data.c.filter((s) => typeof s === "string" && s.trim()).slice(0, 500) : [];
    if (!cards.length) return;
    const name = String(data.n || "Shared deck").slice(0, 30);
    const dialog = $("#importDialog");
    $("#importText").textContent = `“${name}”, ${cards.length} cards.`;
    dialog.addEventListener("close", () => {
      if (dialog.returnValue !== "add") return;
      const id = Date.now().toString(36);
      settings.decks.push({ id, name, cards });
      settings.packs.push("custom:" + id);
      saveSettings();
      renderPacks();
    }, { once: true });
    dialog.showModal();
  }

  // ---------- play ----------
  const KICKERS = {
    drink: () => `${term().Verb} if…`,
    vote: () => "Most likely to…",
    truth: () => term().truth,
    duel: () => "Showdown",
    rule: () => "New rule",
    water: () => "Water break",
  };

  function startGame() {
    const deck = buildDeck();
    if (!deck.length) return;
    game = {
      deck, i: 0, rule: null, current: null,
      tallies: Object.fromEntries(settings.players.map((p) => [p, 0])),
    };
    game.current = deal(game.deck[0]);
    saveGame();
    show("play");
    renderCard();
  }

  function renderCard() {
    const c = game.current;
    const card = $("#card");
    card.className = `mat t-${c.type}`;
    void card.offsetWidth; // restart the deal animation
    card.classList.add("is-entering");

    $("#cardKicker").textContent = KICKERS[c.type]();
    const text = $("#cardText");
    text.textContent = reword(c.text);
    text.classList.toggle("is-long", c.text.length > 70);

    const badge = $("#cardBadge");
    const stakes = {
      drink: c.sips > 1 ? `Double: ${amount(c.sips)}` : amount(c.sips),
      vote: `Most votes: ${amount(c.sips)}`,
      truth: `Refuse: ${amount(c.sips)}`,
      duel: `Loser: ${amount(c.sips)}`,
    }[c.type];
    badge.hidden = !stakes;
    badge.textContent = stakes || "";

    const total = game.deck.length;
    $("#counter").textContent = `${game.i + 1} / ${total}`;
    $("#tallyBtn").hidden = !settings.players.length;
    $("#nextBtn").textContent = game.i + 1 >= total ? "Finish" : "Next";

    const banner = $("#ruleBanner");
    banner.hidden = !game.rule;
    if (game.rule) banner.replaceChildren(el("strong", { textContent: "Rule: " }), reword(game.rule));

    renderWho();
  }

  function renderWho() {
    const c = game.current;
    const who = $("#who");
    const players = settings.players;
    let options = [];
    let label = "";
    let multi = false;
    if (players.length) {
      if (c.type === "drink") { options = players; multi = true; label = `Tap everyone who ${settings.points ? "scores" : "drinks"}`; }
      else if (c.type === "vote") { options = players; label = "Point on three. Tap who got the most votes"; }
      else if (c.type === "truth") { options = [c.p]; label = "Tap if they refused"; }
      else if (c.type === "duel") { options = [c.p, c.p2]; label = "Who lost?"; }
    }
    who.hidden = !options.length;
    if (!options.length) { $("#whoList").replaceChildren(); return; }
    $("#whoLabel").textContent = label;
    $("#whoList").replaceChildren(...options.map((name) => {
      const pressed = c.picked.includes(name);
      const btn = el("button", { type: "button" },
        name, el("span", { className: "count", textContent: game.tallies[name] ?? 0 }));
      btn.setAttribute("aria-pressed", String(pressed));
      btn.addEventListener("click", () => {
        if (c.picked.includes(name)) c.picked = c.picked.filter((n) => n !== name);
        else c.picked = multi ? [...c.picked, name] : [name];
        saveGame();
        renderWho();
      });
      return el("li", {}, btn);
    }));
  }

  function advance(commit) {
    const c = game.current;
    if (commit) {
      c.picked.forEach((name) => { game.tallies[name] = (game.tallies[name] ?? 0) + c.sips; });
      if (c.type === "rule") game.rule = c.text;
    }
    game.i += 1;
    if (game.i >= game.deck.length) {
      game.current = null;
      saveGame();
      showSummary(true);
      return;
    }
    game.current = deal(game.deck[game.i]);
    saveGame();
    renderCard();
  }

  $("#nextBtn").addEventListener("click", () => advance(true));
  $("#skipBtn").addEventListener("click", () => advance(false));
  $("#exitBtn").addEventListener("click", () => showSummary(false, true));
  $("#tallyBtn").addEventListener("click", () => showSummary(false));

  // Swipe the card left to go to the next one.
  let swipeX = null;
  $("#card").addEventListener("pointerdown", (e) => { swipeX = e.clientX; });
  $("#card").addEventListener("pointerup", (e) => {
    if (swipeX !== null && swipeX - e.clientX > 60) advance(true);
    swipeX = null;
  });

  document.addEventListener("keydown", (e) => {
    if ($("#play").hidden || document.querySelector("dialog[open]")) return;
    if (e.target !== document.body) return;
    if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") { e.preventDefault(); advance(true); }
  });

  // ---------- summary ----------
  function showSummary(finished, ending = false) {
    const entries = Object.entries(game?.tallies || {}).sort((a, b) => b[1] - a[1]);
    $("#tallyList").replaceChildren(...entries.map(([name, n]) =>
      el("li", {}, el("span", { textContent: name }), el("b", { textContent: n }))));
    const total = entries.reduce((s, [, n]) => s + n, 0);
    const note = finished ? "That's the whole deck." : ending ? "Ending the game?" : "Here's the score so far.";
    $("#summaryNote").textContent = entries.length
      ? `${note} ${total ? `${amount(total)} logged.` : ""}${settings.points ? "" : " Drink some water."}`
      : `${note} Add player names next time to keep a tally.`;
    $("#resumeBtn").hidden = finished || !game?.current;
    show("summary");
  }

  $("#resumeBtn").addEventListener("click", () => { show("play"); renderCard(); });
  $("#newGameBtn").addEventListener("click", () => {
    game = null;
    try { localStorage.removeItem(GAME_KEY); } catch { /* ignore */ }
    renderSetup();
    show("setup");
  });
  $("#startBtn").addEventListener("click", startGame);

  // ---------- boot ----------
  applyTerms();
  if (settings.ageOk === null) {
    show("gate");
  } else if (game?.current) {
    show("play");
    renderCard();
  } else {
    renderSetup();
    show("setup");
  }
  if (settings.ageOk !== null) checkImport();

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();

// Counts cards per pack and flags duplicates or malformed lines. Run: npm run count
import { readdirSync, readFileSync } from "node:fs";

const dir = new URL("../data/packs/", import.meta.url);
const seen = new Map();
let total = 0;
let problems = 0;
for (const file of readdirSync(dir).filter((f) => f.endsWith(".ts") && f !== "index.ts")) {
  const src = readFileSync(new URL(file, dir), "utf8");
  const body = src.slice(src.indexOf("cards: ["));
  const cards = [...body.matchAll(/^\s*"((?:[^"\\]|\\.)*)",?\s*$/gm)].map((m) => m[1]);
  const types = {};
  for (const c of cards) {
    const t = /^[VTDR]:/.test(c) ? c[0] : "drink";
    types[t] = (types[t] || 0) + 1;
    const key = c.replace(/^[VTDR]:/, "").toLowerCase();
    if (seen.has(key)) { console.log(`duplicate: "${c}" in ${file} and ${seen.get(key)}`); problems++; }
    seen.set(key, file);
    if (/^D:/.test(c) && !c.includes("{p2}")) { console.log(`showdown without {p2}: ${c}`); problems++; }
    if (/^T:/.test(c) && !c.includes("{p}")) { console.log(`truth without {p}: ${c}`); problems++; }
  }
  total += cards.length;
  console.log(file.padEnd(14), String(cards.length).padStart(4), JSON.stringify(types));
}
console.log("total".padEnd(14), String(total).padStart(4));
process.exitCode = problems ? 1 : 0;

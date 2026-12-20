import type { Pack } from "../types";
import warmup from "./warmup";
import spicy from "./spicy";
import work from "./work";
import throwback from "./throwback";
import party from "./party";
import travel from "./travel";
import online from "./online";
import food from "./food";
import date from "./date";

/** Order here is the order packs appear in setup. Keys are stored in localStorage: don't rename them. */
export const PACKS: Record<string, Pack> = { warmup, spicy, work, throwback, party, travel, online, food, date };

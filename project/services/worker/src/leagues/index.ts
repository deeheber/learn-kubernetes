import type { Config } from "../config.ts";
import type { LeagueFetcher } from "../types.ts";
import { pwhl } from "./pwhl.ts";

/** To add a league: write its fetcher module, then register it here. */
const leagues: Record<string, (cfg: Config) => LeagueFetcher> = {
  pwhl,
};

export function fetcherFor(cfg: Config): LeagueFetcher {
  const make = leagues[cfg.league];
  if (!make) throw new Error(`no fetcher for league "${cfg.league}". Known leagues: ${Object.keys(leagues).join(", ")}`);
  return make(cfg);
}

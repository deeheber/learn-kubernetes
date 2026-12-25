import type { Config } from "../config.ts";
import { getJson } from "../http.ts";
import type { Game, GameStatus, GameType, LeagueFetcher, Standing } from "../types.ts";

/*
 * PWHL data comes from the HockeyTech feed the league's own site uses. It's
 * undocumented, so every field is read defensively and a record that doesn't
 * parse is skipped, not fatal.
 */

interface Season {
  id: string;
  type: GameType;
  startDate: string;
}

type Raw = Record<string, unknown>;

function str(row: Raw, key: string): string {
  const v = row[key];
  return typeof v === "string" || typeof v === "number" ? String(v) : "";
}

function num(row: Raw, key: string): number {
  const n = Number(str(row, key));
  return Number.isFinite(n) ? n : 0;
}

export function parseSeasons(body: unknown): Season[] {
  const rows = (body as { SiteKit?: { Seasons?: Raw[] } })?.SiteKit?.Seasons;
  if (!Array.isArray(rows)) throw new Error("seasons feed had no SiteKit.Seasons list");
  return rows.map((r) => ({
    id: str(r, "season_id"),
    type: str(r, "playoff") === "1" ? "playoff" : str(r, "career") === "1" ? "regular" : "preseason",
    startDate: str(r, "start_date"),
  }));
}

/** The newest regular season, plus any playoffs that started after it. */
export function currentSeasons(seasons: Season[]): Map<string, GameType> {
  const regular = seasons.filter((s) => s.type === "regular").sort((a, b) => b.startDate.localeCompare(a.startDate))[0];
  if (!regular) throw new Error("seasons feed listed no regular season");
  const current = new Map<string, GameType>([[regular.id, "regular"]]);
  for (const s of seasons) {
    if (s.type === "playoff" && s.startDate > regular.startDate) current.set(s.id, "playoff");
  }
  return current;
}

function status(code: string): GameStatus {
  if (code === "4") return "final";
  if (code === "1") return "scheduled";
  return "live";
}

export function parseGames(body: unknown, league: string, seasons: Map<string, GameType>): Game[] {
  const rows = (body as { SiteKit?: { Scorebar?: Raw[] } })?.SiteKit?.Scorebar;
  if (!Array.isArray(rows)) throw new Error("scorebar feed had no SiteKit.Scorebar list");

  const games: Game[] = [];
  for (const r of rows) {
    const gameType = seasons.get(str(r, "SeasonID"));
    if (!gameType) continue;

    const startsAt = new Date(str(r, "GameDateISO8601"));
    const gameId = str(r, "ID");
    const homeCode = str(r, "HomeCode");
    const awayCode = str(r, "VisitorCode");
    if (!gameId || !homeCode || !awayCode || Number.isNaN(startsAt.getTime())) {
      console.warn(`skipping a game record that didn't parse (ID "${gameId}")`);
      continue;
    }

    games.push({
      league,
      gameId,
      seasonId: str(r, "SeasonID"),
      gameType,
      startsAt,
      status: status(str(r, "GameStatus")),
      statusDetail: str(r, "GameStatusStringLong"),
      homeCode,
      homeName: str(r, "HomeLongName"),
      homeGoals: num(r, "HomeGoals"),
      awayCode,
      awayName: str(r, "VisitorLongName"),
      awayGoals: num(r, "VisitorGoals"),
      venue: str(r, "venue_name"),
    });
  }
  return games;
}

export function parseStandings(body: unknown, league: string, seasonId: string): Standing[] {
  const sections = (body as { sections?: unknown }[] | undefined)?.[0]?.sections;
  if (!Array.isArray(sections)) throw new Error("standings feed had no sections list");

  const standings: Standing[] = [];
  for (const section of sections as { headers?: { name?: { properties?: { label?: string } } }; data?: { row?: Raw }[] }[]) {
    const conference = section.headers?.name?.properties?.label ?? "";
    for (const entry of section.data ?? []) {
      const r = entry.row;
      if (!r || !str(r, "team_code")) continue;
      standings.push({
        league,
        seasonId,
        teamCode: str(r, "team_code"),
        teamName: str(r, "name"),
        conference,
        conferenceRank: num(r, "rank"),
        overallRank: num(r, "overall_rank"),
        gamesPlayed: num(r, "games_played"),
        points: num(r, "points"),
        regulationWins: num(r, "regulation_wins"),
        nonRegulationWins: num(r, "non_reg_wins"),
        nonRegulationLosses: num(r, "non_reg_losses"),
        losses: num(r, "losses"),
        goalsFor: num(r, "goals_for"),
        goalsAgainst: num(r, "goals_against"),
        streak: str(r, "streak_wl"),
      });
    }
  }
  return standings;
}

export function pwhl(cfg: Config): LeagueFetcher {
  const common = { key: cfg.feedKey, client_code: cfg.feedClientCode, lang: "en" };
  const moduleKit = (params: Record<string, string>) =>
    getJson(cfg.feedBaseUrl, { feed: "modulekit", fmt: "json", ...common, ...params });

  const seasons = async () => currentSeasons(parseSeasons(await moduleKit({ view: "seasons" })));

  return {
    async fetchGames({ daysBack, daysAhead }) {
      const body = await moduleKit({
        view: "scorebar",
        numberofdaysback: String(daysBack),
        numberofdaysahead: String(daysAhead),
        limit: "1000",
        league_id: cfg.feedLeagueId,
      });
      return parseGames(body, cfg.league, await seasons());
    },

    async fetchStandings() {
      const current = await seasons();
      const regular = [...current].find(([, type]) => type === "regular")![0];
      const body = await getJson(cfg.feedBaseUrl, {
        feed: "statviewfeed",
        view: "teams",
        groupTeamsBy: "conference",
        context: "overall",
        season: regular,
        league_id: cfg.feedLeagueId,
        sort: "points",
        ...common,
      });
      return parseStandings(body, cfg.league, regular);
    },
  };
}

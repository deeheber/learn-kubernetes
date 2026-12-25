import pg from "pg";
import { GetSecretValueCommand, SecretsManagerClient } from "@aws-sdk/client-secrets-manager";
import type { Game, Standing } from "./types.ts";

/**
 * Connection settings come from the standard PG* variables. On EKS the
 * password isn't in the environment: DB_SECRET_ARN names a Secrets Manager
 * secret, read with the Pod's own AWS identity.
 */
export async function connect(env: NodeJS.ProcessEnv): Promise<pg.Pool> {
  let password = env.PGPASSWORD;
  if (env.DB_SECRET_ARN) {
    const out = await new SecretsManagerClient({}).send(new GetSecretValueCommand({ SecretId: env.DB_SECRET_ARN }));
    password = JSON.parse(out.SecretString ?? "{}").password;
    if (!password) throw new Error("the database secret has no password field");
  }
  return new pg.Pool({
    password,
    max: 1,
    connectionTimeoutMillis: 10_000,
    ssl: env.PGSSLMODE === "require" ? { rejectUnauthorized: false } : undefined,
  });
}

export async function migrate(db: pg.Pool): Promise<void> {
  // The scores and standings jobs can start at the same moment on a fresh
  // database. CREATE TABLE IF NOT EXISTS isn't safe to race, so take a lock
  // that lasts for this one transaction.
  await db.query(`
    BEGIN;
    SELECT pg_advisory_xact_lock(7426001);
    CREATE TABLE IF NOT EXISTS games (
      league        text        NOT NULL,
      game_id       text        NOT NULL,
      season_id     text        NOT NULL,
      game_type     text        NOT NULL,
      starts_at     timestamptz NOT NULL,
      status        text        NOT NULL,
      status_detail text        NOT NULL,
      home_code     text        NOT NULL,
      home_name     text        NOT NULL,
      home_goals    integer     NOT NULL,
      away_code     text        NOT NULL,
      away_name     text        NOT NULL,
      away_goals    integer     NOT NULL,
      venue         text        NOT NULL,
      notified_at   timestamptz,
      updated_at    timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (league, game_id)
    );
    CREATE INDEX IF NOT EXISTS games_by_start ON games (league, starts_at);

    CREATE TABLE IF NOT EXISTS standings (
      league          text        NOT NULL,
      season_id       text        NOT NULL,
      team_code       text        NOT NULL,
      team_name       text        NOT NULL,
      conference      text        NOT NULL,
      conference_rank integer     NOT NULL,
      overall_rank    integer     NOT NULL,
      games_played    integer     NOT NULL,
      points          integer     NOT NULL,
      regulation_wins integer     NOT NULL,
      non_reg_wins    integer     NOT NULL,
      non_reg_losses  integer     NOT NULL,
      losses          integer     NOT NULL,
      goals_for       integer     NOT NULL,
      goals_against   integer     NOT NULL,
      streak          text        NOT NULL,
      updated_at      timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (league, season_id, team_code)
    );
    COMMIT;
  `);
}

export async function hasGames(db: pg.Pool, league: string): Promise<boolean> {
  const { rowCount } = await db.query("SELECT 1 FROM games WHERE league = $1 LIMIT 1", [league]);
  return (rowCount ?? 0) > 0;
}

/** Safe to run any number of times: the same game always lands on the same row. */
export async function upsertGames(db: pg.Pool, games: Game[]): Promise<void> {
  for (const g of games) {
    await db.query(
      `INSERT INTO games (league, game_id, season_id, game_type, starts_at, status, status_detail,
                          home_code, home_name, home_goals, away_code, away_name, away_goals, venue)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
       ON CONFLICT (league, game_id) DO UPDATE SET
         season_id = EXCLUDED.season_id, game_type = EXCLUDED.game_type, starts_at = EXCLUDED.starts_at,
         status = EXCLUDED.status, status_detail = EXCLUDED.status_detail,
         home_goals = EXCLUDED.home_goals, away_goals = EXCLUDED.away_goals,
         venue = EXCLUDED.venue, updated_at = now()`,
      [g.league, g.gameId, g.seasonId, g.gameType, g.startsAt, g.status, g.statusDetail,
       g.homeCode, g.homeName, g.homeGoals, g.awayCode, g.awayName, g.awayGoals, g.venue],
    );
  }
}

export async function upsertStandings(db: pg.Pool, rows: Standing[]): Promise<void> {
  for (const s of rows) {
    await db.query(
      `INSERT INTO standings (league, season_id, team_code, team_name, conference, conference_rank, overall_rank,
                              games_played, points, regulation_wins, non_reg_wins, non_reg_losses, losses,
                              goals_for, goals_against, streak)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
       ON CONFLICT (league, season_id, team_code) DO UPDATE SET
         team_name = EXCLUDED.team_name, conference = EXCLUDED.conference,
         conference_rank = EXCLUDED.conference_rank, overall_rank = EXCLUDED.overall_rank,
         games_played = EXCLUDED.games_played, points = EXCLUDED.points,
         regulation_wins = EXCLUDED.regulation_wins, non_reg_wins = EXCLUDED.non_reg_wins,
         non_reg_losses = EXCLUDED.non_reg_losses, losses = EXCLUDED.losses,
         goals_for = EXCLUDED.goals_for, goals_against = EXCLUDED.goals_against,
         streak = EXCLUDED.streak, updated_at = now()`,
      [s.league, s.seasonId, s.teamCode, s.teamName, s.conference, s.conferenceRank, s.overallRank,
       s.gamesPlayed, s.points, s.regulationWins, s.nonRegulationWins, s.nonRegulationLosses, s.losses,
       s.goalsFor, s.goalsAgainst, s.streak],
    );
  }
}

export interface PendingFinal {
  gameId: string;
  startsAt: Date;
  statusDetail: string;
  homeCode: string;
  homeName: string;
  homeGoals: number;
  awayCode: string;
  awayName: string;
  awayGoals: number;
}

export async function pendingFinals(db: pg.Pool, league: string, teams: string[]): Promise<PendingFinal[]> {
  if (teams.length === 0) return [];
  const { rows } = await db.query(
    `SELECT game_id, starts_at, status_detail, home_code, home_name, home_goals, away_code, away_name, away_goals
       FROM games
      WHERE league = $1 AND status = 'final' AND notified_at IS NULL
        AND (home_code = ANY($2) OR away_code = ANY($2))
      ORDER BY starts_at`,
    [league, teams],
  );
  return rows.map((r) => ({
    gameId: r.game_id, startsAt: r.starts_at, statusDetail: r.status_detail,
    homeCode: r.home_code, homeName: r.home_name, homeGoals: r.home_goals,
    awayCode: r.away_code, awayName: r.away_name, awayGoals: r.away_goals,
  }));
}

/** Claims a final for notification. False means another run already has it. */
export async function claimFinal(db: pg.Pool, league: string, gameId: string): Promise<boolean> {
  const { rowCount } = await db.query(
    "UPDATE games SET notified_at = now() WHERE league = $1 AND game_id = $2 AND notified_at IS NULL",
    [league, gameId],
  );
  return rowCount === 1;
}

export async function releaseFinal(db: pg.Pool, league: string, gameId: string): Promise<void> {
  await db.query("UPDATE games SET notified_at = NULL WHERE league = $1 AND game_id = $2", [league, gameId]);
}

export async function standingLine(db: pg.Pool, league: string, teamCode: string): Promise<string | undefined> {
  const { rows } = await db.query(
    `SELECT team_name, conference, conference_rank, points, games_played
       FROM standings WHERE league = $1 AND team_code = $2
      ORDER BY updated_at DESC LIMIT 1`,
    [league, teamCode],
  );
  const s = rows[0];
  if (!s) return undefined;
  return `${s.team_name}: ${ordinal(s.conference_rank)} in the ${s.conference}, ${s.points} points in ${s.games_played} games.`;
}

export function ordinal(n: number): string {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
}

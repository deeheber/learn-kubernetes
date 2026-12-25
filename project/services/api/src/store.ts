import pg from "pg";
import { GetSecretValueCommand, SecretsManagerClient } from "@aws-sdk/client-secrets-manager";

export interface GameRow {
  gameId: string;
  gameType: string;
  startsAt: string;
  status: string;
  statusDetail: string;
  homeCode: string;
  homeName: string;
  homeGoals: number;
  awayCode: string;
  awayName: string;
  awayGoals: number;
  venue: string;
}

export interface StandingRow {
  teamCode: string;
  teamName: string;
  conference: string;
  conferenceRank: number;
  gamesPlayed: number;
  points: number;
  regulationWins: number;
  nonRegulationWins: number;
  nonRegulationLosses: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  streak: string;
}

/** What the HTTP layer needs from storage. Tests swap in a fake. */
export interface Store {
  ready(): Promise<boolean>;
  recentFinals(limit: number): Promise<GameRow[]>;
  upcoming(limit: number): Promise<GameRow[]>;
  standings(): Promise<StandingRow[]>;
}

/** Same connection rules as the worker: PG* variables, or DB_SECRET_ARN on EKS. */
export async function connect(env: NodeJS.ProcessEnv): Promise<pg.Pool> {
  let password = env.PGPASSWORD;
  if (env.DB_SECRET_ARN) {
    const out = await new SecretsManagerClient({}).send(new GetSecretValueCommand({ SecretId: env.DB_SECRET_ARN }));
    password = JSON.parse(out.SecretString ?? "{}").password;
    if (!password) throw new Error("the database secret has no password field");
  }
  return new pg.Pool({
    password,
    max: 5,
    connectionTimeoutMillis: 5_000,
    ssl: env.PGSSLMODE === "require" ? { rejectUnauthorized: false } : undefined,
  });
}

const GAME_COLUMNS = `game_id, game_type, starts_at, status, status_detail,
  home_code, home_name, home_goals, away_code, away_name, away_goals, venue`;

function game(r: Record<string, any>): GameRow {
  return {
    gameId: r.game_id, gameType: r.game_type, startsAt: r.starts_at.toISOString(),
    status: r.status, statusDetail: r.status_detail,
    homeCode: r.home_code, homeName: r.home_name, homeGoals: r.home_goals,
    awayCode: r.away_code, awayName: r.away_name, awayGoals: r.away_goals, venue: r.venue,
  };
}

/** The worker creates the tables on its first run. Until then, there is simply no data. */
async function rowsOrEmpty(query: Promise<pg.QueryResult>): Promise<Record<string, any>[]> {
  try {
    return (await query).rows;
  } catch (err) {
    const UNDEFINED_TABLE = "42P01";
    if ((err as { code?: string }).code === UNDEFINED_TABLE) return [];
    throw err;
  }
}

export function postgresStore(db: pg.Pool, league: string): Store {
  return {
    async ready() {
      try {
        // Ready means the database answers. It must not depend on the worker
        // having run, or a fresh install could never become ready.
        await db.query("SELECT 1");
        return true;
      } catch {
        return false;
      }
    },
    async recentFinals(limit) {
      const rows = await rowsOrEmpty(db.query(
        `SELECT ${GAME_COLUMNS} FROM games WHERE league = $1 AND status = 'final' ORDER BY starts_at DESC LIMIT $2`,
        [league, limit],
      ));
      return rows.map(game);
    },
    async upcoming(limit) {
      const rows = await rowsOrEmpty(db.query(
        `SELECT ${GAME_COLUMNS} FROM games WHERE league = $1 AND status <> 'final' ORDER BY starts_at LIMIT $2`,
        [league, limit],
      ));
      return rows.map(game);
    },
    async standings() {
      const rows = await rowsOrEmpty(db.query(
        `SELECT * FROM standings
          WHERE league = $1 AND season_id = (SELECT season_id FROM standings WHERE league = $1 ORDER BY updated_at DESC LIMIT 1)
          ORDER BY conference, conference_rank`,
        [league],
      ));
      return rows.map((r) => ({
        teamCode: r.team_code, teamName: r.team_name, conference: r.conference, conferenceRank: r.conference_rank,
        gamesPlayed: r.games_played, points: r.points, regulationWins: r.regulation_wins,
        nonRegulationWins: r.non_reg_wins, nonRegulationLosses: r.non_reg_losses, losses: r.losses,
        goalsFor: r.goals_for, goalsAgainst: r.goals_against, streak: r.streak,
      }));
    },
  };
}

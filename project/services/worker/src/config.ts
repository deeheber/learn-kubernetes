export interface Config {
  job: "scores" | "standings";
  league: string;
  feedBaseUrl: URL;
  feedKey: string;
  feedClientCode: string;
  feedLeagueId: string;
  daysBack: number;
  daysAhead: number;
  backfillDays: number;
  followedTeams: string[];
  notifyMode: "log" | "sns";
  snsTopicArn: string | undefined;
  notifyMaxAgeHours: number;
  timeZone: string;
}

function required(env: NodeJS.ProcessEnv, name: string): string {
  const value = env[name];
  if (!value) throw new Error(`missing required setting ${name}`);
  return value;
}

function int(env: NodeJS.ProcessEnv, name: string, fallback: number): number {
  const raw = env[name];
  if (raw === undefined || raw === "") return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0) throw new Error(`${name} must be a whole number, got "${raw}"`);
  return n;
}

export function loadConfig(env: NodeJS.ProcessEnv): Config {
  const job = required(env, "JOB");
  if (job !== "scores" && job !== "standings") throw new Error(`JOB must be scores or standings, got "${job}"`);

  const notifyMode = env.NOTIFY_MODE ?? "log";
  if (notifyMode !== "log" && notifyMode !== "sns") throw new Error(`NOTIFY_MODE must be log or sns, got "${notifyMode}"`);
  if (notifyMode === "sns" && !env.SNS_TOPIC_ARN) throw new Error("NOTIFY_MODE=sns needs SNS_TOPIC_ARN");

  const feedBaseUrl = new URL(required(env, "FEED_BASE_URL"));
  if (feedBaseUrl.protocol !== "https:") throw new Error("FEED_BASE_URL must use https");

  return {
    job,
    league: required(env, "LEAGUE"),
    feedBaseUrl,
    feedKey: required(env, "FEED_KEY"),
    feedClientCode: required(env, "FEED_CLIENT_CODE"),
    feedLeagueId: env.FEED_LEAGUE_ID ?? "1",
    daysBack: int(env, "DAYS_BACK", 3),
    daysAhead: int(env, "DAYS_AHEAD", 14),
    backfillDays: int(env, "BACKFILL_DAYS", 300),
    followedTeams: (env.FOLLOWED_TEAMS ?? "").split(",").map((t) => t.trim().toUpperCase()).filter(Boolean),
    notifyMode,
    snsTopicArn: env.SNS_TOPIC_ARN,
    notifyMaxAgeHours: int(env, "NOTIFY_MAX_AGE_HOURS", 48),
    timeZone: env.DISPLAY_TIME_ZONE ?? "America/Los_Angeles",
  };
}

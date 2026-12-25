import { loadConfig } from "./config.ts";
import { claimFinal, connect, hasGames, migrate, pendingFinals, releaseFinal, standingLine, upsertGames, upsertStandings } from "./db.ts";
import { fetcherFor } from "./leagues/index.ts";
import { finalMessage, send } from "./notify.ts";

async function main(): Promise<void> {
  const cfg = loadConfig(process.env);
  const league = fetcherFor(cfg);
  const db = await connect(process.env);

  try {
    await migrate(db);

    if (cfg.job === "standings") {
      const rows = await league.fetchStandings();
      await upsertStandings(db, rows);
      console.log(`standings: stored ${rows.length} teams for ${cfg.league}`);
      return;
    }

    // An empty database means a new or rebuilt environment, so load the whole season.
    const backfill = !(await hasGames(db, cfg.league));
    const games = await league.fetchGames({ daysBack: backfill ? cfg.backfillDays : cfg.daysBack, daysAhead: cfg.daysAhead });
    await upsertGames(db, games);
    console.log(`scores: stored ${games.length} games for ${cfg.league}${backfill ? " (backfill)" : ""}`);

    const cutoff = Date.now() - cfg.notifyMaxAgeHours * 3_600_000;
    for (const game of await pendingFinals(db, cfg.league, cfg.followedTeams)) {
      // Claim first, so two runs at once can't both send the same final.
      if (!(await claimFinal(db, cfg.league, game.gameId))) continue;
      // Old finals, like the ones a backfill brings in, are claimed without sending.
      if (game.startsAt.getTime() < cutoff) continue;
      try {
        const team = cfg.followedTeams.includes(game.homeCode) ? game.homeCode : game.awayCode;
        await send(cfg, finalMessage(game, cfg.followedTeams, await standingLine(db, cfg.league, team), cfg.timeZone));
      } catch (err) {
        await releaseFinal(db, cfg.league, game.gameId);
        throw err;
      }
    }
  } finally {
    await db.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});

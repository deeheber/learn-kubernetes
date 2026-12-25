import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { createHandler } from "../src/app.ts";
import type { GameRow, StandingRow, Store } from "../src/store.ts";

const final: GameRow = {
  gameId: "9001", gameType: "regular", startsAt: "2030-12-11T03:00:00.000Z", status: "final", statusDetail: "Final",
  homeCode: "AAA", homeName: "Alder <Anchors>", homeGoals: 3, awayCode: "BBB", awayName: "Birch Bolts", awayGoals: 2, venue: "Fixture Arena",
};
const standing: StandingRow = {
  teamCode: "AAA", teamName: "Alder <Anchors>", conference: "East", conferenceRank: 1, gamesPlayed: 6, points: 11,
  regulationWins: 3, nonRegulationWins: 1, nonRegulationLosses: 0, losses: 2, goalsFor: 12, goalsAgainst: 14, streak: "1L",
};

let dbUp = true;
const store: Store = {
  ready: async () => dbUp,
  recentFinals: async () => { if (!dbUp) throw new Error("db down"); return [final]; },
  upcoming: async () => [],
  standings: async () => [standing],
};

const server = createServer(createHandler({ store, title: "Test tracker", followed: ["AAA"] }));
let base = "";
before(() => new Promise<void>((done) => server.listen(0, () => {
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  done();
})));
after(() => server.close());

test("games and standings come back as JSON", async () => {
  const games = await (await fetch(`${base}/api/games`)).json();
  assert.equal(games.finals[0].gameId, "9001");
  assert.deepEqual(games.upcoming, []);
  const standings = await (await fetch(`${base}/api/standings`)).json();
  assert.equal(standings.standings[0].points, 11);
});

test("the page shows the data, marks the followed team, and escapes names", async () => {
  const html = await (await fetch(`${base}/`)).text();
  assert.match(html, /Alder &lt;Anchors&gt;/);
  assert.doesNotMatch(html, /<Anchors>/);
  assert.match(html, /class="mine">Alder/);
});

test("liveness stays up when the database is down, readiness doesn't", async () => {
  dbUp = false;
  try {
    assert.equal((await fetch(`${base}/healthz`)).status, 200);
    assert.equal((await fetch(`${base}/readyz`)).status, 503);
    assert.equal((await fetch(`${base}/api/games`)).status, 500);
  } finally {
    dbUp = true;
  }
  assert.equal((await fetch(`${base}/readyz`)).status, 200);
});

test("unknown paths and other methods are refused", async () => {
  assert.equal((await fetch(`${base}/nope`)).status, 404);
  assert.equal((await fetch(`${base}/api/games`, { method: "POST" })).status, 405);
});

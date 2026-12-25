import assert from "node:assert/strict";
import { test } from "node:test";
import { loadConfig } from "../src/config.ts";
import { ordinal } from "../src/db.ts";
import { finalMessage } from "../src/notify.ts";

const game = {
  gameId: "9002", startsAt: new Date("2030-12-13T00:00:00Z"), statusDetail: "Final 1st OT",
  homeCode: "BBB", homeName: "Birch Bolts", homeGoals: 1,
  awayCode: "AAA", awayName: "Alder Anchors", awayGoals: 2,
};

test("the message is written from the followed team's side", () => {
  const won = finalMessage(game, ["AAA"], "Alder Anchors: 1st in the East, 13 points in 7 games.", "America/Los_Angeles");
  assert.equal(won.subject, "Alder Anchors 2, Birch Bolts 1 (Final 1st OT)");
  assert.match(won.body, /^Alder Anchors beat Birch Bolts 2-1 on the road\./);
  assert.match(won.body, /Final 1st OT, Thursday, December 12\./);
  assert.match(won.body, /13 points in 7 games\.$/);

  const lost = finalMessage(game, ["BBB"], undefined, "America/New_York");
  assert.match(lost.body, /^Birch Bolts lost to Alder Anchors 1-2 at home\./);
});

test("ordinals", () => {
  assert.deepEqual([1, 2, 3, 4, 11, 12, 13, 21].map(ordinal), ["1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st"]);
});

const base = { JOB: "scores", LEAGUE: "pwhl", FEED_BASE_URL: "https://feed.example/index.php", FEED_KEY: "k", FEED_CLIENT_CODE: "pwhl" };

test("config rejects settings that would fail later", () => {
  assert.deepEqual(loadConfig({ ...base, FOLLOWED_TEAMS: "sea, bos" }).followedTeams, ["SEA", "BOS"]);
  assert.throws(() => loadConfig({ ...base, FEED_KEY: "" }), /FEED_KEY/);
  assert.throws(() => loadConfig({ ...base, JOB: "everything" }), /JOB/);
  assert.throws(() => loadConfig({ ...base, FEED_BASE_URL: "http://feed.example/" }), /https/);
  assert.throws(() => loadConfig({ ...base, NOTIFY_MODE: "sns" }), /SNS_TOPIC_ARN/);
  assert.throws(() => loadConfig({ ...base, DAYS_BACK: "soon" }), /DAYS_BACK/);
});

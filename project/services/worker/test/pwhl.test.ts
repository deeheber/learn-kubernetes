import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseFeedBody } from "../src/http.ts";
import { currentSeasons, parseGames, parseSeasons, parseStandings } from "../src/leagues/pwhl.ts";

const fixture = (name: string) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8");
const seasons = () => currentSeasons(parseSeasons(JSON.parse(fixture("seasons.json"))));

test("current seasons are the newest regular season and the playoffs after it", () => {
  assert.deepEqual([...seasons()], [["21", "regular"], ["22", "playoff"]]);
});

test("games from other seasons are left out, and a broken record is skipped", () => {
  const games = parseGames(JSON.parse(fixture("scorebar.json")), "fixture", seasons());
  assert.deepEqual(games.map((g) => g.gameId), ["9001", "9002", "9003", "9004"]);
});

test("a game carries its score, status, type, and start time", () => {
  const games = parseGames(JSON.parse(fixture("scorebar.json")), "fixture", seasons());
  const overtime = games.find((g) => g.gameId === "9002")!;
  assert.equal(overtime.status, "final");
  assert.equal(overtime.statusDetail, "Final 1st OT");
  assert.equal(overtime.homeGoals, 1);
  assert.equal(overtime.awayGoals, 2);
  assert.equal(overtime.startsAt.toISOString(), "2030-12-13T00:00:00.000Z");

  assert.equal(games.find((g) => g.gameId === "9003")!.status, "scheduled");
  const playoff = games.find((g) => g.gameId === "9004")!;
  assert.equal(playoff.status, "live");
  assert.equal(playoff.gameType, "playoff");
});

test("standings are read from the wrapped feed body, with each team's conference", () => {
  const rows = parseStandings(parseFeedBody(fixture("standings.txt")), "fixture", "21");
  assert.equal(rows.length, 3);
  const comets = rows.find((r) => r.teamCode === "CCC")!;
  assert.equal(comets.conference, "West Fixture Conference");
  assert.equal(comets.conferenceRank, 1);
  assert.equal(comets.points, 12);
  assert.equal(comets.streak, "4W");
});

test("a feed body with the wrong shape is an error, not an empty result", () => {
  assert.throws(() => parseGames({}, "fixture", seasons()), /Scorebar/);
  assert.throws(() => parseStandings([], "fixture", "21"), /sections/);
});

import type { GameRow, StandingRow } from "./store.ts";

const esc = (s: unknown) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "America/Los_Angeles" });

const time = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Los_Angeles", timeZoneName: "short" });

export function renderPage(opts: {
  title: string;
  followed: string[];
  finals: GameRow[];
  upcoming: GameRow[];
  standings: StandingRow[];
}): string {
  const mine = (code: string) => (opts.followed.includes(code) ? ' class="mine"' : "");
  const team = (code: string, name: string) => `<span${mine(code)}>${esc(name)}</span>`;

  const finals = opts.finals.map((g) => `
      <tr>
        <td>${esc(day(g.startsAt))}</td>
        <td>${team(g.awayCode, g.awayName)} <b>${g.awayGoals}</b></td>
        <td>${team(g.homeCode, g.homeName)} <b>${g.homeGoals}</b></td>
        <td>${esc(g.statusDetail)}${g.gameType === "playoff" ? " · Playoffs" : ""}</td>
      </tr>`).join("");

  const upcoming = opts.upcoming.map((g) => `
      <tr>
        <td>${esc(day(g.startsAt))}</td>
        <td>${esc(time(g.startsAt))}</td>
        <td>${team(g.awayCode, g.awayName)} at ${team(g.homeCode, g.homeName)}</td>
        <td>${esc(g.status === "live" ? g.statusDetail : g.venue)}</td>
      </tr>`).join("");

  const conferences = [...new Set(opts.standings.map((s) => s.conference))];
  const standings = conferences.map((conference) => `
    <h3>${esc(conference)}</h3>
    <table>
      <thead><tr><th>#</th><th>Team</th><th>GP</th><th>PTS</th><th>W</th><th>OTW</th><th>OTL</th><th>L</th><th>GF</th><th>GA</th><th>Streak</th></tr></thead>
      <tbody>${opts.standings.filter((s) => s.conference === conference).map((s) => `
        <tr${mine(s.teamCode)}>
          <td>${s.conferenceRank}</td><td>${esc(s.teamName)}</td><td>${s.gamesPlayed}</td><td><b>${s.points}</b></td>
          <td>${s.regulationWins}</td><td>${s.nonRegulationWins}</td><td>${s.nonRegulationLosses}</td><td>${s.losses}</td>
          <td>${s.goalsFor}</td><td>${s.goalsAgainst}</td><td>${esc(s.streak)}</td>
        </tr>`).join("")}
      </tbody>
    </table>`).join("");

  const empty = '<p class="empty">Nothing yet. The worker fills this in on its first run.</p>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(opts.title)}</title>
<style>
  :root { color-scheme: light dark; --ink: #14263a; --bg: #f4f7f9; --card: #fff; --line: #cbd6de; --accent: #0b6e7a; }
  @media (prefers-color-scheme: dark) { :root { --ink: #e3ecf3; --bg: #0e1a26; --card: #182a3b; --line: #2b4055; --accent: #58c7d3; } }
  body { margin: 0 auto; max-width: 60rem; padding: 1rem; font: 1rem/1.5 system-ui, sans-serif; color: var(--ink); background: var(--bg); }
  h1 { margin: 0.5rem 0 0; } h2 { margin-top: 2rem; } h3 { margin: 1rem 0.75rem 0.5rem; }
  .wrap { overflow-x: auto; background: var(--card); border: 1px solid var(--line); border-radius: 8px; }
  table { border-collapse: collapse; width: 100%; font-size: 0.9rem; }
  th, td { text-align: left; padding: 0.5rem 0.75rem; border-bottom: 1px solid var(--line); white-space: nowrap; }
  .mine { color: var(--accent); font-weight: 700; }
  .empty, footer { color: color-mix(in srgb, var(--ink) 65%, transparent); font-size: 0.9rem; }
</style>
</head>
<body>
<h1>${esc(opts.title)}</h1>
<h2>Recent finals</h2>
${finals ? `<div class="wrap"><table><tbody>${finals}</tbody></table></div>` : empty}
<h2>Coming up</h2>
${upcoming ? `<div class="wrap"><table><tbody>${upcoming}</tbody></table></div>` : empty}
<h2>Standings</h2>
${standings ? `<div class="wrap">${standings}</div>` : empty}
<footer><p>Times are Pacific. Data as JSON: <a href="/api/games">/api/games</a>, <a href="/api/standings">/api/standings</a>.</p></footer>
</body>
</html>`;
}

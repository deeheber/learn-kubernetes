export type GameStatus = "scheduled" | "live" | "final";
export type GameType = "preseason" | "regular" | "playoff";

export interface Game {
  league: string;
  gameId: string;
  seasonId: string;
  gameType: GameType;
  startsAt: Date;
  status: GameStatus;
  statusDetail: string;
  homeCode: string;
  homeName: string;
  homeGoals: number;
  awayCode: string;
  awayName: string;
  awayGoals: number;
  venue: string;
}

export interface Standing {
  league: string;
  seasonId: string;
  teamCode: string;
  teamName: string;
  conference: string;
  conferenceRank: number;
  overallRank: number;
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

/** One league's data source. Adding a league means adding one of these and one ConfigMap. */
export interface LeagueFetcher {
  fetchGames(opts: { daysBack: number; daysAhead: number }): Promise<Game[]>;
  fetchStandings(): Promise<Standing[]>;
}

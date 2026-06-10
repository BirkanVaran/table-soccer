export type Phase = 'setup' | 'league' | 'playoffs' | 'finished';

export interface Player {
  id: string;
  name: string;
  joinedAt: number;
  gamesPlayed: number;
  totalScore: number;
}

export interface LeagueGame {
  id: string;
  teamA: [string, string];
  teamB: [string, string];
  scoreA: number;
  scoreB: number;
  createdAt: number;
}

export interface PlayoffMatch {
  id: string;
  round: number;
  matchIndex: number;
  teamA: [string, string];
  teamB: [string, string];
  scoreA: number | null;
  scoreB: number | null;
  winner: 'A' | 'B' | null;
}

export interface FinalRanking {
  playerId: string;
  rank: number;
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Player, LeagueGame, PlayoffMatch, Phase, FinalRanking } from './types';

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface PendingGame {
  teamA: [string, string];
  teamB: [string, string];
}

interface TournamentState {
  phase: Phase;
  players: Player[];
  leagueGames: LeagueGame[];
  pendingGame: PendingGame | null;
  playoffRounds: PlayoffMatch[][];
  finalRanking: FinalRanking[];
  playoffSize: number;

  // Setup
  addPlayer: (name: string) => void;
  removePlayer: (id: string) => void;
  startLeague: () => void;

  // League
  proposePendingGame: () => void;
  reshufflePendingGame: () => void;
  submitLeagueResult: (scoreA: number, scoreB: number) => void;
  startPlayoffs: (size: number) => void;

  // Playoffs
  submitPlayoffResult: (round: number, matchIndex: number, scoreA: number, scoreB: number) => void;

  // Reset
  resetTournament: () => void;
}

function sortedStandings(players: Player[]): Player[] {
  return [...players].sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (a.gamesPlayed !== b.gamesPlayed) return a.gamesPlayed - b.gamesPlayed;
    return a.name.localeCompare(b.name);
  });
}

function proposeFourPlayers(players: Player[]): [string, string, string, string] | null {
  if (players.length < 4) return null;
  const sorted = [...players].sort((a, b) => {
    if (a.gamesPlayed !== b.gamesPlayed) return a.gamesPlayed - b.gamesPlayed;
    return Math.random() - 0.5;
  });
  const pool = sorted.slice(0, 4);
  const shuffled = shuffle(pool);
  return [shuffled[0].id, shuffled[1].id, shuffled[2].id, shuffled[3].id];
}

function splitIntoPair(four: [string, string, string, string]): PendingGame {
  const s = shuffle([...four]);
  return { teamA: [s[0], s[1]], teamB: [s[2], s[3]] };
}

function generateFirstRound(seeded: Player[]): PlayoffMatch[] {
  // seeded[0] is #1 seed. Pair adjacent seeds: [0,1] vs [n-2,n-1], [2,3] vs [n-4,n-3], etc.
  const n = seeded.length;
  const matches: PlayoffMatch[] = [];
  for (let i = 0; i < n / 4; i++) {
    const a0 = seeded[2 * i];
    const a1 = seeded[2 * i + 1];
    const b0 = seeded[n - 2 * i - 2];
    const b1 = seeded[n - 2 * i - 1];
    matches.push({
      id: uid(),
      round: 0,
      matchIndex: i,
      teamA: [a0.id, a1.id],
      teamB: [b0.id, b1.id],
      scoreA: null,
      scoreB: null,
      winner: null,
    });
  }
  return matches;
}

function buildNextRound(currentRound: PlayoffMatch[], roundNumber: number): PlayoffMatch[] {
  // Winners of matches 0,1 → next match 0; winners of 2,3 → next match 1; etc.
  // Re-pairing: W1a & W2a vs W1b & W2b
  const matches: PlayoffMatch[] = [];
  for (let i = 0; i < currentRound.length; i += 2) {
    const m1 = currentRound[i];
    const m2 = currentRound[i + 1];
    if (!m1 || !m2) break;
    const w1 = m1.winner === 'A' ? m1.teamA : m1.teamB;
    const w2 = m2.winner === 'A' ? m2.teamA : m2.teamB;
    // Re-pair: (w1[0] & w2[0]) vs (w1[1] & w2[1])
    matches.push({
      id: uid(),
      round: roundNumber,
      matchIndex: i / 2,
      teamA: [w1[0], w2[0]],
      teamB: [w1[1], w2[1]],
      scoreA: null,
      scoreB: null,
      winner: null,
    });
  }
  return matches;
}

function computeFinalRanking(
  players: Player[],
  playoffRounds: PlayoffMatch[][]
): FinalRanking[] {
  if (playoffRounds.length === 0) return [];

  const lastRound = playoffRounds[playoffRounds.length - 1];
  const finalMatch = lastRound[0];
  if (!finalMatch || finalMatch.winner === null) return [];

  const champions = finalMatch.winner === 'A' ? finalMatch.teamA : finalMatch.teamB;
  const runnersUp = finalMatch.winner === 'A' ? finalMatch.teamB : finalMatch.teamA;

  const ranking: FinalRanking[] = [];
  champions.forEach(id => ranking.push({ playerId: id, rank: 1 }));
  runnersUp.forEach(id => ranking.push({ playerId: id, rank: 2 }));

  // Eliminated players by round (later round = higher rank = smaller number)
  // Collect all eliminated players per round
  type EliminatedEntry = { playerId: string; eliminatedRound: number; leagueScore: number };
  const eliminated: EliminatedEntry[] = [];

  const advancedIds = new Set([...champions, ...runnersUp]);

  for (let r = 0; r < playoffRounds.length; r++) {
    for (const match of playoffRounds[r]) {
      if (match.winner !== null) {
        const losers = match.winner === 'A' ? match.teamB : match.teamA;
        losers.forEach(id => {
          if (!advancedIds.has(id)) {
            const p = players.find(pl => pl.id === id);
            eliminated.push({ playerId: id, eliminatedRound: r, leagueScore: p?.totalScore ?? 0 });
            advancedIds.add(id);
          }
        });
      }
    }
  }

  // Sort: later rounds first, then by leagueScore desc
  eliminated.sort((a, b) => {
    if (b.eliminatedRound !== a.eliminatedRound) return b.eliminatedRound - a.eliminatedRound;
    return b.leagueScore - a.leagueScore;
  });

  let nextRank = 3;
  let i = 0;
  while (i < eliminated.length) {
    // Group same-round eliminations together
    const sameRound = eliminated.filter(e => e.eliminatedRound === eliminated[i].eliminatedRound);
    sameRound.forEach(e => ranking.push({ playerId: e.playerId, rank: nextRank }));
    nextRank += sameRound.length;
    i += sameRound.length;
  }

  return ranking;
}

const initialState = {
  phase: 'setup' as Phase,
  players: [] as Player[],
  leagueGames: [] as LeagueGame[],
  pendingGame: null as PendingGame | null,
  playoffRounds: [] as PlayoffMatch[][],
  finalRanking: [] as FinalRanking[],
  playoffSize: 4,
};

export const useStore = create<TournamentState>()(
  persist(
    (set, get) => ({
      ...initialState,

      addPlayer(name: string) {
        const trimmed = name.trim();
        if (!trimmed) return;
        const player: Player = {
          id: uid(),
          name: trimmed,
          joinedAt: Date.now(),
          gamesPlayed: 0,
          totalScore: 0,
        };
        set(s => ({ players: [...s.players, player] }));
      },

      removePlayer(id: string) {
        set(s => ({ players: s.players.filter(p => p.id !== id) }));
      },

      startLeague() {
        if (get().players.length < 4) return;
        set({ phase: 'league' });
        get().proposePendingGame();
      },

      proposePendingGame() {
        const { players } = get();
        const four = proposeFourPlayers(players);
        if (!four) { set({ pendingGame: null }); return; }
        set({ pendingGame: splitIntoPair(four) });
      },

      reshufflePendingGame() {
        const { players } = get();
        const four = proposeFourPlayers(players);
        if (!four) return;
        set({ pendingGame: splitIntoPair(four) });
      },

      submitLeagueResult(scoreA: number, scoreB: number) {
        const { pendingGame, players } = get();
        if (!pendingGame) return;
        const game: LeagueGame = {
          id: uid(),
          teamA: pendingGame.teamA,
          teamB: pendingGame.teamB,
          scoreA,
          scoreB,
          createdAt: Date.now(),
        };
        const isAWin = scoreA > scoreB;
        const diff = Math.abs(scoreA - scoreB);
        const updatedPlayers = players.map(p => {
          const inA = pendingGame.teamA.includes(p.id);
          const inB = pendingGame.teamB.includes(p.id);
          if (!inA && !inB) return p;
          const won = (inA && isAWin) || (inB && !isAWin);
          return {
            ...p,
            gamesPlayed: p.gamesPlayed + 1,
            totalScore: p.totalScore + (won ? diff : -diff),
          };
        });
        set(s => ({
          leagueGames: [...s.leagueGames, game],
          players: updatedPlayers,
          pendingGame: null,
        }));
        get().proposePendingGame();
      },

      startPlayoffs(size: number) {
        const { players } = get();
        const seeded = sortedStandings(players).slice(0, size);
        const round0 = generateFirstRound(seeded);
        set({ phase: 'playoffs', playoffRounds: [round0], playoffSize: size });
      },

      submitPlayoffResult(round: number, matchIndex: number, scoreA: number, scoreB: number) {
        const state = get();
        const rounds = state.playoffRounds.map(r => [...r]);
        const match = rounds[round][matchIndex];
        if (!match) return;
        match.scoreA = scoreA;
        match.scoreB = scoreB;
        match.winner = scoreA > scoreB ? 'A' : 'B';

        const currentRound = rounds[round];
        const allDone = currentRound.every(m => m.winner !== null);

        if (allDone && currentRound.length > 1) {
          const nextRound = buildNextRound(currentRound, round + 1);
          rounds.push(nextRound);
          set({ playoffRounds: rounds });
        } else if (allDone && currentRound.length === 1) {
          // Final done
          const ranking = computeFinalRanking(state.players, rounds);
          set({ playoffRounds: rounds, phase: 'finished', finalRanking: ranking });
        } else {
          set({ playoffRounds: rounds });
        }
      },

      resetTournament() {
        set(initialState);
      },
    }),
    { name: 'foosball-tournament' }
  )
);

export { sortedStandings };

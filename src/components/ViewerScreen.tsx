import { sortedStandings } from '../store';
import { decodeSnapshot } from '../utils/snapshot';
import type { Player, PlayoffMatch, Phase } from '../types';

interface SnapshotState {
  phase: Phase;
  players: Player[];
  leagueGames: unknown[];
  playoffRounds: PlayoffMatch[][];
  finalRanking: unknown[];
  pendingGame: { teamA: [string, string]; teamB: [string, string] } | null;
}

function parseSnapshot(): SnapshotState | null {
  const hash = window.location.hash.slice(1);
  if (!hash) return null;
  const data = decodeSnapshot(hash);
  if (!data || typeof data !== 'object') return null;
  return data as SnapshotState;
}

export function ViewerScreen() {
  const snap = parseSnapshot();

  if (!snap) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">⚽</div>
          <p className="text-white/50">No tournament data found.</p>
          <p className="text-white/30 text-sm mt-2">Scan the QR code from the tournament screen.</p>
        </div>
      </div>
    );
  }

  const { phase, players, playoffRounds, pendingGame } = snap;
  const sorted = sortedStandings(players);
  const getName = (id: string) => players.find(p => p.id === id)?.name ?? id;

  return (
    <div className="max-w-sm mx-auto p-4 space-y-4">
      <div className="text-center">
        <h1 className="text-xl font-bold text-yellow-400">⚽ Live View</h1>
        <p className="text-white/40 text-xs mt-1">Phase: {phase} · Re-scan to refresh</p>
      </div>

      <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
        <div className="px-4 py-2 bg-white/5 border-b border-white/10">
          <h3 className="font-bold text-white text-sm">Standings</h3>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-white/40 text-xs border-b border-white/10">
              <th className="px-3 py-1 text-left">#</th>
              <th className="px-3 py-1 text-left">Player</th>
              <th className="px-3 py-1 text-center">G</th>
              <th className="px-3 py-1 text-center">Score</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((p, i) => (
              <tr key={p.id} className="border-b border-white/5">
                <td className="px-3 py-1 text-white/40 font-mono text-xs">{i + 1}</td>
                <td className="px-3 py-1 text-white text-sm">{p.name}</td>
                <td className="px-3 py-1 text-center text-white/60 text-xs">{p.gamesPlayed}</td>
                <td className={`px-3 py-1 text-center font-bold font-mono text-xs ${
                  p.totalScore > 0 ? 'text-green-400' : p.totalScore < 0 ? 'text-red-400' : 'text-white/40'
                }`}>
                  {p.totalScore > 0 ? '+' : ''}{p.totalScore}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {phase === 'league' && pendingGame && (
        <div className="bg-green-900/30 rounded-2xl border border-green-500/30 p-4">
          <h3 className="font-bold text-green-300 text-sm mb-3">Next Up</h3>
          <div className="grid grid-cols-3 items-center gap-2 text-sm">
            <div className="text-center">
              <div className="text-white font-bold">{getName(pendingGame.teamA[0])}</div>
              <div className="text-white/40 text-xs">&</div>
              <div className="text-white font-bold">{getName(pendingGame.teamA[1])}</div>
            </div>
            <div className="text-center text-yellow-400 font-bold">vs</div>
            <div className="text-center">
              <div className="text-white font-bold">{getName(pendingGame.teamB[0])}</div>
              <div className="text-white/40 text-xs">&</div>
              <div className="text-white font-bold">{getName(pendingGame.teamB[1])}</div>
            </div>
          </div>
        </div>
      )}

      {phase === 'playoffs' && playoffRounds.length > 0 && (
        <div className="bg-white/5 rounded-2xl border border-white/10 p-4">
          <h3 className="font-bold text-white text-sm mb-3">Playoffs Bracket</h3>
          {playoffRounds.map((round, ri) => (
            <div key={ri} className="mb-3">
              <p className="text-yellow-400/70 text-xs font-bold uppercase mb-1">Round {ri + 1}</p>
              {round.map(m => (
                <div key={m.id} className="text-xs text-white/70 mb-1">
                  {getName(m.teamA[0])} & {getName(m.teamA[1])} vs {getName(m.teamB[0])} & {getName(m.teamB[1])}
                  {m.winner && <span className="ml-1 text-yellow-400">({m.scoreA}–{m.scoreB})</span>}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

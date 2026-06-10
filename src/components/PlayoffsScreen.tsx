import { useState } from 'react';
import { useStore } from '../store';
import { useT } from '../i18n';
import type { PlayoffMatch } from '../types';

// ── Match card (active or completed) ─────────────────────────────────────────

interface MatchCardProps {
  match: PlayoffMatch;
  players: { id: string; name: string }[];
  onResult: (scoreA: number, scoreB: number) => void;
}

function MatchCard({ match, players, onResult }: MatchCardProps) {
  const { t } = useT();
  const [scoreA, setScoreA] = useState('');
  const [scoreB, setScoreB] = useState('');
  const [error, setError] = useState('');

  const getName = (id: string) => players.find(p => p.id === id)?.name ?? id;
  const isDone = match.winner !== null;

  function handleSubmit() {
    const a = parseInt(scoreA);
    const b = parseInt(scoreB);
    if (isNaN(a) || isNaN(b) || a < 0 || b < 0) {
      setError(`${t('invalidScore')} 7`);
      return;
    }
    if (!((a === 7 && b < 7) || (b === 7 && a < 7))) {
      setError(`${t('invalidScore')} 7`);
      return;
    }
    setError('');
    onResult(a, b);
  }

  const winnerTeam = match.winner === 'A' ? match.teamA : match.winner === 'B' ? match.teamB : null;

  return (
    <div className={`rounded-xl border p-4 transition ${
      isDone ? 'border-white/10 bg-white/5 opacity-75' : 'border-green-500/40 bg-green-900/20'
    }`}>
      {/* Team A */}
      <div className={`mb-2 ${isDone && match.winner === 'B' ? 'opacity-40' : ''}`}>
        <div className="flex items-center justify-between">
          <div className="text-sm leading-tight">
            <span className={`font-bold ${!isDone ? 'text-white' : match.winner === 'A' ? 'text-yellow-400' : 'text-white/50'}`}>
              {getName(match.teamA[0])}
            </span>
            <span className="text-white/30 mx-1">&</span>
            <span className={`font-bold ${!isDone ? 'text-white' : match.winner === 'A' ? 'text-yellow-400' : 'text-white/50'}`}>
              {getName(match.teamA[1])}
            </span>
          </div>
          {isDone && (
            <span className={`text-lg font-bold font-mono ml-2 ${match.winner === 'A' ? 'text-yellow-400' : 'text-white/40'}`}>
              {match.scoreA}
            </span>
          )}
        </div>
      </div>

      <div className="text-white/20 text-xs text-center my-1">vs</div>

      {/* Team B */}
      <div className={`mb-3 ${isDone && match.winner === 'A' ? 'opacity-40' : ''}`}>
        <div className="flex items-center justify-between">
          <div className="text-sm leading-tight">
            <span className={`font-bold ${!isDone ? 'text-white' : match.winner === 'B' ? 'text-yellow-400' : 'text-white/50'}`}>
              {getName(match.teamB[0])}
            </span>
            <span className="text-white/30 mx-1">&</span>
            <span className={`font-bold ${!isDone ? 'text-white' : match.winner === 'B' ? 'text-yellow-400' : 'text-white/50'}`}>
              {getName(match.teamB[1])}
            </span>
          </div>
          {isDone && (
            <span className={`text-lg font-bold font-mono ml-2 ${match.winner === 'B' ? 'text-yellow-400' : 'text-white/40'}`}>
              {match.scoreB}
            </span>
          )}
        </div>
      </div>

      {!isDone && (
        <div className="border-t border-white/10 pt-3 space-y-2">
          <div className="grid grid-cols-3 gap-2 items-center">
            <input
              type="number"
              min={0}
              max={7}
              value={scoreA}
              onChange={e => setScoreA(e.target.value)}
              placeholder="0"
              className="bg-white/10 border border-white/20 rounded px-2 py-1 text-white text-center font-bold focus:outline-none focus:border-green-400"
            />
            <div className="text-center text-white/30">—</div>
            <input
              type="number"
              min={0}
              max={7}
              value={scoreB}
              onChange={e => setScoreB(e.target.value)}
              placeholder="0"
              className="bg-white/10 border border-white/20 rounded px-2 py-1 text-white text-center font-bold focus:outline-none focus:border-green-400"
            />
          </div>
          {error && <p className="text-red-400 text-xs text-center">{error}</p>}
          <button
            onClick={handleSubmit}
            className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-1.5 rounded-lg text-sm transition"
          >
            {t('confirmResult')}
          </button>
        </div>
      )}

      {isDone && winnerTeam && (
        <div className="text-center">
          <span className="text-xs text-yellow-400/70">
            ✓ {getName(winnerTeam[0])} & {getName(winnerTeam[1])} {t('advanced')}
          </span>
        </div>
      )}
    </div>
  );
}

// ── Placeholder card (future round not yet reached) ───────────────────────────

function PlaceholderCard({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/3 p-4 opacity-40">
      <div className="text-center py-2">
        <div className="text-white/50 text-sm font-bold mb-1">{label}</div>
        <div className="text-white/25 text-xs">Waiting for results…</div>
      </div>
    </div>
  );
}

// ── Round column label ────────────────────────────────────────────────────────

function RoundLabel({ label }: { label: string }) {
  return (
    <div className="text-center mb-2">
      <span className="text-xs font-bold uppercase tracking-wider text-yellow-400/70 bg-yellow-400/10 px-3 py-1 rounded-full">
        {label}
      </span>
    </div>
  );
}

// ── Helper: get match or null safely ─────────────────────────────────────────

function useMatch(rounds: PlayoffMatch[][], round: number, matchIndex: number): PlayoffMatch | null {
  if (round >= rounds.length) return null;
  return rounds[round][matchIndex] ?? null;
}

// ── Bracket layouts ───────────────────────────────────────────────────────────

interface BracketProps {
  rounds: PlayoffMatch[][];
  players: { id: string; name: string }[];
  onResult: (round: number, matchIndex: number, a: number, b: number) => void;
}

function Bracket4({ rounds, players, onResult }: BracketProps) {
  const { t } = useT();
  const final = useMatch(rounds, 0, 0);
  return (
    <div className="flex justify-center">
      <div className="w-72">
        <RoundLabel label={t('final')} />
        {final
          ? <MatchCard match={final} players={players} onResult={(a, b) => onResult(0, 0, a, b)} />
          : <PlaceholderCard label={t('final')} />}
      </div>
    </div>
  );
}

function Bracket8({ rounds, players, onResult }: BracketProps) {
  const { t } = useT();
  const qf0   = useMatch(rounds, 0, 0);
  const qf1   = useMatch(rounds, 0, 1);
  const final = useMatch(rounds, 1, 0);

  return (
    <div className="grid grid-cols-3 gap-6 items-center max-w-3xl mx-auto">
      {/* Left QF */}
      <div>
        <RoundLabel label={t('quarterfinal')} />
        {qf0
          ? <MatchCard match={qf0} players={players} onResult={(a, b) => onResult(0, 0, a, b)} />
          : <PlaceholderCard label="QF 1" />}
      </div>

      {/* Center Final */}
      <div>
        <RoundLabel label={t('final')} />
        {final
          ? <MatchCard match={final} players={players} onResult={(a, b) => onResult(1, 0, a, b)} />
          : <PlaceholderCard label={t('final')} />}
      </div>

      {/* Right QF */}
      <div>
        <RoundLabel label={t('quarterfinal')} />
        {qf1
          ? <MatchCard match={qf1} players={players} onResult={(a, b) => onResult(0, 1, a, b)} />
          : <PlaceholderCard label="QF 2" />}
      </div>
    </div>
  );
}

function Bracket16({ rounds, players, onResult }: BracketProps) {
  const { t } = useT();
  const qf0   = useMatch(rounds, 0, 0);
  const qf1   = useMatch(rounds, 0, 1);
  const qf2   = useMatch(rounds, 0, 2);
  const qf3   = useMatch(rounds, 0, 3);
  const sf0   = useMatch(rounds, 1, 0);
  const sf1   = useMatch(rounds, 1, 1);
  const final = useMatch(rounds, 2, 0);

  return (
    <div className="grid grid-cols-5 gap-4 items-center">
      {/* Far-left: QF 1 & 2 */}
      <div className="flex flex-col gap-4">
        <RoundLabel label={t('quarterfinal')} />
        {qf0
          ? <MatchCard match={qf0} players={players} onResult={(a, b) => onResult(0, 0, a, b)} />
          : <PlaceholderCard label="QF 1" />}
        {qf1
          ? <MatchCard match={qf1} players={players} onResult={(a, b) => onResult(0, 1, a, b)} />
          : <PlaceholderCard label="QF 2" />}
      </div>

      {/* Left-center: SF 1 */}
      <div className="flex flex-col justify-center">
        <RoundLabel label={t('semifinal')} />
        {sf0
          ? <MatchCard match={sf0} players={players} onResult={(a, b) => onResult(1, 0, a, b)} />
          : <PlaceholderCard label={t('semifinal')} />}
      </div>

      {/* Center: Final */}
      <div className="flex flex-col justify-center">
        <RoundLabel label={t('final')} />
        {final
          ? <MatchCard match={final} players={players} onResult={(a, b) => onResult(2, 0, a, b)} />
          : <PlaceholderCard label={t('final')} />}
      </div>

      {/* Right-center: SF 2 */}
      <div className="flex flex-col justify-center">
        <RoundLabel label={t('semifinal')} />
        {sf1
          ? <MatchCard match={sf1} players={players} onResult={(a, b) => onResult(1, 1, a, b)} />
          : <PlaceholderCard label={t('semifinal')} />}
      </div>

      {/* Far-right: QF 3 & 4 */}
      <div className="flex flex-col gap-4">
        <RoundLabel label={t('quarterfinal')} />
        {qf2
          ? <MatchCard match={qf2} players={players} onResult={(a, b) => onResult(0, 2, a, b)} />
          : <PlaceholderCard label="QF 3" />}
        {qf3
          ? <MatchCard match={qf3} players={players} onResult={(a, b) => onResult(0, 3, a, b)} />
          : <PlaceholderCard label="QF 4" />}
      </div>
    </div>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────

export function PlayoffsScreen() {
  const { t } = useT();
  const players = useStore(s => s.players);
  const playoffRounds = useStore(s => s.playoffRounds);
  const playoffSize = useStore(s => s.playoffSize);
  const submitPlayoffResult = useStore(s => s.submitPlayoffResult);

  const bracketProps: BracketProps = {
    rounds: playoffRounds,
    players,
    onResult: (round, matchIndex, a, b) => submitPlayoffResult(round, matchIndex, a, b),
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-2 animate-slideUp">
      <h2 className="text-xl font-bold text-white mb-6">🏆 {t('playoffsTitle')}</h2>
      <div className="overflow-x-auto pb-4">
        {playoffSize <= 4  && <Bracket4  {...bracketProps} />}
        {playoffSize === 8  && <Bracket8  {...bracketProps} />}
        {playoffSize >= 16 && <Bracket16 {...bracketProps} />}
      </div>
    </div>
  );
}

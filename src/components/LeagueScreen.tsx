import { useState } from 'react';
import { useStore } from '../store';
import { useT } from '../i18n';
import { StandingsTable } from './StandingsTable';
import { SoccerBall } from './PitchBackground';

function AddPlayerMid() {
  const { t } = useT();
  const addPlayer = useStore(s => s.addPlayer);
  const [name, setName] = useState('');
  const [open, setOpen] = useState(false);

  function handleAdd() {
    const trimmed = name.trim();
    if (!trimmed) return;
    addPlayer(trimmed);
    setName('');
    setOpen(false);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="text-xs border border-white/20 hover:border-yellow-400/50 text-white/50 hover:text-yellow-400 px-3 py-1 rounded-lg transition"
      >
        + {t('addPlayerMid')}
      </button>
    );
  }

  return (
    <div className="flex gap-2">
      <input
        autoFocus
        value={name}
        onChange={e => setName(e.target.value)}
        onKeyDown={e => e.key === 'Enter' ? handleAdd() : e.key === 'Escape' && setOpen(false)}
        placeholder={t('playerName')}
        className="flex-1 bg-white/10 border border-white/20 rounded px-2 py-1 text-sm text-white placeholder-white/40 focus:outline-none focus:border-yellow-400"
      />
      <button onClick={handleAdd} className="text-xs bg-yellow-500 text-black font-bold px-3 py-1 rounded transition hover:bg-yellow-400">
        {t('addPlayer')}
      </button>
      <button onClick={() => setOpen(false)} className="text-xs text-white/40 px-2">✕</button>
    </div>
  );
}

function PendingGameCard() {
  const { t } = useT();
  const { players, pendingGame, reshufflePendingGame, submitLeagueResult, proposePendingGame } = useStore();
  const [scoreA, setScoreA] = useState('');
  const [scoreB, setScoreB] = useState('');
  const [entering, setEntering] = useState(false);
  const [error, setError] = useState('');

  if (!pendingGame) {
    return (
      <div className="bg-white/5 rounded-2xl border border-white/10 p-6 text-center">
        <p className="text-white/50 text-sm mb-3">{t('needFourForMatch')}</p>
        <button onClick={proposePendingGame} className="text-sm text-yellow-400 hover:text-yellow-300">
          Try again
        </button>
      </div>
    );
  }

  const getName = (id: string) => players.find(p => p.id === id)?.name ?? id;

  function handleSubmit() {
    const a = parseInt(scoreA);
    const b = parseInt(scoreB);
    if (isNaN(a) || isNaN(b) || a < 0 || b < 0 || a > 5 || b > 5) {
      setError(`${t('invalidScore')} 5`);
      return;
    }
    if (!((a === 5 && b < 5) || (b === 5 && a < 5))) {
      setError(`${t('invalidScore')} 5`);
      return;
    }
    setError('');
    submitLeagueResult(a, b);
    setScoreA('');
    setScoreB('');
    setEntering(false);
  }

  return (
    <div className="bg-gradient-to-br from-green-900/40 to-green-800/20 rounded-2xl border border-green-500/30 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-green-300 flex items-center gap-2">
          <SoccerBall size={18} />
          {entering ? t('enterResult') : t('proposedMatch')}
        </h3>
        {!entering && (
          <button
            onClick={reshufflePendingGame}
            className="text-xs text-white/60 hover:text-white border border-white/20 hover:border-white/40 px-2 py-1 rounded transition"
          >
            🔀 {t('shuffle')}
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 items-center gap-3 mb-4">
        <div className="text-center">
          <div className="text-white font-bold">{getName(pendingGame.teamA[0])}</div>
          <div className="text-white/50 text-sm">&</div>
          <div className="text-white font-bold">{getName(pendingGame.teamA[1])}</div>
        </div>
        <div className="text-center text-yellow-400 font-bold text-lg">{t('vs')}</div>
        <div className="text-center">
          <div className="text-white font-bold">{getName(pendingGame.teamB[0])}</div>
          <div className="text-white/50 text-sm">&</div>
          <div className="text-white font-bold">{getName(pendingGame.teamB[1])}</div>
        </div>
      </div>

      {!entering ? (
        <button
          onClick={() => setEntering(true)}
          className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-2 rounded-xl transition"
        >
          {t('confirmStart')}
        </button>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-3 items-center gap-3">
            <input
              type="number"
              min={0}
              max={5}
              value={scoreA}
              onChange={e => setScoreA(e.target.value)}
              placeholder="0"
              className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-center text-xl font-bold focus:outline-none focus:border-green-400 w-full"
            />
            <div className="text-center text-white/50 font-bold">—</div>
            <input
              type="number"
              min={0}
              max={5}
              value={scoreB}
              onChange={e => setScoreB(e.target.value)}
              placeholder="0"
              className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-center text-xl font-bold focus:outline-none focus:border-green-400 w-full"
            />
          </div>
          {error && <p className="text-red-400 text-xs text-center">{error}</p>}
          <div className="flex gap-2">
            <button
              onClick={() => setEntering(false)}
              className="flex-1 bg-white/10 hover:bg-white/20 text-white py-2 rounded-xl transition text-sm"
            >
              {t('cancel')}
            </button>
            <button
              onClick={handleSubmit}
              className="flex-2 flex-grow bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-2 rounded-xl transition"
            >
              {t('submitResult')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function StartPlayoffsPanel() {
  const { t } = useT();
  const players = useStore(s => s.players);
  const startPlayoffs = useStore(s => s.startPlayoffs);
  const [selected, setSelected] = useState<number | null>(null);
  const [confirming, setConfirming] = useState(false);

  const validSizes = [8, 16, 32].filter(n => n <= players.length);

  if (validSizes.length === 0) {
    return (
      <div className="bg-white/5 rounded-2xl border border-yellow-500/20 p-5">
        <h3 className="font-bold text-yellow-400/60 mb-2">🏆 {t('startPlayoffs')}</h3>
        <p className="text-white/40 text-sm">Need at least 8 players to start playoffs.</p>
      </div>
    );
  }

  function handleConfirm() {
    if (!selected) return;
    startPlayoffs(selected);
  }

  return (
    <div className="bg-white/5 rounded-2xl border border-yellow-500/30 p-5">
      <h3 className="font-bold text-yellow-400 mb-3">🏆 {t('startPlayoffs')}</h3>
      <p className="text-white/60 text-sm mb-3">{t('advancingPlayers')}</p>
      <div className="flex flex-wrap gap-2 mb-4">
        {validSizes.map(n => (
          <button
            key={n}
            onClick={() => setSelected(n)}
            className={`px-4 py-2 rounded-lg font-bold transition ${
              selected === n
                ? 'bg-yellow-500 text-black'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            Top {n}
          </button>
        ))}
      </div>
      {!confirming ? (
        <button
          onClick={() => selected && setConfirming(true)}
          disabled={!selected}
          className={`w-full py-2 rounded-xl font-bold transition ${
            selected
              ? 'bg-yellow-500 hover:bg-yellow-400 text-black'
              : 'bg-white/10 text-white/30 cursor-not-allowed'
          }`}
        >
          {t('startPlayoffs')}
        </button>
      ) : (
        <div className="space-y-2">
          <p className="text-white/70 text-sm text-center">{t('confirmPlayoffs')}</p>
          <div className="flex gap-2">
            <button onClick={() => setConfirming(false)} className="flex-1 bg-white/10 text-white py-2 rounded-xl text-sm">
              {t('cancel')}
            </button>
            <button onClick={handleConfirm} className="flex-1 bg-yellow-500 text-black font-bold py-2 rounded-xl">
              {t('confirm')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function LeagueScreen() {
  const { t } = useT();
  const leagueGames = useStore(s => s.leagueGames);

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4 animate-slideUp">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">{t('leagueTitle')}</h2>
        <div className="flex items-center gap-3">
          <span className="text-white/40 text-sm">{leagueGames.length} games played</span>
          <AddPlayerMid />
        </div>
      </div>

      <PendingGameCard />
      <StandingsTable />
      <StartPlayoffsPanel />
    </div>
  );
}

import { useEffect } from 'react';
import { useStore } from '../store';
import { useT } from '../i18n';

const MEDAL = ['🥇', '🥈', '🥉'];

export function FinishedScreen() {
  const { t } = useT();
  const { players, finalRanking, resetTournament } = useStore();

  useEffect(() => {
    async function burst() {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mod = await import('canvas-confetti') as any;
      const fire: (opts: object) => void = mod.default ?? mod;
      const opts = { particleCount: 120, spread: 80, origin: { y: 0.5 } };
      fire(opts);
      setTimeout(() => fire(opts), 800);
      setTimeout(() => fire(opts), 1600);
    }
    burst();
  }, []);

  function handleNewTournament() {
    if (window.confirm(t('newTournamentConfirm'))) {
      resetTournament();
    }
  }

  const getName = (id: string) => players.find(p => p.id === id)?.name ?? id;

  const grouped: { rank: number; playerIds: string[] }[] = [];
  for (const entry of finalRanking) {
    const g = grouped.find(g => g.rank === entry.rank);
    if (g) g.playerIds.push(entry.playerId);
    else grouped.push({ rank: entry.rank, playerIds: [entry.playerId] });
  }
  grouped.sort((a, b) => a.rank - b.rank);

  const champions = grouped.find(g => g.rank === 1);

  return (
    <div className="max-w-lg mx-auto p-4 space-y-6 animate-slideUp">
      <div className="text-center py-4">
        <div className="text-5xl mb-2">🏆</div>
        <h2 className="text-2xl font-bold text-yellow-400">{t('finishedTitle')}</h2>
      </div>

      {champions && (
        <div className="animate-fadeInScale bg-gradient-to-br from-yellow-500/30 to-yellow-600/10 rounded-3xl border-2 border-yellow-400/50 p-6 text-center shadow-lg">
          <div className="text-3xl mb-2">🥇</div>
          <p className="text-yellow-400/70 text-sm uppercase tracking-wider mb-2">{t('champions')}</p>
          <div className="text-2xl font-bold text-white">
            {champions.playerIds.map(id => getName(id)).join(' & ')}
          </div>
        </div>
      )}

      <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
        <div className="px-4 py-3 border-b border-white/10 bg-white/5">
          <h3 className="font-bold text-white">{t('finalStandings')}</h3>
        </div>
        <div className="divide-y divide-white/5">
          {grouped.map(({ rank, playerIds }) => (
            <div
              key={rank}
              className={`flex items-center gap-3 px-4 py-3 ${rank === 1 ? 'bg-yellow-500/10' : ''}`}
            >
              <span className="text-2xl w-8 text-center">
                {rank <= 3 ? MEDAL[rank - 1] : `${rank}.`}
              </span>
              <div className="flex-1">
                {playerIds.map(id => (
                  <div key={id} className={`font-medium ${rank === 1 ? 'text-yellow-300' : rank === 2 ? 'text-slate-300' : 'text-white/80'}`}>
                    {getName(id)}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={handleNewTournament}
        className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl transition text-lg"
      >
        🔄 {t('newTournament')}
      </button>
    </div>
  );
}

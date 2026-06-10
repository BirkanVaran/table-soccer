import { useState } from 'react';
import { useStore } from '../store';
import { useT } from '../i18n';

export function SetupScreen() {
  const { t } = useT();
  const { players, addPlayer, removePlayer, startLeague } = useStore();
  const [name, setName] = useState('');

  function handleAdd() {
    const trimmed = name.trim();
    if (!trimmed) return;
    addPlayer(trimmed);
    setName('');
  }

  const canStart = players.length >= 4;

  return (
    <div className="max-w-lg mx-auto p-4 space-y-6 animate-slideUp">
      <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
        <h2 className="text-xl font-bold text-yellow-400 mb-4">{t('setupTitle')}</h2>

        <div className="flex gap-2 mb-6">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            placeholder={t('playerName')}
            className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-white/40 focus:outline-none focus:border-yellow-400"
          />
          <button
            onClick={handleAdd}
            className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-4 py-2 rounded-lg transition"
          >
            {t('addPlayer')}
          </button>
        </div>

        <div className="space-y-2">
          {players.length === 0 ? (
            <p className="text-white/40 text-sm text-center py-4">{t('noPlayers')}</p>
          ) : (
            players.map((p, i) => (
              <div
                key={p.id}
                className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2 border border-white/10"
              >
                <div className="flex items-center gap-2">
                  <span className="text-green-400 font-mono text-sm w-6">{i + 1}.</span>
                  <span className="text-white font-medium">{p.name}</span>
                </div>
                <button
                  onClick={() => removePlayer(p.id)}
                  className="text-red-400 hover:text-red-300 text-xs border border-red-400/30 hover:border-red-300/50 px-2 py-1 rounded transition"
                >
                  {t('removePlayer')}
                </button>
              </div>
            ))
          )}
        </div>

        <div className="mt-6">
          {!canStart && (
            <p className="text-white/50 text-sm text-center mb-3">{t('needMorePlayers')}</p>
          )}
          <button
            onClick={() => canStart && startLeague()}
            disabled={!canStart}
            className={`w-full py-3 rounded-xl font-bold text-lg transition ${
              canStart
                ? 'bg-green-600 hover:bg-green-500 text-white cursor-pointer'
                : 'bg-white/10 text-white/30 cursor-not-allowed'
            }`}
          >
            {t('startLeague')} {players.length >= 4 ? `(${players.length} players)` : ''}
          </button>
        </div>
      </div>
    </div>
  );
}

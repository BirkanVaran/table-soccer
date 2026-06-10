import { useStore, sortedStandings } from '../store';
import { useT } from '../i18n';

export function StandingsTable() {
  const { t } = useT();
  const players = useStore(s => s.players);
  const sorted = sortedStandings(players);

  return (
    <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
      <div className="px-4 py-3 border-b border-white/10 bg-white/5">
        <h3 className="font-bold text-white">{t('standings')}</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-white/50 border-b border-white/10">
              <th className="px-4 py-2 text-left w-10">{t('rank')}</th>
              <th className="px-4 py-2 text-left">{t('player')}</th>
              <th className="px-4 py-2 text-center">{t('gamesPlayed')}</th>
              <th className="px-4 py-2 text-center">{t('totalScore')}</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((p, i) => (
              <tr key={p.id} className="border-b border-white/5 hover:bg-white/5 transition">
                <td className="px-4 py-2 text-white/50 font-mono">{i + 1}</td>
                <td className="px-4 py-2 text-white font-medium">{p.name}</td>
                <td className="px-4 py-2 text-center text-white/70">{p.gamesPlayed}</td>
                <td className={`px-4 py-2 text-center font-bold font-mono ${
                  p.totalScore > 0 ? 'text-green-400' : p.totalScore < 0 ? 'text-red-400' : 'text-white/50'
                }`}>
                  {p.totalScore > 0 ? '+' : ''}{p.totalScore}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

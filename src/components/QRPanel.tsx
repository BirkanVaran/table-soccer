import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useStore } from '../store';
import { useT } from '../i18n';
import { encodeSnapshot } from '../utils/snapshot';

function buildViewerUrl(): string {
  const state = useStore.getState();
  const snapshot = {
    phase: state.phase,
    players: state.players,
    leagueGames: state.leagueGames,
    playoffRounds: state.playoffRounds,
    finalRanking: state.finalRanking,
    pendingGame: state.pendingGame,
  };
  const encoded = encodeSnapshot(snapshot);
  const base = window.location.origin + window.location.pathname;
  return `${base}?view=1#${encoded}`;
}

export function QRPanel() {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');

  useEffect(() => {
    setUrl(buildViewerUrl());
    const unsub = useStore.subscribe(() => setUrl(buildViewerUrl()));
    return unsub;
  }, []);

  return (
    <>
      <button
        onClick={() => setOpen(o => !o)}
        className="fixed bottom-4 right-4 z-50 bg-green-700 hover:bg-green-600 text-white text-xs font-bold px-3 py-2 rounded-xl shadow-lg transition flex items-center gap-1"
        title={t('qrTitle')}
      >
        📱 {t('qrToggle')}
      </button>

      {open && (
        <div className="fixed bottom-16 right-4 z-50 bg-gray-900 border border-white/20 rounded-2xl p-4 shadow-2xl animate-fadeInScale">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white text-xs font-bold">{t('qrTitle')}</span>
            <button onClick={() => setOpen(false)} className="text-white/40 hover:text-white text-lg leading-none">✕</button>
          </div>
          {url && (
            <div className="bg-white p-2 rounded-xl">
              <QRCodeSVG value={url} size={160} level="M" />
            </div>
          )}
          <p className="text-white/40 text-[10px] text-center mt-2 max-w-[160px]">{t('qrNote')}</p>
        </div>
      )}
    </>
  );
}

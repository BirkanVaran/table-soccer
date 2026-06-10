import { SoccerBall } from './PitchBackground';
import { useT, availableLanguages } from '../i18n';

export function Header() {
  const { t, lang, setLang } = useT();

  return (
    <header className="relative z-10 flex items-center justify-between px-4 py-3 bg-black/40 backdrop-blur border-b border-white/10">
      <div className="flex items-center gap-2">
        <SoccerBall size={28} />
        <div>
          <h1 className="text-lg font-bold text-yellow-400 leading-none">{t('appTitle')}</h1>
          <p className="text-xs text-green-400 opacity-80">{t('appSubtitle')}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <select
          value={lang}
          onChange={e => setLang(e.target.value as 'en')}
          className="bg-white/10 text-white text-xs border border-white/20 rounded px-2 py-1 focus:outline-none"
          aria-label={t('language')}
        >
          {availableLanguages.map(l => (
            <option key={l.code} value={l.code}>{l.label}</option>
          ))}
        </select>
      </div>
    </header>
  );
}

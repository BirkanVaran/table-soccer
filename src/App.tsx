import { useStore } from './store';
import { I18nProvider } from './i18n';
import { PitchBackground } from './components/PitchBackground';
import { Header } from './components/Header';
import { SetupScreen } from './components/SetupScreen';
import { LeagueScreen } from './components/LeagueScreen';
import { PlayoffsScreen } from './components/PlayoffsScreen';
import { FinishedScreen } from './components/FinishedScreen';
import { QRPanel } from './components/QRPanel';
import { ViewerScreen } from './components/ViewerScreen';
import './index.css';

function TournamentApp() {
  // Subscribe at this level so phase changes re-render immediately
  const phase = useStore(s => s.phase);

  return (
    <div className="relative min-h-screen">
      <PitchBackground />
      <div className="relative z-10 min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-6 overflow-x-hidden">
          {phase === 'setup'    && <SetupScreen />}
          {phase === 'league'   && <LeagueScreen />}
          {phase === 'playoffs' && <PlayoffsScreen />}
          {phase === 'finished' && <FinishedScreen />}
        </main>
      </div>
      <QRPanel />
    </div>
  );
}

function App() {
  const isViewer = new URLSearchParams(window.location.search).get('view') === '1';

  if (isViewer) {
    return (
      <I18nProvider>
        <div className="relative min-h-screen">
          <PitchBackground />
          <div className="relative z-10">
            <ViewerScreen />
          </div>
        </div>
      </I18nProvider>
    );
  }

  return (
    <I18nProvider>
      <TournamentApp />
    </I18nProvider>
  );
}

export default App;

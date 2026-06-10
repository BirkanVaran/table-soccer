import React, { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    appTitle: 'Table Soccer Tournament',
    appSubtitle: '2v2 Foosball Tournament Tracker',

    // Setup
    setupTitle: 'Player Setup',
    addPlayer: 'Add Player',
    playerName: 'Player name',
    startLeague: 'Start League',
    needMorePlayers: 'Need at least 4 players to start',
    removePlayer: 'Remove',
    players: 'Players',
    noPlayers: 'No players yet. Add some above!',

    // League
    leagueTitle: 'League Phase',
    nextGame: 'Next Game',
    proposedMatch: 'Proposed Match',
    shuffle: 'Shuffle Teams',
    confirmStart: 'Confirm & Start Game',
    enterResult: 'Enter Result',
    teamA: 'Team A',
    teamB: 'Team B',
    submitResult: 'Submit Result',
    standings: 'Standings',
    rank: 'Rank',
    player: 'Player',
    gamesPlayed: 'Games',
    totalScore: 'Score',
    startPlayoffs: 'Start Playoffs',
    advancingPlayers: 'Players advancing to playoffs',
    confirmPlayoffs: 'Confirm — league will close',
    needFourForMatch: 'Need at least 4 players to create a match.',
    vs: 'vs',
    addPlayerMid: 'Add Player',

    // Playoffs
    playoffsTitle: 'Playoffs',
    round: 'Round',
    final: 'Final',
    semifinal: 'Semifinal',
    quarterfinal: 'Quarterfinal',
    enterPlayoffResult: 'Enter Score',
    confirmResult: 'Confirm',
    eliminated: 'Eliminated',
    advanced: 'Advanced',
    champion: 'Champion',

    // Finished
    finishedTitle: 'Tournament Complete!',
    champions: 'Champions',
    finalStandings: 'Final Standings',
    newTournament: 'New Tournament',
    newTournamentConfirm: 'Start a new tournament? All current data will be cleared.',

    // QR
    qrTitle: 'Live View',
    qrNote: 'Snapshot at scan time — re-scan to refresh.',
    qrToggle: 'QR View',

    // Viewer
    viewerTitle: 'Live Standings',
    viewerUpcoming: 'Upcoming',
    viewerBracket: 'Bracket',
    viewerStandings: 'Standings',
    viewerNoData: 'No tournament data found.',

    // Misc
    language: 'Language',
    score: 'Score',
    invalidScore: 'Invalid score — exactly one side must equal',
    cancel: 'Cancel',
    confirm: 'Confirm',
  },
} as const;

type Lang = keyof typeof translations;
type Keys = keyof typeof translations['en'];

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: Keys) => string;
}

const I18nContext = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>('en');
  const t = (key: Keys): string => translations[lang][key] ?? key;
  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useT() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useT must be inside I18nProvider');
  return ctx;
}

export const availableLanguages: { code: Lang; label: string }[] = [
  { code: 'en', label: 'English' },
];

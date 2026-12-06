/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BackgroundVideo } from './components/BackgroundVideo';
import { MainMenu } from './components/MainMenu';
import { EpisodesView } from './components/EpisodesView';
import { CharacterSelectView } from './components/CharacterSelectView';
import { CharacterChatView } from './components/CharacterChatView';
import { CharacterCallModal } from './components/CharacterCallModal';
import { TikTokPromoHub } from './components/TikTokPromoHub';
import { SquadChatView } from './components/SquadChatView';
import { InterrogationView } from './components/InterrogationView';
import { CharacterQuizView } from './components/CharacterQuizView';
import { WhatsNewView } from './components/WhatsNewView';
import { ProfileView } from './components/ProfileView';
import { AchievementsView } from './components/AchievementsView';
import { LanguageProvider } from './context/LanguageContext';
import { SettingsProvider } from './context/SettingsContext';
import { AuthProvider } from './context/AuthContext';
import { SettingsModal } from './components/SettingsModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MobileBottomNav } from './components/MobileBottomNav';
import { VpnNoticeBanner } from './components/VpnNoticeBanner';
import { VoiceCommsLabView } from './components/VoiceCommsLabView';
import { CharacterInfo } from './types';

export type ScreenState =
  | 'menu'
  | 'characters'
  | 'episodes'
  | 'promo'
  | 'squad'
  | 'interrogation'
  | 'quiz'
  | 'whatsnew'
  | 'voicecomms'
  | 'profile'
  | 'achievements';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenState>('menu');
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterInfo | null>(null);
  const [activeCallCharacter, setActiveCallCharacter] = useState<CharacterInfo | null>(null);
  const [catalogInitialQuery, setCatalogInitialQuery] = useState('');
  const [catalogOnlyFavorites, setCatalogOnlyFavorites] = useState(false);

  const handleOpenCharacters = (query = '', onlyFavorites = false) => {
    setSelectedCharacter(null);
    setCatalogInitialQuery(query);
    setCatalogOnlyFavorites(onlyFavorites);
    setCurrentScreen('characters');
  };

  return (
    <ErrorBoundary>
      <LanguageProvider>
        <SettingsProvider>
          <AuthProvider>
            <BackgroundVideo>
              {/* Global VPN Requirement Notice Banner */}
              <VpnNoticeBanner />

              {currentScreen === 'menu' && (
                <MainMenu
                  onOpenCharacters={() => handleOpenCharacters('', false)}
                  onOpenEpisodes={() => setCurrentScreen('episodes')}
                  onOpenSquadChat={() => setCurrentScreen('squad')}
                  onOpenInterrogation={() => setCurrentScreen('interrogation')}
                  onOpenQuiz={() => setCurrentScreen('quiz')}
                  onOpenWhatsNew={() => setCurrentScreen('whatsnew')}
                  onOpenVoiceComms={() => setCurrentScreen('voicecomms')}
                  onOpenProfile={() => setCurrentScreen('profile')}
                  onOpenAchievements={() => setCurrentScreen('achievements')}
                  onSelectCharacter={(char) => {
                    setSelectedCharacter(char);
                    setCurrentScreen('characters');
                  }}
                  onOpenFavorites={() => handleOpenCharacters('', true)}
                />
              )}

              {currentScreen === 'whatsnew' && (
                <WhatsNewView
                  onBackToMenu={() => setCurrentScreen('menu')}
                  onSelectCharacter={(char) => {
                    setSelectedCharacter(char);
                    setCurrentScreen('characters');
                  }}
                  onCallCharacter={(char) => setActiveCallCharacter(char)}
                  onGoToCatalog={(query) => handleOpenCharacters(query || '')}
                />
              )}

              {currentScreen === 'profile' && (
                <ProfileView
                  onBack={() => setCurrentScreen('menu')}
                  onOpenEpisodes={() => setCurrentScreen('episodes')}
                  onOpenSquadChat={() => setCurrentScreen('squad')}
                  onOpenAchievements={() => setCurrentScreen('achievements')}
                />
              )}

              {currentScreen === 'achievements' && (
                <AchievementsView
                  onBack={() => setCurrentScreen('menu')}
                  onNavigateToScreen={(screen) => {
                    if (screen === 'episodes') setCurrentScreen('episodes');
                    else if (screen === 'characters') handleOpenCharacters('', false);
                    else if (screen === 'squad') setCurrentScreen('squad');
                    else if (screen === 'quiz') setCurrentScreen('quiz');
                    else if (screen === 'interrogation') setCurrentScreen('interrogation');
                    else if (screen === 'voicecomms') setCurrentScreen('voicecomms');
                    else setCurrentScreen('menu');
                  }}
                />
              )}

              {currentScreen === 'characters' && (
                selectedCharacter ? (
                  <CharacterChatView
                    character={selectedCharacter}
                    onBack={() => setSelectedCharacter(null)}
                    onCallCharacter={() => setActiveCallCharacter(selectedCharacter)}
                  />
                ) : (
                  <CharacterSelectView
                    initialQuery={catalogInitialQuery}
                    initialOnlyFavorites={catalogOnlyFavorites}
                    onSelectCharacter={(char) => setSelectedCharacter(char)}
                    onBackToMenu={() => setCurrentScreen('menu')}
                    onCallCharacter={(char) => setActiveCallCharacter(char)}
                    onOpenWhatsNew={() => setCurrentScreen('whatsnew')}
                  />
                )
              )}

              {currentScreen === 'episodes' && (
                <EpisodesView
                  onBack={() => setCurrentScreen('menu')}
                  onSelectCharacter={(char) => {
                    setSelectedCharacter(char);
                    setCurrentScreen('characters');
                  }}
                />
              )}

              {currentScreen === 'squad' && (
                <SquadChatView
                  onBack={() => setCurrentScreen('menu')}
                />
              )}

              {currentScreen === 'interrogation' && (
                <InterrogationView
                  onBackToMenu={() => setCurrentScreen('menu')}
                />
              )}

              {currentScreen === 'quiz' && (
                <CharacterQuizView
                  onBackToMenu={() => setCurrentScreen('menu')}
                  onSelectCharacter={(char) => {
                    setSelectedCharacter(char);
                    setCurrentScreen('characters');
                  }}
                />
              )}

              {currentScreen === 'promo' && (
                <TikTokPromoHub
                  onBack={() => setCurrentScreen('menu')}
                  onSelectCharacter={(char) => {
                    setSelectedCharacter(char);
                    setCurrentScreen('characters');
                  }}
                />
              )}

              {currentScreen === 'voicecomms' && (
                <VoiceCommsLabView
                  onBackToMenu={() => setCurrentScreen('menu')}
                  onCallCharacter={(char) => setActiveCallCharacter(char)}
                  onSelectCharacterChat={(char) => {
                    setSelectedCharacter(char);
                    setCurrentScreen('characters');
                  }}
                />
              )}

              {/* Tactical Live Voice Call HUD */}
              {activeCallCharacter && (
                <CharacterCallModal
                  character={activeCallCharacter}
                  onClose={() => setActiveCallCharacter(null)}
                />
              )}

              {/* Global Settings Modal */}
              <SettingsModal />

              {/* Mobile Bottom Navigation Dock (Phones) */}
              <MobileBottomNav
                currentScreen={currentScreen}
                onNavigate={(screen) => {
                  if (screen === 'characters') {
                    setSelectedCharacter(null);
                  }
                  setCurrentScreen(screen);
                }}
                isChatActive={currentScreen === 'characters' && selectedCharacter !== null}
              />
            </BackgroundVideo>
          </AuthProvider>
        </SettingsProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

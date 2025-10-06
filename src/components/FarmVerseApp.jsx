import React from 'react';
import { AnimatePresence } from 'framer-motion';
import { useAppStateStore, APP_STATES } from '../store/appStateStore.js';

// Importar todas las pantallas
import SplashScreen from './SplashScreen.jsx';
import OnboardingFlow from './OnboardingFlow.jsx';
import MainMenu from './MainMenu.jsx'; // Hub central con globo 3D
import GameTutorial from './GameTutorial.jsx'; // Tutorial interactivo
import GameplayDashboard from './GameplayDashboard.jsx'; // PANTALLA 7: Gameplay principal
import WeatherDashboard from './WeatherDashboard.jsx'; // Dashboard original (para tutorial)

/**
 * FARMVERSE GLOBAL - CONTROLADOR PRINCIPAL DE PANTALLAS
 * 
 * Maneja las transiciones entre:
 * 1. SPLASH - Logo animado NASA (2-3s)
 * 2. ONBOARDING - Tutorial swipeable
 * 3. MAIN_MENU - Hub central con globo 3D
 * 6. TUTORIAL - Tutorial interactivo (3 min)
 * 7. GAME - Pantalla principal de gameplay completa
 */
const FarmVerseApp = () => {
  const { currentState } = useAppStateStore();

  // Función para renderizar la pantalla actual
  const renderCurrentScreen = () => {
    switch (currentState) {
      case APP_STATES.SPLASH:
        return <SplashScreen key="splash" />;
        
      case APP_STATES.ONBOARDING:
        return <OnboardingFlow key="onboarding" />;
        
      case APP_STATES.MAIN_MENU:
        return <MainMenu key="main-menu" />;
        
      case APP_STATES.TUTORIAL:
        return <GameTutorial key="tutorial" />;
        
      case APP_STATES.GAME:
        return <GameplayDashboard key="game" />;
        
      default:
        return <SplashScreen key="default" />;
    }
  };

  return (
    <div className="min-h-screen">
      {/* Transiciones suaves entre pantallas */}
      <AnimatePresence mode="wait">
        {renderCurrentScreen()}
      </AnimatePresence>
      

    </div>
  );
};

export default FarmVerseApp;
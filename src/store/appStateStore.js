import { create } from 'zustand';

// Estados de la aplicación FarmVerse Global
export const APP_STATES = {
  SPLASH: 'splash',           // Pantalla 1: Logo + loading (2-3s)
  ONBOARDING: 'onboarding',   // Pantalla 2: Tutorial swipeable
  MAIN_MENU: 'main-menu',     // Pantalla 3: Hub central con globo 3D
  TUTORIAL: 'tutorial',       // Pantalla 6: Tutorial interactivo (3 min)
  GAME: 'game'               // Dashboard actual = modo juego completo
};

// Store para manejar el estado de la aplicación
export const useAppStateStore = create((set, get) => ({
  // Estado actual de la app
  currentState: APP_STATES.SPLASH,
  
  // Configuración del usuario
  userConfig: {
    isFirstTime: true,
    language: 'es',
    hasCompletedOnboarding: false,
    selectedFarm: null
  },
  
  // Datos de progreso
  progress: {
    completedTutorials: [],
    unlockedFarms: ['huanuco-peru'], // Huánuco desbloqueado por defecto
    achievements: [],
    totalPlayTime: 0
  },
  
  // ===== ACCIONES =====
  
  // Cambiar estado de la aplicación
  setState: (newState) => {
    console.log(`🔄 App State: ${get().currentState} → ${newState}`);
    set({ currentState: newState });
  },
  
  // Completar splash screen (después de 2-3 segundos)
  completeSplash: () => {
    const { userConfig } = get();
    const nextState = userConfig.hasCompletedOnboarding 
      ? APP_STATES.MAIN_MENU 
      : APP_STATES.ONBOARDING;
    
    get().setState(nextState);
  },
  
  // Completar onboarding
  completeOnboarding: (language = 'es') => {
    set(state => ({
      userConfig: {
        ...state.userConfig,
        hasCompletedOnboarding: true,
        language: language,
        isFirstTime: false
      }
    }));
    get().setState(APP_STATES.MAIN_MENU);
  },
  
  // Seleccionar granja y entrar al juego
  selectFarm: (farmId) => {
    const { progress, userConfig } = get();
    
    // Verificar si la granja está desbloqueada
    if (!progress.unlockedFarms.includes(farmId)) {
      console.warn(`🔒 Granja ${farmId} está bloqueada`);
      return false;
    }
    
    set(state => ({
      userConfig: {
        ...state.userConfig,
        selectedFarm: farmId
      }
    }));
    
    // Si es la primera vez jugando esta granja, mostrar tutorial
    const isFirstTimePlayingFarm = !progress.completedTutorials.includes(farmId);
    if (isFirstTimePlayingFarm) {
      get().setState(APP_STATES.TUTORIAL);
    } else {
      get().setState(APP_STATES.GAME);
    }
    
    return true;
  },
  
  // Completar tutorial y pasar al juego
  completeTutorial: (farmId) => {
    set(state => ({
      progress: {
        ...state.progress,
        completedTutorials: [...state.progress.completedTutorials, farmId]
      }
    }));
    get().setState(APP_STATES.GAME);
  },

  // Volver al menú principal desde el juego
  returnToMainMenu: () => {
    get().setState(APP_STATES.MAIN_MENU);
  },
  
  // Desbloquear nueva granja
  unlockFarm: (farmId) => {
    set(state => ({
      progress: {
        ...state.progress,
        unlockedFarms: [...state.progress.unlockedFarms, farmId]
      }
    }));
  },
  
  // Saltar onboarding (botón X)
  skipOnboarding: () => {
    set(state => ({
      userConfig: {
        ...state.userConfig,
        hasCompletedOnboarding: true,
        isFirstTime: false
      }
    }));
    get().setState(APP_STATES.MAIN_MENU);
  },
  
  // Cambiar idioma
  setLanguage: (language) => {
    set(state => ({
      userConfig: {
        ...state.userConfig,
        language: language
      }
    }));
  },
  
  // Debug: Reset app (útil para desarrollo)
  resetApp: () => {
    set({
      currentState: APP_STATES.SPLASH,
      userConfig: {
        isFirstTime: true,
        language: 'es',
        hasCompletedOnboarding: false,
        selectedFarm: null
      },
      progress: {
        completedTutorials: [],
        unlockedFarms: ['huanuco-peru'],
        achievements: [],
        totalPlayTime: 0
      }
    });
  }
}));

// Información de las granjas disponibles
export const FARM_INFO = {
  'huanuco-peru': {
    id: 'huanuco-peru',
    name: 'Huánuco, Perú',
    status: 'unlocked',
    difficulty: '⭐',
    crop: '🥔 Papa',
    description: 'Aprende agricultura andina tradicional',
    coordinates: [-9.9306, -76.2422],
    isNew: true
  },
  'iowa-usa': {
    id: 'iowa-usa',
    name: 'Iowa, EE.UU.',
    status: 'locked',
    difficulty: '⭐⭐',
    crop: '🌽 Maíz',
    description: 'Agricultura tecnificada del Midwest',
    coordinates: [42.0, -93.5],
    unlockRequirement: 'Completa Huánuco'
  },
  'colombia-coffee': {
    id: 'colombia-coffee',
    name: 'Colombia',
    status: 'locked',
    difficulty: '⭐⭐⭐',
    crop: '☕ Café',
    description: 'Cultivo de café en las montañas',
    coordinates: [4.5709, -74.2973],
    unlockRequirement: 'Completa Iowa'
  },
  'nairobi-kenya': {
    id: 'nairobi-kenya',
    name: 'Nairobi, Kenia',
    status: 'locked',
    difficulty: '⭐⭐⭐⭐',
    crop: '🌾 Sorgo',
    description: 'Agricultura urbana sostenible',
    coordinates: [-1.286389, 36.817223],
    unlockRequirement: 'Completa Colombia'
  }
};

export default useAppStateStore;
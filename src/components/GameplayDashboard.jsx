import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore.js';
import { useAppStateStore } from '../store/appStateStore.js';
import WeatherCrisisEvent from './WeatherCrisisEvent.jsx';
import DetailedAnalysis from './DetailedAnalysis.jsx';
import HarvestResults from './HarvestResults.jsx';

/**
 * PANTALLA 7: GAMEPLAY PRINCIPAL
 * Interfaz completa de juego durante la experiencia principal
 * Layout: Header + (Panel NASA + Vista Central + Panel Acciones)
 */
const GameplayDashboard = () => {
  const { returnToMainMenu } = useAppStateStore();
  const { 
    weatherData, 
    currentLocation, 
    isLoadingData, 
    gameDay,
    farm,
    nextDay,
    initializeGame,
    currentWeatherEvent,
    currentDecision,
    resolveWeatherEvent,
    makeDecision,
    generateDecision,
    generateWeatherEvent
  } = useGameStore();

  // Estados locales del gameplay
  const [gameState, setGameState] = useState({
    money: 2450, // S/.
    waterTank: 300, // Litros
    isPaused: false,
    flowerProgress: 35, // % completado de floración
    plantHealth: 0.68, // NDVI actual
    showDetailsModal: false,
    showConfigModal: false,
    showHelpModal: false,
    activeCrisis: null, // Crisis climática activa
    showCrisisEvent: false,
    showDetailedAnalysis: false,
    showHarvestResults: false,
    showDecisionModal: false, // Modal de decisiones
    crisisResolved: 0 // Contador de crisis resueltas
  });

  const [donCarlosMessage, setDonCarlosMessage] = useState({
    text: "Las flores están saliendo bien. El NDVI de 0.68 es excelente. ¡Seguimos así!",
    visible: true
  });

  // Estado para panel NASA expandido/compacto
  const [isNASAPanelExpanded, setIsNASAPanelExpanded] = useState(false);

  // Datos seguros del clima - Ciclar datos NASA de 14 días para 365 días de juego
  const currentDay = weatherData?.dailyData?.length > 0 
    ? (gameDay - 1) % weatherData.dailyData.length 
    : 0;
  const todayWeather = weatherData?.dailyData?.[currentDay] || {};
  
  const safeValue = (value, fallback = 0) => {
    return (value !== undefined && value !== null && !isNaN(value)) ? value : fallback;
  };

  // Inicializar juego cuando se monta el componente
  useEffect(() => {
    const initialize = async () => {
      if (!weatherData) {
        console.log('🚀 GameplayDashboard: Inicializando juego...');
        await initializeGame();
      }
    };
    
    initialize();
  }, []); // Solo ejecutar una vez al montar

  // Sistema de detección de crisis climáticas
  useEffect(() => {
    if (!weatherData?.dailyData || gameState.activeCrisis) return;

    const checkForCrisis = () => {
      const todayTemp = safeValue(todayWeather.temperature, 22);
      const precipitation = safeValue(todayWeather.precipitation, 2);
      
      // Detectar helada (temperatura < 5°C)
      if (todayTemp < 5 && Math.random() < 0.3) { // 30% probabilidad
        const crisisData = {
          type: 'frost',
          minTemp: `${todayTemp}°C`,
          criticalTime: 'Mañana 5:00 AM',
          probability: '85%',
          timeLimit: 21600 // 6 horas
        };
        setGameState(prev => ({ 
          ...prev, 
          activeCrisis: crisisData,
          showCrisisEvent: true,
          isPaused: true // Pausar juego durante crisis
        }));
      }
      // Detectar sequía (precipitación < 1mm por varios días)
      else if (precipitation < 1 && Math.random() < 0.2) { // 20% probabilidad
        const crisisData = {
          type: 'drought',
          daysWithoutRain: '21 días',
          soilMoisture: '15%',
          probability: '90%',
          timeLimit: 28800 // 8 horas
        };
        setGameState(prev => ({ 
          ...prev, 
          activeCrisis: crisisData,
          showCrisisEvent: true,
          isPaused: true
        }));
      }
    };

    // Verificar crisis cada vez que cambia el día
    const timer = setTimeout(checkForCrisis, 2000);
    return () => clearTimeout(timer);
  }, [gameDay, todayWeather, weatherData, gameState.activeCrisis]);

  // Actualizar progreso de floración basado en el ciclo del café
  useEffect(() => {
    let newFlowerProgress = 0;
    
    if (gameDay >= 121 && gameDay <= 240) {
      // Fase de floración: días 121-240 (4-8 meses)
      const floweringDays = gameDay - 121;
      const totalFloweringDays = 240 - 121; // 119 días de floración
      newFlowerProgress = Math.min(100, Math.round((floweringDays / totalFloweringDays) * 100));
    } else if (gameDay > 240) {
      // Después de floración, mantener en 100%
      newFlowerProgress = 100;
    } else {
      // Antes de floración, calcular progreso previo
      newFlowerProgress = Math.min(35, Math.round((gameDay / 121) * 35));
    }
    
    if (newFlowerProgress !== gameState.flowerProgress) {
      setGameState(prev => ({ ...prev, flowerProgress: newFlowerProgress }));
    }

    // Ingresos pasivos basados en el progreso del café
    if (gameDay > 1) { // No en el primer día
      let dailyIncome = 0;
      
      if (gameDay >= 121) { // Durante floración, pequeños ingresos por venta de productos secundarios
        dailyIncome = Math.floor(gameState.plantHealth * 25); // S/.0-25 por día basado en salud
      }
      
      if (gameDay >= 200) { // Cerca de cosecha, más ingresos
        dailyIncome = Math.floor(gameState.plantHealth * 50); // S/.0-50 por día
      }
      
      if (dailyIncome > 0) {
        setGameState(prev => ({ 
          ...prev, 
          money: prev.money + dailyIncome 
        }));
        
        if (dailyIncome >= 30) {
          setDonCarlosMessage({
            text: `¡Vendimos miel y frutas del huerto! +S/.${dailyIncome} de ingresos extra.`,
            visible: true
          });
        }
      }
    }
  }, [gameDay]);

  // Mostrar automáticamente crisis cuando aparezcan
  useEffect(() => {
    if (currentWeatherEvent && !gameState.showCrisisEvent) {
      setGameState(prev => ({ 
        ...prev, 
        showCrisisEvent: true,
        activeCrisis: currentWeatherEvent,
        isPaused: true
      }));
    }
  }, [currentWeatherEvent]);

  // Mostrar automáticamente decisiones cuando aparezcan
  useEffect(() => {
    if (currentDecision && !gameState.showDecisionModal) {
      setDonCarlosMessage({
        text: currentDecision.situation || "Necesito tomar una decisión importante basada en los datos NASA.",
        visible: true
      });
      // Mostrar modal de decisión automáticamente
      setGameState(prev => ({ ...prev, showDecisionModal: true }));
    }
  }, [currentDecision]);

  // Manejar elección de decisión
  const handleDecisionChoice = (option) => {
    console.log(`🤔 Decisión tomada: ${option.title}`);
    
    // Aplicar efectos de la decisión
    if (makeDecision) {
      makeDecision(option.id);
    }
    
    // Aplicar costos locales
    let cost = 0;
    if (typeof option.cost === 'string') {
      const costMatch = option.cost.match(/(\d+)/);
      if (costMatch) {
        cost = parseInt(costMatch[1]);
      }
    }
    
    if (cost > 0) {
      setGameState(prev => ({
        ...prev,
        money: prev.money - cost
      }));
    }
    
    // Aplicar efectos específicos según la decisión
    if (option.id.includes('irrigate')) {
      setGameState(prev => ({
        ...prev,
        waterTank: prev.waterTank - 30,
        plantHealth: Math.min(0.95, prev.plantHealth + 0.08)
      }));
    } else if (option.id.includes('fertilize')) {
      setGameState(prev => ({
        ...prev,
        plantHealth: Math.min(0.95, prev.plantHealth + 0.12)
      }));
    }
    
    // Cerrar modal y actualizar mensaje
    setGameState(prev => ({
      ...prev,
      showDecisionModal: false
    }));
    
    setDonCarlosMessage({
      text: `¡Buena decisión! ${option.title} debería mejorar nuestro cafetal.`,
      visible: true
    });
  };

  // Manejar resolución de crisis usando el store
  const handleCrisisAction = (action) => {
    console.log(`🚨 Ejecutando acción de crisis: ${action.title}`);
    
    // Resolver usando la función del store
    resolveWeatherEvent(action.id);
    
    // Aplicar costos locales si hay
    let cost = 0;
    if (typeof action.cost === 'string') {
      const costMatch = action.cost.match(/S\/\.(\d+)/);
      if (costMatch) {
        cost = parseInt(costMatch[1]);
      }
    } else if (typeof action.cost === 'number') {
      cost = action.cost;
    }
    
    if (cost > 0) {
      setGameState(prev => ({
        ...prev,
        money: prev.money - cost
      }));
    }
    
    // Actualizar estado local
    setGameState(prev => ({
      ...prev,
      crisisResolved: prev.crisisResolved + 1,
      showCrisisEvent: false,
      activeCrisis: null,
      isPaused: false
    }));

    // Actualizar mensaje de Don Carlos
    const messages = {
      nightIrrigation: "¡Excelente decisión! El riego nocturno salvará las plantas.",
      thermalNets: "Las mallas térmicas nos protegerán en el futuro. Buena inversión.",
      nothing: "Esperemos que no sea tan grave... Cruzaremos los dedos.",
      intensiveIrrigation: "El riego intensivo mantendrá vivas las plantas durante la sequía.",
      mulching: "El mulching es una técnica excelente para conservar humedad."
    };

    setDonCarlosMessage({
      text: messages[action.id] || "Veremos qué pasa con esta decisión...",
      visible: true
    });
  };

  // Verificar si se debe mostrar los resultados de cosecha
  const checkHarvestConditions = () => {
    // Condiciones para cosecha del café según documentación:
    // 1. Día >= 241 (8 meses mínimo para cosecha de café)
    // 2. NDVI >= 0.60 (cosecha viable según datos NASA)
    // 3. Ventana de cosecha: 7 días (días 241-270 son óptimos)
    
    if (gameDay >= 241 && gameState.plantHealth >= 0.60) {
      return true;
    }
    
    // Condición de cosecha tardía (después de ventana óptima)
    if (gameDay >= 270) {
      return true; // Aunque sea menos óptima
    }
    
    return false;
  };

  // Funciones para manejar acciones de resultados
  const handlePlayAgain = () => {
    // Reiniciar gameState
    setGameState({
      money: 2450,
      waterTank: 300,
      isPaused: false,
      flowerProgress: 35,
      plantHealth: 0.68,
      showDetailsModal: false,
      showConfigModal: false,
      showHelpModal: false,
      activeCrisis: null,
      showCrisisEvent: false,
      showDetailedAnalysis: false,
      showHarvestResults: false,
      crisisResolved: 0
    });
    
    setDonCarlosMessage({
      text: "¡Empezamos una nueva temporada! Los datos NASA nos guiarán otra vez.",
      visible: true
    });
  };

  const handleNewScenario = () => {
    returnToMainMenu(); // Volver al menú para seleccionar nueva granja
  };

  const handleGetCertificate = () => {
    // Aquí se podría implementar la generación de certificado
    alert("🎓 ¡Certificado generado! Has demostrado dominio de la agricultura satelital NASA.");
  };

  // Acciones del gameplay con costos
  const actions = [
    { 
      id: 'water', 
      icon: '💧', 
      label: 'Regar', 
      shortcut: '1', 
      available: gameState.waterTank > 0 && gameState.money >= 15,
      cost: { money: 15, water: 50 },
      description: 'Aumenta humedad del suelo (+0.05 SMAP)'
    },
    { 
      id: 'fertilize', 
      icon: '🌱', 
      label: 'Fertilizar', 
      shortcut: '2', 
      available: gameState.money >= 120,
      cost: { money: 120 },
      description: 'Mejora salud de plantas (+0.1 NDVI)'
    },
    { 
      id: 'harvest', 
      icon: '🌾', 
      label: 'Cosechar', 
      shortcut: '3', 
      available: gameDay >= 241,
      cost: { money: 200 },
      description: 'Cosechar café (requiere trabajadores)'
    },
    { id: 'inspect', icon: '🔍', label: 'Inspeccionar', shortcut: '4', available: true, cost: {}, description: 'Revisar estado del cultivo' },
    { 
      id: 'protect', 
      icon: '🛡️', 
      label: 'Proteger', 
      shortcut: '5', 
      available: gameState.money >= 80,
      cost: { money: 80 },
      description: 'Aplicar fungicida preventivo'
    },
    { id: 'analyze', icon: '📈', label: 'Análisis', shortcut: '6', available: true, cost: {}, description: 'Ver datos detallados NASA' },
    { id: 'nextDay', icon: '⏭️', label: 'Avanzar Día', shortcut: '7', available: !gameState.isPaused, cost: {}, description: 'Avanzar al siguiente día' }
  ];

  // Botón especial para testing (solo en desarrollo)
  const testActions = [
    { id: 'simulateCrisis', icon: '⚠️', label: 'Simular Crisis', shortcut: 'T', available: true },
    { id: 'forceDecision', icon: '🤔', label: 'Forzar Decisión', shortcut: 'D', available: true },
    { id: 'forceWeatherEvent', icon: '🌦️', label: 'Forzar Evento', shortcut: 'W', available: true },
    { id: 'forceHarvest', icon: '🏆', label: 'Ver Resultados', shortcut: 'R', available: true }
  ];

  // Manejar acciones con costos
  const handleAction = (actionId) => {
    const action = actions.find(a => a.id === actionId);
    
    // Verificar si hay suficiente dinero
    if (action?.cost?.money && gameState.money < action.cost.money) {
      setDonCarlosMessage({
        text: `Necesitas S/.${action.cost.money} para esta acción. Tienes S/.${gameState.money}.`,
        visible: true
      });
      return;
    }

    switch (actionId) {
      case 'water':
        if (gameState.waterTank >= 50 && gameState.money >= 15) {
          setGameState(prev => ({
            ...prev,
            waterTank: prev.waterTank - 50,
            money: prev.money - 15,
            plantHealth: Math.min(0.85, prev.plantHealth + 0.05)
          }));
          setDonCarlosMessage({
            text: "¡Perfecto! El riego mejora la humedad. SMAP debería subir pronto.",
            visible: true
          });
        }
        break;
      case 'fertilize':
        if (gameState.money >= 120) {
          setGameState(prev => ({
            ...prev,
            money: prev.money - 120,
            plantHealth: Math.min(0.95, prev.plantHealth + 0.1)
          }));
          setDonCarlosMessage({
            text: "¡Excelente! Los nutrientes mejorarán el NDVI en unos días.",
            visible: true
          });
        }
        break;
      case 'protect':
        if (gameState.money >= 80) {
          setGameState(prev => ({
            ...prev,
            money: prev.money - 80,
            plantHealth: Math.min(0.90, prev.plantHealth + 0.03)
          }));
          setDonCarlosMessage({
            text: "Fungicida aplicado. Las plantas están más protegidas contra hongos.",
            visible: true
          });
        }
        break;
      case 'harvest':
        // Activar resultados de cosecha si las condiciones son adecuadas
        if (gameDay >= 241 && gameState.plantHealth >= 0.60 && gameState.money >= 200) {
          setGameState(prev => ({ 
            ...prev, 
            money: prev.money - 200, // Costo de trabajadores
            showHarvestResults: true 
          }));
          setDonCarlosMessage({
            text: "¡Contratando trabajadores para la cosecha! S/.200 bien invertidos.",
            visible: true
          });
        } else if (gameState.money < 200) {
          setDonCarlosMessage({
            text: "Necesitas S/.200 para contratar trabajadores para la cosecha.",
            visible: true
          });
        } else {
          setDonCarlosMessage({
            text: "Aún no es tiempo de cosechar. Espera a que las plantas maduren más.",
            visible: true
          });
        }
        break;
      case 'nextDay':
        // Avanzar día usando el store correcto
        nextDay(); // Llama la función del store que maneja toda la lógica
        
        // Verificar condiciones de fin de temporada después del avance
        const newDay = gameDay + 1;
        if (checkHarvestConditions() || newDay >= 365) {
          setGameState(prev => ({ ...prev, showHarvestResults: true }));
        } else {
          setDonCarlosMessage({
            text: "Nuevo día, nuevas oportunidades. Revisemos los datos NASA.",
            visible: true
          });
        }
        break;
      case 'inspect':
        setGameState(prev => ({ ...prev, showDetailsModal: true }));
        break;
      case 'analyze':
        // Mostrar análisis detallado
        setGameState(prev => ({ ...prev, showDetailedAnalysis: true }));
        break;
      case 'simulateCrisis':
        // Simular crisis para testing
        if (!gameState.activeCrisis) {
          const crisisData = {
            type: Math.random() > 0.5 ? 'frost' : 'drought',
            minTemp: '3°C',
            criticalTime: 'Mañana 5:00 AM',
            probability: '85%',
            timeLimit: 300 // 5 minutos para testing
          };
          setGameState(prev => ({ 
            ...prev, 
            activeCrisis: crisisData,
            showCrisisEvent: true,
            isPaused: true
          }));
        }
        break;
      case 'forceDecision':
        // Forzar generación de decisión
        if (generateDecision) {
          generateDecision(true); // Forzar generación
        }
        setDonCarlosMessage({
          text: "Generando nueva decisión basada en datos NASA...",
          visible: true
        });
        break;
      case 'forceWeatherEvent':
        // Forzar evento climático
        if (generateWeatherEvent) {
          generateWeatherEvent();
        }
        setDonCarlosMessage({
          text: "Evaluando condiciones climáticas para posibles eventos...",
          visible: true
        });
        break;
      case 'forceHarvest':
        // Forzar resultados para testing
        setGameState(prev => ({ ...prev, showHarvestResults: true }));
        break;
      default:
        console.log(`Acción ${actionId} ejecutada`);
    }
  };

  if (isLoadingData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-blue-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin w-12 h-12 border-4 border-white border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>🛰️ Cargando datos NASA...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-800 via-green-900 to-blue-900">
      
      {/* BARRA SUPERIOR */}
      <motion.header
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-black/30 backdrop-blur-md border-b border-white/10 p-4"
      >
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          {/* Lado izquierdo */}
          <div className="flex items-center space-x-6">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={returnToMainMenu}
              className="flex items-center space-x-2 px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            >
              <span className="text-xl">🏠</span>
            </motion.button>
            
            <div className="flex items-center space-x-2 text-white">
              <span className="text-xl">📅</span>
              <span className="font-bold">Día {gameDay}/365</span>
            </div>
            
            <div className="flex items-center space-x-2 text-white">
              <span className="text-xl">💰</span>
              <span className="font-bold">S/.{gameState.money.toLocaleString()}</span>
            </div>
            
            <div className="flex items-center space-x-2 text-white">
              <span className="text-xl">💧</span>
              <span className="font-bold">{gameState.waterTank}L</span>
            </div>
          </div>

          {/* Lado derecho */}
          <div className="flex items-center space-x-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }))}
              className="flex items-center space-x-2 px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            >
              <span className="text-xl">{gameState.isPaused ? '▶️' : '⏸️'}</span>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setGameState(prev => ({ ...prev, showConfigModal: true }))}
              className="flex items-center space-x-2 px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            >
              <span className="text-xl">⚙️</span>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setGameState(prev => ({ ...prev, showHelpModal: true }))}
              className="flex items-center space-x-2 px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            >
              <span className="text-xl">📚</span>
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex h-[calc(100vh-80px)]">
        
        {/* PANEL IZQUIERDO - DATOS NASA COMPACTO/EXPANDIBLE */}
        <motion.div
          initial={{ x: -300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className={`${isNASAPanelExpanded ? 'w-96' : 'w-20'} bg-black/20 backdrop-blur-md border-r border-white/10 ${isNASAPanelExpanded ? 'p-6' : 'p-3'} overflow-y-auto transition-all duration-300`}
        >
          {isNASAPanelExpanded ? (
            /* PANEL EXPANDIDO - DATOS COMPLETOS NASA */
            <>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-white text-xl font-bold flex items-center">
                  <span className="text-2xl mr-2">🛰️</span>
                  NASA DATA
                </h3>
                <button 
                  onClick={() => setIsNASAPanelExpanded(false)}
                  className="text-white/60 hover:text-white text-xl"
                >
                  ←
                </button>
              </div>

              {/* Ubicación */}
              <div className="text-white/80 text-sm mb-4 border-b border-white/20 pb-2">
                Santa María del Valle (-9.85°S, -76.15°W)
              </div>

              {/* SMAP - Humedad del suelo COMPLETO */}
              <div className="mb-6 bg-white/5 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-bold flex items-center">
                    <span className="text-xl mr-2">💧</span>
                    HUMEDAD DEL SUELO (SMAP)
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-4 mb-2">
                  <div className="bg-gradient-to-r from-blue-500 to-cyan-400 h-4 rounded-full" style={{ width: `${Math.min(100, safeValue(todayWeather.humidity, 60))}%` }}></div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-blue-200">0.{Math.floor(safeValue(todayWeather.humidity, 60)/4)} m³/m³</span>
                  <span className={`${safeValue(todayWeather.humidity, 60) > 40 ? 'text-green-400' : 'text-orange-400'}`}>
                    {safeValue(todayWeather.humidity, 60) > 40 ? '🟢 ÓPTIMO' : '🟧 SECO'}
                  </span>
                </div>
              </div>

              {/* Temperatura COMPLETO */}
              <div className="mb-6 bg-white/5 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-bold flex items-center">
                    <span className="text-xl mr-2">🌡️</span>
                    TEMPERATURA (NASA POWER)
                  </span>
                </div>
                <div className="text-white space-y-1">
                  <div className="text-lg">Actual: {safeValue(todayWeather.temperature, 22)}°C</div>
                  <div className="text-sm text-white/70">
                    Mín 24h: {safeValue(todayWeather.temperature, 22) - 4}°C | 
                    Máx: {safeValue(todayWeather.temperature, 22) + 6}°C
                  </div>
                </div>
              </div>

              {/* NDVI COMPLETO */}
              <div className="mb-6 bg-white/5 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-bold flex items-center">
                    <span className="text-xl mr-2">🌿</span>
                    SALUD CAFÉ (MODIS NDVI)
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-4 mb-2">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-400 h-4 rounded-full" style={{ width: `${gameState.plantHealth * 100}%` }}></div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-green-200">NDVI: {gameState.plantHealth.toFixed(2)}</span>
                  <span className={`${gameState.plantHealth > 0.65 ? 'text-green-400' : 'text-yellow-400'}`}>
                    {gameState.plantHealth > 0.65 ? '🟢 SALUDABLE' : '🟡 REGULAR'}
                  </span>
                </div>
              </div>

              {/* GPM COMPLETO */}
              <div className="mb-6 bg-white/5 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-bold flex items-center">
                    <span className="text-xl mr-2">🌧️</span>
                    PRECIPITACIÓN (GPM)
                  </span>
                </div>
                <div className="text-white text-sm space-y-1">
                  <div>Últimas 24h: {safeValue(todayWeather.precipitation, 2)}mm</div>
                  <div>Pronóstico: {safeValue(todayWeather.precipitation, 2) + Math.floor(Math.random() * 10)}mm</div>
                  <div className="text-white/70">7 días acum: {Math.floor(safeValue(todayWeather.precipitation, 2) * 7)}mm</div>
                </div>
              </div>
            </>
          ) : (
            /* PANEL COMPACTO - ICONOS SOLAMENTE */
            <div className="flex flex-col items-center space-y-4">
              <button 
                onClick={() => setIsNASAPanelExpanded(true)}
                className="text-white hover:text-blue-300 transition-colors"
                title="Expandir Panel NASA"
              >
                <span className="text-2xl">🛰️</span>
              </button>
              
              <div className="flex flex-col space-y-3 items-center">
                <div className="text-center" title={`Humedad: ${Math.floor(safeValue(todayWeather.humidity, 60)/4)}%`}>
                  <div className="text-xl">💧</div>
                  <div className={`text-xs ${safeValue(todayWeather.humidity, 60) > 40 ? 'text-green-400' : 'text-orange-400'}`}>
                    {safeValue(todayWeather.humidity, 60) > 40 ? '●' : '○'}
                  </div>
                </div>
                
                <div className="text-center" title={`Temperatura: ${safeValue(todayWeather.temperature, 22)}°C`}>
                  <div className="text-xl">🌡️</div>
                  <div className="text-xs text-white">{safeValue(todayWeather.temperature, 22)}°</div>
                </div>
                
                <div className="text-center" title={`NDVI: ${gameState.plantHealth.toFixed(2)}`}>
                  <div className="text-xl">🌿</div>
                  <div className={`text-xs ${gameState.plantHealth > 0.65 ? 'text-green-400' : 'text-yellow-400'}`}>
                    {gameState.plantHealth > 0.65 ? '●' : '○'}
                  </div>
                </div>
                
                <div className="text-center" title={`Lluvia: ${safeValue(todayWeather.precipitation, 2)}mm`}>
                  <div className="text-xl">🌧️</div>
                  <div className="text-xs text-blue-300">{safeValue(todayWeather.precipitation, 2)}mm</div>
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* VISTA CENTRAL - CAFETAL */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex-1 relative bg-gradient-to-b from-sky-200 to-green-300"
        >
          {/* Vista isométrica del cafetal */}
          <div className="absolute inset-0 p-8">
            
            {/* Fondo montañoso */}
            <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-blue-400 to-green-400 opacity-50"></div>
            
            {/* Plantas de café en cuadrícula */}
            <div className="grid grid-cols-5 gap-8 mt-16 max-w-md mx-auto">
              {[...Array(25)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ 
                    scale: [1, 1.02, 1],
                    rotate: [0, 1, 0, -1, 0]
                  }}
                  transition={{ 
                    duration: 3 + Math.random() * 2,
                    repeat: Infinity,
                    delay: Math.random() * 2
                  }}
                  className="text-2xl text-center"
                >
                  🌱
                </motion.div>
              ))}
            </div>

            {/* Árboles de sombra */}
            <div className="absolute top-20 left-8 text-4xl">🌳</div>
            <div className="absolute top-32 left-20 text-4xl">🌳</div>
            <div className="absolute top-24 right-12 text-4xl">🌳</div>
            <div className="absolute bottom-32 left-16 text-4xl">🌳🌳</div>

            {/* Casa de Don Carlos */}
            <div className="absolute top-16 right-8 text-3xl">🏠</div>

            {/* Tanque de agua */}
            <div className="absolute bottom-24 right-8 text-3xl">💧</div>

            {/* Don Carlos caminando */}
            <motion.div
              animate={{ 
                x: [200, 250, 200],
                y: [100, 120, 100]
              }}
              transition={{ 
                duration: 8,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute text-3xl"
            >
              👨‍🌾
            </motion.div>

            {/* Indicador de progreso del café */}
            <div className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-white/90 rounded-lg p-3 shadow-lg">
              <div className="text-center">
                <div className="text-sm font-bold text-gray-800 mb-1">
                  {gameDay < 61 ? '🌱 Crecimiento' :
                   gameDay < 121 ? '🍃 Desarrollo' :
                   gameDay < 241 ? `🌸 Floración (${gameState.flowerProgress}%)` : 
                   '☕ Listo para cosecha'}
                </div>
                <div className="text-xs text-gray-600">
                  Día {gameDay} de 365 • {gameDay < 241 ? Math.floor((241 - gameDay) / 30) + ' meses para cosecha' : 'Cosecha disponible'}
                </div>
              </div>
            </div>

            {/* Mensaje de Don Carlos */}
            <AnimatePresence>
              {donCarlosMessage.visible && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: 20 }}
                  className="absolute bottom-16 left-8 bg-white/95 rounded-xl p-4 shadow-xl border-2 border-green-200 max-w-sm"
                >
                  <div className="flex items-start space-x-3">
                    <div className="text-2xl">💬</div>
                    <div>
                      <div className="font-bold text-green-800 text-sm mb-1">Don Carlos:</div>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        "{donCarlosMessage.text}"
                      </p>
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setDonCarlosMessage(prev => ({ ...prev, visible: false }))}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full text-xs flex items-center justify-center"
                  >
                    ×
                  </motion.button>
                  {/* Cola del mensaje */}
                  <div className="absolute bottom-0 left-8 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-white/95 transform translate-y-full"></div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* PANEL INFERIOR - ACCIONES */}
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-black/30 backdrop-blur-md border-t border-white/10 p-4"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center space-x-4 flex-wrap">
            <span className="text-white font-bold mr-4">ACCIONES:</span>
            {actions.map((action) => (
              <motion.button
                key={action.id}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleAction(action.id)}
                disabled={!action.available}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                  action.available 
                    ? 'bg-white/10 hover:bg-white/20 text-white cursor-pointer' 
                    : 'bg-gray-600/50 text-gray-400 cursor-not-allowed opacity-50'
                }`}
                title={`${action.label} (${action.shortcut})`}
              >
                <span className="text-xl">{action.icon}</span>
                <span className="font-medium">{action.label}</span>
                {action.cost?.money ? (
                  <span className="text-xs text-yellow-300">S/.{action.cost.money}</span>
                ) : (
                  <span className="text-xs opacity-60">({action.shortcut})</span>
                )}
              </motion.button>
            ))}
            
            {/* Botón de testing - solo visible en desarrollo */}
            <div className="border-l border-white/20 pl-4 ml-4">
              <span className="text-white/60 text-sm mr-2">DEV:</span>
              <div className="flex space-x-2">
                {testActions.map((action) => (
                  <motion.button
                    key={action.id}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleAction(action.id)}
                    disabled={!action.available}
                    className="flex items-center space-x-1 px-2 py-2 rounded-lg transition-all bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30"
                    title={`${action.label} (${action.shortcut}) - Solo testing`}
                  >
                    <span className="text-sm">{action.icon}</span>
                    <span className="font-medium text-xs">{action.label}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* MODALES */}
      {/* Modal de Detalles */}
      <AnimatePresence>
        {gameState.showDetailsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
            onClick={() => setGameState(prev => ({ ...prev, showDetailsModal: false }))}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white/15 backdrop-blur-xl rounded-2xl p-8 border border-white/30 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
            >
              <h3 className="text-white text-xl font-bold mb-4">📊 Análisis Detallado</h3>
              <div className="grid grid-cols-2 gap-6 text-white">
                <div>
                  <h4 className="font-bold mb-2">🛰️ Datos Satelitales</h4>
                  <div className="space-y-2 text-sm">
                    <div>SMAP: 0.26 (Óptimo)</div>
                    <div>NDVI: {gameState.plantHealth.toFixed(2)} (Excelente)</div>
                    <div>Temperatura: {safeValue(todayWeather.temperature, 22)}°C</div>
                  </div>
                </div>
                <div>
                  <h4 className="font-bold mb-2">🌱 Estado del Cultivo</h4>
                  <div className="space-y-2 text-sm">
                    <div>Floración: {gameState.flowerProgress}%</div>
                    <div>Salud general: Excelente</div>
                    <div>Días hasta cosecha: ~90</div>
                  </div>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setGameState(prev => ({ ...prev, showDetailsModal: false }))}
                className="w-full mt-6 bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-xl transition-colors"
              >
                Cerrar
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PANTALLA 8: EVENTO CLIMÁTICO */}
      <AnimatePresence>
        {gameState.showCrisisEvent && gameState.activeCrisis && (
          <WeatherCrisisEvent
            crisisData={gameState.activeCrisis}
            onActionSelected={handleCrisisAction}
            onClose={() => setGameState(prev => ({ 
              ...prev, 
              showCrisisEvent: false, 
              activeCrisis: null, 
              isPaused: false 
            }))}
          />
        )}
      </AnimatePresence>

      {/* PANTALLA 9: ANÁLISIS DETALLADO */}
      <AnimatePresence>
        {gameState.showDetailedAnalysis && (
          <DetailedAnalysis
            gameDay={gameDay}
            weatherData={weatherData}
            gameState={gameState}
            onClose={() => setGameState(prev => ({ ...prev, showDetailedAnalysis: false }))}
          />
        )}
      </AnimatePresence>

      {/* PANTALLA 10: COSECHA Y RESULTADOS */}
      <AnimatePresence>
        {gameState.showHarvestResults && (
          <HarvestResults
            gameData={{
              plantHealth: gameState.plantHealth,
              crisisResolved: gameState.crisisResolved,
              money: gameState.money,
              waterUsed: 3800 - gameState.waterTank, // Agua consumida
              flowerProgress: gameState.flowerProgress
            }}
            onPlayAgain={handlePlayAgain}
            onNewScenario={handleNewScenario}
            onGetCertificate={handleGetCertificate}
          />
        )}
      </AnimatePresence>

      {/* MODAL DE DECISIONES */}
      <AnimatePresence>
        {gameState.showDecisionModal && currentDecision && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gradient-to-br from-blue-900 to-green-800 rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-2xl border border-white/20"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                  <span className="text-3xl mr-3">🤔</span>
                  <h2 className="text-2xl font-bold text-white">Decisión Importante</h2>
                </div>
                <button
                  onClick={() => setGameState(prev => ({ ...prev, showDecisionModal: false }))}
                  className="text-white/60 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>

              {/* Situación */}
              <div className="bg-white/10 rounded-lg p-4 mb-6">
                <h3 className="text-white font-bold mb-2 flex items-center">
                  <span className="text-xl mr-2">🛰️</span>
                  Datos NASA Detectan:
                </h3>
                <p className="text-white/90">{currentDecision.situation}</p>
              </div>

              {/* Pregunta */}
              <div className="mb-6">
                <h3 className="text-white font-bold mb-3">{currentDecision.question}</h3>
              </div>

              {/* Datos NASA */}
              {currentDecision.nasaData && (
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {currentDecision.nasaData.map((data, index) => (
                    <div key={index} className="bg-white/5 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-white/70 text-sm flex items-center">
                          <span className="mr-2">{data.icon}</span>
                          {data.label}
                        </span>
                        <span className="text-white font-bold">{data.value}{data.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Opciones */}
              <div className="space-y-3">
                {currentDecision.options?.map((option, index) => (
                  <motion.button
                    key={option.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleDecisionChoice(option)}
                    className="w-full bg-white/10 hover:bg-white/20 rounded-lg p-4 text-left transition-colors border border-white/20"
                  >
                    <div className="flex items-start">
                      <span className="text-2xl mr-3">{option.icon}</span>
                      <div className="flex-1">
                        <h4 className="text-white font-bold mb-1">{option.title}</h4>
                        <p className="text-white/80 text-sm mb-2">{option.description}</p>
                        <div className="flex justify-between text-xs">
                          <span className="text-yellow-300">Costo: {option.cost}</span>
                          <span className="text-green-300">Riesgo: {option.risk}</span>
                        </div>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>

              {/* Don Carlos */}
              <div className="mt-6 bg-green-800/30 rounded-lg p-4 border border-green-500/30">
                <div className="flex items-center mb-2">
                  <span className="text-2xl mr-2">👨‍🌾</span>
                  <span className="text-white font-bold">Don Carlos dice:</span>
                </div>
                <p className="text-white/90 italic">
                  "Los datos NASA nos dan ventaja. ¿Qué decides?"
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GameplayDashboard;
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore.js';
import { useAppStateStore } from '../store/appStateStore.js';

// Importar componentes existentes del dashboard
import WeatherDashboard from './WeatherDashboard.jsx';

/**
 * PANTALLA 6: TUTORIAL INTERACTIVO
 * Primeros 3 minutos del juego con guía paso a paso
 * Reutiliza componentes existentes del WeatherDashboard
 */
const GameTutorial = () => {
  const { returnToMainMenu, completeTutorial, userConfig } = useAppStateStore();
  const { gameDay, weatherData, isLoadingData } = useGameStore();
  
  const [tutorialStep, setTutorialStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Pasos del tutorial
  const tutorialSteps = [
    {
      id: 0,
      title: "¡Bienvenido a tu cafetal!",
      description: "Este es el dashboard donde monitoreas tu cultivo usando datos reales de NASA",
      highlight: "dashboard",
      action: "Observa los paneles de datos satelitales"
    },
    {
      id: 1,
      title: "Panel de Datos NASA",
      description: "Aquí ves temperatura, humedad del suelo y salud de las plantas en tiempo real",
      highlight: "left-panel",
      action: "Revisa las métricas actuales"
    },
    {
      id: 2,
      title: "Vista del Cafetal",
      description: "Tu plantación de café en el Valle de Santa María. Don Carlos está esperando tus decisiones",
      highlight: "farm-view",
      action: "Observa el estado de las plantas"
    },
    {
      id: 3,
      title: "Panel de Control",
      description: "Desde aquí tomas decisiones críticas: riego, fertilización, y protección de cultivos",
      highlight: "control-panel",
      action: "Prepárate para tu primera decisión"
    }
  ];

  const currentStep = tutorialSteps[tutorialStep];

  // Avanzar tutorial automáticamente
  useEffect(() => {
    if (!isPaused && tutorialStep < tutorialSteps.length - 1) {
      const timer = setTimeout(() => {
        setTutorialStep(tutorialStep + 1);
      }, 4000); // 4 segundos por paso
      
      return () => clearTimeout(timer);
    }
  }, [tutorialStep, isPaused]);

  // Completar tutorial y comenzar juego real
  const finishTutorial = () => {
    if (userConfig.selectedFarm) {
      completeTutorial(userConfig.selectedFarm);
    }
  };

  // El tutorial maneja su propia transición a través del store
  // No necesitamos mostrar el dashboard aquí

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-blue-900 relative">
      {/* Header con controles */}
      <motion.header
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-black/20 backdrop-blur-md border-b border-white/10 p-4"
      >
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          {/* Lado izquierdo */}
          <div className="flex items-center space-x-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={returnToMainMenu}
              className="flex items-center space-x-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            >
              <span className="text-xl">🏠</span>
              <span className="text-white">Menú</span>
            </motion.button>
            
            <div className="text-white font-bold">
              Día {gameDay}/365
            </div>
          </div>

          {/* Centro - Indicador de tutorial */}
          <div className="text-center">
            <div className="text-white font-bold text-lg">📚 TUTORIAL</div>
            <div className="text-blue-200 text-sm">
              Paso {tutorialStep + 1} de {tutorialSteps.length}
            </div>
          </div>

          {/* Lado derecho */}
          <div className="flex items-center space-x-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsPaused(!isPaused)}
              className="flex items-center space-x-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            >
              <span className="text-xl">{isPaused ? '▶️' : '⏸️'}</span>
              <span className="text-white">{isPaused ? 'Continuar' : 'Pausa'}</span>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowHelp(!showHelp)}
              className="flex items-center space-x-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            >
              <span className="text-xl">📚</span>
              <span className="text-white">Ayuda</span>
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* Contenido principal con overlay del tutorial */}
      <div className="relative">
        {/* Dashboard de fondo */}
        <div className={`transition-all duration-500 ${tutorialStep >= 0 ? 'opacity-70' : 'opacity-100'}`}>
          <WeatherDashboard />
        </div>

        {/* Overlay de tutorial */}
        <AnimatePresence>
          {currentStep && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 pointer-events-none"
            >
              {/* Destacar área específica según el paso */}
              <div className="relative h-full">
                {/* Spotlight effect */}
                <div className={`absolute inset-0 bg-black/60 pointer-events-none`}>
                  {/* Área destacada - esto se puede personalizar por paso */}
                  {currentStep.highlight === 'dashboard' && (
                    <div className="absolute top-20 left-4 right-4 bottom-4 border-4 border-yellow-400 rounded-xl shadow-lg shadow-yellow-400/50" />
                  )}
                  {currentStep.highlight === 'left-panel' && (
                    <div className="absolute top-20 left-4 w-80 bottom-4 border-4 border-yellow-400 rounded-xl shadow-lg shadow-yellow-400/50" />
                  )}
                  {currentStep.highlight === 'farm-view' && (
                    <div className="absolute top-20 left-96 right-80 bottom-32 border-4 border-yellow-400 rounded-xl shadow-lg shadow-yellow-400/50" />
                  )}
                  {currentStep.highlight === 'control-panel' && (
                    <div className="absolute bottom-4 left-96 right-4 h-28 border-4 border-yellow-400 rounded-xl shadow-lg shadow-yellow-400/50" />
                  )}
                </div>

                {/* Panel de instrucciones */}
                <motion.div
                  initial={{ x: -400, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -400, opacity: 0 }}
                  transition={{ type: "spring", damping: 20 }}
                  className="absolute top-32 left-8 bg-white/15 backdrop-blur-xl rounded-2xl p-6 border border-white/30 max-w-sm pointer-events-auto"
                >
                  <div className="mb-4">
                    <h3 className="text-white text-xl font-bold mb-2">
                      {currentStep.title}
                    </h3>
                    <p className="text-blue-100 text-sm leading-relaxed mb-4">
                      {currentStep.description}
                    </p>
                    <div className="text-yellow-300 text-sm font-medium">
                      💡 {currentStep.action}
                    </div>
                  </div>

                  {/* Barra de progreso */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-white/60 mb-1">
                      <span>Progreso</span>
                      <span>{Math.round((tutorialStep + 1) / tutorialSteps.length * 100)}%</span>
                    </div>
                    <div className="w-full bg-white/20 rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(tutorialStep + 1) / tutorialSteps.length * 100}%` }}
                        className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full"
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                  </div>

                  {/* Controles */}
                  <div className="flex space-x-3">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setTutorialStep(Math.max(0, tutorialStep - 1))}
                      disabled={tutorialStep === 0}
                      className="flex-1 bg-white/20 hover:bg-white/30 disabled:opacity-50 text-white text-sm py-2 px-4 rounded-lg transition-colors"
                    >
                      ← Anterior
                    </motion.button>
                    
                    {tutorialStep === tutorialSteps.length - 1 ? (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={finishTutorial}
                        className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white text-sm py-2 px-4 rounded-lg transition-colors font-bold"
                      >
                        🚀 ¡Empezar!
                      </motion.button>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setTutorialStep(tutorialStep + 1)}
                        className="flex-1 bg-blue-500 hover:bg-blue-600 text-white text-sm py-2 px-4 rounded-lg transition-colors"
                      >
                        Siguiente →
                      </motion.button>
                    )}
                  </div>

                  {/* Botón saltar tutorial */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={finishTutorial}
                    className="w-full mt-3 text-white/60 hover:text-white text-xs underline transition-colors"
                  >
                    Saltar tutorial
                  </motion.button>
                </motion.div>

                {/* Indicador Don Carlos */}
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 1, type: "spring" }}
                  className="absolute bottom-40 right-1/3 pointer-events-auto"
                >
                  <div className="bg-white/20 backdrop-blur-md rounded-full p-4 border border-white/30">
                    <div className="text-4xl animate-bounce">👨‍🌾</div>
                  </div>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 1.5 }}
                    className="absolute -top-16 -left-8 bg-white/90 rounded-xl p-2 border border-white/40 shadow-lg"
                  >
                    <div className="text-black text-xs font-medium whitespace-nowrap">
                      ¡Hola! Soy Don Carlos 👋
                    </div>
                    <div className="absolute bottom-0 left-6 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white/90"></div>
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modal de ayuda */}
      <AnimatePresence>
        {showHelp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
            onClick={() => setShowHelp(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white/15 backdrop-blur-xl rounded-2xl p-8 border border-white/30 max-w-lg w-full"
            >
              <h3 className="text-white text-2xl font-bold mb-4">📚 Ayuda del Tutorial</h3>
              <div className="space-y-4 text-blue-100">
                <div>
                  <h4 className="font-bold text-white mb-1">🎯 Objetivo:</h4>
                  <p className="text-sm">Aprende a usar datos de NASA para tomar decisiones agrícolas inteligentes</p>
                </div>
                <div>
                  <h4 className="font-bold text-white mb-1">⌨️ Controles:</h4>
                  <ul className="text-sm space-y-1">
                    <li>• Usa los botones Anterior/Siguiente para navegar</li>
                    <li>• Pausa/Continúa en cualquier momento</li>
                    <li>• Puedes saltar el tutorial si ya conoces el juego</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-white mb-1">🛰️ Datos NASA:</h4>
                  <p className="text-sm">Todos los datos climáticos y de suelo son reales y actualizados</p>
                </div>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowHelp(false)}
                className="w-full mt-6 bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-xl transition-colors"
              >
                Entendido
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GameTutorial;
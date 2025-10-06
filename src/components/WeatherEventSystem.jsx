import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore.js';

/**
 * Sistema de Eventos Climáticos Dinámicos
 * Basado en datos GPM de NASA - Convierte crisis en oportunidades
 */
const WeatherEventSystem = () => {
  const { 
    currentWeatherEvent,
    resolveWeatherEvent,
    addNotification 
  } = useGameStore();

  const [showEventAnimation, setShowEventAnimation] = useState(false);
  const [eventResult, setEventResult] = useState(null);

  // Animación de entrada del evento
  useEffect(() => {
    if (currentWeatherEvent) {
      setShowEventAnimation(true);
      // Auto-hide después de 10 segundos si no se actúa
      const autoHideTimer = setTimeout(() => {
        if (currentWeatherEvent) {
          handleEventChoice('ignore');
        }
      }, 15000);
      return () => clearTimeout(autoHideTimer);
    }
  }, [currentWeatherEvent]);

  // Manejar elección del jugador
  const handleEventChoice = async (choice) => {
    if (!currentWeatherEvent) return;
    
    const result = await resolveWeatherEvent(choice);
    setEventResult(result);
    
    // Mostrar resultado por 4 segundos
    setTimeout(() => {
      setEventResult(null);
      setShowEventAnimation(false);
    }, 4000);
  };

  // Obtener color del evento según severidad
  const getEventColor = (severity) => {
    switch (severity) {
      case 'extreme': return 'from-red-600 to-red-800';
      case 'severe': return 'from-orange-500 to-red-600';
      case 'moderate': return 'from-yellow-500 to-orange-500';
      case 'mild': return 'from-blue-500 to-blue-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  // Obtener ícono animado del evento
  const getEventIcon = (type) => {
    switch (type) {
      case 'heavy_rain': return '🌧️';
      case 'drought': return '🌵';
      case 'storm': return '⛈️';
      case 'hail': return '🧊';
      case 'flood': return '🌊';
      case 'extreme_heat': return '🔥';
      case 'frost': return '❄️';
      default: return '🌦️';
    }
  };

  if (!currentWeatherEvent) return null;

  return (
    <>
      {/* Evento Climático Principal */}
      <AnimatePresence>
        {showEventAnimation && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 100 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -100 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            {/* Panel principal del evento */}
            <motion.div
              initial={{ rotateX: -15, opacity: 0 }}
              animate={{ rotateX: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden"
            >
              {/* Header con gradiente dinámico */}
              <div className={`bg-gradient-to-r ${getEventColor(currentWeatherEvent.severity)} text-white p-6 text-center relative overflow-hidden`}>
                {/* Efecto de lluvia animado */}
                <div className="absolute inset-0 opacity-20">
                  {Array.from({ length: 20 }).map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-0.5 h-8 bg-white rounded-full"
                      style={{
                        left: `${Math.random() * 100}%`,
                        top: -20
                      }}
                      animate={{
                        y: [0, 300],
                        opacity: [0, 1, 0]
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        delay: Math.random() * 2,
                        ease: "linear"
                      }}
                    />
                  ))}
                </div>
                
                <motion.div
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="text-6xl mb-4"
                >
                  {getEventIcon(currentWeatherEvent.type)}
                </motion.div>
                
                <h2 className="text-2xl font-bold mb-2">
                  ¡Evento Climático Detectado!
                </h2>
                <p className="text-lg opacity-90">
                  {currentWeatherEvent.title}
                </p>
                <div className="text-sm mt-2 opacity-80">
                  📡 Detectado por {currentWeatherEvent.dataSource}
                </div>
              </div>

              {/* Contenido del evento */}
              <div className="p-6">
                {/* Descripción de la situación */}
                <div className="mb-6">
                  <div className="flex items-center mb-3">
                    <span className="text-2xl mr-3">📊</span>
                    <h3 className="text-xl font-semibold text-gray-800">
                      Situación Actual
                    </h3>
                  </div>
                  <div className="bg-gray-100 rounded-lg p-4">
                    <p className="text-gray-700 mb-4">{currentWeatherEvent.description}</p>
                    
                    {/* Datos GPM en tiempo real */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {currentWeatherEvent.gpmData.map((data, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="text-center p-3 bg-white rounded-lg shadow-sm"
                        >
                          <div className="text-2xl mb-1">{data.icon}</div>
                          <div className="font-bold text-lg text-gray-800">
                            {data.value}{data.unit}
                          </div>
                          <div className="text-xs text-gray-600">{data.label}</div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Oportunidades y riesgos */}
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  {/* Oportunidades */}
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h4 className="font-semibold text-green-800 mb-3 flex items-center">
                      <span className="mr-2">🌟</span>
                      Oportunidades
                    </h4>
                    <ul className="space-y-2">
                      {currentWeatherEvent.opportunities.map((opp, index) => (
                        <li key={index} className="text-sm text-green-700 flex items-start">
                          <span className="mr-2 mt-0.5">✓</span>
                          {opp}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Riesgos */}
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h4 className="font-semibold text-red-800 mb-3 flex items-center">
                      <span className="mr-2">⚠️</span>
                      Riesgos
                    </h4>
                    <ul className="space-y-2">
                      {currentWeatherEvent.risks.map((risk, index) => (
                        <li key={index} className="text-sm text-red-700 flex items-start">
                          <span className="mr-2 mt-0.5">✗</span>
                          {risk}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Opciones de acción */}
                <div className="mb-6">
                  <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <span className="mr-2">🎯</span>
                    ¿Cómo Responder?
                  </h4>
                  <div className="grid gap-3">
                    {currentWeatherEvent.actions.map((action, index) => (
                      <motion.button
                        key={action.id}
                        whileHover={{ scale: 1.02, x: 5 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleEventChoice(action.id)}
                        className={`p-4 rounded-lg border-2 text-left transition-all ${
                          action.type === 'opportunity' 
                            ? 'border-green-300 hover:border-green-500 hover:bg-green-50' 
                            : action.type === 'protection'
                            ? 'border-blue-300 hover:border-blue-500 hover:bg-blue-50'
                            : 'border-gray-300 hover:border-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-start space-x-3">
                          <span className="text-2xl">{action.icon}</span>
                          <div className="flex-1">
                            <div className="font-semibold text-gray-800 mb-1">
                              {action.title}
                            </div>
                            <div className="text-sm text-gray-600 mb-2">
                              {action.description}
                            </div>
                            <div className="flex items-center space-x-3 text-xs">
                              <span className={`px-2 py-1 rounded ${
                                action.type === 'opportunity' ? 'bg-green-100 text-green-800' :
                                action.type === 'protection' ? 'bg-blue-100 text-blue-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {action.impact}
                              </span>
                              <span className="text-gray-500">
                                Costo: {action.cost}
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Información científica */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h5 className="font-semibold text-blue-800 mb-2 flex items-center">
                    <span className="mr-2">🛰️</span>
                    Datos NASA GPM
                  </h5>
                  <p className="text-sm text-blue-700">
                    {currentWeatherEvent.scientificInfo}
                  </p>
                </div>

                {/* Contador regresivo */}
                <div className="mt-4 text-center">
                  <motion.div
                    initial={{ width: "100%" }}
                    animate={{ width: "0%" }}
                    transition={{ duration: 15, ease: "linear" }}
                    className="h-2 bg-red-500 rounded-full mx-auto mb-2"
                    style={{ maxWidth: "200px" }}
                  />
                  <p className="text-xs text-gray-500">
                    El evento se auto-resuelve en 15 segundos si no actúas
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Resultado del Evento */}
      <AnimatePresence>
        {eventResult && (
          <motion.div
            initial={{ opacity: 0, x: 300, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 300, scale: 0.8 }}
            className="fixed top-4 right-4 bg-white rounded-xl shadow-2xl p-6 max-w-sm z-60 border-l-4 border-blue-500"
          >
            <div className="flex items-start space-x-3">
              <motion.div
                animate={{ 
                  rotate: [0, 360],
                  scale: [1, 1.2, 1]
                }}
                transition={{ duration: 1 }}
                className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-lg ${
                  eventResult.success ? 'bg-green-500' : eventResult.missed ? 'bg-yellow-500' : 'bg-red-500'
                }`}
              >
                {eventResult.success ? '🎉' : eventResult.missed ? '⏰' : '😔'}
              </motion.div>
              
              <div className="flex-1">
                <h5 className="font-bold text-gray-800 mb-2">
                  {eventResult.success ? '¡Éxito!' : eventResult.missed ? 'Tiempo Agotado' : 'Resultado'}
                </h5>
                <p className="text-sm text-gray-600 mb-3">
                  {eventResult.message}
                </p>
                
                {/* Cambios en recursos */}
                {eventResult.changes && Object.keys(eventResult.changes).length > 0 && (
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-gray-500 mb-2">Cambios:</div>
                    {Object.entries(eventResult.changes).map(([key, value]) => (
                      <div key={key} className="flex justify-between text-xs">
                        <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                        <span className={`font-semibold ${value > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {value > 0 ? '+' : ''}{value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Bonus de oportunidad */}
                {eventResult.opportunityBonus && (
                  <div className="mt-3 p-2 bg-yellow-100 rounded-lg">
                    <div className="text-xs font-semibold text-yellow-800">¡Bonus de Oportunidad!</div>
                    <div className="text-xs text-yellow-700">{eventResult.opportunityBonus}</div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default WeatherEventSystem;
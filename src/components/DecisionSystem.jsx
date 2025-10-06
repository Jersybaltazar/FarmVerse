import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore.js';

/**
 * Sistema de Toma de Decisiones con Datos NASA
 * Presenta decisiones críticas cada 2-3 días basadas en condiciones reales
 */
const DecisionSystem = () => {
  const { 
    gameDay, 
    weatherData, 
    farm, 
    currentDecision,
    makeDecision,
    addNotification 
  } = useGameStore();

  const [showConsequences, setShowConsequences] = useState(false);
  const [lastDecisionResult, setLastDecisionResult] = useState(null);

  // Efectos visuales para las consecuencias
  useEffect(() => {
    if (lastDecisionResult) {
      setShowConsequences(true);
      const timer = setTimeout(() => {
        setShowConsequences(false);
        setLastDecisionResult(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [lastDecisionResult]);

  // Manejar decisión del jugador
  const handleDecision = async (choice) => {
    const result = await makeDecision(choice);
    setLastDecisionResult(result);
    
    // Mostrar notificación inmediata
    addNotification(
      `Decisión tomada: ${choice}. ${result.immediateEffect}`,
      result.success ? 'success' : 'warning'
    );
  };

  // Obtener color según severity de la decisión
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-500';
      case 'important': return 'bg-yellow-500';
      case 'moderate': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  // Obtener ícono según el tipo de decisión
  const getDecisionIcon = (type) => {
    switch (type) {
      case 'irrigation': return '💧';
      case 'fertilizer': return '🌿';
      case 'harvest': return '🌾';
      case 'weather': return '🌦️';
      case 'pest': return '🐛';
      default: return '⚠️';
    }
  };

  if (!currentDecision) {
    return null;
  }

  return (
    <>
      {/* Panel Principal de Decisión */}
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -50 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        >
          <motion.div
            initial={{ rotateY: -15 }}
            animate={{ rotateY: 0 }}
            className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className={`${getSeverityColor(currentDecision.severity)} text-white p-6 rounded-t-xl`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-3xl">{getDecisionIcon(currentDecision.type)}</span>
                  <div>
                    <h3 className="text-xl font-bold">Decisión Crítica - Día {gameDay}</h3>
                    <p className="text-sm opacity-90">
                      Basado en datos NASA {currentDecision.dataSource}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm opacity-90">Severidad</div>
                  <div className="font-bold capitalize">{currentDecision.severity}</div>
                </div>
              </div>
            </div>

            {/* Contenido de la decisión */}
            <div className="p-6">
              {/* Situación actual */}
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-3">
                  📊 Situación Actual
                </h4>
                <div className="bg-gray-100 rounded-lg p-4">
                  <p className="text-gray-700 mb-3">{currentDecision.situation}</p>
                  
                  {/* Datos NASA relevantes */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    {currentDecision.nasaData.map((data, index) => (
                      <div key={index} className="text-center">
                        <div className="text-2xl mb-1">{data.icon}</div>
                        <div className="font-semibold">{data.value}{data.unit}</div>
                        <div className="text-gray-600">{data.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pregunta principal */}
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-3">
                  ❓ Decisión Requerida
                </h4>
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                  <p className="text-blue-800 font-medium">{currentDecision.question}</p>
                </div>
              </div>

              {/* Opciones disponibles */}
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-800 mb-3">
                  🎯 Opciones Disponibles
                </h4>
                <div className="space-y-3">
                  {currentDecision.options.map((option, index) => (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.02, x: 5 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleDecision(option.id)}
                      className="w-full text-left p-4 rounded-lg border-2 border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-all"
                    >
                      <div className="flex items-start space-x-3">
                        <span className="text-2xl">{option.icon}</span>
                        <div className="flex-1">
                          <div className="font-semibold text-gray-800">{option.title}</div>
                          <div className="text-sm text-gray-600 mt-1">{option.description}</div>
                          <div className="flex items-center mt-2 space-x-4">
                            <div className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                              Costo: {option.cost}
                            </div>
                            <div className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                              Riesgo: {option.risk}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Información científica */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h5 className="font-semibold text-yellow-800 mb-2">
                  🛰️ Información NASA
                </h5>
                <p className="text-sm text-yellow-700">{currentDecision.scientificInfo}</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Panel de Consecuencias */}
      <AnimatePresence>
        {showConsequences && lastDecisionResult && (
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className="fixed top-4 right-4 bg-white rounded-lg shadow-xl p-6 max-w-md z-60"
          >
            <div className="flex items-start space-x-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                lastDecisionResult.success ? 'bg-green-500' : 'bg-red-500'
              }`}>
                <span className="text-white text-sm">
                  {lastDecisionResult.success ? '✓' : '✗'}
                </span>
              </div>
              <div className="flex-1">
                <h5 className="font-semibold text-gray-800 mb-2">
                  Consecuencias Inmediatas
                </h5>
                <p className="text-sm text-gray-600 mb-3">
                  {lastDecisionResult.immediateEffect}
                </p>
                
                {/* Cambios en NDVI y métricas */}
                {lastDecisionResult.metrics && (
                  <div className="space-y-2">
                    {Object.entries(lastDecisionResult.metrics).map(([key, value]) => (
                      <div key={key} className="flex justify-between text-xs">
                        <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                        <span className={value > 0 ? 'text-green-600' : 'text-red-600'}>
                          {value > 0 ? '+' : ''}{value}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Efecto a largo plazo */}
                {lastDecisionResult.longTermEffect && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="text-xs text-gray-500 mb-1">Efecto a largo plazo:</div>
                    <div className="text-xs text-gray-700">{lastDecisionResult.longTermEffect}</div>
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

export default DecisionSystem;
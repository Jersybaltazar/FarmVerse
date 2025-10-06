import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore.js';

/**
 * PANTALLA 8: EVENTO CLIMÁTICO
 * Gestiona crisis meteorológicas usando datos NASA POWER
 * Incluye alerta, análisis de impacto y opciones de acción
 */
const WeatherCrisisEvent = ({ crisisData, onActionSelected, onClose }) => {
  const { weatherData, gameDay } = useGameStore();
  const [showActions, setShowActions] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(crisisData.timeLimit || 21600); // 6 horas en segundos
  const [selectedAction, setSelectedAction] = useState(null);

  // Countdown timer
  useEffect(() => {
    if (timeRemaining > 0) {
      const timer = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      // Tiempo agotado - ejecutar acción por defecto
      onActionSelected('nothing');
    }
  }, [timeRemaining, onActionSelected]);

  // Formatear tiempo restante
  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Definir tipos de crisis y sus características
  const crisisTypes = {
    frost: {
      icon: '❄️',
      name: 'HELADA DETECTADA',
      description: 'Temperatura extremadamente baja',
      nasaSource: 'NASA POWER',
      impact: {
        crop: 'Flores de café pueden morir',
        loss: '30-40% cosecha',
        economic: 'S/. 5,000'
      },
      donCarlosMessage: "¡Esto nunca pasa en noviembre! SENAMHI recomienda riego nocturno para proteger las raíces...",
      actions: [
        {
          id: 'nightIrrigation',
          icon: '🔥',
          name: 'RIEGO NOCTURNO',
          tag: 'Recomendado',
          cost: { water: 800, money: 100 },
          protection: 90,
          time: 4,
          source: 'Basado en guía SENAMHI',
          description: 'El agua tibia protege las raíces del frío extremo'
        },
        {
          id: 'thermalNets',
          icon: '🛡️',
          name: 'MALLAS TÉRMICAS',
          tag: 'Permanente',
          cost: { money: 500 },
          protection: 70,
          time: 6,
          source: 'Tecnología probada',
          description: 'Instalación permanente, protege futuras heladas'
        },
        {
          id: 'nothing',
          icon: '🎲',
          name: 'NO HACER NADA',
          tag: 'Arriesgado',
          cost: { money: 0 },
          protection: 10,
          time: 0,
          risk: 'Pérdida 40% cultivo',
          description: 'Confiar en que la helada no sea tan severa'
        }
      ]
    },
    drought: {
      icon: '🌵',
      name: 'SEQUÍA SEVERA',
      description: 'Falta crítica de precipitación',
      nasaSource: 'NASA GPM',
      impact: {
        crop: 'Estrés hídrico en plantas',
        loss: '25-35% cosecha',
        economic: 'S/. 4,000'
      },
      donCarlosMessage: "Llevamos 3 semanas sin lluvia. Los datos satelitales confirman que la sequía continuará...",
      actions: [
        {
          id: 'intensiveIrrigation',
          icon: '💧',
          name: 'RIEGO INTENSIVO',
          tag: 'Recomendado',
          cost: { water: 1200, money: 200 },
          protection: 85,
          time: 2,
          source: 'Protocolo anti-sequía',
          description: 'Riego profundo para mantener humedad del suelo'
        },
        {
          id: 'mulching',
          icon: '🍂',
          name: 'MULCHING',
          tag: 'Sostenible',
          cost: { money: 300 },
          protection: 60,
          time: 8,
          source: 'Práctica orgánica',
          description: 'Cobertura orgánica reduce evaporación'
        },
        {
          id: 'nothing',
          icon: '🎲',
          name: 'ESPERAR LLUVIA',
          tag: 'Arriesgado',
          cost: { money: 0 },
          protection: 15,
          time: 0,
          risk: 'Pérdida 35% cultivo',
          description: 'Esperar que cambien las condiciones'
        }
      ]
    }
  };

  const currentCrisis = crisisTypes[crisisData.type] || crisisTypes.frost;

  // Ejecutar acción seleccionada
  const handleActionSelect = (action) => {
    setSelectedAction(action);
    onActionSelected(action);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
    >
      {/* Efectos de alerta */}
      <motion.div
        animate={{
          backgroundColor: ['rgba(239, 68, 68, 0.1)', 'rgba(239, 68, 68, 0.3)', 'rgba(239, 68, 68, 0.1)']
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute inset-0"
      />

      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: 50 }}
        className="bg-white/10 backdrop-blur-xl rounded-3xl border-2 border-red-500/50 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
      >
        {!showActions ? (
          // PANTALLA DE ALERTA
          <div className="p-8 text-center">
            {/* Header de alerta */}
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="mb-8"
            >
              <div className="text-red-400 text-6xl mb-4">⚠️</div>
              <h1 className="text-white text-3xl font-bold mb-2">
                ¡ALERTA CLIMÁTICA!
              </h1>
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-32 h-1 bg-red-500 mx-auto rounded-full"
              />
            </motion.div>

            {/* Tipo de crisis */}
            <div className="mb-8">
              <div className="text-6xl mb-4">{currentCrisis.icon}</div>
              <h2 className="text-white text-2xl font-bold mb-2">
                {currentCrisis.name}
              </h2>
            </div>

            {/* Predicción NASA */}
            <div className="bg-white/5 rounded-2xl p-6 mb-6 border border-white/20">
              <h3 className="text-white text-lg font-bold mb-4 flex items-center justify-center">
                <span className="text-2xl mr-2">🛰️</span>
                {currentCrisis.nasaSource} predice:
              </h3>
              <div className="space-y-2 text-white text-left">
                <div className="flex justify-between">
                  <span>Temperatura mínima:</span>
                  <span className="font-bold">{crisisData.minTemp || '3°C'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Hora crítica:</span>
                  <span className="font-bold">{crisisData.criticalTime || 'Mañana 5:00 AM'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Probabilidad:</span>
                  <span className="font-bold text-red-400">{crisisData.probability || '85%'}</span>
                </div>
              </div>
            </div>

            {/* Impacto esperado */}
            <div className="bg-red-900/20 rounded-2xl p-6 mb-6 border border-red-500/30">
              <h3 className="text-white text-lg font-bold mb-4 flex items-center justify-center">
                <span className="text-2xl mr-2">📊</span>
                Impacto esperado:
              </h3>
              <div className="space-y-2 text-red-100 text-left">
                <div className="flex items-center">
                  <span className="text-red-400 mr-2">•</span>
                  <span>{currentCrisis.impact.crop}</span>
                </div>
                <div className="flex items-center">
                  <span className="text-red-400 mr-2">•</span>
                  <span>Pérdida estimada: {currentCrisis.impact.loss}</span>
                </div>
                <div className="flex items-center">
                  <span className="text-red-400 mr-2">•</span>
                  <span>Daño económico: {currentCrisis.impact.economic}</span>
                </div>
              </div>
            </div>

            {/* Mensaje de Don Carlos */}
            <div className="bg-white/10 rounded-2xl p-6 mb-6 border border-white/20">
              <div className="flex items-start space-x-4">
                <div className="text-3xl">👨‍🌾</div>
                <div className="text-left">
                  <div className="text-white font-bold mb-2">Don Carlos:</div>
                  <p className="text-blue-100 italic leading-relaxed">
                    "{currentCrisis.donCarlosMessage}"
                  </p>
                </div>
              </div>
            </div>

            {/* Tiempo restante */}
            <div className="mb-8">
              <div className="text-white/60 mb-2">Tiempo para decidir:</div>
              <motion.div
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="text-orange-400 text-2xl font-bold"
              >
                {formatTime(timeRemaining)}
              </motion.div>
            </div>

            {/* Botón ver opciones */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowActions(true)}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold text-lg py-4 px-8 rounded-2xl transition-all duration-300 shadow-lg"
            >
              VER OPCIONES DE ACCIÓN →
            </motion.button>
          </div>
        ) : (
          // PANEL DE DECISIÓN
          <div className="p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <h2 className="text-white text-2xl font-bold mb-4">
                ¿CÓMO PROTEGER EL CAFETAL?
              </h2>
              <div className="flex justify-center items-center space-x-4 text-orange-400">
                <span className="text-2xl">⏰</span>
                <span className="font-bold">Tiempo restante: {formatTime(timeRemaining)}</span>
              </div>
            </div>

            {/* Opciones de acción */}
            <div className="space-y-4 mb-8">
              {currentCrisis.actions.map((action, index) => (
                <motion.div
                  key={action.id}
                  initial={{ x: -50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-white/5 rounded-2xl p-6 border-2 transition-all cursor-pointer ${
                    selectedAction?.id === action.id
                      ? 'border-green-500 bg-green-500/10'
                      : 'border-white/20 hover:border-white/40 hover:bg-white/10'
                  }`}
                  onClick={() => setSelectedAction(action)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <span className="text-3xl">{action.icon}</span>
                      <div>
                        <h3 className="text-white text-lg font-bold">
                          {action.name}
                        </h3>
                        {action.tag && (
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            action.tag === 'Recomendado' ? 'bg-green-500/20 text-green-400' :
                            action.tag === 'Arriesgado' ? 'bg-red-500/20 text-red-400' :
                            'bg-blue-500/20 text-blue-400'
                          }`}>
                            {action.tag}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div className="space-y-1">
                      <div className="text-white/60">Costo:</div>
                      <div className="text-white">
                        {action.cost.water && `${action.cost.water}L agua, `}
                        S/. {action.cost.money}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-white/60">Protección:</div>
                      <div className={`font-bold ${
                        action.protection >= 80 ? 'text-green-400' :
                        action.protection >= 50 ? 'text-yellow-400' :
                        'text-red-400'
                      }`}>
                        {action.protection}%
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-white/60">Tiempo:</div>
                      <div className="text-white">{action.time} horas</div>
                    </div>
                    <div className="space-y-1">
                      {action.risk ? (
                        <>
                          <div className="text-white/60">Riesgo:</div>
                          <div className="text-red-400">{action.risk}</div>
                        </>
                      ) : (
                        <>
                          <div className="text-white/60">Fuente:</div>
                          <div className="text-green-400 text-xs">{action.source}</div>
                        </>
                      )}
                    </div>
                  </div>

                  <p className="text-blue-100 text-sm leading-relaxed">
                    {action.description}
                  </p>

                  {action.source && action.tag === 'Recomendado' && (
                    <div className="mt-3 flex items-center text-green-400 text-sm">
                      <span className="mr-2">✅</span>
                      <span>{action.source}</span>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Botones de acción */}
            <div className="flex space-x-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowActions(false)}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white font-bold py-3 px-6 rounded-xl transition-colors"
              >
                ← Volver
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => selectedAction && handleActionSelect(selectedAction)}
                disabled={!selectedAction}
                className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-xl transition-all duration-300"
              >
                {selectedAction ? `Ejecutar ${selectedAction.name}` : 'Selecciona una opción'}
              </motion.button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default WeatherCrisisEvent;
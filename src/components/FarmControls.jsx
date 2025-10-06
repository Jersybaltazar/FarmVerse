import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore.js';

/**
 * Panel de controles del juego para interactuar con la granja
 * Implementa mecánicas básicas de plantar/cosechar
 */
const FarmControls = () => {
  const {
    gameDay,
    farm,
    weatherData,
    nextDay,
    irrigateCrops,
    applyFertilizer,
    addNotification
  } = useGameStore();

  const [selectedAction, setSelectedAction] = useState(null);

  // Obtener datos del día actual
  const todayWeather = weatherData?.dailyData?.[Math.min(gameDay - 1, weatherData.dailyData.length - 1)] || {};

  const handlePlantCrops = () => {
    if (farm.money >= 100) {
      // Lógica para plantar cultivos
      addNotification('🌱 Cultivos plantados exitosamente', 'success');
      setSelectedAction('plant');
      setTimeout(() => setSelectedAction(null), 1000);
    } else {
      addNotification('💰 No tienes suficiente dinero para plantar', 'error');
    }
  };

  const handleIrrigate = () => {
    if (farm.water >= 10) {
      irrigateCrops();
      addNotification('💧 Riego aplicado exitosamente', 'success');
      setSelectedAction('water');
      setTimeout(() => setSelectedAction(null), 1000);
    } else {
      addNotification('💧 No tienes suficiente agua', 'error');
    }
  };

  const handleFertilize = () => {
    if (farm.money >= 50) {
      applyFertilizer();
      addNotification('🌿 Fertilizante aplicado exitosamente', 'success');
      setSelectedAction('fertilize');
      setTimeout(() => setSelectedAction(null), 1000);
    } else {
      addNotification('💰 No tienes suficiente dinero para fertilizar', 'error');
    }
  };

  const handleHarvest = () => {
    if (farm.cropHealth > 0.7) {
      // Lógica de cosecha
      const harvestYield = Math.floor(farm.cropHealth * 100 * (1 + (todayWeather.temperature - 20) / 50));
      const income = harvestYield * 5; // $5 por unidad
      
      addNotification(`🌾 ¡Cosecha exitosa! +$${income} (${harvestYield} unidades)`, 'success');
      setSelectedAction('harvest');
      setTimeout(() => setSelectedAction(null), 1000);
    } else {
      addNotification('🌾 Los cultivos no están listos para cosechar', 'warning');
    }
  };

  const handleNextDay = () => {
    nextDay();
    addNotification(`📅 Avanzaste al día ${gameDay + 1}`, 'info');
  };

  // Determinar recomendaciones basadas en datos NASA
  const getRecommendations = () => {
    const recommendations = [];
    
    if (farm.soilMoisture < 0.2) {
      recommendations.push({
        icon: '💧',
        text: 'Nivel de humedad bajo - Se recomienda riego',
        action: 'irrigate',
        priority: 'high'
      });
    }
    
    if (todayWeather.temperature > 30) {
      recommendations.push({
        icon: '🔥',
        text: 'Temperatura alta - Protege tus cultivos',
        action: 'shade',  
        priority: 'medium'
      });
    }
    
    if (farm.cropHealth < 0.6) {
      recommendations.push({
        icon: '🌿',
        text: 'Salud de cultivos baja - Considera fertilizar',
        action: 'fertilize',
        priority: 'high'
      });
    }

    if (todayWeather.irrigationRecommendation) {
      recommendations.push({
        icon: '🛰️',
        text: 'NASA recomienda riego por datos SMAP',
        action: 'irrigate',
        priority: 'high'
      });
    }

    return recommendations;
  };

  const recommendations = getRecommendations();

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-white">🚜 Controles de Granja</h3>
        <div className="text-sm text-blue-200">
          Día {gameDay} • {todayWeather.temperature || '--'}°C
        </div>
      </div>

      {/* Recursos actuales */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white/10 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-green-400">${farm.money}</div>
          <div className="text-xs text-green-200">Dinero</div>
        </div>
        <div className="bg-white/10 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-blue-400">{farm.water}</div>
          <div className="text-xs text-blue-200">Agua (L)</div>
        </div>
        <div className="bg-white/10 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-yellow-400">{Math.round(farm.cropHealth * 100)}%</div>
          <div className="text-xs text-yellow-200">Salud</div>
        </div>
      </div>

      {/* Recomendaciones NASA */}
      {recommendations.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-bold text-white mb-3">🛰️ Recomendaciones NASA</h4>
          <div className="space-y-2">
            {recommendations.map((rec, index) => (
              <motion.div
                key={index}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
                className={`flex items-center space-x-2 p-2 rounded-lg text-sm ${
                  rec.priority === 'high' ? 'bg-red-500/20 border border-red-500/30' :
                  rec.priority === 'medium' ? 'bg-yellow-500/20 border border-yellow-500/30' :
                  'bg-blue-500/20 border border-blue-500/30'
                }`}
              >
                <span className="text-lg">{rec.icon}</span>
                <span className="text-white flex-1">{rec.text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Acciones principales */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handlePlantCrops}
          className={`bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg transition-all flex items-center justify-center space-x-2 ${
            selectedAction === 'plant' ? 'ring-2 ring-white' : ''
          }`}
          disabled={farm.money < 100}
        >
          <span>🌱</span>
          <span>Plantar</span>
          <span className="text-xs opacity-75">($100)</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleIrrigate}
          className={`bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-lg transition-all flex items-center justify-center space-x-2 ${
            selectedAction === 'water' ? 'ring-2 ring-white' : ''
          }`}
          disabled={farm.water < 10}
        >
          <span>💧</span>
          <span>Regar</span>
          <span className="text-xs opacity-75">(10L)</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleFertilize}
          className={`bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-4 rounded-lg transition-all flex items-center justify-center space-x-2 ${
            selectedAction === 'fertilize' ? 'ring-2 ring-white' : ''
          }`}
          disabled={farm.money < 50}
        >
          <span>🌿</span>
          <span>Fertilizar</span>
          <span className="text-xs opacity-75">($50)</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleHarvest}
          className={`bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-4 rounded-lg transition-all flex items-center justify-center space-x-2 ${
            selectedAction === 'harvest' ? 'ring-2 ring-white' : ''
          }`}
          disabled={farm.cropHealth < 0.7}
        >
          <span>🌾</span>
          <span>Cosechar</span>
          <span className="text-xs opacity-75">(70%+)</span>
        </motion.button>
      </div>

      {/* Control de tiempo */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleNextDay}
        className="w-full bg-purple-500 hover:bg-purple-600 text-white font-bold py-3 px-4 rounded-lg transition-all flex items-center justify-center space-x-2"
      >
        <span>⏰</span>
        <span>Avanzar al Día {gameDay + 1}</span>
      </motion.button>

      {/* Información adicional */}
      <div className="mt-4 text-xs text-blue-300 text-center">
        💡 Las decisiones afectan tu rendimiento. Usa datos NASA para optimizar.
      </div>
    </div>
  );
};

export default FarmControls;
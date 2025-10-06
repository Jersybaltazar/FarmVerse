import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore.js';

/**
 * Vista de la granja con cultivos
 */
const FarmView = () => {
  const { farm, gameDay } = useGameStore();

  const getCropStageIcon = (stage) => {
    switch (stage) {
      case 'seedling': return '🌱';
      case 'sprouting': return '🌿';
      case 'growing': return '🌾';
      case 'mature': return '🌽';
      default: return '🌱';
    }
  };

  const getCropHealthColor = (health) => {
    if (health > 0.8) return 'text-green-400';
    if (health > 0.6) return 'text-yellow-400';  
    if (health > 0.4) return 'text-orange-400';
    return 'text-red-400';
  };

  const getSoilMoistureColor = (moisture) => {
    if (moisture > 0.3) return 'bg-blue-400';
    if (moisture > 0.2) return 'bg-green-400';  
    if (moisture > 0.1) return 'bg-yellow-400';
    return 'bg-red-400';
  };

  return (
    <div className="space-y-6">
      {/* Vista de la granja */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white/10 backdrop-blur-md rounded-lg p-6"
      >
        <h3 className="text-xl font-bold text-white mb-4 flex items-center">
          🚜 Mi Granja - Día {gameDay}
        </h3>

        {/* Campo de cultivos */}
        <div className="bg-soil-brown/20 rounded-lg p-6 mb-6">
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {farm.crops.map((crop, index) => (
              <motion.div
                key={crop.id}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="text-center p-4 bg-white/10 rounded-lg"
              >
                <div className="text-4xl mb-2">
                  {getCropStageIcon(crop.stage)}
                </div>
                <div className={`text-sm font-bold ${getCropHealthColor(crop.health)}`}>
                  {Math.round(crop.health * 100)}%
                </div>
                <div className="text-xs text-blue-200 mt-1">
                  {crop.stage}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Indicadores del suelo */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Humedad del suelo */}
          <div className="bg-white/10 rounded-lg p-4">
            <h4 className="text-white font-bold mb-2">💧 Humedad del Suelo</h4>
            <div className="w-full bg-gray-600 rounded-full h-4 mb-2">
              <div 
                className={`h-4 rounded-full transition-all duration-500 ${getSoilMoistureColor(farm.soilMoisture)}`}
                style={{ width: `${(farm.soilMoisture / 0.5) * 100}%` }}
              ></div>
            </div>
            <div className="text-sm text-blue-200">
              {Math.round(farm.soilMoisture * 100)}% - {
                farm.soilMoisture > 0.3 ? 'Óptimo' :
                farm.soilMoisture > 0.2 ? 'Bueno' :
                farm.soilMoisture > 0.1 ? 'Bajo' : 'Crítico'
              }
            </div>
          </div>

          {/* Salud general */}
          <div className="bg-white/10 rounded-lg p-4">
            <h4 className="text-white font-bold mb-2">🌱 Salud de Cultivos</h4>
            <div className="w-full bg-gray-600 rounded-full h-4 mb-2">
              <div 
                className={`h-4 rounded-full transition-all duration-500 crop-health-gradient`}
                style={{ width: `${farm.cropHealth * 100}%` }}
              ></div>
            </div>
            <div className="text-sm text-blue-200">
              {Math.round(farm.cropHealth * 100)}% - {
                farm.cropHealth > 0.8 ? 'Excelente' :
                farm.cropHealth > 0.6 ? 'Bueno' :
                farm.cropHealth > 0.4 ? 'Regular' : 'Pobre'
              }
            </div>
          </div>

          {/* Recursos */}
          <div className="bg-white/10 rounded-lg p-4">
            <h4 className="text-white font-bold mb-2">📦 Recursos</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-blue-200">💰 Dinero:</span>
                <span className="text-crop-yellow font-bold">${farm.money}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-200">💧 Agua:</span>
                <span className="text-water-blue font-bold">{farm.water} unidades</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-200">⭐ Experiencia:</span>
                <span className="text-white font-bold">{farm.experience} XP</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Estadísticas de cultivos */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="bg-white/10 backdrop-blur-md rounded-lg p-6"
      >
        <h3 className="text-xl font-bold text-white mb-4">📊 Estadísticas de Cultivos</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-2xl font-bold text-green-400">
              {farm.crops.filter(c => c.health > 0.8).length}
            </div>
            <div className="text-sm text-blue-200">Cultivos Sanos</div>
          </div>
          
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-2xl font-bold text-yellow-400">
              {farm.crops.filter(c => c.stage === 'mature').length}
            </div>
            <div className="text-sm text-blue-200">Listos p/ Cosecha</div>
          </div>
          
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-2xl font-bold text-blue-400">
              {farm.crops.filter(c => c.stage === 'growing').length}
            </div>
            <div className="text-sm text-blue-200">En Crecimiento</div>
          </div>
          
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-2xl font-bold text-crop-yellow">
              {Math.round(farm.crops.reduce((sum, c) => sum + c.health, 0) / farm.crops.length * 100)}%
            </div>
            <div className="text-sm text-blue-200">Salud Promedio</div>
          </div>
        </div>
      </motion.div>

      {/* Consejos basados en NASA */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="bg-white/10 backdrop-blur-md rounded-lg p-6"
      >
        <h3 className="text-xl font-bold text-white mb-4">🛰️ Recomendaciones NASA</h3>
        
        <div className="space-y-3">
          {farm.soilMoisture < 0.15 && (
            <div className="bg-red-500/20 border border-red-500 rounded-lg p-3 text-red-100">
              ⚠️ <strong>SMAP detecta suelo seco:</strong> Se recomienda riego inmediato para evitar estrés hídrico
            </div>
          )}
          
          {farm.cropHealth < 0.6 && (
            <div className="bg-yellow-500/20 border border-yellow-500 rounded-lg p-3 text-yellow-100">
              📡 <strong>MODIS indica baja vegetación:</strong> Considera aplicar fertilizante para mejorar el NDVI
            </div>
          )}
          
          {farm.soilMoisture > 0.4 && (
            <div className="bg-blue-500/20 border border-blue-500 rounded-lg p-3 text-blue-100">
              💧 <strong>GPM muestra alta humedad:</strong> Excelente momento para el crecimiento, evita riego excesivo
            </div>
          )}
          
          {farm.cropHealth > 0.8 && farm.soilMoisture > 0.25 && (
            <div className="bg-green-500/20 border border-green-500 rounded-lg p-3 text-green-100">
              ✅ <strong>Condiciones óptimas:</strong> Los datos satelitales muestran cultivos saludables
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default FarmView;
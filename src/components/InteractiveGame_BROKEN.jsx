import React, { useState, useEffect } from 'react';
import { motion, Anim  // Locations para conexión bidireccional con mapa
  const locations = [
    { key: 'huanuco-peru', name: 'Huánuco - Perú', flag: '🇵🇪' },
    { key: 'usa-midwest', name: 'Estados Unidos - Medio Oeste', flag: '🇺🇸' },
    { key: 'kenya-rift', name: 'Kenia - Valle del Rift', flag: '🇰🇪' },
    { key: 'india-punjab', name: 'India - Punjab', flag: '🇮🇳' },
    { key: 'brazil-cerrado', name: 'Brasil - Cerrado', flag: '🇧🇷' }
  ];ence } from 'framer-motion';
import { useGameStore } from '../store/gameStore.js';

/**
 * Juego interactivo con visualización de granja y controles integrados
 * Implementa la conexión bidireccional mapa ↔ juego
 */
const InteractiveGame = () => {
  const { 
    farm, 
    weatherData, 
    currentLocation,
    gameDay,
    plantCrop,
    harvestCrop,
    irrigateFarm,
    advanceDay,
    changeLocation,
    generateDecision,
    generateWeatherEvent
  } = useGameStore();

  const [selectedPlot, setSelectedPlot] = useState(null);
  const [showNASARecommendation, setShowNASARecommendation] = useState(false);

  // Grid de 3x3 para la granja
  const plantsGrown = farm.crops ? farm.crops.length : 0;
  const farmGrid = Array.from({ length: 9 }, (_, index) => ({
    id: index,
    planted: index < plantsGrown,
    harvestReady: farm.cropHealth > 0.7 && index < plantsGrown,
    soilMoisture: farm.soilMoisture + (Math.random() - 0.5) * 0.2
  }));

  // Recomendaciones NASA basadas en datos reales
  const getNASARecommendation = () => {
    if (!weatherData) return "Cargando datos NASA...";
    
    const temp = weatherData.temperature;
    const precipitation = weatherData.precipitation;
    const humidity = farm.soilMoisture * 100;

    if (temp > 30) return "🌡️ Temperatura alta detectada. Recomendación NASA: Riego frecuente necesario.";
    if (precipitation > 10) return "🌧️ Alta precipitación. Recomendación NASA: Posponer riego, suelo húmedo.";
    if (humidity < 30) return "💧 Baja humedad del suelo. Recomendación NASA: Irrigación inmediata recomendada.";
    return "✅ Condiciones óptimas según datos NASA. Proceder con operaciones normales.";
  };

  // Acciones del juego
  const handlePlantAction = (plotId) => {
    if (farm.money >= 50) {
      plantCrop();
      setSelectedPlot(null);
      setShowNASARecommendation(true);
      setTimeout(() => setShowNASARecommendation(false), 3000);
    }
  };

  const handleHarvestAction = (plotId) => {
    if (farmGrid[plotId]?.harvestReady) {
      harvestCrop();
      setSelectedPlot(null);
    }
  };

  const handleIrrigateAction = () => {
    if (farm.water >= 10) {
      irrigateFarm();
      setShowNASARecommendation(true);
      setTimeout(() => setShowNASARecommendation(false), 3000);
    }
  };

  // Locations para conexión bidireccional con mapa
  const locations = [
    { key: 'usa-midwest', name: 'Estados Unidos - Medio Oeste', flag: '��' },
    { key: 'kenya-rift', name: 'Kenia - Valle del Rift', flag: '��' },
    { key: 'india-punjab', name: 'India - Punjab', flag: '��' },
    { key: 'brazil-cerrado', name: 'Brasil - Cerrado', flag: '��' }
  ];

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header con información del juego */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-md rounded-lg p-6"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">
              🌱 FarmVerse Global - Día {gameDay}
            </h2>
            <p className="text-blue-200">
              📍 Ubicación actual: {currentLocation} | Usa datos NASA en tiempo real
            </p>
          </div>
          
          {/* Selector de ubicación (conexión bidireccional con mapa) */}
          <div className="mt-4 md:mt-0">
            <select
              value={currentLocation}
              onChange={(e) => changeLocation(e.target.value)}
              className="bg-white/20 text-white px-4 py-2 rounded-lg backdrop-blur-md"
            >
              {locations.map(location => (
                <option key={location.key} value={location.key} className="text-black">
                  {location.flag} {location.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </motion.div>

      {/* Granja Visual Interactiva */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gradient-to-b from-green-400 to-green-600 rounded-xl p-8"
      >
        <h3 className="text-2xl font-bold text-white mb-6 text-center">
          🚜 Tu Granja Inteligente
        </h3>
        
        {/* Grid de la granja */}
        <div className="grid grid-cols-3 gap-4 max-w-md mx-auto mb-6">
          {farmGrid.map((plot) => (
            <motion.button
              key={plot.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedPlot(plot.id)}
              className={`aspect-square rounded-lg border-2 flex items-center justify-center text-4xl transition-all ${
                selectedPlot === plot.id
                  ? 'border-yellow-400 bg-yellow-100'
                  : plot.planted
                  ? plot.harvestReady
                    ? 'border-green-300 bg-green-200 hover:bg-green-300'
                    : 'border-green-500 bg-green-300 hover:bg-green-400'
                  : 'border-brown-400 bg-brown-200 hover:bg-brown-300'
              }`}
              style={{
                backgroundColor: plot.planted 
                  ? plot.harvestReady 
                    ? '#86efac' 
                    : '#bbf7d0'
                  : '#d4a574'
              }}
            >
              {plot.planted ? (plot.harvestReady ? '🌾' : '🌱') : '🟫'}
            </motion.button>
          ))}
        </div>

        {/* Información de la parcela seleccionada */}
        <AnimatePresence>
          {selectedPlot !== null && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white/20 backdrop-blur-md rounded-lg p-6 text-center"
            >
              <h4 className="text-xl font-bold text-white mb-4">
                Parcela {selectedPlot + 1}
              </h4>
              
              <div className="flex justify-center space-x-4 mb-4">
                <div className="text-white">
                  💧 Humedad: {Math.round(farmGrid[selectedPlot].soilMoisture * 100)}%
                </div>
                <div className="text-white">
                  🌱 Estado: {farmGrid[selectedPlot].planted ? 'Plantado' : 'Vacío'}
                </div>
              </div>

              {/* Acciones disponibles */}
              <div className="flex justify-center space-x-4">
                {!farmGrid[selectedPlot].planted && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handlePlantAction(selectedPlot)}
                    disabled={farm.money < 50}
                    className="bg-green-500 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    🌱 Plantar ($50)
                  </motion.button>
                )}
                
                {farmGrid[selectedPlot].harvestReady && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleHarvestAction(selectedPlot)}
                    className="bg-yellow-500 text-white px-6 py-3 rounded-lg font-medium"
                  >
                    🌾 Cosechar
                  </motion.button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Controles del juego */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {/* Panel de recursos */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-6">
          <h4 className="text-xl font-bold text-white mb-4">📊 Recursos</h4>
          <div className="space-y-3 text-white">
            <div className="flex justify-between">
              <span>💰 Dinero:</span>
              <span>${farm.money}</span>
            </div>
            <div className="flex justify-between">
              <span>💧 Agua:</span>
              <span>{farm.water} unidades</span>
            </div>
            <div className="flex justify-between">
              <span>🌱 Salud Cultivos:</span>
              <span>{Math.round(farm.cropHealth * 100)}%</span>
            </div>
            <div className="flex justify-between">
              <span>🌍 Humedad Suelo:</span>
              <span>{Math.round(farm.soilMoisture * 100)}%</span>
            </div>
          </div>
        </div>

        {/* Acciones rápidas */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-6">
          <h4 className="text-xl font-bold text-white mb-4">🎮 Acciones</h4>
          <div className="space-y-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleIrrigateAction}
              disabled={farm.water < 10}
              className="w-full bg-blue-500 text-white py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              💧 Regar Granja (10 agua)
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={advanceDay}
              className="w-full bg-purple-500 text-white py-3 rounded-lg font-medium"
            >
              ⏰ Avanzar Día
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => generateDecision(true)}
              className="w-full bg-red-500 text-white py-3 rounded-lg font-medium text-sm"
            >
              ⚠️ Generar Decisión (Test)
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={generateWeatherEvent}
              className="w-full bg-orange-500 text-white py-3 rounded-lg font-medium text-sm"
            >
              🌦️ Evento Climático (Test)
            </motion.button>
          </div>
        </div>

        {/* Datos NASA en tiempo real */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-6">
          <h4 className="text-xl font-bold text-white mb-4">🛰️ NASA Data</h4>
          {weatherData && (
            <div className="space-y-2 text-white text-sm">
              <div>🌡️ Temperatura: {Math.round(weatherData.temperature)}°C</div>
              <div>🌧️ Precipitación: {Math.round(weatherData.precipitation)}mm</div>
              <div>💨 Viento: {Math.round(weatherData.windSpeed)} km/h</div>
              <div>☀️ Solar: {Math.round(weatherData.solarRadiation)} W/m²</div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Recomendación NASA */}
      <AnimatePresence>
        {showNASARecommendation && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed bottom-6 right-6 bg-nasa-blue text-white p-6 rounded-lg shadow-xl max-w-md z-50"
          >
            <div className="flex items-start space-x-3">
              <div className="text-2xl">🛰️</div>
              <div>
                <h5 className="font-bold mb-2">Recomendación NASA</h5>
                <p className="text-sm">{getNASARecommendation()}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default InteractiveGame;
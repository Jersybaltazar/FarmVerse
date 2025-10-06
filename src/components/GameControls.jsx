import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore.js';

/**
 * Controles principales del juego
 */
const GameControls = () => {
  const { 
    nextDay, 
    irrigateCrops, 
    applyFertilizer, 
    farm,
    gameState,
    weatherData 
  } = useGameStore();

  const todayWeather = weatherData?.dailyData?.[0];

  return (
    <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-3">
      {/* Botón siguiente día */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={nextDay}
        disabled={gameState !== 'playing'}
        className="bg-crop-yellow text-nasa-blue font-bold px-4 py-2 rounded-lg disabled:opacity-50"
      >
        ⏭️ Siguiente Día
      </motion.button>

      {/* Botón regar */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={irrigateCrops}
        disabled={farm.water < 10 || gameState !== 'playing'}
        className={`font-bold px-4 py-2 rounded-lg disabled:opacity-50 ${
          todayWeather?.irrigationRecommendation 
            ? 'bg-water-blue text-white animate-pulse' 
            : 'bg-white/20 text-blue-200'
        }`}
      >
        💧 Regar ({farm.water})
      </motion.button>

      {/* Botón fertilizar */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={applyFertilizer}
        disabled={farm.money < 50 || gameState !== 'playing'}
        className="bg-earth-green text-white font-bold px-4 py-2 rounded-lg disabled:opacity-50"
      >
        🌿 Fertilizar ($50)
      </motion.button>
    </div>
  );
};

export default GameControls;
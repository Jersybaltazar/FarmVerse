import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore.js';
import WeatherDashboard from './WeatherDashboard.jsx';
import FarmView from './FarmView.jsx';
import GameControls from './GameControls.jsx';
import InteractiveGame from './InteractiveGame.jsx';
import InteractiveMap from './InteractiveMap.jsx';
import FarmControls from './FarmControls.jsx';
import DataCharts from './DataCharts.jsx';
import DecisionSystem from './DecisionSystem.jsx';
import WeatherEventSystem from './WeatherEventSystem.jsx';

/**
 * Dashboard principal del juego
 */
const GameDashboard = () => {
  const { 
    gameDay, 
    farm, 
    weatherData, 
    activePanel, 
    setActivePanel,
    currentLocation 
  } = useGameStore();

  const panels = [
    { key: 'dashboard', label: 'Dashboard', icon: '📊' },
    { key: 'game', label: 'Juego', icon: '🎮' },
    { key: 'controls', label: 'Controles', icon: '🚜' },
    { key: 'charts', label: 'Gráficos', icon: '📈' },
    { key: 'map', label: 'Mapa', icon: '🗺️' }
  ];

  const renderActivePanel = () => {
    switch (activePanel) {
      case 'dashboard':
        return <WeatherDashboard />;
      case 'game':
        return <InteractiveGame />;
      case 'controls':
        return <FarmControls />;
      case 'charts':
        return <DataCharts />;
      case 'map':
        return <InteractiveMap />;
      case 'farm':
        return <FarmView />;
      default:
        return <WeatherDashboard />;
    }
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header del juego */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-6"
        >
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
              {/* Información del juego */}
              <div className="text-white">
                <div className="flex items-center space-x-4 mb-2">
                  <h2 className="text-2xl font-bold">Día {gameDay}</h2>
                  <div className="text-sm bg-earth-green px-3 py-1 rounded-full">
                    📍 {currentLocation}
                  </div>
                </div>
                <div className="flex items-center space-x-6 text-sm">
                  <div>💰 ${farm.money}</div>
                  <div>💧 {farm.water} unidades</div>
                  <div>🌱 Salud: {Math.round(farm.cropHealth * 100)}%</div>
                  <div>🌍 Humedad: {Math.round(farm.soilMoisture * 100)}%</div>
                </div>
              </div>

              {/* Controles rápidos */}
              <GameControls />
            </div>
          </div>
        </motion.div>

        {/* Navegación de paneles */}
        <motion.div
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="flex space-x-2">
            {panels.map((panel) => (
              <button
                key={panel.key}
                onClick={() => setActivePanel(panel.key)}
                className={`px-6 py-3 rounded-lg font-medium transition-all ${
                  activePanel === panel.key
                    ? 'bg-earth-green text-white'
                    : 'bg-white/10 text-blue-200 hover:bg-white/20'
                }`}
              >
                <span className="mr-2">{panel.icon}</span>
                {panel.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Panel activo */}
        <motion.div
          key={activePanel}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {renderActivePanel()}
        </motion.div>

        {/* Sistema de Decisiones - aparece cuando hay decisiones pendientes */}
        <DecisionSystem />
        
        {/* Sistema de Eventos Climáticos - aparece cuando hay eventos activos */}
        <WeatherEventSystem />
      </div>
    </div>
  );
};

export default GameDashboard;
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStateStore, FARM_INFO } from '../store/appStateStore.js';

/**
 * PANTALLA 3: MENÚ PRINCIPAL
 * Hub central del juego
 * 
 * Elementos:
 * - Barra superior con menú hamburguesa, notificaciones, configuración, perfil
 * - Globo 3D interactivo con pins de granjas
 * - Botones de acceso rápido (Tutorial, Desafíos, Stats, Mapa)
 * - Sistema de granjas desbloqueadas/bloqueadas
 */
const MainMenu = () => {
  const { progress, selectFarm, userConfig } = useAppStateStore();
  const [selectedFarm, setSelectedFarm] = useState(null);
  const [showFarmInfo, setShowFarmInfo] = useState(false);
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);

  // Obtener granjas disponibles
  const farms = Object.values(FARM_INFO);

  // Verificar si una granja está desbloqueada
  const isFarmUnlocked = (farmId) => {
    return progress.unlockedFarms.includes(farmId);
  };

  // Manejar selección de granja
  const handleFarmSelect = (farm) => {
    if (!isFarmUnlocked(farm.id)) {
      console.log(`🔒 Granja ${farm.name} está bloqueada`);
      return;
    }
    
    setSelectedFarm(farm);
    setCurrentScenarioIndex(0); // Reiniciar al primer escenario
    setShowFarmInfo(true);
  };

  // Iniciar juego en la granja seleccionada
  const startFarmGame = () => {
    if (selectedFarm && selectFarm(selectedFarm.id)) {
      console.log(`🚀 Iniciando juego en ${selectedFarm.name}`);
    }
  };

  // Escenarios específicos para cada granja
  const getScenarios = (farmId) => {
    switch (farmId) {
      case 'huanuco-peru':
        return [
          {
            id: 'huanuco-coffee-1',
            title: 'Valle de Santa María',
            subtitle: 'Cafetal en montaña tropical',
            crop: 'Café Arábica',
            altitude: '1,650 msnm',
            difficulty: '★★☆☆☆',
            duration: '20 minutos',
            image: '🏔️☕',
            story: '"Ayuda a Don Carlos, caficultor de 3ra generación, a salvar su cafetal usando datos de satélites NASA. Enfrenta sequías, heladas inusuales y lluvias impredecibles."',
            objectives: [
              'Cosechar +1,500 kg café/ha',
              'Ahorrar 30% de agua',
              'Prevenir 3 crisis climáticas'
            ]
          }
        ];
      default:
        return [{
          id: 'default',
          title: 'Escenario por defecto',
          subtitle: 'Descripción básica',
          crop: 'Cultivo general',
          altitude: 'N/A',
          difficulty: '★★★☆☆',
          duration: '15 minutos',
          image: '🌾',
          story: 'Historia básica del escenario.',
          objectives: ['Objetivo 1', 'Objetivo 2']
        }];
    }
  };

  // Manejar navegación entre escenarios
  const handleScenarioSwipe = (direction) => {
    if (!selectedFarm) return;
    const scenarios = getScenarios(selectedFarm.id);
    if (direction === 'left' && currentScenarioIndex > 0) {
      setCurrentScenarioIndex(currentScenarioIndex - 1);
    } else if (direction === 'right' && currentScenarioIndex < scenarios.length - 1) {
      setCurrentScenarioIndex(currentScenarioIndex + 1);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-blue-900 relative overflow-hidden">
      {/* Estrellas de fondo */}
      <div className="absolute inset-0">
        {[...Array(40)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0.3, 1, 0.3],
            }}
            transition={{
              duration: 2 + Math.random() * 3,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Barra Superior */}
      <motion.header
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="relative z-20 p-4 border-b border-white/10"
      >
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          {/* Menú hamburguesa */}
          <button className="p-2 hover:bg-white/10 rounded-lg transition-all duration-300">
            <span className="text-white text-2xl">☰</span>
          </button>

          {/* Título central */}
          <div className="text-center">
            <h1 className="text-white text-2xl font-bold">🌍 FARMVERSE GLOBAL</h1>
          </div>

          {/* Iconos de usuario */}
          <div className="flex items-center space-x-3">
            <button className="p-2 hover:bg-white/10 rounded-lg transition-all duration-300 relative">
              <span className="text-white text-xl">🔔</span>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
            </button>
            <button className="p-2 hover:bg-white/10 rounded-lg transition-all duration-300">
              <span className="text-white text-xl">⚙️</span>
            </button>
            <button className="p-2 hover:bg-white/10 rounded-lg transition-all duration-300">
              <span className="text-white text-xl">👤</span>
            </button>
          </div>
        </div>
      </motion.header>

      {/* Contenido Principal */}
      <div className="relative z-10 p-6 max-w-7xl mx-auto">
        
        {/* Globo 3D Interactivo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="mb-8"
        >
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h2 className="text-white text-xl font-bold mb-4 text-center">
              Selecciona tu granja
            </h2>
            
            {/* Simulación de Globo 3D con pins */}
            <div className="relative bg-gradient-to-br from-blue-600 to-green-600 rounded-xl h-80 overflow-hidden">
              {/* Fondo del globo con continentes simplificados */}
              <div className="absolute inset-0 opacity-30">
                <div className="absolute top-20 left-16 w-20 h-16 bg-green-800 rounded-full"></div>
                <div className="absolute top-32 right-20 w-24 h-20 bg-green-800 rounded-lg"></div>
                <div className="absolute bottom-20 left-1/3 w-16 h-12 bg-green-800 rounded-full"></div>
              </div>

              {/* Pins de granjas */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="grid grid-cols-2 gap-8 w-full max-w-md">
                  {farms.map((farm, index) => {
                    const isUnlocked = isFarmUnlocked(farm.id);
                    return (
                      <motion.button
                        key={farm.id}
                        initial={{ scale: 0, rotate: 180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ delay: 0.5 + index * 0.2, duration: 0.6 }}
                        whileHover={{ scale: isUnlocked ? 1.1 : 1, y: -5 }}
                        onClick={() => handleFarmSelect(farm)}
                        className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                          isUnlocked
                            ? 'bg-white/20 border-white/40 hover:bg-white/30 cursor-pointer'
                            : 'bg-gray-700/30 border-gray-500/40 cursor-not-allowed opacity-60'
                        }`}
                        disabled={!isUnlocked}
                        style={{ pointerEvents: 'auto' }}
                      >
                        <div className="text-center">
                          <div className="text-2xl mb-2">
                            {isUnlocked ? '📍' : '🔒'}
                          </div>
                          <div className="text-white font-medium text-sm">
                            {farm.name}
                          </div>
                          {farm.isNew && isUnlocked && (
                            <div className="text-yellow-400 text-xs mt-1">
                              ⭐ NUEVO
                            </div>
                          )}
                          {!isUnlocked && (
                            <div className="text-gray-400 text-xs mt-1">
                              Bloqueado
                            </div>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Efectos de globo giratorio */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border border-white/20 rounded-xl pointer-events-none"
              ></motion.div>
            </div>
          </div>
        </motion.div>

        {/* Botones de Acceso Rápido */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {/* Tutorial */}
          <motion.button
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300"
            style={{ pointerEvents: 'auto' }}
          >
            <div className="text-center">
              <div className="text-3xl mb-2">🎓</div>
              <h3 className="text-white font-bold">TUTORIAL</h3>
              <p className="text-blue-200 text-sm">Aprende</p>
            </div>
          </motion.button>

          {/* Desafíos */}
          <motion.button
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300"
            style={{ pointerEvents: 'auto' }}
          >
            <div className="text-center">
              <div className="text-3xl mb-2">🏆</div>
              <h3 className="text-white font-bold">DESAFÍOS</h3>
              <p className="text-blue-200 text-sm">Eventos</p>
            </div>
          </motion.button>

          {/* Mis Stats */}
          <motion.button
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300"
            style={{ pointerEvents: 'auto' }}
          >
            <div className="text-center">
              <div className="text-3xl mb-2">📊</div>
              <h3 className="text-white font-bold">MIS STATS</h3>
              <p className="text-blue-200 text-sm">Progreso</p>
            </div>
          </motion.button>

          {/* Mapa Global */}
          <motion.button
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300"
            style={{ pointerEvents: 'auto' }}
          >
            <div className="text-center">
              <div className="text-3xl mb-2">🌐</div>
              <h3 className="text-white font-bold">MAPA</h3>
              <p className="text-blue-200 text-sm">Global</p>
            </div>
          </motion.button>
        </motion.div>
      </div>

      {/* PANTALLA 4: SELECCIÓN DE ESCENARIO */}
      <AnimatePresence>
        {showFarmInfo && selectedFarm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
            onClick={() => setShowFarmInfo(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 50 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white/15 backdrop-blur-xl rounded-3xl border border-white/30 max-w-lg w-full max-h-[90vh] overflow-y-auto"
            >
              {(() => {
                const scenarios = getScenarios(selectedFarm.id);
                const currentScenario = scenarios[currentScenarioIndex];
                
                return (
                  <div className="p-8">
                    {/* Header con botón volver */}
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/20">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setShowFarmInfo(false)}
                        className="flex items-center space-x-2 text-white/80 hover:text-white transition-colors"
                        style={{ pointerEvents: 'auto' }}
                      >
                        <span className="text-xl">←</span>
                        <span className="font-medium">Volver</span>
                      </motion.button>
                    </div>

                    {/* Título de la granja */}
                    <div className="text-center mb-6">
                      <h2 className="text-white text-2xl font-bold">
                        🇵🇪 {selectedFarm.name.toUpperCase()}
                      </h2>
                    </div>

                    {/* Imagen del escenario */}
                    <div className="mb-6">
                      <div className="bg-gradient-to-br from-green-600/30 to-brown-600/30 rounded-2xl p-8 border border-white/20 text-center">
                        <div className="text-6xl mb-4">{currentScenario.image}</div>
                        <h3 className="text-white text-xl font-bold mb-2">
                          {currentScenario.title}
                        </h3>
                        <p className="text-blue-200 text-sm">
                          {currentScenario.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Información básica */}
                    <div className="space-y-3 mb-6">
                      <div className="flex items-center text-white">
                        <span className="text-xl mr-3">☕</span>
                        <span><strong>Cultivo:</strong> {currentScenario.crop}</span>
                      </div>
                      <div className="flex items-center text-white">
                        <span className="text-xl mr-3">🏔️</span>
                        <span><strong>Altitud:</strong> {currentScenario.altitude}</span>
                      </div>
                      <div className="flex items-center text-white">
                        <span className="text-xl mr-3">⭐</span>
                        <span><strong>Dificultad:</strong> {currentScenario.difficulty}</span>
                      </div>
                      <div className="flex items-center text-white">
                        <span className="text-xl mr-3">⏱️</span>
                        <span><strong>Duración:</strong> {currentScenario.duration}</span>
                      </div>
                    </div>

                    {/* Historia */}
                    <div className="mb-6">
                      <h4 className="text-white text-lg font-bold mb-3 flex items-center">
                        <span className="text-xl mr-2">📖</span>
                        Historia:
                      </h4>
                      <p className="text-blue-100 text-sm leading-relaxed bg-white/10 rounded-xl p-4 border border-white/20">
                        {currentScenario.story}
                      </p>
                    </div>

                    {/* Objetivos */}
                    <div className="mb-8">
                      <h4 className="text-white text-lg font-bold mb-3 flex items-center">
                        <span className="text-xl mr-2">🎯</span>
                        Objetivos:
                      </h4>
                      <div className="space-y-2">
                        {currentScenario.objectives.map((objective, index) => (
                          <div key={index} className="flex items-center text-blue-100 text-sm">
                            <span className="text-green-400 mr-2">•</span>
                            <span>{objective}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Indicador de escenarios múltiples */}
                    {scenarios.length > 1 && (
                      <div className="flex justify-center space-x-2 mb-6">
                        {scenarios.map((_, index) => (
                          <div
                            key={index}
                            className={`w-2 h-2 rounded-full transition-colors ${
                              index === currentScenarioIndex ? 'bg-white' : 'bg-white/30'
                            }`}
                          />
                        ))}
                      </div>
                    )}

                    {/* Botones de navegación entre escenarios */}
                    {scenarios.length > 1 && (
                      <div className="flex justify-between items-center mb-6">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleScenarioSwipe('left')}
                          disabled={currentScenarioIndex === 0}
                          className="p-2 rounded-full bg-white/20 hover:bg-white/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          style={{ pointerEvents: 'auto' }}
                        >
                          <span className="text-white text-xl">‹</span>
                        </motion.button>
                        
                        <span className="text-white/60 text-sm">
                          Desliza para ver más escenarios
                        </span>
                        
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleScenarioSwipe('right')}
                          disabled={currentScenarioIndex === scenarios.length - 1}
                          className="p-2 rounded-full bg-white/20 hover:bg-white/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          style={{ pointerEvents: 'auto' }}
                        >
                          <span className="text-white text-xl">›</span>
                        </motion.button>
                      </div>
                    )}

                    {/* Botón principal */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={startFarmGame}
                      className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold text-lg py-4 px-8 rounded-2xl shadow-xl transition-all duration-300"
                      style={{ pointerEvents: 'auto' }}
                    >
                      🚀 COMENZAR AVENTURA
                    </motion.button>

                    {/* Botón opcional: Ver Preview */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full mt-3 bg-white/10 hover:bg-white/20 text-white font-medium py-3 px-6 rounded-xl border border-white/30 transition-all duration-300"
                      style={{ pointerEvents: 'auto' }}
                    >
                      📹 Ver Preview (30s)
                    </motion.button>
                  </div>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Efectos visuales de fondo */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.1, 0.3, 0.1],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
        }}
        className="absolute top-1/4 left-1/6 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl pointer-events-none"
      />
      
      <motion.div
        animate={{
          scale: [1, 1.4, 1],
          opacity: [0.1, 0.2, 0.1],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          delay: 3,
        }}
        className="absolute bottom-1/4 right-1/6 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl pointer-events-none"
      />
    </div>
  );
};

export default MainMenu;
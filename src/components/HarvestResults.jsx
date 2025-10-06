import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStateStore } from '../store/appStateStore.js';
import { useGameStore } from '../store/gameStore.js';

/**
 * PANTALLA 10: COSECHA Y RESULTADOS
 * Final del año/escenario con resultados, comparativas e impacto
 */
const HarvestResults = ({ gameData, onPlayAgain, onNewScenario, onGetCertificate }) => {
  const { returnToMainMenu, unlockFarm } = useAppStateStore();
  const [showComparison, setShowComparison] = useState(false);
  const [animatedScores, setAnimatedScores] = useState({
    harvest: 0,
    quality: 0,
    water: 0,
    crisis: 0,
    total: 0
  });

  // Calcular resultados finales basados en el gameplay
  const calculateFinalResults = () => {
    const baseHarvest = 1100; // kg/ha tradicional
    const actualHarvest = Math.round(baseHarvest + (gameData.plantHealth || 0.68) * 1100);
    
    const qualityScore = Math.round((gameData.plantHealth || 0.68) * 125);
    const qualityRating = qualityScore >= 85 ? 'Café Especial' : qualityScore >= 70 ? 'Café Gourmet' : 'Café Comercial';
    
    const waterUsed = Math.round(2200 + Math.random() * 400); // Simulado eficiente
    const traditionalWater = 3800;
    const waterSaved = Math.round((1 - waterUsed / traditionalWater) * 100);
    
    const crisisHandled = gameData.crisisResolved || 3;
    const totalCrisis = 3;
    
    const pricePerKg = 10 + (qualityScore / 100) * 5;
    const totalIncome = Math.round(actualHarvest * pricePerKg);
    
    // Sistema de puntuación
    const scores = {
      harvest: actualHarvest >= 1500 ? 100 : Math.round((actualHarvest / 1500) * 100),
      quality: qualityScore >= 85 ? 50 : Math.round((qualityScore / 85) * 50),
      water: waterSaved >= 40 ? 75 : Math.round((waterSaved / 40) * 75),
      crisis: crisisHandled === totalCrisis ? 100 : Math.round((crisisHandled / totalCrisis) * 100),
    };
    
    scores.total = scores.harvest + scores.quality + scores.water + scores.crisis;
    
    // Determinar rango
    let rank = '';
    if (scores.total >= 300) rank = '⭐⭐⭐⭐⭐ MAESTRO NASA';
    else if (scores.total >= 250) rank = '⭐⭐⭐⭐ EXPERTO SATELITAL';
    else if (scores.total >= 200) rank = '⭐⭐⭐ AGRICULTOR INTELIGENTE';
    else if (scores.total >= 150) rank = '⭐⭐ PRINCIPIANTE ESPACIAL';
    else rank = '⭐ APRENDIZ CÓSMICO';
    
    return {
      harvest: {
        amount: actualHarvest,
        goal: 1500,
        achieved: actualHarvest >= 1500,
        points: scores.harvest
      },
      quality: {
        score: qualityScore,
        rating: qualityRating,
        premium: qualityScore >= 85,
        points: scores.quality
      },
      water: {
        used: waterUsed,
        traditional: traditionalWater,
        saved: waterSaved,
        efficient: waterSaved >= 30,
        points: scores.water
      },
      crisis: {
        handled: crisisHandled,
        total: totalCrisis,
        perfect: crisisHandled === totalCrisis,
        points: scores.crisis
      },
      economics: {
        income: totalIncome,
        pricePerKg: pricePerKg.toFixed(2)
      },
      scoring: {
        total: scores.total,
        rank: rank,
        breakdown: scores
      }
    };
  };

  const results = calculateFinalResults();

  // Animación de puntuación
  useEffect(() => {
    const animateScores = () => {
      const duration = 2000; // 2 segundos
      const steps = 60;
      const interval = duration / steps;
      
      let step = 0;
      const timer = setInterval(() => {
        step++;
        const progress = step / steps;
        
        setAnimatedScores({
          harvest: Math.round(results.scoring.breakdown.harvest * progress),
          quality: Math.round(results.scoring.breakdown.quality * progress),
          water: Math.round(results.scoring.breakdown.water * progress),
          crisis: Math.round(results.scoring.breakdown.crisis * progress),
          total: Math.round(results.scoring.total * progress)
        });
        
        if (step >= steps) {
          clearInterval(timer);
        }
      }, interval);
      
      return () => clearInterval(timer);
    };
    
    const timeout = setTimeout(animateScores, 1000);
    return () => clearTimeout(timeout);
  }, [results]);

  // Calcular impacto escalado
  const calculateScaledImpact = (multiplier = 1000) => {
    const traditionalHarvest = 1100;
    const additionalPerFarmer = results.harvest.amount - traditionalHarvest;
    const totalAdditional = additionalPerFarmer * multiplier;
    
    const traditionalIncome = traditionalHarvest * 8; // Precio tradicional más bajo
    const additionalIncome = (results.economics.income - traditionalIncome) * multiplier;
    
    const waterSavedPerFarmer = results.water.traditional - results.water.used;
    const totalWaterSaved = waterSavedPerFarmer * multiplier;
    
    return {
      additionalCoffee: totalAdditional,
      additionalIncome: additionalIncome,
      waterSaved: totalWaterSaved,
      farmers: multiplier
    };
  };

  const scaledImpact = calculateScaledImpact(1000);

  const handleNewScenario = () => {
    // Desbloquear siguiente granja si se obtuvo buen puntaje
    if (results.scoring.total >= 200) {
      unlockFarm('iowa-usa'); // Desbloquear Iowa
    }
    onNewScenario();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-gradient-to-br from-green-800 via-yellow-700 to-orange-800 flex items-center justify-center z-50 p-4"
    >
      {/* Efectos de celebración */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ y: -100, x: Math.random() * window.innerWidth, opacity: 1 }}
            animate={{ 
              y: window.innerHeight + 100,
              rotate: 360,
              opacity: 0
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              delay: Math.random() * 4,
              repeat: Infinity,
              repeatDelay: Math.random() * 3
            }}
            className="absolute text-2xl"
          >
            {['🎉', '🏆', '☕', '🌟', '🎊'][Math.floor(Math.random() * 5)]}
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/30 w-full max-w-4xl max-h-[95vh] overflow-y-auto shadow-2xl"
      >
        {!showComparison ? (
          // PANTALLA DE RESULTADOS
          <div className="p-8 text-center">
            {/* Header de celebración */}
            <motion.div
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-8"
            >
              <h1 className="text-white text-4xl font-bold mb-4">
                🎉 ¡AÑO COMPLETADO! 🎉
              </h1>
              
              {/* Animación Don Carlos cosechando */}
              <motion.div
                animate={{ 
                  scale: [1, 1.1, 1],
                  rotate: [0, -5, 5, 0]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
                className="text-6xl mb-6"
              >
                👨‍🌾☕🌾
              </motion.div>
            </motion.div>

            {/* Panel de resultados */}
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="bg-white/5 rounded-2xl p-8 mb-6 border border-white/20"
            >
              <h2 className="text-white text-2xl font-bold mb-6 flex items-center justify-center">
                <span className="text-3xl mr-3">📊</span>
                RESULTADOS FINALES
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Cosecha */}
                <motion.div
                  initial={{ x: -50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="bg-white/5 rounded-xl p-6"
                >
                  <div className="flex items-center justify-center mb-3">
                    <span className="text-3xl mr-2">☕</span>
                    <h3 className="text-white text-lg font-bold">COSECHA</h3>
                  </div>
                  <div className="text-white text-xl font-bold mb-2">
                    {results.harvest.amount.toLocaleString()} kg café pergamino/ha
                  </div>
                  {results.harvest.achieved ? (
                    <div className="text-green-400 flex items-center justify-center">
                      <span className="mr-2">🏆</span>
                      <span>¡Meta alcanzada! +{animatedScores.harvest} pts</span>
                    </div>
                  ) : (
                    <div className="text-yellow-400 flex items-center justify-center">
                      <span className="mr-2">⚡</span>
                      <span>Buen trabajo! +{animatedScores.harvest} pts</span>
                    </div>
                  )}
                </motion.div>

                {/* Calidad */}
                <motion.div
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="bg-white/5 rounded-xl p-6"
                >
                  <div className="flex items-center justify-center mb-3">
                    <span className="text-3xl mr-2">⭐</span>
                    <h3 className="text-white text-lg font-bold">CALIDAD</h3>
                  </div>
                  <div className="text-white text-xl font-bold mb-2">
                    {results.quality.score}/100 ({results.quality.rating})
                  </div>
                  {results.quality.premium ? (
                    <div className="text-green-400 flex items-center justify-center">
                      <span className="mr-2">🏆</span>
                      <span>Premium! +{animatedScores.quality} pts</span>
                    </div>
                  ) : (
                    <div className="text-blue-400 flex items-center justify-center">
                      <span className="mr-2">⭐</span>
                      <span>Excelente! +{animatedScores.quality} pts</span>
                    </div>
                  )}
                </motion.div>

                {/* Agua */}
                <motion.div
                  initial={{ x: -50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.8 }}
                  className="bg-white/5 rounded-xl p-6"
                >
                  <div className="flex items-center justify-center mb-3">
                    <span className="text-3xl mr-2">💧</span>
                    <h3 className="text-white text-lg font-bold">AGUA USADA</h3>
                  </div>
                  <div className="text-white text-xl font-bold mb-2">
                    {results.water.used.toLocaleString()} L/ha (-{results.water.saved}% vs tradicional)
                  </div>
                  {results.water.efficient ? (
                    <div className="text-green-400 flex items-center justify-center">
                      <span className="mr-2">🏆</span>
                      <span>¡Eficiente! +{animatedScores.water} pts</span>
                    </div>
                  ) : (
                    <div className="text-blue-400 flex items-center justify-center">
                      <span className="mr-2">💧</span>
                      <span>Bien! +{animatedScores.water} pts</span>
                    </div>
                  )}
                </motion.div>

                {/* Crisis */}
                <motion.div
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.9 }}
                  className="bg-white/5 rounded-xl p-6"
                >
                  <div className="flex items-center justify-center mb-3">
                    <span className="text-3xl mr-2">🛡️</span>
                    <h3 className="text-white text-lg font-bold">CRISIS EVITADAS</h3>
                  </div>
                  <div className="text-white text-xl font-bold mb-2">
                    {results.crisis.handled} de {results.crisis.total} usando datos NASA
                  </div>
                  {results.crisis.perfect ? (
                    <div className="text-green-400 flex items-center justify-center">
                      <span className="mr-2">🏆</span>
                      <span>¡Perfecto! +{animatedScores.crisis} pts</span>
                    </div>
                  ) : (
                    <div className="text-yellow-400 flex items-center justify-center">
                      <span className="mr-2">🛡️</span>
                      <span>Buena gestión! +{animatedScores.crisis} pts</span>
                    </div>
                  )}
                </motion.div>
              </div>

              {/* Ingreso total */}
              <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.0 }}
                className="mt-6 bg-gradient-to-r from-green-600/20 to-yellow-600/20 rounded-xl p-6 border border-green-500/30"
              >
                <div className="flex items-center justify-center mb-2">
                  <span className="text-4xl mr-3">💰</span>
                  <h3 className="text-white text-xl font-bold">INGRESO TOTAL</h3>
                </div>
                <div className="text-green-400 text-3xl font-bold">
                  S/. {results.economics.income.toLocaleString()}
                </div>
                <div className="text-white/60 text-sm mt-1">
                  S/. {results.economics.pricePerKg} por kg
                </div>
              </motion.div>
            </motion.div>

            {/* Puntuación final */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1.2, type: "spring" }}
              className="mb-8"
            >
              <div className="text-white text-2xl font-bold mb-2">
                PUNTUACIÓN TOTAL: <span className="text-yellow-400">{animatedScores.total}</span> pts 🏆
              </div>
              <div className="text-xl font-bold text-gradient bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                Rango: {results.scoring.rank}
              </div>
            </motion.div>

            {/* Botones de acción */}
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1.4 }}
              className="space-y-4"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowComparison(true)}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-lg py-4 px-8 rounded-2xl transition-all duration-300 shadow-lg"
              >
                📊 VER IMPACTO COMPLETO
              </motion.button>
            </motion.div>
          </div>
        ) : (
          // PANTALLA COMPARATIVA
          <div className="p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <h2 className="text-white text-3xl font-bold mb-4">
                📊 TU IMPACTO
              </h2>
            </div>

            {/* Comparación directa */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <motion.div
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="bg-green-600/20 rounded-2xl p-6 border border-green-500/30"
              >
                <h3 className="text-green-400 text-xl font-bold text-center mb-4">CON NASA</h3>
                <div className="space-y-3 text-white text-center">
                  <div className="text-2xl font-bold">{results.harvest.amount.toLocaleString()} kg</div>
                  <div className="text-xl">S/. {results.economics.income.toLocaleString()}</div>
                  <div className="text-lg">{results.water.used.toLocaleString()} L</div>
                </div>
              </motion.div>

              <motion.div
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="bg-gray-600/20 rounded-2xl p-6 border border-gray-500/30"
              >
                <h3 className="text-gray-400 text-xl font-bold text-center mb-4">TRADICIONAL</h3>
                <div className="space-y-3 text-white text-center">
                  <div className="text-2xl font-bold">1,100 kg</div>
                  <div className="text-xl">S/. 8,800</div>
                  <div className="text-lg">3,800 L</div>
                </div>
              </motion.div>
            </div>

            {/* Aprendizajes */}
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-white/5 rounded-2xl p-6 mb-8 border border-white/20"
            >
              <h3 className="text-white text-xl font-bold mb-4 flex items-center">
                <span className="text-2xl mr-2">💡</span>
                APRENDISTE:
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center text-green-400">
                  <span className="mr-2">✅</span>
                  <span>Usar SMAP para riego eficiente</span>
                </div>
                <div className="flex items-center text-green-400">
                  <span className="mr-2">✅</span>
                  <span>Prevenir heladas con POWER</span>
                </div>
                <div className="flex items-center text-green-400">
                  <span className="mr-2">✅</span>
                  <span>Monitorear salud con NDVI</span>
                </div>
                <div className="flex items-center text-green-400">
                  <span className="mr-2">✅</span>
                  <span>Anticipar lluvias con GPM</span>
                </div>
              </div>
            </motion.div>

            {/* Impacto escalado */}
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-gradient-to-r from-blue-600/10 to-green-600/10 rounded-2xl p-6 mb-8 border border-blue-500/30"
            >
              <h3 className="text-white text-xl font-bold mb-4 flex items-center">
                <span className="text-2xl mr-2">🌍</span>
                SI 1,000 AGRICULTORES HICIERAN ESTO:
              </h3>
              <div className="space-y-3 text-white">
                <div className="flex items-center">
                  <span className="text-green-400 mr-2">•</span>
                  <span>+{scaledImpact.additionalCoffee.toLocaleString()} kg café adicional/año</span>
                </div>
                <div className="flex items-center">
                  <span className="text-green-400 mr-2">•</span>
                  <span>+S/. {(scaledImpact.additionalIncome / 1000000).toFixed(1)} millones economía local</span>
                </div>
                <div className="flex items-center">
                  <span className="text-green-400 mr-2">•</span>
                  <span>-{(scaledImpact.waterSaved / 1000000).toFixed(1)} millones litros agua ahorrados</span>
                </div>
              </div>
            </motion.div>

            {/* Botones finales */}
            <div className="space-y-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onGetCertificate}
                className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white font-bold py-4 px-8 rounded-2xl transition-all duration-300 shadow-lg"
              >
                🎓 OBTENER CERTIFICADO
              </motion.button>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onPlayAgain}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-xl transition-colors"
                >
                  🔄 JUGAR DE NUEVO
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleNewScenario}
                  className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-xl transition-colors"
                >
                  🌍 NUEVO ESCENARIO
                </motion.button>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={returnToMainMenu}
                className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-xl transition-colors"
              >
                🏠 MENÚ PRINCIPAL
              </motion.button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default HarvestResults;
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStateStore } from '../store/appStateStore.js';

/**
 * PANTALLA 1: SPLASH SCREEN / BIENVENIDA
 * Duración: 2-3 segundos
 * - Logo animado (satélite orbitando Tierra)
 * - Tagline: "Agricultura + Datos NASA"
 * - Barra de carga animada
 * - Transición suave hacia onboarding o menú principal
 */
const SplashScreen = () => {
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [showTitle, setShowTitle] = useState(false);
  const [showTagline, setShowTagline] = useState(false);
  const [showProgressBar, setShowProgressBar] = useState(false);
  
  const { completeSplash } = useAppStateStore();

  useEffect(() => {
    // Secuencia de animación del splash
    const animationSequence = async () => {
      // 1. Mostrar título después de 300ms
      setTimeout(() => setShowTitle(true), 300);
      
      // 2. Mostrar tagline después de 800ms
      setTimeout(() => setShowTagline(true), 800);
      
      // 3. Mostrar barra de progreso después de 1200ms
      setTimeout(() => setShowProgressBar(true), 1200);
      
      // 4. Animar barra de progreso
      setTimeout(() => {
        const progressInterval = setInterval(() => {
          setLoadingProgress(prev => {
            if (prev >= 100) {
              clearInterval(progressInterval);
              // 5. Completar splash después de que termine la barra
              setTimeout(() => completeSplash(), 500);
              return 100;
            }
            return prev + 2;
          });
        }, 30);
      }, 1400);
    };

    animationSequence();
  }, [completeSplash]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Estrellas de fondo */}
      <div className="absolute inset-0">
        {[...Array(50)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0.3, 1, 0.3],
              scale: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 2 + Math.random() * 3,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Logo Principal con Satélite Orbitando */}
      <div className="relative mb-8">
        {/* Tierra Central */}
        <motion.div
          initial={{ scale: 0, rotate: 0 }}
          animate={{ 
            scale: 1, 
            rotate: 360 
          }}
          transition={{ 
            scale: { duration: 1, ease: "easeOut" },
            rotate: { duration: 20, repeat: Infinity, ease: "linear" }
          }}
          className="w-24 h-24 bg-gradient-to-br from-blue-400 to-green-500 rounded-full relative shadow-lg shadow-blue-500/50"
        >
          {/* Continentes simplificados */}
          <div className="absolute inset-2 rounded-full overflow-hidden">
            <div className="w-3 h-3 bg-green-600 rounded-full absolute top-1 left-2"></div>
            <div className="w-4 h-2 bg-green-600 rounded-full absolute bottom-2 right-1"></div>
            <div className="w-2 h-3 bg-green-600 rounded-full absolute top-3 right-2"></div>
          </div>
        </motion.div>

        {/* Satélite Orbitando */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 w-24 h-24"
        >
          <motion.div
            className="absolute -top-2 left-1/2 transform -translate-x-1/2"
            animate={{
              y: [-2, 2, -2],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <div className="text-2xl">🛰️</div>
          </motion.div>
        </motion.div>

        {/* Órbita visible */}
        <div className="absolute inset-[-8px] border border-white/20 rounded-full"></div>
      </div>

      {/* Título Principal */}
      <AnimatePresence>
        {showTitle && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center mb-4"
          >
            <h1 className="text-5xl font-bold text-white mb-2">
              <span className="bg-gradient-to-r from-blue-400 to-green-500 bg-clip-text text-transparent">
                FarmVerse
              </span>
            </h1>
            <h2 className="text-3xl font-light text-blue-200">
              GLOBAL
            </h2>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tagline */}
      <AnimatePresence>
        {showTagline && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-center mb-8"
          >
            <p className="text-xl text-blue-300 mb-2">
              Agricultura + Datos NASA
            </p>
            <p className="text-sm text-blue-400 font-light">
              Aprende agricultura del espacio
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Barra de Progreso */}
      <AnimatePresence>
        {showProgressBar && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="w-80 max-w-sm mx-auto mb-8"
          >
            {/* Barra de fondo */}
            <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden backdrop-blur-sm">
              {/* Barra de progreso animada */}
              <motion.div
                className="h-full bg-gradient-to-r from-blue-500 to-green-500 rounded-full relative"
                style={{ width: `${loadingProgress}%` }}
                transition={{ duration: 0.1, ease: "easeOut" }}
              >
                {/* Efecto de brillo */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent transform translate-x-[-100%] animate-pulse"></div>
              </motion.div>
            </div>
            
            {/* Texto de carga */}
            <div className="text-center mt-3">
              <p className="text-sm text-blue-300">
                Cargando datos NASA... {Math.round(loadingProgress)}%
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
        className="absolute bottom-8 text-center"
      >
        <p className="text-sm text-blue-400 mb-2">
          Powered by NASA Earth Science Data
        </p>
        <div className="flex items-center justify-center space-x-4 text-xs text-blue-500">
          <span>POWER API</span>
          <span>•</span>
          <span>SMAP</span>
          <span>•</span>
          <span>MODIS</span>
          <span>•</span>
          <span>GPM</span>
        </div>
      </motion.div>

      {/* Efectos de partículas ocasionales */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0, 0.6, 0],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          delay: 2,
        }}
        className="absolute top-1/4 right-1/4 w-2 h-2 bg-blue-400 rounded-full"
      />
      
      <motion.div
        animate={{
          scale: [1, 1.5, 1],
          opacity: [0, 0.4, 0],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          delay: 3,
        }}
        className="absolute bottom-1/3 left-1/4 w-1 h-1 bg-green-400 rounded-full"
      />
    </div>
  );
};

export default SplashScreen;
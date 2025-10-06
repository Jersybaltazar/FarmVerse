import React from 'react';
import { motion } from 'framer-motion';

/**
 * Pantalla de carga mientras se inicializan los datos NASA
 */
const LoadingScreen = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-white">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        {/* Logo animado */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="w-24 h-24 mx-auto mb-8 bg-white rounded-full flex items-center justify-center"
        >
          <span className="text-4xl">🛰️</span>
        </motion.div>

        {/* Título */}
        <h2 className="text-3xl font-bold mb-4 font-nasa">
          Inicializando FarmVerse Global
        </h2>
        
        {/* Descripción */}
        <p className="text-lg text-blue-200 mb-8 max-w-md">
          Conectando con los satélites de NASA para obtener datos en tiempo real...
        </p>

        {/* Barra de progreso animada */}
        <div className="w-80 h-2 bg-white/20 rounded-full overflow-hidden">
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="h-full w-1/3 bg-gradient-to-r from-transparent via-white to-transparent"
          />
        </div>

        {/* Estados de carga */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 space-y-2 text-sm text-blue-200"
        >
          <motion.p
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            📡 Conectando con NASA POWER API...
          </motion.p>
          <motion.p
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
          >
            🌍 Cargando datos de Google Earth Engine...
          </motion.p>
          <motion.p
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, delay: 1 }}
          >
            🌾 Preparando simulación de agricultura...
          </motion.p>
        </motion.div>

        {/* Información educativa */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5 }}
          className="mt-12 p-6 bg-white/10 rounded-lg backdrop-blur-sm max-w-lg"
        >
          <h3 className="text-lg font-semibold mb-2">¿Sabías que...?</h3>
          <p className="text-sm text-blue-100">
            Los satélites de NASA monitoreando la Tierra pueden detectar la humedad del suelo 
            hasta 5 cm de profundidad, ayudando a los agricultores a optimizar el riego y 
            aumentar la productividad hasta un 30%.
          </p>
        </motion.div>

        {/* Datos técnicos */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs"
        >
          <div className="text-center">
            <div className="text-crop-yellow font-bold">POWER API</div>
            <div className="text-blue-200">Clima diario</div>
          </div>
          <div className="text-center">
            <div className="text-water-blue font-bold">SMAP</div>
            <div className="text-blue-200">Humedad del suelo</div>
          </div>
          <div className="text-center">
            <div className="text-earth-green font-bold">MODIS</div>
            <div className="text-blue-200">Salud de cultivos</div>
          </div>
          <div className="text-center">
            <div className="text-blue-300 font-bold">GPM</div>
            <div className="text-blue-200">Precipitación</div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default LoadingScreen;
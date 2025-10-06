import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore.js';
import { GAME_LOCATIONS } from '../services/NASADataProvider.js';

/**
 * Sistema de Dashboard de Datos en Tiempo Real - SEGÚN DOCUMENTACIÓN TÉCNICA
 * Panel izquierdo: Métricas actuales (temperatura, humedad del suelo, NDVI)
 * Panel derecho: Pronóstico de 7 días (POWER API)
 * Centro: Vista de la granja con overlays de datos
 * Inspiración: SimCity + Stardew Valley dashboard
 */
const WeatherDashboard = () => {
  const { 
    weatherData, 
    currentLocation, 
    isLoadingData, 
    gameDay,
    farm 
  } = useGameStore();

  if (isLoadingData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-white text-center">
          <div className="animate-spin w-12 h-12 border-4 border-white border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>🛰️ Descargando datos NASA...</p>
        </div>
      </div>
    );
  }

  if (!weatherData || !weatherData.dailyData || weatherData.dailyData.length === 0) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-lg p-6">
        <p className="text-white text-center">❌ No hay datos meteorológicos disponibles</p>
      </div>
    );
  }

  // CORRECCIÓN: Validar datos antes de usar
  const currentDay = Math.min(Math.max(gameDay - 1, 0), weatherData.dailyData.length - 1);
  const todayWeather = weatherData.dailyData[currentDay] || weatherData.dailyData[0];
  const location = GAME_LOCATIONS[currentLocation];

  // Preparar datos para gráfico de 7 días - VALIDAR
  const weekData = weatherData.dailyData.slice(0, 7).filter(day => day && day.temperature !== undefined);
  
  // FUNCIÓN DE VALIDACIÓN PARA EVITAR NaN
  const safeValue = (value, fallback = 0) => {
    return (value !== undefined && value !== null && !isNaN(value)) ? value : fallback;
  };

  return (
    <div className="h-full">
      {/* LAYOUT SEGÚN DOCUMENTACIÓN: Panel izquierdo + Centro + Panel derecho */}
      <div className="grid grid-cols-12 gap-6 h-full">
        
        {/* PANEL IZQUIERDO: Métricas actuales (temperatura, humedad del suelo, NDVI) */}
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="col-span-12 lg:col-span-3 space-y-4"
        >
          {/* Header del panel */}
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-4">
            <h3 className="text-lg font-bold text-white mb-1">
              🛰️ Métricas NASA
            </h3>
            <p className="text-blue-200 text-sm">
              {location?.name} • Día {gameDay}
            </p>
          </div>

          {/* Temperatura - NASA POWER */}
          <div className="bg-gradient-to-br from-red-500/20 to-orange-500/20 backdrop-blur-md rounded-lg p-4 border border-red-500/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-red-300 text-sm font-medium">🌡️ TEMPERATURA</span>
              <span className="text-xs text-red-200">NASA POWER</span>
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              {safeValue(todayWeather?.temperature, '--')}°C
            </div>
            <div className="text-xs text-red-200">
              {todayWeather?.temperature > 30 ? '� Calor extremo' : 
               todayWeather?.temperature < 10 ? '❄️ Frío' : '✅ Óptimo'}
            </div>
          </div>

          {/* Humedad del Suelo - SMAP */}
          <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-md rounded-lg p-4 border border-blue-500/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-blue-300 text-sm font-medium">💧 HUMEDAD SUELO</span>
              <span className="text-xs text-blue-200">SMAP</span>
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              {Math.round(safeValue(farm?.soilMoisture, 0.25) * 100)}%
            </div>
            <div className="w-full bg-gray-600 rounded-full h-2 mb-2">
              <div 
                className="h-2 bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500 rounded-full transition-all duration-500"
                style={{ width: `${safeValue(farm?.soilMoisture, 0.25) * 200}%` }}
              ></div>
            </div>
            <div className="text-xs text-blue-200">
              {farm?.soilMoisture > 0.3 ? '💧 Saturado' : 
               farm?.soilMoisture > 0.15 ? '✅ Óptimo' : '🚨 Seco'}
            </div>
          </div>

          {/* NDVI - Salud de Vegetación - MODIS */}
          <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-md rounded-lg p-4 border border-green-500/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-green-300 text-sm font-medium">🌱 NDVI</span>
              <span className="text-xs text-green-200">MODIS</span>
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              {safeValue(farm?.cropHealth, 1.0).toFixed(2)}
            </div>
            <div className="w-full bg-gray-600 rounded-full h-2 mb-2">
              <div 
                className="h-2 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full transition-all duration-500"
                style={{ width: `${safeValue(farm?.cropHealth, 1.0) * 100}%` }}
              ></div>
            </div>
            <div className="text-xs text-green-200">
              Índice de vegetación saludable
            </div>
          </div>

          {/* Precipitación - GPM */}
          <div className="bg-gradient-to-br from-blue-600/20 to-indigo-600/20 backdrop-blur-md rounded-lg p-4 border border-blue-600/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-blue-300 text-sm font-medium">🌧️ PRECIPITACIÓN</span>
              <span className="text-xs text-blue-200">GPM</span>
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              {safeValue(todayWeather?.precipitation, 0)}mm
            </div>
            <div className="text-xs text-blue-200">
              {todayWeather?.precipitation > 10 ? '🌧️ Lluvia intensa' : 
               todayWeather?.precipitation > 2 ? '🌦️ Lluvia ligera' : '☀️ Sin lluvia'}
            </div>
          </div>
        </motion.div>

        {/* CENTRO: Vista de la granja con overlays de datos - INSPIRACIÓN SIMCITY */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="col-span-12 lg:col-span-6 space-y-4"
        >
          {/* Vista principal de la granja */}
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 h-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white">
                🚜 Vista Satelital de la Granja
              </h3>
              <div className="text-sm text-blue-200">
                Resolución: 30m • Landsat 8
              </div>
            </div>

            {/* Simulación de vista satelital con overlays */}
            <div className="relative bg-gradient-to-br from-green-600 to-green-800 rounded-lg h-64 overflow-hidden border-2 border-green-500/30">
              {/* Grid de cultivos - Inspiración Stardew Valley */}
              <div className="absolute inset-4 grid grid-cols-6 gap-2">
                {Array.from({ length: 18 }, (_, i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1 * i, duration: 0.3 }}
                    className={`rounded border-2 ${
                      farm?.cropHealth > 0.8 ? 'bg-green-400 border-green-300' :
                      farm?.cropHealth > 0.6 ? 'bg-yellow-400 border-yellow-300' :
                      'bg-red-400 border-red-300'
                    } flex items-center justify-center text-lg`}
                  >
                    {farm?.cropHealth > 0.8 ? '🌾' : 
                     farm?.cropHealth > 0.6 ? '🌱' : '🥀'}
                  </motion.div>
                ))}
              </div>

              {/* Overlay de datos NASA */}
              <div className="absolute top-2 left-2 bg-black/50 rounded px-2 py-1 text-xs text-white">
                🛰️ NDVI: {safeValue(farm?.cropHealth, 1.0).toFixed(2)}
              </div>
              <div className="absolute top-2 right-2 bg-black/50 rounded px-2 py-1 text-xs text-white">
                💧 {Math.round(safeValue(farm?.soilMoisture, 0.25) * 100)}%
              </div>
              <div className="absolute bottom-2 left-2 bg-black/50 rounded px-2 py-1 text-xs text-white">
                🌡️ {safeValue(todayWeather?.temperature, '--')}°C
              </div>
              <div className="absolute bottom-2 right-2 bg-black/50 rounded px-2 py-1 text-xs text-white">
                🌧️ {safeValue(todayWeather?.precipitation, 0)}mm
              </div>
            </div>

            {/* Alertas críticas en el centro - SimCity style */}
            <div className="mt-4 space-y-2">
              {todayWeather?.irrigationRecommendation && (
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="flex items-center space-x-2 bg-blue-500/20 border border-blue-500 rounded-lg p-3"
                >
                  <div className="animate-pulse text-blue-400">💧</div>
                  <div className="text-blue-100 text-sm">
                    <strong>NASA RECOMIENDA:</strong> Riego necesario por bajos niveles SMAP
                  </div>
                </motion.div>
              )}
              
              {todayWeather?.temperature > 30 && (
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="flex items-center space-x-2 bg-red-500/20 border border-red-500 rounded-lg p-3"
                >
                  <div className="text-red-400">🔥</div>
                  <div className="text-red-100 text-sm">
                    <strong>ALERTA TÉRMICA:</strong> Temperatura extrema detectada por POWER API
                  </div>
                </motion.div>
              )}

              {farm?.cropHealth > 0.8 && (
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="flex items-center space-x-2 bg-green-500/20 border border-green-500 rounded-lg p-3"
                >
                  <div className="text-green-400">✅</div>
                  <div className="text-green-100 text-sm">
                    <strong>MODIS ÓPTIMO:</strong> Índice NDVI indica vegetación saludable
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>
        {/* Temperatura */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 text-center">
          <div className="text-3xl mb-2">🌡️</div>
          <div className="text-2xl font-bold text-crop-yellow">
            {todayWeather?.temperature}°C
          </div>
          <div className="text-sm text-blue-200">Temperatura</div>
          <div className="text-xs text-blue-300 mt-1">NASA POWER</div>
        </div>

        {/* Precipitación */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 text-center">
          <div className="text-3xl mb-2">🌧️</div>
          <div className="text-2xl font-bold text-water-blue">
            {todayWeather?.precipitation}mm
          </div>
          <div className="text-sm text-blue-200">Precipitación</div>
          <div className="text-xs text-blue-300 mt-1">GPM Satellite</div>
        </div>

        {/* Humedad */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 text-center">
          <div className="text-3xl mb-2">💧</div>
          <div className="text-2xl font-bold text-blue-400">
            {todayWeather?.humidity}%
          </div>
          <div className="text-sm text-blue-200">Humedad Relativa</div>
          <div className="text-xs text-blue-300 mt-1">Atmospheric Data</div>
        </div>

        {/* Evapotranspiración */}
        <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 text-center">
          <div className="text-3xl mb-2">�</div>
          <div className="text-2xl font-bold text-earth-green">
            {todayWeather?.evapotranspiration}mm
          </div>
          <div className="text-sm text-blue-200">Evapotranspiración</div>
          <div className="text-xs text-blue-300 mt-1">Plant Water Use</div>
        </div>
      </motion.div>

      {/* Alertas y recomendaciones basadas en datos NASA */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="bg-white/10 backdrop-blur-md rounded-lg p-6"
      >
        <h4 className="text-xl font-bold text-white mb-4">🚨 Alertas Satelitales</h4>
        
        <div className="space-y-3">
          {/* Alerta de riego */}
          {todayWeather?.irrigationRecommendation && (
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              className="bg-water-blue/20 border border-water-blue rounded-lg p-4 flex items-center space-x-3"
            >
              <div className="text-2xl animate-pulse">💧</div>
              <div>
                <div className="text-water-blue font-bold">Recomendación de Riego</div>
                <div className="text-blue-100 text-sm">
                  Los datos NASA indican condiciones secas. Se recomienda riego para optimizar el crecimiento.
                </div>
              </div>
            </motion.div>
          )}

          {/* Alerta de estrés por temperatura */}
          {todayWeather?.temperature > 30 && (
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              className="bg-red-500/20 border border-red-500 rounded-lg p-4 flex items-center space-x-3"
            >
              <div className="text-2xl">🔥</div>
              <div>
                <div className="text-red-300 font-bold">Alerta de Calor Extremo</div>
                <div className="text-red-100 text-sm">
                  Temperatura alta detectada. Los cultivos pueden experimentar estrés térmico.
                </div>
              </div>
            </motion.div>
          )}

          {/* Condiciones óptimas */}
          {!todayWeather?.irrigationRecommendation && todayWeather?.temperature <= 30 && todayWeather?.temperature >= 15 && (
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              className="bg-earth-green/20 border border-earth-green rounded-lg p-4 flex items-center space-x-3"
            >
              <div className="text-2xl">✅</div>
              <div>
                <div className="text-earth-green font-bold">Condiciones Óptimas</div>
                <div className="text-green-100 text-sm">
                  Los satélites reportan condiciones ideales para el crecimiento de cultivos.
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Pronóstico de 7 días */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="bg-white/10 backdrop-blur-md rounded-lg p-6"
      >
        <h4 className="text-xl font-bold text-white mb-4">� Pronóstico Semanal</h4>
        
        <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
          {weekData.map((day, index) => (
            <motion.div
              key={day.date}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
              className={`text-center p-3 rounded-lg ${
                index === currentDay 
                  ? 'bg-crop-yellow/30 border border-crop-yellow' 
                  : 'bg-white/5'
              }`}
            >
              <div className="text-xs text-blue-300 mb-1">
                {new Date(day.date).toLocaleDateString('es', { weekday: 'short' })}
              </div>
              <div className="text-sm font-bold text-white mb-2">
                {day.temperature}°
              </div>
              
              {/* Indicador visual de precipitación */}
              <div className="h-2 w-full bg-gray-600 rounded-full overflow-hidden mb-2">
                <div 
                  className="h-full bg-water-blue transition-all duration-500"
                  style={{ width: `${Math.min(day.precipitation * 10, 100)}%` }}
                ></div>
              </div>
              
              <div className="text-xs text-blue-200">
                {day.precipitation}mm
              </div>
              
              {/* Iconos de recomendaciones */}
              <div className="mt-2 text-xs">
                {day.irrigationRecommendation && <span title="Riego recomendado">💧</span>}
                {day.cropStress > 0.6 && <span title="Estrés en cultivos">⚠️</span>}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Estadísticas de resumen */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="bg-white/10 backdrop-blur-md rounded-lg p-6"
      >
        <h4 className="text-xl font-bold text-white mb-4">� Resumen del Período</h4>
        
        {weatherData.summary && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-crop-yellow">
                {weatherData.summary.avgTemperature}°C
              </div>
              <div className="text-sm text-blue-200">Temp. Promedio</div>
            </div>
            
            <div>
              <div className="text-2xl font-bold text-water-blue">
                {weatherData.summary.totalPrecipitation}mm
              </div>
              <div className="text-sm text-blue-200">Precipitación Total</div>
            </div>
            
            <div>
              <div className="text-2xl font-bold text-red-400">
                {weatherData.summary.dryDays}
              </div>
              <div className="text-sm text-blue-200">Días Secos</div>
            </div>
            
            <div>
              <div className="text-2xl font-bold text-yellow-400">
                {weatherData.summary.stressfulDays}
              </div>
              <div className="text-sm text-blue-200">Días de Estrés</div>
            </div>
            
            <div>
              <div className="text-2xl font-bold text-blue-400">
                {weatherData.summary.irrigationDays}
              </div>
              <div className="text-sm text-blue-200">Días p/ Riego</div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Información educativa sobre los satélites */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="bg-nasa-blue/20 border border-nasa-blue rounded-lg p-6"
      >
        <h4 className="text-lg font-bold text-white mb-3">🛰️ ¿Sabías que...?</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="text-blue-100">
            <strong className="text-white">NASA POWER:</strong> Combina datos de múltiples satélites 
            para proporcionar información meteorológica global con resolución de 0.5° desde 1981.
          </div>
          <div className="text-blue-100">
            <strong className="text-white">SMAP:</strong> Puede detectar humedad del suelo hasta 5cm 
            de profundidad desde el espacio, ayudando a optimizar el riego.
          </div>
          <div className="text-blue-100">
            <strong className="text-white">MODIS:</strong> Monitorea la salud de la vegetación mediante 
            el índice NDVI, visible desde 705 km de altura.
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default WeatherDashboard;
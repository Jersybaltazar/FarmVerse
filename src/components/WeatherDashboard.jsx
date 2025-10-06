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

  // DEBUG: Logs comentados para producción
  // console.group('🔍 DEBUG WeatherDashboard DETALLADO');
  // console.log('weatherData completo:', weatherData);
  // console.log('dailyData[0]:', weatherData?.dailyData?.[0]);
  // console.log('dailyData[1]:', weatherData?.dailyData?.[1]);
  // console.log('summary:', weatherData?.summary);
  // console.log('gameDay:', gameDay, '-> currentDay calculado:', Math.min(Math.max(gameDay - 1, 0), weatherData?.dailyData?.length - 1));
  // console.log('todayWeather que se va a usar:', weatherData?.dailyData?.[Math.min(Math.max(gameDay - 1, 0), weatherData?.dailyData?.length - 1)]);
  // console.groupEnd();

  if (!weatherData || !weatherData.dailyData || weatherData.dailyData.length === 0) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-lg p-6">
        <p className="text-white text-center">❌ No hay datos meteorológicos disponibles</p>
        <div className="text-xs text-white/70 mt-2">
          <p>weatherData: {weatherData ? 'existe' : 'null'}</p>
          <p>dailyData: {weatherData?.dailyData ? `${weatherData.dailyData.length} días` : 'no existe'}</p>
          <p>isLoading: {isLoadingData ? 'sí' : 'no'}</p>
        </div>
      </div>
    );
  }

  // CORRECCIÓN: Validar datos antes de usar
  const currentDay = Math.min(Math.max(gameDay - 1, 0), weatherData.dailyData.length - 1);
  const todayWeather = weatherData.dailyData[currentDay] || weatherData.dailyData[0] || {};
  const location = GAME_LOCATIONS[currentLocation] || { name: 'Ubicación Desconocida' };

  // FUNCIÓN DE VALIDACIÓN PARA EVITAR NaN
  const safeValue = (value, fallback = 0) => {
    if (value !== undefined && value !== null && !isNaN(value) && typeof value === 'number') {
      return value;
    }
    return fallback;
  };

  // FUNCIÓN ESPECÍFICA PARA TEMPERATURAS
  const safeTemp = (value) => {
    const temp = safeValue(value, null);
    if (temp === null) return '--';
    return Math.round(temp);
  };

  // DEBUG: Logs comentados para producción
  // console.log('🔍 Datos específicos:', {
  //   currentDay, todayWeather, 'todayWeather.temperature': todayWeather?.temperature,
  //   'safeTemp result': safeTemp(todayWeather?.temperature), location,
  //   dailyDataLength: weatherData.dailyData.length
  // });

  // Preparar datos para gráfico de 7 días
  const weekData = weatherData.dailyData.slice(0, 7).filter(day => day && day.temperature !== undefined);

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
              {safeTemp(todayWeather?.temperature)}°C
            </div>
            <div className="text-xs text-red-200">
              {todayWeather?.temperature > 30 ? '🔥 Calor extremo' : 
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

        {/* CENTRO: Vista de cultivos con overlays de datos NASA - INSPIRACIÓN SIMCITY */}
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
                �️ Vista Satelital de Cultivos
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
                🌡️ {safeTemp(todayWeather?.temperature)}°C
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

        {/* PANEL DERECHO: Pronóstico de 7 días (POWER API) */}
        <motion.div
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="col-span-12 lg:col-span-3 space-y-4"
        >
          {/* Header del pronóstico */}
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-4">
            <h3 className="text-lg font-bold text-white mb-1">
              📊 Pronóstico 7 Días
            </h3>
            <p className="text-blue-200 text-sm">
              NASA POWER API
            </p>
          </div>

          {/* Días de la semana */}
          <div className="space-y-2">
            {weekData.map((day, index) => (
              <motion.div
                key={day.date || index}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.1 * index }}
                className={`bg-white/10 backdrop-blur-md rounded-lg p-3 border-l-4 ${
                  index === currentDay 
                    ? 'border-yellow-400 bg-yellow-500/10' 
                    : 'border-blue-500/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-white font-medium text-sm">
                      {index === currentDay ? 'HOY' : 
                       day.date ? new Date(day.date).toLocaleDateString('es', { weekday: 'short' }).toUpperCase() : 
                       `DÍA ${index + 1}`}
                    </div>
                    <div className="text-xs text-blue-200">
                      {day.date ? new Date(day.date).toLocaleDateString('es', { day: '2-digit', month: '2-digit' }) : 'Proyección'}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-lg font-bold text-white">
                      {safeTemp(day.temperature)}°
                    </div>
                    <div className="text-xs text-blue-200">
                      {Math.round(safeValue(day.precipitation, 0))}mm
                    </div>
                  </div>
                  
                  <div className="text-2xl">
                    {safeValue(day.temperature, 20) > 30 ? '🔥' : 
                     safeValue(day.temperature, 20) > 20 ? '☀️' : 
                     safeValue(day.temperature, 20) > 10 ? '🌤️' : '❄️'}
                  </div>
                </div>

                {/* Indicadores de recomendaciones */}
                <div className="flex items-center justify-between mt-2 text-xs">
                  <div className="flex space-x-1">
                    {day.irrigationRecommendation && 
                      <span className="bg-blue-500/20 text-blue-300 px-2 py-1 rounded" title="Riego recomendado">💧</span>}
                    {day.cropStress > 0.6 && 
                      <span className="bg-red-500/20 text-red-300 px-2 py-1 rounded" title="Estrés en cultivos">⚠️</span>}
                  </div>
                  <div className="text-blue-300">
                    HR: {safeValue(day.humidity, '--')}%
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Resumen estadístico del período */}
          <div className="bg-nasa-blue/20 border border-nasa-blue rounded-lg p-4">
            <h4 className="text-white font-bold mb-3 text-sm">📈 RESUMEN PERÍODO</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="text-center">
                <div className="text-lg font-bold text-yellow-400">
                  {weatherData.summary?.avgTemperature ? Math.round(weatherData.summary.avgTemperature) + '°' : '--°'}
                </div>
                <div className="text-blue-200">Temp. Prom.</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-blue-400">
                  {weatherData.summary?.totalPrecipitation ? Math.round(weatherData.summary.totalPrecipitation) + 'mm' : '--mm'}
                </div>
                <div className="text-blue-200">Precip. Total</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-red-400">
                  {safeValue(weatherData.summary?.dryDays, 0)}
                </div>
                <div className="text-blue-200">Días Secos</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-green-400">
                  {safeValue(weatherData.summary?.irrigationDays, 0)}
                </div>
                <div className="text-blue-200">Días Riego</div>
              </div>
            </div>
          </div>

          {/* Información educativa NASA */}
          <div className="bg-white/5 rounded-lg p-3 text-xs text-blue-200">
            <div className="font-bold text-white mb-2">🛰️ Fuentes de Datos:</div>
            <div className="space-y-1">
              <div>• <strong>POWER:</strong> Clima global desde 1981</div>
              <div>• <strong>SMAP:</strong> Humedad suelo 0-5cm</div>
              <div>• <strong>MODIS:</strong> NDVI vegetación</div>
              <div>• <strong>GPM:</strong> Precipitación tiempo real</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default WeatherDashboard;
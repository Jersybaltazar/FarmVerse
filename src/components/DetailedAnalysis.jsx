import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Registrar componentes de Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

/**
 * PANTALLA 9: ANÁLISIS DETALLADO
 * Dashboard completo con gráficos, mapas de calor y proyecciones
 */
const DetailedAnalysis = ({ gameDay, weatherData, gameState, onClose }) => {
  const [activeTab, setActiveTab] = useState('overview');

  // Generar datos históricos simulados para gráficos
  const generateNDVIData = () => {
    const days = [];
    const ndviValues = [];
    const startNDVI = 0.45;
    const currentNDVI = gameState.plantHealth || 0.68;
    
    for (let i = 0; i <= gameDay; i++) {
      days.push(`Día ${i + 1}`);
      // Progresión gradual del NDVI con variaciones
      const progress = i / gameDay;
      const baseValue = startNDVI + (currentNDVI - startNDVI) * progress;
      const variation = (Math.random() - 0.5) * 0.05; // Variación de ±0.025
      ndviValues.push(Math.max(0.2, Math.min(0.85, baseValue + variation)));
    }

    return {
      labels: days.slice(-14), // Últimos 14 días
      datasets: [{
        label: 'NDVI (Salud del Cultivo)',
        data: ndviValues.slice(-14),
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.4,
        fill: true
      }]
    };
  };

  const generateHumidityData = () => {
    const days = [];
    const smapValues = [];
    const gpmValues = [];
    
    for (let i = 0; i < 14; i++) {
      days.push(`Día ${gameDay - 13 + i}`);
      smapValues.push(0.15 + Math.random() * 0.25); // SMAP 0.15-0.40
      gpmValues.push(Math.random() * 15); // GPM 0-15mm
    }

    return {
      labels: days,
      datasets: [
        {
          label: 'SMAP - Humedad del Suelo',
          data: smapValues,
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgb(59, 130, 246)',
          borderWidth: 1,
          yAxisID: 'y'
        },
        {
          label: 'GPM - Precipitación (mm)',
          data: gpmValues,
          backgroundColor: 'rgba(139, 69, 19, 0.8)',
          borderColor: 'rgb(139, 69, 19)',
          borderWidth: 1,
          yAxisID: 'y1'
        }
      ]
    };
  };

  // Generar mapa de calor del cafetal
  const generateHeatmapData = () => {
    const heatmapGrid = [];
    for (let row = 0; row < 5; row++) {
      const rowData = [];
      for (let col = 0; col < 5; col++) {
        // Simular diferentes niveles de humedad
        const baseHumidity = 0.25;
        const variation = (Math.random() - 0.5) * 0.2;
        const humidity = Math.max(0.1, Math.min(0.4, baseHumidity + variation));
        rowData.push({
          row,
          col,
          humidity: humidity,
          color: getHumidityColor(humidity)
        });
      }
      heatmapGrid.push(rowData);
    }
    return heatmapGrid;
  };

  // Determinar color según humedad
  const getHumidityColor = (humidity) => {
    if (humidity >= 0.32) return '🔵'; // Muy húmedo
    if (humidity >= 0.25) return '🟢'; // Óptimo
    if (humidity >= 0.18) return '🟡'; // Aceptable
    return '🟧'; // Seco
  };

  // Calcular proyección de cosecha
  const calculateHarvestProjection = () => {
    const currentNDVI = gameState.plantHealth || 0.68;
    const avgHumidity = 0.26; // Promedio simulado
    
    // Fórmula basada en NDVI y humedad
    const baseYield = 1200; // kg/ha base
    const ndviBonus = (currentNDVI - 0.4) * 1500; // Bonus por NDVI
    const humidityBonus = (avgHumidity - 0.15) * 800; // Bonus por humedad
    
    const projectedYield = Math.max(800, baseYield + ndviBonus + humidityBonus);
    const quality = Math.min(100, Math.max(50, currentNDVI * 120 + avgHumidity * 100));
    const pricePerKg = 10 + (quality / 100) * 5; // S/. 10-15 por kg
    const totalValue = projectedYield * pricePerKg;

    return {
      yield: Math.round(projectedYield),
      quality: Math.round(quality),
      value: Math.round(totalValue),
      pricePerKg: pricePerKg.toFixed(2)
    };
  };

  const ndviData = generateNDVIData();
  const humidityData = generateHumidityData();
  const heatmapData = generateHeatmapData();
  const harvestProjection = calculateHarvestProjection();

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: 'white' }
      },
      title: {
        display: false
      }
    },
    scales: {
      x: {
        ticks: { color: 'white' },
        grid: { color: 'rgba(255,255,255,0.1)' }
      },
      y: {
        ticks: { color: 'white' },
        grid: { color: 'rgba(255,255,255,0.1)' }
      }
    }
  };

  const humidityChartOptions = {
    ...chartOptions,
    scales: {
      ...chartOptions.scales,
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        ticks: { color: 'white' },
        grid: { color: 'rgba(255,255,255,0.1)' },
        title: {
          display: true,
          text: 'Humedad SMAP',
          color: 'white'
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        ticks: { color: 'white' },
        grid: { drawOnChartArea: false },
        title: {
          display: true,
          text: 'Precipitación (mm)',
          color: 'white'
        }
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-gradient-to-br from-gray-900 to-blue-900 rounded-3xl border border-white/20 w-full max-w-6xl max-h-[95vh] overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="bg-black/30 backdrop-blur-md border-b border-white/10 p-6">
          <div className="flex items-center justify-between">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className="flex items-center space-x-2 text-white/80 hover:text-white transition-colors"
            >
              <span className="text-xl">←</span>
              <span className="font-medium">Volver al Cafetal</span>
            </motion.button>
            
            <h1 className="text-white text-2xl font-bold">
              📊 ANÁLISIS COMPLETO - DÍA {gameDay}
            </h1>
            
            <div className="w-32"></div> {/* Spacer */}
          </div>
        </div>

        {/* Contenido */}
        <div className="p-6 overflow-y-auto max-h-[calc(95vh-100px)]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            
            {/* Gráfico NDVI */}
            <motion.div
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10"
            >
              <h3 className="text-white text-lg font-bold mb-4 flex items-center">
                <span className="text-2xl mr-2">🌱</span>
                EVOLUCIÓN NDVI
              </h3>
              <div className="h-64">
                <Line data={ndviData} options={chartOptions} />
              </div>
              <div className="mt-4 text-center">
                <span className="text-green-400 font-bold text-lg">
                  0.45 → {gameState.plantHealth?.toFixed(2) || '0.68'}
                </span>
                <div className="text-white/60 text-sm mt-1">
                  Progresión en {gameDay} días
                </div>
              </div>
            </motion.div>

            {/* Gráfico Humedad vs Lluvia */}
            <motion.div
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10"
            >
              <h3 className="text-white text-lg font-bold mb-4 flex items-center">
                <span className="text-2xl mr-2">💧</span>
                HUMEDAD vs LLUVIA
              </h3>
              <div className="h-64">
                <Bar data={humidityData} options={humidityChartOptions} />
              </div>
              <div className="mt-4 text-center text-sm text-white/80">
                SMAP vs GPM - Últimos 14 días
              </div>
            </motion.div>
          </div>

          {/* Mapa de Calor */}
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 mb-6"
          >
            <h3 className="text-white text-xl font-bold mb-6 flex items-center">
              <span className="text-2xl mr-2">🗺️</span>
              MAPA DE CALOR - HUMEDAD DEL SUELO (SMAP)
            </h3>
            
            <div className="flex justify-center mb-6">
              <div className="grid grid-cols-5 gap-2 p-4 bg-black/20 rounded-xl">
                {heatmapData.map((row, rowIndex) =>
                  row.map((cell, colIndex) => (
                    <motion.div
                      key={`${rowIndex}-${colIndex}`}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.4 + (rowIndex * 5 + colIndex) * 0.02 }}
                      className="w-12 h-12 flex items-center justify-center text-2xl cursor-pointer hover:scale-110 transition-transform"
                      title={`Humedad: ${cell.humidity.toFixed(2)}`}
                    >
                      {cell.color}
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-white text-sm">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">🔵</span>
                <span>Zona húmeda (&gt;0.32)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-2xl">🟢</span>
                <span>Zona óptima (0.25-0.32)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-2xl">🟡</span>
                <span>Zona aceptable (0.18-0.25)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-2xl">🟧</span>
                <span>Zona seca (&lt;0.18)</span>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="mt-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4"
            >
              <div className="flex items-center text-yellow-400">
                <span className="text-xl mr-2">💡</span>
                <span className="font-bold">Consejo: </span>
                <span>Riega zonas naranjas para mejorar uniformidad</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Proyección de Cosecha */}
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10"
          >
            <h3 className="text-white text-xl font-bold mb-6 flex items-center">
              <span className="text-2xl mr-2">📈</span>
              PROYECCIÓN COSECHA
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-white font-bold mb-4">Con tendencia actual:</h4>
                <div className="space-y-3 text-white">
                  <div className="flex justify-between">
                    <span>• Rendimiento:</span>
                    <span className="font-bold text-green-400">{harvestProjection.yield} kg/ha</span>
                  </div>
                  <div className="flex justify-between">
                    <span>• Calidad:</span>
                    <span className={`font-bold ${harvestProjection.quality >= 80 ? 'text-green-400' : harvestProjection.quality >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {harvestProjection.quality}/100
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>• Precio por kg:</span>
                    <span className="font-bold text-blue-400">S/. {harvestProjection.pricePerKg}</span>
                  </div>
                  <div className="flex justify-between border-t border-white/20 pt-3">
                    <span>• Valor total:</span>
                    <span className="font-bold text-green-400 text-lg">S/. {harvestProjection.value.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4">
                <div className="flex items-center text-orange-400 mb-3">
                  <span className="text-xl mr-2">⚠️</span>
                  <span className="font-bold">Para alcanzar meta (1,850 kg):</span>
                </div>
                <div className="space-y-2 text-orange-100 text-sm">
                  <div className="flex items-center">
                    <span className="text-orange-400 mr-2">•</span>
                    <span>Mantén NDVI &gt; 0.65</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-orange-400 mr-2">•</span>
                    <span>SMAP entre 0.25-0.32</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-orange-400 mr-2">•</span>
                    <span>Riega regularmente zonas secas</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-orange-400 mr-2">•</span>
                    <span>Protege de eventos climáticos</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default DetailedAnalysis;
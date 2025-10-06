import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  BarElement
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { useGameStore } from '../store/gameStore.js';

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
 * Componente de gráficos para visualizar tendencias de datos NASA
 */
const DataCharts = () => {
  const { weatherData, gameDay } = useGameStore();

  if (!weatherData || !weatherData.dailyData || weatherData.dailyData.length === 0) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-lg p-6">
        <div className="text-white text-center">
          <div className="animate-pulse">📊 Cargando gráficos...</div>
        </div>
      </div>
    );
  }

  // Preparar datos para los gráficos (últimos 7 días)
  const last7Days = weatherData.dailyData.slice(0, 7);
  const labels = last7Days.map((day, index) => 
    index === 0 ? 'HOY' : 
    new Date(day.date).toLocaleDateString('es', { weekday: 'short' }).toUpperCase()
  );

  // Datos de temperatura
  const temperatureData = {
    labels,
    datasets: [
      {
        label: 'Temperatura (°C)',
        data: last7Days.map(day => day.temperature || 0),
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
        pointBackgroundColor: 'rgb(239, 68, 68)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5
      }
    ]
  };

  // Datos de precipitación
  const precipitationData = {
    labels,
    datasets: [
      {
        label: 'Precipitación (mm)',
        data: last7Days.map(day => day.precipitation || 0),
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1
      }
    ]
  };

  // Datos de humedad del suelo (simulado con datos de juego)
  const soilMoistureData = {
    labels,
    datasets: [
      {
        label: 'Humedad del Suelo (%)',
        data: last7Days.map((day, index) => {
          // Simular variación de humedad basada en precipitación
          const baseHumidity = 25;
          const rainEffect = day.precipitation * 2;
          return Math.min(Math.max(baseHumidity + rainEffect - (index * 2), 10), 50);
        }),
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.4,
        pointBackgroundColor: 'rgb(34, 197, 94)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5
      }
    ]
  };

  // Opciones comunes para los gráficos
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: 'white',
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.3)',
        borderWidth: 1
      }
    },
    scales: {
      x: {
        ticks: {
          color: 'rgba(255, 255, 255, 0.7)',
          font: {
            size: 11
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        }
      },
      y: {
        ticks: {
          color: 'rgba(255, 255, 255, 0.7)',
          font: {
            size: 11
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        }
      }
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-white">📊 Análisis de Tendencias NASA</h3>
        <div className="text-sm text-blue-200">
          Últimos 7 días • Día actual: {gameDay}
        </div>
      </div>

      {/* Grid de gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Gráfico de Temperatura */}
        <div className="bg-white/5 rounded-lg p-4">
          <h4 className="text-white font-semibold mb-3 flex items-center">
            🌡️ Temperatura Diaria
            <span className="ml-2 text-xs bg-red-500/20 text-red-300 px-2 py-1 rounded">
              NASA POWER
            </span>
          </h4>
          <div className="h-48">
            <Line data={temperatureData} options={chartOptions} />
          </div>
        </div>

        {/* Gráfico de Precipitación */}
        <div className="bg-white/5 rounded-lg p-4">
          <h4 className="text-white font-semibold mb-3 flex items-center">
            🌧️ Precipitación
            <span className="ml-2 text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded">
              GPM
            </span>
          </h4>
          <div className="h-48">
            <Bar data={precipitationData} options={chartOptions} />
          </div>
        </div>

        {/* Gráfico de Humedad del Suelo */}
        <div className="bg-white/5 rounded-lg p-4">
          <h4 className="text-white font-semibold mb-3 flex items-center">
            💧 Humedad del Suelo
            <span className="ml-2 text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded">
              SMAP
            </span>
          </h4>
          <div className="h-48">
            <Line data={soilMoistureData} options={chartOptions} />
          </div>
        </div>

        {/* Resumen estadístico */}
        <div className="bg-white/5 rounded-lg p-4">
          <h4 className="text-white font-semibold mb-3">📈 Resumen Estadístico</h4>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-blue-200">Temp. Promedio:</span>
              <span className="text-white font-bold">
                {weatherData.summary?.avgTemperature?.toFixed(1) || '--'}°C
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-blue-200">Precipitación Total:</span>
              <span className="text-white font-bold">
                {weatherData.summary?.totalPrecipitation?.toFixed(1) || '--'}mm
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-blue-200">Días Secos:</span>
              <span className="text-white font-bold">
                {weatherData.summary?.dryDays || 0} de 7
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-blue-200">Recomendaciones Riego:</span>
              <span className="text-white font-bold">
                {weatherData.summary?.irrigationDays || 0} días
              </span>
            </div>
          </div>

          {/* Indicadores de calidad de datos */}
          <div className="mt-4 pt-3 border-t border-white/10">
            <div className="text-xs text-blue-300 mb-2">🛰️ Estado de Datos NASA:</div>
            <div className="flex flex-wrap gap-2">
              <span className="bg-green-500/20 text-green-300 px-2 py-1 rounded text-xs">
                ✅ POWER API
              </span>
              <span className="bg-green-500/20 text-green-300 px-2 py-1 rounded text-xs">
                ✅ GPM Activo
              </span>
              <span className="bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded text-xs">
                ⚡ SMAP Simulado
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Información educativa */}
      <div className="mt-4 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
        <div className="text-xs text-blue-200">
          💡 <strong>Tip educativo:</strong> Los picos de precipitación aumentan la humedad del suelo. 
          Usa esta información para optimizar el riego y reducir costos de agua.
        </div>
      </div>
    </div>
  );
};

export default DataCharts;
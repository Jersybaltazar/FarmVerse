import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { useGameStore } from '../store/gameStore.js';
import { GAME_LOCATIONS } from '../services/NASADataProvider.js';
import 'leaflet/dist/leaflet.css';

// Fix para los íconos de Leaflet en React
import L from 'leaflet';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

/**
 * Mapa interactivo para seleccionar ubicaciones de granja
 * Muestra las 4 ubicaciones disponibles del juego
 */
const InteractiveMap = () => {
  const { currentLocation, changeLocation, weatherData } = useGameStore();

  const handleLocationClick = (locationKey) => {
    if (locationKey !== currentLocation) {
      changeLocation(locationKey);
    }
  };

  // Crear íconos personalizados para cada tipo de ubicación
  const createCustomIcon = (locationKey, isActive) => {
    const colors = {
      'huanuco-peru': '#9b59b6',   // Púrpura para Perú
      'usa-midwest': '#1f77b4',    // Azul para USA
      'kenya-rift': '#ff7f0e',     // Naranja para Kenya
      'india-punjab': '#2ca02c',   // Verde para India
      'brazil-cerrado': '#d62728'  // Rojo para Brasil
    };

    return L.divIcon({
      className: 'custom-farm-marker',
      html: `
        <div style="
          background-color: ${colors[locationKey]};
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 3px solid ${isActive ? '#fff' : '#333'};
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
        ">
          🚜
        </div>
      `,
      iconSize: [26, 26],
      iconAnchor: [13, 13]
    });
  };

  return (
    <div className="w-full h-full bg-white/10 backdrop-blur-md rounded-lg overflow-hidden">
      {/* Header del mapa */}
      <div className="bg-white/20 p-3 border-b border-white/10">
        <h3 className="text-white font-bold text-lg">🌍 Ubicaciones Globales</h3>
        <p className="text-blue-200 text-sm">Haz clic en una ubicación para cambiar tu granja</p>
      </div>

      {/* Contenedor del mapa */}
      <div className="h-80 relative">
        <MapContainer
          center={[20, 0]} // Centro del mundo
          zoom={2}
          style={{ height: '100%', width: '100%' }}
          className="z-10"
        >
          {/* Capa base del mapa */}
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />

          {/* Marcadores para cada ubicación del juego */}
          {Object.entries(GAME_LOCATIONS).map(([key, location]) => (
            <Marker
              key={key}
              position={[location.lat, location.lon]}
              icon={createCustomIcon(key, key === currentLocation)}
              eventHandlers={{
                click: () => handleLocationClick(key)
              }}
            >
              <Popup>
                <div className="text-center">
                  <h4 className="font-bold text-lg mb-2">{location.name}</h4>
                  <p className="text-sm mb-2">📍 {location.lat}°, {location.lon}°</p>
                  
                  {key === currentLocation ? (
                    <div className="text-green-600 font-bold">
                      ✅ Ubicación Actual
                    </div>
                  ) : (
                    <button
                      onClick={() => handleLocationClick(key)}
                      className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600 transition-colors"
                    >
                      🚜 Mover Granja Aquí
                    </button>
                  )}

                  {/* Mostrar datos meteorológicos si están disponibles */}
                  {weatherData && key === currentLocation && (
                    <div className="mt-2 text-xs bg-blue-50 p-2 rounded">
                      <div>🌡️ {weatherData.dailyData?.[0]?.temperature || '--'}°C</div>
                      <div>🌧️ {weatherData.dailyData?.[0]?.precipitation || 0}mm</div>
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Panel de información de la ubicación actual */}
      <div className="p-3 bg-white/10">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-white font-medium">Granja Actual:</span>
            <span className="text-blue-200 ml-2">
              {GAME_LOCATIONS[currentLocation]?.name}
            </span>
          </div>
          <div className="text-xs text-blue-300">
            📡 NASA Data: {weatherData ? 'Conectado' : 'Cargando...'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveMap;
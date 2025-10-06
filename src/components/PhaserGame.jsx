import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { useGameStore } from '../store/gameStore.js';
import FarmScene from '../game/FarmScene.js';

/**
 * Componente que integra Phaser.js con React
 * Implementación según documentación técnica
 */
const PhaserGame = () => {
  const gameRef = useRef(null);
  const phaserGameRef = useRef(null);
  const { weatherData, farm, gameDay } = useGameStore();

  useEffect(() => {
    // Configuración del juego Phaser
    const config = {
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: gameRef.current,
      backgroundColor: '#228B22',
      scene: FarmScene,
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: 0 }
        }
      },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
      }
    };

    // Crear juego Phaser
    phaserGameRef.current = new Phaser.Game(config);

    // Cleanup al desmontar
    return () => {
      if (phaserGameRef.current) {
        phaserGameRef.current.destroy(true);
        phaserGameRef.current = null;
      }
    };
  }, []);

  // Sincronizar datos de NASA con Phaser
  useEffect(() => {
    if (phaserGameRef.current && weatherData) {
      phaserGameRef.current.events.emit('updateWeatherData', weatherData);
    }
  }, [weatherData]);

  // Sincronizar estadísticas de la granja
  useEffect(() => {
    if (phaserGameRef.current && farm) {
      phaserGameRef.current.events.emit('updateFarmStats', farm);
    }
  }, [farm]);

  // Escuchar eventos desde Phaser
  useEffect(() => {
    if (phaserGameRef.current) {
      const handleDayAdvanced = (data) => {
        // Actualizar store de React cuando Phaser avanza un día
        console.log('Día avanzado desde Phaser:', data);
      };

      phaserGameRef.current.events.on('dayAdvanced', handleDayAdvanced);

      return () => {
        if (phaserGameRef.current) {
          phaserGameRef.current.events.off('dayAdvanced', handleDayAdvanced);
        }
      };
    }
  }, []);

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-lg overflow-hidden">
      {/* Header del juego */}
      <div className="p-4 bg-white/10 border-b border-white/20">
        <h3 className="text-xl font-bold text-white flex items-center">
          🎮 Simulación de Granja
        </h3>
        <p className="text-blue-200 text-sm">
          Usa los datos NASA para tomar decisiones y optimizar tus cultivos
        </p>
      </div>

      {/* Contenedor del juego Phaser */}
      <div 
        ref={gameRef}
        className="w-full h-[600px] bg-earth-green"
        style={{ 
          minHeight: '600px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      />

      {/* Controles e información adicional */}
      <div className="p-4 bg-white/10 border-t border-white/20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-sm">
          <div>
            <div className="text-white font-bold">Día {gameDay}</div>
            <div className="text-blue-200">Día actual</div>
          </div>
          <div>
            <div className="text-crop-yellow font-bold">${farm.money}</div>
            <div className="text-blue-200">Dinero</div>
          </div>
          <div>
            <div className="text-water-blue font-bold">{farm.water}</div>
            <div className="text-blue-200">Agua</div>
          </div>
          <div>
            <div className="text-earth-green font-bold">{Math.round(farm.cropHealth * 100)}%</div>
            <div className="text-blue-200">Salud cultivos</div>
          </div>
        </div>
        
        <div className="mt-4 text-xs text-blue-300 text-center">
          💡 Consejo: Haz clic en los cultivos para cosechar cuando estén maduros (dorados)
        </div>
      </div>
    </div>
  );
};

export default PhaserGame;
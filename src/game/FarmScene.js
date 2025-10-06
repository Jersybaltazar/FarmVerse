import Phaser from 'phaser';

/**
 * Escena principal del juego - Granja con datos NASA
 * Implementación según documentación técnica
 */
export default class FarmScene extends Phaser.Scene {
  constructor() {
    super({ key: 'FarmScene' });
    this.crops = [];
    this.weatherData = null;
    this.gameDay = 1;
    this.farmStats = {
      soilMoisture: 0.25,
      cropHealth: 1.0,
      water: 100,
      money: 1000
    };
  }

  preload() {
    // Crear sprites simples para el prototipo
    this.load.image('bg', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==');
    
    // Sprites de cultivos (usando colores por ahora)
    this.createCropSprites();
  }

  create() {
    // Fondo de la granja
    this.add.rectangle(400, 300, 800, 600, 0x228B22).setOrigin(0.5);
    
    // Título
    this.add.text(400, 50, '🌾 FarmVerse Global', {
      fontSize: '24px',
      fontFamily: 'Arial',
      fill: '#FFFFFF',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // Información del día
    this.dayText = this.add.text(50, 100, `Día: ${this.gameDay}`, {
      fontSize: '16px',
      fontFamily: 'Arial',
      fill: '#FFFFFF'
    });

    // Estadísticas de la granja
    this.statsText = this.add.text(50, 130, '', {
      fontSize: '14px',
      fontFamily: 'Arial',
      fill: '#FFFFFF'
    });

    // Crear grid de cultivos (3x3)
    this.createCropGrid();

    // Panel de datos NASA
    this.createNASAPanel();

    // Controles del juego
    this.createGameControls();

    // Actualizar display inicial
    this.updateDisplay();

    // Configurar comunicación con React
    this.setupReactCommunication();
  }

  createCropSprites() {
    // Crear sprites simples usando Graphics
    const graphics = this.add.graphics();
    
    // Sprite de semilla (pequeño círculo verde)
    graphics.fillStyle(0x90EE90);
    graphics.fillCircle(16, 16, 8);
    graphics.generateTexture('seedling', 32, 32);
    
    // Sprite de planta creciendo (rectángulo verde más alto)
    graphics.clear();
    graphics.fillStyle(0x32CD32);
    graphics.fillRect(12, 20, 8, 12);
    graphics.generateTexture('sprouting', 32, 32);
    
    // Sprite de planta madura (forma más compleja)
    graphics.clear();
    graphics.fillStyle(0x228B22);
    graphics.fillRect(14, 8, 4, 24);
    graphics.fillStyle(0x32CD32);
    graphics.fillCircle(10, 12, 4);
    graphics.fillCircle(22, 12, 4);
    graphics.fillCircle(16, 6, 4);
    graphics.generateTexture('growing', 32, 32);
    
    // Sprite de cultivo listo para cosechar
    graphics.clear();
    graphics.fillStyle(0x8B4513);
    graphics.fillRect(14, 16, 4, 16);
    graphics.fillStyle(0xFFD700);
    graphics.fillCircle(8, 8, 6);
    graphics.fillCircle(24, 8, 6);
    graphics.fillCircle(16, 4, 6);
    graphics.generateTexture('mature', 32, 32);
    
    graphics.destroy();
  }

  createCropGrid() {
    const startX = 200;
    const startY = 200;
    const spacing = 80;

    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const x = startX + col * spacing;
        const y = startY + row * spacing;
        
        // Crear tile de tierra
        const soil = this.add.rectangle(x, y, 60, 60, 0x8B4513);
        soil.setStroke(0x654321, 2);
        
        // Crear cultivo
        const crop = this.add.sprite(x, y - 10, 'seedling');
        crop.setInteractive();
        
        // Datos del cultivo
        const cropData = {
          sprite: crop,
          soilTile: soil,
          stage: 'seedling',
          health: 1.0,
          daysGrown: 0,
          id: row * 3 + col
        };
        
        this.crops.push(cropData);
        
        // Evento de click en cultivo
        crop.on('pointerdown', () => this.onCropClick(cropData));
      }
    }
  }

  createNASAPanel() {
    // Panel de información NASA
    const panel = this.add.rectangle(600, 200, 180, 200, 0x000080, 0.8);
    panel.setStroke(0x0000FF, 2);
    
    this.add.text(600, 120, '🛰️ NASA Data', {
      fontSize: '16px',
      fontFamily: 'Arial',
      fill: '#FFFFFF',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // Placeholders para datos
    this.tempText = this.add.text(520, 150, 'Temp: --°C', {
      fontSize: '12px',
      fontFamily: 'Arial',
      fill: '#FFFFFF'
    });

    this.precipText = this.add.text(520, 170, 'Lluvia: --mm', {
      fontSize: '12px',
      fontFamily: 'Arial',
      fill: '#FFFFFF'
    });

    this.humidityText = this.add.text(520, 190, 'Humedad: --%', {
      fontSize: '12px',
      fontFamily: 'Arial',
      fill: '#FFFFFF'
    });

    this.soilText = this.add.text(520, 210, 'Suelo: --', {
      fontSize: '12px',
      fontFamily: 'Arial',
      fill: '#FFFFFF'
    });

    // Recomendaciones
    this.recommendationText = this.add.text(520, 240, '', {
      fontSize: '11px',
      fontFamily: 'Arial',
      fill: '#FFFF00',
      wordWrap: { width: 160 }
    });
  }

  createGameControls() {
    // Botón siguiente día
    const nextDayBtn = this.add.rectangle(150, 500, 120, 40, 0xFFD700);
    nextDayBtn.setStroke(0xFFA500, 2);
    nextDayBtn.setInteractive();
    
    this.add.text(150, 500, '⏭️ Siguiente Día', {
      fontSize: '12px',
      fontFamily: 'Arial',
      fill: '#000000',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    nextDayBtn.on('pointerdown', () => this.nextDay());

    // Botón regar
    const waterBtn = this.add.rectangle(300, 500, 100, 40, 0x4682B4);
    waterBtn.setStroke(0x1E90FF, 2);
    waterBtn.setInteractive();
    
    this.add.text(300, 500, '💧 Regar', {
      fontSize: '12px',
      fontFamily: 'Arial',
      fill: '#FFFFFF',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    waterBtn.on('pointerdown', () => this.waterCrops());

    // Botón fertilizar
    const fertilizeBtn = this.add.rectangle(450, 500, 100, 40, 0x228B22);
    fertilizeBtn.setStroke(0x32CD32, 2);
    fertilizeBtn.setInteractive();
    
    this.add.text(450, 500, '🌿 Fertilizar', {
      fontSize: '12px',
      fontFamily: 'Arial',
      fill: '#FFFFFF',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    fertilizeBtn.on('pointerdown', () => this.fertilizeCrops());
  }

  setupReactCommunication() {
    // Escuchar eventos desde React
    this.game.events.on('updateWeatherData', (data) => {
      this.weatherData = data;
      this.updateNASADisplay();
    });

    this.game.events.on('updateFarmStats', (stats) => {
      this.farmStats = { ...this.farmStats, ...stats };
      this.updateDisplay();
    });
  }

  updateNASADisplay() {
    if (!this.weatherData || !this.weatherData.dailyData) return;

    const today = this.weatherData.dailyData[Math.min(this.gameDay - 1, this.weatherData.dailyData.length - 1)];
    
    this.tempText.setText(`Temp: ${today.temperature}°C`);
    this.precipText.setText(`Lluvia: ${today.precipitation}mm`);
    this.humidityText.setText(`Humedad: ${today.humidity}%`);
    this.soilText.setText(`Suelo: ${this.farmStats.soilMoisture.toFixed(2)}`);

    // Recomendaciones basadas en datos NASA
    let recommendation = '';
    if (today.irrigationRecommendation) {
      recommendation = '💧 NASA recomienda riego';
    } else if (today.temperature > 30) {
      recommendation = '🔥 Temperatura alta detectada';
    } else {
      recommendation = '✅ Condiciones óptimas';
    }
    
    this.recommendationText.setText(recommendation);
  }

  updateDisplay() {
    this.dayText.setText(`Día: ${this.gameDay}`);
    this.statsText.setText(
      `💰 $${this.farmStats.money} | 💧 ${this.farmStats.water} | 🌱 ${Math.round(this.farmStats.cropHealth * 100)}%`
    );
  }

  nextDay() {
    this.gameDay++;
    
    // Simular efectos del clima en cultivos
    if (this.weatherData) {
      this.simulateWeatherEffects();
    }
    
    // Hacer crecer cultivos
    this.growCrops();
    
    // Actualizar display
    this.updateDisplay();
    this.updateNASADisplay();

    // Notificar a React
    this.game.events.emit('dayAdvanced', {
      day: this.gameDay,
      farmStats: this.farmStats
    });
  }

  simulateWeatherEffects() {
    const today = this.weatherData.dailyData[Math.min(this.gameDay - 1, this.weatherData.dailyData.length - 1)];
    
    // Efectos de precipitación en humedad del suelo
    this.farmStats.soilMoisture += today.precipitation * 0.01;
    
    // Efectos de evapotranspiración
    this.farmStats.soilMoisture -= today.evapotranspiration * 0.005;
    
    // Limitar valores
    this.farmStats.soilMoisture = Math.max(0, Math.min(0.5, this.farmStats.soilMoisture));
    
    // Efectos en salud de cultivos
    if (today.temperature > 35 || today.temperature < 5) {
      this.farmStats.cropHealth -= 0.1;
    }
    
    if (this.farmStats.soilMoisture < 0.1) {
      this.farmStats.cropHealth -= 0.05;
    }
    
    this.farmStats.cropHealth = Math.max(0, Math.min(1, this.farmStats.cropHealth));
  }

  growCrops() {
    this.crops.forEach(crop => {
      crop.daysGrown++;
      
      // Cambiar sprite según días crecidos
      if (crop.daysGrown > 15) {
        crop.stage = 'mature';
        crop.sprite.setTexture('mature');
      } else if (crop.daysGrown > 8) {
        crop.stage = 'growing';
        crop.sprite.setTexture('growing');
      } else if (crop.daysGrown > 3) {
        crop.stage = 'sprouting';
        crop.sprite.setTexture('sprouting');
      }
      
      // Aplicar efectos de salud
      crop.health = this.farmStats.cropHealth;
      
      // Cambiar tinte según salud
      if (crop.health < 0.3) {
        crop.sprite.setTint(0xFF4444);
      } else if (crop.health < 0.6) {
        crop.sprite.setTint(0xFFAA44);
      } else {
        crop.sprite.clearTint();
      }
    });
  }

  waterCrops() {
    if (this.farmStats.water < 10) {
      this.showMessage('❌ No hay suficiente agua');
      return;
    }

    this.farmStats.water -= 10;
    this.farmStats.soilMoisture += 0.15;
    this.farmStats.soilMoisture = Math.min(0.45, this.farmStats.soilMoisture);
    
    this.showMessage('💧 Cultivos regados');
    this.updateDisplay();

    // Efecto visual
    this.tweens.add({
      targets: this.crops.map(c => c.sprite),
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 200,
      yoyo: true
    });
  }

  fertilizeCrops() {
    if (this.farmStats.money < 50) {
      this.showMessage('❌ No hay suficiente dinero');
      return;
    }

    this.farmStats.money -= 50;
    this.farmStats.cropHealth += 0.1;
    this.farmStats.cropHealth = Math.min(1.0, this.farmStats.cropHealth);
    
    this.showMessage('🌿 Fertilizante aplicado');
    this.updateDisplay();

    // Efecto visual
    this.crops.forEach(crop => {
      crop.sprite.clearTint();
    });
  }

  onCropClick(cropData) {
    if (cropData.stage === 'mature') {
      // Cosechar
      const harvest = Math.round(cropData.health * 100);
      this.farmStats.money += harvest;
      
      // Reset cultivo
      cropData.stage = 'seedling';
      cropData.daysGrown = 0;
      cropData.health = this.farmStats.cropHealth;
      cropData.sprite.setTexture('seedling');
      cropData.sprite.clearTint();
      
      this.showMessage(`🌽 Cosechado: +$${harvest}`);
      this.updateDisplay();
    } else {
      this.showMessage(`🌱 ${cropData.stage} - ${cropData.daysGrown} días`);
    }
  }

  showMessage(text) {
    const message = this.add.text(400, 100, text, {
      fontSize: '16px',
      fontFamily: 'Arial',
      fill: '#FFFF00',
      fontStyle: 'bold',
      backgroundColor: '#000000',
      padding: { x: 10, y: 5 }
    }).setOrigin(0.5);

    this.tweens.add({
      targets: message,
      alpha: 0,
      y: 70,
      duration: 2000,
      onComplete: () => message.destroy()
    });
  }

  // Método para obtener estado actual (para React)
  getGameState() {
    return {
      gameDay: this.gameDay,
      farmStats: this.farmStats,
      crops: this.crops.map(c => ({
        id: c.id,
        stage: c.stage,
        health: c.health,
        daysGrown: c.daysGrown
      }))
    };
  }
}
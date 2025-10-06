import { create } from 'zustand';
import NASADataProvider, { GAME_LOCATIONS } from '../services/NASADataProvider.js';

/**
 * Store principal del juego FarmVerse Global
 * Maneja el estado del juego, datos NASA y progreso del jugador
 */
export const useGameStore = create((set, get) => ({
  // Estado del juego
  gameState: 'loading', // 'loading', 'menu', 'playing', 'paused'
  currentLevel: 1,
  currentLocation: 'huanuco-peru',
  gameDay: 1,
  
  // Datos NASA
  nasaDataProvider: new NASADataProvider(GAME_LOCATIONS['huanuco-peru']),
  weatherData: null,
  isLoadingData: false,
  lastDataUpdate: null,
  _initialized: false, // Flag para evitar múltiples inicializaciones
  
  // Estado de la granja
  farm: {
    crops: [],
    soilMoisture: 0.25, // 0-0.5 m³/m³
    cropHealth: 1.0, // 0-1
    water: 100, // unidades de agua disponible
    money: 1000, // moneda del juego
    experience: 0
  },
  
  // UI Estado
  showTutorial: true,
  activePanel: 'dashboard', // 'dashboard', 'map', 'farm'
  notifications: [],
  
  // Sistema de Decisiones
  currentDecision: null,
  decisionHistory: [],
  lastDecisionDay: 0,
  
  // Sistema de Eventos Climáticos
  currentWeatherEvent: null,
  weatherEventHistory: [],
  lastWeatherEventDay: 0,
  
  // Acciones del juego
  
  /**
   * Inicializa el juego y carga datos iniciales de NASA
   */
  initializeGame: async () => {
    const { _initialized } = get();
    if (_initialized) {
      console.log('🎮 Juego ya está inicializado');
      return;
    }
    
    console.log('🚀 Iniciando juego...');
    set({ gameState: 'loading', isLoadingData: true, _initialized: true });
    
    try {
      const { nasaDataProvider } = get();
      console.log('🛰️ Consultando API NASA...');
      const weatherData = await nasaDataProvider.getCurrentWeatherData();
      
      set({
        weatherData,
        isLoadingData: false,
        lastDataUpdate: new Date(),
        gameState: 'playing'
      });
      
      console.log('🎮 Juego inicializado con datos NASA:', weatherData);
    } catch (error) {
      console.error('❌ Error inicializando juego:', error);
      
      // En caso de error, usar datos de fallback
      const { nasaDataProvider } = get();
      const fallbackData = nasaDataProvider.getFallbackData();
      
      set({ 
        weatherData: fallbackData,
        isLoadingData: false, 
        gameState: 'playing',
        lastDataUpdate: new Date()
      });
      
      console.log('🔄 Usando datos de respaldo para inicializar el juego');
    }
  },

  /**
   * Cambia la ubicación del juego y carga nuevos datos
   */
  changeLocation: async (locationKey) => {
    if (!GAME_LOCATIONS[locationKey]) {
      console.error('❌ Ubicación no válida:', locationKey);
      return;
    }

    set({ isLoadingData: true, currentLocation: locationKey });
    
    try {
      const { nasaDataProvider } = get();
      const location = GAME_LOCATIONS[locationKey];
      
      nasaDataProvider.setLocation(location.lat, location.lon);
      const weatherData = await nasaDataProvider.getCurrentWeatherData();
      
      set({
        weatherData,
        isLoadingData: false,
        lastDataUpdate: new Date()
      });
      
      // Notificación
      get().addNotification(`📍 Granja trasladada a ${location.name}`, 'success');
      
    } catch (error) {
      console.error('❌ Error cambiando ubicación:', error);
      
      // En caso de error, usar datos de fallback para la nueva ubicación
      const { nasaDataProvider } = get();
      const location = GAME_LOCATIONS[locationKey];
      nasaDataProvider.setLocation(location.lat, location.lon);
      const fallbackData = nasaDataProvider.getFallbackData();
      
      set({ 
        weatherData: fallbackData,
        isLoadingData: false,
        lastDataUpdate: new Date()
      });
      
      get().addNotification(`📍 Granja trasladada a ${location.name} (datos de respaldo)`, 'warning');
    }
  },

  /**
   * Inicia una nueva partida
   */
  startGame: async () => {
    const { weatherData, nasaDataProvider } = get();
    
    // Si no hay datos meteorológicos, cargar datos de fallback
    if (!weatherData) {
      console.log('⚠️ No hay datos meteorológicos, cargando datos de respaldo...');
      const fallbackData = nasaDataProvider.getFallbackData();
      set({ weatherData: fallbackData });
    }
    
    set({
      gameState: 'playing',
      gameDay: 1,
      farm: {
        crops: [
          { id: 1, type: 'corn', plantedDay: 1, health: 1.0, stage: 'seedling' },
          { id: 2, type: 'corn', plantedDay: 1, health: 1.0, stage: 'seedling' },
          { id: 3, type: 'corn', plantedDay: 1, health: 1.0, stage: 'seedling' }
        ],
        soilMoisture: 0.25,
        cropHealth: 1.0,
        water: 100,
        money: 1000,
        experience: 0
      }
    });
    
    get().addNotification('🌱 ¡Nueva granja iniciada! Usa los datos NASA para tomar decisiones.', 'success');
  },

  /**
   * Avanza un día en el juego aplicando datos NASA
   */
  nextDay: () => {
    let { gameDay, weatherData, farm, nasaDataProvider } = get();
    
    if (!weatherData || !weatherData.dailyData) {
      console.error('❌ No hay datos meteorológicos disponibles, usando datos de respaldo...');
      
      // Usar datos de respaldo inmediatamente
      const fallbackData = nasaDataProvider.getFallbackData();
      
      set({
        weatherData: fallbackData,
        lastDataUpdate: new Date()
      });
      
      console.log('🔄 Datos de respaldo cargados, continuando con nextDay...');
      
      // Actualizar weatherData con los datos de respaldo
      weatherData = fallbackData;
      
      // Intentar cargar datos reales en background (no bloquear)
      setTimeout(() => get().initializeGame(), 1000);
    }

    const newDay = gameDay + 1;
    // Ciclar datos meteorológicos para 365 días usando datos de 14 días
    const weatherIndex = (gameDay - 1) % weatherData.dailyData.length;
    const todayWeather = weatherData.dailyData[weatherIndex];
    
    // Simular efectos del clima en la granja
    const effects = calculateDayEffects(farm, todayWeather);
    
    set({
      gameDay: newDay,
      farm: {
        ...farm,
        soilMoisture: Math.max(0, Math.min(0.5, effects.newSoilMoisture)),
        cropHealth: Math.max(0, Math.min(1, effects.newCropHealth)),
        crops: effects.updatedCrops
      }
    });

    // Notificaciones basadas en el clima
    if (todayWeather.irrigationRecommendation) {
      get().addNotification('💧 Los datos NASA sugieren riego hoy', 'warning');
    }

    // Generar decisión crítica si es necesario
    setTimeout(() => {
      get().generateDecision(false);
    }, 1000);

    // Generar eventos climáticos basados en datos GPM
    setTimeout(() => {
      get().generateWeatherEvent();
    }, 1500);
    
    if (todayWeather.cropStress > 0.6) {
      get().addNotification('⚠️ Alto estrés en cultivos detectado por satélite', 'warning');
    }
  },

  /**
   * Acción: Regar los cultivos
   */
  irrigateCrops: () => {
    const { farm } = get();
    
    if (farm.water < 10) {
      get().addNotification('❌ No hay suficiente agua', 'error');
      return;
    }

    const newSoilMoisture = Math.min(0.45, farm.soilMoisture + 0.15);
    const waterUsed = 10;
    
    set({
      farm: {
        ...farm,
        soilMoisture: newSoilMoisture,
        water: farm.water - waterUsed
      }
    });
    
    get().addNotification(`💧 Cultivos regados. Humedad del suelo: ${Math.round(newSoilMoisture * 100)}%`, 'success');
  },

  /**
   * Acción: Aplicar fertilizante (basado en datos NDVI simulados)
   */
  applyFertilizer: () => {
    const { farm } = get();
    
    if (farm.money < 50) {
      get().addNotification('❌ No hay suficiente dinero', 'error');
      return;
    }

    set({
      farm: {
        ...farm,
        cropHealth: Math.min(1.0, farm.cropHealth + 0.1),
        money: farm.money - 50
      }
    });
    
    get().addNotification('🌿 Fertilizante aplicado. Salud de cultivos mejorada.', 'success');
  },

  /**
   * Sistema de notificaciones
   */
  addNotification: (message, type = 'info') => {
    const id = Date.now();
    const notification = { id, message, type, timestamp: new Date() };
    
    set(state => ({
      notifications: [...state.notifications, notification]
    }));

    // Auto-remover después de 5 segundos
    setTimeout(() => {
      set(state => ({
        notifications: state.notifications.filter(n => n.id !== id)
      }));
    }, 5000);
  },

  removeNotification: (id) => {
    set(state => ({
      notifications: state.notifications.filter(n => n.id !== id)
    }));
  },

  /**
   * Cambiar panel activo de la UI
   */
  setActivePanel: (panel) => {
    set({ activePanel: panel });
  },

  /**
   * Completar tutorial
   */
  completeTutorial: () => {
    set({ showTutorial: false });
    get().addNotification('🎓 Tutorial completado. ¡Usa los datos NASA para optimizar tu granja!', 'success');
  },

  /**
   * Plantar cultivo
   */
  plantCrop: () => {
    const { farm } = get();
    if (farm.money >= 50) {
      set(state => ({
        farm: {
          ...state.farm,
          money: state.farm.money - 50,
          crops: [
            ...state.farm.crops,
            {
              id: Date.now(),
              type: 'corn',
              plantedDay: state.gameDay,
              health: 1.0,
              stage: 'seedling'
            }
          ]
        }
      }));
      get().addNotification('🌱 Cultivo plantado exitosamente!', 'success');
    } else {
      get().addNotification('💰 No tienes suficiente dinero para plantar', 'error');
    }
  },

  /**
   * Cosechar cultivo
   */
  harvestCrop: () => {
    const { farm, gameDay } = get();
    const readyCrops = farm.crops.filter(crop => {
      const daysGrown = gameDay - crop.plantedDay;
      return daysGrown >= 7 && crop.health > 0.7;
    });

    if (readyCrops.length > 0) {
      const harvestValue = readyCrops.length * 100;
      set(state => ({
        farm: {
          ...state.farm,
          money: state.farm.money + harvestValue,
          crops: state.farm.crops.filter(crop => !readyCrops.includes(crop))
        }
      }));
      get().addNotification(`🌾 Cosechaste ${readyCrops.length} cultivos! +$${harvestValue}`, 'success');
    } else {
      get().addNotification('🌱 No hay cultivos listos para cosechar', 'warning');
    }
  },

  /**
   * Regar granja (alias para irrigateCrops)
   */
  irrigateFarm: () => {
    get().irrigateCrops();
  },

  /**
   * Avanzar día (alias para nextDay)
   */
  advanceDay: () => {
    get().nextDay();
  },

  /**
   * Obtener número de plantas crecidas
   */
  get plantsGrown() {
    return get().farm.crops.length;
  },

  /**
   * Generar decisión crítica basada en datos NASA
   */
  generateDecision: (forceGenerate = false) => {
    const { gameDay, weatherData, farm, lastDecisionDay } = get();
    
    console.log('🎯 Generando decisión...', { gameDay, lastDecisionDay, forceGenerate });
    
    // Solo generar decisión cada 1-2 días (más frecuente)
    if (!forceGenerate && gameDay - lastDecisionDay < 1) {
      console.log('⏰ Aún no es tiempo para nueva decisión');
      return;
    }
    
    if (!weatherData) {
      console.log('❌ No hay datos meteorológicos disponibles');
      return;
    }

    const decisions = [];

    // Obtener datos del día actual
    const currentDay = weatherData?.dailyData?.length > 0 
      ? (gameDay - 1) % weatherData.dailyData.length 
      : 0;
    const todayWeather = weatherData?.dailyData?.[currentDay] || {};

    // Decisión de irrigación basada en humedad del suelo (umbral más alto)
    if (farm.soilMoisture < 0.25) {
      decisions.push({
        id: 'irrigation-critical',
        type: 'irrigation',
        severity: 'critical',
        situation: `La humedad del suelo está en ${(farm.soilMoisture * 100).toFixed(1)}%, un nivel críticamente bajo según datos SMAP de NASA.`,
        question: '¿Qué acción tomar para evitar el estrés hídrico de los cultivos?',
        dataSource: 'SMAP (Soil Moisture)',
        nasaData: [
          { icon: '💧', label: 'Humedad Suelo', value: (farm.soilMoisture * 100).toFixed(1), unit: '%' },
          { icon: '🌡️', label: 'Temperatura', value: Math.round(weatherData.temperature), unit: '°C' },
          { icon: '☀️', label: 'Radiación Solar', value: Math.round(weatherData.solarRadiation), unit: 'W/m²' },
          { icon: '💨', label: 'Evapotranspiración', value: 'Alta', unit: '' }
        ],
        options: [
          {
            id: 'irrigate-now',
            icon: '💧',
            title: 'Regar Inmediatamente',
            description: 'Aplicar riego intensivo para restaurar humedad del suelo',
            cost: 'Alto (30 agua)',
            risk: 'Bajo'
          },
          {
            id: 'partial-irrigation',
            icon: '🚿',
            title: 'Riego Parcial',
            description: 'Riego moderado, conservando recursos',
            cost: 'Medio (15 agua)',
            risk: 'Medio'
          },
          {
            id: 'wait-forecast',
            icon: '🌧️',
            title: 'Esperar Pronóstico',
            description: 'Esperar posible precipitación natural',
            cost: 'Ninguno (0 agua)',
            risk: 'Alto'
          }
        ],
        scientificInfo: 'Los datos SMAP de NASA muestran que niveles de humedad por debajo del 15% pueden causar estrés hídrico severo, reduciendo el NDVI y la productividad de cultivos.'
      });
    }

    // Decisión de fertilización basada en NDVI
    if (farm.cropHealth < 0.6) {
      decisions.push({
        id: 'fertilizer-health',
        type: 'fertilizer',
        severity: 'important',
        situation: `El NDVI de tus cultivos muestra una salud del ${(farm.cropHealth * 100).toFixed(1)}%, indicando posible deficiencia nutricional.`,
        question: '¿Cómo mejorar la salud de los cultivos basándose en datos satelitales?',
        dataSource: 'MODIS NDVI',
        nasaData: [
          { icon: '🌱', label: 'NDVI', value: farm.cropHealth.toFixed(2), unit: '' },
          { icon: '🌿', label: 'Salud Cultivos', value: Math.round(farm.cropHealth * 100), unit: '%' },
          { icon: '🌡️', label: 'Temperatura', value: Math.round(weatherData.temperature), unit: '°C' },
          { icon: '💧', label: 'Humedad', value: Math.round(farm.soilMoisture * 100), unit: '%' }
        ],
        options: [
          {
            id: 'apply-fertilizer',
            icon: '🌿',
            title: 'Aplicar Fertilizante',
            description: 'Fertilización completa para mejorar NDVI',
            cost: 'Alto ($200)',
            risk: 'Bajo'
          },
          {
            id: 'organic-treatment',
            icon: '🍃',
            title: 'Tratamiento Orgánico',
            description: 'Mejora gradual con composta natural',
            cost: 'Medio ($100)',
            risk: 'Medio'
          },
          {
            id: 'monitor-only',
            icon: '👁️',
            title: 'Solo Monitorear',
            description: 'Continuar observando sin intervención',
            cost: 'Ninguno ($0)',
            risk: 'Alto'
          }
        ],
        scientificInfo: 'El NDVI (Índice de Vegetación de Diferencia Normalizada) medido por MODIS es un indicador clave de la salud de los cultivos y su capacidad fotosintética.'
      });
    }

    // Decisión climática basada en precipitación
    if (weatherData.precipitation > 15) {
      decisions.push({
        id: 'heavy-rain-response',
        type: 'weather',
        severity: 'important',
        situation: `Se pronostica precipitación intensa de ${Math.round(weatherData.precipitation)}mm según datos GPM de NASA.`,
        question: '¿Cómo proteger los cultivos de la precipitación excesiva?',
        dataSource: 'GPM (Precipitación)',
        nasaData: [
          { icon: '🌧️', label: 'Precipitación', value: Math.round(weatherData.precipitation), unit: 'mm' },
          { icon: '💧', label: 'Humedad Suelo', value: Math.round(farm.soilMoisture * 100), unit: '%' },
          { icon: '🌪️', label: 'Riesgo Inundación', value: 'Alto', unit: '' },
          { icon: '🌱', label: 'Vulnerabilidad', value: 'Media', unit: '' }
        ],
        options: [
          {
            id: 'drainage-system',
            icon: '🚰',
            title: 'Mejorar Drenaje',
            description: 'Implementar canales de drenaje preventivo',
            cost: 'Alto ($300)',
            risk: 'Bajo'
          },
          {
            id: 'protective-cover',
            icon: '☂️',
            title: 'Protección Temporal',
            description: 'Cubrir cultivos sensibles',
            cost: 'Medio ($150)',
            risk: 'Medio'
          },
          {
            id: 'natural-adaptation',
            icon: '🌿',
            title: 'Adaptación Natural',
            description: 'Dejar que los cultivos se adapten',
            cost: 'Ninguno ($0)',
            risk: 'Alto'
          }
        ],
        scientificInfo: 'Los datos GPM de NASA permiten anticipar eventos de precipitación extrema que pueden causar encharcamiento y reducir la oxigenación del suelo.'
      });
    }

    // Seleccionar decisión aleatoria de las disponibles
    if (decisions.length > 0) {
      const selectedDecision = decisions[Math.floor(Math.random() * decisions.length)];
      console.log('✅ Decisión generada:', selectedDecision.type, selectedDecision.severity);
      set({ 
        currentDecision: selectedDecision,
        lastDecisionDay: gameDay
      });
    } else {
      console.log('📝 No hay decisiones críticas disponibles en este momento');
      
      // Si es forzado, crear una decisión de ejemplo
      if (forceGenerate) {
        const exampleDecision = {
          id: 'test-irrigation',
          type: 'irrigation',
          severity: 'critical',
          situation: `Prueba del sistema: La humedad del suelo está en ${(farm.soilMoisture * 100).toFixed(1)}%.`,
          question: '¿Cómo deseas manejar esta situación de prueba?',
          dataSource: 'Test - SMAP',
          nasaData: [
            { icon: '💧', label: 'Humedad Suelo', value: (farm.soilMoisture * 100).toFixed(1), unit: '%' },
            { icon: '🌡️', label: 'Temperatura', value: weatherData ? Math.round(weatherData.temperature) : 25, unit: '°C' },
            { icon: '☀️', label: 'Radiación Solar', value: weatherData ? Math.round(weatherData.solarRadiation) : 800, unit: 'W/m²' },
            { icon: '💨', label: 'Test Mode', value: 'Activo', unit: '' }
          ],
          options: [
            {
              id: 'irrigate-now',
              icon: '💧',
              title: 'Regar Inmediatamente (Test)',
              description: 'Aplicar riego intensivo para prueba del sistema',
              cost: 'Alto (30 agua)',
              risk: 'Bajo'
            },
            {
              id: 'partial-irrigation',
              icon: '🚿',
              title: 'Riego Parcial (Test)',
              description: 'Riego moderado para prueba',
              cost: 'Medio (15 agua)',
              risk: 'Medio'
            },
            {
              id: 'wait-forecast',
              icon: '🌧️',
              title: 'Esperar (Test)',
              description: 'No hacer nada en esta prueba',
              cost: 'Ninguno (0 agua)',
              risk: 'Alto'
            }
          ],
          scientificInfo: 'Esta es una decisión de prueba para verificar el funcionamiento del sistema de toma de decisiones basado en datos NASA.'
        };
        
        console.log('🧪 Decisión de prueba generada');
        set({ 
          currentDecision: exampleDecision,
          lastDecisionDay: gameDay
        });
      }
    }
  },

  /**
   * Procesar decisión del jugador
   */
  makeDecision: async (choiceId) => {
    const { currentDecision, farm, addNotification } = get();
    if (!currentDecision) return null;

    const choice = currentDecision.options.find(opt => opt.id === choiceId);
    if (!choice) return null;

    let result = {
      choice: choiceId,
      success: false,
      immediateEffect: '',
      metrics: {},
      longTermEffect: ''
    };

    // Procesar según el tipo de decisión
    switch (currentDecision.type) {
      case 'irrigation':
        result = get().processIrrigationDecision(choiceId);
        break;
      case 'fertilizer':
        result = get().processFertilizerDecision(choiceId);
        break;
      case 'weather':
        result = get().processWeatherDecision(choiceId);
        break;
    }

    // Guardar en historial
    set(state => ({
      decisionHistory: [...state.decisionHistory, {
        day: state.gameDay,
        decision: currentDecision,
        choice: choiceId,
        result: result
      }],
      currentDecision: null
    }));

    return result;
  },

  /**
   * Procesar decisión de irrigación
   */
  processIrrigationDecision: (choiceId) => {
    const { farm } = get();
    let result = { success: false, immediateEffect: '', metrics: {} };

    switch (choiceId) {
      case 'irrigate-now':
        if (farm.water >= 30) {
          set(state => ({
            farm: {
              ...state.farm,
              water: state.farm.water - 30,
              soilMoisture: Math.min(0.5, state.farm.soilMoisture + 0.3),
              cropHealth: Math.min(1.0, state.farm.cropHealth + 0.2)
            }
          }));
          result = {
            success: true,
            immediateEffect: 'Riego intensivo aplicado. Humedad del suelo restaurada.',
            metrics: { soilMoisture: +30, cropHealth: +20, ndvi: +15 },
            longTermEffect: 'Los cultivos mostrarán mejora significativa en NDVI en 2-3 días.'
          };
        } else {
          result = {
            success: false,
            immediateEffect: 'Agua insuficiente para riego intensivo.',
            metrics: {},
            longTermEffect: 'Los cultivos continuarán en estrés hídrico.'
          };
        }
        break;
        
      case 'partial-irrigation':
        if (farm.water >= 15) {
          set(state => ({
            farm: {
              ...state.farm,
              water: state.farm.water - 15,
              soilMoisture: Math.min(0.5, state.farm.soilMoisture + 0.15),
              cropHealth: Math.min(1.0, state.farm.cropHealth + 0.1)
            }
          }));
          result = {
            success: true,
            immediateEffect: 'Riego moderado aplicado. Mejora parcial.',
            metrics: { soilMoisture: +15, cropHealth: +10, ndvi: +8 },
            longTermEffect: 'Mejora gradual, pero puede necesitar riego adicional.'
          };
        }
        break;
        
      case 'wait-forecast':
        // Simular posibilidad de lluvia natural
        const rainChance = Math.random();
        if (rainChance > 0.6) {
          set(state => ({
            farm: {
              ...state.farm,
              soilMoisture: Math.min(0.5, state.farm.soilMoisture + 0.2),
              cropHealth: Math.min(1.0, state.farm.cropHealth + 0.1)
            }
          }));
          result = {
            success: true,
            immediateEffect: '¡Lluvia natural inesperada! Humedad restaurada.',
            metrics: { soilMoisture: +20, cropHealth: +10 },
            longTermEffect: 'Decisión acertada. Los cultivos se recuperan naturalmente.'
          };
        } else {
          set(state => ({
            farm: {
              ...state.farm,
              cropHealth: Math.max(0.1, state.farm.cropHealth - 0.15)
            }
          }));
          result = {
            success: false,
            immediateEffect: 'No hubo lluvia. Estrés hídrico empeorado.',
            metrics: { cropHealth: -15, ndvi: -10 },
            longTermEffect: 'Los cultivos pueden sufrir daño permanente.'
          };
        }
        break;
    }

    return result;
  },

  /**
   * Procesar decisión de fertilización
   */
  processFertilizerDecision: (choiceId) => {
    const { farm } = get();
    let result = { success: false, immediateEffect: '', metrics: {} };

    switch (choiceId) {
      case 'apply-fertilizer':
        if (farm.money >= 200) {
          set(state => ({
            farm: {
              ...state.farm,
              money: state.farm.money - 200,
              cropHealth: Math.min(1.0, state.farm.cropHealth + 0.3)
            }
          }));
          result = {
            success: true,
            immediateEffect: 'Fertilizante aplicado. NDVI mejorando.',
            metrics: { cropHealth: +30, ndvi: +25, yield: +20 },
            longTermEffect: 'Mejora sostenida en productividad y salud de cultivos.'
          };
        } else {
          result = {
            success: false,
            immediateEffect: 'Dinero insuficiente para fertilizante.',
            metrics: {},
            longTermEffect: 'Los cultivos continuarán con deficiencia nutricional.'
          };
        }
        break;
        
      case 'organic-treatment':
        if (farm.money >= 100) {
          set(state => ({
            farm: {
              ...state.farm,
              money: state.farm.money - 100,
              cropHealth: Math.min(1.0, state.farm.cropHealth + 0.15)
            }
          }));
          result = {
            success: true,
            immediateEffect: 'Tratamiento orgánico aplicado.',
            metrics: { cropHealth: +15, ndvi: +12, sustainability: +10 },
            longTermEffect: 'Mejora gradual y sostenible de la salud del suelo.'
          };
        }
        break;
        
      case 'monitor-only':
        result = {
          success: false,
          immediateEffect: 'Sin intervención. Monitoreo continuo.',
          metrics: { cropHealth: -5 },
          longTermEffect: 'La deficiencia nutricional puede empeorar sin tratamiento.'
        };
        break;
    }

    return result;
  },

  /**
   * Procesar decisión climática
   */
  processWeatherDecision: (choiceId) => {
    const { farm } = get();
    let result = { success: false, immediateEffect: '', metrics: {} };

    switch (choiceId) {
      case 'drainage-system':
        if (farm.money >= 300) {
          set(state => ({
            farm: {
              ...state.farm,
              money: state.farm.money - 300,
              cropHealth: Math.min(1.0, state.farm.cropHealth + 0.1)
            }
          }));
          result = {
            success: true,
            immediateEffect: 'Sistema de drenaje instalado.',
            metrics: { floodResistance: +40, cropHealth: +10 },
            longTermEffect: 'Protección permanente contra inundaciones futuras.'
          };
        } else {
          result = {
            success: false,
            immediateEffect: 'Dinero insuficiente para drenaje.',
            metrics: {},
            longTermEffect: 'Los cultivos quedan vulnerables a inundaciones.'
          };
        }
        break;
        
      case 'protective-cover':
        if (farm.money >= 150) {
          set(state => ({
            farm: {
              ...state.farm,
              money: state.farm.money - 150,
              cropHealth: Math.min(1.0, state.farm.cropHealth + 0.05)
            }
          }));
          result = {
            success: true,
            immediateEffect: 'Protección temporal instalada.',
            metrics: { cropHealth: +5, floodResistance: +20 },
            longTermEffect: 'Protección efectiva para esta temporada.'
          };
        }
        break;
        
      case 'natural-adaptation':
        // Simular daño por lluvia intensa
        const damageChance = Math.random();
        if (damageChance > 0.4) {
          set(state => ({
            farm: {
              ...state.farm,
              cropHealth: Math.max(0.1, state.farm.cropHealth - 0.2)
            }
          }));
          result = {
            success: false,
            immediateEffect: 'Daño por encharcamiento detectado.',
            metrics: { cropHealth: -20, ndvi: -15 },
            longTermEffect: 'Posible pérdida de rendimiento esta temporada.'
          };
        } else {
          result = {
            success: true,
            immediateEffect: 'Los cultivos resistieron naturalmente.',
            metrics: { resilience: +10 },
            longTermEffect: 'Mayor resistencia natural desarrollada.'
          };
        }
        break;
    }

    return result;
  },

  /**
   * Generar evento climático basado en datos GPM de NASA
   */
  generateWeatherEvent: () => {
    const { gameDay, weatherData, farm, lastWeatherEventDay } = get();
    
    console.log('🌦️ Evaluando eventos climáticos...', { gameDay, lastWeatherEventDay });
    
    // Solo generar evento cada 3-5 días
    if (gameDay - lastWeatherEventDay < 3) {
      console.log('⏰ Aún no es tiempo para nuevo evento climático');
      return;
    }
    
    if (!weatherData) {
      console.log('❌ No hay datos meteorológicos para eventos');
      return;
    }

    const events = [];

    // Obtener datos del día actual
    const currentDay = weatherData?.dailyData?.length > 0 
      ? (gameDay - 1) % weatherData.dailyData.length 
      : 0;
    const todayWeather = weatherData?.dailyData?.[currentDay] || {};

    // Evento de lluvia intensa basado en datos GPM (umbral más bajo)
    if ((todayWeather.precipitation || 0) > 8) {
      events.push({
        id: 'heavy-rain-event',
        type: 'heavy_rain',
        severity: weatherData.precipitation > 25 ? 'extreme' : 'severe',
        title: 'Lluvia Intensa Detectada',
        description: `Los satélites GPM de NASA detectan precipitación de ${Math.round(todayWeather.precipitation || 0)}mm/día, significativamente por encima del promedio regional.`,
        dataSource: 'NASA GPM (Global Precipitation Measurement)',
        gpmData: [
          { icon: '🌧️', label: 'Precipitación', value: Math.round(weatherData.precipitation), unit: 'mm' },
          { icon: '💧', label: 'Humedad Actual', value: Math.round(farm.soilMoisture * 100), unit: '%' },
          { icon: '⏱️', label: 'Duración', value: '6-12', unit: 'hrs' },
          { icon: '🌪️', label: 'Intensidad', value: weatherData.precipitation > 25 ? 'Extrema' : 'Alta', unit: '' }
        ],
        opportunities: [
          'Recarga natural de humedad del suelo',
          'Ahorro en costos de irrigación',
          'Oportunidad para plantar cultivos de temporal',
          'Limpieza natural de plagas del suelo'
        ],
        risks: [
          'Encharcamiento y anegamiento de cultivos',
          'Erosión del suelo y pérdida de nutrientes',
          'Desarrollo de enfermedades fúngicas',
          'Daño físico a plantas por gotas grandes'
        ],
        actions: [
          {
            id: 'harvest-rainwater',
            type: 'opportunity',
            icon: '🪣',
            title: 'Cosechar Agua de Lluvia',
            description: 'Instalar sistemas de captación para aprovechar la lluvia',
            impact: 'Oportunidad +40% agua',
            cost: '$100'
          },
          {
            id: 'plant-temporal-crops',
            type: 'opportunity',
            icon: '🌱',
            title: 'Plantar Cultivos de Temporal',
            description: 'Aprovechar la humedad para cultivos que requieren mucha agua',
            impact: 'Rendimiento +25%',
            cost: '$150'
          },
          {
            id: 'protect-crops',
            type: 'protection',
            icon: '☂️',
            title: 'Proteger Cultivos',
            description: 'Instalar cubiertas y mejorar drenaje',
            impact: 'Protección +60%',
            cost: '$200'
          },
          {
            id: 'do-nothing',
            type: 'wait',
            icon: '⏳',
            title: 'Esperar que Pase',
            description: 'No tomar acción y esperar el fin del evento',
            impact: 'Riesgo natural',
            cost: '$0'
          }
        ],
        scientificInfo: 'Los datos GPM muestran que precipitaciones superiores a 12mm/día pueden causar tanto beneficios (recarga de acuíferos) como riesgos (erosión) dependiendo de la gestión.'
      });
    }

    // Evento de sequía
    if (weatherData.precipitation < 1 && farm.soilMoisture < 0.2) {
      events.push({
        id: 'drought-event',
        type: 'drought',
        severity: farm.soilMoisture < 0.1 ? 'extreme' : 'severe',
        title: 'Condiciones de Sequía',
        description: `Datos GPM confirman precipitación mínima (${weatherData.precipitation.toFixed(1)}mm) y SMAP muestra humedad del suelo crítica (${(farm.soilMoisture * 100).toFixed(1)}%).`,
        dataSource: 'NASA GPM + SMAP',
        gpmData: [
          { icon: '🌵', label: 'Precipitación', value: weatherData.precipitation.toFixed(1), unit: 'mm' },
          { icon: '💧', label: 'Humedad Suelo', value: Math.round(farm.soilMoisture * 100), unit: '%' },
          { icon: '🌡️', label: 'Temperatura', value: Math.round(weatherData.temperature), unit: '°C' },
          { icon: '☀️', label: 'Evapotranspiración', value: 'Muy Alta', unit: '' }
        ],
        opportunities: [
          'Implementar sistemas de riego eficiente',
          'Cambiar a cultivos resistentes a sequía',
          'Mejorar retención de humedad del suelo',
          'Optimizar uso de agua disponible'
        ],
        risks: [
          'Pérdida total de cultivos actuales',
          'Degradación permanente del suelo',
          'Aumento exponencial de costos de agua',
          'Reducción drástica de rendimientos'
        ],
        actions: [
          {
            id: 'emergency-irrigation',
            type: 'protection',
            icon: '💧',
            title: 'Riego de Emergencia',
            description: 'Aplicar riego intensivo inmediato',
            impact: 'Supervivencia +80%',
            cost: '50 agua'
          },
          {
            id: 'drought-resistant-crops',
            type: 'opportunity',
            icon: '🌾',
            title: 'Cultivos Resistentes',
            description: 'Cambiar a variedades adaptadas a sequía',
            impact: 'Adaptación +70%',
            cost: '$300'
          },
          {
            id: 'water-conservation',
            type: 'opportunity',
            icon: '💧',
            title: 'Conservación de Agua',
            description: 'Implementar técnicas de conservación',
            impact: 'Eficiencia +50%',
            cost: '$150'
          },
          {
            id: 'accept-losses',
            type: 'wait',
            icon: '😔',
            title: 'Aceptar Pérdidas',
            description: 'No invertir y minimizar daños',
            impact: 'Pérdida controlada',
            cost: '$0'
          }
        ],
        scientificInfo: 'La sequía agrícola se define cuando la humedad del suelo cae por debajo del 20%. GPM y SMAP trabajan juntos para monitorear estas condiciones críticas.'
      });
    }

    // Evento de temperatura extrema (frío)
    if ((todayWeather.temperature || 20) < 15) {
      events.push({
        id: 'cold-snap-event',
        type: 'frost',
        severity: (todayWeather.temperature || 20) < 10 ? 'extreme' : 'moderate',
        title: 'Alerta de Helada',
        description: `NASA POWER detecta temperatura de ${Math.round(todayWeather.temperature || 20)}°C, por debajo del rango óptimo del café (18-24°C).`,
        dataSource: 'NASA POWER (Temperature)',
        gpmData: [
          { icon: '🌡️', label: 'Temperatura', value: Math.round(todayWeather.temperature || 20), unit: '°C' },
          { icon: '❄️', label: 'Riesgo Helada', value: (todayWeather.temperature || 20) < 10 ? 'Alto' : 'Medio', unit: '' },
          { icon: '🌿', label: 'Vulnerabilidad', value: gameDay < 120 ? 'Alta' : 'Media', unit: '' }
        ],
        actions: [
          {
            id: 'night-irrigation',
            type: 'protection',
            icon: '🌙💧',
            title: 'Riego Nocturno',
            description: 'Regar durante la noche para crear microclima húmedo',
            impact: 'Protección +70%',
            cost: 'S/.50'
          },
          {
            id: 'smoke-protection',
            type: 'protection',
            icon: '💨',
            title: 'Protección con Humo',
            description: 'Generar humo para crear capa protectora',
            impact: 'Protección +50%',
            cost: 'S/.30'
          }
        ]
      });
    }

    // Evento de temperatura extrema (calor)
    if ((todayWeather.temperature || 20) > 30) {
      events.push({
        id: 'heat-wave-event',
        type: 'heat',
        severity: (todayWeather.temperature || 20) > 35 ? 'extreme' : 'moderate',
        title: 'Ola de Calor',
        description: `Temperatura de ${Math.round(todayWeather.temperature || 20)}°C detectada por satélites NASA, causando estrés térmico en plantas.`,
        dataSource: 'NASA POWER',
        actions: [
          {
            id: 'shade-installation',
            type: 'adaptation',
            icon: '🌳',
            title: 'Instalar Sombra',
            description: 'Colocar mallas de sombra para proteger cultivos',
            impact: 'Reducción temperatura -3°C',
            cost: 'S/.80'
          },
          {
            id: 'increase-irrigation',
            type: 'mitigation',
            icon: '💧',
            title: 'Aumentar Riego',
            description: 'Incrementar frecuencia de riego para enfriar plantas',
            impact: 'Estrés térmico -60%',
            cost: 'S/.40'
          }
        ]
      });
    }

    // Evento de alta humedad (riesgo de hongos)
    if ((todayWeather.humidity || 50) > 80 && (todayWeather.precipitation || 0) > 3) {
      events.push({
        id: 'fungal-risk-event',
        type: 'disease',
        severity: 'moderate',
        title: 'Riesgo de Hongos Elevado',
        description: `Combinación de alta humedad (${Math.round(todayWeather.humidity || 50)}%) y precipitación crea condiciones ideales para hongos.`,
        dataSource: 'NASA POWER + GPM',
        actions: [
          {
            id: 'fungicide-application',
            type: 'prevention',
            icon: '🛡️',
            title: 'Aplicar Fungicida',
            description: 'Aplicación preventiva de fungicida orgánico',
            impact: 'Prevención +85%',
            cost: 'S/.60'
          },
          {
            id: 'improve-ventilation',
            type: 'management',
            icon: '💨',
            title: 'Mejorar Ventilación',
            description: 'Podar para mejorar circulación de aire',
            impact: 'Reducción humedad local',
            cost: 'S/.25'
          }
        ]
      });
    }

    // Evento de decisión rutinaria (aparece más frecuentemente)
    if (Math.random() < 0.3) { // 30% probabilidad cada día
      events.push({
        id: 'routine-decision-event',
        type: 'decision',
        severity: 'routine',
        title: 'Decisión de Manejo Diario',
        description: `Don Carlos necesita decidir las actividades del día ${gameDay}. Los datos NASA muestran condiciones específicas.`,
        dataSource: 'NASA Multi-sensor',
        actions: [
          {
            id: 'focus-irrigation',
            type: 'routine',
            icon: '💧',
            title: 'Enfoque en Riego',
            description: 'Priorizar la irrigación basada en datos SMAP',
            impact: 'Humedad suelo +15%',
            cost: 'S/.20'
          },
          {
            id: 'focus-nutrition',
            type: 'routine',
            icon: '🌱',
            title: 'Enfoque en Nutrición',
            description: 'Aplicar fertilizantes según NDVI',
            impact: 'Salud plantas +10%',
            cost: 'S/.35'
          },
          {
            id: 'monitor-only',
            type: 'routine',
            icon: '👀',
            title: 'Solo Monitorear',
            description: 'Observar y recopilar datos',
            impact: 'Sin cambios',
            cost: 'S/.0'
          }
        ]
      });
    }

    // Seleccionar evento aleatorio si hay varios disponibles
    if (events.length > 0) {
      const selectedEvent = events[Math.floor(Math.random() * events.length)];
      console.log('🌦️ Evento climático generado:', selectedEvent.type, selectedEvent.severity);
      
      set({ 
        currentWeatherEvent: selectedEvent,
        lastWeatherEventDay: gameDay
      });

      // Notificación inmediata
      get().addNotification(
        `🌦️ ${selectedEvent.title} - Datos GPM de NASA`,
        'warning'
      );
    } else {
      console.log('☀️ Condiciones climáticas estables');
    }
  },

  /**
   * Resolver evento climático según elección del jugador
   */
  resolveWeatherEvent: async (actionId) => {
    const { currentWeatherEvent, farm } = get();
    if (!currentWeatherEvent) return null;

    const action = currentWeatherEvent.actions.find(a => a.id === actionId);
    if (!action) return null;

    let result = {
      success: false,
      message: '',
      changes: {},
      opportunityBonus: null,
      missed: actionId === 'ignore'
    };

    // Procesar evento de lluvia intensa
    if (currentWeatherEvent.type === 'heavy_rain') {
      switch (actionId) {
        case 'harvest-rainwater':
          if (farm.money >= 100) {
            set(state => ({
              farm: {
                ...state.farm,
                money: state.farm.money - 100,
                water: state.farm.water + 40,
                soilMoisture: Math.min(0.5, state.farm.soilMoisture + 0.2)
              }
            }));
            result = {
              success: true,
              message: '🪣 Sistema de captación instalado. ¡Agua de lluvia almacenada!',
              changes: { water: +40, soilMoisture: +20, money: -100 },
              opportunityBonus: 'Tecnología de captación agregada permanentemente'
            };
          }
          break;
          
        case 'plant-temporal-crops':
          if (farm.money >= 150) {
            set(state => ({
              farm: {
                ...state.farm,
                money: state.farm.money - 150,
                crops: [...state.farm.crops, {
                  id: Date.now(),
                  type: 'temporal-crop',
                  plantedDay: state.gameDay,
                  health: 1.2,
                  stage: 'seedling'
                }],
                soilMoisture: Math.min(0.5, state.farm.soilMoisture + 0.15)
              }
            }));
            result = {
              success: true,
              message: '🌱 Cultivos de temporal plantados con condiciones ideales',
              changes: { money: -150, crops: +1, futureYield: +25 },
              opportunityBonus: '25% bonus de rendimiento por timing perfecto'
            };
          }
          break;
      }
    }

    // Limpiar evento actual
    set({ currentWeatherEvent: null });
    return result;
  }
}));

/**
 * Calcula los efectos de un día basado en datos NASA
 */
function calculateDayEffects(farm, weatherData) {
  let newSoilMoisture = farm.soilMoisture;
  let newCropHealth = farm.cropHealth;

  // Efectos de precipitación
  newSoilMoisture += weatherData.precipitation * 0.01;
  
  // Efectos de evapotranspiración
  newSoilMoisture -= weatherData.evapotranspiration * 0.005;
  
  // Efectos de temperatura en la salud
  if (weatherData.temperature > 35 || weatherData.temperature < 5) {
    newCropHealth -= 0.1;
  }
  
  // Efectos de estrés hídrico
  if (newSoilMoisture < 0.1) {
    newCropHealth -= 0.05;
  }
  
  // Actualizar etapas de crecimiento de cultivos - Ciclo realista del café
  const updatedCrops = farm.crops.map(crop => {
    const daysGrown = farm.gameDay - crop.plantedDay;
    let stage = 'seedling';
    
    // Ciclo del café según documentación:
    // Mes 1-2: Germinación y crecimiento inicial (30-60 días)
    // Mes 3-4: Desarrollo vegetativo (61-120 días) 
    // Mes 5-8: Floración y formación de fruto (121-240 días)
    // Mes 9-12: Maduración y cosecha (241-365 días)
    
    if (daysGrown > 241) stage = 'harvest'; // 8-12 meses: listo para cosecha
    else if (daysGrown > 121) stage = 'flowering'; // 4-8 meses: floración y fruto
    else if (daysGrown > 61) stage = 'vegetative'; // 2-4 meses: desarrollo vegetativo
    else if (daysGrown > 15) stage = 'growing'; // 2 semanas-2 meses: crecimiento
    else if (daysGrown > 7) stage = 'sprouting'; // 1-2 semanas: germinación
    
    return {
      ...crop,
      stage,
      health: Math.max(0, Math.min(1, crop.health + (newCropHealth - farm.cropHealth)))
    };
  });

  return {
    newSoilMoisture,
    newCropHealth,
    updatedCrops
  };
}
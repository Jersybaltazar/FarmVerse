/**
 * NASA Data Provider - Integración con APIs de NASA
 * Basado en la documentación técnica del MVP
 */

class NASADataProvider {
  constructor(location = { lat: 29.8, lon: -95.5 }) {
    this.lat = location.lat;
    this.lon = location.lon;
    this.cache = new Map();
    this.baseURL = 'https://power.larc.nasa.gov/api/temporal/daily/point';
  }

  /**
   * Obtiene datos meteorológicos de NASA POWER API
   * Parámetros: T2M (temperatura), PRECTOTCORR (precipitación), RH2M (humedad), EVPTRNS (evapotranspiración)
   */
  async getWeatherData(startDate, endDate) {
    const cacheKey = `weather_${this.lat}_${this.lon}_${startDate}_${endDate}`;
    
    if (this.cache.has(cacheKey)) {
      console.log('📦 Datos del cache:', cacheKey);
      return this.cache.get(cacheKey);
    }

    try {
      const params = new URLSearchParams({
        parameters: 'T2M,PRECTOTCORR,RH2M,EVPTRNS',
        community: 'AG',
        longitude: this.lon,
        latitude: this.lat,
        start: startDate.replace(/-/g, ''),
        end: endDate.replace(/-/g, ''),
        format: 'JSON'
      });

      console.log('🛰️ Consultando NASA POWER API...', `${this.baseURL}?${params}`);
      
      const response = await fetch(`${this.baseURL}?${params}`);
      
      if (!response.ok) {
        throw new Error(`NASA API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      // Procesar los datos para el juego
      const processedData = this.processWeatherData(data);
      
      // Si processWeatherData devolvió fallback data, no usar cache
      if (!processedData.isFallback) {
        // Guardar en cache por 1 hora solo si son datos reales
        this.cache.set(cacheKey, processedData);
        setTimeout(() => this.cache.delete(cacheKey), 3600000);
      }
      
      console.log('✅ Datos NASA recibidos:', processedData);
      return processedData;
      
    } catch (error) {
      console.error('❌ Error consultando NASA API:', error);
      
      // Devolver datos de respaldo en caso de error
      return this.getFallbackData();
    }
  }

  /**
   * Procesa los datos raw de NASA para el juego
   */
  processWeatherData(rawData) {
    console.log('🔄 Procesando datos NASA raw:', rawData);
    
    // La API de NASA tiene la estructura: rawData.properties.parameter en lugar de rawData.parameters
    const parameters = rawData.properties?.parameter || rawData.parameters;
    
    if (!parameters) {
      console.error('❌ No se encontraron parámetros en la respuesta NASA');
      console.log('Estructura disponible:', Object.keys(rawData));
      return this.getFallbackData();
    }
    
    console.log('🔍 Parámetros encontrados:', Object.keys(parameters));
    
    // Filtrar solo las fechas reales (formato YYYYMMDD), excluir 'units', 'longname', etc.
    const allKeys = Object.keys(parameters.T2M || {});
    const dates = allKeys.filter(key => /^\d{8}$/.test(key)); // Solo fechas en formato YYYYMMDD
    
    console.log('📅 Todas las claves T2M:', allKeys);
    console.log('📅 Fechas válidas encontradas:', dates);
    
    if (dates.length === 0) {
      console.warn('⚠️ No se encontraron fechas válidas, usando datos de fallback');
      return this.getFallbackData();
    }
    
    const processedDays = dates.map(date => {
      const rawTemp = parameters.T2M?.[date];
      const rawPrecip = parameters.PRECTOTCORR?.[date];
      const rawHumidity = parameters.RH2M?.[date];
      const rawEvap = parameters.EVPTRNS?.[date];
      
      console.log(`📊 Día ${date} - Raw:`, { rawTemp, rawPrecip, rawHumidity, rawEvap });
      
      // NASA usa -999 para datos faltantes
      const temperature = (rawTemp !== undefined && rawTemp !== -999) ? rawTemp : 20;
      const precipitation = (rawPrecip !== undefined && rawPrecip !== -999) ? rawPrecip : 0;
      const humidity = (rawHumidity !== undefined && rawHumidity !== -999) ? rawHumidity : 50;
      const evapotranspiration = (rawEvap !== undefined && rawEvap !== -999) ? rawEvap : 3;
      
      console.log(`✅ Día ${date} - Procesado:`, { temperature, precipitation, humidity, evapotranspiration });
      
      const processedDay = {
        date: this.formatDate(date),
        temperature: Math.round(temperature * 10) / 10,
        precipitation: Math.round(precipitation * 10) / 10,
        humidity: Math.round(humidity),
        evapotranspiration: Math.round(evapotranspiration * 10) / 10,
        // Métricas calculadas para el juego
        soilMoistureNeed: this.calculateSoilMoistureNeed(precipitation, evapotranspiration, temperature),
        cropStress: this.calculateCropStress(temperature, humidity),
        irrigationRecommendation: precipitation < 2 && evapotranspiration > 4
      };
      
      console.log(`🎯 Día ${date} - Final:`, processedDay);
      return processedDay;
    });

    if (processedDays.length === 0) {
      console.warn('⚠️ No se procesaron días válidos, usando datos de fallback');
      return this.getFallbackData();
    }

    return {
      location: { lat: this.lat, lon: this.lon },
      dateRange: { start: dates[0], end: dates[dates.length - 1] },
      dailyData: processedDays,
      summary: this.calculateSummary(processedDays)
    };
  }

  /**
   * Calcula necesidad de humedad del suelo basada en datos NASA
   */
  calculateSoilMoistureNeed(precipitation, evapotranspiration, temperature) {
    const waterBalance = precipitation - evapotranspiration;
    const tempFactor = temperature > 30 ? 1.2 : temperature < 10 ? 0.8 : 1.0;
    
    if (waterBalance < -3) return 'high';
    if (waterBalance < 0) return 'medium';
    return 'low';
  }

  /**
   * Calcula estrés del cultivo basado en temperatura y humedad
   */
  calculateCropStress(temperature, humidity) {
    let stress = 0;
    
    // Estrés por temperatura
    if (temperature > 35 || temperature < 5) stress += 0.8;
    else if (temperature > 30 || temperature < 10) stress += 0.4;
    
    // Estrés por humedad
    if (humidity > 90 || humidity < 20) stress += 0.6;
    else if (humidity > 80 || humidity < 30) stress += 0.3;
    
    return Math.min(stress, 1.0);
  }

  /**
   * Calcula resumen del período para dashboard
   */
  calculateSummary(dailyData) {
    if (!dailyData || dailyData.length === 0) {
      return {
        avgTemperature: 0,
        totalPrecipitation: 0,
        dryDays: 0,
        stressfulDays: 0,
        irrigationDays: 0
      };
    }

    // Filtrar datos válidos
    const validTemps = dailyData.map(d => d.temperature).filter(t => t !== undefined && !isNaN(t));
    const validPrecips = dailyData.map(d => d.precipitation).filter(p => p !== undefined && !isNaN(p));
    
    return {
      avgTemperature: validTemps.length > 0 ? 
        Math.round((validTemps.reduce((a, b) => a + b, 0) / validTemps.length) * 10) / 10 : 0,
      totalPrecipitation: validPrecips.length > 0 ? 
        Math.round(validPrecips.reduce((a, b) => a + b, 0) * 10) / 10 : 0,
      dryDays: dailyData.filter(d => d.precipitation !== undefined && d.precipitation < 1).length,
      stressfulDays: dailyData.filter(d => d.cropStress !== undefined && d.cropStress > 0.5).length,
      irrigationDays: dailyData.filter(d => d.irrigationRecommendation === true).length
    };
  }

  /**
   * Formatea fecha de YYYYMMDD a YYYY-MM-DD
   */
  formatDate(dateString) {
    const year = dateString.substring(0, 4);
    const month = dateString.substring(4, 6);
    const day = dateString.substring(6, 8);
    return `${year}-${month}-${day}`;
  }

  /**
   * Datos de respaldo cuando la API falla
   */
  getFallbackData() {
    console.log('📋 Usando datos de respaldo - simulando región agrícola');
    
    const today = new Date();
    const fallbackDays = [];
    
    // Simular datos realistas para una región agrícola
    const baseTemp = this.lat > 0 ? 
      (this.lat > 40 ? 15 : 25) :  // Hemisferio norte: más frío si lat > 40
      (Math.abs(this.lat) > 40 ? 15 : 25); // Hemisferio sur: más frío si |lat| > 40
    
    for (let i = 0; i < 14; i++) { // 14 días para tener mejor dataset
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      
      // Generar temperaturas con variación diurna realista
      const tempVariation = (Math.sin(i * 0.5) * 5) + (Math.random() - 0.5) * 8;
      const temperature = Math.round((baseTemp + tempVariation) * 10) / 10;
      
      // Precipitación más realista (días secos más frecuentes)
      const rainChance = Math.random();
      const precipitation = rainChance > 0.7 ? 
        Math.round((Math.random() * 15 + 2) * 10) / 10 : 
        Math.round((Math.random() * 2) * 10) / 10;
      
      // Humedad basada en precipitación
      const humidity = Math.round(40 + (precipitation * 3) + (Math.random() * 20));
      
      // Evapotranspiración basada en temperatura
      const evapotranspiration = Math.round((2 + (temperature / 10) + Math.random()) * 10) / 10;
      
      fallbackDays.push({
        date: date.toISOString().split('T')[0],
        temperature: temperature,
        precipitation: precipitation,
        humidity: Math.min(humidity, 95),
        evapotranspiration: evapotranspiration,
        soilMoistureNeed: this.calculateSoilMoistureNeed(precipitation, evapotranspiration, temperature),
        cropStress: this.calculateCropStress(temperature, humidity),
        irrigationRecommendation: precipitation < 2 && evapotranspiration > 4
      });
    }

    const reversedDays = fallbackDays.reverse();
    
    return {
      location: { lat: this.lat, lon: this.lon },
      dateRange: { start: reversedDays[0].date, end: reversedDays[reversedDays.length - 1].date },
      dailyData: reversedDays,
      summary: this.calculateSummary(reversedDays),
      lastUpdate: new Date().toISOString(),
      isFallback: true
    };
  }

  /**
   * Cambia la ubicación para obtener datos de otra región
   */
  setLocation(lat, lon) {
    this.lat = lat;
    this.lon = lon;
    console.log(`📍 Ubicación cambiada a: ${lat}, ${lon}`);
  }

  /**
   * Obtiene datos para las últimas 2 semanas (ideal para el juego)
   */
  async getCurrentWeatherData() {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 14);

    const start = startDate.toISOString().split('T')[0];
    const end = endDate.toISOString().split('T')[0];

    return await this.getWeatherData(start, end);
  }
}

// Locaciones predefinidas para el juego
export const GAME_LOCATIONS = {
  'huanuco-peru': { lat: -9.9306, lon: -76.2422, name: 'Huánuco - Perú' },
  'usa-midwest': { lat: 41.8781, lon: -87.6298, name: 'Estados Unidos - Medio Oeste' },
  'kenya-rift': { lat: -1.2921, lon: 36.8219, name: 'Kenia - Valle del Rift' },
  'india-punjab': { lat: 31.1471, lon: 75.3412, name: 'India - Punjab' },
  'brazil-cerrado': { lat: -15.7942, lon: -47.8822, name: 'Brasil - Cerrado' }
};

export default NASADataProvider;
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStateStore } from '../store/appStateStore.js';

/**
 * PANTALLA 2: ONBOARDING INICIAL
 * Primera vez que abren la app
 * 
 * Slide 1: ¡Bienvenido a FarmVerse!
 * - Problema: agricultura alimenta 8 mil millones, cambio climático amenaza
 * - Solución: datos de satélites NASA
 * - Botón: ¡EMPECEMOS! 🚀
 * - Indicadores: ● ○ ○ ○
 * - Botón X para saltar
 */

const OnboardingFlow = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { completeOnboarding, skipOnboarding } = useAppStateStore();

  // Datos de los slides
  const slides = [
    {
      id: 0,
      emoji: '🌍',
      title: '¡Bienvenido a FarmVerse!',
      content: [
        'La agricultura alimenta a 8 mil millones',
        'de personas. Pero el cambio climático',
        'amenaza nuestra comida.',
        '',
        '¿Y si pudieras usar datos de satélites',
        'NASA para ayudar?'
      ],
      buttonText: '¡EMPECEMOS! 🚀',
      buttonAction: () => {
        console.log('🚀 Botón EMPECEMOS clicked');
        setCurrentSlide(1);
      }
    },
    {
      id: 1,
      emoji: '🛰️',
      title: '',
      hasCustomLayout: true,
      content: [
        'NASA tiene satélites que miden:',
        '',
        '🌡️  Temperatura del suelo',
        '💧  Humedad de la tierra',
        '🌱  Salud de las plantas',
        '🌧️  Cuándo lloverá',
        '',
        '¡Desde 700 km de altura!'
      ],
      buttonText: 'SIGUIENTE',
      buttonAction: () => {
        console.log('➡️ Botón SIGUIENTE clicked');
        setCurrentSlide(2);
      }
    },
    {
      id: 2,
      emoji: '👨‍🌾',
      title: 'Tu misión es simple:',
      content: [
        'Gestiona cultivos virtuales usando',
        'datos REALES de satélites NASA',
        '',
        '• Toma decisiones inteligentes',
        '• Enfrenta desafíos climáticos',
        '• Aprende agricultura del futuro'
      ],
      buttonText: '¡A JUGAR! 🎮',
      buttonAction: () => {
        console.log('🎮 Botón A JUGAR clicked');
        setCurrentSlide(3);
      }
    },
    {
      id: 3,
      emoji: '',
      title: 'Selecciona tu idioma',
      content: [],
      isLanguageSelector: true,
      buttonText: 'CONTINUAR',
      buttonAction: () => {
        console.log('✅ Botón CONTINUAR clicked');
        completeOnboarding();
      }
    }
  ];

  const currentSlideData = slides[currentSlide];

  // Indicadores de progreso
  const renderProgressIndicators = () => (
    <div className="flex items-center justify-center space-x-3 mt-8">
      {slides.map((_, index) => (
        <div
          key={index}
          className={`w-3 h-3 rounded-full transition-all duration-300 ${
            index === currentSlide 
              ? 'bg-white shadow-lg' 
              : 'bg-white/30'
          }`}
        />
      ))}
    </div>
  );

  // Selector de idioma
  const renderLanguageSelector = () => (
    <div className="space-y-4 mb-8">
      <button
        onClick={() => {
          console.log('🇪🇸 Idioma Español seleccionado');
          useAppStateStore.getState().setLanguage('es');
        }}
        className="w-full max-w-sm mx-auto flex items-center justify-start space-x-4 bg-white/10 hover:bg-white/20 border-2 border-white/30 hover:border-white/50 rounded-lg p-4 transition-all duration-300 hover:scale-105 relative z-50"
        style={{ pointerEvents: 'auto' }}
      >
        <span className="text-3xl">🇪🇸</span>
        <span className="text-white font-medium text-lg">Español</span>
      </button>
      
      <button
        onClick={() => {
          console.log('🇬🇧 Idioma English seleccionado');
          useAppStateStore.getState().setLanguage('en');
        }}
        className="w-full max-w-sm mx-auto flex items-center justify-start space-x-4 bg-white/10 hover:bg-white/20 border-2 border-white/30 hover:border-white/50 rounded-lg p-4 transition-all duration-300 hover:scale-105 relative z-50"
        style={{ pointerEvents: 'auto' }}
      >
        <span className="text-3xl">🇬🇧</span>
        <span className="text-white font-medium text-lg">English</span>
      </button>
      
      <button
        onClick={() => {
          console.log('🇵🇪 Idioma Quechua seleccionado');
          useAppStateStore.getState().setLanguage('qu');
        }}
        className="w-full max-w-sm mx-auto flex items-center justify-start space-x-4 bg-white/10 hover:bg-white/20 border-2 border-white/30 hover:border-white/50 rounded-lg p-4 transition-all duration-300 hover:scale-105 relative z-50"
        style={{ pointerEvents: 'auto' }}
      >
        <span className="text-3xl">🇵🇪</span>
        <span className="text-white font-medium text-lg">Quechua</span>
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 flex flex-col items-center justify-center relative overflow-hidden p-4">
      {/* Estrellas de fondo */}
      <div className="absolute inset-0">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0.3, 1, 0.3],
            }}
            transition={{
              duration: 2 + Math.random() * 3,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Botón X para saltar */}
      <button
        onClick={() => {
          console.log('❌ Saltando onboarding');
          skipOnboarding();
        }}
        className="absolute top-6 right-6 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all duration-300 z-50"
        style={{ pointerEvents: 'auto' }}
      >
        <span className="text-white text-xl font-bold">×</span>
      </button>

      {/* Contenido principal */}
      <div className="w-full max-w-2xl mx-auto text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mb-8"
            style={{ pointerEvents: 'auto' }}
          >
            {/* Emoji principal */}
            {currentSlideData.emoji && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, duration: 0.5, type: "spring" }}
                className="text-6xl mb-6"
              >
                {currentSlideData.emoji}
              </motion.div>
            )}

            {/* Título */}
            {currentSlideData.title && (
              <h2 className="text-3xl font-bold text-white mb-8">
                {currentSlideData.title}
              </h2>
            )}

            {/* Contenido */}
            {currentSlideData.isLanguageSelector ? (
              renderLanguageSelector()
            ) : currentSlideData.hasCustomLayout ? (
              <div className="mb-12">
                {/* Secuencia visual: 🛰️ → 📊 → 🌾 */}
                <div className="flex items-center justify-center space-x-6 text-4xl mb-8">
                  <span>🛰️</span>
                  <span className="text-white text-2xl">→</span>
                  <span>📊</span>
                  <span className="text-white text-2xl">→</span>
                  <span>🌾</span>
                </div>

                {/* Contenido del slide 2 */}
                <div className="space-y-3 text-center">
                  {currentSlideData.content.map((line, index) => (
                    <motion.p
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.1 }}
                      className={`text-lg ${
                        line.startsWith('🌡️') || line.startsWith('💧') || line.startsWith('🌱') || line.startsWith('🌧️')
                          ? 'text-blue-200 font-medium text-left max-w-md mx-auto' 
                          : line.includes('NASA tiene satélites')
                          ? 'text-blue-100 font-medium text-xl'
                          : line.includes('¡Desde 700 km')
                          ? 'text-blue-300 font-bold'
                          : 'text-blue-100'
                      }`}
                    >
                      {line}
                    </motion.p>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2 mb-12">
                {currentSlideData.content.map((line, index) => (
                  <motion.p
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    className={`text-lg ${
                      line.startsWith('•') || line.startsWith('🌡️') || line.startsWith('💧') || line.startsWith('🌱') || line.startsWith('🌧️')
                        ? 'text-blue-200 font-medium' 
                        : 'text-blue-100'
                    }`}
                  >
                    {line}
                  </motion.p>
                ))}
              </div>
            )}

            {/* Botón principal */}
            <button
              onClick={() => {
                console.log(`🔘 Botón "${currentSlideData.buttonText}" clicked en slide ${currentSlide}`);
                currentSlideData.buttonAction();
              }}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-full text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 relative z-50"
              style={{ pointerEvents: 'auto' }}
            >
              {currentSlideData.buttonText}
            </button>
          </motion.div>
        </AnimatePresence>

        {/* Indicadores de progreso */}
        {renderProgressIndicators()}
      </div>

      {/* Efectos visuales */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.7, 0.3],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
        }}
        className="absolute top-1/4 left-1/4 w-32 h-32 bg-blue-500/10 rounded-full blur-xl pointer-events-none"
      />
      
      <motion.div
        animate={{
          scale: [1, 1.5, 1],
          opacity: [0.2, 0.6, 0.2],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          delay: 2,
        }}
        className="absolute bottom-1/4 right-1/4 w-24 h-24 bg-purple-500/10 rounded-full blur-xl pointer-events-none"
      />
    </div>
  );
};

export default OnboardingFlow;
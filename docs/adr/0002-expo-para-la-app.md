# ADR 0002 · Expo (React Native) para la app móvil

- **Estado:** Aceptada (2026-12-03, D-01)
- **Contexto:** Se necesitan GPS, cámara, SQLite y mapas, con builds Android sin Android Studio local.
- **Decisión:** Expo con Expo Router, expo-sqlite + Drizzle, expo-location, expo-camera y builds en EAS.
- **Alternativas:** Flutter; React Native puro.
- **Consecuencias:** Actualizaciones OTA con EAS Update. Los módulos nativos se agregan con config plugins.

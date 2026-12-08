import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Extiende app.json. La clave de Google Maps para Android se lee de la variable de entorno
 * EXPO_PUBLIC_GOOGLE_MAPS_ANDROID_KEY (.env local o secreto de EAS); nunca va en el repositorio (GM-04).
 * Sin la clave, la app funciona en Expo Go, que trae su propia clave.
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const clave = process.env.EXPO_PUBLIC_GOOGLE_MAPS_ANDROID_KEY;
  return {
    ...(config as ExpoConfig),
    plugins: [
      ...(config.plugins ?? []),
      ...(clave ? [['react-native-maps', { androidGoogleMapsApiKey: clave }] as [string, unknown]] : []),
    ],
  };
};

import { forwardRef, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { LocalTile, PROVIDER_GOOGLE, type Region } from 'react-native-maps';
import { leerMetadatos, plantillaTeselas } from './expoMbtiles';
import type { MetadatosOrtofoto } from './mbtiles';

export function regionDeOrtofoto(ref: string | null): Region | undefined {
  const l = ref ? (leerMetadatos(ref) as MetadatosOrtofoto | null)?.limites : null;
  if (!l) return undefined;
  return {
    latitude: (l.sur + l.norte) / 2,
    longitude: (l.oeste + l.este) / 2,
    latitudeDelta: Math.max(l.norte - l.sur, 0.002),
    longitudeDelta: Math.max(l.este - l.oeste, 0.002),
  };
}

type Props = { mbtilesRef: string | null; initialRegion?: Region; children?: ReactNode };

/**
 * Mapa del proyecto (CONTRATO §14). Con ortofoto: teselas locales sobre mapType="none", funciona en modo avión.
 * Sin ortofoto: Google híbrido, que necesita señal.
 */
export const MapaProyecto = forwardRef<MapView, Props>(function MapaProyecto({ mbtilesRef, initialRegion, children }, ref) {
  const metadatos = mbtilesRef ? (leerMetadatos(mbtilesRef) as MetadatosOrtofoto | null) : null;
  return (
    <MapView
      ref={ref}
      style={estilos.mapa}
      provider={PROVIDER_GOOGLE}
      mapType={mbtilesRef ? 'none' : 'hybrid'}
      initialRegion={initialRegion ?? regionDeOrtofoto(mbtilesRef)}
      showsUserLocation
    >
      {mbtilesRef ? <LocalTile pathTemplate={plantillaTeselas(mbtilesRef, metadatos?.formato ?? 'png')} tileSize={256} /> : null}
      {children}
    </MapView>
  );
});

const estilos = StyleSheet.create({ mapa: { flex: 1 } });

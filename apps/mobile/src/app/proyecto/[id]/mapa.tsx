import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { LocalTile, PROVIDER_GOOGLE, type Region } from 'react-native-maps';
import { leerMetadatos, plantillaTeselas } from '../../../mapa/expoMbtiles';
import type { MetadatosOrtofoto } from '../../../mapa/mbtiles';
import type { ProyectoResumen } from '../../../proyectos/tipos';
import { useRepoProyectos } from '../../../proyectos/useRepoProyectos';
import { colores } from '../../../ui/colores';

function regionDe(m: MetadatosOrtofoto | null): Region | undefined {
  const l = m?.limites;
  if (!l) return undefined;
  return {
    latitude: (l.sur + l.norte) / 2,
    longitude: (l.oeste + l.este) / 2,
    latitudeDelta: Math.max(l.norte - l.sur, 0.002),
    longitudeDelta: Math.max(l.este - l.oeste, 0.002),
  };
}

/**
 * Mapa del proyecto. HU-02 · CA-02.1: la ortofoto se dibuja desde archivos locales sobre mapType="none",
 * así que se ve en modo avión. La captura de puntos y la capa de Google con señal llegan con HU-04.
 */
export default function Mapa() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const repo = useRepoProyectos();
  const [proyecto, setProyecto] = useState<ProyectoResumen | null>(null);

  useFocusEffect(
    useCallback(() => {
      repo.listar().then((ps) => setProyecto(ps.find((p) => p.id === id) ?? null));
    }, [repo, id]),
  );

  const ref = proyecto?.mbtiles_ref;
  if (!ref) {
    return (
      <View style={estilos.vacio}>
        <Text style={estilos.texto}>Este proyecto todavía no tiene ortofoto.</Text>
      </View>
    );
  }
  const metadatos = leerMetadatos(ref) as MetadatosOrtofoto | null;

  return (
    <MapView style={estilos.mapa} provider={PROVIDER_GOOGLE} mapType="none" initialRegion={regionDe(metadatos)}>
      <LocalTile pathTemplate={plantillaTeselas(ref, metadatos?.formato ?? 'png')} tileSize={256} />
    </MapView>
  );
}

const estilos = StyleSheet.create({
  mapa: { flex: 1 },
  vacio: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  texto: { color: colores.gris, fontSize: 15, textAlign: 'center' },
});

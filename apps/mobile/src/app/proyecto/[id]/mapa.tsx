import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Marker } from 'react-native-maps';
import type { IndividuoEnMapa } from '../../../individuos/tipos';
import { useRepoIndividuos } from '../../../individuos/useRepoIndividuos';
import { MapaProyecto } from '../../../mapa/MapaProyecto';
import type { ProyectoResumen } from '../../../proyectos/tipos';
import { useRepoProyectos } from '../../../proyectos/useRepoProyectos';
import { colores, tamanos } from '../../../ui/colores';

/** Mapa del proyecto con sus árboles (HU-02, HU-04) y el botón «Capturar punto». */
export default function Mapa() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const repoProyectos = useRepoProyectos();
  const repoIndividuos = useRepoIndividuos();
  const [proyecto, setProyecto] = useState<ProyectoResumen | null>(null);
  const [arboles, setArboles] = useState<IndividuoEnMapa[]>([]);

  useFocusEffect(
    useCallback(() => {
      repoProyectos.listar().then((ps) => setProyecto(ps.find((p) => p.id === id) ?? null));
      repoIndividuos.puntosDelProyecto(id).then(setArboles);
    }, [repoProyectos, repoIndividuos, id]),
  );

  if (!proyecto) return <View style={estilos.contenedor} />;

  const ultimo = arboles[arboles.length - 1];
  return (
    <View style={estilos.contenedor}>
      <MapaProyecto
        mbtilesRef={proyecto.mbtiles_ref}
        initialRegion={
          !proyecto.mbtiles_ref && ultimo
            ? { latitude: ultimo.lat, longitude: ultimo.lng, latitudeDelta: 0.003, longitudeDelta: 0.003 }
            : undefined
        }
      >
        {arboles.map((a) => (
          <Marker
            key={a.id}
            coordinate={{ latitude: a.lat, longitude: a.lng }}
            title={a.codigo}
            description={a.precision_m !== null ? `Precisión ${a.precision_m.toFixed(1)} m` : undefined}
            pinColor="green"
          />
        ))}
      </MapaProyecto>
      <View style={estilos.barra}>
        <Text style={estilos.conteo}>
          {arboles.length} {arboles.length === 1 ? 'árbol' : 'árboles'}
        </Text>
        <Pressable style={estilos.boton} onPress={() => router.push(`/proyecto/${id}/capturar`)} accessibilityRole="button">
          <Text style={estilos.textoBoton}>📍 Capturar punto</Text>
        </Pressable>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colores.fondo },
  barra: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, backgroundColor: colores.fondo },
  conteo: { fontSize: 17, fontWeight: '700', color: colores.texto },
  boton: {
    flex: 1,
    backgroundColor: colores.verde,
    borderRadius: 12,
    minHeight: tamanos.altoTactil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoBoton: { color: '#fff', fontSize: tamanos.boton, fontWeight: '700' },
});

import { File } from 'expo-file-system';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { cargarOrtofoto } from '../../../mapa/cargarOrtofoto';
import { AlmacenTeselasExpo, fuenteDesdeArchivo } from '../../../mapa/expoMbtiles';
import { useRepoProyectos } from '../../../proyectos/useRepoProyectos';
import { colores } from '../../../ui/colores';

type Estado =
  | { fase: 'inicio' }
  | { fase: 'cargando'; hechas: number; total: number }
  | { fase: 'listo'; teselas: number }
  | { fase: 'error'; mensaje: string };

/** HU-02 · cargar la ortofoto (.mbtiles) de un proyecto. CA-02.6: también desde el Panel. */
export default function Ortofoto() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const repo = useRepoProyectos();
  const [estado, setEstado] = useState<Estado>({ fase: 'inicio' });

  async function elegir() {
    const elegido = await File.pickFileAsync();
    if (elegido.canceled) return;
    setEstado({ fase: 'cargando', hechas: 0, total: 0 });
    const r = await cargarOrtofoto(repo, id, fuenteDesdeArchivo(elegido.result), new AlmacenTeselasExpo(), (hechas, total) =>
      setEstado({ fase: 'cargando', hechas, total }),
    );
    setEstado(r.ok ? { fase: 'listo', teselas: r.teselas } : { fase: 'error', mensaje: r.error });
  }

  return (
    <View style={estilos.contenedor}>
      <Text style={estilos.texto}>
        Elige el archivo .mbtiles con la ortofoto de la zona (PNG, JPG o WEBP, hasta 2 GB). La app la guarda para verla sin
        señal.
      </Text>

      {estado.fase === 'cargando' ? (
        <View style={estilos.centro}>
          <ActivityIndicator color={colores.verde} size="large" />
          <Text style={estilos.texto}>
            {estado.total ? `Extrayendo teselas: ${estado.hechas} de ${estado.total}` : 'Revisando el archivo…'}
          </Text>
        </View>
      ) : null}
      {estado.fase === 'error' ? <Text style={estilos.error}>{estado.mensaje}</Text> : null}
      {estado.fase === 'listo' ? <Text style={estilos.ok}>Ortofoto lista: {estado.teselas} teselas guardadas.</Text> : null}

      {estado.fase === 'listo' ? (
        <Pressable style={estilos.boton} onPress={() => router.replace(`/proyecto/${id}/mapa`)} accessibilityRole="button">
          <Text style={estilos.textoBoton}>Ver el mapa</Text>
        </Pressable>
      ) : (
        <Pressable
          style={[estilos.boton, estado.fase === 'cargando' && estilos.deshabilitado]}
          disabled={estado.fase === 'cargando'}
          onPress={elegir}
          accessibilityRole="button"
        >
          <Text style={estilos.textoBoton}>{estado.fase === 'error' ? 'Elegir otro archivo' : 'Elegir archivo .mbtiles'}</Text>
        </Pressable>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, padding: 16, gap: 16, backgroundColor: colores.fondo },
  centro: { alignItems: 'center', gap: 8 },
  texto: { color: colores.texto, fontSize: 15 },
  error: { color: colores.error, fontSize: 15 },
  ok: { color: colores.verde, fontSize: 15, fontWeight: '600' },
  boton: { backgroundColor: colores.verde, borderRadius: 12, padding: 16, alignItems: 'center' },
  deshabilitado: { opacity: 0.6 },
  textoBoton: { color: '#fff', fontSize: 16, fontWeight: '600' },
});

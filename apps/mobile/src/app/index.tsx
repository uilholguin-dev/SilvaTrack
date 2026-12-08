import { MUNICIPIOS, textoDesglose, textoTotalArboles } from '@silvatrack/shared';
import { Link, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { cargarPanel } from '../proyectos/panel';
import type { ProyectoResumen } from '../proyectos/tipos';
import { useRepoProyectos } from '../proyectos/useRepoProyectos';
import { colores, tamanos } from '../ui/colores';

const etiquetaMunicipio = (codigo: string) => MUNICIPIOS.find((m) => m.codigo === codigo)?.etiqueta ?? codigo;

/** Panel forestal (CONTRATO §13). HU-01 · CA-01.3 y HU-03 · CA-03.1: total de árboles y desglose por estado. */
export default function Panel() {
  const repo = useRepoProyectos();
  const [proyectos, setProyectos] = useState<ProyectoResumen[]>([]);

  useFocusEffect(
    useCallback(() => {
      cargarPanel(repo).then(setProyectos);
    }, [repo]),
  );

  return (
    <View style={estilos.contenedor}>
      <FlatList
        data={proyectos}
        keyExtractor={(p) => p.id}
        contentContainerStyle={estilos.lista}
        ListEmptyComponent={<Text style={estilos.vacio}>Todavía no hay proyectos.</Text>}
        renderItem={({ item }) => (
          <View style={estilos.tarjeta}>
            <Text style={estilos.nombre}>{item.nombre}</Text>
            <Text style={estilos.detalle}>
              Contrato {item.contrato} · {etiquetaMunicipio(item.municipio)}
            </Text>
            <Text style={estilos.total}>{textoTotalArboles(item.total_individuos)}</Text>
            {item.total_individuos > 0 ? <Text style={estilos.desglose}>{textoDesglose(item.conteos)}</Text> : null}
            <View style={estilos.acciones}>
              {item.mbtiles_ref ? (
                <Pressable onPress={() => router.push(`/proyecto/${item.id}/mapa`)} accessibilityRole="button">
                  <Text style={estilos.accion}>Ver mapa</Text>
                </Pressable>
              ) : null}
              <Pressable onPress={() => router.push(`/proyecto/${item.id}/ortofoto`)} accessibilityRole="button">
                <Text style={estilos.accion}>{item.mbtiles_ref ? 'Cambiar ortofoto' : 'Cargar ortofoto'}</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
      <Link href="/proyecto/nuevo" asChild>
        <Pressable style={estilos.boton} accessibilityRole="button">
          <Text style={estilos.textoBoton}>Nuevo inventario</Text>
        </Pressable>
      </Link>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colores.fondo },
  lista: { padding: 16, gap: 12 },
  vacio: { color: colores.gris, textAlign: 'center', marginTop: 32, fontSize: 17 },
  tarjeta: { borderWidth: 1, borderColor: colores.borde, borderRadius: 12, padding: 16, gap: 4 },
  nombre: { fontSize: 20, fontWeight: '700', color: colores.texto },
  detalle: { color: colores.gris, fontSize: 16 },
  total: { color: colores.verde, fontWeight: '700', marginTop: 4, fontSize: 17 },
  desglose: { color: colores.gris, fontSize: 15 },
  acciones: { flexDirection: 'row', gap: 24, marginTop: 4 },
  accion: { color: colores.verde, fontWeight: '700', fontSize: 17, paddingVertical: 12 },
  boton: { margin: 16, backgroundColor: colores.verde, borderRadius: 12, minHeight: tamanos.altoTactil + 4, alignItems: 'center', justifyContent: 'center' },
  textoBoton: { color: '#fff', fontSize: tamanos.boton, fontWeight: '700' },
});

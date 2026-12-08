import { PRECISION_MAXIMA_M, precisionAceptable } from '@silvatrack/shared';
import { randomUUID } from 'expo-crypto';
import * as Location from 'expo-location';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type MapView from 'react-native-maps';
import { Marker } from 'react-native-maps';
import { capturarIndividuo, type OpcionesCaptura } from '../../../individuos/capturar';
import { proponerCodigo } from '../../../individuos/codigo';
import type { PuntoCapturado } from '../../../individuos/tipos';
import { useRepoIndividuos } from '../../../individuos/useRepoIndividuos';
import { MapaProyecto } from '../../../mapa/MapaProyecto';
import { useRepoProyectos } from '../../../proyectos/useRepoProyectos';
import { colores, tamanos } from '../../../ui/colores';

/**
 * HU-04 · Capturar punto. El GPS se sigue en vivo para que la precisión mejore mientras el Contratista espera.
 * Si arrastra el marcador, el punto queda ajustado a mano y deja de seguir el GPS (CA-04.2).
 */
export default function Capturar() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const repoIndividuos = useRepoIndividuos();
  const repoProyectos = useRepoProyectos();
  const mapa = useRef<MapView>(null);
  const [mbtilesRef, setMbtilesRef] = useState<string | null>(null);
  const [punto, setPunto] = useState<PuntoCapturado | null>(null);
  const [ajustado, setAjustado] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [errorCodigo, setErrorCodigo] = useState<string>();
  const [sinPermiso, setSinPermiso] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const centrado = useRef(false);
  const ajustadoRef = useRef(false);

  useEffect(() => {
    repoProyectos.listar().then((ps) => setMbtilesRef(ps.find((p) => p.id === id)?.mbtiles_ref ?? null));
    proponerCodigo(repoIndividuos, id).then(setCodigo);

    let suscripcion: Location.LocationSubscription | undefined;
    (async () => {
      const permiso = await Location.requestForegroundPermissionsAsync();
      if (permiso.status !== 'granted') {
        setSinPermiso(true);
        return;
      }
      suscripcion = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Highest, timeInterval: 1000, distanceInterval: 0 },
        (pos) => {
          if (ajustadoRef.current) return;
          const nuevo: PuntoCapturado = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            precision_m: pos.coords.accuracy ?? null,
            capturado_en: new Date(pos.timestamp).toISOString(),
          };
          setPunto(nuevo);
          if (!centrado.current) {
            centrado.current = true;
            mapa.current?.animateToRegion({ latitude: nuevo.lat, longitude: nuevo.lng, latitudeDelta: 0.0015, longitudeDelta: 0.0015 });
          }
        },
      );
    })();
    return () => suscripcion?.remove();
  }, [id, repoIndividuos, repoProyectos]);

  async function guardar(opciones: Omit<OpcionesCaptura, 'nuevoId'> = {}) {
    if (!punto) return;
    setGuardando(true);
    try {
      const r = await capturarIndividuo(repoIndividuos, id, punto, codigo, {
        nuevoId: randomUUID,
        precisionConfirmada: ajustado || opciones.precisionConfirmada,
        duplicadoConfirmado: opciones.duplicadoConfirmado,
      });
      if (r.tipo === 'creado') {
        router.back();
      } else if (r.tipo === 'codigo_invalido') {
        setErrorCodigo(r.error);
      } else if (r.tipo === 'confirmar_precision') {
        Alert.alert(
          'Precisión baja',
          `El GPS tiene una precisión de ${r.precision_m?.toFixed(0) ?? '?'} m (lo ideal es ${PRECISION_MAXIMA_M} m o menos). Puedes esperar a que mejore, arrastrar el punto en el mapa o guardarlo así.`,
          [
            { text: 'Esperar', style: 'cancel' },
            { text: 'Guardar así', onPress: () => guardar({ ...opciones, precisionConfirmada: true }) },
          ],
        );
      } else {
        Alert.alert(
          'Posible duplicado',
          `Hay un árbol a menos de 1 m: ${r.codigos.join(', ')}. ¿Es otro árbol distinto?`,
          [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Sí, guardar', onPress: () => guardar({ ...opciones, duplicadoConfirmado: true }) },
          ],
        );
      }
    } finally {
      setGuardando(false);
    }
  }

  if (sinPermiso) {
    return (
      <View style={estilos.centro}>
        <Text style={estilos.texto}>SilvaTrack necesita el permiso de ubicación para marcar el árbol. Actívalo en los ajustes del teléfono.</Text>
      </View>
    );
  }

  const precisionOk = ajustado || precisionAceptable(punto?.precision_m);
  return (
    <View style={estilos.contenedor}>
      <MapaProyecto ref={mapa} mbtilesRef={mbtilesRef}>
        {punto ? (
          <Marker
            coordinate={{ latitude: punto.lat, longitude: punto.lng }}
            draggable
            pinColor="orange"
            onDragEnd={(e) => {
              ajustadoRef.current = true;
              setAjustado(true);
              const c = e.nativeEvent.coordinate;
              setPunto((p) => (p ? { ...p, lat: c.latitude, lng: c.longitude } : p));
            }}
          />
        ) : null}
      </MapaProyecto>

      <View style={estilos.panel}>
        {!punto ? (
          <View style={estilos.fila}>
            <ActivityIndicator color={colores.verde} />
            <Text style={estilos.texto}>Buscando señal GPS…</Text>
          </View>
        ) : (
          <Text style={[estilos.precision, precisionOk ? estilos.ok : estilos.alerta]}>
            {ajustado
              ? '✋ Punto ajustado a mano en el mapa'
              : `${precisionOk ? '✓' : '⚠'} Precisión: ${punto.precision_m?.toFixed(1) ?? '?'} m${precisionOk ? '' : ` (ideal ≤ ${PRECISION_MAXIMA_M} m; espera o arrastra el punto)`}`}
          </Text>
        )}
        <Text style={estilos.etiqueta}>Código del árbol</Text>
        <TextInput
          style={[estilos.input, errorCodigo && estilos.inputError]}
          value={codigo}
          onChangeText={(t) => {
            setCodigo(t);
            setErrorCodigo(undefined);
          }}
          autoCapitalize="characters"
        />
        {errorCodigo ? <Text style={estilos.error}>{errorCodigo}</Text> : null}
        <Pressable
          style={[estilos.boton, (!punto || guardando) && estilos.deshabilitado]}
          disabled={!punto || guardando}
          onPress={() => guardar()}
          accessibilityRole="button"
        >
          <Text style={estilos.textoBoton}>Guardar punto</Text>
        </Pressable>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colores.fondo },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  panel: { padding: 16, gap: 8, backgroundColor: colores.fondo },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  texto: { fontSize: 17, color: colores.texto },
  precision: { fontSize: 17, fontWeight: '700' },
  ok: { color: colores.verde },
  alerta: { color: '#B26A00' },
  etiqueta: { fontSize: tamanos.etiqueta, fontWeight: '700', color: colores.texto, marginTop: 4 },
  input: {
    borderWidth: 1.5,
    borderColor: colores.borde,
    borderRadius: 10,
    paddingHorizontal: 14,
    minHeight: tamanos.altoTactil,
    fontSize: 20,
    fontWeight: '700',
    color: colores.texto,
  },
  inputError: { borderColor: colores.error, borderWidth: 2 },
  error: { color: colores.error, fontSize: 16, fontWeight: '600' },
  boton: {
    backgroundColor: colores.verde,
    borderRadius: 12,
    minHeight: tamanos.altoTactil + 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  deshabilitado: { opacity: 0.5 },
  textoBoton: { color: '#fff', fontSize: tamanos.boton, fontWeight: '700' },
});

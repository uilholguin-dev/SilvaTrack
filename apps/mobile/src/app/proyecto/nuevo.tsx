import DateTimePicker from '@react-native-community/datetimepicker';
import { MUNICIPIOS, type ProyectoNuevo } from '@silvatrack/shared';
import { randomUUID } from 'expo-crypto';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { crearProyecto } from '../../proyectos/crearProyecto';
import { useRepoProyectos } from '../../proyectos/useRepoProyectos';
import { colores, tamanos } from '../../ui/colores';
import { aIso, deIso, fechaLegible } from '../../ui/fechas';

type Errores = Partial<Record<keyof ProyectoNuevo, string>>;

/** HU-01 · Crear proyecto. HU-02: la ortofoto se puede cargar al crear (opcional, D-07). */
export default function NuevoProyecto() {
  const repo = useRepoProyectos();
  const [nombre, setNombre] = useState('');
  const [contrato, setContrato] = useState('');
  const [municipio, setMunicipio] = useState('medellin'); // el caso más común
  const [fecha, setFecha] = useState('');
  const [verCalendario, setVerCalendario] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);
  const [conOrtofoto, setConOrtofoto] = useState(false);

  async function guardar(confirmarContratoDuplicado = false) {
    setGuardando(true);
    try {
      // Solo hay una plantilla (estándar): no se muestra hasta que existan más.
      const r = await crearProyecto(
        repo,
        { nombre, contrato, municipio, fecha_inicio_contrato: fecha },
        { nuevoId: randomUUID, confirmarContratoDuplicado },
      );
      if (r.tipo === 'invalido') {
        setErrores(r.errores);
      } else if (r.tipo === 'confirmar_contrato') {
        Alert.alert(
          'Contrato repetido',
          `El contrato ${contrato.trim()} ya está en: ${r.proyectos.join(', ')}. ¿Quieres crear el proyecto de todas formas?`,
          [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Crear', onPress: () => guardar(true) },
          ],
        );
      } else if (conOrtofoto) {
        router.replace(`/proyecto/${r.proyecto.id}/ortofoto`);
      } else {
        router.back();
      }
    } finally {
      setGuardando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={estilos.contenedor} keyboardShouldPersistTaps="handled">
      <Campo etiqueta="Nombre del proyecto" error={errores.nombre}>
        <TextInput
          style={[estilos.input, errores.nombre && estilos.inputError]}
          value={nombre}
          onChangeText={setNombre}
          placeholder="Ej.: Arbolado Comuna 11"
          placeholderTextColor={colores.gris}
        />
      </Campo>
      <Campo etiqueta="Contrato" error={errores.contrato}>
        <TextInput
          style={[estilos.input, errores.contrato && estilos.inputError]}
          value={contrato}
          onChangeText={setContrato}
          placeholder="Ej.: CT-2026-045"
          placeholderTextColor={colores.gris}
          autoCapitalize="characters"
        />
      </Campo>
      <Campo etiqueta="Municipio" error={errores.municipio}>
        <View style={estilos.opciones}>
          {MUNICIPIOS.map((m) => (
            <Pressable
              key={m.codigo}
              onPress={() => setMunicipio(m.codigo)}
              style={[estilos.opcion, municipio === m.codigo && estilos.opcionActiva]}
              accessibilityRole="radio"
              accessibilityState={{ selected: municipio === m.codigo }}
            >
              <Text style={[estilos.textoOpcion, municipio === m.codigo && estilos.textoOpcionActiva]}>{m.etiqueta}</Text>
            </Pressable>
          ))}
        </View>
      </Campo>
      <Campo etiqueta="Fecha de inicio del contrato" error={errores.fecha_inicio_contrato}>
        <Pressable
          style={[estilos.input, estilos.selectorFecha, errores.fecha_inicio_contrato && estilos.inputError]}
          onPress={() => setVerCalendario(true)}
          accessibilityRole="button"
        >
          <Text style={[estilos.textoFecha, !fecha && estilos.textoVacio]}>{fecha ? fechaLegible(fecha) : 'Elegir fecha'}</Text>
          <Text style={estilos.icono}>📅</Text>
        </Pressable>
        {verCalendario ? (
          <DateTimePicker
            value={fecha ? deIso(fecha) : new Date()}
            mode="date"
            maximumDate={new Date(2100, 0, 1)}
            onChange={(evento, elegida) => {
              setVerCalendario(false);
              if (evento.type === 'set' && elegida) setFecha(aIso(elegida));
            }}
          />
        ) : null}
      </Campo>
      <View style={estilos.fila}>
        <Text style={[estilos.etiqueta, estilos.flex]}>Cargar la ortofoto (.mbtiles) al crear</Text>
        <Switch value={conOrtofoto} onValueChange={setConOrtofoto} />
      </View>
      <Pressable
        style={[estilos.boton, guardando && estilos.botonDeshabilitado]}
        disabled={guardando}
        onPress={() => guardar()}
        accessibilityRole="button"
      >
        <Text style={estilos.textoBoton}>Crear proyecto</Text>
      </Pressable>
    </ScrollView>
  );
}

function Campo({ etiqueta, error, children }: { etiqueta: string; error?: string; children: React.ReactNode }) {
  return (
    <View style={estilos.campo}>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      {children}
      {error ? <Text style={estilos.error}>{error}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { padding: 16, gap: 20, backgroundColor: colores.fondo },
  campo: { gap: 8 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  etiqueta: { fontWeight: '700', color: colores.texto, fontSize: tamanos.etiqueta },
  input: {
    borderWidth: 1.5,
    borderColor: colores.borde,
    borderRadius: 10,
    paddingHorizontal: 14,
    minHeight: tamanos.altoTactil,
    fontSize: tamanos.texto,
    color: colores.texto,
  },
  inputError: { borderColor: colores.error, borderWidth: 2 },
  selectorFecha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  textoFecha: { fontSize: tamanos.texto, color: colores.texto },
  textoVacio: { color: colores.gris },
  icono: { fontSize: 22 },
  error: { color: colores.error, fontSize: 16, fontWeight: '600' },
  opciones: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  opcion: {
    borderWidth: 1.5,
    borderColor: colores.borde,
    borderRadius: 22,
    paddingHorizontal: 16,
    minHeight: 44,
    justifyContent: 'center',
  },
  opcionActiva: { backgroundColor: colores.verde, borderColor: colores.verde },
  textoOpcion: { fontSize: 17, color: colores.texto },
  textoOpcionActiva: { color: '#fff', fontWeight: '700' },
  boton: {
    backgroundColor: colores.verde,
    borderRadius: 12,
    minHeight: tamanos.altoTactil + 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  botonDeshabilitado: { opacity: 0.6 },
  textoBoton: { color: '#fff', fontSize: tamanos.boton, fontWeight: '700' },
});

import { MUNICIPIOS, type ProyectoNuevo } from '@silvatrack/shared';
import { randomUUID } from 'expo-crypto';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { crearProyecto } from '../../proyectos/crearProyecto';
import { useRepoProyectos } from '../../proyectos/useRepoProyectos';
import { colores } from '../../ui/colores';

type Errores = Partial<Record<keyof ProyectoNuevo, string>>;

/** HU-01 · Crear proyecto. HU-02: la ortofoto se puede cargar al crear (opcional, D-07). */
export default function NuevoProyecto() {
  const repo = useRepoProyectos();
  const [nombre, setNombre] = useState('');
  const [contrato, setContrato] = useState('');
  const [municipio, setMunicipio] = useState('');
  const [fecha, setFecha] = useState('');
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);
  const [conOrtofoto, setConOrtofoto] = useState(false);

  async function guardar(confirmarContratoDuplicado = false) {
    setGuardando(true);
    try {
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
        <TextInput style={[estilos.input, errores.nombre && estilos.inputError]} value={nombre} onChangeText={setNombre} placeholder="Arbolado Comuna 11" />
      </Campo>
      <Campo etiqueta="Contrato" error={errores.contrato}>
        <TextInput style={[estilos.input, errores.contrato && estilos.inputError]} value={contrato} onChangeText={setContrato} placeholder="CT-2026-045" autoCapitalize="characters" />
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
              <Text style={municipio === m.codigo ? estilos.textoOpcionActiva : undefined}>{m.etiqueta}</Text>
            </Pressable>
          ))}
        </View>
      </Campo>
      <Campo etiqueta="Fecha de inicio del contrato" error={errores.fecha_inicio_contrato}>
        <TextInput style={[estilos.input, errores.fecha_inicio_contrato && estilos.inputError]} value={fecha} onChangeText={setFecha} placeholder="AAAA-MM-DD" keyboardType="numbers-and-punctuation" />
      </Campo>
      <View style={estilos.fila}>
        <Text style={estilos.etiqueta}>Cargar la ortofoto (.mbtiles) al crear</Text>
        <Switch value={conOrtofoto} onValueChange={setConOrtofoto} />
      </View>
      <Campo etiqueta="Plantilla">
        <Text style={estilos.fijo}>Estándar</Text>
      </Campo>
      <Pressable style={[estilos.boton, guardando && estilos.botonDeshabilitado]} disabled={guardando} onPress={() => guardar()} accessibilityRole="button">
        <Text style={estilos.textoBoton}>Crear</Text>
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
  contenedor: { padding: 16, gap: 16, backgroundColor: colores.fondo },
  campo: { gap: 6 },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  etiqueta: { fontWeight: '600', color: colores.texto },
  input: { borderWidth: 1, borderColor: colores.borde, borderRadius: 8, padding: 12, fontSize: 16 },
  inputError: { borderColor: colores.error },
  error: { color: colores.error },
  opciones: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcion: { borderWidth: 1, borderColor: colores.borde, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 12 },
  opcionActiva: { backgroundColor: colores.verde, borderColor: colores.verde },
  textoOpcionActiva: { color: '#fff' },
  fijo: { color: colores.gris },
  boton: { backgroundColor: colores.verde, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8 },
  botonDeshabilitado: { opacity: 0.6 },
  textoBoton: { color: '#fff', fontSize: 16, fontWeight: '600' },
});

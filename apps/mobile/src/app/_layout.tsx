import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { migrar } from '../db/migraciones';
import { colores } from '../ui/colores';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="silvatrack.db" onInit={migrar}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colores.verde },
          headerTintColor: '#fff',
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Panel forestal' }} />
        <Stack.Screen name="proyecto/nuevo" options={{ title: 'Nuevo proyecto' }} />
        <Stack.Screen name="proyecto/[id]/ortofoto" options={{ title: 'Ortofoto' }} />
        <Stack.Screen name="proyecto/[id]/mapa" options={{ title: 'Mapa' }} />
        <Stack.Screen name="proyecto/[id]/capturar" options={{ title: 'Capturar punto' }} />
      </Stack>
    </SQLiteProvider>
  );
}

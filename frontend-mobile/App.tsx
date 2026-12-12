import React from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ProveedorSesion } from './src/contexto/SesionContexto';
import { Navegacion } from './src/navegacion/Navegacion';
import { colores } from './src/estilos/colores';

// Punto de entrada: la sesión envuelve la navegación para aplicar el bloqueo de acceso.
const App = () => (
  <SafeAreaProvider>
    <StatusBar barStyle="dark-content" />
    <SafeAreaView style={estilos.pantalla} edges={['top', 'bottom']}>
      <ProveedorSesion>
        <Navegacion />
      </ProveedorSesion>
    </SafeAreaView>
  </SafeAreaProvider>
);

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.grisClaro },
});

export default App;

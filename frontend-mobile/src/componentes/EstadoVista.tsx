import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colores } from '../estilos/colores';
import { Boton } from './Boton';

interface PropiedadesEstado {
  estaCargando: boolean;
  mensajeError: string;
  estaVacio: boolean;
  textoVacio?: string;
  alReintentar: () => void;
}

// Muestra carga, error con "Reintentar" o lista vacía. Devuelve null si hay datos.
export const EstadoVista = ({
  estaCargando,
  mensajeError,
  estaVacio,
  textoVacio = 'No hay resultados para mostrar.',
  alReintentar,
}: PropiedadesEstado) => {
  if (estaCargando) {
    return (
      <View style={estilos.centro} accessibilityLiveRegion="polite">
        <ActivityIndicator size="large" color={colores.verdePrincipal} />
        <Text style={estilos.texto}>Cargando...</Text>
      </View>
    );
  }
  if (mensajeError) {
    return (
      <View style={estilos.centro} accessibilityLiveRegion="assertive">
        <Text style={[estilos.texto, estilos.error]}>{mensajeError}</Text>
        <Boton texto="Reintentar" variante="contorno" alPresionar={alReintentar} />
      </View>
    );
  }
  if (estaVacio) {
    return (
      <View style={estilos.centro}>
        <Text style={estilos.texto}>{textoVacio}</Text>
        <Boton texto="Actualizar" variante="contorno" alPresionar={alReintentar} />
      </View>
    );
  }
  return null;
};

const estilos = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  texto: { color: colores.grisOscuro, fontSize: 16, textAlign: 'center', marginVertical: 12 },
  error: { color: colores.rojoError },
});

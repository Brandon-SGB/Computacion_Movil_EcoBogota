import React, { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colores } from '../estilos/colores';

// Fondo claro con colinas verdes en las esquinas, como en el diseño del equipo.
// Las formas son solo decorativas y se ocultan a los lectores de pantalla.
export const FondoAmbiental = ({ children }: { children: ReactNode }) => (
  <View style={estilos.contenedor}>
    <View style={[estilos.colina, estilos.superior]} importantForAccessibility="no-hide-descendants" />
    <View style={[estilos.colina, estilos.inferiorIzquierda]} importantForAccessibility="no-hide-descendants" />
    <View style={[estilos.colina, estilos.inferiorDerecha]} importantForAccessibility="no-hide-descendants" />
    {children}
  </View>
);

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: colores.grisClaro, overflow: 'hidden' },
  colina: { position: 'absolute', borderRadius: 400 },
  superior: {
    width: 320, height: 220, top: -120, right: -90,
    backgroundColor: colores.verdeClaro, opacity: 0.45,
  },
  inferiorIzquierda: {
    width: 420, height: 240, bottom: -150, left: -120,
    backgroundColor: colores.verdeClaro, opacity: 0.55,
  },
  inferiorDerecha: {
    width: 360, height: 220, bottom: -140, right: -110,
    backgroundColor: colores.verdePrincipal, opacity: 0.35,
  },
});

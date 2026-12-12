import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colores } from '../estilos/colores';

// Una fila "etiqueta: valor" de las pantallas de detalle; no se muestra si no hay valor.
export const FilaDato = ({ etiqueta, valor }: { etiqueta: string; valor?: string | null }) =>
  valor ? (
    <View style={estilos.dato}>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      <Text style={estilos.valor}>{valor}</Text>
    </View>
  ) : null;

const estilos = StyleSheet.create({
  dato: { marginTop: 10 },
  etiqueta: { color: colores.grisTexto, fontSize: 13 },
  valor: { color: colores.grisOscuro, fontSize: 16 },
});

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Caneca } from '../datos/guiaResiduos';
import { colores, medidas, sombraSuave } from '../estilos/colores';

// Tarjeta con el color de la bolsa o caneca y cómo entregar el residuo.
export const TarjetaCaneca = ({ caneca, titulo }: { caneca: Caneca; titulo?: string }) => (
  <View style={estilos.tarjeta} accessible>
    <View style={[estilos.franja, { backgroundColor: caneca.color }]}>
      <Text style={[estilos.nombre, { color: caneca.colorTexto }]}>{titulo ?? caneca.nombre}</Text>
    </View>
    <View style={estilos.cuerpo}>
      {titulo ? <Text style={estilos.destacado}>{caneca.nombre}</Text> : null}
      <Text style={estilos.texto}>Qué va: {caneca.queVa}</Text>
      <Text style={estilos.texto}>Cómo entregarlo: {caneca.comoEntregar}</Text>
    </View>
  </View>
);

const estilos = StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.blanco, borderRadius: medidas.radio, marginBottom: 10,
    overflow: 'hidden', borderWidth: 1, borderColor: '#E0E0E0', ...sombraSuave,
  },
  franja: { paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#E0E0E0' },
  nombre: { fontWeight: '800', fontSize: 16 },
  cuerpo: { padding: 14 },
  destacado: { color: colores.verdePrincipal, fontWeight: '800', marginBottom: 4 },
  texto: { color: colores.grisOscuro, marginTop: 2 },
});

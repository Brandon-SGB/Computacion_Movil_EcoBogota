import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { formatearFecha } from '../utilidades/formato';

// Aviso que aparece cuando la lista viene de la caché SQLite porque no hay conexión.
export const AvisoSinConexion = ({ fecha }: { fecha: number | null }) => {
  if (fecha === null) {
    return null;
  }
  return (
    <Text style={estilos.aviso} accessibilityLiveRegion="polite">
      Sin conexión: mostrando los datos guardados el {formatearFecha(new Date(fecha).toISOString())}. Desliza hacia abajo para reintentar.
    </Text>
  );
};

const estilos = StyleSheet.create({
  aviso: {
    backgroundColor: '#FFF8E1', color: '#6D4C41', padding: 10, marginHorizontal: 16,
    marginTop: 10, borderRadius: 10, borderWidth: 1, borderColor: '#FFE082',
  },
});

import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colores, medidas } from '../estilos/colores';

// Indicador de carga con la forma de la lista (tarjetas grises que pulsan), en vez de una pantalla
// vacía con un círculo. La animación corre en el hilo nativo (useNativeDriver).
export const EsqueletoLista = ({ tarjetas = 4 }: { tarjetas?: number }) => {
  const opacidad = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const pulso = Animated.loop(
      Animated.sequence([
        Animated.timing(opacidad, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(opacidad, { toValue: 0.5, duration: 600, useNativeDriver: true }),
      ]),
    );
    pulso.start();
    return () => pulso.stop();
  }, [opacidad]);

  return (
    <View
      style={estilos.contenedor}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Cargando..."
      accessibilityLiveRegion="polite">
      {Array.from({ length: tarjetas }, (_tarjeta, indice) => (
        <Animated.View key={indice} style={[estilos.tarjeta, { opacity: opacidad }]}>
          <View style={[estilos.linea, estilos.titulo]} />
          <View style={[estilos.linea, estilos.larga]} />
          <View style={[estilos.linea, estilos.corta]} />
        </Animated.View>
      ))}
    </View>
  );
};

const estilos = StyleSheet.create({
  contenedor: { padding: 16 },
  tarjeta: { backgroundColor: colores.blanco, borderRadius: medidas.radio, padding: 14, marginBottom: 10 },
  linea: { height: 12, borderRadius: 6, backgroundColor: '#E0E0E0', marginTop: 8 },
  titulo: { height: 16, width: '55%', marginTop: 0 },
  larga: { width: '90%' },
  corta: { width: '40%' },
});

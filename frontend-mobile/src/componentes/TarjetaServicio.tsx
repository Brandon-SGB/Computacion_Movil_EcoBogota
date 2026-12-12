import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextLayoutEvent } from 'react-native';
import { colores, medidas, sombraSuave } from '../estilos/colores';
import { palabraPartida } from '../utilidades/formato';

interface PropiedadesTarjeta {
  icono: string;
  titulo: string;
  colorFondo: string;
  alPresionar: () => void;
}

const TAMANO_TITULO = 13;
const TAMANO_MINIMO = 9;

// Tarjeta de un servicio en la cuadrícula de la pantalla principal.
// Si una palabra larga no cabe en el ancho (por ejemplo "Recomendaciones" con letra grande),
// Android la parte en dos líneas; en ese caso se reduce el tamaño de la letra hasta que quepa.
export const TarjetaServicio = ({ icono, titulo, colorFondo, alPresionar }: PropiedadesTarjeta) => {
  const [tamano, setTamano] = useState(TAMANO_TITULO);

  const alMedirTexto = (evento: TextLayoutEvent): void => {
    const lineas = evento.nativeEvent.lines.map(linea => linea.text);
    if (palabraPartida(lineas) && tamano > TAMANO_MINIMO) {
      setTamano(tamano - 1);
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={titulo}
      onPress={alPresionar}
      style={({ pressed }) => [
        estilos.tarjeta,
        { backgroundColor: colorFondo },
        pressed && estilos.presionada,
      ]}>
      <Text style={estilos.icono} importantForAccessibility="no">
        {icono}
      </Text>
      <Text style={[estilos.titulo, { fontSize: tamano }]} onTextLayout={alMedirTexto}>
        {titulo}
      </Text>
    </Pressable>
  );
};

const estilos = StyleSheet.create({
  tarjeta: {
    width: '31%',
    minHeight: 96,
    borderRadius: medidas.radio,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginBottom: 10,
    ...sombraSuave,
  },
  presionada: { opacity: 0.75 },
  icono: { fontSize: 28, marginBottom: 6 },
  titulo: { color: colores.grisOscuro, fontWeight: '600', textAlign: 'center' },
});

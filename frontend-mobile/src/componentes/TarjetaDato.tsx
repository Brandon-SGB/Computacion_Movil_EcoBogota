import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores, medidas, sombraSuave } from '../estilos/colores';
import { IconoFlecha } from './Iconos';

interface PropiedadesTarjetaDato {
  titulo: string;
  lineas: (string | null | undefined)[];
  etiqueta?: string;
  colorEtiqueta?: string;
  // Si se indica, la tarjeta se puede tocar (por ejemplo, para abrir el detalle).
  alPresionar?: () => void;
}

// Tarjeta de un elemento de lista (residuo, punto, reporte, solicitud o recompensa).
// Las líneas vacías se omiten para no mostrar campos sin dato.
const TarjetaDatoBase = ({ titulo, lineas, etiqueta, colorEtiqueta, alPresionar }: PropiedadesTarjetaDato) => {
  const contenido = (
    <>
      <View style={estilos.fila}>
        <Text style={estilos.titulo}>{titulo}</Text>
        {etiqueta ? (
          <Text style={[estilos.etiqueta, colorEtiqueta ? { backgroundColor: colorEtiqueta } : null]}>
            {etiqueta}
          </Text>
        ) : null}
      </View>
      {lineas.filter(Boolean).map((linea, indice) => (
        <Text key={`${indice}-${linea}`} style={estilos.linea}>{linea}</Text>
      ))}
      {alPresionar ? (
        <View style={estilos.filaVerMas}>
          <Text style={estilos.verMas}>Ver detalle</Text>
          <IconoFlecha color={colores.verdePrincipal} tamano={8} />
        </View>
      ) : null}
    </>
  );

  if (!alPresionar) {
    return <View style={estilos.tarjeta} accessible>{contenido}</View>;
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${titulo}${etiqueta ? `, ${etiqueta}` : ''}. Ver detalle`}
      onPress={alPresionar}
      style={({ pressed }) => [estilos.tarjeta, pressed && estilos.presionada]}>
      {contenido}
    </Pressable>
  );
};

// Iguales si muestran lo mismo. Las líneas llegan en un arreglo nuevo en cada render, así que se
// comparan una a una; la función de toque debe ser la misma (si no, podría quedar con datos viejos).
const mismasPropiedades = (a: PropiedadesTarjetaDato, b: PropiedadesTarjetaDato): boolean =>
  a.titulo === b.titulo &&
  a.etiqueta === b.etiqueta &&
  a.colorEtiqueta === b.colorEtiqueta &&
  a.alPresionar === b.alPresionar &&
  a.lineas.length === b.lineas.length &&
  a.lineas.every((linea, indice) => linea === b.lineas[indice]);

// Memorizada: en listas y al escribir en Residuos no se vuelve a dibujar si su contenido no cambió.
export const TarjetaDato = memo(TarjetaDatoBase, mismasPropiedades);

const estilos = StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.blanco, borderRadius: medidas.radio,
    padding: 14, marginBottom: 10, ...sombraSuave,
  },
  presionada: { opacity: 0.75 },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titulo: { flex: 1, color: colores.grisOscuro, fontSize: 16, fontWeight: '700', marginRight: 8 },
  etiqueta: {
    color: colores.blanco, backgroundColor: colores.azul, borderRadius: 10,
    paddingHorizontal: 8, paddingVertical: 2, fontSize: 12, overflow: 'hidden',
  },
  linea: { color: colores.grisTexto, marginTop: 4 },
  filaVerMas: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', marginTop: 8, paddingRight: 4 },
  verMas: { color: colores.verdePrincipal, fontWeight: '700' },
});

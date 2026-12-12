import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores } from '../estilos/colores';

export interface OpcionSelector<Valor> {
  valor: Valor;
  texto: string;
}

interface PropiedadesSelector<Valor> {
  opciones: OpcionSelector<Valor>[];
  seleccionada: Valor | null;
  alSeleccionar: (valor: Valor) => void;
  etiqueta?: string;
}

// Grupo de botones de selección única (tipo de problema, residuo, unidad o filtro de estado).
export const SelectorOpciones = <Valor extends string | number>({
  opciones,
  seleccionada,
  alSeleccionar,
  etiqueta,
}: PropiedadesSelector<Valor>) => (
  <View>
    {etiqueta ? <Text style={estilos.etiqueta}>{etiqueta}</Text> : null}
    <View style={estilos.opciones} accessibilityRole="radiogroup">
      {opciones.map(opcion => {
        const activa = opcion.valor === seleccionada;
        return (
          <Pressable
            key={String(opcion.valor)}
            accessibilityRole="radio"
            accessibilityState={{ selected: activa }}
            accessibilityLabel={opcion.texto}
            onPress={() => alSeleccionar(opcion.valor)}
            style={[estilos.opcion, activa && estilos.opcionActiva]}>
            <Text style={[estilos.textoOpcion, activa && estilos.textoActivo]}>{opcion.texto}</Text>
          </Pressable>
        );
      })}
    </View>
  </View>
);

const estilos = StyleSheet.create({
  etiqueta: { color: colores.grisOscuro, fontWeight: '700', marginTop: 8, marginBottom: 6 },
  opciones: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
  opcion: {
    minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 22,
    borderWidth: 1, borderColor: colores.verdePrincipal, marginRight: 8, marginBottom: 8,
    backgroundColor: colores.blanco,
  },
  opcionActiva: { backgroundColor: colores.verdePrincipal },
  textoOpcion: { color: colores.verdePrincipal },
  textoActivo: { color: colores.blanco, fontWeight: '700' },
});

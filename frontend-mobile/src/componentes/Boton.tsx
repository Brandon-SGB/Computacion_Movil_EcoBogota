import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colores, medidas } from '../estilos/colores';
import { IconoFlecha } from './Iconos';

interface PropiedadesBoton {
  texto: string;
  alPresionar: () => void;
  variante?: 'principal' | 'contorno';
  estaCargando?: boolean;
  deshabilitado?: boolean;
  // Flecha dibujada (no un carácter) al final del texto.
  conFlecha?: boolean;
}

// Botón principal (verde) o de contorno, con indicador de carga.
export const Boton = ({
  texto,
  alPresionar,
  variante = 'principal',
  estaCargando = false,
  deshabilitado = false,
  conFlecha = false,
}: PropiedadesBoton) => {
  const esContorno = variante === 'contorno';
  const inactivo = deshabilitado || estaCargando;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={texto}
      accessibilityState={{ disabled: inactivo, busy: estaCargando }}
      onPress={alPresionar}
      disabled={inactivo}
      style={({ pressed }) => [
        estilos.base,
        esContorno ? estilos.contorno : estilos.principal,
        (pressed || inactivo) && estilos.presionado,
      ]}>
      {estaCargando ? (
        <ActivityIndicator color={esContorno ? colores.verdePrincipal : colores.blanco} />
      ) : (
        <View style={estilos.fila}>
          <Text style={[estilos.texto, esContorno && estilos.textoContorno]}>
            {texto}
          </Text>
          {conFlecha ? <IconoFlecha color={esContorno ? colores.verdePrincipal : colores.blanco} tamano={11} /> : null}
        </View>
      )}
    </Pressable>
  );
};

const estilos = StyleSheet.create({
  base: {
    minHeight: medidas.alturaBoton,
    borderRadius: medidas.alturaBoton / 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    marginVertical: 6,
  },
  principal: { backgroundColor: colores.verdePrincipal },
  contorno: {
    backgroundColor: colores.blanco,
    borderWidth: 2,
    borderColor: colores.verdePrincipal,
  },
  presionado: { opacity: 0.7 },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  texto: { color: colores.blanco, fontSize: 17, fontWeight: '700', textAlign: 'center' },
  textoContorno: { color: colores.verdePrincipal },
});

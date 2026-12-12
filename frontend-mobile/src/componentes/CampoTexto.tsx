import React, { Ref, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputInstance, TextInputProps, View } from 'react-native';
import { colores } from '../estilos/colores';

interface PropiedadesCampo extends TextInputProps {
  etiqueta: string;
  esContrasena?: boolean;
  // Referencia al TextInput, por ejemplo para enfocarlo desde un botón.
  refEntrada?: Ref<TextInputInstance>;
  // Mensaje de error del campo: borde rojo y el texto debajo.
  error?: string;
}

// Campo de texto con etiqueta accesible, mensaje de error opcional y botón para mostrar
// u ocultar la contraseña.
export const CampoTexto = ({ etiqueta, esContrasena = false, refEntrada, error, ...propiedades }: PropiedadesCampo) => {
  const [contrasenaVisible, setContrasenaVisible] = useState(false);

  return (
    <>
      <View style={[estilos.contenedor, error ? estilos.contenedorError : null]}>
        <TextInput
          {...propiedades}
          ref={refEntrada}
          accessibilityLabel={etiqueta}
          accessibilityHint={error || propiedades.accessibilityHint}
          placeholder={etiqueta}
          placeholderTextColor={colores.grisTexto}
          secureTextEntry={esContrasena && !contrasenaVisible}
          style={estilos.entrada}
        />
        {esContrasena && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={contrasenaVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            onPress={() => setContrasenaVisible(!contrasenaVisible)}
            style={estilos.ojo}>
            <Text style={estilos.textoOjo}>{contrasenaVisible ? 'Ocultar' : 'Mostrar'}</Text>
          </Pressable>
        )}
      </View>
      {error ? (
        <Text style={estilos.error} accessibilityLiveRegion="polite">{error}</Text>
      ) : null}
    </>
  );
};

const estilos = StyleSheet.create({
  contenedor: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colores.blanco,
    borderWidth: 1,
    borderColor: '#CFD8DC',
    borderRadius: 12,
    marginVertical: 6,
  },
  contenedorError: { borderColor: colores.rojoError },
  error: { color: colores.rojoError, marginTop: -2, marginBottom: 4, marginLeft: 4 },
  entrada: { flex: 1, minHeight: 50, paddingHorizontal: 14, color: colores.grisOscuro, fontSize: 16 },
  ojo: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 14 },
  textoOjo: { color: colores.verdePrincipal, fontWeight: '700' },
});

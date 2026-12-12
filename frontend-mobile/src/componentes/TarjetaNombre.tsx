import React, { useState } from 'react';
import { Keyboard, StyleSheet, Text, View } from 'react-native';
import { colores, medidas, sombraSuave } from '../estilos/colores';
import { validarNombre } from '../utilidades/saludo';
import { Boton } from './Boton';
import { CampoTexto } from './CampoTexto';

interface PropiedadesTarjetaNombre {
  titulo: string;
  texto: string;
  valorInicial?: string;
  textoCancelar: string;
  alGuardar: (nombre: string) => Promise<void>;
  alCancelar: () => void;
}

// Campo simple para cambiar el nombre desde Perfil ("Cambiar mi nombre").
export const TarjetaNombre = ({
  titulo,
  texto,
  valorInicial = '',
  textoCancelar,
  alGuardar,
  alCancelar,
}: PropiedadesTarjetaNombre) => {
  const [nombre, setNombre] = useState(valorInicial);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const guardar = async (): Promise<void> => {
    const mensaje = validarNombre(nombre);
    if (mensaje) {
      setError(mensaje);
      return;
    }
    Keyboard.dismiss();
    setGuardando(true);
    try {
      await alGuardar(nombre.trim());
    } catch {
      setError('No se pudo guardar el nombre. Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <View style={estilos.tarjeta}>
      <Text style={estilos.titulo} accessibilityRole="header">{titulo}</Text>
      <Text style={estilos.texto}>{texto}</Text>
      <CampoTexto
        etiqueta="Tu nombre"
        value={nombre}
        onChangeText={valor => {
          setNombre(valor);
          setError('');
        }}
        autoCapitalize="words"
        autoComplete="name-given"
        textContentType="givenName"
        maxLength={40}
        returnKeyType="done"
        onSubmitEditing={guardar}
      />
      {error ? <Text style={estilos.error} accessibilityLiveRegion="polite">{error}</Text> : null}
      <Boton texto="Guardar" alPresionar={guardar} estaCargando={guardando} />
      <Boton
        texto={textoCancelar}
        variante="contorno"
        deshabilitado={guardando}
        alPresionar={() => {
          Keyboard.dismiss();
          alCancelar();
        }}
      />
    </View>
  );
};

const estilos = StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.blanco, borderRadius: medidas.radio, padding: 16, marginVertical: 8, ...sombraSuave,
  },
  titulo: { color: colores.verdePrincipal, fontSize: 18, fontWeight: '800' },
  texto: { color: colores.grisOscuro, marginTop: 4, marginBottom: 4 },
  error: { color: colores.rojoError, marginTop: 2 },
});

import React, { useRef, useState } from 'react';
import { Image, Keyboard, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInputInstance, View } from 'react-native';
import { Boton } from '../componentes/Boton';
import { CampoTexto } from '../componentes/CampoTexto';
import { FondoAmbiental } from '../componentes/FondoAmbiental';
import { useSesion } from '../contexto/SesionContexto';
import { colores } from '../estilos/colores';
import { PropiedadesPantalla } from '../navegacion/rutas';
import { obtenerMensajeError } from '../servicios/clienteApi';
import { validarLogin } from '../utilidades/validaciones';

const logo = require('../assets/logo/logo.png');

export const PantallaInicioSesion = ({ navigation }: PropiedadesPantalla<'InicioSesion'>) => {
  const { iniciarSesion, sesionExpirada } = useSesion();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [estaCargando, setEstaCargando] = useState(false);
  const [mensajeError, setMensajeError] = useState('');
  const campoContrasena = useRef<TextInputInstance>(null);

  // Valida los campos y consulta POST /auth/login. El 401 aquí significa credenciales incorrectas.
  // Se llama con el botón "Ingresar" o con la tecla "Listo" del teclado; el teclado se cierra al enviar.
  const ingresar = async (): Promise<void> => {
    if (estaCargando) {
      return;
    }
    Keyboard.dismiss();
    const errorValidacion = validarLogin(correo, contrasena);
    if (errorValidacion) {
      setMensajeError(errorValidacion);
      return;
    }
    try {
      setEstaCargando(true);
      setMensajeError('');
      await iniciarSesion(correo.trim(), contrasena);
    } catch (error) {
      const mensaje = obtenerMensajeError(error);
      setMensajeError(
        mensaje.startsWith('Tu sesión expiró') ? 'Correo o contraseña incorrectos.' : mensaje,
      );
      setEstaCargando(false);
    }
  };

  return (
    <FondoAmbiental>
      <KeyboardAvoidingView style={estilos.flex} behavior="height">
        <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
          <Image source={logo} style={estilos.logo} accessibilityLabel="Logo de EcoBogotá" />
          <Text style={estilos.titulo} accessibilityRole="header">Iniciar sesión</Text>
          <Text style={estilos.subtitulo}>Accede a tu cuenta y sigue reciclando por Bogotá.</Text>

          {sesionExpirada && (
            <Text style={estilos.aviso}>Tu sesión expiró. Inicia sesión de nuevo.</Text>
          )}

          <CampoTexto
            etiqueta="Correo electrónico"
            value={correo}
            onChangeText={setCorreo}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => campoContrasena.current?.focus()}
          />
          <CampoTexto
            etiqueta="Contraseña"
            refEntrada={campoContrasena}
            esContrasena
            value={contrasena}
            onChangeText={setContrasena}
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="done"
            onSubmitEditing={ingresar}
          />

          {mensajeError !== '' && (
            <Text style={estilos.error} accessibilityLiveRegion="assertive">{mensajeError}</Text>
          )}

          <Boton texto="Ingresar" alPresionar={ingresar} estaCargando={estaCargando} />

          <View style={estilos.separador}>
            <Text style={estilos.textoSeparador}>¿Aún no tienes una cuenta?</Text>
          </View>
          <Boton
            texto="Regístrate"
            variante="contorno"
            alPresionar={() => navigation.navigate('Registro')}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </FondoAmbiental>
  );
};

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  contenido: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logo: { width: 150, height: 147, alignSelf: 'center', resizeMode: 'contain' },
  titulo: { color: colores.verdePrincipal, fontSize: 30, fontWeight: '800', textAlign: 'center', marginTop: 12 },
  subtitulo: { color: colores.marron, fontSize: 16, textAlign: 'center', marginBottom: 20 },
  aviso: { color: colores.azul, textAlign: 'center', marginBottom: 8, fontWeight: '600' },
  error: { color: colores.rojoError, textAlign: 'center', marginVertical: 6 },
  separador: { alignItems: 'center', marginVertical: 14 },
  textoSeparador: { color: colores.grisOscuro },
});

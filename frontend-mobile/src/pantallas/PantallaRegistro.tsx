import React, { useRef, useState } from 'react';
import { Alert, Keyboard, ScrollView, StyleSheet, Text, TextInputInstance } from 'react-native';
import { Boton } from '../componentes/Boton';
import { CampoTexto } from '../componentes/CampoTexto';
import { colores } from '../estilos/colores';
import { PropiedadesPantalla } from '../navegacion/rutas';
import { registrarUsuario } from '../servicios/autenticacionServicio';
import { obtenerMensajeError } from '../servicios/clienteApi';
import { ErroresRegistro, validarCamposRegistro } from '../utilidades/validaciones';

type Campo = keyof ErroresRegistro;

// Registro de ciudadano. El nombre es obligatorio: es el que se usa en "¡Hola, <nombre>!"
// (el backend lo guarda y la app lo guarda también en el teléfono, ligado al correo).
export const PantallaRegistro = ({ navigation }: PropiedadesPantalla<'Registro'>) => {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [errores, setErrores] = useState<ErroresRegistro>({});
  const [estaCargando, setEstaCargando] = useState(false);
  const [mensajeError, setMensajeError] = useState('');
  const campoApellido = useRef<TextInputInstance>(null);
  const campoCorreo = useRef<TextInputInstance>(null);
  const campoContrasena = useRef<TextInputInstance>(null);

  // Al escribir en un campo se quita su error.
  const cambiar = (campo: Campo, asignar: (valor: string) => void) => (valor: string) => {
    asignar(valor);
    if (errores[campo]) {
      setErrores(anteriores => ({ ...anteriores, [campo]: undefined }));
    }
  };

  // Envía POST /auth/registro; solo se confirma si el servidor responde con éxito.
  const registrar = async (): Promise<void> => {
    const encontrados = validarCamposRegistro(nombre, apellido, correo, contrasena);
    setErrores(encontrados);
    if (Object.values(encontrados).some(Boolean)) {
      setMensajeError('');
      return;
    }
    Keyboard.dismiss();
    try {
      setEstaCargando(true);
      setMensajeError('');
      await registrarUsuario({ nombre: nombre.trim(), apellido: apellido.trim(), correo: correo.trim(), contrasena });
      Alert.alert('Cuenta creada', 'Ya puedes iniciar sesión.');
      navigation.goBack();
    } catch (error) {
      setMensajeError(obtenerMensajeError(error));
    } finally {
      setEstaCargando(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
      <Text style={estilos.titulo} accessibilityRole="header">Crea tu cuenta de ciudadano</Text>
      <Text style={estilos.ayuda}>Usaremos tu nombre para saludarte en la app.</Text>
      <CampoTexto
        etiqueta="Nombre"
        value={nombre}
        onChangeText={cambiar('nombre', setNombre)}
        error={errores.nombre}
        autoCapitalize="words"
        autoComplete="name-given"
        textContentType="givenName"
        maxLength={40}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => campoApellido.current?.focus()}
      />
      <CampoTexto
        etiqueta="Apellido"
        refEntrada={campoApellido}
        value={apellido}
        onChangeText={cambiar('apellido', setApellido)}
        error={errores.apellido}
        autoCapitalize="words"
        autoComplete="name-family"
        textContentType="familyName"
        maxLength={40}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => campoCorreo.current?.focus()}
      />
      <CampoTexto
        etiqueta="Correo electrónico"
        refEntrada={campoCorreo}
        value={correo}
        onChangeText={cambiar('correo', setCorreo)}
        error={errores.correo}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => campoContrasena.current?.focus()}
      />
      <CampoTexto
        etiqueta="Contraseña (mínimo 8 caracteres)"
        refEntrada={campoContrasena}
        esContrasena
        value={contrasena}
        onChangeText={cambiar('contrasena', setContrasena)}
        error={errores.contrasena}
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        onSubmitEditing={registrar}
      />
      {mensajeError !== '' && (
        <Text style={estilos.error} accessibilityLiveRegion="assertive">{mensajeError}</Text>
      )}
      <Boton texto="Registrarme" alPresionar={registrar} estaCargando={estaCargando} />
    </ScrollView>
  );
};

const estilos = StyleSheet.create({
  contenido: { flexGrow: 1, padding: 24, backgroundColor: colores.grisClaro },
  titulo: { color: colores.verdePrincipal, fontSize: 22, fontWeight: '800', marginBottom: 4 },
  ayuda: { color: colores.grisOscuro, marginBottom: 8 },
  error: { color: colores.rojoError, textAlign: 'center', marginVertical: 6 },
});

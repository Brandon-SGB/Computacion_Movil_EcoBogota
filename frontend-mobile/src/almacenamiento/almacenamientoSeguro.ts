import * as Keychain from 'react-native-keychain';
import { Sesion } from '../modelos/modelos';

// Nombre del espacio cifrado donde se guarda la sesión (Android Keystore).
const SERVICIO_SESION = 'ecobogota.sesion';

// Guarda el token y los datos mínimos de la sesión de forma cifrada.
// La contraseña nunca se guarda.
export const guardarSesion = async (sesion: Sesion): Promise<void> => {
  await Keychain.setGenericPassword(sesion.correo, JSON.stringify(sesion), {
    service: SERVICIO_SESION,
  });
};

// Lee la sesión guardada; devuelve null si no hay una o si está dañada.
export const leerSesion = async (): Promise<Sesion | null> => {
  try {
    const credenciales = await Keychain.getGenericPassword({
      service: SERVICIO_SESION,
    });
    if (!credenciales) {
      return null;
    }
    return JSON.parse(credenciales.password) as Sesion;
  } catch {
    return null;
  }
};

// Borra la sesión del almacenamiento seguro (cierre de sesión o 401).
export const borrarSesion = async (): Promise<void> => {
  await Keychain.resetGenericPassword({ service: SERVICIO_SESION });
};

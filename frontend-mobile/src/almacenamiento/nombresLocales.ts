import * as Keychain from 'react-native-keychain';

// El backend guarda el nombre al registrarse, pero no se lo devuelve al ciudadano: el login solo
// trae el token y la consulta de usuarios (/conuse) es solo para el administrador. Por eso el
// nombre escrito en el registro se guarda también en el teléfono, ligado al correo.
// - Se guarda aparte de la sesión: no se borra al cerrar sesión, al vencer el token ni al cerrar la app.
// - Se borra si se desinstala la app o se borran sus datos (la app no hace copias de seguridad).
//   En ese caso el saludo usa la parte del correo y el nombre se puede escribir en Perfil.
const SERVICIO_NOMBRES = 'ecobogota.nombres';

type Nombres = Record<string, string>;

const claveCorreo = (correo: string): string => correo.trim().toLowerCase();

const leerTodos = async (): Promise<Nombres> => {
  try {
    const credenciales = await Keychain.getGenericPassword({ service: SERVICIO_NOMBRES });
    if (!credenciales) {
      return {};
    }
    const datos = JSON.parse(credenciales.password);
    if (!datos || typeof datos !== 'object') {
      return {};
    }
    // Formato de la versión anterior: { nombres: { correo: nombre }, omitidos: [...] }.
    if ('nombres' in datos) {
      return typeof datos.nombres === 'object' && datos.nombres ? datos.nombres : {};
    }
    // Formato actual: { correo: nombre }.
    return datos as Nombres;
  } catch {
    return {};
  }
};

// Guarda el nombre de una cuenta; un fallo no impide registrarse ni iniciar sesión.
export const guardarNombreLocal = async (correo: string, nombre: string): Promise<void> => {
  const limpio = nombre.trim();
  if (!correo.trim() || !limpio) {
    return;
  }
  try {
    const nombres = await leerTodos();
    nombres[claveCorreo(correo)] = limpio;
    await Keychain.setGenericPassword('nombres', JSON.stringify(nombres), { service: SERVICIO_NOMBRES });
  } catch {
    // Sin nombre guardado el saludo usa la parte del correo.
  }
};

// Nombre guardado para un correo, o undefined si no hay.
export const leerNombreLocal = async (correo: string): Promise<string | undefined> => {
  const nombres = await leerTodos();
  const nombre = nombres[claveCorreo(correo)];
  return typeof nombre === 'string' && nombre.trim() ? nombre.trim() : undefined;
};

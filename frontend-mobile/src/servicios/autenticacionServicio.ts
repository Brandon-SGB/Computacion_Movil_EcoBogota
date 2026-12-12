import axios from 'axios';
import { api } from './clienteApi';
import { guardarNombreLocal, leerNombreLocal } from '../almacenamiento/nombresLocales';
import {
  PeticionLogin,
  PeticionRegistro,
  RespuestaLogin,
  Rol,
  Sesion,
} from '../modelos/modelos';

// Determina el rol con la regla acordada en la integración P7:
// GET /conuse/correo/{correo} es solo ADMIN, así que 200 = ADMIN y 403 = CIUDADANO.
// Con 200 la respuesta trae además el nombre del administrador.
const consultarRol = async (
  correo: string,
  token: string,
): Promise<{ rol: Rol; nombre?: string }> => {
  try {
    const respuesta = await api.get<{ nombre?: string | null }>(
      `/conuse/correo/${encodeURIComponent(correo)}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    return { rol: 'ADMIN', nombre: respuesta.data?.nombre ?? undefined };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 403) {
      return { rol: 'CIUDADANO' };
    }
    throw error;
  }
};

// Inicia sesión contra POST /auth/login y arma la sesión con el rol real.
export const iniciarSesion = async (
  correo: string,
  contrasena: string,
): Promise<Sesion> => {
  const cuerpo: PeticionLogin = { correo, password: contrasena };
  const respuesta = await api.post<RespuestaLogin>('/auth/login', cuerpo);
  const { token, rol, nombre } = respuesta.data;

  // Si el backend ya envía el rol (cambio 1 propuesto) se usa; si no, se consulta.
  // La consulta del rol y la lectura del nombre guardado en el teléfono van en paralelo.
  const [consulta, nombreLocal] = await Promise.all([
    rol === 'ADMIN' || rol === 'CIUDADANO'
      ? Promise.resolve({ rol: rol as Rol, nombre: undefined })
      : consultarRol(correo, token),
    leerNombreLocal(correo),
  ]);

  // Nombre: el del backend si llega (hoy solo para el administrador) y se guarda en el teléfono;
  // si no, el escrito en el registro y guardado en el teléfono (o el cambiado en Perfil).
  const nombreBackend = nombre?.trim() || consulta.nombre?.trim();
  if (nombreBackend) {
    await guardarNombreLocal(correo, nombreBackend);
  }
  const nombreSesion = nombreBackend || nombreLocal;

  return { token, correo, rol: consulta.rol, nombre: nombreSesion };
};

// Registra un ciudadano con POST /auth/registro (el backend guarda el nombre) y lo guarda también
// en el teléfono ligado al correo, porque el backend no se lo devuelve al ciudadano.
export const registrarUsuario = async (
  datos: PeticionRegistro,
): Promise<void> => {
  await api.post('/auth/registro', datos);
  await guardarNombreLocal(datos.correo, datos.nombre);
};

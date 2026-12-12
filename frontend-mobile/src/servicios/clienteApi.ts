import axios, { AxiosError } from 'axios';
import { TIEMPO_ESPERA_MS, URL_BASE_API } from '../configuracion/api';

// Cliente Axios único para toda la aplicación.
export const api = axios.create({
  baseURL: URL_BASE_API,
  timeout: TIEMPO_ESPERA_MS,
  headers: { 'Content-Type': 'application/json' },
});

// Token vigente en memoria; lo actualiza el contexto de sesión.
let tokenActual: string | null = null;

// Función que el contexto registra para cerrar la sesión ante un 401.
let alExpirarSesion: (() => void) | null = null;

export const establecerToken = (token: string | null): void => {
  tokenActual = token;
};

// Token vigente, para peticiones que no pasan por Axios (por ejemplo, ver la foto de un reporte).
export const obtenerToken = (): string | null => tokenActual;

export const registrarAlExpirarSesion = (accion: () => void): void => {
  alExpirarSesion = accion;
};

// Añade el encabezado Authorization: Bearer a cada petición protegida.
api.interceptors.request.use(configuracion => {
  if (tokenActual) {
    configuracion.headers.Authorization = `Bearer ${tokenActual}`;
  }
  return configuracion;
});

// Un 401 con token significa sesión vencida o inválida: se cierra la sesión.
api.interceptors.response.use(
  respuesta => respuesta,
  (error: AxiosError) => {
    if (error.response?.status === 401 && tokenActual && alExpirarSesion) {
      alExpirarSesion();
    }
    return Promise.reject(error);
  },
);

// Verdadero si el error es de red: el servidor no respondió (sin Wi-Fi, servidor apagado, tiempo agotado).
export const esErrorDeConexion = (error: unknown): boolean =>
  axios.isAxiosError(error) && !error.response;

// El backend responde los errores como { status, error, mensaje, ruta }; se usa "mensaje" si viene.
const mensajeDelServidor = (datos: unknown): string | null => {
  if (typeof datos === 'object' && datos !== null && 'mensaje' in datos) {
    const { mensaje } = datos as { mensaje: unknown };
    return typeof mensaje === 'string' && mensaje.trim() ? mensaje : null;
  }
  return null;
};

// Convierte cualquier error de Axios en un mensaje claro para el usuario.
export const obtenerMensajeError = (error: unknown): string => {
  if (!axios.isAxiosError(error)) {
    return 'Ocurrió un error inesperado.';
  }
  if (!error.response) {
    return 'No hay conexión con el servidor. Revisa tu red e inténtalo de nuevo.';
  }
  const detalle = mensajeDelServidor(error.response.data);
  switch (error.response.status) {
    case 400:
      return detalle ?? 'Los datos enviados no son válidos.';
    case 401:
      return 'Tu sesión expiró. Inicia sesión de nuevo.';
    case 403:
      return 'Acceso denegado: no tienes permisos para esta acción.';
    case 404:
      return detalle ?? 'El servicio solicitado no está disponible en el servidor.';
    case 409:
      return detalle ?? 'El registro ya existe.';
    default:
      return error.response.status >= 500
        ? 'El servidor no está disponible en este momento.'
        : 'No se pudo completar la operación.';
  }
};

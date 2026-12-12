// Validaciones de formularios compartidas por las pantallas.
import { validarNombre } from './saludo';

const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const esCorreoValido = (correo: string): boolean =>
  PATRON_CORREO.test(correo.trim());

// Devuelve el mensaje del primer error del login, o '' si todo está bien.
export const validarLogin = (correo: string, contrasena: string): string => {
  if (!correo.trim() || !contrasena) {
    return 'Escribe tu correo y tu contraseña.';
  }
  if (!esCorreoValido(correo)) {
    return 'El correo no tiene un formato válido.';
  }
  return '';
};

export interface ErroresRegistro {
  nombre?: string;
  apellido?: string;
  correo?: string;
  contrasena?: string;
}

// Error de cada campo del registro (vacío = sin errores). El nombre es obligatorio y solo letras:
// es el que se usa en "¡Hola, <nombre>!". La contraseña mínima de 8 caracteres coincide con el backend.
export const validarCamposRegistro = (
  nombre: string,
  apellido: string,
  correo: string,
  contrasena: string,
): ErroresRegistro => {
  const errores: ErroresRegistro = {};
  const errorNombre = validarNombre(nombre);
  if (errorNombre) {
    errores.nombre = errorNombre;
  }
  if (!apellido.trim()) {
    errores.apellido = 'Escribe tu apellido.';
  }
  if (!correo.trim()) {
    errores.correo = 'Escribe tu correo.';
  } else if (!esCorreoValido(correo)) {
    errores.correo = 'El correo no tiene un formato válido.';
  }
  if (!contrasena) {
    errores.contrasena = 'Escribe una contraseña.';
  } else if (contrasena.length < 8) {
    errores.contrasena = 'La contraseña debe tener al menos 8 caracteres.';
  }
  return errores;
};

// Mensaje del primer error del registro, o '' si todo está bien.
export const validarRegistro = (
  nombre: string,
  apellido: string,
  correo: string,
  contrasena: string,
): string => {
  const errores = validarCamposRegistro(nombre, apellido, correo, contrasena);
  return errores.nombre ?? errores.apellido ?? errores.correo ?? errores.contrasena ?? '';
};

// Reglas del reporte, iguales a las del backend (ReporteService): tipo de problema, título,
// descripción y ubicación obligatorios; título y ubicación de máximo 255 caracteres.
// La ubicación puede ser la dirección escrita o las coordenadas del GPS o del mapa.
export const validarReporte = (
  tipoProblemaId: number | null,
  titulo: string,
  descripcion: string,
  ubicacion: string,
  tieneCoordenadas: boolean,
): string => {
  if (tipoProblemaId === null) {
    return 'Selecciona el tipo de problema.';
  }
  if (!titulo.trim()) {
    return 'Escribe un título para el reporte.';
  }
  if (titulo.trim().length > 255) {
    return 'El título no puede superar 255 caracteres.';
  }
  if (!descripcion.trim()) {
    return 'Describe el problema.';
  }
  if (!ubicacion.trim() && !tieneCoordenadas) {
    return 'Escribe la dirección o usa el GPS o el mapa.';
  }
  if (ubicacion.trim().length > 255) {
    return 'La dirección no puede superar 255 caracteres.';
  }
  return '';
};

// Reglas de la solicitud, iguales a las del backend (SolicitudesRecoleccionService):
// residuo obligatorio, cantidad mayor que cero con máximo dos decimales y dirección obligatoria.
export const validarSolicitud = (
  residuoId: number | null,
  cantidad: number,
  direccion: string,
): string => {
  if (residuoId === null) {
    return 'Selecciona el tipo de residuo.';
  }
  if (Number.isNaN(cantidad) || cantidad <= 0) {
    return 'La cantidad debe ser mayor que cero.';
  }
  if (Math.abs(Math.round(cantidad * 100) - cantidad * 100) > 1e-9) {
    return 'La cantidad admite máximo dos decimales.';
  }
  if (!direccion.trim()) {
    return 'Escribe la dirección de recolección.';
  }
  if (direccion.trim().length > 255) {
    return 'La dirección no puede superar 255 caracteres.';
  }
  return '';
};

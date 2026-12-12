// Estados de reportes y solicitudes y los cambios permitidos desde cada uno.
//
// Los valores son los que acepta el backend (ReporteService y SolicitudesRecoleccionService):
//   Reportes:    PENDIENTE, EN_PROCESO, RESUELTO, CANCELADO
//   Solicitudes: PENDIENTE, EN_PROCESO, COMPLETADA, CANCELADO
// El backend acepta cualquier estado válido, así que el orden lo aplica la app,
// igual que la clase TransicionesEstado de la app Java:
//   PENDIENTE -> EN_PROCESO o CANCELADO
//   EN_PROCESO -> RESUELTO/COMPLETADA o CANCELADO
//   RESUELTO, COMPLETADA y CANCELADO son estados finales.

export const PENDIENTE = 'PENDIENTE';
export const EN_PROCESO = 'EN_PROCESO';
export const RESUELTO = 'RESUELTO';
export const COMPLETADA = 'COMPLETADA';
export const CANCELADO = 'CANCELADO';

export const ESTADOS_REPORTE = [PENDIENTE, EN_PROCESO, RESUELTO, CANCELADO];
export const ESTADOS_SOLICITUD = [PENDIENTE, EN_PROCESO, COMPLETADA, CANCELADO];

// Estados a los que el administrador puede llevar un reporte; vacío si el estado es final.
export const siguientesEstadosReporte = (estadoActual?: string | null): string[] => {
  if (estadoActual === PENDIENTE) {
    return [EN_PROCESO, CANCELADO];
  }
  if (estadoActual === EN_PROCESO) {
    return [RESUELTO, CANCELADO];
  }
  return [];
};

// Estados a los que el administrador puede llevar una solicitud; vacío si el estado es final.
export const siguientesEstadosSolicitud = (estadoActual?: string | null): string[] => {
  if (estadoActual === PENDIENTE) {
    return [EN_PROCESO, CANCELADO];
  }
  if (estadoActual === EN_PROCESO) {
    return [COMPLETADA, CANCELADO];
  }
  return [];
};

// El ciudadano solo puede editar o eliminar mientras el registro está PENDIENTE
// (el backend responde 409 en cualquier otro estado).
export const esEditable = (estado?: string | null): boolean => estado === PENDIENTE;

// Texto amigable: "EN_PROCESO" se muestra como "En proceso".
export const etiquetaEstado = (estado?: string | null): string => {
  if (!estado) {
    return 'Sin estado';
  }
  const texto = estado.replace(/_/g, ' ').toLowerCase();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

// Color de la etiqueta de cada estado.
export const colorEstado = (estado?: string | null): string => {
  switch (estado) {
    case PENDIENTE:
      return '#F9A825';
    case EN_PROCESO:
      return '#1976D2';
    case RESUELTO:
    case COMPLETADA:
      return '#2E7D32';
    case CANCELADO:
      return '#757575';
    default:
      return '#546E7A';
  }
};

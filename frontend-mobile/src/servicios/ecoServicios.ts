import { api } from './clienteApi';
import { URL_BASE_API } from '../configuracion/api';
import {
  Categoria,
  PeticionReporte,
  PeticionSolicitud,
  PuntoReciclaje,
  Recompensa,
  Reporte,
  Residuo,
  Solicitud,
} from '../modelos/modelos';

// Las rutas respetan las mayúsculas del backend: /Api para reportes y /api para solicitudes.
// El backend hace eliminación lógica (activo = 0) y sigue devolviendo esos registros en las listas,
// por eso aquí se filtran los inactivos.
const soloActivos = <T extends { activo?: number }>(lista: T[]): T[] =>
  lista.filter(elemento => elemento.activo !== 0);

// ---------------------------------------------------------------- Catálogos

// Catálogo de residuos con su categoría (clasificación).
export const obtenerResiduos = async (): Promise<Residuo[]> => {
  const respuesta = await api.get<Residuo[]>('/conres/residuo');
  return respuesta.data;
};

// Categorías de residuos.
export const obtenerCategorias = async (): Promise<Categoria[]> => {
  const respuesta = await api.get<Categoria[]>('/concat/categoria');
  return respuesta.data;
};

// Puntos de reciclaje registrados.
export const obtenerPuntosReciclaje = async (): Promise<PuntoReciclaje[]> => {
  const respuesta = await api.get<PuntoReciclaje[]>('/conpre/puntosreciclaje');
  return respuesta.data;
};

// Recompensas disponibles: GET /conrec/recompensas.
export const obtenerRecompensas = async (): Promise<Recompensa[]> => {
  const respuesta = await api.get<Recompensa[]>('/conrec/recompensas');
  return respuesta.data;
};

// ---------------------------------------------------------------- Reportes

// Ciudadano: recibe sus reportes. Administrador: recibe todos.
export const obtenerReportes = async (): Promise<Reporte[]> => {
  const respuesta = await api.get<Reporte[]>('/Api/Reporte');
  return soloActivos(respuesta.data);
};

// Un reporte por id (solo el dueño o el administrador).
export const obtenerReporte = async (id: number): Promise<Reporte> => {
  const respuesta = await api.get<Reporte>(`/Api/${id}`);
  return respuesta.data;
};

// Crea un reporte. El servidor asigna el dueño (por el token), el estado PENDIENTE y las fechas.
export const crearReporte = async (reporte: PeticionReporte): Promise<Reporte> => {
  const respuesta = await api.post<Reporte>('/Api', reporte);
  return respuesta.data;
};

// Edita un reporte. El ciudadano solo puede hacerlo si es suyo y está PENDIENTE (si no, 403 o 409).
// El administrador también usa esta ruta para cambiar el estado.
export const actualizarReporte = async (id: number, reporte: PeticionReporte): Promise<Reporte> => {
  const respuesta = await api.put<Reporte>(`/Api/${id}`, reporte);
  return respuesta.data;
};

// Elimina (lógicamente) un reporte.
export const eliminarReporte = async (id: number): Promise<void> => {
  await api.delete(`/Api/${id}`);
};

// Foto lista para subir: la ruta local que entrega la cámara o la galería.
export interface FotoLocal {
  uri: string;
  tipo: string;
  nombre: string;
}

// Sube la foto con multipart/form-data en el campo "foto" (el backend acepta JPEG o PNG de hasta 5 MB).
export const subirFotoReporte = async (id: number, foto: FotoLocal): Promise<Reporte> => {
  const formulario = new FormData();
  // En React Native un archivo de FormData se describe con uri, type y name.
  formulario.append('foto', { uri: foto.uri, type: foto.tipo, name: foto.nombre } as unknown as Blob);
  const respuesta = await api.post<Reporte>(`/Api/${id}/foto`, formulario, {
    headers: { 'Content-Type': 'multipart/form-data' },
    // Se envía el FormData tal cual para que React Native arme el cuerpo multipart.
    transformRequest: datos => datos,
    timeout: 60000,
  });
  return respuesta.data;
};

// Dirección de la foto de un reporte. imagenUrl ya trae "Api/{id}/foto?f=<archivo>", y ese nombre
// cambia con cada foto nueva, así que la imagen no se queda en una versión vieja.
export const urlFotoReporte = (reporte: Reporte): string | null =>
  reporte.imagenUrl ? `${URL_BASE_API}/${reporte.imagenUrl}` : null;

// Arma el cuerpo de PUT /Api/{id} a partir de un reporte existente (para cambiar solo el estado).
export const reporteAPeticion = (reporte: Reporte, estado?: string): PeticionReporte => ({
  titulo: reporte.titulo,
  descripcion: reporte.descripcion,
  ubicacion: reporte.ubicacion,
  latitud: reporte.latitud ?? null,
  longitud: reporte.longitud ?? null,
  tiposProblema: { id: reporte.tipoProblemaId ?? 0 },
  residuo: reporte.residuoId ? { id: reporte.residuoId } : null,
  puntosReciclaje: reporte.puntoReciclajeId ? { id: reporte.puntoReciclajeId } : null,
  estado: estado ?? reporte.estado,
});

// ---------------------------------------------------------------- Solicitudes de recolección

// Ciudadano: recibe sus solicitudes. Administrador: recibe todas.
export const obtenerSolicitudes = async (): Promise<Solicitud[]> => {
  const respuesta = await api.get<Solicitud[]>('/api/solicitudesrecoleccion');
  return soloActivos(respuesta.data);
};

// Una solicitud por id (solo el dueño o el administrador).
export const obtenerSolicitud = async (id: number): Promise<Solicitud> => {
  const respuesta = await api.get<Solicitud>(`/api/${id}`);
  return respuesta.data;
};

// Crea una solicitud de recolección y devuelve la que guardó el servidor.
export const enviarSolicitud = async (solicitud: PeticionSolicitud): Promise<Solicitud> => {
  const respuesta = await api.post<Solicitud>('/api', solicitud);
  return respuesta.data;
};

// Edita una solicitud (dueño en PENDIENTE) o cambia su estado (administrador).
export const actualizarSolicitud = async (id: number, solicitud: PeticionSolicitud): Promise<Solicitud> => {
  const respuesta = await api.put<Solicitud>(`/api/${id}`, solicitud);
  return respuesta.data;
};

// Elimina (lógicamente) una solicitud.
export const eliminarSolicitud = async (id: number): Promise<void> => {
  await api.delete(`/api/${id}`);
};

// Arma el cuerpo de PUT /api/{id} a partir de una solicitud existente (para cambiar solo el estado).
export const solicitudAPeticion = (solicitud: Solicitud, estado?: string): PeticionSolicitud => ({
  cantidad: solicitud.cantidad,
  unidad: solicitud.unidad,
  direccion: solicitud.direccion,
  observaciones: solicitud.observaciones ?? '',
  residuo: { id: solicitud.residuoId ?? 0 },
  fechaPreferida: solicitud.fechaPreferida ?? null,
  estado: estado ?? solicitud.estado,
});

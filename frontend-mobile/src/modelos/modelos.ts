// Modelos que reflejan el contrato JSON del backend (verificado contra los DTO de Spring Boot).
// Los nombres de los campos no se traducen porque deben coincidir con el servidor.

// Cuerpo de POST /auth/login.
export interface PeticionLogin {
  correo: string;
  password: string;
}

// Respuesta de POST /auth/login: { token, tipo: "Bearer" }.
// rol y nombre son opcionales por si el backend los agrega más adelante.
export interface RespuestaLogin {
  token: string;
  tipo?: string;
  rol?: string;
  nombre?: string;
}

// Cuerpo de POST /auth/registro.
export interface PeticionRegistro {
  nombre: string;
  apellido: string;
  correo: string;
  contrasena: string;
}

export type Rol = 'ADMIN' | 'CIUDADANO';

// Datos de la sesión que se guardan cifrados en el teléfono (nunca la contraseña).
export interface Sesion {
  token: string;
  correo: string;
  rol: Rol;
  nombre?: string;
}

// Referencia a otra entidad por su id, como la espera el backend: { "id": 3 }.
export interface ReferenciaId {
  id: number;
}

// GET /concat/categoria (CategoriaResponse).
export interface Categoria {
  id: number;
  activo?: number;
  nombre: string;
  descripcion?: string | null;
  tipo?: string | null;
}

// GET /conres/residuo (ResiduoResponse).
export interface Residuo {
  id: number;
  activo?: number;
  nombre: string;
  descripcion?: string | null;
  imagenUrl?: string | null;
  categoriasResiduo?: Categoria | null;
}

// GET /conpre/puntosreciclaje (PuntoReciclajeResponse).
export interface PuntoReciclaje {
  id: number;
  activo?: number;
  nombre: string;
  direccion?: string | null;
  localidad?: string | null;
  horario?: string | null;
  materiales?: string | null;
  latitud?: number | null;
  longitud?: number | null;
}

// GET /conrec/recompensas (RecompensaResponse).
export interface Recompensa {
  id: number;
  activo?: number;
  nombre: string;
  descripcion?: string | null;
  imagenUrl?: string | null;
  puntosRequeridos: number;
  stock: number;
}

// Tipo de problema de un reporte (catálogo local, ver src/datos/tiposProblema.ts).
export interface TipoProblema {
  id: number;
  nombre: string;
}

// GET /Api/Reporte y GET /Api/{id} (ReporteResponse).
export interface Reporte {
  id: number;
  activo?: number;
  titulo: string;
  descripcion: string;
  estado: string;
  ubicacion: string;
  latitud?: number | null;
  longitud?: number | null;
  imagenUrl?: string | null;
  fechaReporte?: string | null;
  fechaActualizacion?: string | null;
  usuarioId?: number | null;
  residuoId?: number | null;
  tipoProblemaId?: number | null;
  puntoReciclajeId?: number | null;
}

// Cuerpo de POST /Api (crear) y PUT /Api/{id} (editar o cambiar estado).
// El estado solo lo tiene en cuenta el servidor cuando quien edita es ADMIN.
export interface PeticionReporte {
  titulo: string;
  descripcion: string;
  ubicacion: string;
  latitud: number | null;
  longitud: number | null;
  tiposProblema: ReferenciaId;
  residuo?: ReferenciaId | null;
  puntosReciclaje?: ReferenciaId | null;
  estado?: string;
}

// GET /api/solicitudesrecoleccion y GET /api/{id} (SolicitudRecoleccionResponse).
export interface Solicitud {
  id: number;
  activo?: number;
  cantidad: number;
  unidad: string;
  direccion: string;
  observaciones?: string | null;
  estado: string;
  fechaPreferida?: string | null;
  fechaSolicitud?: string | null;
  fechaActualizacion?: string | null;
  usuarioId?: number | null;
  residuoId?: number | null;
}

// Cuerpo de POST /api (crear) y PUT /api/{id} (editar o cambiar estado).
export interface PeticionSolicitud {
  cantidad: number;
  unidad: string;
  direccion: string;
  observaciones: string;
  residuo: ReferenciaId;
  fechaPreferida?: string | null;
  estado?: string;
}

// Coordenadas elegidas con el GPS o en el mapa.
export interface Coordenadas {
  latitud: number;
  longitud: number;
}

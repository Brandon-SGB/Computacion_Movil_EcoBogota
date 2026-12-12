import { IdCaneca } from '../datos/guiaResiduos';
import { guardarEnCache, leerDeCache } from './cacheLocal';

// Últimas clasificaciones del usuario (por foto, por texto o elegidas de la lista), guardadas en la
// misma caché SQLite de la app (tabla cache_listas, clave "clasificaciones").
// Se ven sin conexión y se borran al cerrar sesión junto con el resto de la caché del usuario.
// No se guarda la foto, solo el resultado.

export interface ClasificacionGuardada {
  nombre: string;
  caneca: IdCaneca;
  origen: 'foto' | 'lista' | 'texto';
  // Confianza del reconocimiento (solo para fotos).
  confianza?: number;
  fecha: number;
}

const CLAVE = 'clasificaciones';
export const MAXIMO_HISTORIAL = 10;

// Agrega una clasificación al inicio de la lista, sin repetir el mismo residuo seguido.
export const agregarAlHistorial = (
  historial: ClasificacionGuardada[],
  nueva: ClasificacionGuardada,
): ClasificacionGuardada[] => {
  const sinRepetir = historial.filter(item => item.nombre !== nueva.nombre);
  return [nueva, ...sinRepetir].slice(0, MAXIMO_HISTORIAL);
};

export const leerHistorial = async (ambito: string): Promise<ClasificacionGuardada[]> =>
  (await leerDeCache<ClasificacionGuardada>(ambito, CLAVE))?.datos ?? [];

export const guardarHistorial = async (ambito: string, historial: ClasificacionGuardada[]): Promise<void> =>
  guardarEnCache(ambito, CLAVE, historial);

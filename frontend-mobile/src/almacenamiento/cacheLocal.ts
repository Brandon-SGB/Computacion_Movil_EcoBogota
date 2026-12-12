import { DB, open } from '@op-engineering/op-sqlite';

// Caché local con SQLite (op-sqlite), equivalente a la caché SQLite de la app Java.
// Guarda la última respuesta de cada lista (residuos, puntos, reportes...) para mostrarla
// cuando no hay conexión. La fuente oficial sigue siendo el servidor: la caché solo se lee
// si la petición falla por falta de red.
//
// Tabla única:
//   cache_listas(ambito, clave, datos, fecha)
// - ambito: correo del usuario, para que un usuario nunca vea la caché de otro.
// - clave:  nombre de la lista ("reportes", "puntos"...).
// - datos:  la lista en formato JSON.
// - fecha:  momento en que se guardó (milisegundos).

export interface DatosEnCache<T> {
  datos: T[];
  fecha: number;
}

let baseDatos: DB | null = null;

// Abre la base de datos la primera vez y crea la tabla si no existe.
const obtenerBaseDatos = async (): Promise<DB> => {
  if (!baseDatos) {
    baseDatos = open({ name: 'ecobogota_cache.sqlite' });
    await baseDatos.execute(
      `CREATE TABLE IF NOT EXISTS cache_listas (
        ambito TEXT NOT NULL,
        clave TEXT NOT NULL,
        datos TEXT NOT NULL,
        fecha INTEGER NOT NULL,
        PRIMARY KEY (ambito, clave)
      )`,
    );
  }
  return baseDatos;
};

// Guarda (o reemplaza) una lista en la caché del usuario.
export const guardarEnCache = async <T,>(ambito: string, clave: string, datos: T[]): Promise<void> => {
  try {
    const db = await obtenerBaseDatos();
    await db.execute(
      'INSERT OR REPLACE INTO cache_listas (ambito, clave, datos, fecha) VALUES (?, ?, ?, ?)',
      [ambito, clave, JSON.stringify(datos), Date.now()],
    );
  } catch {
    // Si la caché falla, la app sigue funcionando con los datos del servidor.
  }
};

// Lee una lista guardada; devuelve null si no hay nada o si el dato está dañado.
export const leerDeCache = async <T,>(ambito: string, clave: string): Promise<DatosEnCache<T> | null> => {
  try {
    const db = await obtenerBaseDatos();
    const resultado = await db.execute(
      'SELECT datos, fecha FROM cache_listas WHERE ambito = ? AND clave = ?',
      [ambito, clave],
    );
    const fila = resultado.rows[0];
    if (!fila || typeof fila.datos !== 'string') {
      return null;
    }
    return { datos: JSON.parse(fila.datos) as T[], fecha: Number(fila.fecha) };
  } catch {
    return null;
  }
};

// Borra toda la caché de un usuario (al cerrar sesión), para no dejar sus datos en el teléfono.
export const borrarCacheUsuario = async (ambito: string): Promise<void> => {
  try {
    const db = await obtenerBaseDatos();
    await db.execute('DELETE FROM cache_listas WHERE ambito = ?', [ambito]);
  } catch {
    // No impide cerrar la sesión.
  }
};

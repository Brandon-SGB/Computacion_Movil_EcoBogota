// Caché corta en memoria para las listas del servidor (dura mientras la app está abierta).
// - Al volver a una pantalla se muestran de inmediato los datos ya cargados (sin pantalla de carga)
//   mientras se actualizan por detrás.
// - Los catálogos que la app no modifica (puntos, recompensas, residuos) no se vuelven a pedir si
//   tienen menos de VIGENCIA_CATALOGO_MS; "deslizar para actualizar" siempre los pide.
// - Si dos pantallas piden la misma lista a la vez, se hace una sola petición.
// Va separada por usuario (ámbito = correo) y se borra al cerrar sesión.

export const VIGENCIA_CATALOGO_MS = 60_000;
const CATALOGOS = new Set(['puntos', 'recompensas', 'residuos']);

interface Entrada {
  datos: unknown[];
  fecha: number;
}

const guardados = new Map<string, Entrada>();
const enCurso = new Map<string, Promise<unknown[]>>();

const claveDe = (ambito: string, clave: string): string => `${ambito}|${clave}`;

export const leerDeMemoria = <T,>(ambito: string, clave: string): { datos: T[]; fecha: number } | null => {
  const entrada = guardados.get(claveDe(ambito, clave));
  return entrada ? { datos: entrada.datos as T[], fecha: entrada.fecha } : null;
};

export const guardarEnMemoria = <T,>(ambito: string, clave: string, datos: T[]): void => {
  guardados.set(claveDe(ambito, clave), { datos, fecha: Date.now() });
};

// ¿Se puede usar lo guardado sin volver a pedirlo? Solo catálogos recientes.
export const estaVigente = (ambito: string, clave: string, ahora = Date.now()): boolean => {
  const entrada = guardados.get(claveDe(ambito, clave));
  return !!entrada && CATALOGOS.has(clave) && ahora - entrada.fecha < VIGENCIA_CATALOGO_MS;
};

// Comparte la petición en curso de la misma lista en vez de repetirla.
export const pedirUnaVez = <T,>(ambito: string, clave: string, consultar: () => Promise<T[]>): Promise<T[]> => {
  const llave = claveDe(ambito, clave);
  const actual = enCurso.get(llave);
  if (actual) {
    return actual as Promise<T[]>;
  }
  const promesa = consultar().finally(() => enCurso.delete(llave));
  enCurso.set(llave, promesa);
  return promesa;
};

// Al cerrar sesión: no deja en memoria los datos del usuario.
export const borrarMemoriaUsuario = (ambito: string): void => {
  for (const llave of [...guardados.keys()]) {
    if (llave.startsWith(`${ambito}|`)) {
      guardados.delete(llave);
    }
  }
};

// Para las pruebas.
export const limpiarMemoria = (): void => {
  guardados.clear();
  enCurso.clear();
};

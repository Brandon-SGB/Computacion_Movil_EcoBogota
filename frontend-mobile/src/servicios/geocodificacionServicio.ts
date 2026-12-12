import { NativeModules } from 'react-native';
import { guardarEnCache, leerDeCache } from '../almacenamiento/cacheLocal';
import { Coordenadas } from '../modelos/modelos';

// Geocodificación inversa (latitud/longitud -> dirección legible) con el Geocoder del sistema
// Android, a través del módulo nativo propio "Geocodificador"
// (android/app/src/main/java/com/ecobogotamovil/GeocodificadorModule.kt).
// No usa el servicio web de Google Geocoding ni claves. Normalmente necesita internet;
// si no hay resultado, la app muestra un texto de respaldo con las coordenadas.
// Las direcciones encontradas se guardan en la caché SQLite (tabla cache_listas) del usuario.

export interface PartesDireccion {
  lineaCompleta?: string | null;
  via?: string | null;
  numero?: string | null;
  barrio?: string | null;
  ciudad?: string | null;
  departamento?: string | null;
  lugar?: string | null;
}

interface ModuloGeocodificador {
  direccionDe(latitud: number, longitud: number): Promise<PartesDireccion | null>;
}

// Se busca al usarlo (y no al importar), para que las pruebas puedan simularlo.
const modulo = (): ModuloGeocodificador | undefined => NativeModules.Geocodificador;

const LARGO_MAXIMO = 255; // límite del campo "ubicacion" del backend
const PREFIJO_CLAVE = 'direccion:';

// Abreviaturas que usa el Geocoder para las vías de Bogotá.
const ABREVIATURAS: [RegExp, string][] = [
  [/\bAk\.?\s/gi, 'Avenida Carrera '],
  [/\bAc\.?\s/gi, 'Avenida Calle '],
  [/\bAv\.?\s/gi, 'Avenida '],
  [/\bCl\.?\s/gi, 'Calle '],
  [/\bCll\.?\s/gi, 'Calle '],
  [/\b(?:Cra|Kr|Kra|Cr)\.?\s/gi, 'Carrera '],
  [/\bDg\.?\s/gi, 'Diagonal '],
  [/\b(?:Tv|Tr)\.?\s/gi, 'Transversal '],
];

// Código "plus" de Google (p. ej. "8XQ4+2M"), que no es una dirección legible.
const CODIGO_PLUS = /^[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}\b/i;

const expandirAbreviaturas = (texto: string): string =>
  ABREVIATURAS.reduce((resultado, [patron, reemplazo]) => resultado.replace(patron, reemplazo), texto)
    .replace(/\s+/g, ' ')
    .trim();

const limpio = (texto?: string | null): string => (texto ?? '').trim();

// Arma una dirección corta: "Calle 68 #87-40, Engativá, Bogotá". Devuelve null si no hay
// datos suficientes (por ejemplo, solo un código plus).
export const formatearDireccion = (partes: PartesDireccion | null | undefined): string | null => {
  if (!partes) {
    return null;
  }
  const via = expandirAbreviaturas(limpio(partes.via));
  const numero = limpio(partes.numero).replace(/^#\s*/, '');
  const barrio = limpio(partes.barrio);
  const ciudad = limpio(partes.ciudad);

  let calle = '';
  if (via && !CODIGO_PLUS.test(via)) {
    calle = numero ? `${via} #${numero}` : via;
  } else {
    // Sin vía separada: se usa la primera parte de la línea completa, si es legible.
    const primeraParte = limpio(partes.lineaCompleta).split(',')[0]?.trim() ?? '';
    if (primeraParte && !CODIGO_PLUS.test(primeraParte) && /\d/.test(primeraParte)) {
      calle = expandirAbreviaturas(primeraParte);
    }
  }

  const piezas: string[] = [];
  for (const pieza of [calle, barrio, ciudad]) {
    if (pieza && !piezas.some(existente => existente.toLowerCase() === pieza.toLowerCase())) {
      piezas.push(pieza);
    }
  }
  // Solo ciudad (sin calle ni barrio) no sirve para ubicar el reporte.
  if (!calle && !barrio) {
    return null;
  }
  return piezas.join(', ').slice(0, LARGO_MAXIMO);
};

// "4.59187, -74.06750" (5 decimales, aprox. 1 m).
export const textoCoordenadasCortas = (coordenadas: Coordenadas): string =>
  `${coordenadas.latitud.toFixed(5)}, ${coordenadas.longitud.toFixed(5)}`;

// Texto de respaldo cuando no hay dirección (sin internet o sin resultado).
export const textoUbicacionAproximada = (coordenadas: Coordenadas): string =>
  `Ubicación aproximada (${textoCoordenadasCortas(coordenadas)})`;

// ¿El texto de ubicación guardado son solo coordenadas? (reportes creados antes de este cambio
// o enviados sin dirección): "Coordenadas 4.59, -74.06" o "Ubicación aproximada (4.59, -74.06)".
export const esUbicacionSoloCoordenadas = (texto?: string | null): boolean =>
  /^\s*(Coordenadas\s+-?\d|Ubicaci[oó]n aproximada\s*\(\s*-?\d)/i.test(texto ?? '');

const claveCache = (coordenadas: Coordenadas): string => PREFIJO_CLAVE + textoCoordenadasCortas(coordenadas);

// Memoria de la sesión, para no leer SQLite cada vez que se dibuja una lista.
const enMemoria = new Map<string, string>();

// Para las pruebas.
export const limpiarMemoriaDirecciones = (): void => enMemoria.clear();

// Dirección ya conocida (memoria o SQLite), sin llamar al Geocoder. Se puede pedir en paralelo.
export const direccionGuardada = async (ambito: string, coordenadas: Coordenadas): Promise<string | null> => {
  const clave = claveCache(coordenadas);
  const recordada = enMemoria.get(`${ambito}|${clave}`);
  if (recordada) {
    return recordada;
  }
  const guardada = await leerDeCache<string>(ambito, clave);
  const deCache = guardada?.datos[0];
  if (typeof deCache === 'string' && deCache) {
    enMemoria.set(`${ambito}|${clave}`, deCache);
    return deCache;
  }
  return null;
};

// Dirección legible de unas coordenadas: primero la caché (memoria y SQLite), luego el Geocoder.
// Devuelve null si no se pudo obtener; ese caso no se guarda, para volver a intentar después.
export const direccionDeCoordenadas = async (
  ambito: string,
  coordenadas: Coordenadas,
): Promise<string | null> => {
  const conocida = await direccionGuardada(ambito, coordenadas);
  if (conocida) {
    return conocida;
  }
  const clave = claveCache(coordenadas);
  const geocodificador = modulo();
  if (!geocodificador) {
    return null;
  }
  try {
    const direccion = formatearDireccion(await geocodificador.direccionDe(coordenadas.latitud, coordenadas.longitud));
    if (direccion) {
      enMemoria.set(`${ambito}|${clave}`, direccion);
      await guardarEnCache(ambito, clave, [direccion]);
    }
    return direccion;
  } catch {
    return null;
  }
};

// Texto que se muestra para la ubicación de un reporte: el texto guardado si es una dirección;
// si solo son coordenadas, la dirección encontrada o el respaldo "Ubicación aproximada (...)".
export const textoUbicacionReporte = (
  ubicacion: string | null | undefined,
  coordenadas: Coordenadas | null,
  direccionEncontrada: string | null | undefined,
): string => {
  if (ubicacion && !esUbicacionSoloCoordenadas(ubicacion)) {
    return ubicacion;
  }
  if (direccionEncontrada) {
    return direccionEncontrada;
  }
  if (coordenadas) {
    return textoUbicacionAproximada(coordenadas);
  }
  return ubicacion ? ubicacion.replace(/^\s*Coordenadas\s+/i, 'Ubicación aproximada: ') : 'Ubicación no indicada';
};

// Coordenadas de un reporte, si las tiene.
export const coordenadasDe = (registro: { latitud?: number | null; longitud?: number | null }): Coordenadas | null =>
  registro.latitud != null && registro.longitud != null
    ? { latitud: Number(registro.latitud), longitud: Number(registro.longitud) }
    : null;

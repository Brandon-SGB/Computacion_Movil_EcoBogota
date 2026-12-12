import { NativeModules } from 'react-native';
import { borrarCacheUsuario, leerDeCache } from '../src/almacenamiento/cacheLocal';
import {
  coordenadasDe,
  direccionDeCoordenadas,
  esUbicacionSoloCoordenadas,
  formatearDireccion,
  limpiarMemoriaDirecciones,
  textoUbicacionAproximada,
  textoUbicacionReporte,
} from '../src/servicios/geocodificacionServicio';

// SQLite simulado en memoria (misma tabla cache_listas que usa la app).
jest.mock('@op-engineering/op-sqlite', () => {
  const filas = new Map<string, { ambito: string; datos: string; fecha: number }>();
  return {
    open: () => ({
      execute: async (sql: string, parametros: unknown[] = []) => {
        if (sql.startsWith('INSERT OR REPLACE')) {
          const [ambito, clave, datos, fecha] = parametros as [string, string, string, number];
          filas.set(`${ambito}|${clave}`, { ambito, datos, fecha });
        } else if (sql.startsWith('SELECT')) {
          const fila = filas.get(`${parametros[0]}|${parametros[1]}`);
          return { rows: fila ? [fila] : [] };
        } else if (sql.startsWith('DELETE')) {
          [...filas.entries()].filter(([, f]) => f.ambito === parametros[0]).forEach(([k]) => filas.delete(k));
        }
        return { rows: [] };
      },
    }),
  };
});

// Módulo nativo simulado (GeocodificadorModule.kt).
const direccionDe = jest.fn();
NativeModules.Geocodificador = { direccionDe };

const ENGATIVA = { latitud: 4.6955, longitud: -74.1046 };
const RESPUESTA_ENGATIVA = {
  lineaCompleta: 'Cl. 68 #87-40, Engativá, Bogotá, Colombia',
  via: 'Cl. 68',
  numero: '87-40',
  barrio: 'Engativá',
  ciudad: 'Bogotá',
  departamento: 'Bogotá',
  lugar: '87-40',
};

beforeEach(async () => {
  direccionDe.mockReset();
  limpiarMemoriaDirecciones();
  await borrarCacheUsuario('ana@correo.co');
  await borrarCacheUsuario('luis@correo.co');
});

describe('formato de la dirección', () => {
  test('arma "Calle 68 #87-40, Engativá, Bogotá" con las partes del Geocoder', () => {
    expect(formatearDireccion(RESPUESTA_ENGATIVA)).toBe('Calle 68 #87-40, Engativá, Bogotá');
  });

  test('expande las abreviaturas de las vías de Bogotá', () => {
    expect(formatearDireccion({ via: 'Ak. 68', numero: '22-50', ciudad: 'Bogotá' })).toBe('Avenida Carrera 68 #22-50, Bogotá');
    expect(formatearDireccion({ via: 'Kr 7', numero: '#32-16', ciudad: 'Bogotá' })).toBe('Carrera 7 #32-16, Bogotá');
    expect(formatearDireccion({ via: 'Dg. 40 Sur', ciudad: 'Bogotá' })).toBe('Diagonal 40 Sur, Bogotá');
  });

  test('sin vía usa la primera parte de la línea completa', () => {
    expect(formatearDireccion({ lineaCompleta: 'Tv. 93 #51-98, Bogotá, Colombia', ciudad: 'Bogotá' })).toBe(
      'Transversal 93 #51-98, Bogotá',
    );
  });

  test('un código plus no es una dirección: usa el barrio o devuelve null', () => {
    expect(formatearDireccion({ lineaCompleta: '8XQ4+2M Bogotá, Colombia', barrio: 'Suba', ciudad: 'Bogotá' })).toBe('Suba, Bogotá');
    expect(formatearDireccion({ lineaCompleta: '8XQ4+2M Bogotá, Colombia', ciudad: 'Bogotá' })).toBeNull();
  });

  test('sin datos útiles devuelve null', () => {
    expect(formatearDireccion(null)).toBeNull();
    expect(formatearDireccion({ ciudad: 'Bogotá' })).toBeNull();
  });

  test('no repite el barrio si es igual a la ciudad y no pasa de 255 caracteres', () => {
    expect(formatearDireccion({ via: 'Calle 26', barrio: 'Bogotá', ciudad: 'Bogotá' })).toBe('Calle 26, Bogotá');
    expect(formatearDireccion({ via: `Calle ${'1'.repeat(300)}`, ciudad: 'Bogotá' })!.length).toBe(255);
  });
});

describe('texto de la ubicación de un reporte', () => {
  test('reconoce ubicaciones que son solo coordenadas', () => {
    expect(esUbicacionSoloCoordenadas('Coordenadas 4.59187, -74.06750')).toBe(true);
    expect(esUbicacionSoloCoordenadas('Ubicación aproximada (4.59187, -74.06750)')).toBe(true);
    expect(esUbicacionSoloCoordenadas('Calle 80 # 70-10')).toBe(false);
    expect(esUbicacionSoloCoordenadas(null)).toBe(false);
  });

  test('muestra la dirección escrita, la encontrada o el respaldo con coordenadas pequeñas', () => {
    expect(textoUbicacionReporte('Calle 80 # 70-10', ENGATIVA, 'otra')).toBe('Calle 80 # 70-10');
    expect(textoUbicacionReporte('Coordenadas 4.69550, -74.10460', ENGATIVA, 'Calle 68 #87-40, Engativá, Bogotá')).toBe(
      'Calle 68 #87-40, Engativá, Bogotá',
    );
    expect(textoUbicacionReporte('Coordenadas 4.69550, -74.10460', ENGATIVA, null)).toBe(
      'Ubicación aproximada (4.69550, -74.10460)',
    );
    expect(textoUbicacionReporte('Coordenadas 4.69550, -74.10460', null, null)).toBe('Ubicación aproximada: 4.69550, -74.10460');
    expect(textoUbicacionAproximada(ENGATIVA)).toBe('Ubicación aproximada (4.69550, -74.10460)');
  });

  test('coordenadas de un reporte (el backend puede mandar números o null)', () => {
    expect(coordenadasDe({ latitud: 4.69, longitud: -74.1 })).toEqual({ latitud: 4.69, longitud: -74.1 });
    expect(coordenadasDe({ latitud: null, longitud: -74.1 })).toBeNull();
  });
});

describe('geocodificación inversa con caché SQLite', () => {
  test('consulta el Geocoder una vez y guarda la dirección en la caché del usuario', async () => {
    direccionDe.mockResolvedValue(RESPUESTA_ENGATIVA);
    expect(await direccionDeCoordenadas('ana@correo.co', ENGATIVA)).toBe('Calle 68 #87-40, Engativá, Bogotá');
    expect(direccionDe).toHaveBeenCalledWith(4.6955, -74.1046);

    // Otra vez (aunque se reinicie la memoria de la sesión): sale de SQLite, sin consultar.
    limpiarMemoriaDirecciones();
    expect(await direccionDeCoordenadas('ana@correo.co', ENGATIVA)).toBe('Calle 68 #87-40, Engativá, Bogotá');
    expect(direccionDe).toHaveBeenCalledTimes(1);
    expect((await leerDeCache<string>('ana@correo.co', 'direccion:4.69550, -74.10460'))?.datos).toEqual([
      'Calle 68 #87-40, Engativá, Bogotá',
    ]);
  });

  test('la caché es por usuario y se borra al cerrar sesión', async () => {
    direccionDe.mockResolvedValue(RESPUESTA_ENGATIVA);
    await direccionDeCoordenadas('ana@correo.co', ENGATIVA);
    expect(await leerDeCache('luis@correo.co', 'direccion:4.69550, -74.10460')).toBeNull();
    await borrarCacheUsuario('ana@correo.co');
    expect(await leerDeCache('ana@correo.co', 'direccion:4.69550, -74.10460')).toBeNull();
  });

  test('sin resultado (sin internet) devuelve null y no lo guarda, para reintentar después', async () => {
    direccionDe.mockResolvedValueOnce(null);
    expect(await direccionDeCoordenadas('ana@correo.co', ENGATIVA)).toBeNull();
    expect(await leerDeCache('ana@correo.co', 'direccion:4.69550, -74.10460')).toBeNull();

    direccionDe.mockResolvedValueOnce(RESPUESTA_ENGATIVA);
    expect(await direccionDeCoordenadas('ana@correo.co', ENGATIVA)).toBe('Calle 68 #87-40, Engativá, Bogotá');
  });

  test('si el módulo nativo falla, devuelve null sin romper la pantalla', async () => {
    direccionDe.mockRejectedValueOnce(new Error('sin servicio'));
    expect(await direccionDeCoordenadas('ana@correo.co', ENGATIVA)).toBeNull();
  });
});

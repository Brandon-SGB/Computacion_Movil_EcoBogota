import { AxiosError, AxiosHeaders } from 'axios';
import { buscarResiduo, opcionesDeResiduos, ordenarSugerencias } from '../src/datos/reconocimientoResiduos';
import { iniciarSesion, registrarUsuario } from '../src/servicios/autenticacionServicio';
import { leerNombreLocal } from '../src/almacenamiento/nombresLocales';
import { nombreDesdeCorreo, nombreSaludo, primerNombre } from '../src/utilidades/saludo';

// Keychain en memoria (sin el módulo nativo).
const almacen: Record<string, { username: string; password: string }> = {};
jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn(async (username: string, password: string, opciones: { service: string }) => {
    almacen[opciones.service] = { username, password };
    return true;
  }),
  getGenericPassword: jest.fn(async (opciones: { service: string }) => almacen[opciones.service] ?? false),
  resetGenericPassword: jest.fn(async (opciones: { service: string }) => {
    delete almacen[opciones.service];
    return true;
  }),
}));

// Cliente API simulado: no se llama a ningún servidor.
const mockPost = jest.fn();
const mockGet = jest.fn();
jest.mock('../src/servicios/clienteApi', () => ({
  api: { post: (...args: unknown[]) => mockPost(...args), get: (...args: unknown[]) => mockGet(...args) },
}));

const error403 = (): AxiosError => {
  const configuracion = { headers: new AxiosHeaders() };
  return new AxiosError('prohibido', 'ERR', configuracion, undefined, {
    status: 403, statusText: '', headers: {}, config: configuracion, data: {},
  });
};

beforeEach(() => {
  Object.keys(almacen).forEach(clave => delete almacen[clave]);
  mockPost.mockReset();
  mockGet.mockReset();
});

describe('nombre del saludo de Inicio', () => {
  test('usa solo el primer nombre', () => {
    expect(primerNombre('Laura Sofía')).toBe('Laura');
    expect(nombreSaludo('  laura  prieto ', 'laura@correo.com')).toBe('Laura');
  });
  test('sin nombre usa la parte del correo antes de la @ con mayúscula inicial', () => {
    expect(nombreDesdeCorreo('ciudadano@ecobogota.test')).toBe('Ciudadano');
    expect(nombreSaludo(undefined, 'ciudadano@ecobogota.test')).toBe('Ciudadano');
    expect(nombreSaludo('   ', 'admin@ecobogota.test')).toBe('Admin');
  });
  test('sin nombre ni correo queda vacío', () => {
    expect(nombreSaludo(null, null)).toBe('');
  });
});

describe('nombre guardado en el teléfono', () => {
  test('el registro guarda el nombre escrito y el login del ciudadano lo usa', async () => {
    mockPost.mockResolvedValueOnce({ data: { token: 't-registro', tipo: 'Bearer' } });
    await registrarUsuario({ nombre: 'Laura', apellido: 'Prieto', correo: 'Laura.Nueva@Correo.com', contrasena: 'clave1234' });
    expect(mockPost).toHaveBeenCalledWith('/auth/registro', expect.objectContaining({ nombre: 'Laura' }));
    expect(await leerNombreLocal('laura.nueva@correo.com')).toBe('Laura');

    // Login: el backend solo devuelve el token y /conuse responde 403 al ciudadano.
    mockPost.mockResolvedValueOnce({ data: { token: 't-login', tipo: 'Bearer' } });
    mockGet.mockRejectedValueOnce(error403());
    const sesion = await iniciarSesion('laura.nueva@correo.com', 'clave1234');
    expect(sesion).toEqual({ token: 't-login', correo: 'laura.nueva@correo.com', rol: 'CIUDADANO', nombre: 'Laura' });
  });

  test('si el registro falla no se guarda el nombre', async () => {
    mockPost.mockRejectedValueOnce(new Error('409'));
    await expect(
      registrarUsuario({ nombre: 'Ana', apellido: 'Ruiz', correo: 'ana@correo.com', contrasena: 'clave1234' }),
    ).rejects.toThrow();
    expect(await leerNombreLocal('ana@correo.com')).toBeUndefined();
  });

  test('el administrador toma el nombre que devuelve el backend', async () => {
    mockPost.mockResolvedValueOnce({ data: { token: 't-admin', tipo: 'Bearer' } });
    mockGet.mockResolvedValueOnce({ data: { nombre: 'Administrador General' } });
    const sesion = await iniciarSesion('admin@ecobogota.test', 'clave1234');
    expect(sesion.rol).toBe('ADMIN');
    expect(nombreSaludo(sesion.nombre, sesion.correo)).toBe('Administrador');
  });

  test('sin nombre guardado el saludo usa el correo', async () => {
    mockPost.mockResolvedValueOnce({ data: { token: 't', tipo: 'Bearer' } });
    mockGet.mockRejectedValueOnce(error403());
    const sesion = await iniciarSesion('ciudadano@ecobogota.test', 'clave1234');
    expect(sesion.nombre).toBeUndefined();
    expect(nombreSaludo(sesion.nombre, sesion.correo)).toBe('Ciudadano');
  });
});

describe('orden de las sugerencias de búsqueda', () => {
  test('"mascotas" sugiere primero residuos de mascotas y no "Matera"', () => {
    const resultado = buscarResiduo('mascotas', opcionesDeResiduos([]));
    expect(resultado.tipo).toBe('sugerencias');
    if (resultado.tipo !== 'sugerencias') {
      return;
    }
    expect(resultado.sugerencias[0].nombre).not.toMatch(/Matera/);
    resultado.sugerencias.forEach(opcion => expect(opcion.nombre.toLowerCase()).toContain('mascota'));
  });

  test('las que comparten palabra van antes y cada grupo conserva su orden', () => {
    const c = (nombre: string, compartePalabra: boolean, puntaje: number) =>
      ({ elemento: nombre, puntaje, compartePalabra, parecidoLetras: 0 });
    const ordenadas = ordenarSugerencias([c('a', false, 0.7), c('b', true, 0.6), c('d', false, 0.5), c('e', true, 0.4)]);
    expect(ordenadas.map(x => x.elemento)).toEqual(['b', 'e', 'a', 'd']);
  });

  test('un error de escritura se sigue encontrando aunque no comparta palabra', () => {
    const resultado = buscarResiduo('botela plastica', opcionesDeResiduos([]));
    expect(resultado.tipo).toBe('encontrado');
  });
});

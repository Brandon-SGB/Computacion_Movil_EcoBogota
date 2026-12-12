import { AxiosError, AxiosHeaders } from 'axios';
import { obtenerMensajeError } from '../src/servicios/clienteApi';
import { validarLogin, validarRegistro } from '../src/utilidades/validaciones';

// Crea un error de Axios con el código HTTP indicado (sin llamar a ningún servidor).
const errorConEstado = (estado?: number): AxiosError => {
  const configuracion = { headers: new AxiosHeaders() };
  const respuesta = estado
    ? { status: estado, statusText: '', headers: {}, config: configuracion, data: {} }
    : undefined;
  return new AxiosError('error', 'ERR', configuracion, undefined, respuesta);
};

describe('validaciones del login', () => {
  test('exige correo y contraseña', () => {
    expect(validarLogin('', '')).toBe('Escribe tu correo y tu contraseña.');
  });
  test('rechaza un correo mal escrito', () => {
    expect(validarLogin('ana.correo', 'clave123')).toBe('El correo no tiene un formato válido.');
  });
  test('acepta datos completos', () => {
    expect(validarLogin('ana@correo.com', 'clave123')).toBe('');
  });
});

describe('validaciones del registro', () => {
  test('exige contraseña de al menos 8 caracteres', () => {
    expect(validarRegistro('Ana', 'Ruiz', 'ana@correo.com', 'corta')).toBe(
      'La contraseña debe tener al menos 8 caracteres.',
    );
  });
});

describe('mensajes de error del servidor', () => {
  test('sin respuesta es error de conexión', () => {
    expect(obtenerMensajeError(errorConEstado())).toContain('No hay conexión');
  });
  test('403 es acceso denegado', () => {
    expect(obtenerMensajeError(errorConEstado(403))).toContain('Acceso denegado');
  });
  test('500 es servidor no disponible', () => {
    expect(obtenerMensajeError(errorConEstado(500))).toContain('servidor no está disponible');
  });
});

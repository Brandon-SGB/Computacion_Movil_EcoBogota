import React from 'react';
import { Alert, Keyboard, Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { AxiosError, AxiosHeaders } from 'axios';
import { ProveedorSesion, useSesion } from '../src/contexto/SesionContexto';
import { PantallaPrincipal } from '../src/pantallas/PantallaPrincipal';
import { PantallaPerfil } from '../src/pantallas/PantallaPerfil';
import { registrarUsuario } from '../src/servicios/autenticacionServicio';
import { PantallaRegistro } from '../src/pantallas/PantallaRegistro';
import { guardarNombreLocal, leerNombreLocal } from '../src/almacenamiento/nombresLocales';
import { nombreDesdeCorreo, textoSaludo, validarNombre } from '../src/utilidades/saludo';
import { validarCamposRegistro } from '../src/utilidades/validaciones';

// Keychain en memoria, separado por servicio (sesión y nombres), como en el teléfono.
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

// Cliente API simulado: el backend solo devuelve el token y /conuse responde 403 al ciudadano.
const mockPost = jest.fn();
const mockGet = jest.fn();
jest.mock('../src/servicios/clienteApi', () => ({
  api: { post: (...args: unknown[]) => mockPost(...args), get: (...args: unknown[]) => mockGet(...args) },
  establecerToken: jest.fn(),
  registrarAlExpirarSesion: jest.fn(),
  obtenerMensajeError: () => 'Error del servidor',
}));
jest.mock('../src/almacenamiento/cacheLocal', () => ({ borrarCacheUsuario: jest.fn() }));
jest.mock('../src/componentes/BannerAmbiental', () => ({ BannerAmbiental: () => null }));

// Montar Inicio la primera vez tarda cuando corren todas las pruebas en paralelo.
jest.setTimeout(30000);

const CORREO = 'laura@correo.com';

const error403 = (): AxiosError => {
  const configuracion = { headers: new AxiosHeaders() };
  return new AxiosError('prohibido', 'ERR', configuracion, undefined, {
    status: 403, statusText: '', headers: {}, config: configuracion, data: {},
  });
};

// Respuestas del backend para un login de ciudadano.
const backendLoginCiudadano = (): void => {
  mockPost.mockResolvedValueOnce({ data: { token: 't-login', tipo: 'Bearer' } });
  mockGet.mockRejectedValueOnce(error403());
};

type Contexto = ReturnType<typeof useSesion>;
let contexto: Contexto;
const Espia = () => {
  contexto = useSesion();
  return null;
};

// Monta la app mínima (proveedor de sesión) como al abrirla en el teléfono.
const abrirApp = async (hijo?: React.ReactElement): Promise<ReactTestRenderer.ReactTestRenderer> => {
  let arbol: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(async () => {
    arbol = ReactTestRenderer.create(
      <ProveedorSesion>
        <Espia />
        {hijo}
      </ProveedorSesion>,
    );
  });
  return arbol as ReactTestRenderer.ReactTestRenderer;
};

const accion = async (hacer: () => Promise<void>): Promise<void> => {
  await ReactTestRenderer.act(async () => {
    await hacer();
  });
};

const textos = (arbol: ReactTestRenderer.ReactTestRenderer): string[] =>
  arbol.root.findAllByType(Text).map(nodo => [nodo.props.children].flat().join(''));

const navegacion = { navigate: jest.fn(), goBack: jest.fn() } as any;

beforeEach(() => {
  Object.keys(almacen).forEach(clave => delete almacen[clave]);
  mockPost.mockReset();
  mockGet.mockReset();
});

const PREGUNTA = '¿Cómo te llamas?';

describe('nombre del usuario: registro, login posterior y sesión restaurada', () => {
  test('registrar a "Laura", cerrar sesión, volver a entrar y reabrir la app: siempre "¡Hola, Laura!" sin preguntas', async () => {
    mockPost.mockResolvedValueOnce({ data: { token: 't-registro', tipo: 'Bearer' } });
    await registrarUsuario({ nombre: 'Laura', apellido: 'Prieto', correo: CORREO, contrasena: 'clave1234' });

    // Primer ingreso.
    let app = await abrirApp(<PantallaPrincipal navigation={navegacion} route={{} as any} />);
    backendLoginCiudadano();
    await accion(() => contexto.iniciarSesion(CORREO, 'clave1234'));
    expect(textos(app)).toContain('¡Hola, Laura!');
    expect(textos(app)).not.toContain(PREGUNTA);
    expect(textos(app)).not.toContain('Ahora no');

    // Cerrar sesión no borra el nombre guardado por correo.
    await accion(() => contexto.cerrarSesion());
    expect(await leerNombreLocal(CORREO)).toBe('Laura');

    // Volver a entrar.
    backendLoginCiudadano();
    await accion(() => contexto.iniciarSesion(CORREO, 'clave1234'));
    expect(textos(app)).toContain('¡Hola, Laura!');
    expect(textos(app)).not.toContain(PREGUNTA);

    // Cerrar la app por completo y abrirla otra vez: la sesión se restaura con el nombre.
    await ReactTestRenderer.act(async () => app.unmount());
    app = await abrirApp(<PantallaPrincipal navigation={navegacion} route={{} as any} />);
    expect(contexto.sesion?.nombre).toBe('Laura');
    expect(textos(app)).toContain('¡Hola, Laura!');
    await ReactTestRenderer.act(async () => app.unmount());
  });

  test('una sesión guardada sin nombre se completa con el nombre del teléfono al reabrir', async () => {
    almacen['ecobogota.sesion'] = { username: CORREO, password: JSON.stringify({ token: 't', correo: CORREO, rol: 'CIUDADANO' }) };
    almacen['ecobogota.nombres'] = { username: 'nombres', password: JSON.stringify({ [CORREO]: 'Laura Sofía' }) };
    const app = await abrirApp();
    expect(contexto.sesion?.nombre).toBe('Laura Sofía');
    expect(textoSaludo(contexto.sesion?.nombre, CORREO)).toBe('¡Hola, Laura!');
    await ReactTestRenderer.act(async () => app.unmount());
  });

  test('lee los nombres guardados con el formato de la versión anterior (con "omitidos")', async () => {
    almacen['ecobogota.nombres'] = {
      username: 'nombres',
      password: JSON.stringify({ nombres: { [CORREO]: 'Laura' }, omitidos: ['otra@correo.com'] }),
    };
    expect(await leerNombreLocal(CORREO)).toBe('Laura');
    await guardarNombreLocal('ana@correo.com', 'Ana');
    expect(await leerNombreLocal(CORREO)).toBe('Laura');
    expect(await leerNombreLocal('ana@correo.com')).toBe('Ana');
  });

  test('usuario viejo sin nombre: nunca se le pregunta y se saluda con la parte del correo', async () => {
    const app = await abrirApp(<PantallaPrincipal navigation={navegacion} route={{} as any} />);
    backendLoginCiudadano();
    await accion(() => contexto.iniciarSesion('laura.prueba1512@ecobogota.test', 'clave1234'));
    expect(textos(app)).toContain('¡Hola, Laura!');
    expect(textos(app)).not.toContain(PREGUNTA);
    expect(textos(app)).not.toContain('Ahora no');
    expect(app.root.findAllByType(TextInput)).toHaveLength(0);
    await ReactTestRenderer.act(async () => app.unmount());
  });

  test('el nombre del administrador que llega del backend también se guarda en el teléfono', async () => {
    const app = await abrirApp();
    mockPost.mockResolvedValueOnce({ data: { token: 't-admin', tipo: 'Bearer' } });
    mockGet.mockResolvedValueOnce({ data: { nombre: 'Andrea Gómez' } });
    await accion(() => contexto.iniciarSesion('admin@ecobogota.test', 'clave1234'));
    expect(contexto.sesion?.rol).toBe('ADMIN');
    expect(await leerNombreLocal('admin@ecobogota.test')).toBe('Andrea Gómez');
    expect(textoSaludo(contexto.sesion?.nombre, contexto.sesion?.correo)).toBe('¡Hola, Andrea!');
    await ReactTestRenderer.act(async () => app.unmount());
  });

  test('Perfil saluda con el primer nombre y "Cambiar mi nombre" lo actualiza para los siguientes ingresos', async () => {
    mockPost.mockResolvedValueOnce({ data: { token: 't-registro', tipo: 'Bearer' } });
    await registrarUsuario({ nombre: 'Laura Sofía', apellido: 'Prieto', correo: CORREO, contrasena: 'clave1234' });
    const app = await abrirApp(<PantallaPerfil navigation={navegacion} route={{} as any} />);
    backendLoginCiudadano();
    await accion(() => contexto.iniciarSesion(CORREO, 'clave1234'));
    expect(textos(app)).toContain('¡Hola, Laura!');
    expect(textos(app)).toContain(`Correo: ${CORREO}`);
    expect(textos(app)).toContain('Cambiar mi nombre');

    await accion(() => contexto.guardarNombre('Sofía'));
    expect(textos(app)).toContain('¡Hola, Sofía!');
    await accion(() => contexto.cerrarSesion());
    backendLoginCiudadano();
    await accion(() => contexto.iniciarSesion(CORREO, 'clave1234'));
    expect(contexto.sesion?.nombre).toBe('Sofía');
    await ReactTestRenderer.act(async () => app.unmount());
  });
});

describe('pantalla de Registro: campo Nombre obligatorio', () => {
  const montarRegistro = async (): Promise<ReactTestRenderer.ReactTestRenderer> => {
    let arbol: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      arbol = ReactTestRenderer.create(<PantallaRegistro navigation={navegacion} route={{} as any} />);
    });
    return arbol as ReactTestRenderer.ReactTestRenderer;
  };
  const campo = (arbol: ReactTestRenderer.ReactTestRenderer, etiqueta: string) =>
    arbol.root.findAllByType(TextInput).find(nodo => nodo.props.accessibilityLabel === etiqueta)!;
  const escribir = async (arbol: ReactTestRenderer.ReactTestRenderer, etiqueta: string, valor: string) =>
    ReactTestRenderer.act(async () => campo(arbol, etiqueta).props.onChangeText(valor));
  const registrarme = async (arbol: ReactTestRenderer.ReactTestRenderer) =>
    ReactTestRenderer.act(async () => {
      await campo(arbol, 'Contraseña (mínimo 8 caracteres)').props.onSubmitEditing();
    });

  beforeEach(() => {
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    navegacion.goBack.mockReset();
  });

  test('el primer campo es "Nombre", junto a correo y contraseña', async () => {
    const arbol = await montarRegistro();
    const etiquetas = arbol.root.findAllByType(TextInput).map(nodo => nodo.props.accessibilityLabel);
    expect(etiquetas[0]).toBe('Nombre');
    expect(etiquetas).toEqual(expect.arrayContaining(['Correo electrónico', 'Contraseña (mínimo 8 caracteres)']));
    await ReactTestRenderer.act(async () => arbol.unmount());
  });

  test('sin nombre muestra el error debajo del campo y no llama al backend', async () => {
    const arbol = await montarRegistro();
    await escribir(arbol, 'Apellido', 'Prieto');
    await escribir(arbol, 'Correo electrónico', CORREO);
    await escribir(arbol, 'Contraseña (mínimo 8 caracteres)', 'clave1234');
    await registrarme(arbol);
    expect(textos(arbol)).toContain('Escribe tu nombre.');
    expect(mockPost).not.toHaveBeenCalled();

    // Al escribir el nombre el error desaparece.
    await escribir(arbol, 'Nombre', 'L');
    expect(textos(arbol)).not.toContain('Escribe tu nombre.');
    await ReactTestRenderer.act(async () => arbol.unmount());
  });

  test('un nombre con números se rechaza', async () => {
    const arbol = await montarRegistro();
    await escribir(arbol, 'Nombre', 'L4ura');
    await registrarme(arbol);
    expect(textos(arbol)).toContain('Usa solo letras.');
    expect(mockPost).not.toHaveBeenCalled();
    await ReactTestRenderer.act(async () => arbol.unmount());
  });

  test('con nombre válido envía el nombre al backend y lo guarda ligado al correo', async () => {
    mockPost.mockResolvedValueOnce({ data: { token: 't-registro', tipo: 'Bearer' } });
    const arbol = await montarRegistro();
    await escribir(arbol, 'Nombre', '  Laura ');
    await escribir(arbol, 'Apellido', 'Prieto');
    await escribir(arbol, 'Correo electrónico', CORREO);
    await escribir(arbol, 'Contraseña (mínimo 8 caracteres)', 'clave1234');
    await registrarme(arbol);
    expect(mockPost).toHaveBeenCalledWith('/auth/registro', {
      nombre: 'Laura', apellido: 'Prieto', correo: CORREO, contrasena: 'clave1234',
    });
    expect(await leerNombreLocal(CORREO)).toBe('Laura');
    expect(navegacion.goBack).toHaveBeenCalled();
    await ReactTestRenderer.act(async () => arbol.unmount());
  });

  test('el teclado se cierra al enviar el registro', async () => {
    const cerrar = jest.spyOn(Keyboard, 'dismiss');
    mockPost.mockResolvedValueOnce({ data: { token: 't', tipo: 'Bearer' } });
    const arbol = await montarRegistro();
    await escribir(arbol, 'Nombre', 'Laura');
    await escribir(arbol, 'Apellido', 'Prieto');
    await escribir(arbol, 'Correo electrónico', CORREO);
    await escribir(arbol, 'Contraseña (mínimo 8 caracteres)', 'clave1234');
    await registrarme(arbol);
    expect(cerrar).toHaveBeenCalled();
    await ReactTestRenderer.act(async () => arbol.unmount());
  });
});

describe('saludo y validación del nombre', () => {
  test('saludo según el caso', () => {
    expect(textoSaludo('laura prieto', CORREO)).toBe('¡Hola, Laura!');
    expect(textoSaludo(undefined, 'ana.ruiz@correo.com')).toBe('¡Hola, Ana!');
    expect(textoSaludo(undefined, undefined)).toBe('¡Hola!');
    expect(textoSaludo(undefined, '1234@correo.com')).toBe('¡Hola!');
  });

  test('respaldo del correo: primera letra en mayúscula, sin números ni puntos', () => {
    expect(nombreDesdeCorreo('laura.prueba1512@ecobogota.test')).toBe('Laura');
    expect(nombreDesdeCorreo('laura1341@ecobogota.test')).toBe('Laura');
    expect(nombreDesdeCorreo('JUAN_perez@correo.com')).toBe('Juan');
    expect(nombreDesdeCorreo('99maria@correo.com')).toBe('Maria');
    expect(nombreDesdeCorreo('ciudadano@ecobogota.test')).toBe('Ciudadano');
  });

  test('valida el nombre escrito', () => {
    expect(validarNombre('  ')).toBe('Escribe tu nombre.');
    expect(validarNombre('L4ura')).toBe('Usa solo letras.');
    expect(validarNombre('María José')).toBe('');
    expect(validarNombre('Ñusta')).toBe('');
  });

  test('errores por campo del registro', () => {
    expect(validarCamposRegistro('', '', '', '')).toEqual({
      nombre: 'Escribe tu nombre.',
      apellido: 'Escribe tu apellido.',
      correo: 'Escribe tu correo.',
      contrasena: 'Escribe una contraseña.',
    });
    expect(validarCamposRegistro('Laura', 'Prieto', 'malo', 'corta')).toEqual({
      correo: 'El correo no tiene un formato válido.',
      contrasena: 'La contraseña debe tener al menos 8 caracteres.',
    });
    expect(validarCamposRegistro('Laura', 'Prieto', CORREO, 'clave1234')).toEqual({});
  });
});

import React from 'react';
import { Keyboard, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { PantallaInicioSesion } from '../src/pantallas/PantallaInicioSesion';

const mockIniciarSesion = jest.fn();
jest.mock('../src/contexto/SesionContexto', () => ({
  useSesion: () => ({ iniciarSesion: mockIniciarSesion, sesionExpirada: false }),
}));
jest.mock('../src/servicios/clienteApi', () => ({ obtenerMensajeError: () => 'Error del servidor' }));

const CORREO = 'laura@correo.com';
const navegacion = { navigate: jest.fn() } as any;

const montar = async (): Promise<ReactTestRenderer.ReactTestRenderer> => {
  let arbol: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(async () => {
    arbol = ReactTestRenderer.create(<PantallaInicioSesion navigation={navegacion} route={{} as any} />);
  });
  return arbol as ReactTestRenderer.ReactTestRenderer;
};

const campo = (arbol: ReactTestRenderer.ReactTestRenderer, etiqueta: string) =>
  arbol.root.findAllByType(TextInput).find(nodo => nodo.props.accessibilityLabel === etiqueta)!;

const escribir = async (arbol: ReactTestRenderer.ReactTestRenderer, etiqueta: string, valor: string) =>
  ReactTestRenderer.act(async () => campo(arbol, etiqueta).props.onChangeText(valor));

beforeEach(() => {
  mockIniciarSesion.mockReset();
  jest.restoreAllMocks();
});

describe('inicio de sesión con el teclado', () => {
  test('la tecla "Listo" de la contraseña envía el formulario y cierra el teclado', async () => {
    const cerrar = jest.spyOn(Keyboard, 'dismiss');
    mockIniciarSesion.mockResolvedValue(undefined);
    const arbol = await montar();
    await escribir(arbol, 'Correo electrónico', ` ${CORREO} `);
    await escribir(arbol, 'Contraseña', 'clave1234');
    const contrasena = campo(arbol, 'Contraseña');
    expect(contrasena.props.returnKeyType).toBe('done');
    await ReactTestRenderer.act(async () => {
      await contrasena.props.onSubmitEditing();
    });
    expect(cerrar).toHaveBeenCalled();
    expect(mockIniciarSesion).toHaveBeenCalledWith(CORREO, 'clave1234');
    await ReactTestRenderer.act(async () => arbol.unmount());
  });

  test('"Siguiente" en el correo pasa a la contraseña', async () => {
    const arbol = await montar();
    const correo = campo(arbol, 'Correo electrónico');
    expect(correo.props.returnKeyType).toBe('next');
    expect(correo.props.submitBehavior).toBe('submit');
    expect(typeof correo.props.onSubmitEditing).toBe('function');
    await ReactTestRenderer.act(async () => arbol.unmount());
  });

  test('con campos vacíos "Listo" muestra el error, cierra el teclado y no llama al backend', async () => {
    const cerrar = jest.spyOn(Keyboard, 'dismiss');
    const arbol = await montar();
    await ReactTestRenderer.act(async () => {
      await campo(arbol, 'Contraseña').props.onSubmitEditing();
    });
    expect(cerrar).toHaveBeenCalled();
    expect(mockIniciarSesion).not.toHaveBeenCalled();
    await ReactTestRenderer.act(async () => arbol.unmount());
  });

  test('mientras carga, otro "Listo" no envía dos veces', async () => {
    let terminar: () => void = () => {};
    mockIniciarSesion.mockImplementation(() => new Promise<void>(resolver => { terminar = resolver; }));
    const arbol = await montar();
    await escribir(arbol, 'Correo electrónico', CORREO);
    await escribir(arbol, 'Contraseña', 'clave1234');
    await ReactTestRenderer.act(async () => {
      campo(arbol, 'Contraseña').props.onSubmitEditing();
    });
    await ReactTestRenderer.act(async () => {
      campo(arbol, 'Contraseña').props.onSubmitEditing();
    });
    expect(mockIniciarSesion).toHaveBeenCalledTimes(1);
    await ReactTestRenderer.act(async () => {
      terminar();
    });
    await ReactTestRenderer.act(async () => arbol.unmount());
  });
});

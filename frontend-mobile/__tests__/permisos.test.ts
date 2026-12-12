import { Alert, Keyboard, Linking, PermissionsAndroid, Platform } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { elegirDeGaleria, tomarFoto } from '../src/servicios/fotoServicio';
import { explicarPermisoRechazado, pedirPermiso } from '../src/utilidades/permisos';
import { cerrarTeclado } from '../src/utilidades/teclado';

jest.mock('react-native-image-picker', () => ({ launchCamera: jest.fn(), launchImageLibrary: jest.fn() }));

const { GRANTED, DENIED, NEVER_ASK_AGAIN } = PermissionsAndroid.RESULTS;
const { CAMERA, ACCESS_FINE_LOCATION, ACCESS_COARSE_LOCATION } = PermissionsAndroid.PERMISSIONS;

const responder = (resultados: Record<string, string>) =>
  jest.spyOn(PermissionsAndroid, 'requestMultiple').mockResolvedValue(resultados as never);

// Botones del último Alert.alert mostrado.
const botonesDelAviso = (): { text?: string; onPress?: () => void }[] =>
  (jest.mocked(Alert.alert).mock.calls.at(-1)?.[2] ?? []) as { text?: string; onPress?: () => void }[];

beforeEach(() => {
  jest.restoreAllMocks();
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  Platform.OS = 'android';
});

describe('pedir permisos en Android', () => {
  test('cámara concedida', async () => {
    responder({ [CAMERA]: GRANTED });
    expect(await pedirPermiso('camara')).toBe('concedido');
  });

  test('ubicación: basta con la aproximada si se niega la precisa', async () => {
    responder({ [ACCESS_FINE_LOCATION]: DENIED, [ACCESS_COARSE_LOCATION]: GRANTED });
    expect(await pedirPermiso('ubicacion')).toBe('concedido');
  });

  test('pide la ubicación precisa y la aproximada juntas', async () => {
    const espia = responder({ [ACCESS_FINE_LOCATION]: GRANTED, [ACCESS_COARSE_LOCATION]: GRANTED });
    await pedirPermiso('ubicacion');
    expect(espia).toHaveBeenCalledWith([ACCESS_FINE_LOCATION, ACCESS_COARSE_LOCATION]);
  });

  test('negado y bloqueado', async () => {
    responder({ [CAMERA]: DENIED });
    expect(await pedirPermiso('camara')).toBe('denegado');
    responder({ [ACCESS_FINE_LOCATION]: NEVER_ASK_AGAIN, [ACCESS_COARSE_LOCATION]: NEVER_ASK_AGAIN });
    expect(await pedirPermiso('ubicacion')).toBe('bloqueado');
  });

  test('si el diálogo falla no lanza error: se trata como negado', async () => {
    jest.spyOn(PermissionsAndroid, 'requestMultiple').mockRejectedValue(new Error('sin actividad'));
    expect(await pedirPermiso('camara')).toBe('denegado');
  });
});

describe('mensajes cuando se niega un permiso', () => {
  test('negado: explica el motivo y ofrece Permitir para volver a pedirlo', () => {
    const reintentar = jest.fn();
    explicarPermisoRechazado('camara', 'denegado', 'puedes elegir una foto de la galería.', reintentar);
    const [titulo, mensaje] = jest.mocked(Alert.alert).mock.calls[0];
    expect(titulo).toBe('Permiso de cámara');
    expect(mensaje).toContain('solo para tomar la foto');
    expect(mensaje).toContain('puedes elegir una foto de la galería.');
    botonesDelAviso().find(boton => boton.text === 'Permitir')?.onPress?.();
    expect(reintentar).toHaveBeenCalledTimes(1);
  });

  test('bloqueado: ofrece abrir los ajustes', () => {
    const abrir = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
    explicarPermisoRechazado('ubicacion', 'bloqueado', 'toca el mapa para marcar el lugar.');
    expect(jest.mocked(Alert.alert).mock.calls[0][1]).toContain('actívalo en los ajustes');
    botonesDelAviso().find(boton => boton.text === 'Abrir ajustes')?.onPress?.();
    expect(abrir).toHaveBeenCalled();
  });
});

describe('errores de la cámara y la galería', () => {
  test('sin permiso de cámara (iOS) da un mensaje claro', async () => {
    jest.mocked(launchCamera).mockResolvedValue({ errorCode: 'permission' });
    expect(await tomarFoto()).toEqual({
      tipo: 'error',
      mensaje: 'Falta el permiso de cámara. Actívalo en los ajustes de la app o elige una foto de la galería.',
    });
  });

  test('si la librería falla no se cae la app', async () => {
    jest.mocked(launchCamera).mockRejectedValue(new Error('x'));
    jest.mocked(launchImageLibrary).mockRejectedValue(new Error('x'));
    expect(await tomarFoto()).toEqual({ tipo: 'error', mensaje: 'No se pudo abrir la cámara.' });
    expect(await elegirDeGaleria()).toEqual({ tipo: 'error', mensaje: 'No se pudo abrir la galería.' });
  });
});

describe('el teclado no se reabre detrás de los avisos de permiso', () => {
  test('se cierra (y se quita el foco del campo) antes del diálogo de permiso del sistema', async () => {
    const orden: string[] = [];
    jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => { orden.push('teclado'); });
    jest.spyOn(PermissionsAndroid, 'requestMultiple').mockImplementation(async () => {
      orden.push('permiso');
      return { [CAMERA]: GRANTED } as never;
    });
    await pedirPermiso('camara');
    expect(orden).toEqual(['teclado', 'permiso']);
  });

  test('se cierra antes de mostrar el aviso de permiso negado o bloqueado', () => {
    const orden: string[] = [];
    jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => { orden.push('teclado'); });
    jest.mocked(Alert.alert).mockImplementation(() => { orden.push('aviso'); });
    explicarPermisoRechazado('camara', 'denegado', 'usa la galería.', jest.fn());
    explicarPermisoRechazado('ubicacion', 'bloqueado', 'toca el mapa.');
    expect(orden).toEqual(['teclado', 'aviso', 'teclado', 'aviso']);
  });

  test('se cierra antes de abrir la cámara o la galería', async () => {
    const cerrar = jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {});
    jest.mocked(launchCamera).mockImplementation(async () => {
      expect(cerrar).toHaveBeenCalledTimes(1);
      return { didCancel: true };
    });
    jest.mocked(launchImageLibrary).mockImplementation(async () => {
      expect(cerrar).toHaveBeenCalledTimes(2);
      return { didCancel: true };
    });
    await tomarFoto();
    await elegirDeGaleria();
    expect(cerrar).toHaveBeenCalledTimes(2);
  });

  test('si el teclado está visible espera a que se oculte (con límite de tiempo)', async () => {
    jest.spyOn(Keyboard, 'isVisible').mockReturnValue(true);
    jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {});
    const quitar = jest.fn();
    let alOcultar: (() => void) | undefined;
    jest.spyOn(Keyboard, 'addListener').mockImplementation(((_evento: string, oyente: () => void) => {
      alOcultar = oyente;
      return { remove: quitar };
    }) as never);
    const espera = cerrarTeclado();
    alOcultar?.();
    await espera;
    expect(quitar).toHaveBeenCalled();
  });
});

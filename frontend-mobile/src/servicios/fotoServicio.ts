import {
  Asset,
  CameraOptions,
  ImageLibraryOptions,
  ImagePickerResponse,
  launchCamera,
  launchImageLibrary,
} from 'react-native-image-picker';
import { FotoLocal } from './ecoServicios';
import { cerrarTeclado } from '../utilidades/teclado';

// El backend rechaza fotos de más de 5 MB.
const TAMANO_MAXIMO_BYTES = 5 * 1024 * 1024;

// Se reduce la foto a 1600 px y calidad 0,7: pesa unos cientos de KB y sigue viéndose bien.
const OPCIONES_COMUNES = {
  mediaType: 'photo' as const,
  maxWidth: 1600,
  maxHeight: 1600,
  quality: 0.7 as const,
};

const OPCIONES_CAMARA: CameraOptions = { ...OPCIONES_COMUNES, saveToPhotos: false, cameraType: 'back' };

// Solo JPEG o PNG, que son los formatos que acepta el backend.
const OPCIONES_GALERIA: ImageLibraryOptions = {
  ...OPCIONES_COMUNES,
  selectionLimit: 1,
  restrictMimeTypes: ['image/jpeg', 'image/png'],
};

// Resultado de elegir una foto: la foto, nada (el usuario canceló) o un mensaje de error.
export type ResultadoFoto =
  | { tipo: 'foto'; foto: FotoLocal }
  | { tipo: 'cancelado' }
  | { tipo: 'error'; mensaje: string };

// "permission" llega en iOS cuando se negó la cámara (o en Android si se quitó el permiso en los ajustes).
const MENSAJES_ERROR_FOTO: Partial<Record<string, string>> = {
  camera_unavailable: 'Este dispositivo no tiene una cámara disponible.',
  permission: 'Falta el permiso de cámara. Actívalo en los ajustes de la app o elige una foto de la galería.',
};

// Convierte la respuesta de la librería en el resultado de la app.
const procesarRespuesta = (respuesta: ImagePickerResponse): ResultadoFoto => {
  if (respuesta.didCancel) {
    return { tipo: 'cancelado' };
  }
  if (respuesta.errorCode) {
    return { tipo: 'error', mensaje: MENSAJES_ERROR_FOTO[respuesta.errorCode] ?? 'No se pudo obtener la foto.' };
  }
  const archivo: Asset | undefined = respuesta.assets?.[0];
  if (!archivo?.uri) {
    return { tipo: 'cancelado' };
  }
  if (archivo.fileSize && archivo.fileSize > TAMANO_MAXIMO_BYTES) {
    return { tipo: 'error', mensaje: 'La foto supera 5 MB. Elige otra.' };
  }
  const tipo = archivo.type === 'image/png' ? 'image/png' : 'image/jpeg';
  return {
    tipo: 'foto',
    foto: {
      uri: archivo.uri,
      tipo,
      nombre: archivo.fileName ?? (tipo === 'image/png' ? 'reporte.png' : 'reporte.jpg'),
    },
  };
};

// Abre la cámara. El permiso CAMERA se pide antes en la pantalla.
// Si la librería falla de forma inesperada se devuelve un error con mensaje, nunca una excepción.
export const tomarFoto = async (): Promise<ResultadoFoto> => {
  await cerrarTeclado();
  try {
    return procesarRespuesta(await launchCamera(OPCIONES_CAMARA));
  } catch {
    return { tipo: 'error', mensaje: 'No se pudo abrir la cámara.' };
  }
};

// Abre el selector de fotos del sistema: no necesita permiso de almacenamiento ni de galería.
export const elegirDeGaleria = async (): Promise<ResultadoFoto> => {
  await cerrarTeclado();
  try {
    return procesarRespuesta(await launchImageLibrary(OPCIONES_GALERIA));
  } catch {
    return { tipo: 'error', mensaje: 'No se pudo abrir la galería.' };
  }
};

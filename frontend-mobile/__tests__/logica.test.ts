import { AxiosError, AxiosHeaders } from 'axios';
import {
  esEditable,
  etiquetaEstado,
  siguientesEstadosReporte,
  siguientesEstadosSolicitud,
} from '../src/datos/estados';
import { CANECAS, canecaDeCategoria } from '../src/datos/guiaResiduos';
import { clasificarResiduo } from '../src/datos/reconocimientoResiduos';
import { nombreTipoProblema, TIPOS_PROBLEMA } from '../src/datos/tiposProblema';
import { Reporte, Solicitud } from '../src/modelos/modelos';
import { esErrorDeConexion, obtenerMensajeError } from '../src/servicios/clienteApi';
import { reporteAPeticion, solicitudAPeticion, urlFotoReporte } from '../src/servicios/ecoServicios';
import { textoANumero } from '../src/utilidades/formato';
import { validarReporte, validarSolicitud } from '../src/utilidades/validaciones';

// Error de Axios con respuesta del servidor (sin llamar a ningún servidor).
const errorConCuerpo = (estado: number, datos: unknown): AxiosError => {
  const configuracion = { headers: new AxiosHeaders() };
  return new AxiosError('error', 'ERR', configuracion, undefined, {
    status: estado, statusText: '', headers: {}, config: configuracion, data: datos,
  });
};

const reporteBase: Reporte = {
  id: 7,
  titulo: 'Basura',
  descripcion: 'Bolsas en el andén',
  estado: 'PENDIENTE',
  ubicacion: 'Calle 80',
  latitud: 4.69,
  longitud: -74.08,
  imagenUrl: 'Api/7/foto?f=abc.jpg',
  tipoProblemaId: 2,
  residuoId: null,
  puntoReciclajeId: 3,
};

describe('transiciones de estado (igual que TransicionesEstado de la app Java)', () => {
  test('un reporte pendiente pasa a en proceso o cancelado', () => {
    expect(siguientesEstadosReporte('PENDIENTE')).toEqual(['EN_PROCESO', 'CANCELADO']);
  });
  test('un reporte en proceso pasa a resuelto o cancelado', () => {
    expect(siguientesEstadosReporte('EN_PROCESO')).toEqual(['RESUELTO', 'CANCELADO']);
  });
  test('una solicitud en proceso pasa a completada o cancelada', () => {
    expect(siguientesEstadosSolicitud('EN_PROCESO')).toEqual(['COMPLETADA', 'CANCELADO']);
  });
  test('los estados finales no tienen transiciones', () => {
    expect(siguientesEstadosReporte('RESUELTO')).toEqual([]);
    expect(siguientesEstadosSolicitud('COMPLETADA')).toEqual([]);
    expect(siguientesEstadosSolicitud('CANCELADO')).toEqual([]);
  });
  test('solo se edita en PENDIENTE', () => {
    expect(esEditable('PENDIENTE')).toBe(true);
    expect(esEditable('EN_PROCESO')).toBe(false);
  });
  test('etiqueta legible', () => {
    expect(etiquetaEstado('EN_PROCESO')).toBe('En proceso');
  });
});

describe('clasificación local de residuos', () => {
  test('botella va en la bolsa blanca', () => {
    expect(clasificarResiduo('Botella de agua')).toBe(CANECAS.blanca);
  });
  test('reconoce palabras con o sin tilde', () => {
    expect(clasificarResiduo('cáscara de banano')).toBe(CANECAS.verde);
    expect(clasificarResiduo('cascara')).toBe(CANECAS.verde);
  });
  test('papel higiénico no va con el papel reciclable', () => {
    expect(clasificarResiduo('papel higiénico')).toBe(CANECAS.negra);
  });
  test('aceite y pilas van a un punto especial', () => {
    expect(clasificarResiduo('botella con aceite usado')).toBe(CANECAS.especial);
    expect(clasificarResiduo('pilas AA')).toBe(CANECAS.especial);
  });
  test('texto desconocido o muy corto no tiene sugerencia', () => {
    expect(clasificarResiduo('xyz123')).toBeNull();
    expect(clasificarResiduo('pa')).toBeNull();
  });
  test('relaciona las categorías del servidor con la guía', () => {
    expect(canecaDeCategoria('Peligrosos y posconsumo')).toBe(CANECAS.especial);
    expect(canecaDeCategoria('No aprovechables')).toBe(CANECAS.negra);
    expect(canecaDeCategoria('Aprovechables')).toBe(CANECAS.blanca);
  });
});

describe('validaciones de reportes y solicitudes', () => {
  test('el reporte exige tipo de problema', () => {
    expect(validarReporte(null, 'T', 'D', 'Calle 1', false)).toBe('Selecciona el tipo de problema.');
  });
  test('el reporte acepta solo coordenadas como ubicación', () => {
    expect(validarReporte(1, 'T', 'D', '', true)).toBe('');
  });
  test('el reporte exige alguna ubicación', () => {
    expect(validarReporte(1, 'T', 'D', '  ', false)).toBe('Escribe la dirección o usa el GPS o el mapa.');
  });
  test('la solicitud admite máximo dos decimales', () => {
    expect(validarSolicitud(1, 2.55, 'Calle 1')).toBe('');
    expect(validarSolicitud(1, 2.555, 'Calle 1')).toBe('La cantidad admite máximo dos decimales.');
  });
  test('la cantidad acepta coma decimal', () => {
    expect(textoANumero('2,5')).toBe(2.5);
    expect(Number.isNaN(textoANumero(''))).toBe(true);
  });
});

describe('contrato con el backend', () => {
  test('el cambio de estado conserva los datos y referencias del reporte', () => {
    expect(reporteAPeticion(reporteBase, 'EN_PROCESO')).toEqual({
      titulo: 'Basura',
      descripcion: 'Bolsas en el andén',
      ubicacion: 'Calle 80',
      latitud: 4.69,
      longitud: -74.08,
      tiposProblema: { id: 2 },
      residuo: null,
      puntosReciclaje: { id: 3 },
      estado: 'EN_PROCESO',
    });
  });
  test('el cambio de estado de una solicitud envía el residuo como referencia', () => {
    const solicitud: Solicitud = {
      id: 1, cantidad: 3, unidad: 'kg', direccion: 'Calle 2', estado: 'PENDIENTE', residuoId: 5,
    };
    expect(solicitudAPeticion(solicitud, 'COMPLETADA')).toMatchObject({ residuo: { id: 5 }, estado: 'COMPLETADA', observaciones: '' });
  });
  test('la foto se pide a la ruta protegida que entrega el backend', () => {
    expect(urlFotoReporte(reporteBase)).toMatch(/\/Api\/7\/foto\?f=abc\.jpg$/);
    expect(urlFotoReporte({ ...reporteBase, imagenUrl: null })).toBeNull();
  });
  test('usa el mensaje del backend en un 409', () => {
    const error = errorConCuerpo(409, { status: 409, mensaje: 'Solo se puede modificar un reporte en estado PENDIENTE' });
    expect(obtenerMensajeError(error)).toBe('Solo se puede modificar un reporte en estado PENDIENTE');
  });
  test('un error con respuesta no es un error de conexión', () => {
    expect(esErrorDeConexion(errorConCuerpo(500, {}))).toBe(false);
  });
  test('el catálogo local de tipos coincide con datos_ejemplo.sql (id 1 a 6)', () => {
    expect(TIPOS_PROBLEMA.map(tipo => tipo.id)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(nombreTipoProblema(99)).toBe('Tipo de problema no especificado');
  });
});

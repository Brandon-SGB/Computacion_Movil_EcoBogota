/**
 * @jest-environment node
 */
// Prueba de integración: usa el mismo código de la app (src/servicios) contra el backend real.
// NO corre con "npm test"; se ejecuta a mano con el backend encendido:
//
//   $env:ECO_CORREO_CIUDADANO="..."; $env:ECO_CLAVE_CIUDADANO="..."
//   $env:ECO_CORREO_ADMIN="...";     $env:ECO_CLAVE_ADMIN="..."
//   npx jest --testMatch "**/integracion/*.integracion.ts" --runInBand
//
// Las credenciales se leen de variables de entorno: nunca se escriben en el código.
// Crea un reporte y una solicitud de prueba y al final los elimina (eliminación lógica).
import { api, establecerToken } from '../src/servicios/clienteApi';
import { iniciarSesion } from '../src/servicios/autenticacionServicio';
import {
  actualizarReporte,
  actualizarSolicitud,
  crearReporte,
  eliminarReporte,
  eliminarSolicitud,
  enviarSolicitud,
  obtenerPuntosReciclaje,
  obtenerRecompensas,
  obtenerReporte,
  obtenerReportes,
  obtenerResiduos,
  obtenerSolicitudes,
  reporteAPeticion,
  solicitudAPeticion,
  subirFotoReporte,
} from '../src/servicios/ecoServicios';
import { obtenerMensajeError } from '../src/servicios/clienteApi';
import { siguientesEstadosReporte, siguientesEstadosSolicitud } from '../src/datos/estados';

const variable = (nombre: string): string => {
  const valor = process.env[nombre];
  if (!valor) {
    throw new Error(`Falta la variable de entorno ${nombre}`);
  }
  return valor;
};

// En Node se usa el adaptador HTTP de Axios (en el teléfono se usa el de React Native).
api.defaults.adapter = 'http';
if (process.env.ECO_URL) {
  api.defaults.baseURL = process.env.ECO_URL;
}

jest.setTimeout(60000);

describe('integración con el backend real', () => {
  let tokenCiudadano = '';
  let tokenAdmin = '';

  beforeAll(async () => {
    const ciudadano = await iniciarSesion(variable('ECO_CORREO_CIUDADANO'), variable('ECO_CLAVE_CIUDADANO'));
    expect(ciudadano.rol).toBe('CIUDADANO');
    tokenCiudadano = ciudadano.token;
    const admin = await iniciarSesion(variable('ECO_CORREO_ADMIN'), variable('ECO_CLAVE_ADMIN'));
    expect(admin.rol).toBe('ADMIN');
    tokenAdmin = admin.token;
  });

  test('catálogos con los datos de ejemplo', async () => {
    establecerToken(tokenCiudadano);
    expect((await obtenerResiduos()).length).toBeGreaterThan(0);
    const puntos = await obtenerPuntosReciclaje();
    expect(puntos.length).toBeGreaterThan(0);
    expect(puntos.every(punto => punto.latitud != null && punto.longitud != null)).toBe(true);
    expect((await obtenerRecompensas()).length).toBeGreaterThan(0);
  });

  test('reporte: crear, foto, editar, 409 tras cambio de estado y eliminar', async () => {
    establecerToken(tokenCiudadano);
    const creado = await crearReporte({
      titulo: 'Prueba de integración',
      descripcion: 'Reporte creado por la prueba automática',
      ubicacion: 'Calle 80 # 70-10',
      latitud: 4.6912345,
      longitud: -74.0823456,
      tiposProblema: { id: 1 },
    });
    expect(creado.estado).toBe('PENDIENTE');

    try {
      // JPEG mínimo: el backend valida los primeros bytes (FF D8 FF).
      const foto = await subirFotoReporteDesdeBytes(creado.id);
      expect(foto.imagenUrl).toContain(`Api/${creado.id}/foto?f=`);

      const editado = await actualizarReporte(creado.id, { ...reporteAPeticion(creado), titulo: 'Prueba editada' });
      expect(editado.titulo).toBe('Prueba editada');
      expect(editado.imagenUrl).toBe(foto.imagenUrl);

      establecerToken(tokenAdmin);
      const [siguiente] = siguientesEstadosReporte(editado.estado);
      const enProceso = await actualizarReporte(creado.id, reporteAPeticion(editado, siguiente));
      expect(enProceso.estado).toBe('EN_PROCESO');
      expect((await obtenerReportes()).some(reporte => reporte.id === creado.id)).toBe(true);

      establecerToken(tokenCiudadano);
      await expect(eliminarReporte(creado.id)).rejects.toMatchObject({ response: { status: 409 } });
      expect((await obtenerReporte(creado.id)).estado).toBe('EN_PROCESO');
    } finally {
      // Limpieza: aunque algo falle a mitad de camino, el reporte de prueba no queda activo.
      establecerToken(tokenAdmin);
      await eliminarReporte(creado.id).catch(() => undefined);
    }
    expect((await obtenerReportes()).some(reporte => reporte.id === creado.id)).toBe(false);
  });

  test('solicitud: crear, editar, cambiar estado (admin) y eliminar', async () => {
    establecerToken(tokenCiudadano);
    const [residuo] = await obtenerResiduos();
    const creada = await enviarSolicitud({
      cantidad: 2.5, unidad: 'kg', direccion: 'Calle 1 # 2-3', observaciones: 'Prueba', residuo: { id: residuo.id },
    });
    expect(creada.estado).toBe('PENDIENTE');
    const editada = await actualizarSolicitud(creada.id, { ...solicitudAPeticion(creada), cantidad: 3 });
    expect(Number(editada.cantidad)).toBe(3);

    establecerToken(tokenAdmin);
    const [siguiente] = siguientesEstadosSolicitud(editada.estado);
    expect((await actualizarSolicitud(creada.id, solicitudAPeticion(editada, siguiente))).estado).toBe('EN_PROCESO');
    await eliminarSolicitud(creada.id);
    expect((await obtenerSolicitudes()).some(solicitud => solicitud.id === creada.id)).toBe(false);
  });

  test('un ciudadano no puede usar rutas de administrador (403 con mensaje claro)', async () => {
    establecerToken(tokenCiudadano);
    const error = await api.get('/conuse/usuario').catch((e: unknown) => e);
    expect(obtenerMensajeError(error)).toContain('Acceso denegado');
  });
});

// En Node no existe el FormData de React Native con { uri }, así que la prueba sube los bytes
// directamente con la misma ruta y el mismo campo "foto" que usa subirFotoReporte.
const subirFotoReporteDesdeBytes = async (id: number) => {
  const formulario = new FormData();
  const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
  formulario.append('foto', new Blob([bytes], { type: 'image/jpeg' }), 'prueba.jpg');
  const respuesta = await api.post(`/Api/${id}/foto`, formulario, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return respuesta.data as Awaited<ReturnType<typeof subirFotoReporte>>;
};

package co.edu.uniminuto.Movil_EcoBogota.data.repository;

import android.content.Context;
import android.database.SQLException;
import android.util.Log;

import java.io.File;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

import co.edu.uniminuto.Movil_EcoBogota.data.local.dao.ReporteDAO;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Reporte;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.ReporteApi;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.ReportePeticion;
import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import okhttp3.ResponseBody;
import retrofit2.Response;

//CRUD 1 (R1): reportes ambientales contra /Api del backend, con caché SQLite de los listados (R3)
public class ReporteRepository extends RepositorioBase {

    private final ReporteDAO reporteDAO;
    private final CatalogoRepository catalogos;

    public ReporteRepository(Context context) {
        super(context);
        reporteDAO = new ReporteDAO(managerDB);
        catalogos = new CatalogoRepository(context);
    }

    //GET /Api/Reporte: el ciudadano recibe los suyos y el administrador todos. La respuesta reemplaza la
    //caché del ámbito; sin conexión se muestra lo guardado con aviso
    public void listar(String vista, CallbackRepositorio<List<Reporte>> callback) {
        long generacion = managerDB.getGeneracion();
        String ambito = ambito(vista);
        llamar(() -> api().listarReportes(),
                cuerpo -> {
                    List<Reporte> reportes = Mapeo.aReportes(cuerpo, catalogos.nombresTiposProblema());
                    if (ambito != null) {
                        try {
                            reporteDAO.reemplazarLista(ambito, reportes, generacion);
                        } catch (SQLException e) {
                            Log.i("cache", "no se pudo guardar los reportes: " + e.getClass().getSimpleName());
                        }
                    }
                    return Resultado.exito(reportes);
                },
                () -> {
                    List<Reporte> guardados = ambito == null ? java.util.Collections.emptyList() : reporteDAO.listar(ambito);
                    PoliticaCache.Decision decision = PoliticaCache.decidir(
                            PoliticaCache.ResultadoRed.ERROR_TRANSPORTE, !guardados.isEmpty());
                    return decision == PoliticaCache.Decision.MOSTRAR_CACHE_CON_AVISO
                            ? Resultado.desdeCache(guardados)
                            : Resultado.error(decision, 0, null);
                },
                callback);
    }

    //GET /Api/{id}: detalle (el backend valida que sea del usuario o que sea administrador).
    //Sin conexión se muestra la copia guardada en el listado propio
    public void obtener(long id, String vista, CallbackRepositorio<Reporte> callback) {
        String ambito = ambito(vista);
        llamar(() -> api().consultarReporte(id),
                cuerpo -> Resultado.exito(Mapeo.aReporte(cuerpo, catalogos.nombresTiposProblema())),
                () -> {
                    Reporte guardado = ambito == null ? null : reporteDAO.consultarPorId(ambito, id);
                    return guardado != null ? Resultado.desdeCache(guardado)
                            : Resultado.error(PoliticaCache.Decision.ERROR_SIN_CONEXION, 0, null);
                },
                callback);
    }

    //POST /Api: crea el reporte (el backend asigna el usuario, el estado PENDIENTE y las fechas).
    //Si hay foto se intenta subir (cambio 4 del backend); si el backend aún no lo permite, la foto queda
    //como evidencia en el teléfono asociada al id del reporte
    public void crear(ReportePeticion peticion, File foto, String vista, CallbackRepositorio<Reporte> callback) {
        long generacion = managerDB.getGeneracion();
        String ambito = ambito(vista);
        llamar(() -> api().crearReporte(peticion),
                cuerpo -> {
                    ReporteApi creado = cuerpo;
                    if (foto != null && creado != null) {
                        guardarEvidenciaLocal(creado.getId(), foto);
                        ReporteApi conFoto = subirFoto(creado.getId(), foto);
                        if (conFoto != null) {
                            creado = conFoto;
                        }
                    }
                    return guardarEnCache(creado, ambito, generacion);
                },
                null,
                callback);
    }

    //PUT /Api/{id} con el reporte completo: primero se lee el actual (GET) y se aplican los cambios
    public void actualizar(long id, Consumer<ReportePeticion> cambios, String vista, CallbackRepositorio<Reporte> callback) {
        long generacion = managerDB.getGeneracion();
        String ambito = ambito(vista);
        llamar(() -> api().consultarReporte(id),
                actual -> {
                    ReportePeticion peticion = ReportePeticion.desde(actual);
                    cambios.accept(peticion);
                    try {
                        Response<ReporteApi> respuesta = api().actualizarReporte(id, peticion).execute();
                        if (!respuesta.isSuccessful()) {
                            return errorHttp(respuesta);
                        }
                        return guardarEnCache(respuesta.body(), ambito, generacion);
                    } catch (IOException e) {
                        return Resultado.error(PoliticaCache.Decision.ERROR_SIN_CONEXION, 0, null);
                    }
                },
                null,
                callback);
    }

    //Cambio de estado del administrador (HU-08): PUT /Api/{id} con el mismo reporte y el estado nuevo
    public void cambiarEstado(long id, String nuevoEstado, String vista, CallbackRepositorio<Reporte> callback) {
        actualizar(id, peticion -> peticion.setEstado(nuevoEstado), vista, callback);
    }

    //DELETE /Api/{id}: borrado lógico en el backend; se quita de la caché y se borra la evidencia local
    public void eliminar(long id, String vista, CallbackRepositorio<Void> callback) {
        long generacion = managerDB.getGeneracion();
        String ambito = ambito(vista);
        llamar(() -> api().eliminarReporte(id),
                cuerpo -> {
                    if (ambito != null) {
                        reporteDAO.eliminarSiVigente(ambito, id, generacion);
                    }
                    File evidencia = archivoEvidencia(context, id);
                    if (evidencia.exists() && !evidencia.delete()) {
                        Log.i("camara", "no se pudo borrar la evidencia local");
                    }
                    return Resultado.<Void>exito(null);
                },
                null,
                callback);
    }

    //Descarga la foto publicada por el backend (imagenUrl) con el token de la sesión
    public void descargarFoto(String url, CallbackRepositorio<byte[]> callback) {
        llamar(() -> api().descargarArchivo(url),
                cuerpo -> {
                    try (ResponseBody body = cuerpo) {
                        return Resultado.exito(body == null ? null : body.bytes());
                    } catch (IOException e) {
                        return Resultado.error(PoliticaCache.Decision.ERROR_SIN_CONEXION, 0, null);
                    }
                },
                null,
                callback);
    }

    //Archivo de la evidencia guardada en el teléfono para un reporte (se borra al cerrar sesión)
    public static File archivoEvidencia(Context context, long idReporte) {
        return new File(carpetaEvidencias(context), "reporte_" + idReporte + ".jpg");
    }

    public static File carpetaEvidencias(Context context) {
        return new File(context.getFilesDir(), co.edu.uniminuto.Movil_EcoBogota.data.session.SessionManager.CARPETA_EVIDENCIAS);
    }

    private Resultado<Reporte> guardarEnCache(ReporteApi api, String ambito, long generacion) {
        if (api == null) {
            return Resultado.error(PoliticaCache.Decision.ERROR_SERVIDOR, 0, null);
        }
        Map<Long, String> tipos = catalogos.nombresTiposProblema();
        Reporte reporte = Mapeo.aReporte(api, tipos);
        if (ambito != null) {
            try {
                reporteDAO.guardarSiVigente(ambito, reporte, generacion);
            } catch (SQLException e) {
                Log.i("cache", "no se pudo guardar el reporte: " + e.getClass().getSimpleName());
            }
        }
        return Resultado.exito(reporte);
    }

    //POST multipart /Api/{id}/foto; devuelve null si el backend todavía no tiene la ruta o la rechaza
    private ReporteApi subirFoto(long id, File foto) {
        try {
            RequestBody cuerpo = RequestBody.create(foto, MediaType.parse("image/jpeg"));
            MultipartBody.Part parte = MultipartBody.Part.createFormData("foto", "foto.jpg", cuerpo);
            Response<ReporteApi> respuesta = api().subirFotoReporte(id, parte).execute();
            return respuesta.isSuccessful() ? respuesta.body() : null;
        } catch (IOException e) {
            Log.i("camara", "no se pudo subir la foto: " + e.getClass().getSimpleName());
            return null;
        }
    }

    private void guardarEvidenciaLocal(long id, File foto) {
        File destino = archivoEvidencia(context, id);
        File carpeta = destino.getParentFile();
        if (carpeta != null && !carpeta.exists() && !carpeta.mkdirs()) {
            return;
        }
        try (java.io.InputStream entrada = new java.io.FileInputStream(foto);
             java.io.OutputStream salida = new java.io.FileOutputStream(destino)) {
            byte[] bloque = new byte[8192];
            int leidos;
            while ((leidos = entrada.read(bloque)) != -1) {
                salida.write(bloque, 0, leidos);
            }
        } catch (IOException e) {
            Log.i("camara", "no se pudo guardar la evidencia: " + e.getClass().getSimpleName());
        }
    }
}

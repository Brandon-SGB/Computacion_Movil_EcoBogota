package co.edu.uniminuto.Movil_EcoBogota.data.repository;

import android.content.Context;
import android.database.SQLException;
import android.util.Log;

import java.io.IOException;
import java.util.Collections;
import java.util.List;
import java.util.function.Consumer;

import co.edu.uniminuto.Movil_EcoBogota.data.local.dao.SolicitudDAO;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Solicitud;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.SolicitudApi;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.SolicitudPeticion;
import retrofit2.Response;

//CRUD 2 (R1): solicitudes de recolección contra /api del backend, con caché SQLite de los listados (R3)
public class SolicitudRepository extends RepositorioBase {

    private final SolicitudDAO solicitudDAO;
    private final CatalogoRepository catalogos;

    public SolicitudRepository(Context context) {
        super(context);
        solicitudDAO = new SolicitudDAO(managerDB);
        catalogos = new CatalogoRepository(context);
    }

    //GET /api/solicitudesrecoleccion: el ciudadano recibe las suyas y el administrador todas
    public void listar(String vista, CallbackRepositorio<List<Solicitud>> callback) {
        long generacion = managerDB.getGeneracion();
        String ambito = ambito(vista);
        llamar(() -> api().listarSolicitudes(),
                cuerpo -> {
                    List<Solicitud> solicitudes = Mapeo.aSolicitudes(cuerpo, catalogos.nombresResiduos());
                    if (ambito != null) {
                        try {
                            solicitudDAO.reemplazarLista(ambito, solicitudes, generacion);
                        } catch (SQLException e) {
                            Log.i("cache", "no se pudo guardar las solicitudes: " + e.getClass().getSimpleName());
                        }
                    }
                    return Resultado.exito(solicitudes);
                },
                () -> {
                    List<Solicitud> guardadas = ambito == null ? Collections.emptyList() : solicitudDAO.listar(ambito);
                    PoliticaCache.Decision decision = PoliticaCache.decidir(
                            PoliticaCache.ResultadoRed.ERROR_TRANSPORTE, !guardadas.isEmpty());
                    return decision == PoliticaCache.Decision.MOSTRAR_CACHE_CON_AVISO
                            ? Resultado.desdeCache(guardadas)
                            : Resultado.error(decision, 0, null);
                },
                callback);
    }

    //GET /api/{id}; sin conexión se muestra la copia guardada
    public void obtener(long id, String vista, CallbackRepositorio<Solicitud> callback) {
        String ambito = ambito(vista);
        llamar(() -> api().consultarSolicitud(id),
                cuerpo -> Resultado.exito(Mapeo.aSolicitud(cuerpo, catalogos.nombresResiduos())),
                () -> {
                    Solicitud guardada = ambito == null ? null : solicitudDAO.consultarPorId(ambito, id);
                    return guardada != null ? Resultado.desdeCache(guardada)
                            : Resultado.error(PoliticaCache.Decision.ERROR_SIN_CONEXION, 0, null);
                },
                callback);
    }

    //POST /api: el backend asigna el usuario, el estado PENDIENTE y las fechas
    public void crear(SolicitudPeticion peticion, String vista, CallbackRepositorio<Solicitud> callback) {
        long generacion = managerDB.getGeneracion();
        String ambito = ambito(vista);
        llamar(() -> api().crearSolicitud(peticion),
                cuerpo -> guardarEnCache(cuerpo, ambito, generacion),
                null,
                callback);
    }

    //PUT /api/{id} con la solicitud completa: se lee la actual y se aplican los cambios
    public void actualizar(long id, Consumer<SolicitudPeticion> cambios, String vista,
                           CallbackRepositorio<Solicitud> callback) {
        long generacion = managerDB.getGeneracion();
        String ambito = ambito(vista);
        llamar(() -> api().consultarSolicitud(id),
                actual -> {
                    SolicitudPeticion peticion = SolicitudPeticion.desde(actual);
                    cambios.accept(peticion);
                    try {
                        Response<SolicitudApi> respuesta = api().actualizarSolicitud(id, peticion).execute();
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

    //Cambio de estado del administrador (HU-13)
    public void cambiarEstado(long id, String nuevoEstado, String vista, CallbackRepositorio<Solicitud> callback) {
        actualizar(id, peticion -> peticion.setEstado(nuevoEstado), vista, callback);
    }

    //DELETE /api/{id}: borrado lógico en el backend y se quita de la caché
    public void eliminar(long id, String vista, CallbackRepositorio<Void> callback) {
        long generacion = managerDB.getGeneracion();
        String ambito = ambito(vista);
        llamar(() -> api().eliminarSolicitud(id),
                cuerpo -> {
                    if (ambito != null) {
                        solicitudDAO.eliminarSiVigente(ambito, id, generacion);
                    }
                    return Resultado.<Void>exito(null);
                },
                null,
                callback);
    }

    private Resultado<Solicitud> guardarEnCache(SolicitudApi api, String ambito, long generacion) {
        if (api == null) {
            return Resultado.error(PoliticaCache.Decision.ERROR_SERVIDOR, 0, null);
        }
        Solicitud solicitud = Mapeo.aSolicitud(api, catalogos.nombresResiduos());
        if (ambito != null) {
            try {
                solicitudDAO.guardarSiVigente(ambito, solicitud, generacion);
            } catch (SQLException e) {
                Log.i("cache", "no se pudo guardar la solicitud: " + e.getClass().getSimpleName());
            }
        }
        return Resultado.exito(solicitud);
    }
}

package co.edu.uniminuto.Movil_EcoBogota.data.remote;

import java.util.List;

import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.CatalogoApi;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.LoginPeticion;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.LoginRespuesta;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.PuntoReciclajeApi;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.RegistroPeticion;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.ReporteApi;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.ReportePeticion;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.SolicitudApi;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.SolicitudPeticion;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.UsuarioRespuesta;
import okhttp3.MultipartBody;
import okhttp3.ResponseBody;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.DELETE;
import retrofit2.http.GET;
import retrofit2.http.Header;
import retrofit2.http.Headers;
import retrofit2.http.Multipart;
import retrofit2.http.POST;
import retrofit2.http.PUT;
import retrofit2.http.Part;
import retrofit2.http.Path;
import retrofit2.http.Url;

//Endpoints del backend EcoBogotá tal como están publicados (las rutas del backend no se cambian:
///auth, /Api para reportes, /api para solicitudes, /concat, /conres, /conpre y /conuse).
//Las rutas van sin "/" inicial para que se sumen a API_BASE_URL.
public interface ApiService {

    //Autenticación (pública)
    @Headers(AuthInterceptor.ENCABEZADO_SIN_AUTH + ": true")
    @POST("auth/login")
    Call<LoginRespuesta> login(@Body LoginPeticion peticion);

    //Registro público de ciudadanos: ruta nueva propuesta al backend (cambio 2); hoy responde 401/403
    @Headers(AuthInterceptor.ENCABEZADO_SIN_AUTH + ": true")
    @POST("auth/registro")
    Call<UsuarioRespuesta> registrar(@Body RegistroPeticion peticion);

    //Consulta del usuario por correo (solo ADMIN). Tras el login se usa para conocer el rol:
    //200 es administrador y 403 es ciudadano. El token se envía en este encabezado porque aún no se guarda
    @GET("conuse/correo/{correo}")
    Call<UsuarioRespuesta> consultarUsuarioPorCorreo(@Header(AuthInterceptor.ENCABEZADO_AUTORIZACION) String autorizacion,
                                                     @Path("correo") String correo);

    //CRUD 1: reportes. El ciudadano recibe solo los suyos; el administrador, todos
    @GET("Api/Reporte")
    Call<List<ReporteApi>> listarReportes();

    @GET("Api/{id}")
    Call<ReporteApi> consultarReporte(@Path("id") long id);

    @POST("Api")
    Call<ReporteApi> crearReporte(@Body ReportePeticion peticion);

    @PUT("Api/{id}")
    Call<ReporteApi> actualizarReporte(@Path("id") long id, @Body ReportePeticion peticion);

    @DELETE("Api/{id}")
    Call<Void> eliminarReporte(@Path("id") long id);

    //Foto del reporte: ruta nueva propuesta al backend (cambio 4). Mientras no exista, la foto queda en el teléfono
    @Multipart
    @POST("Api/{id}/foto")
    Call<ReporteApi> subirFotoReporte(@Path("id") long id, @Part MultipartBody.Part foto);

    //Descarga de la foto cuando el backend devuelve imagenUrl (protegida con el mismo token)
    @GET
    Call<ResponseBody> descargarArchivo(@Url String url);

    //CRUD 2: solicitudes de recolección
    @GET("api/solicitudesrecoleccion")
    Call<List<SolicitudApi>> listarSolicitudes();

    @GET("api/{id}")
    Call<SolicitudApi> consultarSolicitud(@Path("id") long id);

    @POST("api")
    Call<SolicitudApi> crearSolicitud(@Body SolicitudPeticion peticion);

    @PUT("api/{id}")
    Call<SolicitudApi> actualizarSolicitud(@Path("id") long id, @Body SolicitudPeticion peticion);

    @DELETE("api/{id}")
    Call<Void> eliminarSolicitud(@Path("id") long id);

    //Catálogos
    @GET("conres/residuo")
    Call<List<CatalogoApi>> listarResiduos();

    //Tipos de problema: ruta nueva propuesta al backend (cambio 3); si no existe se usa la lista local
    @GET("concat/tiposproblema")
    Call<List<CatalogoApi>> listarTiposProblema();

    @GET("conpre/puntosreciclaje")
    Call<List<PuntoReciclajeApi>> listarPuntos();
}

package co.edu.uniminuto.Movil_EcoBogota.data.repository;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;

import androidx.annotation.NonNull;

import com.google.gson.Gson;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.Supplier;

import co.edu.uniminuto.Movil_EcoBogota.data.local.AmbitoCache;
import co.edu.uniminuto.Movil_EcoBogota.data.local.ManagerDB;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.ApiService;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.RetrofitClient;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.ErrorApi;
import co.edu.uniminuto.Movil_EcoBogota.data.session.SessionManager;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

//Base de los repositorios: Retrofit con enqueue, SQLite en un hilo aparte y entrega del resultado en el hilo principal
public abstract class RepositorioBase {

    //Un solo hilo para SQLite: ninguna consulta a la base corre en el hilo principal
    protected static final ExecutorService EJECUTOR = Executors.newSingleThreadExecutor();
    private static final Handler HILO_PRINCIPAL = new Handler(Looper.getMainLooper());
    private static final Gson GSON = new Gson();

    protected final Context context;
    protected final ManagerDB managerDB;
    protected final SessionManager sesion;

    //Servicio Retrofit; se crea al primer uso para que una URL faltante se informe como error y no cierre la app
    private ApiService api;

    //Procesa en el hilo de SQLite una respuesta 2xx
    protected interface AlExito<A, T> {
        Resultado<T> procesar(A cuerpo);
    }

    //Resuelve en el hilo de SQLite un error de transporte (sin conexión o servidor apagado)
    protected interface SinRed<T> {
        Resultado<T> procesar();
    }

    protected RepositorioBase(Context context) {
        this.context = context.getApplicationContext();
        this.managerDB = ManagerDB.getInstance(this.context);
        this.sesion = SessionManager.getInstance(this.context);
    }

    protected synchronized ApiService api() {
        if (api == null) {
            api = RetrofitClient.getRetrofit(context).create(ApiService.class);
        }
        return api;
    }

    //Ámbito de la caché privada de la sesión actual; null si no hay sesión completa
    protected String ambito(String vista) {
        try {
            return AmbitoCache.deCuenta(sesion.obtenerCorreo(), sesion.obtenerRol(), vista);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    protected <T> void entregar(CallbackRepositorio<T> callback, Resultado<T> resultado) {
        HILO_PRINCIPAL.post(() -> callback.alTerminar(resultado));
    }

    //Envía la petición y traduce la respuesta: 2xx -> alExito; 4xx/5xx -> error según el código;
    //fallo de transporte -> sinRed (caché) o error sin conexión
    protected <A, T> void llamar(Supplier<Call<A>> fabrica, AlExito<A, T> alExito, SinRed<T> sinRed,
                                 CallbackRepositorio<T> callback) {
        Call<A> llamada;
        try {
            llamada = fabrica.get();
        } catch (IllegalStateException e) {
            //Falta API_BASE_URL en local.properties
            Log.i("api", "servicio no configurado: " + e.getMessage());
            entregar(callback, Resultado.error(PoliticaCache.Decision.ERROR_SERVIDOR, 0, e.getMessage()));
            return;
        }
        llamada.enqueue(new Callback<A>() {
            @Override
            public void onResponse(@NonNull Call<A> call, @NonNull Response<A> respuesta) {
                EJECUTOR.execute(() -> entregar(callback, procesarRespuesta(respuesta, alExito)));
            }

            @Override
            public void onFailure(@NonNull Call<A> call, @NonNull Throwable error) {
                Log.i("api", "sin respuesta del servidor: " + error.getClass().getSimpleName());
                EJECUTOR.execute(() -> {
                    Resultado<T> resultado;
                    try {
                        resultado = sinRed != null ? sinRed.procesar()
                                : Resultado.error(PoliticaCache.Decision.ERROR_SIN_CONEXION, 0, null);
                    } catch (RuntimeException e) {
                        Log.i("cache", "no se pudo leer la caché: " + e.getClass().getSimpleName());
                        resultado = Resultado.error(PoliticaCache.Decision.ERROR_SIN_CONEXION, 0, null);
                    }
                    entregar(callback, resultado);
                });
            }
        });
    }

    private <A, T> Resultado<T> procesarRespuesta(Response<A> respuesta, AlExito<A, T> alExito) {
        if (respuesta.isSuccessful()) {
            try {
                return alExito.procesar(respuesta.body());
            } catch (RuntimeException e) {
                Log.i("api", "respuesta no válida: " + e.getClass().getSimpleName());
                return Resultado.error(PoliticaCache.Decision.ERROR_SERVIDOR, 0, null);
            }
        }
        return errorHttp(respuesta);
    }

    //Error HTTP: 401 sesión cerrada (el AuthInterceptor ya la invalidó), 403 sin permisos, otro código error
    protected static <T> Resultado<T> errorHttp(Response<?> respuesta) {
        int codigo = respuesta.code();
        PoliticaCache.Decision decision = PoliticaCache.decidir(PoliticaCache.desdeCodigoHttp(codigo), false);
        return Resultado.error(decision, codigo, leerMensaje(respuesta));
    }

    //Mensaje del cuerpo de error del backend ({"status", "error", "mensaje"}); null si no se puede leer
    static String leerMensaje(Response<?> respuesta) {
        try (okhttp3.ResponseBody cuerpo = respuesta.errorBody()) {
            if (cuerpo == null) {
                return null;
            }
            ErrorApi error = GSON.fromJson(cuerpo.charStream(), ErrorApi.class);
            return error == null ? null : error.getMensaje();
        } catch (Exception e) {
            return null;
        }
    }
}

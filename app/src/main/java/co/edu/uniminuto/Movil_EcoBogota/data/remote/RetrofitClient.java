package co.edu.uniminuto.Movil_EcoBogota.data.remote;

import android.content.Context;

import co.edu.uniminuto.Movil_EcoBogota.BuildConfig;
import co.edu.uniminuto.Movil_EcoBogota.data.session.SessionManager;
import okhttp3.OkHttpClient;
import okhttp3.logging.HttpLoggingInterceptor;
import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

//Cliente Retrofit único para las peticiones al backend
public class RetrofitClient {

    //URL del backend definida en local.properties (API_BASE_URL); no se escribe ninguna IP en el código
    private static final String BASE_URL = BuildConfig.API_BASE_URL;

    //Instancia única de Retrofit, se crea la primera vez que se solicita
    private static Retrofit retrofit;

    private RetrofitClient() {
    }

    //Método que devuelve la instancia única de Retrofit
    public static synchronized Retrofit getRetrofit(Context context) {
        if (retrofit == null) {
            retrofit = crearRetrofit(context, BASE_URL);
        }
        return retrofit;
    }

    //Método que construye Retrofit; la URL se valida antes de usar el contexto
    static Retrofit crearRetrofit(Context context, String urlBase) {
        validarUrlBase(urlBase);
        OkHttpClient cliente = new OkHttpClient.Builder()
                .addInterceptor(new AuthInterceptor(SessionManager.getInstance(context)))
                .addInterceptor(crearLoggingInterceptor())
                .build();
        return new Retrofit.Builder()
                .baseUrl(urlBase)
                .client(cliente)
                .addConverterFactory(GsonConverterFactory.create())
                .build();
    }

    //La URL es obligatoria y debe terminar en "/" (requisito de Retrofit)
    static void validarUrlBase(String urlBase) {
        if (urlBase == null || urlBase.trim().isEmpty()) {
            throw new IllegalStateException(
                    "Falta API_BASE_URL en local.properties (ejemplo: API_BASE_URL=http://10.0.2.2:8080/)");
        }
        if (!urlBase.endsWith("/")) {
            throw new IllegalStateException("API_BASE_URL en local.properties debe terminar en \"/\"");
        }
    }

    //Método que crea el interceptor de registro según el tipo de compilación
    static HttpLoggingInterceptor crearLoggingInterceptor() {
        return crearLoggingInterceptor(BuildConfig.DEBUG);
    }

    //BASIC en depuración (sin encabezados ni cuerpos, así no se registra el token); NONE en release
    static HttpLoggingInterceptor crearLoggingInterceptor(boolean depuracion) {
        HttpLoggingInterceptor logging = new HttpLoggingInterceptor();
        logging.setLevel(depuracion ? HttpLoggingInterceptor.Level.BASIC : HttpLoggingInterceptor.Level.NONE);
        return logging;
    }
}

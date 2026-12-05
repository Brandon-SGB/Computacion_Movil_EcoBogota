package co.edu.uniminuto.Movil_EcoBogota.data.remote;

import org.junit.Test;

import okhttp3.logging.HttpLoggingInterceptor;

import static org.junit.Assert.assertEquals;

//Pruebas locales del cliente Retrofit
public class RetrofitClientTest {

    //En las pruebas de depuración el interceptor de registro debe quedar en nivel BASIC
    @Test
    public void interceptorDeRegistro_tieneNivelBasic() {
        HttpLoggingInterceptor logging = RetrofitClient.crearLoggingInterceptor();
        assertEquals(HttpLoggingInterceptor.Level.BASIC, logging.getLevel());
    }

    //En release no se registra nada
    @Test
    public void interceptorDeRegistro_enRelease_tieneNivelNone() {
        HttpLoggingInterceptor logging = RetrofitClient.crearLoggingInterceptor(false);
        assertEquals(HttpLoggingInterceptor.Level.NONE, logging.getLevel());
    }

    //Con la URL vacía (API_BASE_URL sin definir) no se debe poder construir Retrofit
    @Test(expected = IllegalStateException.class)
    public void obtenerRetrofit_conBaseUrlVacia_lanzaExcepcion() {
        RetrofitClient.crearRetrofit(null, "");
    }

    @Test(expected = IllegalStateException.class)
    public void obtenerRetrofit_conBaseUrlNula_lanzaExcepcion() {
        RetrofitClient.crearRetrofit(null, null);
    }

    //Retrofit exige que la URL base termine en "/"
    @Test(expected = IllegalStateException.class)
    public void urlBaseSinBarraFinal_lanzaExcepcion() {
        RetrofitClient.validarUrlBase("http://10.0.2.2:8080");
    }

    @Test
    public void urlBaseConBarraFinal_esValida() {
        RetrofitClient.validarUrlBase("http://10.0.2.2:8080/");
    }
}

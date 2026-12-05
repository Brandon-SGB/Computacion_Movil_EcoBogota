package co.edu.uniminuto.Movil_EcoBogota.data.repository;

import org.junit.Test;

import co.edu.uniminuto.Movil_EcoBogota.data.repository.PoliticaCache.Decision;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.PoliticaCache.ResultadoRed;

import static org.junit.Assert.assertEquals;

//Pruebas locales de la decisión "mostrar caché o error"
public class PoliticaCacheTest {

    @Test
    public void respuestaExitosa_muestraDatosDeLaRed() {
        assertEquals(Decision.MOSTRAR_RED, PoliticaCache.decidir(ResultadoRed.EXITO, true));
        assertEquals(Decision.MOSTRAR_RED, PoliticaCache.decidir(ResultadoRed.EXITO, false));
    }

    @Test
    public void sinConexionConCache_muestraCacheConAviso() {
        assertEquals(Decision.MOSTRAR_CACHE_CON_AVISO, PoliticaCache.decidir(ResultadoRed.ERROR_TRANSPORTE, true));
    }

    //Caché vacía y error se distinguen de "sin resultados"
    @Test
    public void sinConexionSinCache_muestraErrorSinConexion() {
        assertEquals(Decision.ERROR_SIN_CONEXION, PoliticaCache.decidir(ResultadoRed.ERROR_TRANSPORTE, false));
    }

    @Test
    public void respuesta401_noUsaCache() {
        assertEquals(Decision.SESION_CERRADA, PoliticaCache.decidir(ResultadoRed.NO_AUTORIZADO, true));
    }

    @Test
    public void respuesta403_noUsaCacheNiCierraSesion() {
        assertEquals(Decision.SIN_PERMISOS, PoliticaCache.decidir(ResultadoRed.PROHIBIDO, true));
    }

    @Test
    public void errorDelServidor_noUsaCache() {
        assertEquals(Decision.ERROR_SERVIDOR, PoliticaCache.decidir(ResultadoRed.ERROR_HTTP, true));
    }

    @Test
    public void codigosHttp_seTraducen() {
        assertEquals(ResultadoRed.EXITO, PoliticaCache.desdeCodigoHttp(200));
        assertEquals(ResultadoRed.EXITO, PoliticaCache.desdeCodigoHttp(204));
        assertEquals(ResultadoRed.NO_AUTORIZADO, PoliticaCache.desdeCodigoHttp(401));
        assertEquals(ResultadoRed.PROHIBIDO, PoliticaCache.desdeCodigoHttp(403));
        assertEquals(ResultadoRed.ERROR_HTTP, PoliticaCache.desdeCodigoHttp(404));
        assertEquals(ResultadoRed.ERROR_HTTP, PoliticaCache.desdeCodigoHttp(500));
    }
}

package co.edu.uniminuto.Movil_EcoBogota.ui;

import org.junit.Test;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.PoliticaCache;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

//Pruebas locales de los mensajes de los listados según la decisión de la política de caché
public class ListadoViewModelTest {

    //Sin conexión y sin datos guardados se informa que no se pudo conectar
    @Test
    public void sinConexionSinCache_informaSinServidor() {
        assertEquals(R.string.error_sin_conexion_servidor,
                MensajesError.idMensaje(PoliticaCache.Decision.ERROR_SIN_CONEXION, 0));
    }

    //401 y 403 tienen su propio mensaje
    @Test
    public void sesionYPermisos_tienenSuMensaje() {
        assertEquals(R.string.error_sesion_expirada, MensajesError.idMensaje(PoliticaCache.Decision.SESION_CERRADA, 401));
        assertEquals(R.string.error_sin_permisos, MensajesError.idMensaje(PoliticaCache.Decision.SIN_PERMISOS, 403));
    }

    //Un error del servidor usa el mensaje del código; sin código, el servicio no está disponible
    @Test
    public void errorServidor_segunCodigo() {
        assertEquals(R.string.error_conflicto, MensajesError.idMensaje(PoliticaCache.Decision.ERROR_SERVIDOR, 409));
        assertEquals(R.string.error_operacion, MensajesError.idMensaje(PoliticaCache.Decision.ERROR_SERVIDOR, 500));
        assertEquals(R.string.error_servicio_no_disponible, MensajesError.idMensaje(PoliticaCache.Decision.ERROR_SERVIDOR, 0));
    }

    //El mensaje del backend se muestra solo en 400, 404 y 409
    @Test
    public void mensajeServidor_soloEnValidacionYConflicto() {
        assertTrue(MensajesError.usarMensajeServidor(400, "La direccion es obligatoria"));
        assertTrue(MensajesError.usarMensajeServidor(409, "No se puede actualizar"));
        assertFalse(MensajesError.usarMensajeServidor(500, "Error interno"));
        assertFalse(MensajesError.usarMensajeServidor(400, " "));
        assertFalse(MensajesError.usarMensajeServidor(400, null));
    }
}

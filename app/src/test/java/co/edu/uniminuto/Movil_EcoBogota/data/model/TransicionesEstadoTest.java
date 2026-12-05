package co.edu.uniminuto.Movil_EcoBogota.data.model;

import org.junit.Test;

import java.util.Arrays;
import java.util.Collections;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

//Pruebas locales de las transiciones de estado permitidas (HU-08, HU-13)
public class TransicionesEstadoTest {

    @Test
    public void reportePendiente_pasaAEnProcesoORechazado() {
        assertEquals(Arrays.asList("EN_PROCESO", "RECHAZADO"), TransicionesEstado.siguientesReporte("PENDIENTE"));
    }

    @Test
    public void reporteEnProceso_pasaAResueltoORechazado() {
        assertEquals(Arrays.asList("RESUELTO", "RECHAZADO"), TransicionesEstado.siguientesReporte("EN_PROCESO"));
    }

    @Test
    public void reporteFinal_noTieneTransiciones() {
        assertEquals(Collections.emptyList(), TransicionesEstado.siguientesReporte("RESUELTO"));
        assertEquals(Collections.emptyList(), TransicionesEstado.siguientesReporte("RECHAZADO"));
        assertEquals(Collections.emptyList(), TransicionesEstado.siguientesReporte(null));
    }

    @Test
    public void solicitudPendiente_pasaAProgramadaOCancelada() {
        assertEquals(Arrays.asList("PROGRAMADA", "CANCELADA"), TransicionesEstado.siguientesSolicitud("PENDIENTE"));
    }

    @Test
    public void solicitudProgramada_pasaARecolectadaOCancelada() {
        assertEquals(Arrays.asList("RECOLECTADA", "CANCELADA"), TransicionesEstado.siguientesSolicitud("PROGRAMADA"));
    }

    @Test
    public void solicitudFinal_noTieneTransiciones() {
        assertEquals(Collections.emptyList(), TransicionesEstado.siguientesSolicitud("RECOLECTADA"));
        assertEquals(Collections.emptyList(), TransicionesEstado.siguientesSolicitud("CANCELADA"));
    }

    //Los estados de reportes no aplican a solicitudes y viceversa
    @Test
    public void estadosDeOtroTipo_noTienenTransiciones() {
        assertEquals(Collections.emptyList(), TransicionesEstado.siguientesSolicitud("EN_PROCESO"));
        assertEquals(Collections.emptyList(), TransicionesEstado.siguientesReporte("PROGRAMADA"));
    }

    @Test
    public void soloPendiente_esEditable() {
        assertTrue(TransicionesEstado.esEditable("PENDIENTE"));
        assertFalse(TransicionesEstado.esEditable("EN_PROCESO"));
        assertFalse(TransicionesEstado.esEditable("PROGRAMADA"));
        assertFalse(TransicionesEstado.esEditable(null));
    }
}

package co.edu.uniminuto.Movil_EcoBogota.data.model;

import org.junit.Test;

import java.util.Arrays;
import java.util.Collections;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

//Pruebas locales de las transiciones de estado permitidas (HU-08, HU-13) con los estados del backend
public class TransicionesEstadoTest {

    @Test
    public void reportePendiente_pasaAEnProcesoOCancelado() {
        assertEquals(Arrays.asList("EN_PROCESO", "CANCELADO"), TransicionesEstado.siguientesReporte("PENDIENTE"));
    }

    @Test
    public void reporteEnProceso_pasaAResueltoOCancelado() {
        assertEquals(Arrays.asList("RESUELTO", "CANCELADO"), TransicionesEstado.siguientesReporte("EN_PROCESO"));
    }

    @Test
    public void reporteFinal_noTieneTransiciones() {
        assertEquals(Collections.emptyList(), TransicionesEstado.siguientesReporte("RESUELTO"));
        assertEquals(Collections.emptyList(), TransicionesEstado.siguientesReporte("CANCELADO"));
        assertEquals(Collections.emptyList(), TransicionesEstado.siguientesReporte(null));
    }

    @Test
    public void solicitudPendiente_pasaAEnProcesoOCancelado() {
        assertEquals(Arrays.asList("EN_PROCESO", "CANCELADO"), TransicionesEstado.siguientesSolicitud("PENDIENTE"));
    }

    @Test
    public void solicitudEnProceso_pasaACompletadaOCancelado() {
        assertEquals(Arrays.asList("COMPLETADA", "CANCELADO"), TransicionesEstado.siguientesSolicitud("EN_PROCESO"));
    }

    @Test
    public void solicitudFinal_noTieneTransiciones() {
        assertEquals(Collections.emptyList(), TransicionesEstado.siguientesSolicitud("COMPLETADA"));
        assertEquals(Collections.emptyList(), TransicionesEstado.siguientesSolicitud("CANCELADO"));
    }

    //Los estados finales de un tipo no aplican al otro
    @Test
    public void estadosDeOtroTipo_noTienenTransiciones() {
        assertEquals(Collections.emptyList(), TransicionesEstado.siguientesSolicitud("RESUELTO"));
        assertEquals(Collections.emptyList(), TransicionesEstado.siguientesReporte("COMPLETADA"));
    }

    @Test
    public void soloPendiente_esEditable() {
        assertTrue(TransicionesEstado.esEditable("PENDIENTE"));
        assertFalse(TransicionesEstado.esEditable("EN_PROCESO"));
        assertFalse(TransicionesEstado.esEditable("CANCELADO"));
        assertFalse(TransicionesEstado.esEditable(null));
    }
}

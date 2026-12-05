package co.edu.uniminuto.Movil_EcoBogota.ui;

import org.junit.Test;

import co.edu.uniminuto.Movil_EcoBogota.R;

import static org.junit.Assert.assertEquals;

//Pruebas locales de la lógica de administración (HU-08, HU-13)
public class GestionViewModelTest {

    //Sin conexión la actualización de estado no se envía
    @Test
    public void actualizarEstado_sinConexion_informaSinInternet() {
        assertEquals(R.string.conexion_no_disponible, GestionViewModel.validarCambio(true, "EN_PROCESO", false));
    }

    //Se necesita un registro seleccionado y un estado de destino
    @Test
    public void actualizarEstado_sinSeleccionOSinEstado_noSeEnvia() {
        assertEquals(R.string.error_seleccione_registro, GestionViewModel.validarCambio(false, "EN_PROCESO", true));
        assertEquals(R.string.error_sin_transiciones, GestionViewModel.validarCambio(true, null, true));
        assertEquals(FormularioViewModel.VALIDO, GestionViewModel.validarCambio(true, "EN_PROCESO", true));
    }

    //Un 403 se informa como falta de permisos
    @Test
    public void respuesta403_informaSinPermisos() {
        assertEquals(R.string.error_sin_permisos, GestionViewModel.obtenerMensajeError(403));
    }

    //Otros errores se informan de forma general
    @Test
    public void otraRespuesta_informaErrorGeneral() {
        assertEquals(R.string.error_operacion, GestionViewModel.obtenerMensajeError(500));
    }

    //Cada código del contrato tiene su mensaje para el usuario
    @Test
    public void codigosDeError_tienenSuMensaje() {
        assertEquals(R.string.error_validacion, GestionViewModel.obtenerMensajeError(400));
        assertEquals(R.string.error_sesion_expirada, GestionViewModel.obtenerMensajeError(401));
        assertEquals(R.string.error_no_encontrado, GestionViewModel.obtenerMensajeError(404));
        assertEquals(R.string.error_conflicto, GestionViewModel.obtenerMensajeError(409));
        assertEquals(R.string.error_foto_muy_grande, GestionViewModel.obtenerMensajeError(413));
    }
}

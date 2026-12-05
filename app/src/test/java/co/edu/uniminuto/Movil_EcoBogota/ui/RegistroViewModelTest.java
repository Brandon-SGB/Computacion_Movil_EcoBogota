package co.edu.uniminuto.Movil_EcoBogota.ui;

import org.junit.Test;

import co.edu.uniminuto.Movil_EcoBogota.R;

import static org.junit.Assert.assertEquals;

//Pruebas locales de las validaciones del registro (HU-01)
public class RegistroViewModelTest {

    @Test
    public void nombresVacios_sonObligatorios() {
        assertEquals(R.string.error_nombres_obligatorios, RegistroViewModel.validarNombres(""));
        assertEquals(R.string.error_nombres_obligatorios, RegistroViewModel.validarNombres("   "));
        assertEquals(R.string.error_nombres_obligatorios, RegistroViewModel.validarNombres(null));
    }

    @Test
    public void nombresEscritos_sonValidos() {
        assertEquals(FormularioViewModel.VALIDO, RegistroViewModel.validarNombres("Ana María"));
    }

    @Test
    public void apellidosVacios_sonObligatorios() {
        assertEquals(R.string.error_apellidos_obligatorios, RegistroViewModel.validarApellidos(""));
        assertEquals(R.string.error_apellidos_obligatorios, RegistroViewModel.validarApellidos(null));
    }

    @Test
    public void apellidosEscritos_sonValidos() {
        assertEquals(FormularioViewModel.VALIDO, RegistroViewModel.validarApellidos("Pérez Gómez"));
    }

    @Test
    public void contrasenaVacia_esObligatoria() {
        assertEquals(R.string.error_contrasena_obligatoria, RegistroViewModel.validarContrasena(""));
        assertEquals(R.string.error_contrasena_obligatoria, RegistroViewModel.validarContrasena(null));
    }

    @Test
    public void contrasenaDeSieteCaracteres_esMuyCorta() {
        assertEquals(R.string.error_contrasena_minima, RegistroViewModel.validarContrasena("1234567"));
    }

    @Test
    public void contrasenaDeOchoCaracteres_esValida() {
        assertEquals(FormularioViewModel.VALIDO, RegistroViewModel.validarContrasena("12345678"));
    }

    @Test
    public void confirmacionVacia_esObligatoria() {
        assertEquals(R.string.error_confirmacion_obligatoria, RegistroViewModel.validarConfirmacion("12345678", ""));
        assertEquals(R.string.error_confirmacion_obligatoria, RegistroViewModel.validarConfirmacion("12345678", null));
    }

    @Test
    public void confirmacionDiferente_noCoincide() {
        assertEquals(R.string.error_confirmacion_diferente, RegistroViewModel.validarConfirmacion("12345678", "12345679"));
        assertEquals(R.string.error_confirmacion_diferente, RegistroViewModel.validarConfirmacion(null, "12345678"));
    }

    @Test
    public void confirmacionIgual_esValida() {
        assertEquals(FormularioViewModel.VALIDO, RegistroViewModel.validarConfirmacion("12345678", "12345678"));
    }

    @Test
    public void mensajeRegistro_segunConexion() {
        assertEquals(R.string.conexion_no_disponible, RegistroViewModel.obtenerMensajeRegistro(false));
        assertEquals(FormularioViewModel.VALIDO, RegistroViewModel.obtenerMensajeRegistro(true));
    }

    //409 correo duplicado; sin el endpoint público de registro en el backend se informa que no está habilitado
    @Test
    public void erroresDelRegistro_tienenSuMensaje() {
        assertEquals(R.string.error_correo_registrado, RegistroViewModel.mensajeErrorRegistro(409));
        assertEquals(R.string.error_registro_no_habilitado, RegistroViewModel.mensajeErrorRegistro(401));
        assertEquals(R.string.error_registro_no_habilitado, RegistroViewModel.mensajeErrorRegistro(403));
        assertEquals(R.string.error_registro_no_habilitado, RegistroViewModel.mensajeErrorRegistro(404));
        assertEquals(0, RegistroViewModel.mensajeErrorRegistro(500));
    }
}

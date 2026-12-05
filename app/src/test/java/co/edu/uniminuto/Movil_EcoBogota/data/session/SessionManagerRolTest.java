package co.edu.uniminuto.Movil_EcoBogota.data.session;

import org.junit.Test;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

//Pruebas locales: solo el rol ADMINISTRADOR habilita las pantallas de gestión
public class SessionManagerRolTest {

    @Test
    public void rolAdministrador_esAdministrador() {
        assertTrue(SessionManager.esRolAdministrador("ADMINISTRADOR"));
        assertTrue(SessionManager.esRolAdministrador(" administrador "));
    }

    @Test
    public void otrosRoles_noSonAdministrador() {
        assertFalse(SessionManager.esRolAdministrador("CIUDADANO"));
        assertFalse(SessionManager.esRolAdministrador(""));
        assertFalse(SessionManager.esRolAdministrador(null));
    }
}

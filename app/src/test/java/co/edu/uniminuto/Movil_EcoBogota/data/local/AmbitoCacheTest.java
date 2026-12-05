package co.edu.uniminuto.Movil_EcoBogota.data.local;

import org.junit.Test;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotEquals;

//Pruebas locales del ámbito de la caché privada
public class AmbitoCacheTest {

    @Test
    public void ambito_incluyeUsuarioRolYVista() {
        assertEquals("15|CIUDADANO|PROPIOS", AmbitoCache.de(15, "ciudadano", AmbitoCache.VISTA_PROPIOS));
    }

    //El listado propio y el de administración del mismo usuario no se mezclan
    @Test
    public void mismaCuenta_distintaVista_ambitosDistintos() {
        assertNotEquals(AmbitoCache.de(1, "ADMINISTRADOR", AmbitoCache.VISTA_PROPIOS),
                AmbitoCache.de(1, "ADMINISTRADOR", AmbitoCache.VISTA_ADMINISTRACION));
    }

    @Test
    public void cuentasDistintas_ambitosDistintos() {
        assertNotEquals(AmbitoCache.de(1, "CIUDADANO", AmbitoCache.VISTA_PROPIOS),
                AmbitoCache.de(2, "CIUDADANO", AmbitoCache.VISTA_PROPIOS));
    }

    @Test(expected = IllegalArgumentException.class)
    public void sinUsuario_noHayAmbito() {
        AmbitoCache.de(0, "CIUDADANO", AmbitoCache.VISTA_PROPIOS);
    }

    @Test(expected = IllegalArgumentException.class)
    public void sinRol_noHayAmbito() {
        AmbitoCache.de(1, " ", AmbitoCache.VISTA_PROPIOS);
    }
}

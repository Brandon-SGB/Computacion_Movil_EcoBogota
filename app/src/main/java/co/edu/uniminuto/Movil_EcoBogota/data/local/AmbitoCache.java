package co.edu.uniminuto.Movil_EcoBogota.data.local;

import java.util.Locale;

//Ámbito de la caché privada: separa los datos por usuario, rol y vista (listado propio o administración)
public final class AmbitoCache {

    //Vistas de los listados
    public static final String VISTA_PROPIOS = "PROPIOS";
    public static final String VISTA_ADMINISTRACION = "ADMINISTRACION";

    private AmbitoCache() {
    }

    //Construye el ámbito, por ejemplo "15|CIUDADANO|PROPIOS"
    public static String de(long usuarioId, String rol, String vista) {
        if (usuarioId <= 0) {
            throw new IllegalArgumentException("El ámbito necesita el id del usuario");
        }
        if (rol == null || rol.trim().isEmpty() || vista == null || vista.trim().isEmpty()) {
            throw new IllegalArgumentException("El ámbito necesita el rol y la vista");
        }
        return usuarioId + "|" + rol.trim().toUpperCase(Locale.ROOT) + "|" + vista;
    }

    //Ámbito por cuenta, por ejemplo "ana@correo.co|CIUDADANO|PROPIOS". El login del backend no informa el id
    //del ciudadano, así que la caché se separa por el correo de la sesión (se borra al cerrar sesión)
    public static String deCuenta(String correo, String rol, String vista) {
        if (correo == null || correo.trim().isEmpty()) {
            throw new IllegalArgumentException("El ámbito necesita el correo de la cuenta");
        }
        if (rol == null || rol.trim().isEmpty() || vista == null || vista.trim().isEmpty()) {
            throw new IllegalArgumentException("El ámbito necesita el rol y la vista");
        }
        return correo.trim().toLowerCase(Locale.ROOT) + "|" + rol.trim().toUpperCase(Locale.ROOT) + "|" + vista;
    }
}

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
}

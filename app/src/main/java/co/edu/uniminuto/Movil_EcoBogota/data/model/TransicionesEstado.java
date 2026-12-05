package co.edu.uniminuto.Movil_EcoBogota.data.model;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

//Estados de reportes y solicitudes y cambios permitidos desde cada uno (HU-07, HU-08, HU-12, HU-13).
//Valores del backend: ReporteService acepta PENDIENTE, EN_PROCESO, RESUELTO y CANCELADO;
//SolicitudesRecoleccionService acepta PENDIENTE, EN_PROCESO, COMPLETADA y CANCELADO.
//El backend solo valida que el estado exista; el orden de los cambios lo controla la app.
public final class TransicionesEstado {

    //Estado en el que el ciudadano todavía puede editar o eliminar
    public static final String PENDIENTE = "PENDIENTE";

    //Comunes a reportes y solicitudes
    public static final String EN_PROCESO = "EN_PROCESO";
    public static final String CANCELADO = "CANCELADO";

    //Reportes
    public static final String RESUELTO = "RESUELTO";

    //Solicitudes
    public static final String COMPLETADA = "COMPLETADA";

    private TransicionesEstado() {
    }

    //Estados a los que el administrador puede llevar un reporte; vacío si el estado es final
    public static List<String> siguientesReporte(String estadoActual) {
        if (PENDIENTE.equals(estadoActual)) {
            return Arrays.asList(EN_PROCESO, CANCELADO);
        } else if (EN_PROCESO.equals(estadoActual)) {
            return Arrays.asList(RESUELTO, CANCELADO);
        }
        return Collections.emptyList();
    }

    //Estados a los que el administrador puede llevar una solicitud; vacío si el estado es final
    public static List<String> siguientesSolicitud(String estadoActual) {
        if (PENDIENTE.equals(estadoActual)) {
            return Arrays.asList(EN_PROCESO, CANCELADO);
        } else if (EN_PROCESO.equals(estadoActual)) {
            return Arrays.asList(COMPLETADA, CANCELADO);
        }
        return Collections.emptyList();
    }

    //El ciudadano solo edita o elimina mientras el registro está PENDIENTE
    public static boolean esEditable(String estado) {
        return PENDIENTE.equals(estado);
    }
}

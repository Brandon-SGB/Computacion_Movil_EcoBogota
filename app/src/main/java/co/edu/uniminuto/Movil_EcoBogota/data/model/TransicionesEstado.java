package co.edu.uniminuto.Movil_EcoBogota.data.model;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

//Estados de reportes y solicitudes y cambios permitidos desde cada uno (HU-07, HU-08, HU-12, HU-13).
//Valores del contrato propuesto; el backend valida las mismas transiciones y responde 409 si no se permite.
public final class TransicionesEstado {

    //Estado en el que el ciudadano todavía puede editar o eliminar
    public static final String PENDIENTE = "PENDIENTE";

    //Reportes
    public static final String EN_PROCESO = "EN_PROCESO";
    public static final String RESUELTO = "RESUELTO";
    public static final String RECHAZADO = "RECHAZADO";

    //Solicitudes
    public static final String PROGRAMADA = "PROGRAMADA";
    public static final String RECOLECTADA = "RECOLECTADA";
    public static final String CANCELADA = "CANCELADA";

    private TransicionesEstado() {
    }

    //Estados a los que el administrador puede llevar un reporte; vacío si el estado es final
    public static List<String> siguientesReporte(String estadoActual) {
        if (PENDIENTE.equals(estadoActual)) {
            return Arrays.asList(EN_PROCESO, RECHAZADO);
        } else if (EN_PROCESO.equals(estadoActual)) {
            return Arrays.asList(RESUELTO, RECHAZADO);
        }
        return Collections.emptyList();
    }

    //Estados a los que el administrador puede llevar una solicitud; vacío si el estado es final
    public static List<String> siguientesSolicitud(String estadoActual) {
        if (PENDIENTE.equals(estadoActual)) {
            return Arrays.asList(PROGRAMADA, CANCELADA);
        } else if (PROGRAMADA.equals(estadoActual)) {
            return Arrays.asList(RECOLECTADA, CANCELADA);
        }
        return Collections.emptyList();
    }

    //El ciudadano solo edita o elimina mientras el registro está PENDIENTE
    public static boolean esEditable(String estado) {
        return PENDIENTE.equals(estado);
    }
}

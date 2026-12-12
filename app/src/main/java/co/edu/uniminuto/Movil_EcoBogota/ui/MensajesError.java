package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.content.Context;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.PoliticaCache;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.Resultado;

//Traducción de un resultado fallido a un mensaje para el usuario (todo texto sale de strings.xml)
public final class MensajesError {

    private MensajesError() {
    }

    //Mensaje según la decisión y el código HTTP
    static int idMensaje(PoliticaCache.Decision decision, int codigoHttp) {
        if (decision == null) {
            return R.string.error_operacion;
        }
        switch (decision) {
            case ERROR_SIN_CONEXION:
                return R.string.error_sin_conexion_servidor;
            case SESION_CERRADA:
                return R.string.error_sesion_expirada;
            case SIN_PERMISOS:
                return R.string.error_sin_permisos;
            case ERROR_SERVIDOR:
                return codigoHttp == 0 ? R.string.error_servicio_no_disponible
                        : GestionViewModel.obtenerMensajeError(codigoHttp);
            default:
                return R.string.error_operacion;
        }
    }

    //Los errores de validación (400), no encontrado (404) y conflicto (409) muestran el mensaje del backend si llegó
    static boolean usarMensajeServidor(int codigoHttp, String mensajeServidor) {
        return mensajeServidor != null && !mensajeServidor.trim().isEmpty()
                && (codigoHttp == 400 || codigoHttp == 404 || codigoHttp == 409);
    }

    public static String texto(Context context, Resultado<?> resultado) {
        if (usarMensajeServidor(resultado.getCodigoHttp(), resultado.getMensajeServidor())) {
            return resultado.getMensajeServidor().trim();
        }
        return context.getString(idMensaje(resultado.getDecision(), resultado.getCodigoHttp()));
    }
}

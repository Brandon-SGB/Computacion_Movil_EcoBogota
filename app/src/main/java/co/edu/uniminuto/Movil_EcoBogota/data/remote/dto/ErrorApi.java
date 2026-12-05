package co.edu.uniminuto.Movil_EcoBogota.data.remote.dto;

//Cuerpo de error del backend (ErrorResponse y SecurityErrorResponse): status, error, mensaje y ruta
public class ErrorApi {

    private int status;
    private String error;
    private String mensaje;

    public int getStatus() {
        return status;
    }

    public String getError() {
        return error;
    }

    public String getMensaje() {
        return mensaje;
    }
}

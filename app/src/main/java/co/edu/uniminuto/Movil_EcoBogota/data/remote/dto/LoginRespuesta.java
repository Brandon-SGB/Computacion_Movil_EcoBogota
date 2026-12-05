package co.edu.uniminuto.Movil_EcoBogota.data.remote.dto;

//Respuesta de POST /auth/login. Hoy el backend devuelve solo token y tipo; rol, nombre y usuarioId
//se leen si el backend los agrega (cambio propuesto 1) y, si faltan, el rol se consulta aparte
public class LoginRespuesta {

    private String token;
    private String tipo;
    private String rol;
    private String nombre;
    private Long usuarioId;

    public String getToken() {
        return token;
    }

    public String getTipo() {
        return tipo;
    }

    public String getRol() {
        return rol;
    }

    public String getNombre() {
        return nombre;
    }

    public Long getUsuarioId() {
        return usuarioId;
    }
}

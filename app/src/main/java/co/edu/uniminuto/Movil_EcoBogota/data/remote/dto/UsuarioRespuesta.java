package co.edu.uniminuto.Movil_EcoBogota.data.remote.dto;

//UsuarioResponse del backend (GET /conuse/correo/{correo}); la contraseña nunca llega en la respuesta
public class UsuarioRespuesta {

    private long id;
    private String nombre;
    private String apellido;
    private String correo;
    private Rol role;

    public long getId() {
        return id;
    }

    public String getNombre() {
        return nombre;
    }

    public String getApellido() {
        return apellido;
    }

    public String getCorreo() {
        return correo;
    }

    public Rol getRole() {
        return role;
    }

    //RolResponse del backend
    public static class Rol {

        private long id;
        private String nombre;

        public long getId() {
            return id;
        }

        public String getNombre() {
            return nombre;
        }
    }
}

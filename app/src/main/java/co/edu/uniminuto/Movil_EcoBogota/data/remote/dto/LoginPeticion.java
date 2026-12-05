package co.edu.uniminuto.Movil_EcoBogota.data.remote.dto;

//Cuerpo de POST /auth/login (LoginRequest del backend)
public class LoginPeticion {

    private final String correo;
    private final String password;

    public LoginPeticion(String correo, String password) {
        this.correo = correo;
        this.password = password;
    }

    public String getCorreo() {
        return correo;
    }

    public String getPassword() {
        return password;
    }
}

package co.edu.uniminuto.Movil_EcoBogota.data.repository;

import android.content.Context;

import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.LoginPeticion;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.LoginRespuesta;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.RegistroPeticion;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.UsuarioRespuesta;
import co.edu.uniminuto.Movil_EcoBogota.data.session.SessionManager;
import retrofit2.Response;

//Inicio de sesión y registro contra el backend (/auth). La contraseña solo viaja en la petición: no se guarda ni se registra
public class AuthRepository extends RepositorioBase {

    //Código con el que GET /conuse/correo/{correo} responde a un ciudadano (solo ADMIN puede consultarlo)
    static final int CODIGO_NO_ADMIN = 403;

    public AuthRepository(Context context) {
        super(context);
    }

    //POST /auth/login. El backend responde {token, tipo}; si no informa el rol, se consulta el usuario por
    //correo con el token nuevo: 200 indica ADMIN (y trae nombre e id) y 403 indica CIUDADANO.
    //Devuelve el rol guardado en la sesión
    public void ingresar(String correo, String contrasena, CallbackRepositorio<String> callback) {
        String correoLimpio = correo.trim();
        llamar(() -> api().login(new LoginPeticion(correoLimpio, contrasena)),
                cuerpo -> {
                    if (cuerpo == null || cuerpo.getToken() == null || cuerpo.getToken().isEmpty()) {
                        return Resultado.error(PoliticaCache.Decision.ERROR_SERVIDOR, 0, null);
                    }
                    if (cuerpo.getRol() != null && !cuerpo.getRol().trim().isEmpty()) {
                        return guardar(cuerpo.getToken(), Mapeo.rolDesdeNombre(cuerpo.getRol()),
                                cuerpo.getNombre(), correoLimpio, cuerpo.getUsuarioId());
                    }
                    return consultarRol(cuerpo, correoLimpio);
                },
                null,
                callback);
    }

    //Se ejecuta en el hilo de SQLite: la consulta del rol es síncrona aquí para guardar la sesión de una vez
    private Resultado<String> consultarRol(LoginRespuesta login, String correo) {
        try {
            Response<UsuarioRespuesta> respuesta = api()
                    .consultarUsuarioPorCorreo("Bearer " + login.getToken(), correo)
                    .execute();
            if (respuesta.isSuccessful() && respuesta.body() != null) {
                UsuarioRespuesta usuario = respuesta.body();
                String rol = usuario.getRole() == null ? SessionManager.ROL_ADMINISTRADOR
                        : Mapeo.rolDesdeNombre(usuario.getRole().getNombre());
                return guardar(login.getToken(), rol, usuario.getNombre(), correo, usuario.getId());
            }
            if (respuesta.code() == CODIGO_NO_ADMIN) {
                return guardar(login.getToken(), SessionManager.ROL_CIUDADANO, null, correo, null);
            }
            return errorHttp(respuesta);
        } catch (java.io.IOException e) {
            return Resultado.error(PoliticaCache.Decision.ERROR_SIN_CONEXION, 0, null);
        }
    }

    private Resultado<String> guardar(String token, String rol, String nombre, String correo, Long usuarioId) {
        sesion.guardarSesion(token, rol, nombre, correo, usuarioId);
        return Resultado.exito(rol);
    }

    //POST /auth/registro (endpoint público propuesto al backend): crea siempre un CIUDADANO
    public void registrar(String nombres, String apellidos, String correo, String contrasena,
                          CallbackRepositorio<UsuarioRespuesta> callback) {
        RegistroPeticion peticion = new RegistroPeticion(nombres.trim(), apellidos.trim(), correo.trim(), contrasena);
        llamar(() -> api().registrar(peticion), Resultado::exito, null, callback);
    }
}

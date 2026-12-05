package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.app.Application;
import android.util.Patterns;

import androidx.annotation.NonNull;
import androidx.lifecycle.AndroidViewModel;
import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.AuthRepository;

//ViewModel del registro de ciudadanos (HU-01) contra POST /auth/registro; la contraseña no se guarda ni se registra en Log
public class RegistroViewModel extends AndroidViewModel {

    //Longitud mínima de la contraseña
    static final int LONGITUD_MINIMA_CONTRASENA = 8;

    //Estado de la pantalla, mensaje y errores de los campos
    private final MutableLiveData<EstadoUi> estado = new MutableLiveData<>();
    private final MutableLiveData<String> mensaje = new MutableLiveData<>();
    private final MutableLiveData<String> errorNombres = new MutableLiveData<>();
    private final MutableLiveData<String> errorApellidos = new MutableLiveData<>();
    private final MutableLiveData<String> errorCorreo = new MutableLiveData<>();
    private final MutableLiveData<String> errorContrasena = new MutableLiveData<>();
    private final MutableLiveData<String> errorConfirmacion = new MutableLiveData<>();

    //Correo registrado: la pantalla vuelve al login con el correo precargado
    private final MutableLiveData<String> correoRegistrado = new MutableLiveData<>();

    private final AuthRepository repositorio;

    public RegistroViewModel(@NonNull Application application) {
        super(application);
        repositorio = new AuthRepository(application);
    }

    public LiveData<String> getCorreoRegistrado() {
        return correoRegistrado;
    }

    public LiveData<EstadoUi> getEstado() {
        return estado;
    }

    public LiveData<String> getMensaje() {
        return mensaje;
    }

    public LiveData<String> getErrorNombres() {
        return errorNombres;
    }

    public LiveData<String> getErrorApellidos() {
        return errorApellidos;
    }

    public LiveData<String> getErrorCorreo() {
        return errorCorreo;
    }

    public LiveData<String> getErrorContrasena() {
        return errorContrasena;
    }

    public LiveData<String> getErrorConfirmacion() {
        return errorConfirmacion;
    }

    //Método del botón Crear cuenta: valida todos los campos y, sin servicio del backend, no envía nada
    public void registrar(String nombres, String apellidos, String correo, String contrasena, String confirmacion) {
        int[] validaciones = {
                validarNombres(nombres),
                validarApellidos(apellidos),
                LoginViewModel.validarCorreo(correo, texto -> Patterns.EMAIL_ADDRESS.matcher(texto).matches()),
                validarContrasena(contrasena),
                validarConfirmacion(contrasena, confirmacion)
        };
        errorNombres.setValue(textoError(validaciones[0]));
        errorApellidos.setValue(textoError(validaciones[1]));
        errorCorreo.setValue(textoError(validaciones[2]));
        errorContrasena.setValue(textoError(validaciones[3]));
        errorConfirmacion.setValue(textoError(validaciones[4]));
        for (int validacion : validaciones) {
            if (validacion != FormularioViewModel.VALIDO) {
                mostrarError(validacion);
                return;
            }
        }
        int validacionConexion = obtenerMensajeRegistro(ConexionRed.hayConexion(getApplication()));
        if (validacionConexion != FormularioViewModel.VALIDO) {
            mostrarError(validacionConexion);
            return;
        }
        estado.setValue(EstadoUi.CARGANDO);
        repositorio.registrar(nombres, apellidos, correo, contrasena, resultado -> {
            if (resultado.esExito()) {
                mensaje.setValue(getApplication().getString(R.string.registro_exitoso));
                estado.setValue(EstadoUi.EXITO);
                correoRegistrado.setValue(correo.trim());
            } else {
                int id = mensajeErrorRegistro(resultado.getCodigoHttp());
                if (id != 0) {
                    mostrarError(id);
                } else {
                    mensaje.setValue(MensajesError.texto(getApplication(), resultado));
                    estado.setValue(EstadoUi.ERROR);
                }
            }
        });
    }

    //409: correo ya registrado. 401, 403, 404 o 405: el backend todavía no publica POST /auth/registro (cambio 2).
    //0: se usa el mensaje general
    static int mensajeErrorRegistro(int codigoHttp) {
        switch (codigoHttp) {
            case 409:
                return R.string.error_correo_registrado;
            case 401:
            case 403:
            case 404:
            case 405:
                return R.string.error_registro_no_habilitado;
            default:
                return 0;
        }
    }

    //Los nombres son obligatorios (HU-01)
    static int validarNombres(String nombres) {
        if (nombres == null || nombres.trim().isEmpty()) {
            return R.string.error_nombres_obligatorios;
        }
        return FormularioViewModel.VALIDO;
    }

    //Los apellidos son obligatorios (HU-01)
    static int validarApellidos(String apellidos) {
        if (apellidos == null || apellidos.trim().isEmpty()) {
            return R.string.error_apellidos_obligatorios;
        }
        return FormularioViewModel.VALIDO;
    }

    //La contraseña es obligatoria y tiene mínimo 8 caracteres
    static int validarContrasena(String contrasena) {
        if (contrasena == null || contrasena.isEmpty()) {
            return R.string.error_contrasena_obligatoria;
        }
        if (contrasena.length() < LONGITUD_MINIMA_CONTRASENA) {
            return R.string.error_contrasena_minima;
        }
        return FormularioViewModel.VALIDO;
    }

    //La confirmación es obligatoria y debe ser igual a la contraseña
    static int validarConfirmacion(String contrasena, String confirmacion) {
        if (confirmacion == null || confirmacion.isEmpty()) {
            return R.string.error_confirmacion_obligatoria;
        }
        if (!confirmacion.equals(contrasena)) {
            return R.string.error_confirmacion_diferente;
        }
        return FormularioViewModel.VALIDO;
    }

    //Sin conexión no se intenta el registro
    static int obtenerMensajeRegistro(boolean conectado) {
        return conectado ? FormularioViewModel.VALIDO : R.string.conexion_no_disponible;
    }

    private void mostrarError(int idMensaje) {
        mensaje.setValue(getApplication().getString(idMensaje));
        estado.setValue(EstadoUi.ERROR);
    }

    private String textoError(int validacion) {
        return validacion == FormularioViewModel.VALIDO ? null : getApplication().getString(validacion);
    }
}

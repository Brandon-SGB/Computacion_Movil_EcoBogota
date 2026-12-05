package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.app.Application;
import android.util.Patterns;

import androidx.annotation.NonNull;
import androidx.lifecycle.AndroidViewModel;
import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;

import java.util.function.Predicate;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.AuthRepository;

//ViewModel del inicio de sesión (HU-02) contra POST /auth/login; la contraseña no se guarda ni se registra en Log (A7)
public class LoginViewModel extends AndroidViewModel {

    //Estado de la pantalla, mensaje y errores de los campos
    private final MutableLiveData<EstadoUi> estado = new MutableLiveData<>();
    private final MutableLiveData<String> mensaje = new MutableLiveData<>();
    private final MutableLiveData<String> errorCorreo = new MutableLiveData<>();
    private final MutableLiveData<String> errorContrasena = new MutableLiveData<>();

    //Aviso de ingreso correcto: la pantalla abre la principal
    private final MutableLiveData<Boolean> ingresado = new MutableLiveData<>(false);

    private final AuthRepository repositorio;

    //Código con el que el backend rechaza credenciales incorrectas
    static final int CODIGO_CREDENCIALES = 401;

    public LoginViewModel(@NonNull Application application) {
        super(application);
        repositorio = new AuthRepository(application);
    }

    public LiveData<Boolean> getIngresado() {
        return ingresado;
    }

    public LiveData<EstadoUi> getEstado() {
        return estado;
    }

    public LiveData<String> getMensaje() {
        return mensaje;
    }

    public LiveData<String> getErrorCorreo() {
        return errorCorreo;
    }

    public LiveData<String> getErrorContrasena() {
        return errorContrasena;
    }

    //Método del botón Ingresar: valida, comprueba la conexión y, sin servicio del backend, no envía nada
    public void ingresar(String correo, String contrasena) {
        int validacionCorreo = validarCorreo(correo,
                texto -> Patterns.EMAIL_ADDRESS.matcher(texto).matches());
        int validacionContrasena = validarContrasena(contrasena);
        errorCorreo.setValue(textoError(validacionCorreo));
        errorContrasena.setValue(textoError(validacionContrasena));
        if (validacionCorreo != FormularioViewModel.VALIDO) {
            mostrarError(validacionCorreo);
            return;
        }
        if (validacionContrasena != FormularioViewModel.VALIDO) {
            mostrarError(validacionContrasena);
            return;
        }
        int validacionConexion = obtenerMensajeIngreso(ConexionRed.hayConexion(getApplication()));
        if (validacionConexion != FormularioViewModel.VALIDO) {
            mostrarError(validacionConexion);
            return;
        }
        estado.setValue(EstadoUi.CARGANDO);
        repositorio.ingresar(correo, contrasena, resultado -> {
            if (resultado.esExito()) {
                estado.setValue(EstadoUi.EXITO);
                ingresado.setValue(true);
            } else if (esCredencialIncorrecta(resultado.getCodigoHttp())) {
                mostrarError(R.string.error_credenciales);
            } else {
                mensaje.setValue(MensajesError.texto(getApplication(), resultado));
                estado.setValue(EstadoUi.ERROR);
            }
        });
    }

    //Un 401 en el login significa correo o contraseña incorrectos (no sesión expirada)
    static boolean esCredencialIncorrecta(int codigoHttp) {
        return codigoHttp == CODIGO_CREDENCIALES;
    }

    //El correo es obligatorio y debe tener formato válido (A8)
    static int validarCorreo(String correo, Predicate<String> formatoValido) {
        if (correo == null || correo.trim().isEmpty()) {
            return R.string.error_correo_obligatorio;
        }
        if (!formatoValido.test(correo.trim())) {
            return R.string.error_correo_invalido;
        }
        return FormularioViewModel.VALIDO;
    }

    //La contraseña es obligatoria (A8)
    static int validarContrasena(String contrasena) {
        if (contrasena == null || contrasena.isEmpty()) {
            return R.string.error_contrasena_obligatoria;
        }
        return FormularioViewModel.VALIDO;
    }

    //Sin conexión no se intenta el ingreso
    static int obtenerMensajeIngreso(boolean conectado) {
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

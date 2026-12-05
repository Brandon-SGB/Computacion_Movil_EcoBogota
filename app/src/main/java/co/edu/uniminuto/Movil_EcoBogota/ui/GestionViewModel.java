package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.app.Application;

import androidx.annotation.NonNull;
import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;

import java.util.Collections;
import java.util.List;
import java.util.function.Consumer;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.local.AmbitoCache;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.Resultado;

//Base de los ViewModel de administración: listado completo, registro seleccionado y cambio de estado
public abstract class GestionViewModel<T> extends ListadoViewModel<T> {

    //Código HTTP con el que el backend indica falta de permisos
    static final int CODIGO_SIN_PERMISOS = 403;

    //Vista de la caché de administración
    protected static final String VISTA = AmbitoCache.VISTA_ADMINISTRACION;

    //Registro seleccionado, estados posibles y mensaje del cambio de estado
    private final MutableLiveData<T> seleccionado = new MutableLiveData<>();
    private final MutableLiveData<List<String>> estadosPosibles = new MutableLiveData<>(Collections.emptyList());
    private final MutableLiveData<String> mensajeActualizacion = new MutableLiveData<>();
    private final MutableLiveData<Boolean> actualizando = new MutableLiveData<>(false);

    public GestionViewModel(@NonNull Application application) {
        super(application);
    }

    public LiveData<T> getSeleccionado() {
        return seleccionado;
    }

    public LiveData<List<String>> getEstadosPosibles() {
        return estadosPosibles;
    }

    public LiveData<String> getMensajeActualizacion() {
        return mensajeActualizacion;
    }

    public LiveData<Boolean> getActualizando() {
        return actualizando;
    }

    //Al tocar una tarjeta se selecciona y se calculan los estados a los que puede pasar
    public void seleccionar(T elemento) {
        seleccionado.setValue(elemento);
        estadosPosibles.setValue(siguientesEstados(elemento));
    }

    //Método del botón Actualizar estado
    public void actualizarEstado(String nuevoEstado) {
        T elemento = seleccionado.getValue();
        int validacion = validarCambio(elemento != null, nuevoEstado, hayConexion());
        if (validacion != FormularioViewModel.VALIDO) {
            mensajeActualizacion.setValue(getApplication().getString(validacion));
            return;
        }
        actualizando.setValue(true);
        enviarCambio(elemento, nuevoEstado, resultado -> {
            actualizando.setValue(false);
            if (resultado.esExito()) {
                mensajeActualizacion.setValue(getApplication().getString(R.string.estado_actualizado));
                seleccionado.setValue(null);
                estadosPosibles.setValue(Collections.emptyList());
                cargar();
            } else {
                mensajeActualizacion.setValue(MensajesError.texto(getApplication(), resultado));
            }
        });
    }

    //Se necesita un registro seleccionado, un estado y conexión (los cambios no se guardan sin conexión)
    static int validarCambio(boolean haySeleccion, String nuevoEstado, boolean conectado) {
        if (!haySeleccion) {
            return R.string.error_seleccione_registro;
        }
        if (nuevoEstado == null || nuevoEstado.isEmpty()) {
            return R.string.error_sin_transiciones;
        }
        if (!conectado) {
            return R.string.conexion_no_disponible;
        }
        return FormularioViewModel.VALIDO;
    }

    protected abstract List<String> siguientesEstados(T elemento);

    protected abstract void enviarCambio(T elemento, String nuevoEstado, Consumer<Resultado<?>> alTerminar);

    //Mensaje para una respuesta de error del backend; un 403 se informa como falta de permisos
    static int obtenerMensajeError(int codigoHttp) {
        switch (codigoHttp) {
            case 400:
                return R.string.error_validacion;
            case 401:
                return R.string.error_sesion_expirada;
            case CODIGO_SIN_PERMISOS:
                return R.string.error_sin_permisos;
            case 404:
                return R.string.error_no_encontrado;
            case 409:
                return R.string.error_conflicto;
            case 413:
                return R.string.error_foto_muy_grande;
            default:
                return R.string.error_operacion;
        }
    }
}

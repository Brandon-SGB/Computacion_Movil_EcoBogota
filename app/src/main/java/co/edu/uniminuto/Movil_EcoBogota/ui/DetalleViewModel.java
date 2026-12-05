package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.app.Application;

import androidx.annotation.NonNull;
import androidx.lifecycle.AndroidViewModel;
import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.Resultado;

//Base de los detalles: muestra un registro (API o caché) y permite eliminarlo
public abstract class DetalleViewModel<T> extends AndroidViewModel {

    private final MutableLiveData<EstadoUi> estado = new MutableLiveData<>();
    private final MutableLiveData<String> mensaje = new MutableLiveData<>();
    private final MutableLiveData<T> registro = new MutableLiveData<>();
    private final MutableLiveData<Boolean> desdeCache = new MutableLiveData<>(false);
    private final MutableLiveData<Boolean> eliminado = new MutableLiveData<>(false);

    public DetalleViewModel(@NonNull Application application) {
        super(application);
    }

    public LiveData<EstadoUi> getEstado() {
        return estado;
    }

    public LiveData<String> getMensaje() {
        return mensaje;
    }

    public LiveData<T> getRegistro() {
        return registro;
    }

    public LiveData<Boolean> getDesdeCache() {
        return desdeCache;
    }

    public LiveData<Boolean> getEliminado() {
        return eliminado;
    }

    //Consulta el registro por id
    public void cargar(long id) {
        estado.setValue(EstadoUi.CARGANDO);
        consultar(id, resultado -> {
            if (resultado.esExito() && resultado.getDatos() != null) {
                registro.setValue(resultado.getDatos());
                desdeCache.setValue(resultado.esDesdeCache());
                estado.setValue(EstadoUi.EXITO);
                alCargar(resultado.getDatos());
            } else {
                mensaje.setValue(MensajesError.texto(getApplication(), resultado));
                estado.setValue(EstadoUi.ERROR);
            }
        });
    }

    //Elimina el registro (requiere conexión); al terminar la pantalla vuelve al listado
    public void eliminar(long id) {
        if (!ConexionRed.hayConexion(getApplication())) {
            mensaje.setValue(getApplication().getString(R.string.conexion_no_disponible));
            return;
        }
        estado.setValue(EstadoUi.CARGANDO);
        borrar(id, resultado -> {
            if (resultado.esExito()) {
                mensaje.setValue(getApplication().getString(R.string.registro_eliminado));
                eliminado.setValue(true);
            } else {
                mensaje.setValue(MensajesError.texto(getApplication(), resultado));
            }
            estado.setValue(EstadoUi.EXITO);
        });
    }

    protected interface Fin<R> {
        void alTerminar(Resultado<R> resultado);
    }

    protected abstract void consultar(long id, Fin<T> fin);

    protected abstract void borrar(long id, Fin<Void> fin);

    //Acción adicional cuando el registro llega (por ejemplo, buscar la foto)
    protected void alCargar(T dato) {
    }
}

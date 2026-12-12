package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.app.Application;

import androidx.annotation.NonNull;
import androidx.lifecycle.AndroidViewModel;
import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;

import java.util.Collections;
import java.util.List;

import co.edu.uniminuto.Movil_EcoBogota.data.repository.CallbackRepositorio;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.Resultado;

//Base de los ViewModel de listados: consulta al repositorio (API y, sin conexión, caché SQLite)
//y expone el estado de la pantalla, los datos, el mensaje y el aviso de datos guardados
public abstract class ListadoViewModel<T> extends AndroidViewModel {

    //Estado de la pantalla, datos, mensaje y aviso de caché
    private final MutableLiveData<EstadoUi> estado = new MutableLiveData<>();
    private final MutableLiveData<String> mensaje = new MutableLiveData<>();
    private final MutableLiveData<List<T>> datos = new MutableLiveData<>(Collections.emptyList());
    private final MutableLiveData<Boolean> desdeCache = new MutableLiveData<>(false);

    public ListadoViewModel(@NonNull Application application) {
        super(application);
    }

    public LiveData<EstadoUi> getEstado() {
        return estado;
    }

    public LiveData<String> getMensaje() {
        return mensaje;
    }

    public LiveData<List<T>> getDatos() {
        return datos;
    }

    public LiveData<Boolean> getDesdeCache() {
        return desdeCache;
    }

    //Método para consultar el listado
    public void cargar() {
        estado.setValue(EstadoUi.CARGANDO);
        consultar(this::recibir);
    }

    //Cada pantalla consulta su repositorio
    protected abstract void consultar(CallbackRepositorio<List<T>> callback);

    //Muestra los datos de la API o de la caché (con aviso); si no hay datos, el error correspondiente
    protected void recibir(Resultado<List<T>> resultado) {
        if (resultado.esExito()) {
            List<T> lista = transformar(resultado.getDatos() == null ? Collections.emptyList() : resultado.getDatos());
            datos.setValue(lista);
            desdeCache.setValue(resultado.esDesdeCache());
            estado.setValue(lista.isEmpty() ? EstadoUi.SIN_RESULTADOS : EstadoUi.EXITO);
        } else {
            mensaje.setValue(MensajesError.texto(getApplication(), resultado));
            estado.setValue(EstadoUi.ERROR);
        }
    }

    //Permite ordenar o filtrar lo recibido antes de mostrarlo
    protected List<T> transformar(List<T> lista) {
        return lista;
    }

    //Método para verificar si el dispositivo tiene conexión a internet
    protected boolean hayConexion() {
        return ConexionRed.hayConexion(getApplication());
    }
}

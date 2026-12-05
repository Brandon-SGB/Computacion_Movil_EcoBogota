package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.app.Application;

import androidx.annotation.NonNull;

import java.util.List;
import java.util.function.Consumer;

import co.edu.uniminuto.Movil_EcoBogota.data.model.Solicitud;
import co.edu.uniminuto.Movil_EcoBogota.data.model.TransicionesEstado;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.CallbackRepositorio;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.Resultado;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.SolicitudRepository;

//ViewModel de administración de Solicitudes (HU-13: todas las solicitudes y cambio de estado)
public class GestionSolicitudesViewModel extends GestionViewModel<Solicitud> {

    private final SolicitudRepository repositorio;

    public GestionSolicitudesViewModel(@NonNull Application application) {
        super(application);
        repositorio = new SolicitudRepository(application);
    }

    @Override
    protected void consultar(CallbackRepositorio<List<Solicitud>> callback) {
        repositorio.listar(VISTA, callback);
    }

    @Override
    protected List<String> siguientesEstados(Solicitud solicitud) {
        return TransicionesEstado.siguientesSolicitud(solicitud == null ? null : solicitud.getEstado());
    }

    @Override
    protected void enviarCambio(Solicitud solicitud, String nuevoEstado, Consumer<Resultado<?>> alTerminar) {
        repositorio.cambiarEstado(solicitud.getId(), nuevoEstado, VISTA, alTerminar::accept);
    }
}

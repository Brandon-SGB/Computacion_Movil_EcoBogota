package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.app.Application;

import androidx.annotation.NonNull;

import java.util.List;

import co.edu.uniminuto.Movil_EcoBogota.data.local.AmbitoCache;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Solicitud;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.CallbackRepositorio;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.SolicitudRepository;

//ViewModel de la pantalla Solicitudes (HU-12: solicitudes del usuario)
public class SolicitudesViewModel extends ListadoViewModel<Solicitud> {

    private final SolicitudRepository repositorio;

    public SolicitudesViewModel(@NonNull Application application) {
        super(application);
        repositorio = new SolicitudRepository(application);
    }

    @Override
    protected void consultar(CallbackRepositorio<List<Solicitud>> callback) {
        repositorio.listar(AmbitoCache.VISTA_PROPIOS, callback);
    }
}

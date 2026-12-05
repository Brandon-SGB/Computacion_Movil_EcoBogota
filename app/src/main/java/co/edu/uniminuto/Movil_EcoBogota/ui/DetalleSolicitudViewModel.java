package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.app.Application;

import androidx.annotation.NonNull;

import co.edu.uniminuto.Movil_EcoBogota.data.local.AmbitoCache;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Solicitud;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.SolicitudRepository;

//ViewModel del detalle de una solicitud de recolección (HU-12)
public class DetalleSolicitudViewModel extends DetalleViewModel<Solicitud> {

    private final SolicitudRepository repositorio;

    public DetalleSolicitudViewModel(@NonNull Application application) {
        super(application);
        repositorio = new SolicitudRepository(application);
    }

    @Override
    protected void consultar(long id, Fin<Solicitud> fin) {
        repositorio.obtener(id, AmbitoCache.VISTA_PROPIOS, fin::alTerminar);
    }

    @Override
    protected void borrar(long id, Fin<Void> fin) {
        repositorio.eliminar(id, AmbitoCache.VISTA_PROPIOS, fin::alTerminar);
    }
}

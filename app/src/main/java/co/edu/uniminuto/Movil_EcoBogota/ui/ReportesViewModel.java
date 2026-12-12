package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.app.Application;

import androidx.annotation.NonNull;

import java.util.List;

import co.edu.uniminuto.Movil_EcoBogota.data.local.AmbitoCache;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Reporte;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.CallbackRepositorio;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.ReporteRepository;

//ViewModel de la pantalla Reportes (HU-07: reportes del usuario)
public class ReportesViewModel extends ListadoViewModel<Reporte> {

    private final ReporteRepository repositorio;

    public ReportesViewModel(@NonNull Application application) {
        super(application);
        repositorio = new ReporteRepository(application);
    }

    @Override
    protected void consultar(CallbackRepositorio<List<Reporte>> callback) {
        repositorio.listar(AmbitoCache.VISTA_PROPIOS, callback);
    }
}

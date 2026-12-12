package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.app.Application;

import androidx.annotation.NonNull;

import java.util.List;
import java.util.function.Consumer;

import co.edu.uniminuto.Movil_EcoBogota.data.model.Reporte;
import co.edu.uniminuto.Movil_EcoBogota.data.model.TransicionesEstado;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.CallbackRepositorio;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.ReporteRepository;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.Resultado;

//ViewModel de administración de Reportes (HU-08: todos los reportes y cambio de estado)
public class GestionReportesViewModel extends GestionViewModel<Reporte> {

    private final ReporteRepository repositorio;

    public GestionReportesViewModel(@NonNull Application application) {
        super(application);
        repositorio = new ReporteRepository(application);
    }

    @Override
    protected void consultar(CallbackRepositorio<List<Reporte>> callback) {
        repositorio.listar(VISTA, callback);
    }

    @Override
    protected List<String> siguientesEstados(Reporte reporte) {
        return TransicionesEstado.siguientesReporte(reporte == null ? null : reporte.getEstado());
    }

    @Override
    protected void enviarCambio(Reporte reporte, String nuevoEstado, Consumer<Resultado<?>> alTerminar) {
        repositorio.cambiarEstado(reporte.getId(), nuevoEstado, VISTA, alTerminar::accept);
    }
}

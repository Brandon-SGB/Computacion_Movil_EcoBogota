package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.app.Application;

import androidx.annotation.NonNull;
import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;

import java.io.File;

import co.edu.uniminuto.Movil_EcoBogota.data.local.AmbitoCache;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Reporte;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.ReporteRepository;

//ViewModel del detalle de un reporte (HU-07): datos, foto de evidencia y eliminación
public class DetalleReporteViewModel extends DetalleViewModel<Reporte> {

    private final ReporteRepository repositorio;

    //Foto: ruta del archivo guardado en el teléfono o bytes descargados del backend
    private final MutableLiveData<String> rutaFoto = new MutableLiveData<>();
    private final MutableLiveData<byte[]> bytesFoto = new MutableLiveData<>();

    public DetalleReporteViewModel(@NonNull Application application) {
        super(application);
        repositorio = new ReporteRepository(application);
    }

    public LiveData<String> getRutaFoto() {
        return rutaFoto;
    }

    public LiveData<byte[]> getBytesFoto() {
        return bytesFoto;
    }

    @Override
    protected void consultar(long id, Fin<Reporte> fin) {
        repositorio.obtener(id, AmbitoCache.VISTA_PROPIOS, fin::alTerminar);
    }

    @Override
    protected void borrar(long id, Fin<Void> fin) {
        repositorio.eliminar(id, AmbitoCache.VISTA_PROPIOS, fin::alTerminar);
    }

    //La evidencia se busca primero en el teléfono; si el backend publica imagenUrl se descarga
    @Override
    protected void alCargar(Reporte reporte) {
        File local = ReporteRepository.archivoEvidencia(getApplication(), reporte.getId());
        if (local.exists()) {
            rutaFoto.setValue(local.getAbsolutePath());
            return;
        }
        String url = reporte.getImagenUrl();
        if (url != null && !url.trim().isEmpty()) {
            repositorio.descargarFoto(url.trim(), resultado -> {
                if (resultado.esExito() && resultado.getDatos() != null) {
                    bytesFoto.setValue(resultado.getDatos());
                }
            });
        }
    }
}

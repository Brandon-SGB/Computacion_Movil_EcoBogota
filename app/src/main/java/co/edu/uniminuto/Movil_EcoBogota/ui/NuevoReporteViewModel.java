package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.app.Application;
import android.net.Uri;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.local.AmbitoCache;
import co.edu.uniminuto.Movil_EcoBogota.data.model.ItemCatalogo;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Reporte;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.ReportePeticion;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.CatalogoRepository;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.Mapeo;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.ReporteRepository;

//ViewModel del formulario de reporte (HU-06): crear con foto y GPS o editar un reporte PENDIENTE
public class NuevoReporteViewModel extends FormularioViewModel {

    //Errores de los campos; null cuando el campo es válido
    private final MutableLiveData<String> errorDescripcion = new MutableLiveData<>();
    private final MutableLiveData<String> errorDireccion = new MutableLiveData<>();

    private final MutableLiveData<String> errorTipo = new MutableLiveData<>();

    //Tipos de problema del Spinner y reporte en edición (id > 0 en modo edición)
    private final MutableLiveData<List<ItemCatalogo>> tipos = new MutableLiveData<>(Collections.emptyList());
    private final MutableLiveData<Reporte> reporteEdicion = new MutableLiveData<>();
    private long idEdicion = -1;

    //Repositorios y un hilo para comprimir la foto
    private final ReporteRepository repositorio;
    private final CatalogoRepository catalogos;
    private final ExecutorService trabajo = Executors.newSingleThreadExecutor();

    //Ruta de la foto tomada; el archivo vive en la caché de la app mientras el formulario está abierto
    private final MutableLiveData<String> rutaFoto = new MutableLiveData<>();

    //Acciones posibles tras la respuesta al permiso de cámara
    enum AccionPermisoCamara {
        ABRIR_CAMARA,
        EXPLICAR_Y_REINTENTAR,
        IR_A_AJUSTES
    }

    public NuevoReporteViewModel(@NonNull Application application) {
        super(application);
        repositorio = new ReporteRepository(application);
        catalogos = new CatalogoRepository(application);
    }

    public LiveData<String> getErrorDescripcion() {
        return errorDescripcion;
    }

    public LiveData<String> getErrorDireccion() {
        return errorDireccion;
    }

    public LiveData<String> getRutaFoto() {
        return rutaFoto;
    }

    public void setRutaFoto(String ruta) {
        rutaFoto.setValue(ruta);
    }

    //Copia la imagen elegida en el Photo Picker al mismo archivo temporal de la cámara (D-8);
    //así la miniatura y el borrado al cerrar el formulario funcionan igual
    public boolean usarFotoGaleria(Uri imagen) {
        File carpeta = new File(getApplication().getCacheDir(), CamaraFragment.CARPETA_FOTOS);
        if (!carpeta.exists() && !carpeta.mkdirs()) {
            return false;
        }
        File archivo = new File(carpeta, CamaraFragment.NOMBRE_FOTO);
        try (InputStream entrada = getApplication().getContentResolver().openInputStream(imagen);
             OutputStream salida = new FileOutputStream(archivo)) {
            if (entrada == null) {
                return false;
            }
            byte[] bloque = new byte[8192];
            int leidos;
            while ((leidos = entrada.read(bloque)) != -1) {
                salida.write(bloque, 0, leidos);
            }
        } catch (Exception e) {
            Log.i("galeria", "error al copiar la imagen " + e.getMessage());
            return false;
        }
        rutaFoto.setValue(archivo.getAbsolutePath());
        return true;
    }

    //Concedido: se abre la cámara; denegado con explicación: se explica y se reintenta (D-5);
    //denegado sin explicación tras pedirlo: denegación permanente, se ofrece ir a los ajustes (D-6)
    static AccionPermisoCamara decidirAccionPermisoCamara(boolean concedido, boolean mostrarExplicacion) {
        if (concedido) {
            return AccionPermisoCamara.ABRIR_CAMARA;
        }
        return mostrarExplicacion ? AccionPermisoCamara.EXPLICAR_Y_REINTENTAR : AccionPermisoCamara.IR_A_AJUSTES;
    }

    //Método del botón Quitar foto: borra el archivo temporal y deja el reporte sin foto
    public void quitarFoto() {
        String ruta = rutaFoto.getValue();
        if (ruta != null && !new File(ruta).delete()) {
            Log.i("camara", "no se pudo eliminar la foto temporal");
        }
        rutaFoto.setValue(null);
    }

    //Al cerrar el formulario se elimina la foto temporal; no se guarda en la galería
    @Override
    protected void onCleared() {
        String ruta = rutaFoto.getValue();
        if (ruta != null && !new File(ruta).delete()) {
            Log.i("camara", "no se pudo eliminar la foto temporal");
        }
        trabajo.shutdown();
        super.onCleared();
    }

    //Carga los tipos de problema para el Spinner (API, caché o lista local)
    public void cargarTipos() {
        catalogos.tiposProblema(resultado -> {
            if (resultado.esExito() && resultado.getDatos() != null) {
                tipos.setValue(resultado.getDatos());
            }
        });
    }

    //Modo edición: carga el reporte para llenar el formulario
    public void cargarParaEditar(long id) {
        if (idEdicion == id && reporteEdicion.getValue() != null) {
            return;
        }
        idEdicion = id;
        repositorio.obtener(id, AmbitoCache.VISTA_PROPIOS, resultado -> {
            if (resultado.esExito() && resultado.getDatos() != null) {
                reporteEdicion.setValue(resultado.getDatos());
            } else {
                mostrarError(R.string.error_operacion);
            }
        });
    }

    public LiveData<List<ItemCatalogo>> getTipos() {
        return tipos;
    }

    public LiveData<Reporte> getReporteEdicion() {
        return reporteEdicion;
    }

    public LiveData<String> getErrorTipo() {
        return errorTipo;
    }

    //Método para validar y enviar el reporte: POST /Api al crear o PUT /Api/{id} al editar
    public void enviar(String descripcion, String direccion, ItemCatalogo tipo) {
        int validacionTipo = validarTipo(tipo);
        int validacionDescripcion = validarDescripcion(descripcion);
        int validacionUbicacion = validarUbicacion(tieneUbicacionGps() || tieneUbicacionGuardada(), direccion);
        errorTipo.setValue(textoError(validacionTipo));
        errorDescripcion.setValue(textoError(validacionDescripcion));
        errorDireccion.setValue(textoError(validacionUbicacion));
        for (int validacion : new int[]{validacionTipo, validacionDescripcion, validacionUbicacion}) {
            if (validacion != VALIDO) {
                mostrarError(validacion);
                return;
            }
        }
        if (!iniciarEnvio(R.string.reporte_no_enviado_sin_conexion)) {
            return;
        }
        String texto = descripcion.trim();
        String ubicacion = Mapeo.ubicacionPara(direccion, tieneUbicacionGps(), getLatitud(), getLongitud());
        Double lat = latitudGps();
        Double lon = longitudGps();
        if (idEdicion > 0) {
            repositorio.actualizar(idEdicion, peticion -> {
                peticion.setTitulo(Mapeo.tituloPara(tipo.getNombre(), texto));
                peticion.setDescripcion(texto);
                peticion.setTipoProblemaId(tipo.getId());
                if (ubicacion != null) {
                    peticion.setUbicacion(ubicacion);
                }
                if (lat != null) {
                    peticion.setCoordenadas(lat, lon);
                }
            }, AmbitoCache.VISTA_PROPIOS, resultado -> terminarEnvio(resultado, R.string.reporte_actualizado));
            return;
        }
        String ruta = rutaFoto.getValue();
        File carpeta = new File(getApplication().getCacheDir(), CamaraFragment.CARPETA_FOTOS);
        //La compresión de la foto se hace fuera del hilo principal
        trabajo.execute(() -> {
            File foto = null;
            if (ruta != null) {
                try {
                    foto = FotoReporte.comprimirParaEnvio(ruta, carpeta);
                } catch (IOException e) {
                    Log.i("camara", "no se pudo comprimir la foto: " + e.getClass().getSimpleName());
                }
            }
            ReportePeticion peticion = new ReportePeticion();
            peticion.setTitulo(Mapeo.tituloPara(tipo.getNombre(), texto));
            peticion.setDescripcion(texto);
            peticion.setTipoProblemaId(tipo.getId());
            peticion.setUbicacion(ubicacion);
            peticion.setCoordenadas(lat, lon);
            File fotoEnvio = foto;
            repositorio.crear(peticion, fotoEnvio, AmbitoCache.VISTA_PROPIOS, resultado -> {
                if (fotoEnvio != null && !fotoEnvio.delete()) {
                    Log.i("camara", "no se pudo eliminar la foto comprimida");
                }
                terminarEnvio(resultado, R.string.reporte_enviado);
            });
        });
    }

    //En edición, si el reporte ya tiene ubicación no hace falta escribirla de nuevo
    private boolean tieneUbicacionGuardada() {
        Reporte actual = reporteEdicion.getValue();
        return idEdicion > 0 && actual != null && actual.getDireccion() != null && !actual.getDireccion().trim().isEmpty();
    }

    //El tipo de problema es obligatorio (el backend exige la relación tiposProblema)
    static int validarTipo(ItemCatalogo tipo) {
        return tipo == null || tipo.getId() <= 0 ? R.string.error_tipo_problema_obligatorio : VALIDO;
    }

    //La descripción es obligatoria (CP-06-03)
    static int validarDescripcion(String texto) {
        if (texto == null || texto.trim().isEmpty()) {
            return R.string.error_descripcion_obligatoria;
        }
        return VALIDO;
    }

    //Método auxiliar que convierte el resultado de una validación en texto
    private String textoError(int validacion) {
        return validacion == VALIDO ? null : getApplication().getString(validacion);
    }
}

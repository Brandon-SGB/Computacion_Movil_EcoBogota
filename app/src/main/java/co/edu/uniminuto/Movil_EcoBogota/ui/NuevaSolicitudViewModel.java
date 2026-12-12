package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.app.Application;

import androidx.annotation.NonNull;
import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.local.AmbitoCache;
import co.edu.uniminuto.Movil_EcoBogota.data.model.ItemCatalogo;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Solicitud;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.SolicitudPeticion;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.CatalogoRepository;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.Mapeo;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.SolicitudRepository;

//ViewModel del formulario de solicitud de recolección (HU-11): crear con GPS o editar una solicitud PENDIENTE
public class NuevaSolicitudViewModel extends FormularioViewModel {

    //Unidades que se ofrecen (el backend guarda la unidad como texto)
    public static final List<String> UNIDADES = Arrays.asList("KG", "BOLSAS", "UNIDADES");

    //Errores de los campos; null cuando el campo es válido
    private final MutableLiveData<String> errorCantidad = new MutableLiveData<>();
    private final MutableLiveData<String> errorDireccion = new MutableLiveData<>();
    private final MutableLiveData<String> errorResiduo = new MutableLiveData<>();

    //Residuos del Spinner y solicitud en edición (id > 0 en modo edición)
    private final MutableLiveData<List<ItemCatalogo>> residuos = new MutableLiveData<>(Collections.emptyList());
    private final MutableLiveData<Solicitud> solicitudEdicion = new MutableLiveData<>();
    private long idEdicion = -1;

    private final SolicitudRepository repositorio;
    private final CatalogoRepository catalogos;

    public NuevaSolicitudViewModel(@NonNull Application application) {
        super(application);
        repositorio = new SolicitudRepository(application);
        catalogos = new CatalogoRepository(application);
    }

    public LiveData<String> getErrorCantidad() {
        return errorCantidad;
    }

    public LiveData<String> getErrorDireccion() {
        return errorDireccion;
    }

    public LiveData<String> getErrorResiduo() {
        return errorResiduo;
    }

    public LiveData<List<ItemCatalogo>> getResiduos() {
        return residuos;
    }

    public LiveData<Solicitud> getSolicitudEdicion() {
        return solicitudEdicion;
    }

    //Carga los residuos del Spinner (GET /conres/residuo o caché)
    public void cargarResiduos() {
        catalogos.residuos(resultado -> {
            if (resultado.esExito() && resultado.getDatos() != null) {
                residuos.setValue(resultado.getDatos());
            } else {
                mostrarError(R.string.error_catalogo_residuos);
            }
        });
    }

    //Modo edición: carga la solicitud para llenar el formulario
    public void cargarParaEditar(long id) {
        if (idEdicion == id && solicitudEdicion.getValue() != null) {
            return;
        }
        idEdicion = id;
        repositorio.obtener(id, AmbitoCache.VISTA_PROPIOS, resultado -> {
            if (resultado.esExito() && resultado.getDatos() != null) {
                solicitudEdicion.setValue(resultado.getDatos());
            } else {
                mostrarError(R.string.error_operacion);
            }
        });
    }

    //Método para validar y enviar la solicitud: POST /api al crear o PUT /api/{id} al editar
    public void enviar(String cantidad, String direccion, String observaciones, ItemCatalogo residuo, String unidad) {
        int validacionResiduo = validarResiduo(residuo);
        int validacionCantidad = validarCantidad(cantidad);
        int validacionUbicacion = validarUbicacion(tieneUbicacionGps(), direccion);
        errorResiduo.setValue(textoError(validacionResiduo));
        errorCantidad.setValue(textoError(validacionCantidad));
        errorDireccion.setValue(textoError(validacionUbicacion));
        for (int validacion : new int[]{validacionResiduo, validacionCantidad, validacionUbicacion}) {
            if (validacion != VALIDO) {
                mostrarError(validacion);
                return;
            }
        }
        if (!iniciarEnvio(R.string.solicitud_no_enviada_sin_conexion)) {
            return;
        }
        double valor = Double.parseDouble(cantidad.trim());
        //El backend no tiene columnas de coordenadas en la solicitud: el GPS se envía en el texto de la dirección
        String textoDireccion = Mapeo.ubicacionPara(direccion, tieneUbicacionGps(), getLatitud(), getLongitud());
        String textoObservaciones = observaciones == null || observaciones.trim().isEmpty() ? null
                : Mapeo.recortar(observaciones.trim(), Mapeo.MAX_TEXTO);
        String unidadEnvio = unidad == null ? UNIDADES.get(0) : unidad;
        if (idEdicion > 0) {
            repositorio.actualizar(idEdicion, peticion -> {
                peticion.setCantidad(valor);
                peticion.setUnidad(unidadEnvio);
                peticion.setDireccion(textoDireccion);
                peticion.setObservaciones(textoObservaciones);
                peticion.setResiduoId(residuo.getId());
            }, AmbitoCache.VISTA_PROPIOS, resultado -> terminarEnvio(resultado, R.string.solicitud_actualizada));
            return;
        }
        SolicitudPeticion peticion = new SolicitudPeticion();
        peticion.setCantidad(valor);
        peticion.setUnidad(unidadEnvio);
        peticion.setDireccion(textoDireccion);
        peticion.setObservaciones(textoObservaciones);
        peticion.setResiduoId(residuo.getId());
        repositorio.crear(peticion, AmbitoCache.VISTA_PROPIOS,
                resultado -> terminarEnvio(resultado, R.string.solicitud_enviada));
    }

    //El tipo de residuo es obligatorio (el backend exige la relación residuo)
    static int validarResiduo(ItemCatalogo residuo) {
        return residuo == null || residuo.getId() <= 0 ? R.string.error_residuo_obligatorio : VALIDO;
    }

    //La cantidad es obligatoria, numérica y mayor que 0 (CP-11-03)
    static int validarCantidad(String texto) {
        if (texto == null || texto.trim().isEmpty()) {
            return R.string.error_cantidad_obligatoria;
        }
        double cantidad;
        try {
            cantidad = Double.parseDouble(texto.trim());
        } catch (NumberFormatException e) {
            return R.string.error_cantidad_numerica;
        }
        if (Double.isNaN(cantidad) || Double.isInfinite(cantidad)) {
            return R.string.error_cantidad_numerica;
        }
        if (cantidad <= 0) {
            return R.string.error_cantidad_mayor_cero;
        }
        return VALIDO;
    }

    //Método auxiliar que convierte el resultado de una validación en texto
    private String textoError(int validacion) {
        return validacion == VALIDO ? null : getApplication().getString(validacion);
    }
}

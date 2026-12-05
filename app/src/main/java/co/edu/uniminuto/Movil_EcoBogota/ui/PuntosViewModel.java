package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.Manifest;
import android.app.Application;
import android.content.pm.PackageManager;
import android.location.Location;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;

import com.google.android.gms.location.LocationServices;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

import co.edu.uniminuto.Movil_EcoBogota.data.model.ItemCatalogo;
import co.edu.uniminuto.Movil_EcoBogota.data.model.PuntoReciclaje;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.CallbackRepositorio;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.CatalogoRepository;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.Mapeo;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.Resultado;

//ViewModel de la pantalla Puntos (HU-09: listado de puntos de reciclaje, filtro por residuo y distancia por GPS)
public class PuntosViewModel extends ListadoViewModel<PuntoReciclaje> {

    //Cálculo de la distancia en metros entre dos coordenadas
    interface CalculadoraDistancia {
        float metros(double latitudOrigen, double longitudOrigen, double latitudDestino, double longitudDestino);
    }

    //En la app se usa el cálculo de Android sobre el elipsoide WGS84
    static final CalculadoraDistancia DISTANCIA_ANDROID = (latOrigen, lonOrigen, latDestino, lonDestino) -> {
        float[] resultado = new float[1];
        Location.distanceBetween(latOrigen, lonOrigen, latDestino, lonDestino, resultado);
        return resultado[0];
    };

    private final CatalogoRepository repositorio;

    //Residuos para el filtro y residuo elegido (null = todos)
    private final MutableLiveData<List<ItemCatalogo>> residuos = new MutableLiveData<>(Collections.emptyList());
    private String residuoFiltro;

    //Todos los puntos recibidos; el filtro se aplica sobre esta lista sin volver a consultar
    private List<PuntoReciclaje> todos = new ArrayList<>();

    //Última ubicación conocida, solo en memoria (no se guarda ni se registra)
    private Location ubicacion;

    public PuntosViewModel(@NonNull Application application) {
        super(application);
        repositorio = new CatalogoRepository(application);
    }

    public LiveData<List<ItemCatalogo>> getResiduos() {
        return residuos;
    }

    //Carga los residuos del filtro, la ubicación (si hay permiso) y los puntos
    @Override
    public void cargar() {
        repositorio.residuos(resultado -> {
            if (resultado.esExito() && resultado.getDatos() != null) {
                residuos.setValue(resultado.getDatos());
            }
        });
        leerUbicacion();
        super.cargar();
    }

    @Override
    protected void consultar(CallbackRepositorio<List<PuntoReciclaje>> callback) {
        repositorio.puntos(resultado -> {
            if (resultado.esExito() && resultado.getDatos() != null) {
                todos = new ArrayList<>(resultado.getDatos());
            }
            callback.alTerminar(resultado);
        });
    }

    //Filtro por residuo elegido en el Spinner; null muestra todos
    public void filtrar(String residuo) {
        residuoFiltro = residuo;
        EstadoUi actual = getEstado().getValue();
        //Solo se vuelve a mostrar si ya hay un listado; mientras carga, el filtro se aplica al llegar los datos
        if (actual == EstadoUi.EXITO || actual == EstadoUi.SIN_RESULTADOS) {
            recibir(Resultado.exito(new ArrayList<>(todos)));
        }
    }

    @Override
    protected List<PuntoReciclaje> transformar(List<PuntoReciclaje> lista) {
        List<PuntoReciclaje> filtrados = Mapeo.filtrarPorResiduo(lista, residuoFiltro);
        if (ubicacion == null) {
            return filtrados;
        }
        return ordenarPorDistancia(filtrados, ubicacion.getLatitude(), ubicacion.getLongitude(), DISTANCIA_ANDROID);
    }

    //Usa la última ubicación conocida; sin permiso el listado se muestra sin distancias
    private void leerUbicacion() {
        boolean conPermiso = ContextCompat.checkSelfPermission(getApplication(), Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                || ContextCompat.checkSelfPermission(getApplication(), Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
        if (!conPermiso) {
            return;
        }
        try {
            LocationServices.getFusedLocationProviderClient(getApplication()).getLastLocation()
                    .addOnSuccessListener(ultima -> {
                        if (ultima != null) {
                            ubicacion = ultima;
                            filtrar(residuoFiltro);
                        }
                    });
        } catch (SecurityException e) {
            ubicacion = null;
        }
    }

    //Calcula la distancia de cada punto a la ubicación del usuario y ordena del más cercano al más lejano;
    //los puntos sin coordenadas quedan al final sin distancia. La ubicación no se guarda ni se registra.
    static List<PuntoReciclaje> ordenarPorDistancia(List<PuntoReciclaje> puntos, double latitud, double longitud,
                                                    CalculadoraDistancia calculadora) {
        List<PuntoReciclaje> ordenados = new ArrayList<>(puntos);
        for (PuntoReciclaje punto : ordenados) {
            if (punto.getLatitud() != null && punto.getLongitud() != null) {
                punto.setDistanciaMetros(calculadora.metros(latitud, longitud, punto.getLatitud(), punto.getLongitud()));
            } else {
                punto.setDistanciaMetros(null);
            }
        }
        ordenados.sort(Comparator.comparing(PuntoReciclaje::getDistanciaMetros,
                Comparator.nullsLast(Comparator.naturalOrder())));
        return ordenados;
    }
}

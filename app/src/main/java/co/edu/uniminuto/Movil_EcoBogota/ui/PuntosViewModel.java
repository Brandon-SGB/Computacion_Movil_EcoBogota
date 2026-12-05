package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.app.Application;
import android.location.Location;

import androidx.annotation.NonNull;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import co.edu.uniminuto.Movil_EcoBogota.data.model.PuntoReciclaje;

//ViewModel de la pantalla Puntos (HU-09: listado de puntos de reciclaje)
public class PuntosViewModel extends ListadoViewModel {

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

    public PuntosViewModel(@NonNull Application application) {
        super(application);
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

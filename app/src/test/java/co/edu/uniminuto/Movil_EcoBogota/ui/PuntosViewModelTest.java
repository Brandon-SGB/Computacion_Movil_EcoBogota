package co.edu.uniminuto.Movil_EcoBogota.ui;

import org.junit.Test;

import java.util.Arrays;
import java.util.List;

import co.edu.uniminuto.Movil_EcoBogota.data.model.PuntoReciclaje;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNull;

//Pruebas locales del orden por distancia de los puntos de reciclaje (HU-09)
public class PuntosViewModelTest {

    //Distancia aproximada en línea recta (1 grado ≈ 111 km) para no depender de Android en la prueba local
    private static final PuntosViewModel.CalculadoraDistancia DISTANCIA_PRUEBA =
            (latO, lonO, latD, lonD) -> (float) (Math.hypot(latD - latO, lonD - lonO) * 111_000);

    @Test
    public void puntos_seOrdenanDelMasCercanoAlMasLejano() {
        PuntoReciclaje lejano = punto(1, 4.80, -74.00);
        PuntoReciclaje cercano = punto(2, 4.61, -74.07);
        PuntoReciclaje medio = punto(3, 4.65, -74.06);

        List<PuntoReciclaje> ordenados = PuntosViewModel.ordenarPorDistancia(
                Arrays.asList(lejano, cercano, medio), 4.60, -74.08, DISTANCIA_PRUEBA);

        assertEquals(2, ordenados.get(0).getId());
        assertEquals(3, ordenados.get(1).getId());
        assertEquals(1, ordenados.get(2).getId());
    }

    @Test
    public void puntoSinCoordenadas_quedaAlFinalSinDistancia() {
        PuntoReciclaje sinUbicacion = punto(1, null, null);
        PuntoReciclaje conUbicacion = punto(2, 4.61, -74.07);

        List<PuntoReciclaje> ordenados = PuntosViewModel.ordenarPorDistancia(
                Arrays.asList(sinUbicacion, conUbicacion), 4.60, -74.08, DISTANCIA_PRUEBA);

        assertEquals(2, ordenados.get(0).getId());
        assertEquals(1, ordenados.get(1).getId());
        assertNull(ordenados.get(1).getDistanciaMetros());
    }

    private static PuntoReciclaje punto(long id, Double latitud, Double longitud) {
        PuntoReciclaje punto = new PuntoReciclaje();
        punto.setId(id);
        punto.setNombre("Punto " + id);
        punto.setLatitud(latitud);
        punto.setLongitud(longitud);
        return punto;
    }
}

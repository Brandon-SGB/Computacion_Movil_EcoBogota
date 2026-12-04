package co.edu.uniminuto.Movil_EcoBogota.ui;

import org.junit.Test;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;

//Pruebas locales del cálculo de tamaño de la foto comprimida (HU-06)
public class FotoReporteTest {

    @Test
    public void fotoHorizontalGrande_seReduceA1600DeAncho() {
        assertArrayEquals(new int[]{1600, 1200}, FotoReporte.calcularDimensiones(4000, 3000, 1600));
    }

    @Test
    public void fotoVerticalGrande_seReduceA1600DeAlto() {
        assertArrayEquals(new int[]{1200, 1600}, FotoReporte.calcularDimensiones(3000, 4000, 1600));
    }

    @Test
    public void fotoPequena_conservaSuTamano() {
        assertArrayEquals(new int[]{1024, 768}, FotoReporte.calcularDimensiones(1024, 768, 1600));
        assertArrayEquals(new int[]{1600, 900}, FotoReporte.calcularDimensiones(1600, 900, 1600));
    }

    @Test
    public void fotoMuyAlargada_noQuedaConLadoCero() {
        assertArrayEquals(new int[]{1600, 1}, FotoReporte.calcularDimensiones(10000, 2, 1600));
    }

    //La decodificación reduce por potencias de 2 sin quedar por debajo del lado máximo
    @Test
    public void inSampleSize_segunTamano() {
        assertEquals(1, FotoReporte.calcularInSampleSize(1600, 1200, 1600));
        assertEquals(1, FotoReporte.calcularInSampleSize(3000, 2000, 1600));
        assertEquals(2, FotoReporte.calcularInSampleSize(4000, 3000, 1600));
        assertEquals(4, FotoReporte.calcularInSampleSize(3000, 8000, 1600));
    }
}

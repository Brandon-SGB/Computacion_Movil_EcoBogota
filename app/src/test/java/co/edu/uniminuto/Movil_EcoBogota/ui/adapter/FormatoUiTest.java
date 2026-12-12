package co.edu.uniminuto.Movil_EcoBogota.ui.adapter;

import org.junit.Test;

import java.time.ZoneId;

import co.edu.uniminuto.Movil_EcoBogota.R;

import static org.junit.Assert.assertEquals;

//Pruebas locales del formato de las tarjetas de los listados
public class FormatoUiTest {

    private static final ZoneId BOGOTA = ZoneId.of("America/Bogota");

    @Test
    public void estado_seMuestraLegible() {
        assertEquals("En proceso", FormatoUi.textoEstado("EN_PROCESO"));
        assertEquals("Pendiente", FormatoUi.textoEstado("PENDIENTE"));
        assertEquals("", FormatoUi.textoEstado(null));
    }

    @Test
    public void unidad_seMuestraEnMinusculas() {
        assertEquals("kg", FormatoUi.textoUnidad("KG"));
        assertEquals("bolsas", FormatoUi.textoUnidad("BOLSAS"));
        assertEquals("", FormatoUi.textoUnidad(null));
    }

    @Test
    public void colorEstado_segunElGrupo() {
        assertEquals(R.color.estado_pendiente, FormatoUi.colorEstado("PENDIENTE"));
        assertEquals(R.color.estado_en_curso, FormatoUi.colorEstado("EN_PROCESO"));
        assertEquals(R.color.estado_terminado, FormatoUi.colorEstado("RESUELTO"));
        assertEquals(R.color.estado_terminado, FormatoUi.colorEstado("COMPLETADA"));
        assertEquals(R.color.estado_rechazado, FormatoUi.colorEstado("CANCELADO"));
        assertEquals(R.color.estado_otro, FormatoUi.colorEstado("DESCONOCIDO"));
        assertEquals(R.color.estado_otro, FormatoUi.colorEstado(null));
    }

    @Test
    public void fechaIsoConZona_seConvierteALaZonaLocal() {
        assertEquals("03/12/2026 10:15", FormatoUi.formatearFecha("2026-12-03T15:15:30Z", BOGOTA));
        assertEquals("03/12/2026 10:15", FormatoUi.formatearFecha("2026-12-03T10:15:30-05:00", BOGOTA));
    }

    @Test
    public void fechaIsoSinZona_seMuestraIgual() {
        assertEquals("03/12/2026 10:15", FormatoUi.formatearFecha("2026-12-03T10:15:30", BOGOTA));
        assertEquals("03/12/2026 10:15", FormatoUi.formatearFecha("2026-12-03T10:15:30.123456", BOGOTA));
        assertEquals("03/12/2026", FormatoUi.formatearFecha("2026-12-03", BOGOTA));
    }

    //Jackson puede enviar las fechas como milisegundos desde 1970
    @Test
    public void fechaEnMilisegundos_seConvierteALaZonaLocal() {
        assertEquals("03/12/2026 10:15", FormatoUi.formatearFecha("1796310930000", BOGOTA));
    }

    @Test
    public void fechaNoReconocida_seDejaIgual() {
        assertEquals("ayer", FormatoUi.formatearFecha("ayer", BOGOTA));
        assertEquals("", FormatoUi.formatearFecha(null, BOGOTA));
    }

    @Test
    public void descripcionLarga_seResume() {
        assertEquals("Basura…", FormatoUi.resumir("Basura acumulada", 7));
        assertEquals("Corta", FormatoUi.resumir("  Corta  ", 10));
        assertEquals("", FormatoUi.resumir(null, 10));
    }

    @Test
    public void metros_seConviertenAKilometrosConUnDecimal() {
        assertEquals(1.2, FormatoUi.metrosAKilometros(1249f), 0.0001);
        assertEquals(1.3, FormatoUi.metrosAKilometros(1250f), 0.0001);
        assertEquals(0.4, FormatoUi.metrosAKilometros(350f), 0.0001);
        assertEquals(0.0, FormatoUi.metrosAKilometros(20f), 0.0001);
        assertEquals(15.0, FormatoUi.metrosAKilometros(15000f), 0.0001);
    }

    @Test
    public void cantidad_sinCerosSobrantes() {
        assertEquals("3", FormatoUi.formatearCantidad(3.0));
        assertEquals("2.5", FormatoUi.formatearCantidad(2.50));
        assertEquals("0.75", FormatoUi.formatearCantidad(0.75));
    }
}

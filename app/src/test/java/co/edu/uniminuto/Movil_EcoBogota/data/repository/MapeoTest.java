package co.edu.uniminuto.Movil_EcoBogota.data.repository;

import org.junit.Test;

import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import co.edu.uniminuto.Movil_EcoBogota.data.model.PuntoReciclaje;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Reporte;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Solicitud;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.ReporteApi;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.ReportePeticion;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.SolicitudApi;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

//Pruebas locales de la conversión entre el contrato real del backend y los modelos de la app
public class MapeoTest {

    //El backend nombra el rol ADMIN; la app lo guarda como ADMINISTRADOR
    @Test
    public void rolDelBackend_seTraduce() {
        assertEquals("ADMINISTRADOR", Mapeo.rolDesdeNombre("ADMIN"));
        assertEquals("ADMINISTRADOR", Mapeo.rolDesdeNombre("ROLE_ADMIN"));
        assertEquals("ADMINISTRADOR", Mapeo.rolDesdeNombre(" administrador "));
        assertEquals("CIUDADANO", Mapeo.rolDesdeNombre("CIUDADANO"));
        assertEquals("CIUDADANO", Mapeo.rolDesdeNombre(null));
    }

    //El título obligatorio sale del tipo de problema o de la descripción
    @Test
    public void titulo_seGeneraDelTipoODeLaDescripcion() {
        assertEquals("Escombros", Mapeo.tituloPara("Escombros", "Hay escombros"));
        assertEquals("Hay basura", Mapeo.tituloPara(null, " Hay basura "));
        assertEquals("Reporte ambiental", Mapeo.tituloPara("", ""));
    }

    //La ubicación obligatoria es la dirección o, si solo hay GPS, las coordenadas
    @Test
    public void ubicacion_direccionOCoordenadas() {
        assertEquals("Calle 26 # 7-10", Mapeo.ubicacionPara(" Calle 26 # 7-10 ", true, 4.6, -74.1));
        assertEquals("GPS 4.60971, -74.08175", Mapeo.ubicacionPara("", true, 4.609710, -74.081750));
        assertNull(Mapeo.ubicacionPara(" ", false, 0, 0));
        assertTrue(Mapeo.esUbicacionGps("GPS 4.60971, -74.08175"));
        assertFalse(Mapeo.esUbicacionGps("Calle 26"));
    }

    //Solo se muestran los reportes activos; el tipo se nombra con el catálogo
    @Test
    public void reportes_soloActivosConNombreDelTipo() {
        ReporteApi activo = reporteApi(1, 1, 2L);
        ReporteApi inactivo = reporteApi(2, 0, 2L);
        Map<Long, String> tipos = new HashMap<>();
        tipos.put(2L, "Escombros");
        List<Reporte> reportes = Mapeo.aReportes(Arrays.asList(activo, inactivo), tipos);
        assertEquals(1, reportes.size());
        assertEquals("Escombros", reportes.get(0).getTipoProblema());
        assertEquals("Calle 1", reportes.get(0).getDireccion());
        assertEquals("1796310930000", reportes.get(0).getFechaCreacion());
        assertFalse(reportes.get(0).isTieneFoto());
    }

    //Sin el tipo en el catálogo se muestra el título del backend
    @Test
    public void reporte_sinCatalogo_usaTitulo() {
        Reporte reporte = Mapeo.aReporte(reporteApi(3, 1, 9L), Collections.emptyMap());
        assertEquals("Titulo", reporte.getTipoProblema());
    }

    //El PUT reenvía el reporte completo con las relaciones como objetos con id
    @Test
    public void peticionDesdeReporte_conservaRelaciones() {
        ReporteApi actual = reporteApi(4, 1, 2L);
        actual.setResiduoId(5L);
        ReportePeticion peticion = ReportePeticion.desde(actual);
        peticion.setEstado("EN_PROCESO");
        assertEquals(2L, peticion.getTiposProblema().getId());
        assertEquals(5L, peticion.getResiduo().getId());
        assertNull(peticion.getPuntosReciclaje());
        assertEquals("EN_PROCESO", peticion.getEstado());
        assertEquals("Calle 1", peticion.getUbicacion());
    }

    //Latitud y longitud se envían juntas o ninguna
    @Test
    public void coordenadasIncompletas_noSeEnvian() {
        ReportePeticion peticion = new ReportePeticion();
        peticion.setCoordenadas(4.6, null);
        assertNull(peticion.getLatitud());
        assertNull(peticion.getLongitud());
    }

    @Test
    public void solicitudes_soloActivasConNombreDelResiduo() {
        SolicitudApi activa = new SolicitudApi();
        activa.setId(1);
        activa.setActivo(1);
        activa.setCantidad(2.5);
        activa.setUnidad("KG");
        activa.setResiduoId(3L);
        SolicitudApi inactiva = new SolicitudApi();
        inactiva.setActivo(0);
        Map<Long, String> residuos = new HashMap<>();
        residuos.put(3L, "Vidrio");
        List<Solicitud> solicitudes = Mapeo.aSolicitudes(Arrays.asList(activa, inactiva), residuos);
        assertEquals(1, solicitudes.size());
        assertEquals("Vidrio", solicitudes.get(0).getResiduo());
        assertEquals(2.5, solicitudes.get(0).getCantidad(), 0.0001);
    }

    @Test
    public void puntos_filtroPorResiduoSinMayusculas() {
        PuntoReciclaje vidrio = new PuntoReciclaje();
        vidrio.setResiduos("Vidrio, Papel");
        PuntoReciclaje plastico = new PuntoReciclaje();
        plastico.setResiduos("Plástico");
        List<PuntoReciclaje> puntos = Arrays.asList(vidrio, plastico);
        assertEquals(1, Mapeo.filtrarPorResiduo(puntos, "vidrio").size());
        assertEquals(2, Mapeo.filtrarPorResiduo(puntos, null).size());
    }

    private static ReporteApi reporteApi(long id, int activo, Long tipo) {
        ReporteApi api = new ReporteApi();
        api.setId(id);
        api.setActivo(activo);
        api.setTitulo("Titulo");
        api.setDescripcion("Descripcion");
        api.setUbicacion("Calle 1");
        api.setEstado("PENDIENTE");
        api.setTipoProblemaId(tipo);
        api.setFechaReporte("1796310930000");
        return api;
    }
}

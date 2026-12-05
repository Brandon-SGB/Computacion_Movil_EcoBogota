package co.edu.uniminuto.Movil_EcoBogota.data.local;

import android.content.Context;
import android.database.Cursor;

import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;

import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import co.edu.uniminuto.Movil_EcoBogota.data.local.dao.CatalogoDAO;
import co.edu.uniminuto.Movil_EcoBogota.data.local.dao.PuntoReciclajeDAO;
import co.edu.uniminuto.Movil_EcoBogota.data.local.dao.ReporteDAO;
import co.edu.uniminuto.Movil_EcoBogota.data.local.dao.SolicitudDAO;
import co.edu.uniminuto.Movil_EcoBogota.data.model.ItemCatalogo;
import co.edu.uniminuto.Movil_EcoBogota.data.model.PuntoReciclaje;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Reporte;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Solicitud;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

//Prueba en el dispositivo de la caché SQLite (R3): ManagerDB y DAO sobre una base temporal aislada
@RunWith(AndroidJUnit4.class)
public class CacheSQLiteTest {

    private static final String BD_PRUEBA = "ecobogota_prueba.db";
    private static final String AMBITO_A = AmbitoCache.de(1, "CIUDADANO", AmbitoCache.VISTA_PROPIOS);
    private static final String AMBITO_B = AmbitoCache.de(2, "CIUDADANO", AmbitoCache.VISTA_PROPIOS);

    private Context context;
    private ManagerDB managerDB;
    private ReporteDAO reporteDAO;
    private SolicitudDAO solicitudDAO;

    @Before
    public void abrirBase() {
        context = InstrumentationRegistry.getInstrumentation().getTargetContext();
        context.deleteDatabase(BD_PRUEBA);
        abrir();
    }

    @After
    public void borrarBase() {
        managerDB.close();
        context.deleteDatabase(BD_PRUEBA);
    }

    private void abrir() {
        managerDB = new ManagerDB(context, BD_PRUEBA);
        reporteDAO = new ReporteDAO(managerDB);
        solicitudDAO = new SolicitudDAO(managerDB);
    }

    //CREATE TABLE: onCreate crea las cuatro tablas de la caché
    @Test
    public void alAbrir_seCreanLasTablas() {
        List<String> tablas = new ArrayList<>();
        try (Cursor cursor = managerDB.getReadableDatabase().rawQuery(
                "SELECT name FROM sqlite_master WHERE type = 'table'", null)) {
            while (cursor.moveToNext()) {
                tablas.add(cursor.getString(0));
            }
        }
        assertTrue(tablas.containsAll(Arrays.asList(ManagerDB.TABLA_REPORTES, ManagerDB.TABLA_SOLICITUDES,
                ManagerDB.TABLA_CATALOGOS, ManagerDB.TABLA_PUNTOS)));
    }

    //INSERT, SELECT por id y listado, UPDATE y DELETE de reportes
    @Test
    public void reportes_insertarConsultarActualizarEliminar() {
        assertNotEquals(-1, reporteDAO.insertar(AMBITO_A, reporte(10, "PENDIENTE", "2026-12-01T10:00:00")));
        assertNotEquals(-1, reporteDAO.insertar(AMBITO_A, reporte(11, "EN_PROCESO", "2026-12-02T10:00:00")));

        Reporte guardado = reporteDAO.consultarPorId(AMBITO_A, 10);
        assertNotNull(guardado);
        assertEquals("Basura en vía pública", guardado.getTipoProblema());
        assertEquals("PENDIENTE", guardado.getEstado());
        assertTrue(guardado.isTieneFoto());

        List<Reporte> lista = reporteDAO.listar(AMBITO_A);
        assertEquals(2, lista.size());
        assertEquals(11, lista.get(0).getId());

        guardado.setEstado("RESUELTO");
        assertEquals(1, reporteDAO.actualizar(AMBITO_A, guardado));
        assertEquals("RESUELTO", reporteDAO.consultarPorId(AMBITO_A, 10).getEstado());

        assertEquals(1, reporteDAO.eliminar(AMBITO_A, 10));
        assertNull(reporteDAO.consultarPorId(AMBITO_A, 10));
        assertEquals(1, reporteDAO.listar(AMBITO_A).size());
    }

    @Test
    public void solicitudes_insertarConsultarActualizarEliminar() {
        assertNotEquals(-1, solicitudDAO.insertar(AMBITO_A, solicitud(20, 3.5)));
        Solicitud guardada = solicitudDAO.consultarPorId(AMBITO_A, 20);
        assertNotNull(guardada);
        assertEquals(3.5, guardada.getCantidad(), 0.0001);
        assertEquals("KG", guardada.getUnidad());

        guardada.setCantidad(5);
        assertEquals(1, solicitudDAO.actualizar(AMBITO_A, guardada));
        assertEquals(5, solicitudDAO.consultarPorId(AMBITO_A, 20).getCantidad(), 0.0001);

        assertEquals(1, solicitudDAO.eliminar(AMBITO_A, 20));
        assertTrue(solicitudDAO.listar(AMBITO_A).isEmpty());
    }

    //El reemplazo con la respuesta de la API sustituye el listado completo del ámbito
    @Test
    public void reemplazarLista_sustituyeElListado() {
        long generacion = managerDB.getGeneracion();
        reporteDAO.insertar(AMBITO_A, reporte(1, "PENDIENTE", "2026-12-01T10:00:00"));
        assertTrue(reporteDAO.reemplazarLista(AMBITO_A,
                Arrays.asList(reporte(2, "PENDIENTE", "2026-12-02T10:00:00"),
                        reporte(3, "RESUELTO", "2026-12-03T10:00:00")), generacion));
        List<Reporte> lista = reporteDAO.listar(AMBITO_A);
        assertEquals(2, lista.size());
        assertNull(reporteDAO.consultarPorId(AMBITO_A, 1));
    }

    //Una respuesta vacía de la API deja la caché vacía (no conserva datos viejos)
    @Test
    public void reemplazarConListaVacia_dejaCacheVacia() {
        reporteDAO.insertar(AMBITO_A, reporte(1, "PENDIENTE", "2026-12-01T10:00:00"));
        assertTrue(reporteDAO.reemplazarLista(AMBITO_A, Collections.emptyList(), managerDB.getGeneracion()));
        assertTrue(reporteDAO.listar(AMBITO_A).isEmpty());
    }

    //Si una fila falla, la transacción se revierte y se conserva la caché anterior
    @Test
    public void reemplazoFallido_conservaCacheAnterior() {
        reporteDAO.insertar(AMBITO_A, reporte(1, "PENDIENTE", "2026-12-01T10:00:00"));
        Reporte invalido = reporte(3, "PENDIENTE", "2026-12-03T10:00:00");
        invalido.setDescripcion(null);
        assertFalse(reporteDAO.reemplazarLista(AMBITO_A,
                Arrays.asList(reporte(2, "PENDIENTE", "2026-12-02T10:00:00"), invalido),
                managerDB.getGeneracion()));
        List<Reporte> lista = reporteDAO.listar(AMBITO_A);
        assertEquals(1, lista.size());
        assertEquals(1, lista.get(0).getId());
    }

    //Una cuenta no ve ni borra los datos de otra
    @Test
    public void ambitos_aisladosEntreCuentas() {
        reporteDAO.insertar(AMBITO_A, reporte(1, "PENDIENTE", "2026-12-01T10:00:00"));
        reporteDAO.insertar(AMBITO_B, reporte(2, "PENDIENTE", "2026-12-01T10:00:00"));

        assertNull(reporteDAO.consultarPorId(AMBITO_B, 1));
        assertTrue(reporteDAO.reemplazarLista(AMBITO_A, Collections.emptyList(), managerDB.getGeneracion()));
        assertEquals(1, reporteDAO.listar(AMBITO_B).size());
        assertEquals(0, reporteDAO.eliminar(AMBITO_A, 2));
        assertNotNull(reporteDAO.consultarPorId(AMBITO_B, 2));
    }

    //Al cerrar sesión se borran reportes y solicitudes; los catálogos públicos se conservan
    @Test
    public void limpiarCachePrivada_borraDatosPrivados() {
        CatalogoDAO catalogoDAO = new CatalogoDAO(managerDB);
        reporteDAO.insertar(AMBITO_A, reporte(1, "PENDIENTE", "2026-12-01T10:00:00"));
        solicitudDAO.insertar(AMBITO_B, solicitud(2, 1));
        catalogoDAO.insertar(CatalogoDAO.RESIDUO, new ItemCatalogo(1, "Plástico"));

        managerDB.limpiarCachePrivada();

        assertTrue(reporteDAO.listar(AMBITO_A).isEmpty());
        assertTrue(solicitudDAO.listar(AMBITO_B).isEmpty());
        assertEquals(1, catalogoDAO.listar(CatalogoDAO.RESIDUO).size());
    }

    //Una respuesta que llega después de cerrar sesión no vuelve a llenar la caché
    @Test
    public void respuestaTardia_noRepueblaTrasCerrarSesion() {
        long generacionPeticion = managerDB.getGeneracion();
        managerDB.limpiarCachePrivada();

        assertFalse(reporteDAO.reemplazarLista(AMBITO_A,
                Collections.singletonList(reporte(1, "PENDIENTE", "2026-12-01T10:00:00")), generacionPeticion));
        assertFalse(reporteDAO.guardarSiVigente(AMBITO_A, reporte(2, "PENDIENTE", "2026-12-01T10:00:00"),
                generacionPeticion));
        assertFalse(solicitudDAO.reemplazarLista(AMBITO_A,
                Collections.singletonList(solicitud(3, 1)), generacionPeticion));
        assertTrue(reporteDAO.listar(AMBITO_A).isEmpty());
        assertTrue(solicitudDAO.listar(AMBITO_A).isEmpty());

        assertTrue(reporteDAO.guardarSiVigente(AMBITO_A, reporte(4, "PENDIENTE", "2026-12-01T10:00:00"),
                managerDB.getGeneracion()));
    }

    //Los datos siguen guardados después de cerrar y volver a abrir la base (como al reabrir la app)
    @Test
    public void cache_persisteAlReabrir() {
        reporteDAO.insertar(AMBITO_A, reporte(1, "PENDIENTE", "2026-12-01T10:00:00"));
        new CatalogoDAO(managerDB).reemplazarLista(CatalogoDAO.TIPO_PROBLEMA,
                Arrays.asList(new ItemCatalogo(2, "Escombros"), new ItemCatalogo(1, "Basura en vía pública")));
        managerDB.close();

        abrir();
        assertNotNull(reporteDAO.consultarPorId(AMBITO_A, 1));
        List<ItemCatalogo> tipos = new CatalogoDAO(managerDB).listar(CatalogoDAO.TIPO_PROBLEMA);
        assertEquals(2, tipos.size());
        assertEquals("Basura en vía pública", tipos.get(0).getNombre());
    }

    @Test
    public void puntos_reemplazarYConsultar() {
        PuntoReciclajeDAO puntoDAO = new PuntoReciclajeDAO(managerDB);
        PuntoReciclaje conUbicacion = punto(1, "Punto Norte", 4.7, -74.05);
        PuntoReciclaje sinUbicacion = punto(2, "Punto Centro", null, null);
        assertTrue(puntoDAO.reemplazarLista(Arrays.asList(conUbicacion, sinUbicacion)));

        assertEquals(2, puntoDAO.listar().size());
        PuntoReciclaje guardado = puntoDAO.consultarPorId(1);
        assertNotNull(guardado);
        assertEquals(4.7, guardado.getLatitud(), 0.000001);
        assertNull(puntoDAO.consultarPorId(2).getLatitud());
    }

    private static Reporte reporte(long id, String estado, String fecha) {
        Reporte reporte = new Reporte();
        reporte.setId(id);
        reporte.setTipoProblemaId(1L);
        reporte.setTipoProblema("Basura en vía pública");
        reporte.setDescripcion("Descripción de prueba " + id);
        reporte.setDireccion("Dirección de prueba");
        reporte.setEstado(estado);
        reporte.setFechaCreacion(fecha);
        reporte.setTieneFoto(true);
        return reporte;
    }

    private static Solicitud solicitud(long id, double cantidad) {
        Solicitud solicitud = new Solicitud();
        solicitud.setId(id);
        solicitud.setResiduoId(1L);
        solicitud.setResiduo("Plástico");
        solicitud.setCantidad(cantidad);
        solicitud.setUnidad("KG");
        solicitud.setDireccion("Dirección de prueba");
        solicitud.setEstado("PENDIENTE");
        solicitud.setFechaCreacion("2026-12-01T10:00:00");
        return solicitud;
    }

    private static PuntoReciclaje punto(long id, String nombre, Double latitud, Double longitud) {
        PuntoReciclaje punto = new PuntoReciclaje();
        punto.setId(id);
        punto.setNombre(nombre);
        punto.setDireccion("Dirección de prueba");
        punto.setLatitud(latitud);
        punto.setLongitud(longitud);
        punto.setHorario("L-V 8:00-17:00");
        punto.setResiduos("Plástico, Vidrio");
        return punto;
    }
}

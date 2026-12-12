package co.edu.uniminuto.Movil_EcoBogota.data.repository;

import android.content.Context;
import android.content.res.Resources;
import android.database.SQLException;
import android.util.Log;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.local.dao.CatalogoDAO;
import co.edu.uniminuto.Movil_EcoBogota.data.local.dao.PuntoReciclajeDAO;
import co.edu.uniminuto.Movil_EcoBogota.data.model.ItemCatalogo;
import co.edu.uniminuto.Movil_EcoBogota.data.model.PuntoReciclaje;
import co.edu.uniminuto.Movil_EcoBogota.data.remote.dto.CatalogoApi;

//Catálogos (tipos de problema y residuos) y puntos de reciclaje: API -> caché SQLite -> pantalla
public class CatalogoRepository extends RepositorioBase {

    private final CatalogoDAO catalogoDAO;
    private final PuntoReciclajeDAO puntoDAO;

    public CatalogoRepository(Context context) {
        super(context);
        catalogoDAO = new CatalogoDAO(managerDB);
        puntoDAO = new PuntoReciclajeDAO(managerDB);
    }

    //Tipos de problema: el backend no publica hoy un endpoint para ellos (cambio 3 propuesto).
    //Se intenta GET /concat/tiposproblema; si no responde con datos se usa lo guardado o la lista local
    public void tiposProblema(CallbackRepositorio<List<ItemCatalogo>> callback) {
        this.<List<CatalogoApi>, List<ItemCatalogo>>llamar(() -> api().listarTiposProblema(),
                cuerpo -> {
                    List<ItemCatalogo> items = Mapeo.aCatalogo(cuerpo);
                    if (items.isEmpty()) {
                        return Resultado.<List<ItemCatalogo>>error(PoliticaCache.Decision.ERROR_SERVIDOR, 0, null);
                    }
                    guardarCatalogo(CatalogoDAO.TIPO_PROBLEMA, items);
                    return Resultado.exito(items);
                },
                null,
                resultado -> {
                    if (resultado.esExito()) {
                        callback.alTerminar(resultado);
                    } else {
                        EJECUTOR.execute(() -> entregar(callback, Resultado.exito(tiposProblemaGuardados())));
                    }
                });
    }

    //Residuos: GET /conres/residuo; sin conexión se usa el catálogo guardado
    public void residuos(CallbackRepositorio<List<ItemCatalogo>> callback) {
        llamar(() -> api().listarResiduos(),
                cuerpo -> {
                    List<ItemCatalogo> items = Mapeo.aCatalogo(cuerpo);
                    guardarCatalogo(CatalogoDAO.RESIDUO, items);
                    return Resultado.exito(items);
                },
                () -> {
                    List<ItemCatalogo> guardados = catalogoDAO.listar(CatalogoDAO.RESIDUO);
                    return guardados.isEmpty()
                            ? Resultado.error(PoliticaCache.Decision.ERROR_SIN_CONEXION, 0, null)
                            : Resultado.desdeCache(guardados);
                },
                callback);
    }

    //Puntos de reciclaje: GET /conpre/puntosreciclaje; sin conexión se usan los guardados
    public void puntos(CallbackRepositorio<List<PuntoReciclaje>> callback) {
        llamar(() -> api().listarPuntos(),
                cuerpo -> {
                    List<PuntoReciclaje> puntos = Mapeo.aPuntos(cuerpo);
                    try {
                        puntoDAO.reemplazarLista(puntos);
                    } catch (SQLException e) {
                        Log.i("cache", "no se pudo guardar los puntos: " + e.getClass().getSimpleName());
                    }
                    return Resultado.exito(puntos);
                },
                () -> {
                    List<PuntoReciclaje> guardados = puntoDAO.listar();
                    PoliticaCache.Decision decision = PoliticaCache.decidir(
                            PoliticaCache.ResultadoRed.ERROR_TRANSPORTE, !guardados.isEmpty());
                    return decision == PoliticaCache.Decision.MOSTRAR_CACHE_CON_AVISO
                            ? Resultado.desdeCache(guardados)
                            : Resultado.error(decision, 0, null);
                },
                callback);
    }

    //Nombres de los tipos de problema por id (para mostrar el tipo en los reportes); se llama en el hilo de SQLite
    Map<Long, String> nombresTiposProblema() {
        return Mapeo.nombresPorId(tiposProblemaGuardados());
    }

    //Nombres de los residuos por id (para mostrar el residuo en las solicitudes); se llama en el hilo de SQLite
    Map<Long, String> nombresResiduos() {
        try {
            return Mapeo.nombresPorId(catalogoDAO.listar(CatalogoDAO.RESIDUO));
        } catch (SQLException e) {
            return Mapeo.nombresPorId(null);
        }
    }

    private List<ItemCatalogo> tiposProblemaGuardados() {
        try {
            List<ItemCatalogo> guardados = catalogoDAO.listar(CatalogoDAO.TIPO_PROBLEMA);
            if (!guardados.isEmpty()) {
                return guardados;
            }
        } catch (SQLException e) {
            Log.i("cache", "no se pudo leer el catálogo: " + e.getClass().getSimpleName());
        }
        return tiposProblemaLocales(context.getResources());
    }

    private void guardarCatalogo(String tipo, List<ItemCatalogo> items) {
        try {
            catalogoDAO.reemplazarLista(tipo, items);
        } catch (SQLException e) {
            Log.i("cache", "no se pudo guardar el catálogo: " + e.getClass().getSimpleName());
        }
    }

    //Lista local de tipos de problema (res/values/catalogos.xml); los id deben coincidir con la tabla tipos_problema
    static List<ItemCatalogo> tiposProblemaLocales(Resources recursos) {
        String[] nombres = recursos.getStringArray(R.array.tipos_problema_nombres);
        int[] ids = recursos.getIntArray(R.array.tipos_problema_ids);
        List<ItemCatalogo> items = new ArrayList<>();
        for (int i = 0; i < Math.min(nombres.length, ids.length); i++) {
            items.add(new ItemCatalogo(ids[i], nombres[i]));
        }
        return items;
    }
}

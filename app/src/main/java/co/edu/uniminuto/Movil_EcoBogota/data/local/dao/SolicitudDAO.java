package co.edu.uniminuto.Movil_EcoBogota.data.local.dao;

import android.content.ContentValues;
import android.database.Cursor;
import android.database.SQLException;
import android.database.sqlite.SQLiteDatabase;
import android.util.Log;

import java.util.ArrayList;
import java.util.List;

import co.edu.uniminuto.Movil_EcoBogota.data.local.ManagerDB;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Solicitud;

import static co.edu.uniminuto.Movil_EcoBogota.data.local.ManagerDB.*;

//DAO de la caché de solicitudes de recolección (HU-12): operaciones SQL sobre solicitudes_cache.
//No muestra mensajes ni toca vistas; se ejecuta fuera del hilo principal desde el repositorio.
public class SolicitudDAO {

    private static final String FILTRO_AMBITO = COL_AMBITO + " = ?";
    private static final String FILTRO_AMBITO_ID = COL_AMBITO + " = ? AND " + COL_ID_REMOTO + " = ?";

    private static final String CONSULTA_LISTADO = "SELECT * FROM " + TABLA_SOLICITUDES
            + " WHERE " + COL_AMBITO + " = ?"
            + " ORDER BY " + COL_FECHA_CREACION + " DESC, " + COL_ID_REMOTO + " DESC";

    private final ManagerDB managerDB;

    public SolicitudDAO(ManagerDB managerDB) {
        this.managerDB = managerDB;
    }

    //INSERT (o reemplazo si ya existe el mismo id en el ámbito); devuelve el id de la fila o -1
    public long insertar(String ambito, Solicitud solicitud) {
        SQLiteDatabase db = managerDB.getWritableDatabase();
        return db.insertWithOnConflict(TABLA_SOLICITUDES, null, aValores(ambito, solicitud),
                SQLiteDatabase.CONFLICT_REPLACE);
    }

    //SELECT de una solicitud por id dentro del ámbito; null si no está guardada
    public Solicitud consultarPorId(String ambito, long id) {
        SQLiteDatabase db = managerDB.getReadableDatabase();
        try (Cursor cursor = db.query(TABLA_SOLICITUDES, null, FILTRO_AMBITO_ID,
                new String[]{ambito, String.valueOf(id)}, null, null, null)) {
            return cursor.moveToFirst() ? desdeCursor(cursor) : null;
        }
    }

    //SELECT del listado del ámbito, más reciente primero
    public List<Solicitud> listar(String ambito) {
        SQLiteDatabase db = managerDB.getReadableDatabase();
        List<Solicitud> solicitudes = new ArrayList<>();
        try (Cursor cursor = db.rawQuery(CONSULTA_LISTADO, new String[]{ambito})) {
            while (cursor.moveToNext()) {
                solicitudes.add(desdeCursor(cursor));
            }
        }
        return solicitudes;
    }

    //UPDATE de una solicitud del ámbito; devuelve las filas actualizadas
    public int actualizar(String ambito, Solicitud solicitud) {
        SQLiteDatabase db = managerDB.getWritableDatabase();
        ContentValues valores = aValores(ambito, solicitud);
        valores.remove(COL_AMBITO);
        valores.remove(COL_ID_REMOTO);
        return db.update(TABLA_SOLICITUDES, valores, FILTRO_AMBITO_ID,
                new String[]{ambito, String.valueOf(solicitud.getId())});
    }

    //DELETE de una solicitud del ámbito; devuelve las filas eliminadas
    public int eliminar(String ambito, long id) {
        SQLiteDatabase db = managerDB.getWritableDatabase();
        return db.delete(TABLA_SOLICITUDES, FILTRO_AMBITO_ID, new String[]{ambito, String.valueOf(id)});
    }

    //Tras crear o editar en la API se guarda la solicitud, solo si la sesión que la pidió sigue vigente
    public boolean guardarSiVigente(String ambito, Solicitud solicitud, long generacion) {
        synchronized (managerDB) {
            return managerDB.esGeneracionVigente(generacion) && insertar(ambito, solicitud) != -1;
        }
    }

    //Tras eliminar en la API se quita de la caché, solo si la sesión que lo pidió sigue vigente
    public boolean eliminarSiVigente(String ambito, long id, long generacion) {
        synchronized (managerDB) {
            return managerDB.esGeneracionVigente(generacion) && eliminar(ambito, id) >= 0;
        }
    }

    //Reemplaza el listado del ámbito con la respuesta de la API (aunque venga vacía) en una transacción:
    //si algo falla se conserva la caché anterior. Otros ámbitos no se tocan. Una respuesta de una
    //sesión ya cerrada se descarta y devuelve false.
    public boolean reemplazarLista(String ambito, List<Solicitud> solicitudes, long generacion) {
        synchronized (managerDB) {
            if (!managerDB.esGeneracionVigente(generacion)) {
                return false;
            }
            SQLiteDatabase db = managerDB.getWritableDatabase();
            db.beginTransaction();
            try {
                db.delete(TABLA_SOLICITUDES, FILTRO_AMBITO, new String[]{ambito});
                for (Solicitud solicitud : solicitudes) {
                    db.insertOrThrow(TABLA_SOLICITUDES, null, aValores(ambito, solicitud));
                }
                db.setTransactionSuccessful();
                return true;
            } catch (SQLException e) {
                Log.i("cache", "no se pudo reemplazar la caché de solicitudes: " + e.getClass().getSimpleName());
                return false;
            } finally {
                db.endTransaction();
            }
        }
    }

    private static ContentValues aValores(String ambito, Solicitud solicitud) {
        ContentValues valores = new ContentValues();
        valores.put(COL_AMBITO, ambito);
        valores.put(COL_ID_REMOTO, solicitud.getId());
        valores.put(COL_RESIDUO_ID, solicitud.getResiduoId());
        valores.put(COL_RESIDUO, solicitud.getResiduo());
        valores.put(COL_CANTIDAD, solicitud.getCantidad());
        valores.put(COL_UNIDAD, solicitud.getUnidad());
        valores.put(COL_DIRECCION, solicitud.getDireccion());
        valores.put(COL_OBSERVACIONES, solicitud.getObservaciones());
        valores.put(COL_ESTADO, solicitud.getEstado());
        valores.put(COL_FECHA_CREACION, solicitud.getFechaCreacion());
        valores.put(COL_FECHA_ACTUALIZACION, solicitud.getFechaActualizacion());
        valores.put(COL_GUARDADO_EN, System.currentTimeMillis());
        return valores;
    }

    private static Solicitud desdeCursor(Cursor cursor) {
        Solicitud solicitud = new Solicitud();
        solicitud.setId(cursor.getLong(cursor.getColumnIndexOrThrow(COL_ID_REMOTO)));
        int indiceResiduoId = cursor.getColumnIndexOrThrow(COL_RESIDUO_ID);
        solicitud.setResiduoId(cursor.isNull(indiceResiduoId) ? null : cursor.getLong(indiceResiduoId));
        solicitud.setResiduo(cursor.getString(cursor.getColumnIndexOrThrow(COL_RESIDUO)));
        solicitud.setCantidad(cursor.getDouble(cursor.getColumnIndexOrThrow(COL_CANTIDAD)));
        solicitud.setUnidad(cursor.getString(cursor.getColumnIndexOrThrow(COL_UNIDAD)));
        solicitud.setDireccion(cursor.getString(cursor.getColumnIndexOrThrow(COL_DIRECCION)));
        solicitud.setObservaciones(cursor.getString(cursor.getColumnIndexOrThrow(COL_OBSERVACIONES)));
        solicitud.setEstado(cursor.getString(cursor.getColumnIndexOrThrow(COL_ESTADO)));
        solicitud.setFechaCreacion(cursor.getString(cursor.getColumnIndexOrThrow(COL_FECHA_CREACION)));
        solicitud.setFechaActualizacion(cursor.getString(cursor.getColumnIndexOrThrow(COL_FECHA_ACTUALIZACION)));
        return solicitud;
    }
}

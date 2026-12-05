package co.edu.uniminuto.Movil_EcoBogota.data.local.dao;

import android.content.ContentValues;
import android.database.Cursor;
import android.database.SQLException;
import android.database.sqlite.SQLiteDatabase;
import android.util.Log;

import java.util.ArrayList;
import java.util.List;

import co.edu.uniminuto.Movil_EcoBogota.data.local.ManagerDB;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Reporte;

import static co.edu.uniminuto.Movil_EcoBogota.data.local.ManagerDB.*;

//DAO de la caché de reportes (HU-07): operaciones SQL sobre reportes_cache.
//No muestra mensajes ni toca vistas; se ejecuta fuera del hilo principal desde el repositorio.
public class ReporteDAO {

    private static final String FILTRO_AMBITO = COL_AMBITO + " = ?";
    private static final String FILTRO_AMBITO_ID = COL_AMBITO + " = ? AND " + COL_ID_REMOTO + " = ?";

    private static final String CONSULTA_LISTADO = "SELECT * FROM " + TABLA_REPORTES
            + " WHERE " + COL_AMBITO + " = ?"
            + " ORDER BY " + COL_FECHA_CREACION + " DESC, " + COL_ID_REMOTO + " DESC";

    private final ManagerDB managerDB;

    public ReporteDAO(ManagerDB managerDB) {
        this.managerDB = managerDB;
    }

    //INSERT (o reemplazo si ya existe el mismo id en el ámbito); devuelve el id de la fila o -1
    public long insertar(String ambito, Reporte reporte) {
        SQLiteDatabase db = managerDB.getWritableDatabase();
        return db.insertWithOnConflict(TABLA_REPORTES, null, aValores(ambito, reporte),
                SQLiteDatabase.CONFLICT_REPLACE);
    }

    //SELECT de un reporte por id dentro del ámbito; null si no está guardado
    public Reporte consultarPorId(String ambito, long id) {
        SQLiteDatabase db = managerDB.getReadableDatabase();
        try (Cursor cursor = db.query(TABLA_REPORTES, null, FILTRO_AMBITO_ID,
                new String[]{ambito, String.valueOf(id)}, null, null, null)) {
            return cursor.moveToFirst() ? desdeCursor(cursor) : null;
        }
    }

    //SELECT del listado del ámbito, más reciente primero
    public List<Reporte> listar(String ambito) {
        SQLiteDatabase db = managerDB.getReadableDatabase();
        List<Reporte> reportes = new ArrayList<>();
        try (Cursor cursor = db.rawQuery(CONSULTA_LISTADO, new String[]{ambito})) {
            while (cursor.moveToNext()) {
                reportes.add(desdeCursor(cursor));
            }
        }
        return reportes;
    }

    //UPDATE de un reporte del ámbito; devuelve las filas actualizadas
    public int actualizar(String ambito, Reporte reporte) {
        SQLiteDatabase db = managerDB.getWritableDatabase();
        ContentValues valores = aValores(ambito, reporte);
        valores.remove(COL_AMBITO);
        valores.remove(COL_ID_REMOTO);
        return db.update(TABLA_REPORTES, valores, FILTRO_AMBITO_ID,
                new String[]{ambito, String.valueOf(reporte.getId())});
    }

    //DELETE de un reporte del ámbito; devuelve las filas eliminadas
    public int eliminar(String ambito, long id) {
        SQLiteDatabase db = managerDB.getWritableDatabase();
        return db.delete(TABLA_REPORTES, FILTRO_AMBITO_ID, new String[]{ambito, String.valueOf(id)});
    }

    //Tras crear o editar en la API se guarda el reporte, solo si la sesión que lo pidió sigue vigente
    public boolean guardarSiVigente(String ambito, Reporte reporte, long generacion) {
        synchronized (managerDB) {
            return managerDB.esGeneracionVigente(generacion) && insertar(ambito, reporte) != -1;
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
    public boolean reemplazarLista(String ambito, List<Reporte> reportes, long generacion) {
        synchronized (managerDB) {
            if (!managerDB.esGeneracionVigente(generacion)) {
                return false;
            }
            SQLiteDatabase db = managerDB.getWritableDatabase();
            db.beginTransaction();
            try {
                db.delete(TABLA_REPORTES, FILTRO_AMBITO, new String[]{ambito});
                for (Reporte reporte : reportes) {
                    db.insertOrThrow(TABLA_REPORTES, null, aValores(ambito, reporte));
                }
                db.setTransactionSuccessful();
                return true;
            } catch (SQLException e) {
                Log.i("cache", "no se pudo reemplazar la caché de reportes: " + e.getClass().getSimpleName());
                return false;
            } finally {
                db.endTransaction();
            }
        }
    }

    private static ContentValues aValores(String ambito, Reporte reporte) {
        ContentValues valores = new ContentValues();
        valores.put(COL_AMBITO, ambito);
        valores.put(COL_ID_REMOTO, reporte.getId());
        valores.put(COL_TIPO_PROBLEMA_ID, reporte.getTipoProblemaId());
        valores.put(COL_TIPO_PROBLEMA, reporte.getTipoProblema());
        valores.put(COL_DESCRIPCION, reporte.getDescripcion());
        valores.put(COL_DIRECCION, reporte.getDireccion());
        valores.put(COL_ESTADO, reporte.getEstado());
        valores.put(COL_FECHA_CREACION, reporte.getFechaCreacion());
        valores.put(COL_FECHA_ACTUALIZACION, reporte.getFechaActualizacion());
        valores.put(COL_TIENE_FOTO, reporte.isTieneFoto() ? 1 : 0);
        valores.put(COL_GUARDADO_EN, System.currentTimeMillis());
        return valores;
    }

    private static Reporte desdeCursor(Cursor cursor) {
        Reporte reporte = new Reporte();
        reporte.setId(cursor.getLong(cursor.getColumnIndexOrThrow(COL_ID_REMOTO)));
        int indiceTipoId = cursor.getColumnIndexOrThrow(COL_TIPO_PROBLEMA_ID);
        reporte.setTipoProblemaId(cursor.isNull(indiceTipoId) ? null : cursor.getLong(indiceTipoId));
        reporte.setTipoProblema(cursor.getString(cursor.getColumnIndexOrThrow(COL_TIPO_PROBLEMA)));
        reporte.setDescripcion(cursor.getString(cursor.getColumnIndexOrThrow(COL_DESCRIPCION)));
        reporte.setDireccion(cursor.getString(cursor.getColumnIndexOrThrow(COL_DIRECCION)));
        reporte.setEstado(cursor.getString(cursor.getColumnIndexOrThrow(COL_ESTADO)));
        reporte.setFechaCreacion(cursor.getString(cursor.getColumnIndexOrThrow(COL_FECHA_CREACION)));
        reporte.setFechaActualizacion(cursor.getString(cursor.getColumnIndexOrThrow(COL_FECHA_ACTUALIZACION)));
        reporte.setTieneFoto(cursor.getInt(cursor.getColumnIndexOrThrow(COL_TIENE_FOTO)) == 1);
        return reporte;
    }
}

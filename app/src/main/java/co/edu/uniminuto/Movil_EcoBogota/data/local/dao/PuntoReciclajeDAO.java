package co.edu.uniminuto.Movil_EcoBogota.data.local.dao;

import android.content.ContentValues;
import android.database.Cursor;
import android.database.SQLException;
import android.database.sqlite.SQLiteDatabase;
import android.util.Log;

import java.util.ArrayList;
import java.util.List;

import co.edu.uniminuto.Movil_EcoBogota.data.local.ManagerDB;
import co.edu.uniminuto.Movil_EcoBogota.data.model.PuntoReciclaje;

import static co.edu.uniminuto.Movil_EcoBogota.data.local.ManagerDB.*;

//DAO de los puntos de reciclaje públicos (HU-09, HU-20) sobre puntos_cache
public class PuntoReciclajeDAO {

    private static final String FILTRO_ID = COL_ID_REMOTO + " = ?";

    private final ManagerDB managerDB;

    public PuntoReciclajeDAO(ManagerDB managerDB) {
        this.managerDB = managerDB;
    }

    //INSERT (o reemplazo) de un punto
    public long insertar(PuntoReciclaje punto) {
        SQLiteDatabase db = managerDB.getWritableDatabase();
        return db.insertWithOnConflict(TABLA_PUNTOS, null, aValores(punto), SQLiteDatabase.CONFLICT_REPLACE);
    }

    //SELECT de un punto por id; null si no está guardado
    public PuntoReciclaje consultarPorId(long id) {
        SQLiteDatabase db = managerDB.getReadableDatabase();
        try (Cursor cursor = db.query(TABLA_PUNTOS, null, FILTRO_ID,
                new String[]{String.valueOf(id)}, null, null, null)) {
            return cursor.moveToFirst() ? desdeCursor(cursor) : null;
        }
    }

    //SELECT de todos los puntos ordenados por nombre
    public List<PuntoReciclaje> listar() {
        SQLiteDatabase db = managerDB.getReadableDatabase();
        List<PuntoReciclaje> puntos = new ArrayList<>();
        try (Cursor cursor = db.query(TABLA_PUNTOS, null, null, null, null, null,
                COL_NOMBRE + " COLLATE NOCASE")) {
            while (cursor.moveToNext()) {
                puntos.add(desdeCursor(cursor));
            }
        }
        return puntos;
    }

    //Reemplaza los puntos con la respuesta de la API en una transacción; si falla se conservan los anteriores
    public boolean reemplazarLista(List<PuntoReciclaje> puntos) {
        SQLiteDatabase db = managerDB.getWritableDatabase();
        db.beginTransaction();
        try {
            db.delete(TABLA_PUNTOS, null, null);
            for (PuntoReciclaje punto : puntos) {
                db.insertOrThrow(TABLA_PUNTOS, null, aValores(punto));
            }
            db.setTransactionSuccessful();
            return true;
        } catch (SQLException e) {
            Log.i("cache", "no se pudo reemplazar la caché de puntos: " + e.getClass().getSimpleName());
            return false;
        } finally {
            db.endTransaction();
        }
    }

    private static ContentValues aValores(PuntoReciclaje punto) {
        ContentValues valores = new ContentValues();
        valores.put(COL_ID_REMOTO, punto.getId());
        valores.put(COL_NOMBRE, punto.getNombre());
        valores.put(COL_DIRECCION, punto.getDireccion());
        valores.put(COL_LATITUD, punto.getLatitud());
        valores.put(COL_LONGITUD, punto.getLongitud());
        valores.put(COL_HORARIO, punto.getHorario());
        valores.put(COL_RESIDUOS, punto.getResiduos());
        valores.put(COL_GUARDADO_EN, System.currentTimeMillis());
        return valores;
    }

    private static PuntoReciclaje desdeCursor(Cursor cursor) {
        PuntoReciclaje punto = new PuntoReciclaje();
        punto.setId(cursor.getLong(cursor.getColumnIndexOrThrow(COL_ID_REMOTO)));
        punto.setNombre(cursor.getString(cursor.getColumnIndexOrThrow(COL_NOMBRE)));
        punto.setDireccion(cursor.getString(cursor.getColumnIndexOrThrow(COL_DIRECCION)));
        int indiceLatitud = cursor.getColumnIndexOrThrow(COL_LATITUD);
        int indiceLongitud = cursor.getColumnIndexOrThrow(COL_LONGITUD);
        punto.setLatitud(cursor.isNull(indiceLatitud) ? null : cursor.getDouble(indiceLatitud));
        punto.setLongitud(cursor.isNull(indiceLongitud) ? null : cursor.getDouble(indiceLongitud));
        punto.setHorario(cursor.getString(cursor.getColumnIndexOrThrow(COL_HORARIO)));
        punto.setResiduos(cursor.getString(cursor.getColumnIndexOrThrow(COL_RESIDUOS)));
        return punto;
    }
}

package co.edu.uniminuto.Movil_EcoBogota.data.local.dao;

import android.content.ContentValues;
import android.database.Cursor;
import android.database.SQLException;
import android.database.sqlite.SQLiteDatabase;
import android.util.Log;

import java.util.ArrayList;
import java.util.List;

import co.edu.uniminuto.Movil_EcoBogota.data.local.ManagerDB;
import co.edu.uniminuto.Movil_EcoBogota.data.model.ItemCatalogo;

import static co.edu.uniminuto.Movil_EcoBogota.data.local.ManagerDB.*;

//DAO de los catálogos públicos (tipos de problema y residuos, HU-20) sobre catalogos_cache
public class CatalogoDAO {

    //Tipos de catálogo
    public static final String TIPO_PROBLEMA = "TIPO_PROBLEMA";
    public static final String RESIDUO = "RESIDUO";

    private static final String FILTRO_TIPO = COL_TIPO + " = ?";
    private static final String FILTRO_TIPO_ID = COL_TIPO + " = ? AND " + COL_ID_REMOTO + " = ?";

    private final ManagerDB managerDB;

    public CatalogoDAO(ManagerDB managerDB) {
        this.managerDB = managerDB;
    }

    //INSERT (o reemplazo) de un elemento del catálogo
    public long insertar(String tipo, ItemCatalogo item) {
        SQLiteDatabase db = managerDB.getWritableDatabase();
        return db.insertWithOnConflict(TABLA_CATALOGOS, null, aValores(tipo, item),
                SQLiteDatabase.CONFLICT_REPLACE);
    }

    //SELECT de un elemento por tipo e id; null si no está guardado
    public ItemCatalogo consultarPorId(String tipo, long id) {
        SQLiteDatabase db = managerDB.getReadableDatabase();
        try (Cursor cursor = db.query(TABLA_CATALOGOS, null, FILTRO_TIPO_ID,
                new String[]{tipo, String.valueOf(id)}, null, null, null)) {
            return cursor.moveToFirst() ? desdeCursor(cursor) : null;
        }
    }

    //SELECT del catálogo ordenado por nombre
    public List<ItemCatalogo> listar(String tipo) {
        SQLiteDatabase db = managerDB.getReadableDatabase();
        List<ItemCatalogo> items = new ArrayList<>();
        try (Cursor cursor = db.query(TABLA_CATALOGOS, null, FILTRO_TIPO, new String[]{tipo},
                null, null, COL_NOMBRE + " COLLATE NOCASE")) {
            while (cursor.moveToNext()) {
                items.add(desdeCursor(cursor));
            }
        }
        return items;
    }

    //Reemplaza un catálogo con la respuesta de la API en una transacción; si falla se conserva el anterior
    public boolean reemplazarLista(String tipo, List<ItemCatalogo> items) {
        SQLiteDatabase db = managerDB.getWritableDatabase();
        db.beginTransaction();
        try {
            db.delete(TABLA_CATALOGOS, FILTRO_TIPO, new String[]{tipo});
            for (ItemCatalogo item : items) {
                db.insertOrThrow(TABLA_CATALOGOS, null, aValores(tipo, item));
            }
            db.setTransactionSuccessful();
            return true;
        } catch (SQLException e) {
            Log.i("cache", "no se pudo reemplazar el catálogo: " + e.getClass().getSimpleName());
            return false;
        } finally {
            db.endTransaction();
        }
    }

    private static ContentValues aValores(String tipo, ItemCatalogo item) {
        ContentValues valores = new ContentValues();
        valores.put(COL_TIPO, tipo);
        valores.put(COL_ID_REMOTO, item.getId());
        valores.put(COL_NOMBRE, item.getNombre());
        valores.put(COL_GUARDADO_EN, System.currentTimeMillis());
        return valores;
    }

    private static ItemCatalogo desdeCursor(Cursor cursor) {
        return new ItemCatalogo(
                cursor.getLong(cursor.getColumnIndexOrThrow(COL_ID_REMOTO)),
                cursor.getString(cursor.getColumnIndexOrThrow(COL_NOMBRE)));
    }
}

package co.edu.uniminuto.Movil_EcoBogota.data.local;

import android.content.Context;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;

//Base de datos local SQLite (R3): caché de lo descargado de la API para consultarlo sin conexión.
//La API es la fuente de verdad; aquí no se guardan contraseñas, tokens ni imágenes.
public class ManagerDB extends SQLiteOpenHelper {

    //Nombre y versión de la base; cada cambio de esquema sube la versión y agrega su paso en onUpgrade
    public static final String NOMBRE_BD = "ecobogota.db";
    static final int VERSION = 1;

    //Tablas
    public static final String TABLA_REPORTES = "reportes_cache";
    public static final String TABLA_SOLICITUDES = "solicitudes_cache";
    public static final String TABLA_CATALOGOS = "catalogos_cache";
    public static final String TABLA_PUNTOS = "puntos_cache";

    //Columnas comunes
    public static final String COL_AMBITO = "ambito";
    public static final String COL_ID_REMOTO = "id_remoto";
    public static final String COL_ESTADO = "estado";
    public static final String COL_DIRECCION = "direccion";
    public static final String COL_FECHA_CREACION = "fecha_creacion";
    public static final String COL_FECHA_ACTUALIZACION = "fecha_actualizacion";
    public static final String COL_GUARDADO_EN = "guardado_en";
    public static final String COL_NOMBRE = "nombre";

    //Columnas de reportes
    public static final String COL_TIPO_PROBLEMA_ID = "tipo_problema_id";
    public static final String COL_TIPO_PROBLEMA = "tipo_problema";
    public static final String COL_DESCRIPCION = "descripcion";
    public static final String COL_TIENE_FOTO = "tiene_foto";

    //Columnas de solicitudes
    public static final String COL_RESIDUO_ID = "residuo_id";
    public static final String COL_RESIDUO = "residuo";
    public static final String COL_CANTIDAD = "cantidad";
    public static final String COL_UNIDAD = "unidad";
    public static final String COL_OBSERVACIONES = "observaciones";

    //Columnas de catálogos y puntos
    public static final String COL_TIPO = "tipo";
    public static final String COL_LATITUD = "latitud";
    public static final String COL_LONGITUD = "longitud";
    public static final String COL_HORARIO = "horario";
    public static final String COL_RESIDUOS = "residuos";

    //Reportes y solicitudes son privados: la clave incluye el ámbito (usuario, rol y vista) para que una
    //cuenta no lea datos de otra. No se guardan coordenadas: el detalle sin conexión muestra la dirección.
    static final String CREAR_TABLA_REPORTES = "CREATE TABLE " + TABLA_REPORTES + " ("
            + COL_AMBITO + " TEXT NOT NULL, "
            + COL_ID_REMOTO + " INTEGER NOT NULL, "
            + COL_TIPO_PROBLEMA_ID + " INTEGER, "
            + COL_TIPO_PROBLEMA + " TEXT, "
            + COL_DESCRIPCION + " TEXT NOT NULL, "
            + COL_DIRECCION + " TEXT, "
            + COL_ESTADO + " TEXT NOT NULL, "
            + COL_FECHA_CREACION + " TEXT, "
            + COL_FECHA_ACTUALIZACION + " TEXT, "
            + COL_TIENE_FOTO + " INTEGER NOT NULL DEFAULT 0, "
            + COL_GUARDADO_EN + " INTEGER NOT NULL, "
            + "PRIMARY KEY (" + COL_AMBITO + ", " + COL_ID_REMOTO + "))";

    static final String CREAR_TABLA_SOLICITUDES = "CREATE TABLE " + TABLA_SOLICITUDES + " ("
            + COL_AMBITO + " TEXT NOT NULL, "
            + COL_ID_REMOTO + " INTEGER NOT NULL, "
            + COL_RESIDUO_ID + " INTEGER, "
            + COL_RESIDUO + " TEXT, "
            + COL_CANTIDAD + " REAL NOT NULL, "
            + COL_UNIDAD + " TEXT, "
            + COL_DIRECCION + " TEXT, "
            + COL_OBSERVACIONES + " TEXT, "
            + COL_ESTADO + " TEXT NOT NULL, "
            + COL_FECHA_CREACION + " TEXT, "
            + COL_FECHA_ACTUALIZACION + " TEXT, "
            + COL_GUARDADO_EN + " INTEGER NOT NULL, "
            + "PRIMARY KEY (" + COL_AMBITO + ", " + COL_ID_REMOTO + "))";

    //Catálogos y puntos son datos públicos: se comparten entre cuentas y no se borran al cerrar sesión
    static final String CREAR_TABLA_CATALOGOS = "CREATE TABLE " + TABLA_CATALOGOS + " ("
            + COL_TIPO + " TEXT NOT NULL, "
            + COL_ID_REMOTO + " INTEGER NOT NULL, "
            + COL_NOMBRE + " TEXT NOT NULL, "
            + COL_GUARDADO_EN + " INTEGER NOT NULL, "
            + "PRIMARY KEY (" + COL_TIPO + ", " + COL_ID_REMOTO + "))";

    static final String CREAR_TABLA_PUNTOS = "CREATE TABLE " + TABLA_PUNTOS + " ("
            + COL_ID_REMOTO + " INTEGER PRIMARY KEY, "
            + COL_NOMBRE + " TEXT NOT NULL, "
            + COL_DIRECCION + " TEXT, "
            + COL_LATITUD + " REAL, "
            + COL_LONGITUD + " REAL, "
            + COL_HORARIO + " TEXT, "
            + COL_RESIDUOS + " TEXT, "
            + COL_GUARDADO_EN + " INTEGER NOT NULL)";

    //Instancia única: una sola conexión compartida que no se cierra mientras la app está abierta
    private static ManagerDB instancia;

    //Generación de la sesión: cambia al cerrar sesión para descartar respuestas tardías de la sesión anterior
    private long generacion = 0;

    //Método que devuelve la instancia única usando el contexto de la aplicación
    public static synchronized ManagerDB getInstance(Context context) {
        if (instancia == null) {
            instancia = new ManagerDB(context.getApplicationContext(), NOMBRE_BD);
        }
        return instancia;
    }

    //Constructor con nombre configurable: las pruebas usan una base temporal distinta de la real
    ManagerDB(Context context, String nombreBd) {
        super(context, nombreBd, null, VERSION);
    }

    @Override
    public void onCreate(SQLiteDatabase db) {
        db.execSQL(CREAR_TABLA_REPORTES);
        db.execSQL(CREAR_TABLA_SOLICITUDES);
        db.execSQL(CREAR_TABLA_CATALOGOS);
        db.execSQL(CREAR_TABLA_PUNTOS);
    }

    //Migraciones incrementales: por cada versión nueva se agrega un bloque "if (versionAnterior < N)"
    //con ALTER TABLE o CREATE TABLE; no se borran tablas con datos
    @Override
    public void onUpgrade(SQLiteDatabase db, int versionAnterior, int versionNueva) {
        //Versión 1: esquema inicial, sin migraciones todavía
    }

    //Generación actual; el repositorio la toma antes de pedir datos a la API
    public synchronized long getGeneracion() {
        return generacion;
    }

    //Solo se escribe en la caché privada si la sesión que pidió los datos sigue vigente.
    //Se consulta dentro de un bloque synchronized sobre esta instancia.
    public boolean esGeneracionVigente(long generacionPeticion) {
        return generacionPeticion == generacion;
    }

    //Cierre de sesión o 401: invalida la generación y borra reportes y solicitudes de todas las cuentas
    public synchronized void limpiarCachePrivada() {
        generacion++;
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            db.delete(TABLA_REPORTES, null, null);
            db.delete(TABLA_SOLICITUDES, null, null);
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
    }
}

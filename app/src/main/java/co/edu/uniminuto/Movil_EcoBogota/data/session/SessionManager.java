package co.edu.uniminuto.Movil_EcoBogota.data.session;

import android.content.Context;
import android.content.SharedPreferences;
import android.database.SQLException;
import android.util.Log;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;
import androidx.security.crypto.EncryptedSharedPreferences;
import androidx.security.crypto.MasterKey;

import java.io.IOException;
import java.security.GeneralSecurityException;

import co.edu.uniminuto.Movil_EcoBogota.data.local.ManagerDB;

//Gestor de la sesión: guarda el token JWT cifrado en el dispositivo (D-05)
public class SessionManager implements SessionStore {

    //Nombre del archivo de preferencias cifradas y claves de la sesión
    static final String NOMBRE_PREFERENCIAS = "sesion_ecobogota";
    private static final String CLAVE_TOKEN = "token_jwt";
    private static final String CLAVE_ROL = "rol";
    private static final String CLAVE_NOMBRE = "nombre";

    //Rol con acceso a las pantallas de gestión; el rol llega en la respuesta del login
    public static final String ROL_ADMINISTRADOR = "ADMINISTRADOR";

    //Instancia única
    private static SessionManager instancia;

    //Preferencias cifradas donde se guarda el token
    private final SharedPreferences preferencias;

    //Base local cuya caché privada se limpia al invalidar la sesión
    private final ManagerDB managerDB;

    //Aviso para la interfaz cuando la sesión se invalida (P-04)
    private final MutableLiveData<Boolean> sesionInvalidada = new MutableLiveData<>(false);

    //Las clases de security-crypto 1.1.0 están marcadas como obsoletas; se mantienen por la decisión R-01/DA-6
    @SuppressWarnings("deprecation")
    private SessionManager(Context context) {
        managerDB = ManagerDB.getInstance(context);
        try {
            MasterKey masterKey = new MasterKey.Builder(context)
                    .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
                    .build();
            preferencias = EncryptedSharedPreferences.create(
                    context,
                    NOMBRE_PREFERENCIAS,
                    masterKey,
                    EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
                    EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM);
        } catch (GeneralSecurityException | IOException e) {
            throw new IllegalStateException("No fue posible inicializar el almacenamiento cifrado de la sesión", e);
        }
    }

    //Método que devuelve la instancia única usando el contexto de la aplicación
    public static synchronized SessionManager getInstance(Context context) {
        if (instancia == null) {
            instancia = new SessionManager(context.getApplicationContext());
        }
        return instancia;
    }

    //Método para guardar el token recibido del backend
    public synchronized void guardarToken(String token) {
        if (token == null || token.isEmpty()) {
            throw new IllegalArgumentException("El token no puede estar vacío");
        }
        preferencias.edit().putString(CLAVE_TOKEN, token).commit();
    }

    //Método para guardar juntos el token, el rol y el nombre que devuelve el login
    public synchronized void guardarSesion(String token, String rol, String nombre) {
        if (token == null || token.isEmpty()) {
            throw new IllegalArgumentException("El token no puede estar vacío");
        }
        preferencias.edit()
                .putString(CLAVE_TOKEN, token)
                .putString(CLAVE_ROL, rol)
                .putString(CLAVE_NOMBRE, nombre)
                .commit();
    }

    @Override
    public synchronized String obtenerToken() {
        return preferencias.getString(CLAVE_TOKEN, null);
    }

    //Devuelve el rol guardado o null si no hay sesión
    public synchronized String obtenerRol() {
        return preferencias.getString(CLAVE_ROL, null);
    }

    //Devuelve el nombre del usuario guardado o null si no hay sesión
    public synchronized String obtenerNombre() {
        return preferencias.getString(CLAVE_NOMBRE, null);
    }

    //Solo hay acceso de administrador con una sesión activa y el rol ADMINISTRADOR
    public synchronized boolean esAdministrador() {
        return hayToken() && esRolAdministrador(obtenerRol());
    }

    static boolean esRolAdministrador(String rol) {
        return rol != null && ROL_ADMINISTRADOR.equalsIgnoreCase(rol.trim());
    }

    //Solo comprueba que el token exista; no lo decodifica
    @Override
    public synchronized boolean hayToken() {
        String token = obtenerToken();
        return token != null && !token.isEmpty();
    }

    //Aviso de sesión invalidada para la interfaz (P-04); true una sola vez por invalidación
    public LiveData<Boolean> getSesionInvalidada() {
        return sesionInvalidada;
    }

    //La interfaz confirma que ya atendió el aviso para no repetirlo
    public void limpiarAvisoSesion() {
        sesionInvalidada.postValue(false);
    }

    //Sincronizado para que varias respuestas 401 simultáneas produzcan una sola invalidación y un solo aviso;
    //borra token, rol, nombre y la caché privada SQLite, pero solo avisa si había un token
    @Override
    public synchronized boolean invalidarSesion() {
        boolean habiaToken = preferencias.contains(CLAVE_TOKEN);
        preferencias.edit()
                .remove(CLAVE_TOKEN)
                .remove(CLAVE_ROL)
                .remove(CLAVE_NOMBRE)
                .commit();
        limpiarCacheLocal();
        if (!habiaToken) {
            return false;
        }
        sesionInvalidada.postValue(true);
        return true;
    }

    //Los reportes y solicitudes guardados son de la cuenta que cierra sesión: se borran antes de que
    //otra cuenta pueda ingresar; un fallo de la base no impide cerrar la sesión
    private void limpiarCacheLocal() {
        try {
            managerDB.limpiarCachePrivada();
        } catch (SQLException e) {
            Log.i("sesion", "no se pudo limpiar la caché local: " + e.getClass().getSimpleName());
        }
    }
}

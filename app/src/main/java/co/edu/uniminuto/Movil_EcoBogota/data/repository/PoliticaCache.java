package co.edu.uniminuto.Movil_EcoBogota.data.repository;

//Decide qué mostrar en un listado según la respuesta de la API y lo guardado en SQLite.
//La API es la fuente de verdad: la caché solo se usa cuando no se pudo llegar al servidor.
public final class PoliticaCache {

    //Resultado de la petición a la API
    public enum ResultadoRed {
        EXITO,
        //Sin conexión, servidor apagado o tiempo de espera agotado: la petición no llegó a responder
        ERROR_TRANSPORTE,
        //401: la sesión se invalida y se vuelve al login
        NO_AUTORIZADO,
        //403: sin permisos, la sesión sigue activa
        PROHIBIDO,
        //Otro código HTTP de error (400, 404, 409, 500...)
        ERROR_HTTP
    }

    //Lo que muestra la pantalla
    public enum Decision {
        //Datos recién descargados (o la lista vacía si el servidor no devolvió elementos)
        MOSTRAR_RED,
        //Datos guardados en el dispositivo con el aviso de que pueden no estar actualizados
        MOSTRAR_CACHE_CON_AVISO,
        //Sin conexión y sin nada guardado: error con opción Reintentar
        ERROR_SIN_CONEXION,
        //Error del servidor: mensaje según el código, con opción Reintentar
        ERROR_SERVIDOR,
        //401: no se muestra caché; el aviso de sesión abre el login
        SESION_CERRADA,
        //403: mensaje de sin permisos, sin caché y sin cerrar sesión
        SIN_PERMISOS
    }

    private PoliticaCache() {
    }

    //Traduce el código HTTP de una respuesta recibida
    public static ResultadoRed desdeCodigoHttp(int codigo) {
        if (codigo >= 200 && codigo < 300) {
            return ResultadoRed.EXITO;
        } else if (codigo == 401) {
            return ResultadoRed.NO_AUTORIZADO;
        } else if (codigo == 403) {
            return ResultadoRed.PROHIBIDO;
        }
        return ResultadoRed.ERROR_HTTP;
    }

    //Solo un error de transporte permite mostrar la caché; ante 401 y 403 nunca se usa
    public static Decision decidir(ResultadoRed resultado, boolean hayCache) {
        switch (resultado) {
            case EXITO:
                return Decision.MOSTRAR_RED;
            case ERROR_TRANSPORTE:
                return hayCache ? Decision.MOSTRAR_CACHE_CON_AVISO : Decision.ERROR_SIN_CONEXION;
            case NO_AUTORIZADO:
                return Decision.SESION_CERRADA;
            case PROHIBIDO:
                return Decision.SIN_PERMISOS;
            default:
                return Decision.ERROR_SERVIDOR;
        }
    }
}

package co.edu.uniminuto.Movil_EcoBogota.data.repository;

//Resultado que un repositorio entrega al ViewModel: los datos y la decisión de qué mostrar
public final class Resultado<T> {

    private final T datos;
    private final PoliticaCache.Decision decision;
    private final int codigoHttp;
    private final String mensajeServidor;

    private Resultado(T datos, PoliticaCache.Decision decision, int codigoHttp, String mensajeServidor) {
        this.datos = datos;
        this.decision = decision;
        this.codigoHttp = codigoHttp;
        this.mensajeServidor = mensajeServidor;
    }

    //Datos recién recibidos del backend
    public static <T> Resultado<T> exito(T datos) {
        return new Resultado<>(datos, PoliticaCache.Decision.MOSTRAR_RED, 200, null);
    }

    //Datos guardados en SQLite porque no se pudo llegar al servidor
    public static <T> Resultado<T> desdeCache(T datos) {
        return new Resultado<>(datos, PoliticaCache.Decision.MOSTRAR_CACHE_CON_AVISO, 0, null);
    }

    //Error: la decisión indica el tipo (sin conexión, sesión cerrada, sin permisos o error del servidor)
    public static <T> Resultado<T> error(PoliticaCache.Decision decision, int codigoHttp, String mensajeServidor) {
        return new Resultado<>(null, decision, codigoHttp, mensajeServidor);
    }

    public T getDatos() {
        return datos;
    }

    public PoliticaCache.Decision getDecision() {
        return decision;
    }

    public int getCodigoHttp() {
        return codigoHttp;
    }

    public String getMensajeServidor() {
        return mensajeServidor;
    }

    public boolean esExito() {
        return decision == PoliticaCache.Decision.MOSTRAR_RED
                || decision == PoliticaCache.Decision.MOSTRAR_CACHE_CON_AVISO;
    }

    public boolean esDesdeCache() {
        return decision == PoliticaCache.Decision.MOSTRAR_CACHE_CON_AVISO;
    }
}

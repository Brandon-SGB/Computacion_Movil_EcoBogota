package co.edu.uniminuto.Movil_EcoBogota.data.remote.dto;

//Cuerpo de POST /Api y PUT /Api/{id}: el backend recibe la entidad Reporte, con las relaciones como
//objetos con id. El servidor asigna el usuario (por el JWT), el estado inicial y las fechas al crear
public class ReportePeticion {

    private String titulo;
    private String descripcion;
    private String ubicacion;
    private Double latitud;
    private Double longitud;
    private String imagenUrl;
    private String estado;
    private Referencia tiposProblema;
    private Referencia residuo;
    private Referencia puntosReciclaje;

    public ReportePeticion() {
    }

    //Copia los datos de un reporte existente para enviarlo completo en un PUT
    public static ReportePeticion desde(ReporteApi actual) {
        ReportePeticion peticion = new ReportePeticion();
        peticion.titulo = actual.getTitulo();
        peticion.descripcion = actual.getDescripcion();
        peticion.ubicacion = actual.getUbicacion();
        peticion.latitud = actual.getLatitud();
        peticion.longitud = actual.getLongitud();
        peticion.imagenUrl = actual.getImagenUrl();
        peticion.estado = actual.getEstado();
        peticion.tiposProblema = Referencia.de(actual.getTipoProblemaId());
        peticion.residuo = Referencia.de(actual.getResiduoId());
        peticion.puntosReciclaje = Referencia.de(actual.getPuntoReciclajeId());
        return peticion;
    }

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public void setDescripcion(String descripcion) {
        this.descripcion = descripcion;
    }

    public String getUbicacion() {
        return ubicacion;
    }

    public void setUbicacion(String ubicacion) {
        this.ubicacion = ubicacion;
    }

    public Double getLatitud() {
        return latitud;
    }

    public Double getLongitud() {
        return longitud;
    }

    //Latitud y longitud van juntas o ninguna (el backend rechaza solo una de las dos)
    public void setCoordenadas(Double latitud, Double longitud) {
        boolean completas = latitud != null && longitud != null;
        this.latitud = completas ? latitud : null;
        this.longitud = completas ? longitud : null;
    }

    public String getImagenUrl() {
        return imagenUrl;
    }

    public void setImagenUrl(String imagenUrl) {
        this.imagenUrl = imagenUrl;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public Referencia getTiposProblema() {
        return tiposProblema;
    }

    public void setTipoProblemaId(Long tipoProblemaId) {
        this.tiposProblema = Referencia.de(tipoProblemaId);
    }

    public Referencia getResiduo() {
        return residuo;
    }

    public Referencia getPuntosReciclaje() {
        return puntosReciclaje;
    }
}

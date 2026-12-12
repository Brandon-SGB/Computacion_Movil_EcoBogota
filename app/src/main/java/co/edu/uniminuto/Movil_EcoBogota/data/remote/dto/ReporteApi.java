package co.edu.uniminuto.Movil_EcoBogota.data.remote.dto;

//ReporteResponse del backend (GET /Api/Reporte, GET /Api/{id}, POST /Api, PUT /Api/{id}).
//Las fechas llegan como texto ISO-8601 o como milisegundos; se guardan como texto
public class ReporteApi {

    private long id;
    private int activo;
    private String titulo;
    private String descripcion;
    private String estado;
    private String ubicacion;
    private Double latitud;
    private Double longitud;
    private String imagenUrl;
    private String fechaReporte;
    private String fechaActualizacion;
    private Long usuarioId;
    private Long residuoId;
    private Long tipoProblemaId;
    private Long puntoReciclajeId;

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public int getActivo() {
        return activo;
    }

    public void setActivo(int activo) {
        this.activo = activo;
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

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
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

    public void setLatitud(Double latitud) {
        this.latitud = latitud;
    }

    public Double getLongitud() {
        return longitud;
    }

    public void setLongitud(Double longitud) {
        this.longitud = longitud;
    }

    public String getImagenUrl() {
        return imagenUrl;
    }

    public void setImagenUrl(String imagenUrl) {
        this.imagenUrl = imagenUrl;
    }

    public String getFechaReporte() {
        return fechaReporte;
    }

    public void setFechaReporte(String fechaReporte) {
        this.fechaReporte = fechaReporte;
    }

    public String getFechaActualizacion() {
        return fechaActualizacion;
    }

    public void setFechaActualizacion(String fechaActualizacion) {
        this.fechaActualizacion = fechaActualizacion;
    }

    public Long getUsuarioId() {
        return usuarioId;
    }

    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }

    public Long getResiduoId() {
        return residuoId;
    }

    public void setResiduoId(Long residuoId) {
        this.residuoId = residuoId;
    }

    public Long getTipoProblemaId() {
        return tipoProblemaId;
    }

    public void setTipoProblemaId(Long tipoProblemaId) {
        this.tipoProblemaId = tipoProblemaId;
    }

    public Long getPuntoReciclajeId() {
        return puntoReciclajeId;
    }

    public void setPuntoReciclajeId(Long puntoReciclajeId) {
        this.puntoReciclajeId = puntoReciclajeId;
    }
}

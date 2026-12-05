package co.edu.uniminuto.Movil_EcoBogota.data.remote.dto;

//SolicitudRecoleccionResponse del backend (GET /api/solicitudesrecoleccion, GET /api/{id}, POST /api, PUT /api/{id})
public class SolicitudApi {

    private long id;
    private int activo;
    private Double cantidad;
    private String direccion;
    private String estado;
    private String unidad;
    private String observaciones;
    private String fechaPreferida;
    private String fechaSolicitud;
    private String fechaActualizacion;
    private Long usuarioId;
    private Long residuoId;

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

    public Double getCantidad() {
        return cantidad;
    }

    public void setCantidad(Double cantidad) {
        this.cantidad = cantidad;
    }

    public String getDireccion() {
        return direccion;
    }

    public void setDireccion(String direccion) {
        this.direccion = direccion;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public String getUnidad() {
        return unidad;
    }

    public void setUnidad(String unidad) {
        this.unidad = unidad;
    }

    public String getObservaciones() {
        return observaciones;
    }

    public void setObservaciones(String observaciones) {
        this.observaciones = observaciones;
    }

    public String getFechaPreferida() {
        return fechaPreferida;
    }

    public void setFechaPreferida(String fechaPreferida) {
        this.fechaPreferida = fechaPreferida;
    }

    public String getFechaSolicitud() {
        return fechaSolicitud;
    }

    public void setFechaSolicitud(String fechaSolicitud) {
        this.fechaSolicitud = fechaSolicitud;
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
}

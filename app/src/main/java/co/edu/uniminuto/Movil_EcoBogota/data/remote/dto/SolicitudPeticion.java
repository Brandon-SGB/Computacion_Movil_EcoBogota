package co.edu.uniminuto.Movil_EcoBogota.data.remote.dto;

//Cuerpo de POST /api y PUT /api/{id}: entidad SolicitudesRecoleccion con el residuo como objeto con id.
//El backend exige cantidad > 0, unidad y dirección; el usuario sale del JWT
public class SolicitudPeticion {

    private Double cantidad;
    private String unidad;
    private String direccion;
    private String observaciones;
    private String fechaPreferida;
    private String estado;
    private Referencia residuo;

    public SolicitudPeticion() {
    }

    //Copia los datos de una solicitud existente para enviarla completa en un PUT
    public static SolicitudPeticion desde(SolicitudApi actual) {
        SolicitudPeticion peticion = new SolicitudPeticion();
        peticion.cantidad = actual.getCantidad();
        peticion.unidad = actual.getUnidad();
        peticion.direccion = actual.getDireccion();
        peticion.observaciones = actual.getObservaciones();
        peticion.fechaPreferida = soloFecha(actual.getFechaPreferida());
        peticion.estado = actual.getEstado();
        peticion.residuo = Referencia.de(actual.getResiduoId());
        return peticion;
    }

    //El backend recibe la fecha preferida como "yyyy-MM-dd"; de un texto ISO se toman los 10 primeros caracteres
    static String soloFecha(String fecha) {
        if (fecha == null || fecha.length() < 10 || fecha.charAt(4) != '-') {
            return null;
        }
        return fecha.substring(0, 10);
    }

    public Double getCantidad() {
        return cantidad;
    }

    public void setCantidad(Double cantidad) {
        this.cantidad = cantidad;
    }

    public String getUnidad() {
        return unidad;
    }

    public void setUnidad(String unidad) {
        this.unidad = unidad;
    }

    public String getDireccion() {
        return direccion;
    }

    public void setDireccion(String direccion) {
        this.direccion = direccion;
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

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public Referencia getResiduo() {
        return residuo;
    }

    public void setResiduoId(Long residuoId) {
        this.residuo = Referencia.de(residuoId);
    }
}

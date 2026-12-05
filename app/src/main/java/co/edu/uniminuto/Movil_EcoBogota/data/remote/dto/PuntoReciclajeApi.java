package co.edu.uniminuto.Movil_EcoBogota.data.remote.dto;

//PuntoReciclajeResponse del backend (GET /conpre/puntosreciclaje)
public class PuntoReciclajeApi {

    private long id;
    private int activo;
    private String nombre;
    private String direccion;
    private String localidad;
    private String horario;
    private String materiales;
    private Double latitud;
    private Double longitud;

    public long getId() {
        return id;
    }

    public int getActivo() {
        return activo;
    }

    public String getNombre() {
        return nombre;
    }

    public String getDireccion() {
        return direccion;
    }

    public String getLocalidad() {
        return localidad;
    }

    public String getHorario() {
        return horario;
    }

    public String getMateriales() {
        return materiales;
    }

    public Double getLatitud() {
        return latitud;
    }

    public Double getLongitud() {
        return longitud;
    }
}

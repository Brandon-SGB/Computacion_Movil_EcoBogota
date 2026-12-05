package co.edu.uniminuto.Movil_EcoBogota.data.model;

//Punto de reciclaje (HU-09); los nombres de los campos siguen el contrato propuesto de la API
public class PuntoReciclaje {

    private long id;
    private String nombre;
    private String direccion;
    private Double latitud;
    private Double longitud;
    private String horario;
    private String residuos;

    //Distancia calculada en el dispositivo; transient para que Gson no la lea ni la envíe
    private transient Float distanciaMetros;

    public PuntoReciclaje() {
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getDireccion() {
        return direccion;
    }

    public void setDireccion(String direccion) {
        this.direccion = direccion;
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

    public String getHorario() {
        return horario;
    }

    public void setHorario(String horario) {
        this.horario = horario;
    }

    public String getResiduos() {
        return residuos;
    }

    public void setResiduos(String residuos) {
        this.residuos = residuos;
    }

    public Float getDistanciaMetros() {
        return distanciaMetros;
    }

    public void setDistanciaMetros(Float distanciaMetros) {
        this.distanciaMetros = distanciaMetros;
    }
}

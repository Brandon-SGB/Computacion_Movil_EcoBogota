package co.edu.uniminuto.Movil_EcoBogota.data.remote.dto;

//Elemento de catálogo del backend: ResiduoResponse (GET /conres/residuo) y, si se agrega, el tipo de problema
public class CatalogoApi {

    private long id;
    private int activo = 1;
    private String nombre;

    public long getId() {
        return id;
    }

    public int getActivo() {
        return activo;
    }

    public String getNombre() {
        return nombre;
    }
}

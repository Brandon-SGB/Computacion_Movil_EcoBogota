package co.edu.uniminuto.Movil_EcoBogota.data.model;

//Elemento de un catálogo del backend (tipos de problema y residuos) para los Spinner de los formularios
public class ItemCatalogo {

    private long id;
    private String nombre;

    public ItemCatalogo() {
    }

    public ItemCatalogo(long id, String nombre) {
        this.id = id;
        this.nombre = nombre;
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

    //El Spinner muestra el nombre del elemento
    @Override
    public String toString() {
        return nombre;
    }
}

package co.edu.uniminuto.Movil_EcoBogota.data.remote.dto;

//Relación que el backend recibe como objeto con id, por ejemplo "tiposProblema": {"id": 2}
public class Referencia {

    private final long id;

    public Referencia(long id) {
        this.id = id;
    }

    public long getId() {
        return id;
    }

    //null cuando no hay id, para que Gson omita la relación
    public static Referencia de(Long id) {
        return id == null || id <= 0 ? null : new Referencia(id);
    }
}

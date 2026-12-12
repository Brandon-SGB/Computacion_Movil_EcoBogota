package co.edu.uniminuto.Movil_EcoBogota.data.repository;

//Respuesta de un repositorio; se llama siempre en el hilo principal
public interface CallbackRepositorio<T> {
    void alTerminar(Resultado<T> resultado);
}

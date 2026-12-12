package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.ProgressBar;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import java.util.ArrayList;
import java.util.List;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Solicitud;
import co.edu.uniminuto.Movil_EcoBogota.ui.adapter.FormatoUi;
import co.edu.uniminuto.Movil_EcoBogota.ui.adapter.SolicitudAdapter;

//Administración de solicitudes de recolección (HU-13): solo el ADMINISTRADOR la ve; el backend responde 403 a un ciudadano
public class GestionSolicitudesFragment extends Fragment {

    //Vistas
    private RecyclerView rvGestionSolicitudes;
    private ProgressBar pbGestionSolicitudes;
    private TextView tvEstadoGestionSolicitudes;
    private TextView tvEtiquetaEstadoSolicitud;
    private Button btnReintentarGestionSolicitudes;
    private Spinner spEstadoSolicitud;
    private Button btnActualizarEstadoSolicitud;

    //Adaptador del listado y estados que ofrece el Spinner (valores del backend)
    private SolicitudAdapter adapter;
    private final List<String> estados = new ArrayList<>();

    //ViewModel de la pantalla
    private GestionSolicitudesViewModel viewModel;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_gestion_solicitudes, container, false);
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        initObjects(view);
        observarViewModel();
        btnReintentarGestionSolicitudes.setOnClickListener(this::reintentar);
        btnActualizarEstadoSolicitud.setOnClickListener(this::actualizarEstado);
        if (viewModel.getEstado().getValue() == null) {
            viewModel.cargar();
        }
    }

    //Método para enlazar los objetos de la vista con la parte lógica
    private void initObjects(View view) {
        rvGestionSolicitudes = view.findViewById(R.id.rvGestionSolicitudes);
        pbGestionSolicitudes = view.findViewById(R.id.pbGestionSolicitudes);
        tvEstadoGestionSolicitudes = view.findViewById(R.id.tvEstadoGestionSolicitudes);
        tvEtiquetaEstadoSolicitud = view.findViewById(R.id.tvEtiquetaEstadoSolicitud);
        btnReintentarGestionSolicitudes = view.findViewById(R.id.btnReintentarGestionSolicitudes);
        spEstadoSolicitud = view.findViewById(R.id.spEstadoSolicitud);
        btnActualizarEstadoSolicitud = view.findViewById(R.id.btnActualizarEstadoSolicitud);
        adapter = new SolicitudAdapter(this::seleccionar);
        rvGestionSolicitudes.setLayoutManager(new LinearLayoutManager(requireContext()));
        rvGestionSolicitudes.setAdapter(adapter);
        viewModel = new ViewModelProvider(this).get(GestionSolicitudesViewModel.class);
    }

    //Método para observar el estado y los mensajes del ViewModel
    private void observarViewModel() {
        viewModel.getMensaje().observe(getViewLifecycleOwner(), tvEstadoGestionSolicitudes::setText);
        viewModel.getEstado().observe(getViewLifecycleOwner(), this::mostrarEstado);
        viewModel.getDatos().observe(getViewLifecycleOwner(), adapter::actualizar);
        viewModel.getSeleccionado().observe(getViewLifecycleOwner(), this::mostrarSeleccion);
        viewModel.getEstadosPosibles().observe(getViewLifecycleOwner(), this::mostrarEstadosPosibles);
        viewModel.getMensajeActualizacion().observe(getViewLifecycleOwner(), this::mostrarMensajeActualizacion);
        viewModel.getActualizando().observe(getViewLifecycleOwner(),
                actualizando -> btnActualizarEstadoSolicitud.setEnabled(!Boolean.TRUE.equals(actualizando) && !estados.isEmpty()));
        viewModel.getDesdeCache().observe(getViewLifecycleOwner(), desdeCache -> {
            if (Boolean.TRUE.equals(desdeCache)) {
                Toast.makeText(requireContext(), R.string.aviso_datos_guardados, Toast.LENGTH_LONG).show();
            }
        });
    }

    //Al tocar una tarjeta se elige la solicitud al que se le cambiará el estado
    private void seleccionar(Solicitud solicitud) {
        viewModel.seleccionar(solicitud);
    }

    private void mostrarSeleccion(Solicitud solicitud) {
        if (solicitud == null) {
            tvEtiquetaEstadoSolicitud.setText(R.string.etiqueta_seleccione_solicitud);
        } else {
            tvEtiquetaEstadoSolicitud.setText(getString(R.string.etiqueta_estado_solicitud_seleccionada,
                    solicitud.getId(), FormatoUi.textoEstado(solicitud.getEstado())));
        }
    }

    //El Spinner solo ofrece las transiciones permitidas desde el estado actual
    private void mostrarEstadosPosibles(List<String> posibles) {
        estados.clear();
        estados.addAll(posibles);
        List<String> textos = new ArrayList<>();
        for (String estado : posibles) {
            textos.add(FormatoUi.textoEstado(estado));
        }
        ArrayAdapter<String> adaptador = new ArrayAdapter<>(requireContext(),
                android.R.layout.simple_spinner_item, textos);
        adaptador.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spEstadoSolicitud.setAdapter(adaptador);
        spEstadoSolicitud.setEnabled(!posibles.isEmpty());
        btnActualizarEstadoSolicitud.setEnabled(!posibles.isEmpty());
    }

    //Método del botón Reintentar: vuelve a consultar el listado
    private void reintentar(View view) {
        viewModel.cargar();
    }

    //Método para mostrar las vistas según el estado
    private void mostrarEstado(EstadoUi estado) {
        pbGestionSolicitudes.setVisibility(estado == EstadoUi.CARGANDO ? View.VISIBLE : View.GONE);
        rvGestionSolicitudes.setVisibility(estado == EstadoUi.EXITO ? View.VISIBLE : View.GONE);
        boolean conMensaje = estado == EstadoUi.ERROR || estado == EstadoUi.SIN_RESULTADOS;
        tvEstadoGestionSolicitudes.setVisibility(conMensaje ? View.VISIBLE : View.GONE);
        btnReintentarGestionSolicitudes.setVisibility(estado == EstadoUi.ERROR ? View.VISIBLE : View.GONE);
        if (estado == EstadoUi.SIN_RESULTADOS) {
            tvEstadoGestionSolicitudes.setText(R.string.sin_resultados);
        }
    }

    //Método del botón Actualizar estado
    private void actualizarEstado(View view) {
        int posicion = spEstadoSolicitud.getSelectedItemPosition();
        String nuevo = posicion >= 0 && posicion < estados.size() ? estados.get(posicion) : null;
        viewModel.actualizarEstado(nuevo);
    }

    private void mostrarMensajeActualizacion(String mensaje) {
        if (mensaje != null) {
            Toast.makeText(requireContext(), mensaje, Toast.LENGTH_LONG).show();
        }
    }
}

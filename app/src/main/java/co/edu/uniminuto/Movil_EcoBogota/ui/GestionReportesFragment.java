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
import co.edu.uniminuto.Movil_EcoBogota.data.model.Reporte;
import co.edu.uniminuto.Movil_EcoBogota.ui.adapter.FormatoUi;
import co.edu.uniminuto.Movil_EcoBogota.ui.adapter.ReporteAdapter;

//Administración de reportes (HU-08): solo el ADMINISTRADOR la ve; el backend responde 403 a un ciudadano
public class GestionReportesFragment extends Fragment {

    //Vistas
    private RecyclerView rvGestionReportes;
    private ProgressBar pbGestionReportes;
    private TextView tvEstadoGestionReportes;
    private TextView tvEtiquetaEstadoReporte;
    private Button btnReintentarGestionReportes;
    private Spinner spEstadoReporte;
    private Button btnActualizarEstadoReporte;

    //Adaptador del listado y estados que ofrece el Spinner (valores del backend)
    private ReporteAdapter adapter;
    private final List<String> estados = new ArrayList<>();

    //ViewModel de la pantalla
    private GestionReportesViewModel viewModel;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_gestion_reportes, container, false);
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        initObjects(view);
        observarViewModel();
        btnReintentarGestionReportes.setOnClickListener(this::reintentar);
        btnActualizarEstadoReporte.setOnClickListener(this::actualizarEstado);
        if (viewModel.getEstado().getValue() == null) {
            viewModel.cargar();
        }
    }

    //Método para enlazar los objetos de la vista con la parte lógica
    private void initObjects(View view) {
        rvGestionReportes = view.findViewById(R.id.rvGestionReportes);
        pbGestionReportes = view.findViewById(R.id.pbGestionReportes);
        tvEstadoGestionReportes = view.findViewById(R.id.tvEstadoGestionReportes);
        tvEtiquetaEstadoReporte = view.findViewById(R.id.tvEtiquetaEstadoReporte);
        btnReintentarGestionReportes = view.findViewById(R.id.btnReintentarGestionReportes);
        spEstadoReporte = view.findViewById(R.id.spEstadoReporte);
        btnActualizarEstadoReporte = view.findViewById(R.id.btnActualizarEstadoReporte);
        adapter = new ReporteAdapter(this::seleccionar);
        rvGestionReportes.setLayoutManager(new LinearLayoutManager(requireContext()));
        rvGestionReportes.setAdapter(adapter);
        viewModel = new ViewModelProvider(this).get(GestionReportesViewModel.class);
    }

    //Método para observar el estado y los mensajes del ViewModel
    private void observarViewModel() {
        viewModel.getMensaje().observe(getViewLifecycleOwner(), tvEstadoGestionReportes::setText);
        viewModel.getEstado().observe(getViewLifecycleOwner(), this::mostrarEstado);
        viewModel.getDatos().observe(getViewLifecycleOwner(), adapter::actualizar);
        viewModel.getSeleccionado().observe(getViewLifecycleOwner(), this::mostrarSeleccion);
        viewModel.getEstadosPosibles().observe(getViewLifecycleOwner(), this::mostrarEstadosPosibles);
        viewModel.getMensajeActualizacion().observe(getViewLifecycleOwner(), this::mostrarMensajeActualizacion);
        viewModel.getActualizando().observe(getViewLifecycleOwner(),
                actualizando -> btnActualizarEstadoReporte.setEnabled(!Boolean.TRUE.equals(actualizando) && !estados.isEmpty()));
        viewModel.getDesdeCache().observe(getViewLifecycleOwner(), desdeCache -> {
            if (Boolean.TRUE.equals(desdeCache)) {
                Toast.makeText(requireContext(), R.string.aviso_datos_guardados, Toast.LENGTH_LONG).show();
            }
        });
    }

    //Al tocar una tarjeta se elige el reporte al que se le cambiará el estado
    private void seleccionar(Reporte reporte) {
        viewModel.seleccionar(reporte);
    }

    private void mostrarSeleccion(Reporte reporte) {
        if (reporte == null) {
            tvEtiquetaEstadoReporte.setText(R.string.etiqueta_seleccione_reporte);
        } else {
            tvEtiquetaEstadoReporte.setText(getString(R.string.etiqueta_estado_reporte_seleccionado,
                    reporte.getId(), FormatoUi.textoEstado(reporte.getEstado())));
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
        spEstadoReporte.setAdapter(adaptador);
        spEstadoReporte.setEnabled(!posibles.isEmpty());
        btnActualizarEstadoReporte.setEnabled(!posibles.isEmpty());
    }

    //Método del botón Reintentar: vuelve a consultar el listado
    private void reintentar(View view) {
        viewModel.cargar();
    }

    //Método para mostrar las vistas según el estado
    private void mostrarEstado(EstadoUi estado) {
        pbGestionReportes.setVisibility(estado == EstadoUi.CARGANDO ? View.VISIBLE : View.GONE);
        rvGestionReportes.setVisibility(estado == EstadoUi.EXITO ? View.VISIBLE : View.GONE);
        boolean conMensaje = estado == EstadoUi.ERROR || estado == EstadoUi.SIN_RESULTADOS;
        tvEstadoGestionReportes.setVisibility(conMensaje ? View.VISIBLE : View.GONE);
        btnReintentarGestionReportes.setVisibility(estado == EstadoUi.ERROR ? View.VISIBLE : View.GONE);
        if (estado == EstadoUi.SIN_RESULTADOS) {
            tvEstadoGestionReportes.setText(R.string.sin_resultados);
        }
    }

    //Método del botón Actualizar estado
    private void actualizarEstado(View view) {
        int posicion = spEstadoReporte.getSelectedItemPosition();
        String nuevo = posicion >= 0 && posicion < estados.size() ? estados.get(posicion) : null;
        viewModel.actualizarEstado(nuevo);
    }

    private void mostrarMensajeActualizacion(String mensaje) {
        if (mensaje != null) {
            Toast.makeText(requireContext(), mensaje, Toast.LENGTH_LONG).show();
        }
    }
}

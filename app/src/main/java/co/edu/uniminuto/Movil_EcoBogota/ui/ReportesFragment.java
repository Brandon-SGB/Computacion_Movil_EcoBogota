package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Reporte;
import co.edu.uniminuto.Movil_EcoBogota.ui.adapter.ReporteAdapter;

//Pantalla de los reportes del usuario (HU-07): listado desde la API o, sin conexión, desde SQLite
public class ReportesFragment extends Fragment {

    //Vistas
    private RecyclerView rvReportes;
    private ProgressBar pbReportes;
    private TextView tvEstadoReportes;
    private Button btnReintentarReportes;
    private Button btnNuevoReporte;

    //Adaptador del listado
    private ReporteAdapter adapter;

    //ViewModel de la pantalla
    private ReportesViewModel viewModel;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_reportes, container, false);
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        initObjects(view);
        observarViewModel();
        btnReintentarReportes.setOnClickListener(this::reintentar);
        btnNuevoReporte.setOnClickListener(this::abrirNuevoReporte);
        //Se consulta cada vez que se muestra la pantalla para ver lo creado, editado o eliminado
        viewModel.cargar();
    }

    //Método del botón Nuevo reporte: abre el formulario y permite volver con Atrás
    private void abrirNuevoReporte(View view) {
        abrir(new NuevoReporteFragment());
    }

    //Método al tocar una tarjeta: abre el detalle del reporte
    private void abrirDetalle(Reporte reporte) {
        abrir(DetalleReporteFragment.nuevo(reporte.getId()));
    }

    private void abrir(Fragment fragment) {
        try {
            getParentFragmentManager()
                    .beginTransaction()
                    .replace(R.id.frContenedor, fragment)
                    .addToBackStack(null)
                    .commit();
        } catch (Exception e) {
            Log.i("navegacion", "error al abrir la pantalla " + e.getMessage());
        }
    }

    //Método para enlazar los objetos de la vista con la parte lógica
    private void initObjects(View view) {
        rvReportes = view.findViewById(R.id.rvReportes);
        pbReportes = view.findViewById(R.id.pbReportes);
        tvEstadoReportes = view.findViewById(R.id.tvEstadoReportes);
        btnReintentarReportes = view.findViewById(R.id.btnReintentarReportes);
        btnNuevoReporte = view.findViewById(R.id.btnNuevoReporte);
        adapter = new ReporteAdapter(this::abrirDetalle);
        rvReportes.setLayoutManager(new LinearLayoutManager(requireContext()));
        rvReportes.setAdapter(adapter);
        viewModel = new ViewModelProvider(this).get(ReportesViewModel.class);
    }

    //Método para observar el estado, los datos y los mensajes del ViewModel
    private void observarViewModel() {
        viewModel.getMensaje().observe(getViewLifecycleOwner(), tvEstadoReportes::setText);
        viewModel.getEstado().observe(getViewLifecycleOwner(), this::mostrarEstado);
        viewModel.getDatos().observe(getViewLifecycleOwner(), adapter::actualizar);
        viewModel.getDesdeCache().observe(getViewLifecycleOwner(), this::avisarCache);
    }

    //Sin conexión se muestran los reportes guardados con un aviso
    private void avisarCache(Boolean desdeCache) {
        if (Boolean.TRUE.equals(desdeCache)) {
            Toast.makeText(requireContext(), R.string.aviso_datos_guardados, Toast.LENGTH_LONG).show();
        }
    }

    //Método del botón Reintentar: vuelve a consultar el listado
    private void reintentar(View view) {
        viewModel.cargar();
    }

    //Método para mostrar las vistas según el estado
    private void mostrarEstado(EstadoUi estado) {
        pbReportes.setVisibility(estado == EstadoUi.CARGANDO ? View.VISIBLE : View.GONE);
        rvReportes.setVisibility(estado == EstadoUi.EXITO ? View.VISIBLE : View.GONE);
        boolean conMensaje = estado == EstadoUi.ERROR || estado == EstadoUi.SIN_RESULTADOS;
        tvEstadoReportes.setVisibility(conMensaje ? View.VISIBLE : View.GONE);
        btnReintentarReportes.setVisibility(estado == EstadoUi.ERROR ? View.VISIBLE : View.GONE);
        if (estado == EstadoUi.SIN_RESULTADOS) {
            tvEstadoReportes.setText(R.string.sin_resultados);
        }
    }
}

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
import co.edu.uniminuto.Movil_EcoBogota.data.model.Solicitud;
import co.edu.uniminuto.Movil_EcoBogota.ui.adapter.SolicitudAdapter;

//Pantalla de las solicitudes de recolección del usuario (HU-12): listado desde la API o, sin conexión, desde SQLite
public class SolicitudesFragment extends Fragment {

    //Vistas
    private RecyclerView rvSolicitudes;
    private ProgressBar pbSolicitudes;
    private TextView tvEstadoSolicitudes;
    private Button btnReintentarSolicitudes;
    private Button btnNuevaSolicitud;

    //Adaptador del listado
    private SolicitudAdapter adapter;

    //ViewModel de la pantalla
    private SolicitudesViewModel viewModel;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_solicitudes, container, false);
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        initObjects(view);
        observarViewModel();
        btnReintentarSolicitudes.setOnClickListener(this::reintentar);
        btnNuevaSolicitud.setOnClickListener(this::abrirNuevaSolicitud);
        //Se consulta cada vez que se muestra la pantalla para ver lo creado, editado o eliminado
        viewModel.cargar();
    }

    //Método del botón Nueva solicitud: abre el formulario y permite volver con Atrás
    private void abrirNuevaSolicitud(View view) {
        abrir(new NuevaSolicitudFragment());
    }

    //Método al tocar una tarjeta: abre el detalle de la solicitud
    private void abrirDetalle(Solicitud solicitud) {
        abrir(DetalleSolicitudFragment.nuevo(solicitud.getId()));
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
        rvSolicitudes = view.findViewById(R.id.rvSolicitudes);
        pbSolicitudes = view.findViewById(R.id.pbSolicitudes);
        tvEstadoSolicitudes = view.findViewById(R.id.tvEstadoSolicitudes);
        btnReintentarSolicitudes = view.findViewById(R.id.btnReintentarSolicitudes);
        btnNuevaSolicitud = view.findViewById(R.id.btnNuevaSolicitud);
        adapter = new SolicitudAdapter(this::abrirDetalle);
        rvSolicitudes.setLayoutManager(new LinearLayoutManager(requireContext()));
        rvSolicitudes.setAdapter(adapter);
        viewModel = new ViewModelProvider(this).get(SolicitudesViewModel.class);
    }

    //Método para observar el estado, los datos y los mensajes del ViewModel
    private void observarViewModel() {
        viewModel.getMensaje().observe(getViewLifecycleOwner(), tvEstadoSolicitudes::setText);
        viewModel.getEstado().observe(getViewLifecycleOwner(), this::mostrarEstado);
        viewModel.getDatos().observe(getViewLifecycleOwner(), adapter::actualizar);
        viewModel.getDesdeCache().observe(getViewLifecycleOwner(), this::avisarCache);
    }

    //Sin conexión se muestran las solicitudes guardadas con un aviso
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
        pbSolicitudes.setVisibility(estado == EstadoUi.CARGANDO ? View.VISIBLE : View.GONE);
        rvSolicitudes.setVisibility(estado == EstadoUi.EXITO ? View.VISIBLE : View.GONE);
        boolean conMensaje = estado == EstadoUi.ERROR || estado == EstadoUi.SIN_RESULTADOS;
        tvEstadoSolicitudes.setVisibility(conMensaje ? View.VISIBLE : View.GONE);
        btnReintentarSolicitudes.setVisibility(estado == EstadoUi.ERROR ? View.VISIBLE : View.GONE);
        if (estado == EstadoUi.SIN_RESULTADOS) {
            tvEstadoSolicitudes.setText(R.string.sin_resultados);
        }
    }
}

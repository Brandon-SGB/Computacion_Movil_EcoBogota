package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AdapterView;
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
import co.edu.uniminuto.Movil_EcoBogota.data.model.ItemCatalogo;
import co.edu.uniminuto.Movil_EcoBogota.ui.adapter.PuntoAdapter;

//Pantalla de los puntos de reciclaje (HU-09): listado, filtro por residuo y distancia por GPS
public class PuntosFragment extends Fragment {

    //Vistas
    private RecyclerView rvPuntos;
    private ProgressBar pbPuntos;
    private TextView tvEstadoPuntos;
    private Button btnReintentarPuntos;
    private Spinner spTipoResiduo;

    //Adaptador del listado y nombres del filtro (la posición 0 es "Todos")
    private PuntoAdapter adapter;
    private final List<String> nombresFiltro = new ArrayList<>();

    //ViewModel de la pantalla
    private PuntosViewModel viewModel;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_puntos, container, false);
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        initObjects(view);
        observarViewModel();
        btnReintentarPuntos.setOnClickListener(this::reintentar);
        if (viewModel.getEstado().getValue() == null) {
            viewModel.cargar();
        }
    }

    //Método para enlazar los objetos de la vista con la parte lógica
    private void initObjects(View view) {
        rvPuntos = view.findViewById(R.id.rvPuntos);
        pbPuntos = view.findViewById(R.id.pbPuntos);
        tvEstadoPuntos = view.findViewById(R.id.tvEstadoPuntos);
        btnReintentarPuntos = view.findViewById(R.id.btnReintentarPuntos);
        spTipoResiduo = view.findViewById(R.id.spTipoResiduo);
        spTipoResiduo.setEnabled(false);
        adapter = new PuntoAdapter();
        rvPuntos.setLayoutManager(new LinearLayoutManager(requireContext()));
        rvPuntos.setAdapter(adapter);
        viewModel = new ViewModelProvider(this).get(PuntosViewModel.class);
    }

    //Método para observar el estado, los datos y el filtro
    private void observarViewModel() {
        viewModel.getMensaje().observe(getViewLifecycleOwner(), tvEstadoPuntos::setText);
        viewModel.getEstado().observe(getViewLifecycleOwner(), this::mostrarEstado);
        viewModel.getDatos().observe(getViewLifecycleOwner(), adapter::actualizar);
        viewModel.getResiduos().observe(getViewLifecycleOwner(), this::mostrarFiltro);
        viewModel.getDesdeCache().observe(getViewLifecycleOwner(), desdeCache -> {
            if (Boolean.TRUE.equals(desdeCache)) {
                Toast.makeText(requireContext(), R.string.aviso_datos_guardados, Toast.LENGTH_LONG).show();
            }
        });
    }

    //Llena el Spinner con "Todos" y los residuos del backend
    private void mostrarFiltro(List<ItemCatalogo> residuos) {
        nombresFiltro.clear();
        nombresFiltro.add(getString(R.string.filtro_todos));
        for (ItemCatalogo residuo : residuos) {
            nombresFiltro.add(residuo.getNombre());
        }
        ArrayAdapter<String> adaptador = new ArrayAdapter<>(requireContext(),
                android.R.layout.simple_spinner_item, new ArrayList<>(nombresFiltro));
        adaptador.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spTipoResiduo.setAdapter(adaptador);
        spTipoResiduo.setEnabled(!residuos.isEmpty());
        spTipoResiduo.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> padre, View vista, int posicion, long id) {
                viewModel.filtrar(posicion <= 0 ? null : nombresFiltro.get(posicion));
            }

            @Override
            public void onNothingSelected(AdapterView<?> padre) {
                viewModel.filtrar(null);
            }
        });
    }

    //Método del botón Reintentar: vuelve a consultar el listado
    private void reintentar(View view) {
        viewModel.cargar();
    }

    //Método para mostrar las vistas según el estado
    private void mostrarEstado(EstadoUi estado) {
        pbPuntos.setVisibility(estado == EstadoUi.CARGANDO ? View.VISIBLE : View.GONE);
        rvPuntos.setVisibility(estado == EstadoUi.EXITO ? View.VISIBLE : View.GONE);
        boolean conMensaje = estado == EstadoUi.ERROR || estado == EstadoUi.SIN_RESULTADOS;
        tvEstadoPuntos.setVisibility(conMensaje ? View.VISIBLE : View.GONE);
        btnReintentarPuntos.setVisibility(estado == EstadoUi.ERROR ? View.VISIBLE : View.GONE);
        if (estado == EstadoUi.SIN_RESULTADOS) {
            tvEstadoPuntos.setText(R.string.sin_resultados);
        }
    }
}

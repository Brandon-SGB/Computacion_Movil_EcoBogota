package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ProgressBar;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;
import androidx.fragment.app.Fragment;
import androidx.lifecycle.ViewModelProvider;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.model.ItemCatalogo;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Solicitud;
import co.edu.uniminuto.Movil_EcoBogota.data.repository.Mapeo;
import co.edu.uniminuto.Movil_EcoBogota.ui.adapter.FormatoUi;

//Formulario de solicitud de recolección (HU-11): nueva con GPS o edición de una solicitud PENDIENTE
public class NuevaSolicitudFragment extends Fragment {

    //Argumento con el id de la solicitud en modo edición
    static final String ARG_ID_EDICION = "id_solicitud_edicion";

    //Permisos de ubicación
    private static final String[] PERMISOS_UBICACION = {
            Manifest.permission.ACCESS_FINE_LOCATION,
            Manifest.permission.ACCESS_COARSE_LOCATION
    };

    //Vistas
    private Spinner spTipoResiduo;
    private EditText etCantidad;
    private EditText etDireccion;
    private Button btnGps;
    private Button btnEnviarSolicitud;
    private ProgressBar pbNuevaSolicitud;
    private TextView tvEstadoNuevaSolicitud;
    private TextView tvUbicacionGps;
    private TextView tvTituloNuevaSolicitud;
    private Spinner spUnidad;
    private EditText etObservaciones;

    //Residuos del Spinner
    private final List<ItemCatalogo> residuos = new ArrayList<>();

    //ViewModel de la pantalla e id en modo edición (-1 al crear)
    private NuevaSolicitudViewModel viewModel;
    private long idEdicion = -1;

    //Crea el formulario en modo edición
    public static NuevaSolicitudFragment paraEditar(long idSolicitud) {
        NuevaSolicitudFragment fragment = new NuevaSolicitudFragment();
        Bundle argumentos = new Bundle();
        argumentos.putLong(ARG_ID_EDICION, idSolicitud);
        fragment.setArguments(argumentos);
        return fragment;
    }

    //Solicitud del permiso de ubicación; en un Fragment la respuesta llega por este registro
    private final ActivityResultLauncher<String[]> solicitudPermisoUbicacion =
            registerForActivityResult(new ActivityResultContracts.RequestMultiplePermissions(),
                    this::onRespuestaPermisoUbicacion);

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_nueva_solicitud, container, false);
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        initObjects(view);
        observarViewModel();
        btnGps.setOnClickListener(this::usarGps);
        btnEnviarSolicitud.setOnClickListener(this::enviarSolicitud);
        viewModel.cargarResiduos();
        if (idEdicion > 0) {
            tvTituloNuevaSolicitud.setText(R.string.titulo_editar_solicitud);
            viewModel.cargarParaEditar(idEdicion);
        }
    }

    //Método para enlazar los objetos de la vista con la parte lógica
    private void initObjects(View view) {
        spTipoResiduo = view.findViewById(R.id.spTipoResiduo);
        etCantidad = view.findViewById(R.id.etCantidad);
        etDireccion = view.findViewById(R.id.etDireccion);
        btnGps = view.findViewById(R.id.btnGps);
        btnEnviarSolicitud = view.findViewById(R.id.btnEnviarSolicitud);
        pbNuevaSolicitud = view.findViewById(R.id.pbNuevaSolicitud);
        tvEstadoNuevaSolicitud = view.findViewById(R.id.tvEstadoNuevaSolicitud);
        tvUbicacionGps = view.findViewById(R.id.tvUbicacionGps);
        tvTituloNuevaSolicitud = view.findViewById(R.id.tvTituloNuevaSolicitud);
        spUnidad = view.findViewById(R.id.spUnidad);
        etObservaciones = view.findViewById(R.id.etObservaciones);
        //Los tipos de residuo llegan del backend; mientras tanto la lista queda deshabilitada
        spTipoResiduo.setEnabled(false);
        ArrayAdapter<String> unidades = new ArrayAdapter<>(requireContext(),
                android.R.layout.simple_spinner_item, textosUnidades());
        unidades.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spUnidad.setAdapter(unidades);
        if (getArguments() != null) {
            idEdicion = getArguments().getLong(ARG_ID_EDICION, -1);
        }
        viewModel = new ViewModelProvider(this).get(NuevaSolicitudViewModel.class);
    }

    //Método para observar el estado, el mensaje y los errores de los campos
    private void observarViewModel() {
        viewModel.getMensaje().observe(getViewLifecycleOwner(), tvEstadoNuevaSolicitud::setText);
        viewModel.getEstado().observe(getViewLifecycleOwner(), this::mostrarEstado);
        viewModel.getErrorCantidad().observe(getViewLifecycleOwner(), etCantidad::setError);
        viewModel.getErrorDireccion().observe(getViewLifecycleOwner(), etDireccion::setError);
        viewModel.getTextoUbicacionGps().observe(getViewLifecycleOwner(), this::mostrarUbicacionGps);
        viewModel.getResiduos().observe(getViewLifecycleOwner(), this::mostrarResiduos);
        viewModel.getErrorResiduo().observe(getViewLifecycleOwner(), error -> {
            if (error != null) {
                Toast.makeText(requireContext(), error, Toast.LENGTH_SHORT).show();
            }
        });
        viewModel.getSolicitudEdicion().observe(getViewLifecycleOwner(), this::llenarFormulario);
        viewModel.getEnviado().observe(getViewLifecycleOwner(), enviado -> {
            if (Boolean.TRUE.equals(enviado)) {
                Toast.makeText(requireContext(), tvEstadoNuevaSolicitud.getText(), Toast.LENGTH_LONG).show();
                getParentFragmentManager().popBackStack();
            }
        });
    }

    //Textos de las unidades para el Spinner ("KG" se muestra como "kg")
    private List<String> textosUnidades() {
        List<String> textos = new ArrayList<>();
        for (String unidad : NuevaSolicitudViewModel.UNIDADES) {
            textos.add(FormatoUi.textoUnidad(unidad));
        }
        return textos;
    }

    //Llena el Spinner con los residuos del backend
    private void mostrarResiduos(List<ItemCatalogo> lista) {
        residuos.clear();
        residuos.addAll(lista);
        ArrayAdapter<ItemCatalogo> adaptador = new ArrayAdapter<>(requireContext(),
                android.R.layout.simple_spinner_item, new ArrayList<>(residuos));
        adaptador.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spTipoResiduo.setAdapter(adaptador);
        spTipoResiduo.setEnabled(!residuos.isEmpty());
        seleccionarDatosEdicion();
    }

    //Modo edición: se muestran los datos actuales de la solicitud
    private void llenarFormulario(Solicitud solicitud) {
        if (solicitud == null) {
            return;
        }
        if (etCantidad.getText().length() == 0) {
            etCantidad.setText(FormatoUi.formatearCantidad(solicitud.getCantidad()));
        }
        if (etDireccion.getText().length() == 0 && !Mapeo.esUbicacionGps(solicitud.getDireccion())) {
            etDireccion.setText(solicitud.getDireccion());
        }
        if (etObservaciones.getText().length() == 0 && solicitud.getObservaciones() != null) {
            etObservaciones.setText(solicitud.getObservaciones());
        }
        seleccionarDatosEdicion();
    }

    private void seleccionarDatosEdicion() {
        Solicitud solicitud = viewModel.getSolicitudEdicion().getValue();
        if (solicitud == null) {
            return;
        }
        int unidad = NuevaSolicitudViewModel.UNIDADES.indexOf(solicitud.getUnidad());
        if (unidad >= 0) {
            spUnidad.setSelection(unidad);
        }
        for (int i = 0; i < residuos.size(); i++) {
            if (solicitud.getResiduoId() != null && residuos.get(i).getId() == solicitud.getResiduoId()) {
                spTipoResiduo.setSelection(i);
                return;
            }
        }
    }

    //Método para mostrar las vistas según el estado
    private void mostrarEstado(EstadoUi estado) {
        boolean cargando = estado == EstadoUi.CARGANDO;
        pbNuevaSolicitud.setVisibility(cargando ? View.VISIBLE : View.GONE);
        btnEnviarSolicitud.setEnabled(!cargando);
        tvEstadoNuevaSolicitud.setVisibility(cargando ? View.GONE : View.VISIBLE);
    }

    //Método del botón Enviar
    private void enviarSolicitud(View view) {
        Object residuo = spTipoResiduo.getSelectedItem();
        int posicionUnidad = spUnidad.getSelectedItemPosition();
        String unidad = posicionUnidad >= 0 ? NuevaSolicitudViewModel.UNIDADES.get(posicionUnidad) : null;
        viewModel.enviar(etCantidad.getText().toString(), etDireccion.getText().toString(),
                etObservaciones.getText().toString(),
                residuo instanceof ItemCatalogo ? (ItemCatalogo) residuo : null, unidad);
    }

    //Método del botón GPS: comprueba el permiso y lo solicita si hace falta
    private void usarGps(View view) {
        try {
            if (tienePermisoUbicacion()) {
                viewModel.leerUbicacionGps();
            } else {
                solicitudPermisoUbicacion.launch(PERMISOS_UBICACION);
            }
        } catch (Exception e) {
            Log.i("ubicacion", "error con el permiso de ubicación " + e.getMessage());
        }
    }

    //Método que recibe la respuesta del usuario al permiso de ubicación
    private void onRespuestaPermisoUbicacion(Map<String, Boolean> resultado) {
        if (resultado.containsValue(Boolean.TRUE)) {
            viewModel.leerUbicacionGps();
        } else {
            Toast.makeText(requireContext(), R.string.permiso_ubicacion_denegado, Toast.LENGTH_LONG).show();
            etDireccion.requestFocus();
        }
    }

    //Método para comprobar si se concedió alguno de los permisos de ubicación
    private boolean tienePermisoUbicacion() {
        for (String permiso : PERMISOS_UBICACION) {
            if (ContextCompat.checkSelfPermission(requireContext(), permiso) == PackageManager.PERMISSION_GRANTED) {
                return true;
            }
        }
        return false;
    }

    //Método para mostrar el resultado de la lectura del GPS en el formulario
    private void mostrarUbicacionGps(String texto) {
        tvUbicacionGps.setText(texto);
        tvUbicacionGps.setVisibility(texto == null ? View.GONE : View.VISIBLE);
    }
}

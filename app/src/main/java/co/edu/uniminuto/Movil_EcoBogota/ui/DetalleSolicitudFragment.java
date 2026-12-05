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
import androidx.appcompat.app.AlertDialog;
import androidx.core.content.ContextCompat;
import androidx.fragment.app.Fragment;
import androidx.lifecycle.ViewModelProvider;

import java.time.ZoneId;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Solicitud;
import co.edu.uniminuto.Movil_EcoBogota.data.model.TransicionesEstado;
import co.edu.uniminuto.Movil_EcoBogota.ui.adapter.FormatoUi;

//Detalle de una solicitud de recolección (HU-12): datos y, en PENDIENTE, Editar y Eliminar
public class DetalleSolicitudFragment extends Fragment {

    //Argumento con el id de la solicitud
    static final String ARG_ID = "id_solicitud";

    //Vistas
    private TextView tvResiduoDetalleSolicitud;
    private TextView tvCantidadDetalleSolicitud;
    private TextView tvEstadoDetalleSolicitud;
    private TextView tvFechaDetalleSolicitud;
    private TextView tvDireccionDetalleSolicitud;
    private TextView tvObservacionesDetalleSolicitud;
    private TextView tvMensajeDetalleSolicitud;
    private ProgressBar pbDetalleSolicitud;
    private Button btnEditarSolicitud;
    private Button btnEliminarSolicitud;

    //Id de la solicitud y ViewModel
    private long idSolicitud;
    private DetalleSolicitudViewModel viewModel;

    //Crea el detalle de una solicitud
    public static DetalleSolicitudFragment nuevo(long idSolicitud) {
        DetalleSolicitudFragment fragment = new DetalleSolicitudFragment();
        Bundle argumentos = new Bundle();
        argumentos.putLong(ARG_ID, idSolicitud);
        fragment.setArguments(argumentos);
        return fragment;
    }

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_detalle_solicitud, container, false);
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        initObjects(view);
        observarViewModel();
        btnEditarSolicitud.setOnClickListener(this::editar);
        btnEliminarSolicitud.setOnClickListener(this::confirmarEliminar);
        viewModel.cargar(idSolicitud);
    }

    //Método para enlazar los objetos de la vista con la parte lógica
    private void initObjects(View view) {
        tvResiduoDetalleSolicitud = view.findViewById(R.id.tvResiduoDetalleSolicitud);
        tvCantidadDetalleSolicitud = view.findViewById(R.id.tvCantidadDetalleSolicitud);
        tvEstadoDetalleSolicitud = view.findViewById(R.id.tvEstadoDetalleSolicitud);
        tvFechaDetalleSolicitud = view.findViewById(R.id.tvFechaDetalleSolicitud);
        tvDireccionDetalleSolicitud = view.findViewById(R.id.tvDireccionDetalleSolicitud);
        tvObservacionesDetalleSolicitud = view.findViewById(R.id.tvObservacionesDetalleSolicitud);
        tvMensajeDetalleSolicitud = view.findViewById(R.id.tvMensajeDetalleSolicitud);
        pbDetalleSolicitud = view.findViewById(R.id.pbDetalleSolicitud);
        btnEditarSolicitud = view.findViewById(R.id.btnEditarSolicitud);
        btnEliminarSolicitud = view.findViewById(R.id.btnEliminarSolicitud);
        idSolicitud = requireArguments().getLong(ARG_ID);
        viewModel = new ViewModelProvider(this).get(DetalleSolicitudViewModel.class);
    }

    //Método para observar el registro y los mensajes
    private void observarViewModel() {
        viewModel.getRegistro().observe(getViewLifecycleOwner(), this::mostrarSolicitud);
        viewModel.getEstado().observe(getViewLifecycleOwner(),
                estado -> pbDetalleSolicitud.setVisibility(estado == EstadoUi.CARGANDO ? View.VISIBLE : View.GONE));
        viewModel.getMensaje().observe(getViewLifecycleOwner(), mensaje -> {
            tvMensajeDetalleSolicitud.setText(mensaje);
            tvMensajeDetalleSolicitud.setVisibility(mensaje == null ? View.GONE : View.VISIBLE);
        });
        viewModel.getEliminado().observe(getViewLifecycleOwner(), eliminado -> {
            if (Boolean.TRUE.equals(eliminado)) {
                getParentFragmentManager().popBackStack();
            }
        });
        viewModel.getDesdeCache().observe(getViewLifecycleOwner(), desdeCache -> {
            if (Boolean.TRUE.equals(desdeCache)) {
                Toast.makeText(requireContext(), R.string.aviso_datos_guardados, Toast.LENGTH_LONG).show();
            }
        });
    }

    private void mostrarSolicitud(Solicitud solicitud) {
        if (solicitud == null) {
            return;
        }
        tvResiduoDetalleSolicitud.setText(etiqueta(R.string.item_tipo_residuo_solicitud, solicitud.getResiduo()));
        String cantidad = FormatoUi.formatearCantidad(solicitud.getCantidad()) + " " + FormatoUi.textoUnidad(solicitud.getUnidad());
        tvCantidadDetalleSolicitud.setText(etiqueta(R.string.item_cantidad_solicitud, cantidad.trim()));
        tvEstadoDetalleSolicitud.setText(etiqueta(R.string.item_estado_solicitud, FormatoUi.textoEstado(solicitud.getEstado())));
        tvEstadoDetalleSolicitud.setTextColor(ContextCompat.getColor(requireContext(), FormatoUi.colorEstado(solicitud.getEstado())));
        tvFechaDetalleSolicitud.setText(etiqueta(R.string.item_fecha_solicitud,
                FormatoUi.formatearFecha(solicitud.getFechaCreacion(), ZoneId.systemDefault())));
        tvDireccionDetalleSolicitud.setText(etiqueta(R.string.item_ubicacion_solicitud, solicitud.getDireccion()));
        boolean conObservaciones = solicitud.getObservaciones() != null && !solicitud.getObservaciones().trim().isEmpty();
        tvObservacionesDetalleSolicitud.setVisibility(conObservaciones ? View.VISIBLE : View.GONE);
        if (conObservaciones) {
            tvObservacionesDetalleSolicitud.setText(etiqueta(R.string.item_observaciones_solicitud, solicitud.getObservaciones()));
        }
        boolean editable = TransicionesEstado.esEditable(solicitud.getEstado());
        btnEditarSolicitud.setVisibility(editable ? View.VISIBLE : View.GONE);
        btnEliminarSolicitud.setVisibility(editable ? View.VISIBLE : View.GONE);
    }

    private String etiqueta(int idEtiqueta, String valor) {
        return getString(R.string.formato_etiqueta, getString(idEtiqueta), valor == null ? "" : valor);
    }

    //Método del botón Editar: reutiliza el formulario en modo edición
    private void editar(View view) {
        try {
            getParentFragmentManager()
                    .beginTransaction()
                    .replace(R.id.frContenedor, NuevaSolicitudFragment.paraEditar(idSolicitud))
                    .addToBackStack(null)
                    .commit();
        } catch (Exception e) {
            Log.i("navegacion", "error al abrir la edición " + e.getMessage());
        }
    }

    //Método del botón Eliminar: pide confirmación antes de borrar
    private void confirmarEliminar(View view) {
        new AlertDialog.Builder(requireContext())
                .setTitle(R.string.titulo_eliminar_solicitud)
                .setMessage(R.string.confirmar_eliminar)
                .setPositiveButton(R.string.btn_eliminar, (dialogo, boton) -> viewModel.eliminar(idSolicitud))
                .setNegativeButton(R.string.btn_cancelar, null)
                .show();
    }
}

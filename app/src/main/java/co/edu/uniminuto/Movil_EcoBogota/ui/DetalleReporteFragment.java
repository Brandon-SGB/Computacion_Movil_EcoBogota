package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.ImageView;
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
import java.util.Locale;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Reporte;
import co.edu.uniminuto.Movil_EcoBogota.data.model.TransicionesEstado;
import co.edu.uniminuto.Movil_EcoBogota.ui.adapter.FormatoUi;

//Detalle de un reporte (HU-07): datos, foto de evidencia y, en PENDIENTE, Editar y Eliminar
public class DetalleReporteFragment extends Fragment {

    //Argumento con el id del reporte
    static final String ARG_ID = "id_reporte";

    //Vistas
    private ImageView ivFotoDetalleReporte;
    private TextView tvTipoDetalleReporte;
    private TextView tvEstadoDetalleReporte;
    private TextView tvFechaDetalleReporte;
    private TextView tvDescripcionDetalleReporte;
    private TextView tvUbicacionDetalleReporte;
    private TextView tvCoordenadasDetalleReporte;
    private TextView tvSinFotoDetalleReporte;
    private TextView tvMensajeDetalleReporte;
    private ProgressBar pbDetalleReporte;
    private Button btnEditarReporte;
    private Button btnEliminarReporte;

    //Id del reporte y ViewModel
    private long idReporte;
    private DetalleReporteViewModel viewModel;

    //Crea el detalle de un reporte
    public static DetalleReporteFragment nuevo(long idReporte) {
        DetalleReporteFragment fragment = new DetalleReporteFragment();
        Bundle argumentos = new Bundle();
        argumentos.putLong(ARG_ID, idReporte);
        fragment.setArguments(argumentos);
        return fragment;
    }

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_detalle_reporte, container, false);
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);
        initObjects(view);
        observarViewModel();
        btnEditarReporte.setOnClickListener(this::editar);
        btnEliminarReporte.setOnClickListener(this::confirmarEliminar);
        viewModel.cargar(idReporte);
    }

    //Método para enlazar los objetos de la vista con la parte lógica
    private void initObjects(View view) {
        ivFotoDetalleReporte = view.findViewById(R.id.ivFotoDetalleReporte);
        tvTipoDetalleReporte = view.findViewById(R.id.tvTipoDetalleReporte);
        tvEstadoDetalleReporte = view.findViewById(R.id.tvEstadoDetalleReporte);
        tvFechaDetalleReporte = view.findViewById(R.id.tvFechaDetalleReporte);
        tvDescripcionDetalleReporte = view.findViewById(R.id.tvDescripcionDetalleReporte);
        tvUbicacionDetalleReporte = view.findViewById(R.id.tvUbicacionDetalleReporte);
        tvCoordenadasDetalleReporte = view.findViewById(R.id.tvCoordenadasDetalleReporte);
        tvSinFotoDetalleReporte = view.findViewById(R.id.tvSinFotoDetalleReporte);
        tvMensajeDetalleReporte = view.findViewById(R.id.tvMensajeDetalleReporte);
        pbDetalleReporte = view.findViewById(R.id.pbDetalleReporte);
        btnEditarReporte = view.findViewById(R.id.btnEditarReporte);
        btnEliminarReporte = view.findViewById(R.id.btnEliminarReporte);
        idReporte = requireArguments().getLong(ARG_ID);
        viewModel = new ViewModelProvider(this).get(DetalleReporteViewModel.class);
    }

    //Método para observar el registro, la foto y los mensajes
    private void observarViewModel() {
        viewModel.getRegistro().observe(getViewLifecycleOwner(), this::mostrarReporte);
        viewModel.getEstado().observe(getViewLifecycleOwner(),
                estado -> pbDetalleReporte.setVisibility(estado == EstadoUi.CARGANDO ? View.VISIBLE : View.GONE));
        viewModel.getMensaje().observe(getViewLifecycleOwner(), this::mostrarMensaje);
        viewModel.getRutaFoto().observe(getViewLifecycleOwner(), this::mostrarFotoArchivo);
        viewModel.getBytesFoto().observe(getViewLifecycleOwner(), this::mostrarFotoBytes);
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

    private void mostrarReporte(Reporte reporte) {
        if (reporte == null) {
            return;
        }
        tvTipoDetalleReporte.setText(getString(R.string.formato_etiqueta,
                getString(R.string.item_tipo_problema_reporte), texto(reporte.getTipoProblema())));
        tvEstadoDetalleReporte.setText(getString(R.string.formato_etiqueta,
                getString(R.string.item_estado_reporte), FormatoUi.textoEstado(reporte.getEstado())));
        tvEstadoDetalleReporte.setTextColor(ContextCompat.getColor(requireContext(), FormatoUi.colorEstado(reporte.getEstado())));
        tvFechaDetalleReporte.setText(getString(R.string.formato_etiqueta, getString(R.string.item_fecha_reporte),
                FormatoUi.formatearFecha(reporte.getFechaCreacion(), ZoneId.systemDefault())));
        tvDescripcionDetalleReporte.setText(texto(reporte.getDescripcion()));
        tvUbicacionDetalleReporte.setText(getString(R.string.formato_etiqueta,
                getString(R.string.item_ubicacion_reporte), texto(reporte.getDireccion())));
        boolean conCoordenadas = reporte.getLatitud() != null && reporte.getLongitud() != null;
        tvCoordenadasDetalleReporte.setVisibility(conCoordenadas ? View.VISIBLE : View.GONE);
        if (conCoordenadas) {
            tvCoordenadasDetalleReporte.setText(String.format(Locale.ROOT, getString(R.string.formato_coordenadas),
                    reporte.getLatitud(), reporte.getLongitud()));
        }
        boolean editable = TransicionesEstado.esEditable(reporte.getEstado());
        btnEditarReporte.setVisibility(editable ? View.VISIBLE : View.GONE);
        btnEliminarReporte.setVisibility(editable ? View.VISIBLE : View.GONE);
    }

    private static String texto(String valor) {
        return valor == null ? "" : valor;
    }

    private void mostrarMensaje(String mensaje) {
        tvMensajeDetalleReporte.setText(mensaje);
        tvMensajeDetalleReporte.setVisibility(mensaje == null ? View.GONE : View.VISIBLE);
    }

    //Muestra la evidencia guardada en el teléfono, reducida para no cargar la imagen completa en memoria
    private void mostrarFotoArchivo(String ruta) {
        if (ruta == null) {
            return;
        }
        try {
            BitmapFactory.Options opciones = new BitmapFactory.Options();
            opciones.inSampleSize = 2;
            Bitmap foto = BitmapFactory.decodeFile(ruta, opciones);
            mostrarFoto(foto);
        } catch (Exception e) {
            Log.i("camara", "error al mostrar la foto " + e.getMessage());
        }
    }

    private void mostrarFotoBytes(byte[] bytes) {
        if (bytes == null) {
            return;
        }
        BitmapFactory.Options opciones = new BitmapFactory.Options();
        opciones.inSampleSize = 2;
        mostrarFoto(BitmapFactory.decodeByteArray(bytes, 0, bytes.length, opciones));
    }

    private void mostrarFoto(Bitmap foto) {
        boolean hayFoto = foto != null;
        ivFotoDetalleReporte.setVisibility(hayFoto ? View.VISIBLE : View.GONE);
        tvSinFotoDetalleReporte.setVisibility(hayFoto ? View.GONE : View.VISIBLE);
        if (hayFoto) {
            ivFotoDetalleReporte.setImageBitmap(foto);
        }
    }

    //Método del botón Editar: reutiliza el formulario en modo edición
    private void editar(View view) {
        try {
            getParentFragmentManager()
                    .beginTransaction()
                    .replace(R.id.frContenedor, NuevoReporteFragment.paraEditar(idReporte))
                    .addToBackStack(null)
                    .commit();
        } catch (Exception e) {
            Log.i("navegacion", "error al abrir la edición " + e.getMessage());
        }
    }

    //Método del botón Eliminar: pide confirmación antes de borrar
    private void confirmarEliminar(View view) {
        new AlertDialog.Builder(requireContext())
                .setTitle(R.string.titulo_eliminar_reporte)
                .setMessage(R.string.confirmar_eliminar)
                .setPositiveButton(R.string.btn_eliminar, (dialogo, boton) -> viewModel.eliminar(idReporte))
                .setNegativeButton(R.string.btn_cancelar, null)
                .show();
    }
}

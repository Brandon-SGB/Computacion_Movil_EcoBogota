package co.edu.uniminuto.Movil_EcoBogota.ui.adapter;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.RecyclerView;

import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.model.Reporte;

//Adaptador del listado de reportes (HU-07, HU-08) con el layout item_reporte
public class ReporteAdapter extends RecyclerView.Adapter<ReporteAdapter.ReporteViewHolder> {

    //Longitud de la descripción en la tarjeta; el detalle muestra el texto completo
    private static final int LARGO_DESCRIPCION = 90;

    //Acción al tocar una tarjeta
    public interface OnReporteSeleccionado {
        void alSeleccionar(Reporte reporte);
    }

    private final List<Reporte> reportes = new ArrayList<>();
    private final OnReporteSeleccionado listener;

    public ReporteAdapter(OnReporteSeleccionado listener) {
        this.listener = listener;
    }

    //Reemplaza los elementos mostrados
    public void actualizar(List<Reporte> nuevos) {
        reportes.clear();
        if (nuevos != null) {
            reportes.addAll(nuevos);
        }
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ReporteViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View vista = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_reporte, parent, false);
        return new ReporteViewHolder(vista);
    }

    @Override
    public void onBindViewHolder(@NonNull ReporteViewHolder holder, int position) {
        holder.mostrar(reportes.get(position), listener);
    }

    @Override
    public int getItemCount() {
        return reportes.size();
    }

    static class ReporteViewHolder extends RecyclerView.ViewHolder {

        private final TextView tvDescripcionReporte;
        private final TextView tvFechaReporte;
        private final TextView tvTipoProblemaReporte;
        private final TextView tvEstadoReporte;
        private final TextView tvUbicacionReporte;

        ReporteViewHolder(@NonNull View itemView) {
            super(itemView);
            tvDescripcionReporte = itemView.findViewById(R.id.tvDescripcionReporte);
            tvFechaReporte = itemView.findViewById(R.id.tvFechaReporte);
            tvTipoProblemaReporte = itemView.findViewById(R.id.tvTipoProblemaReporte);
            tvEstadoReporte = itemView.findViewById(R.id.tvEstadoReporte);
            tvUbicacionReporte = itemView.findViewById(R.id.tvUbicacionReporte);
        }

        void mostrar(Reporte reporte, OnReporteSeleccionado listener) {
            Context context = itemView.getContext();
            tvTipoProblemaReporte.setText(etiqueta(context, R.string.item_tipo_problema_reporte, reporte.getTipoProblema()));
            tvDescripcionReporte.setText(FormatoUi.resumir(reporte.getDescripcion(), LARGO_DESCRIPCION));
            tvFechaReporte.setText(etiqueta(context, R.string.item_fecha_reporte,
                    FormatoUi.formatearFecha(reporte.getFechaCreacion(), ZoneId.systemDefault())));
            tvEstadoReporte.setText(etiqueta(context, R.string.item_estado_reporte, FormatoUi.textoEstado(reporte.getEstado())));
            tvEstadoReporte.setTextColor(ContextCompat.getColor(context, FormatoUi.colorEstado(reporte.getEstado())));
            boolean conDireccion = reporte.getDireccion() != null && !reporte.getDireccion().trim().isEmpty();
            tvUbicacionReporte.setVisibility(conDireccion ? View.VISIBLE : View.GONE);
            if (conDireccion) {
                tvUbicacionReporte.setText(etiqueta(context, R.string.item_ubicacion_reporte, reporte.getDireccion()));
            }
            itemView.setOnClickListener(v -> {
                if (listener != null) {
                    listener.alSeleccionar(reporte);
                }
            });
        }
    }

    //"Etiqueta: valor" con el texto de strings.xml
    static String etiqueta(Context context, int idEtiqueta, String valor) {
        return context.getString(R.string.formato_etiqueta, context.getString(idEtiqueta), valor == null ? "" : valor);
    }
}

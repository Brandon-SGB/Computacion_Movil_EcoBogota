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
import co.edu.uniminuto.Movil_EcoBogota.data.model.Solicitud;

import static co.edu.uniminuto.Movil_EcoBogota.ui.adapter.ReporteAdapter.etiqueta;

//Adaptador del listado de solicitudes de recolección (HU-12, HU-13) con el layout item_solicitud
public class SolicitudAdapter extends RecyclerView.Adapter<SolicitudAdapter.SolicitudViewHolder> {

    //Acción al tocar una tarjeta
    public interface OnSolicitudSeleccionada {
        void alSeleccionar(Solicitud solicitud);
    }

    private final List<Solicitud> solicitudes = new ArrayList<>();
    private final OnSolicitudSeleccionada listener;

    public SolicitudAdapter(OnSolicitudSeleccionada listener) {
        this.listener = listener;
    }

    //Reemplaza los elementos mostrados
    public void actualizar(List<Solicitud> nuevas) {
        solicitudes.clear();
        if (nuevas != null) {
            solicitudes.addAll(nuevas);
        }
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public SolicitudViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View vista = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_solicitud, parent, false);
        return new SolicitudViewHolder(vista);
    }

    @Override
    public void onBindViewHolder(@NonNull SolicitudViewHolder holder, int position) {
        holder.mostrar(solicitudes.get(position), listener);
    }

    @Override
    public int getItemCount() {
        return solicitudes.size();
    }

    static class SolicitudViewHolder extends RecyclerView.ViewHolder {

        private final TextView tvTipoResiduoSolicitud;
        private final TextView tvCantidadSolicitud;
        private final TextView tvUbicacionSolicitud;
        private final TextView tvFechaSolicitud;
        private final TextView tvEstadoSolicitud;

        SolicitudViewHolder(@NonNull View itemView) {
            super(itemView);
            tvTipoResiduoSolicitud = itemView.findViewById(R.id.tvTipoResiduoSolicitud);
            tvCantidadSolicitud = itemView.findViewById(R.id.tvCantidadSolicitud);
            tvUbicacionSolicitud = itemView.findViewById(R.id.tvUbicacionSolicitud);
            tvFechaSolicitud = itemView.findViewById(R.id.tvFechaSolicitud);
            tvEstadoSolicitud = itemView.findViewById(R.id.tvEstadoSolicitud);
        }

        void mostrar(Solicitud solicitud, OnSolicitudSeleccionada listener) {
            Context context = itemView.getContext();
            tvTipoResiduoSolicitud.setText(etiqueta(context, R.string.item_tipo_residuo_solicitud, solicitud.getResiduo()));
            String cantidad = FormatoUi.formatearCantidad(solicitud.getCantidad()) + " "
                    + FormatoUi.textoUnidad(solicitud.getUnidad());
            tvCantidadSolicitud.setText(etiqueta(context, R.string.item_cantidad_solicitud, cantidad.trim()));
            tvUbicacionSolicitud.setText(etiqueta(context, R.string.item_ubicacion_solicitud, solicitud.getDireccion()));
            tvFechaSolicitud.setText(etiqueta(context, R.string.item_fecha_solicitud,
                    FormatoUi.formatearFecha(solicitud.getFechaCreacion(), ZoneId.systemDefault())));
            tvEstadoSolicitud.setText(etiqueta(context, R.string.item_estado_solicitud,
                    FormatoUi.textoEstado(solicitud.getEstado())));
            tvEstadoSolicitud.setTextColor(ContextCompat.getColor(context, FormatoUi.colorEstado(solicitud.getEstado())));
            itemView.setOnClickListener(v -> {
                if (listener != null) {
                    listener.alSeleccionar(solicitud);
                }
            });
        }
    }
}

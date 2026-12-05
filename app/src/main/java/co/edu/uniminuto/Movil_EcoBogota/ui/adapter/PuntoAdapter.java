package co.edu.uniminuto.Movil_EcoBogota.ui.adapter;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.util.ArrayList;
import java.util.List;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.model.PuntoReciclaje;

import static co.edu.uniminuto.Movil_EcoBogota.ui.adapter.ReporteAdapter.etiqueta;

//Adaptador del listado de puntos de reciclaje (HU-09) con el layout item_punto
public class PuntoAdapter extends RecyclerView.Adapter<PuntoAdapter.PuntoViewHolder> {

    private final List<PuntoReciclaje> puntos = new ArrayList<>();

    //Reemplaza los elementos mostrados
    public void actualizar(List<PuntoReciclaje> nuevos) {
        puntos.clear();
        if (nuevos != null) {
            puntos.addAll(nuevos);
        }
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public PuntoViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View vista = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_punto, parent, false);
        return new PuntoViewHolder(vista);
    }

    @Override
    public void onBindViewHolder(@NonNull PuntoViewHolder holder, int position) {
        holder.mostrar(puntos.get(position));
    }

    @Override
    public int getItemCount() {
        return puntos.size();
    }

    static class PuntoViewHolder extends RecyclerView.ViewHolder {

        private final TextView tvNombrePunto;
        private final TextView tvDireccionPunto;
        private final TextView tvHorarioPunto;
        private final TextView tvTiposResiduoPunto;
        private final TextView tvDistanciaPunto;

        PuntoViewHolder(@NonNull View itemView) {
            super(itemView);
            tvNombrePunto = itemView.findViewById(R.id.tvNombrePunto);
            tvDireccionPunto = itemView.findViewById(R.id.tvDireccionPunto);
            tvHorarioPunto = itemView.findViewById(R.id.tvHorarioPunto);
            tvTiposResiduoPunto = itemView.findViewById(R.id.tvTiposResiduoPunto);
            tvDistanciaPunto = itemView.findViewById(R.id.tvDistanciaPunto);
        }

        void mostrar(PuntoReciclaje punto) {
            Context context = itemView.getContext();
            tvNombrePunto.setText(punto.getNombre());
            tvDireccionPunto.setText(etiqueta(context, R.string.item_direccion_punto, punto.getDireccion()));
            tvHorarioPunto.setText(etiqueta(context, R.string.item_horario_punto, punto.getHorario()));
            tvTiposResiduoPunto.setText(etiqueta(context, R.string.item_tipos_residuo_punto, punto.getResiduos()));
            Float metros = punto.getDistanciaMetros();
            tvDistanciaPunto.setVisibility(metros == null ? View.GONE : View.VISIBLE);
            if (metros != null) {
                tvDistanciaPunto.setText(context.getString(R.string.formato_distancia_km, FormatoUi.metrosAKilometros(metros)));
            }
        }
    }
}

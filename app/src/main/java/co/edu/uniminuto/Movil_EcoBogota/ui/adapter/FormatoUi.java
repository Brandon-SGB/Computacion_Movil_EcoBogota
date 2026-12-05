package co.edu.uniminuto.Movil_EcoBogota.ui.adapter;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Locale;

import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.model.TransicionesEstado;

//Formato de los datos que muestran las tarjetas de los listados
public final class FormatoUi {

    private static final DateTimeFormatter FORMATO_FECHA_HORA = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final DateTimeFormatter FORMATO_FECHA = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private FormatoUi() {
    }

    //"EN_PROCESO" se muestra como "En proceso"
    public static String textoEstado(String estado) {
        return textoLegible(estado);
    }

    //"BOLSAS" se muestra como "bolsas"
    public static String textoUnidad(String unidad) {
        return unidad == null ? "" : unidad.replace('_', ' ').toLowerCase(new Locale("es"));
    }

    //Color del estado: pendiente, en curso, terminado bien o terminado sin atender
    public static int colorEstado(String estado) {
        if (TransicionesEstado.PENDIENTE.equals(estado)) {
            return R.color.estado_pendiente;
        } else if (TransicionesEstado.EN_PROCESO.equals(estado)) {
            return R.color.estado_en_curso;
        } else if (TransicionesEstado.RESUELTO.equals(estado) || TransicionesEstado.COMPLETADA.equals(estado)) {
            return R.color.estado_terminado;
        } else if (TransicionesEstado.CANCELADO.equals(estado)) {
            return R.color.estado_rechazado;
        }
        return R.color.estado_otro;
    }

    //Fecha del backend (ISO-8601 o milisegundos desde 1970) como "03/12/2026 10:15" en la zona indicada;
    //si no se reconoce, se deja igual
    public static String formatearFecha(String fechaIso, ZoneId zona) {
        if (fechaIso == null || fechaIso.trim().isEmpty()) {
            return "";
        }
        String texto = fechaIso.trim();
        if (texto.matches("-?\\d{10,}")) {
            try {
                return Instant.ofEpochMilli(Long.parseLong(texto)).atZone(zona).format(FORMATO_FECHA_HORA);
            } catch (NumberFormatException ignorada) {
                return texto;
            }
        }
        try {
            return OffsetDateTime.parse(texto).atZoneSameInstant(zona).format(FORMATO_FECHA_HORA);
        } catch (DateTimeParseException ignorada) {
            //Sin zona horaria: se intenta como fecha y hora local
        }
        try {
            return LocalDateTime.parse(texto).format(FORMATO_FECHA_HORA);
        } catch (DateTimeParseException ignorada) {
            //Sin hora: se intenta como fecha
        }
        try {
            return LocalDate.parse(texto).format(FORMATO_FECHA);
        } catch (DateTimeParseException ignorada) {
            return texto;
        }
    }

    //Descripción corta para la tarjeta del listado
    public static String resumir(String texto, int maximo) {
        if (texto == null) {
            return "";
        }
        String limpio = texto.trim();
        if (limpio.length() <= maximo) {
            return limpio;
        }
        return limpio.substring(0, maximo).trim() + "…";
    }

    //Cantidad sin ceros sobrantes: 3.0 se muestra como 3 y 2.50 como 2.5
    public static String formatearCantidad(double cantidad) {
        return BigDecimal.valueOf(cantidad).stripTrailingZeros().toPlainString();
    }

    //Distancia en kilómetros con un decimal para el texto "a X km" (HU-09)
    public static double metrosAKilometros(float metros) {
        return Math.round(metros / 100f) / 10.0;
    }

    private static String textoLegible(String valor) {
        if (valor == null || valor.trim().isEmpty()) {
            return "";
        }
        String texto = valor.trim().replace('_', ' ').toLowerCase(new Locale("es"));
        return Character.toUpperCase(texto.charAt(0)) + texto.substring(1);
    }
}

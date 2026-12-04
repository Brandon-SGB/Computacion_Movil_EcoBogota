package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.media.ExifInterface;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

//Tratamiento de la foto del reporte (HU-06): orientación EXIF y compresión antes de subirla
public final class FotoReporte {

    //Lado mayor máximo y calidad JPEG de la foto que se envía al backend
    public static final int MAX_LADO = 1600;
    public static final int CALIDAD_JPEG = 80;

    //Archivo comprimido listo para el envío, en la misma carpeta temporal de la cámara
    public static final String NOMBRE_FOTO_ENVIO = "foto_reporte_envio.jpg";

    private FotoReporte() {
    }

    //Grados que hay que rotar la imagen según la orientación guardada en sus datos EXIF
    public static int leerGradosRotacion(String ruta) throws IOException {
        int orientacion = new ExifInterface(ruta).getAttributeInt(
                ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL);
        return gradosSegunOrientacion(orientacion);
    }

    static int gradosSegunOrientacion(int orientacion) {
        if (orientacion == ExifInterface.ORIENTATION_ROTATE_90) {
            return 90;
        } else if (orientacion == ExifInterface.ORIENTATION_ROTATE_180) {
            return 180;
        } else if (orientacion == ExifInterface.ORIENTATION_ROTATE_270) {
            return 270;
        }
        return 0;
    }

    //La cámara guarda la orientación en los datos EXIF; se aplica para que la imagen quede derecha
    public static Bitmap rotarSegunExif(Bitmap foto, String ruta) throws IOException {
        return rotar(foto, leerGradosRotacion(ruta));
    }

    private static Bitmap rotar(Bitmap foto, int grados) {
        if (grados == 0) {
            return foto;
        }
        Matrix matriz = new Matrix();
        matriz.postRotate(grados);
        return Bitmap.createBitmap(foto, 0, 0, foto.getWidth(), foto.getHeight(), matriz, true);
    }

    //Mayor potencia de 2 que reduce la imagen al decodificarla sin bajar el lado mayor de maxLado
    static int calcularInSampleSize(int ancho, int alto, int maxLado) {
        int ladoMayor = Math.max(ancho, alto);
        int muestra = 1;
        while (ladoMayor / (muestra * 2) >= maxLado) {
            muestra *= 2;
        }
        return muestra;
    }

    //Dimensiones finales {ancho, alto}: el lado mayor queda en maxLado como máximo y se conserva la proporción
    static int[] calcularDimensiones(int ancho, int alto, int maxLado) {
        int ladoMayor = Math.max(ancho, alto);
        if (ladoMayor <= maxLado) {
            return new int[]{ancho, alto};
        }
        double escala = (double) maxLado / ladoMayor;
        int nuevoAncho = Math.max(1, (int) Math.round(ancho * escala));
        int nuevoAlto = Math.max(1, (int) Math.round(alto * escala));
        return new int[]{nuevoAncho, nuevoAlto};
    }

    //Redimensiona a MAX_LADO, aplica la orientación EXIF y guarda en JPEG calidad 80 dentro de carpetaDestino;
    //devuelve el archivo comprimido o null si la imagen no se puede leer
    public static File comprimirParaEnvio(String rutaOrigen, File carpetaDestino) throws IOException {
        BitmapFactory.Options limites = new BitmapFactory.Options();
        limites.inJustDecodeBounds = true;
        BitmapFactory.decodeFile(rutaOrigen, limites);
        if (limites.outWidth <= 0 || limites.outHeight <= 0) {
            return null;
        }
        BitmapFactory.Options opciones = new BitmapFactory.Options();
        opciones.inSampleSize = calcularInSampleSize(limites.outWidth, limites.outHeight, MAX_LADO);
        Bitmap decodificada = BitmapFactory.decodeFile(rutaOrigen, opciones);
        if (decodificada == null) {
            return null;
        }
        int[] dimensiones = calcularDimensiones(decodificada.getWidth(), decodificada.getHeight(), MAX_LADO);
        Bitmap escalada = Bitmap.createScaledBitmap(decodificada, dimensiones[0], dimensiones[1], true);
        Bitmap derecha = rotar(escalada, leerGradosRotacion(rutaOrigen));
        if (!carpetaDestino.exists() && !carpetaDestino.mkdirs()) {
            throw new IOException("No fue posible crear la carpeta temporal de la foto");
        }
        File destino = new File(carpetaDestino, NOMBRE_FOTO_ENVIO);
        try (OutputStream salida = new FileOutputStream(destino)) {
            if (!derecha.compress(Bitmap.CompressFormat.JPEG, CALIDAD_JPEG, salida)) {
                throw new IOException("No fue posible comprimir la foto");
            }
        }
        return destino;
    }
}

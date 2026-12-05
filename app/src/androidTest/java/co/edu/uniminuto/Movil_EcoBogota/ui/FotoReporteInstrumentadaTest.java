package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.ExifInterface;

import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;

import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

//Prueba en el dispositivo: la foto se redimensiona, se endereza según EXIF y se guarda en JPEG (HU-06)
@RunWith(AndroidJUnit4.class)
public class FotoReporteInstrumentadaTest {

    private File carpeta;

    @Before
    public void crearCarpeta() {
        Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();
        carpeta = new File(context.getCacheDir(), "prueba_foto_reporte");
        assertTrue(carpeta.exists() || carpeta.mkdirs());
    }

    @After
    public void borrarCarpeta() {
        File[] archivos = carpeta.listFiles();
        if (archivos != null) {
            for (File archivo : archivos) {
                archivo.delete();
            }
        }
        carpeta.delete();
    }

    @Test
    public void fotoGrande_seReduceAlLadoMaximo() throws IOException {
        File origen = crearJpeg(3200, 2400, ExifInterface.ORIENTATION_NORMAL);
        File comprimida = FotoReporte.comprimirParaEnvio(origen.getAbsolutePath(), carpeta);
        assertNotNull(comprimida);
        BitmapFactory.Options limites = leerLimites(comprimida);
        assertEquals(1600, limites.outWidth);
        assertEquals(1200, limites.outHeight);
        assertEquals("image/jpeg", limites.outMimeType);
    }

    //Una foto vertical tomada con el teléfono girado queda derecha en el archivo comprimido
    @Test
    public void fotoConRotacionExif_seEndereza() throws IOException {
        File origen = crearJpeg(3200, 2400, ExifInterface.ORIENTATION_ROTATE_90);
        File comprimida = FotoReporte.comprimirParaEnvio(origen.getAbsolutePath(), carpeta);
        assertNotNull(comprimida);
        BitmapFactory.Options limites = leerLimites(comprimida);
        assertEquals(1200, limites.outWidth);
        assertEquals(1600, limites.outHeight);
    }

    @Test
    public void archivoQueNoEsImagen_devuelveNull() throws IOException {
        File texto = new File(carpeta, "no_imagen.jpg");
        try (OutputStream salida = new FileOutputStream(texto)) {
            salida.write("no es una imagen".getBytes());
        }
        assertNull(FotoReporte.comprimirParaEnvio(texto.getAbsolutePath(), carpeta));
    }

    private File crearJpeg(int ancho, int alto, int orientacion) throws IOException {
        File archivo = new File(carpeta, "origen.jpg");
        Bitmap imagen = Bitmap.createBitmap(ancho, alto, Bitmap.Config.RGB_565);
        try (OutputStream salida = new FileOutputStream(archivo)) {
            imagen.compress(Bitmap.CompressFormat.JPEG, 90, salida);
        }
        imagen.recycle();
        ExifInterface exif = new ExifInterface(archivo.getAbsolutePath());
        exif.setAttribute(ExifInterface.TAG_ORIENTATION, String.valueOf(orientacion));
        exif.saveAttributes();
        return archivo;
    }

    private BitmapFactory.Options leerLimites(File archivo) {
        BitmapFactory.Options limites = new BitmapFactory.Options();
        limites.inJustDecodeBounds = true;
        BitmapFactory.decodeFile(archivo.getAbsolutePath(), limites);
        return limites;
    }
}

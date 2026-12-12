package com.ecobogotamovil;

import android.location.Address;
import android.location.Geocoder;
import android.os.Build;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;

import java.util.List;
import java.util.Locale;

/**
 * Geocodificación inversa con el Geocoder del sistema Android (lat/lng -> dirección).
 * No usa el servicio web de Google Geocoding ni claves: el sistema resuelve la dirección
 * con su propio proveedor (normalmente necesita internet). Si no hay resultado, devuelve null.
 */
public class GeocodificadorModule extends ReactContextBaseJavaModule {

    private final ReactApplicationContext contexto;

    public GeocodificadorModule(ReactApplicationContext contexto) {
        super(contexto);
        this.contexto = contexto;
    }

    @NonNull
    @Override
    public String getName() {
        return "Geocodificador";
    }

    @ReactMethod
    public void direccionDe(double latitud, double longitud, Promise promesa) {
        if (!Geocoder.isPresent()) {
            promesa.resolve(null);
            return;
        }
        Geocoder geocoder = new Geocoder(contexto, Locale.forLanguageTag("es-CO"));
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                geocoder.getFromLocation(latitud, longitud, 1, new Geocoder.GeocodeListener() {
                    @Override
                    public void onGeocode(@NonNull List<Address> direcciones) {
                        promesa.resolve(primera(direcciones));
                    }

                    @Override
                    public void onError(@Nullable String mensaje) {
                        promesa.resolve(null);
                    }
                });
            } else {
                // En versiones anteriores la consulta bloquea: se hace fuera del hilo principal.
                new Thread(() -> {
                    try {
                        promesa.resolve(primera(consultarSincrono(geocoder, latitud, longitud)));
                    } catch (Exception e) {
                        promesa.resolve(null);
                    }
                }).start();
            }
        } catch (Exception e) {
            // Sin red, coordenadas inválidas o servicio no disponible: la app usa su texto de respaldo.
            promesa.resolve(null);
        }
    }

    @SuppressWarnings("deprecation")
    private static List<Address> consultarSincrono(Geocoder geocoder, double latitud, double longitud)
            throws java.io.IOException {
        return geocoder.getFromLocation(latitud, longitud, 1);
    }

    @Nullable
    private static WritableMap primera(@Nullable List<Address> direcciones) {
        if (direcciones == null || direcciones.isEmpty() || direcciones.get(0) == null) {
            return null;
        }
        return aMapa(direcciones.get(0));
    }

    private static WritableMap aMapa(Address direccion) {
        WritableMap mapa = Arguments.createMap();
        mapa.putString("lineaCompleta",
                direccion.getMaxAddressLineIndex() >= 0 ? direccion.getAddressLine(0) : null);
        mapa.putString("via", direccion.getThoroughfare());
        mapa.putString("numero", direccion.getSubThoroughfare());
        mapa.putString("barrio", direccion.getSubLocality());
        mapa.putString("ciudad", direccion.getLocality());
        mapa.putString("departamento", direccion.getAdminArea());
        mapa.putString("lugar", direccion.getFeatureName());
        return mapa;
    }
}

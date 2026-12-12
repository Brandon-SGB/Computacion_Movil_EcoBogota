package com.ecobogotamovil;

import android.app.Application;

import com.facebook.react.PackageList;
import com.facebook.react.ReactApplication;
import com.facebook.react.ReactHost;
import com.facebook.react.ReactNativeApplicationEntryPoint;
import com.facebook.react.ReactPackage;
import com.facebook.react.common.build.ReactBuildConfig;
import com.facebook.react.defaults.DefaultReactHost;

import java.util.Collections;
import java.util.List;

import kotlin.Unit;

public class MainApplication extends Application implements ReactApplication {

    private ReactHost reactHost;

    // Crea el ReactHost una sola vez. Java no usa los valores por defecto de Kotlin,
    // así que se pasan explícitamente los mismos que usa la plantilla de React Native.
    @Override
    public synchronized ReactHost getReactHost() {
        if (reactHost == null) {
            List<ReactPackage> paquetes = new PackageList(this).getPackages();
            // Módulo propio: geocodificación inversa con el Geocoder de Android.
            paquetes.add(new GeocodificadorPackage());
            reactHost = DefaultReactHost.getDefaultReactHost(
                    getApplicationContext(),
                    paquetes,
                    "index",
                    "index.android.bundle",
                    null,
                    null,
                    ReactBuildConfig.DEBUG,
                    Collections.emptyList(),
                    MainApplication::relanzar,
                    null);
        }
        return reactHost;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        ReactNativeApplicationEntryPoint.loadReactNative(this);
    }

    // Igual que el comportamiento por defecto ({ throw it }): el error no se oculta.
    private static Unit relanzar(Exception error) {
        if (error instanceof RuntimeException) {
            throw (RuntimeException) error;
        }
        throw new RuntimeException(error);
    }
}

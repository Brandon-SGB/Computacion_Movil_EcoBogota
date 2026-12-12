package com.ecobogotamovil;

import androidx.annotation.NonNull;

import com.facebook.react.ReactPackage;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.uimanager.ViewManager;

import java.util.Collections;
import java.util.List;

// Registra el módulo nativo de geocodificación inversa (ver GeocodificadorModule).
public class GeocodificadorPackage implements ReactPackage {

    @NonNull
    @Override
    public List<NativeModule> createNativeModules(@NonNull ReactApplicationContext contexto) {
        return Collections.singletonList(new GeocodificadorModule(contexto));
    }

    // Tipo sin parámetros, igual que los paquetes Java de React Native (Kotlin declara ViewManager<in Nothing, in Nothing>).
    @SuppressWarnings("rawtypes")
    @NonNull
    @Override
    public List<ViewManager> createViewManagers(@NonNull ReactApplicationContext contexto) {
        return Collections.emptyList();
    }
}

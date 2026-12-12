package com.ecobogotamovil;

import com.facebook.react.ReactActivity;
import com.facebook.react.ReactActivityDelegate;
import com.facebook.react.defaults.DefaultReactActivityDelegate;

public class MainActivity extends ReactActivity {

    // Nombre del componente principal registrado desde JavaScript (index.js).
    @Override
    protected String getMainComponentName() {
        return "EcoBogotaMovil";
    }

    // Delegado por defecto de React Native (nueva arquitectura).
    @Override
    protected ReactActivityDelegate createReactActivityDelegate() {
        return new DefaultReactActivityDelegate(this, getMainComponentName());
    }
}

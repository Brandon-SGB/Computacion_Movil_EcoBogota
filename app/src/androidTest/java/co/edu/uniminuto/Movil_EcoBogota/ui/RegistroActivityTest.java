package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.content.Context;

import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;

import org.junit.Test;
import org.junit.runner.RunWith;

import co.edu.uniminuto.Movil_EcoBogota.R;

import static androidx.test.espresso.Espresso.closeSoftKeyboard;
import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.action.ViewActions.replaceText;
import static androidx.test.espresso.action.ViewActions.scrollTo;
import static androidx.test.espresso.assertion.ViewAssertions.matches;
import static androidx.test.espresso.matcher.ViewMatchers.hasErrorText;
import static androidx.test.espresso.matcher.ViewMatchers.withId;

//Prueba en el dispositivo: validaciones de la pantalla de registro (HU-01)
@RunWith(AndroidJUnit4.class)
public class RegistroActivityTest {

    private final Context context = InstrumentationRegistry.getInstrumentation().getTargetContext();

    @Test
    public void camposVacios_muestraTodosLosCamposObligatorios() {
        try (ActivityScenario<RegistroActivity> ignored = ActivityScenario.launch(RegistroActivity.class)) {
            onView(withId(R.id.btnCrearCuenta)).perform(scrollTo(), click());
            onView(withId(R.id.etNombres)).perform(scrollTo())
                    .check(matches(hasErrorText(context.getString(R.string.error_nombres_obligatorios))));
            onView(withId(R.id.etApellidos)).perform(scrollTo())
                    .check(matches(hasErrorText(context.getString(R.string.error_apellidos_obligatorios))));
            onView(withId(R.id.etCorreoRegistro)).perform(scrollTo())
                    .check(matches(hasErrorText(context.getString(R.string.error_correo_obligatorio))));
            onView(withId(R.id.etContrasenaRegistro)).perform(scrollTo())
                    .check(matches(hasErrorText(context.getString(R.string.error_contrasena_obligatoria))));
            onView(withId(R.id.etConfirmarContrasena)).perform(scrollTo())
                    .check(matches(hasErrorText(context.getString(R.string.error_confirmacion_obligatoria))));
        }
    }

    @Test
    public void contrasenaCortaYConfirmacionDiferente_muestraErrores() {
        try (ActivityScenario<RegistroActivity> ignored = ActivityScenario.launch(RegistroActivity.class)) {
            onView(withId(R.id.etNombres)).perform(replaceText("Ana"));
            onView(withId(R.id.etApellidos)).perform(replaceText("Pérez"));
            onView(withId(R.id.etCorreoRegistro)).perform(replaceText("ana@dominio.co"));
            onView(withId(R.id.etContrasenaRegistro)).perform(replaceText("corta"));
            onView(withId(R.id.etConfirmarContrasena)).perform(replaceText("otra"));
            closeSoftKeyboard();
            onView(withId(R.id.btnCrearCuenta)).perform(scrollTo(), click());
            onView(withId(R.id.etContrasenaRegistro)).perform(scrollTo())
                    .check(matches(hasErrorText(context.getString(R.string.error_contrasena_minima))));
            onView(withId(R.id.etConfirmarContrasena)).perform(scrollTo())
                    .check(matches(hasErrorText(context.getString(R.string.error_confirmacion_diferente))));
        }
    }
}

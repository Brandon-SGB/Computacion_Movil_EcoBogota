package co.edu.uniminuto.Movil_EcoBogota.ui;

import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import androidx.test.platform.app.InstrumentationRegistry;

import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

import co.edu.uniminuto.Movil_EcoBogota.MainActivity;
import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.session.SessionManager;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.assertion.ViewAssertions.matches;
import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withId;

//Prueba en el dispositivo: cada pestaña de la navegación inferior carga su pantalla.
//MainActivity exige sesión, así que se guarda una sesión de prueba (no es un token válido del backend)
@RunWith(AndroidJUnit4.class)
public class NavegacionInferiorTest {

    private final SessionManager sesion = SessionManager.getInstance(
            InstrumentationRegistry.getInstrumentation().getTargetContext());

    @Before
    public void crearSesionDePrueba() {
        sesion.guardarSesion("token-de-prueba", SessionManager.ROL_CIUDADANO, "Prueba", "prueba@ecobogota.co", null);
    }

    @After
    public void cerrarSesionDePrueba() {
        sesion.invalidarSesion();
        sesion.limpiarAvisoSesion();
    }

    @Test
    public void pestanaReportes_cargaPantallaYEstado() {
        try (ActivityScenario<MainActivity> ignored = ActivityScenario.launch(MainActivity.class)) {
            onView(withId(R.id.nav_reportes)).perform(click());
            onView(withId(R.id.tvTituloReportes)).check(matches(isDisplayed()));
        }
    }

    @Test
    public void pestanaSolicitudes_cargaPantallaYEstado() {
        try (ActivityScenario<MainActivity> ignored = ActivityScenario.launch(MainActivity.class)) {
            onView(withId(R.id.nav_solicitudes)).perform(click());
            onView(withId(R.id.tvTituloSolicitudes)).check(matches(isDisplayed()));
        }
    }

    @Test
    public void pestanaPuntos_cargaPantallaYEstado() {
        try (ActivityScenario<MainActivity> ignored = ActivityScenario.launch(MainActivity.class)) {
            onView(withId(R.id.nav_puntos)).perform(click());
            onView(withId(R.id.tvTituloPuntos)).check(matches(isDisplayed()));
        }
    }
}

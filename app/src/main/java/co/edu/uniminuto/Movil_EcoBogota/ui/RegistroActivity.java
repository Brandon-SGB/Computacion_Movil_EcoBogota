package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.lifecycle.ViewModelProvider;

import co.edu.uniminuto.Movil_EcoBogota.R;

//Pantalla de registro de ciudadanos (HU-01)
public class RegistroActivity extends AppCompatActivity {

    //Vistas
    private EditText etNombres;
    private EditText etApellidos;
    private EditText etCorreoRegistro;
    private EditText etContrasenaRegistro;
    private EditText etConfirmarContrasena;
    private Button btnCrearCuenta;
    private Button btnYaTengoCuenta;
    private ProgressBar pbRegistro;
    private TextView tvEstadoRegistro;

    //ViewModel de la pantalla
    private RegistroViewModel viewModel;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_registro);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.registro), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });
        initObjects();
        observarViewModel();
        btnCrearCuenta.setOnClickListener(this::crearCuenta);
        btnYaTengoCuenta.setOnClickListener(this::volverAlLogin);
    }

    //Método para enlazar los objetos de la vista con la parte lógica
    private void initObjects() {
        etNombres = findViewById(R.id.etNombres);
        etApellidos = findViewById(R.id.etApellidos);
        etCorreoRegistro = findViewById(R.id.etCorreoRegistro);
        etContrasenaRegistro = findViewById(R.id.etContrasenaRegistro);
        etConfirmarContrasena = findViewById(R.id.etConfirmarContrasena);
        btnCrearCuenta = findViewById(R.id.btnCrearCuenta);
        btnYaTengoCuenta = findViewById(R.id.btnYaTengoCuenta);
        pbRegistro = findViewById(R.id.pbRegistro);
        tvEstadoRegistro = findViewById(R.id.tvEstadoRegistro);
        viewModel = new ViewModelProvider(this).get(RegistroViewModel.class);
    }

    //Método para observar el estado, el mensaje y los errores de los campos
    private void observarViewModel() {
        viewModel.getMensaje().observe(this, tvEstadoRegistro::setText);
        viewModel.getEstado().observe(this, this::mostrarEstado);
        viewModel.getErrorNombres().observe(this, etNombres::setError);
        viewModel.getErrorApellidos().observe(this, etApellidos::setError);
        viewModel.getErrorCorreo().observe(this, etCorreoRegistro::setError);
        viewModel.getErrorContrasena().observe(this, etContrasenaRegistro::setError);
        viewModel.getErrorConfirmacion().observe(this, etConfirmarContrasena::setError);
        viewModel.getCorreoRegistrado().observe(this, this::volverConCorreo);
    }

    //Cuenta creada: vuelve al login con el correo precargado
    private void volverConCorreo(String correo) {
        if (correo == null) {
            return;
        }
        Toast.makeText(this, R.string.registro_exitoso, Toast.LENGTH_LONG).show();
        Intent intent = new Intent(this, LoginActivity.class);
        intent.putExtra(LoginActivity.EXTRA_CORREO, correo);
        intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        startActivity(intent);
        finish();
    }

    //Método para mostrar las vistas según el estado
    private void mostrarEstado(EstadoUi estado) {
        boolean cargando = estado == EstadoUi.CARGANDO;
        pbRegistro.setVisibility(cargando ? View.VISIBLE : View.GONE);
        btnCrearCuenta.setEnabled(!cargando);
        tvEstadoRegistro.setVisibility(cargando ? View.GONE : View.VISIBLE);
    }

    //Método del botón Crear cuenta; las contraseñas solo se pasan a la validación, no se guardan
    private void crearCuenta(View view) {
        viewModel.registrar(
                etNombres.getText().toString(),
                etApellidos.getText().toString(),
                etCorreoRegistro.getText().toString(),
                etContrasenaRegistro.getText().toString(),
                etConfirmarContrasena.getText().toString());
    }

    //Método del enlace Ya tengo cuenta: vuelve al inicio de sesión que abrió esta pantalla
    private void volverAlLogin(View view) {
        finish();
    }
}

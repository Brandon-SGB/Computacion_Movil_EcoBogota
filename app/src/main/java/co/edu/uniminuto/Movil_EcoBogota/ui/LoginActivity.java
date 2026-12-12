package co.edu.uniminuto.Movil_EcoBogota.ui;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ProgressBar;
import android.widget.TextView;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.lifecycle.ViewModelProvider;

import co.edu.uniminuto.Movil_EcoBogota.MainActivity;
import co.edu.uniminuto.Movil_EcoBogota.R;
import co.edu.uniminuto.Movil_EcoBogota.data.session.SessionManager;

//Pantalla de inicio de sesión (HU-02)
public class LoginActivity extends AppCompatActivity {

    //Extra con el correo recién registrado
    public static final String EXTRA_CORREO = "correo_registrado";

    //Vistas
    private EditText etCorreo;
    private EditText etContrasena;
    private Button btnIngresar;
    private Button btnIrRegistro;
    private ProgressBar pbLogin;
    private TextView tvEstadoLogin;

    //ViewModel de la pantalla
    private LoginViewModel viewModel;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_login);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.login), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });
        initObjects();
        observarViewModel();
        precargarCorreo(getIntent());
        btnIngresar.setOnClickListener(this::ingresar);
        btnIrRegistro.setOnClickListener(this::irARegistro);
    }

    //Método del enlace Crear cuenta: abre el registro; al volver se regresa a esta pantalla
    private void irARegistro(View view) {
        startActivity(new Intent(this, RegistroActivity.class));
    }

    //Ingreso correcto: abre la pantalla principal con la pila limpia
    private void abrirPrincipal(Boolean ingresado) {
        if (!Boolean.TRUE.equals(ingresado)) {
            return;
        }
        SessionManager.getInstance(this).limpiarAvisoSesion();
        Intent intent = new Intent(this, MainActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        startActivity(intent);
    }

    //El registro devuelve el correo creado para precargarlo
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        precargarCorreo(intent);
    }

    private void precargarCorreo(Intent intent) {
        String correo = intent == null ? null : intent.getStringExtra(EXTRA_CORREO);
        if (correo != null) {
            etCorreo.setText(correo);
            etContrasena.requestFocus();
        }
    }

    //Método para enlazar los objetos de la vista con la parte lógica
    private void initObjects() {
        etCorreo = findViewById(R.id.etCorreo);
        etContrasena = findViewById(R.id.etContrasena);
        btnIngresar = findViewById(R.id.btnIngresar);
        btnIrRegistro = findViewById(R.id.btnIrRegistro);
        pbLogin = findViewById(R.id.pbLogin);
        tvEstadoLogin = findViewById(R.id.tvEstadoLogin);
        viewModel = new ViewModelProvider(this).get(LoginViewModel.class);
    }

    //Método para observar el estado, el mensaje y los errores de los campos
    private void observarViewModel() {
        viewModel.getMensaje().observe(this, tvEstadoLogin::setText);
        viewModel.getEstado().observe(this, this::mostrarEstado);
        viewModel.getErrorCorreo().observe(this, etCorreo::setError);
        viewModel.getErrorContrasena().observe(this, etContrasena::setError);
        viewModel.getIngresado().observe(this, this::abrirPrincipal);
    }

    //Método para mostrar las vistas según el estado
    private void mostrarEstado(EstadoUi estado) {
        boolean cargando = estado == EstadoUi.CARGANDO;
        pbLogin.setVisibility(cargando ? View.VISIBLE : View.GONE);
        btnIngresar.setEnabled(!cargando);
        tvEstadoLogin.setVisibility(cargando ? View.GONE : View.VISIBLE);
    }

    //Método del botón Ingresar; la contraseña solo se pasa a la validación, no se guarda
    private void ingresar(View view) {
        viewModel.ingresar(etCorreo.getText().toString(), etContrasena.getText().toString());
    }
}

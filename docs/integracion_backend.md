# Integración de la app con el backend EcoBogotá

Rama: `feature/P7-integracion-backend` (creada desde `feature/P6-backend-sqlite`).

## Contrato usado (rutas del backend sin cambios)

| Uso en la app | Método y ruta | Rol |
|---|---|---|
| Iniciar sesión | `POST auth/login` `{correo, password}` → `{token, tipo}` | público |
| Rol tras el login | `GET conuse/correo/{correo}` (200 = ADMIN, 403 = CIUDADANO) | token nuevo |
| Registro | `POST auth/registro` (ruta nueva propuesta, cambio 2) | público |
| Listar reportes | `GET Api/Reporte` (ciudadano: los suyos; admin: todos) | ADMIN, CIUDADANO |
| Detalle de reporte | `GET Api/{id}` | dueño o ADMIN |
| Crear reporte | `POST Api` `{titulo, descripcion, ubicacion, latitud, longitud, tiposProblema:{id}}` | ADMIN, CIUDADANO |
| Editar / cambiar estado | `PUT Api/{id}` con el reporte completo | ADMIN (cambio 4 para el dueño) |
| Eliminar reporte | `DELETE Api/{id}` (borrado lógico) | ADMIN (cambio 4 para el dueño) |
| Foto del reporte | `POST Api/{id}/foto` multipart (ruta nueva propuesta, cambio 5) | dueño |
| Listar solicitudes | `GET api/solicitudesrecoleccion` | ADMIN, CIUDADANO |
| Detalle de solicitud | `GET api/{id}` | dueño o ADMIN |
| Crear solicitud | `POST api` `{cantidad, unidad, direccion, observaciones, residuo:{id}}` | ADMIN, CIUDADANO |
| Editar / cambiar estado | `PUT api/{id}` con la solicitud completa | ADMIN (cambio 4 para el dueño) |
| Eliminar solicitud | `DELETE api/{id}` | ADMIN (cambio 4 para el dueño) |
| Residuos | `GET conres/residuo` | ADMIN, CIUDADANO |
| Tipos de problema | `GET concat/tiposproblema` (cambio 3) o lista local | ADMIN, CIUDADANO |
| Puntos de reciclaje | `GET conpre/puntosreciclaje` | ADMIN, CIUDADANO |

La URL base sale de `local.properties` (`API_BASE_URL=http://<IP>:8080/`, con "/" final). Los cambios propuestos al backend están en `docs/backend/cambios_minimos_backend.md`.

## Archivos principales

- `data/remote/ApiService.java` y `data/remote/dto/*`: endpoints y cuerpos del contrato real.
- `data/repository/AuthRepository`, `ReporteRepository`, `SolicitudRepository`, `CatalogoRepository`: Retrofit con `enqueue`, SQLite en un hilo aparte y política de caché (`PoliticaCache`).
- `data/repository/Mapeo.java`: conversión backend ↔ app (rol, título, ubicación, activos), probada en `MapeoTest`.
- `ui/ListadoViewModel<T>`, `ui/GestionViewModel<T>`, `ui/DetalleViewModel<T>`: base de listados, administración y detalle.
- Pantallas nuevas: `DetalleReporteFragment`, `DetalleSolicitudFragment` (con Editar y Eliminar en PENDIENTE). `NuevoReporteFragment` y `NuevaSolicitudFragment` sirven para crear y editar.

## Cumplimiento R1 a R4

| Req. | Estado | Cómo se cumple | Archivos |
|---|---|---|---|
| R1. API propia con 2 CRUD completos | Cumple para el ADMIN; para el ciudadano falta el cambio 4 del backend (editar y eliminar lo suyo) | Reportes y solicitudes: crear (POST), listar y detalle (GET), editar y cambiar estado (PUT), eliminar (DELETE) | `ApiService`, `ReporteRepository`, `SolicitudRepository`, `Reportes/Solicitudes/Detalle*/Nuevo*/Gestion*Fragment` |
| R2. Login con contraseña hasheada y registro real | Login cumple (BCrypt + JWT en el backend). Registro listo en la app; depende del cambio 2 (`POST /auth/registro`) | Login real, token y rol cifrados en `SessionManager`; registro con validaciones y 409 por correo duplicado | `AuthRepository`, `LoginViewModel`, `RegistroViewModel`, `SessionManager` |
| R3. SQLite en la app | Cumple | `ManagerDB` + DAO: los listados, detalles y catálogos se guardan al llegar de la API; sin conexión se muestran con aviso; al cerrar sesión o con 401 se borra la caché privada y las fotos | `ManagerDB`, `*DAO`, `RepositorioBase`, `PoliticaCache`, `SessionManager.invalidarSesion` |
| R4. Cámara y GPS ligados al problema | Cumple en la app. La foto se guarda como evidencia en el teléfono y se muestra en el detalle; sube al servidor cuando exista el cambio 5 | Cámara/galería → compresión 1600 px JPEG 80 → evidencia del reporte. GPS → latitud/longitud del reporte, texto de ubicación de la solicitud y distancia a los puntos de reciclaje | `FotoReporte`, `NuevoReporteViewModel`, `FormularioViewModel`, `PuntosViewModel`, `DetalleReporteFragment` |

## Limitaciones conocidas

- El backend no guarda coordenadas en la solicitud: si solo hay GPS, la dirección se envía como `GPS lat, lon`.
- La caché se separa por el correo de la sesión porque el login no devuelve el id del ciudadano.
- Las pruebas instrumentadas que abren `MainActivity` guardan una sesión falsa; si `API_BASE_URL` apunta a un backend encendido, el 401 de ese token puede devolver al login a mitad de la prueba.

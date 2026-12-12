# Cambios mínimos propuestos al backend (sin tocar rutas existentes)

La app ya está conectada a las rutas actuales del backend (`/auth/login`, `/Api`, `/api`, `/concat`, `/conres`, `/conpre`, `/conuse`). Ninguna ruta existente se renombra ni cambia de método. Lo que sigue son **agregados** para cerrar los huecos que el backend tiene hoy. La app ya está preparada para cada uno: mientras no existan, funciona con la alternativa indicada.

> Código de referencia, escrito contra el repositorio `ProyectoEcobogota2026-master` y **no compilado ni probado**. Revísalo y corre `./mvnw test` antes de subirlo.

| # | Hueco del backend | Qué hace la app hoy | Cambio mínimo propuesto | Necesario para |
|---|---|---|---|---|
| 1 | `LoginResponse` solo trae `token` y `tipo` (sin rol ni usuario) | Tras el login consulta `GET /conuse/correo/{correo}` con el token: 200 = ADMIN, 403 = CIUDADANO | Agregar `rol`, `nombre` y `usuarioId` a `LoginResponse` | Opcional (evita una petición) |
| 2 | No hay registro público (`POST /conuse` es solo ADMIN) | Llama `POST /auth/registro`; si responde 401/403/404 muestra "registro no habilitado" | Nuevo `POST /auth/registro` público que crea un CIUDADANO con BCrypt | **R2** |
| 3 | No hay endpoint de tipos de problema (y `POST /Api` exige `tiposProblema`) | Intenta `GET /concat/tiposproblema`; si falla usa la lista local `res/values/catalogos.xml` (id 1 a 6) | Nuevo `GET /concat/tiposproblema` + datos iniciales en `tipos_problema` | **R1** (crear reportes) |
| 4 | `PUT` y `DELETE` de `/Api/{id}` y `/api/{id}` son solo ADMIN | Muestra Editar y Eliminar en PENDIENTE; el ciudadano recibe 403 ("sin permisos") | Permitir al dueño editar y eliminar mientras el registro está PENDIENTE | **R1** (CRUD completo del ciudadano) |
| 5 | No hay subida de foto (solo `imagenUrl` de texto, máx. 255) | Comprime la foto, la guarda como evidencia en el teléfono y prueba `POST /Api/{id}/foto` | Nuevo `POST /Api/{id}/foto` (multipart) y `GET /Api/{id}/foto` | R4 (la foto llega al servidor) |
| 6 | No hay PATCH de estado | Usa `PUT /Api/{id}` y `PUT /api/{id}` con el registro completo y el estado nuevo | Ninguno | — |

Estados que usa la app (los que validan los servicios): reportes `PENDIENTE → EN_PROCESO | CANCELADO`, `EN_PROCESO → RESUELTO | CANCELADO`; solicitudes `PENDIENTE → EN_PROCESO | CANCELADO`, `EN_PROCESO → COMPLETADA | CANCELADO`.

---

## 1. Rol en la respuesta del login (opcional)

`dto/LoginResponse.java`: agregar campos y un constructor nuevo (se conserva el actual).

```java
private String rol;
private String nombre;
private Long usuarioId;

public LoginResponse(String token, String rol, String nombre, Long usuarioId) {
    this.token = token;
    this.rol = rol;
    this.nombre = nombre;
    this.usuarioId = usuarioId;
}
// getters getRol(), getNombre(), getUsuarioId()
```

`Controller/AuthController.java`, dentro de `login(...)` después de autenticar (inyectar `UsuarioServiceI usuarioService` por constructor):

```java
Usuario usuario = usuarioService.findByCorreo(request.getCorreo());
String rol = usuario.getRole() != null ? usuario.getRole().getNombre() : null;
return ResponseEntity.ok(new LoginResponse(token, rol, usuario.getNombre(), usuario.getId()));
```

## 2. Registro público de ciudadanos: `POST /auth/registro`

`dto/RegistroRequest.java` (nuevo):

```java
public class RegistroRequest {
    @NotBlank private String nombre;
    @NotBlank private String apellido;
    @NotBlank @Email private String correo;
    @NotBlank @Size(min = 8) private String contrasena;
    // getters y setters
}
```

`Controller/AuthController.java` (nuevo método; inyectar `UsuarioServiceI usuarioService` y `EntityManager entityManager` con `@PersistenceContext`):

```java
@PostMapping("/registro")
@Transactional
public ResponseEntity<UsuarioResponse> registrar(@Valid @RequestBody RegistroRequest request) {
    Role ciudadano = entityManager
            .createQuery("SELECT r FROM Role r WHERE UPPER(r.nombre) = 'CIUDADANO' AND r.activo = 1", Role.class)
            .getResultStream().findFirst()
            .orElseThrow(() -> new BusinessException("No existe el rol CIUDADANO"));
    Usuario usuario = new Usuario();
    usuario.setNombre(request.getNombre().trim());
    usuario.setApellido(request.getApellido().trim());
    usuario.setCorreo(request.getCorreo().trim());
    usuario.setContrasena(request.getContrasena());   // usuarioService.add aplica BCrypt y responde 409 si el correo existe
    usuario.setRole(ciudadano);                       // siempre CIUDADANO, nunca el rol que envíe el cliente
    usuario.setActivo((byte) 1);
    usuario.setFechaRegistro(new Timestamp(System.currentTimeMillis()));
    Usuario creado = usuarioService.add(usuario);
    return ResponseEntity.status(HttpStatus.CREATED).body(UsuarioResponse.desdeEntidad(creado));
}
```

`config/SecurityConfig.java`, junto al permitAll de `/auth/login`:

```java
.requestMatchers(HttpMethod.POST, "/auth/login", "/auth/registro")
.permitAll()
```

## 3. Tipos de problema: `GET /concat/tiposproblema`

`/concat/**` ya está permitido en GET para ADMIN y CIUDADANO, así que no hay que tocar `SecurityConfig`.

`Controller/CategoriasResiduoController.java` (nuevo método; inyectar `EntityManager`):

```java
@GetMapping("tiposproblema")
public ResponseEntity<List<Map<String, Object>>> listarTiposProblema() {
    List<TiposProblema> tipos = entityManager
            .createQuery("SELECT t FROM TiposProblema t WHERE t.activo = 1 ORDER BY t.nombre", TiposProblema.class)
            .getResultList();
    return ResponseEntity.ok(tipos.stream()
            .map(t -> Map.<String, Object>of("id", t.getId(), "activo", t.getActivo(), "nombre", t.getNombre()))
            .toList());
}
```

Datos iniciales (MySQL). Los id deben coincidir con `app/src/main/res/values/catalogos.xml` si el endpoint aún no existe:

```sql
INSERT IGNORE INTO tipos_problema (id, activo, nombre, descripcion) VALUES
 (1, 1, 'Basura en vía pública', NULL),
 (2, 1, 'Escombros', NULL),
 (3, 1, 'Contaminación de agua', NULL),
 (4, 1, 'Quema', NULL),
 (5, 1, 'Árbol caído', NULL),
 (6, 1, 'Otro', NULL);
```

## 4. El ciudadano edita y elimina lo suyo en PENDIENTE

`config/SecurityConfig.java`: **antes** de los bloques `"/Api", "/Api/**"` y `"/api", "/api/**"` con `hasRole("ADMIN")`:

```java
.requestMatchers(HttpMethod.PUT, "/Api/{id:[0-9]+}", "/api/{id:[0-9]+}")
.hasAnyRole("ADMIN", "CIUDADANO")
.requestMatchers(HttpMethod.DELETE, "/Api/{id:[0-9]+}", "/api/{id:[0-9]+}")
.hasAnyRole("ADMIN", "CIUDADANO")
```

`Controller/ReporteController.java`, en `actualizarReporte` y `eliminarReporte`, reemplazar `usuarioAutenticadoService.validarAdministrador();` por:

```java
Reporte existente = reporteService.buscarPorId(id);
if (!usuarioAutenticadoService.esAdministrador()) {
    usuarioAutenticadoService.validarPropietario(obtenerPropietario(existente));
    if (!"PENDIENTE".equals(existente.getEstado())) {
        throw new ConflictException("Solo se puede modificar un reporte PENDIENTE");
    }
    reporte.setEstado("PENDIENTE");   // en actualizarReporte: el ciudadano no cambia el estado
}
```

Lo mismo en `SolicitudesRecoleccionController` (`actualizarSolicitud` y `eliminarSolicitud`) con la solicitud y su propietario.

## 5. Foto del reporte: `POST /Api/{id}/foto` y `GET /Api/{id}/foto`

`application.properties`:

```properties
spring.servlet.multipart.max-file-size=5MB
spring.servlet.multipart.max-request-size=6MB
ecobogota.uploads=uploads
```

`config/SecurityConfig.java`, antes del bloque de administración de reportes:

```java
.requestMatchers(HttpMethod.POST, "/Api/{id:[0-9]+}/foto").hasAnyRole("ADMIN", "CIUDADANO")
.requestMatchers(HttpMethod.GET, "/Api/{id:[0-9]+}/foto").hasAnyRole("ADMIN", "CIUDADANO")
```

`Controller/ReporteController.java` (nuevos métodos):

```java
@Value("${ecobogota.uploads:uploads}")
private String carpetaUploads;

@PostMapping(value = "/{id}/foto", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
public ResponseEntity<ReporteResponse> subirFoto(@PathVariable Long id, @RequestPart("foto") MultipartFile foto)
        throws IOException {
    Reporte reporte = reporteService.buscarPorId(id);
    usuarioAutenticadoService.validarPropietario(obtenerPropietario(reporte));
    String tipo = foto.getContentType();
    if (!"image/jpeg".equals(tipo) && !"image/png".equals(tipo)) {
        throw new BusinessException("La foto debe ser JPEG o PNG");
    }
    Path carpeta = Paths.get(carpetaUploads).toAbsolutePath();
    Files.createDirectories(carpeta);
    String nombre = UUID.randomUUID() + ("image/png".equals(tipo) ? ".png" : ".jpg");
    Files.copy(foto.getInputStream(), carpeta.resolve(nombre), StandardCopyOption.REPLACE_EXISTING);
    reporte.setImagenUrl("Api/" + id + "/foto?f=" + nombre);   // relativa a la URL base; la app la descarga con su token
    return ResponseEntity.ok(ReporteResponse.desdeEntidad(reporteService.actualizarReporte(reporte)));
}

@GetMapping("/{id}/foto")
public ResponseEntity<Resource> verFoto(@PathVariable Long id) throws IOException {
    Reporte reporte = reporteService.buscarPorId(id);
    usuarioAutenticadoService.validarPropietario(obtenerPropietario(reporte));
    if (reporte.getImagenUrl() == null || !reporte.getImagenUrl().contains("?f=")) {
        throw new ResourceNotFoundException("El reporte no tiene foto");
    }
    String nombre = reporte.getImagenUrl().substring(reporte.getImagenUrl().indexOf("?f=") + 3);
    Path archivo = Paths.get(carpetaUploads).toAbsolutePath().resolve(nombre).normalize();
    Resource recurso = new UrlResource(archivo.toUri());
    if (!recurso.exists()) {
        throw new ResourceNotFoundException("El reporte no tiene foto");
    }
    MediaType tipo = nombre.endsWith(".png") ? MediaType.IMAGE_PNG : MediaType.IMAGE_JPEG;
    return ResponseEntity.ok().contentType(tipo).body(recurso);
}
```

Agregar `uploads/` al `.gitignore` del backend.

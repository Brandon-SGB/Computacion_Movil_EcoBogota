# Guía de sustentación – Frontend móvil EcoBogotá

## 1. ¿Qué construimos?

Una nueva interfaz móvil en **React Native + TypeScript** (carpeta `frontend-mobile/`) que consume el mismo backend **Spring Boot** que la app Android original en **Java**. La app Java (carpeta `app/`) no se tocó: ambas conviven y la Java sirvió como referencia funcional.

```text
App Java (Activities, ViewModel, Retrofit, SQLite) ─┐
                                                    ├──► API REST Spring Boot (JWT) ──► MySQL (XAMPP)
Frontend React Native (TypeScript, Axios, SQLite) ──┘
```

## 2. Conceptos básicos

- **React Native**: framework para crear apps móviles con JavaScript/TypeScript. Los componentes (`View`, `Text`, `Image`) se convierten en vistas nativas de Android, no en una página web.
- **TypeScript**: JavaScript con tipos. Si llamamos una función con datos equivocados, el error aparece al compilar (`npx tsc`) y no en el teléfono.
- **Java vs React Native**: en Java cada pantalla es una Activity/Fragment con XML y un ViewModel con LiveData. En React Native cada pantalla es una función que devuelve componentes; el estado se maneja con `useState` y, al cambiar, la pantalla se vuelve a dibujar sola.
- **API REST**: el servidor expone rutas (`GET /conres/residuo`, `POST /Api`…) que reciben y devuelven JSON.
- **Axios**: librería para hacer peticiones HTTP. Equivale a Retrofit en la app Java.
- **JWT**: token firmado que entrega `POST /auth/login`. Se envía en cada petición como `Authorization: Bearer <token>` y el backend sabe quién es el usuario y su rol.
- **SQLite vs MySQL**: MySQL vive en el servidor y es la fuente oficial. SQLite es una base de datos dentro del teléfono que usamos como **caché**: guarda la última copia de cada lista para mostrarla sin conexión. **React Native nunca se conecta directo a MySQL**: todo pasa por la API.
- **Librería nativa**: paquete con código Java/Kotlin/C++ además de JavaScript (cámara, GPS, mapas, SQLite). Por eso, al agregarla, hay que volver a compilar el APK.

## 3. Estructura

```text
frontend-mobile/
├── App.tsx                    Punto de entrada: ProveedorSesion + Navegacion
├── src/
│   ├── configuracion/         api.ts (URL del backend) y mapa.ts (región de Bogotá)
│   ├── servicios/             clienteApi (Axios + token + errores), autenticación, ecoServicios (rutas REST),
│   │                          fotoServicio (cámara/galería), ubicacionServicio (GPS)
│   ├── almacenamiento/        almacenamientoSeguro (token cifrado) y cacheLocal (SQLite)
│   ├── contexto/              SesionContexto: quién está conectado y su rol
│   ├── navegacion/            Pantallas públicas y protegidas, y sus parámetros
│   ├── pantallas/             Login, registro, principal, residuos, puntos (lista/mapa), reportes, solicitudes,
│   │                          formularios, detalles, elegir ubicación, recompensas, recomendaciones, perfil
│   ├── componentes/           Botón, campo, tarjetas, lista con estados, selector, foto protegida, aviso sin conexión
│   ├── datos/                 Contenido local: tipos de problema, estados y transiciones, guía de residuos
│   ├── modelos/               Interfaces con los campos JSON del backend
│   ├── utilidades/            Validaciones, permisos, formato y el hook useConsulta
│   ├── estilos/               Paleta de colores y medidas
│   └── assets/                Logo oficial e imagen del banner
├── __tests__/                 Pruebas unitarias (Jest)
└── integracion/               Prueba contra el backend real (se ejecuta a mano)
```

## 4. Comunicación con Spring Boot

La URL vive solo en `src/configuracion/api.ts` (ahora `http://192.168.80.82:8080`, la IP del computador en el Wi-Fi, porque las pruebas se hacen en un celular físico). El cliente Axios añade el token automáticamente:

```typescript
api.interceptors.request.use(configuracion => {
  if (tokenActual) {
    configuracion.headers.Authorization = `Bearer ${tokenActual}`;
  }
  return configuracion;
});
```

Endpoints usados, **verificados en el código del backend** (`SecurityConfig` y controladores):

| Uso | Método y ruta | Quién |
|---|---|---|
| Iniciar sesión | `POST /auth/login` `{correo, password}` → `{token, tipo}` | Público |
| Registro | `POST /auth/registro` `{nombre, apellido, correo, contrasena}` | Público |
| Rol tras el login | `GET /conuse/correo/{correo}`: 200 = ADMIN, 403 = CIUDADANO | Autenticado |
| Residuos | `GET /conres/residuo` (con su categoría) | Ambos |
| Puntos de reciclaje | `GET /conpre/puntosreciclaje` | Ambos |
| Recompensas | `GET /conrec/recompensas` | Ambos |
| Reportes | `GET /Api/Reporte` (ciudadano: los suyos; admin: todos), `GET /Api/{id}` | Ambos |
| Crear reporte | `POST /Api` `{titulo, descripcion, ubicacion, latitud, longitud, tiposProblema:{id}}` | Ciudadano |
| Foto del reporte | `POST /Api/{id}/foto` (multipart, campo `foto`, JPEG/PNG ≤ 5 MB) y `GET /Api/{id}/foto` con token | Dueño o admin |
| Editar / cambiar estado | `PUT /Api/{id}` (el ciudadano no puede cambiar el estado) | Dueño en PENDIENTE o admin |
| Eliminar reporte | `DELETE /Api/{id}` (eliminación lógica, `activo = 0`) | Dueño en PENDIENTE o admin |
| Solicitudes | `GET /api/solicitudesrecoleccion`, `GET /api/{id}` | Ambos |
| Crear solicitud | `POST /api` `{cantidad, unidad, direccion, observaciones, residuo:{id}}` | Ciudadano |
| Editar / estado / eliminar | `PUT /api/{id}`, `DELETE /api/{id}` | Dueño en PENDIENTE o admin |

Ojo con las mayúsculas: `/Api` es para reportes y `/api` para solicitudes; son rutas distintas.

Hallazgos del backend que la app maneja:

- **No hay ruta para listar tipos de problema**: la app usa un catálogo local (`src/datos/tiposProblema.ts`) con los mismos id que inserta `datos_ejemplo.sql`.
- **Las listas incluyen registros eliminados** (`activo = 0`): `ecoServicios.ts` los filtra.
- **El administrador no puede crear reportes ni solicitudes** (el backend responde 400 "El usuario es obligatorio"), por eso el botón "Nuevo" solo aparece para el ciudadano.
- **El backend acepta cualquier estado válido** (incluso volver de COMPLETADA a PENDIENTE). La app aplica el orden de la app Java (ver sección 7).
- Los errores llegan como `{status, error, mensaje, ruta}`; la app muestra `mensaje` en 400, 404 y 409 (por ejemplo, "Solo se puede modificar un reporte en estado PENDIENTE").

## 5. Sesión y bloqueo de acceso

1. El usuario escribe correo y contraseña; se validan en el teléfono (`validarLogin`).
2. `iniciarSesion` llama `POST /auth/login` y luego averigua el rol.
3. Se guarda **solo** `{token, correo, rol}` cifrado con Keychain. **La contraseña nunca se guarda** ni se imprime el token.
4. `Navegacion.tsx` muestra las pantallas protegidas solo si hay sesión.
5. **Cerrar sesión** borra el token **y la caché SQLite de ese usuario**; las pantallas protegidas se desmontan y "atrás" ya no puede volver.
6. **401**: el interceptor cierra la sesión y el login muestra "Tu sesión expiró".
7. **403**: "Acceso denegado: no tienes permisos".
8. **Roles**: la interfaz muestra a cada rol sus acciones (el ciudadano edita lo suyo; el admin cambia estados), pero quien decide es el backend.

## 6. Pantallas

- **Apertura, login, registro**: igual que antes (validaciones, Mostrar/Ocultar, errores claros).
- **Principal**: saludo, banner animado, 6 servicios (todos activos), panel de gestión solo para ADMIN y barra inferior.
- **Clasificar residuos**: buscador que sugiere la caneca (blanca, verde, negra o punto especial) con reglas locales; si el residuo está en el catálogo del servidor, usa su categoría real. Debajo, la guía de colores de Bogotá y el catálogo del servidor.
- **Puntos de reciclaje**: selector **Lista / Mapa**. En el mapa, un marcador por punto; al tocarlo se ve dirección, horario y materiales.
- **Reportes**: lista con filtro por estado. El ciudadano tiene "Nuevo reporte". Tocar uno abre el **detalle**.
- **Formulario de reporte** (crear y editar): tipo de problema, título, descripción, dirección, **Usar mi GPS**, **Elegir en mapa**, **Tomar foto**, **Galería**, **Quitar foto**.
- **Elegir ubicación**: mapa donde se toca o se arrastra el marcador; botón "Ir a mi ubicación".
- **Detalle de reporte**: datos, foto (descargada con el token), mini mapa. Dueño en PENDIENTE: Editar / Eliminar. Admin: botones con los estados siguientes permitidos y Eliminar.
- **Solicitudes**: lista con filtro, formulario (crear y editar) y detalle con las mismas reglas.
- **Recompensas**: catálogo de `GET /conrec/recompensas` con puntos y disponibilidad.
- **Recomendaciones**: consejos locales filtrables por tema (separación, reducción, orgánicos, peligrosos...).
- **Agradecimiento**: solo se abre si el servidor confirmó la creación.

## 7. Estados y transiciones (gestión del administrador)

Estados reales del backend: reportes `PENDIENTE, EN_PROCESO, RESUELTO, CANCELADO`; solicitudes `PENDIENTE, EN_PROCESO, COMPLETADA, CANCELADO`.

```text
PENDIENTE ──► EN_PROCESO ──► RESUELTO (reporte) / COMPLETADA (solicitud)
    │              │
    └──────────────┴──► CANCELADO
```

`src/datos/estados.ts` (`siguientesEstadosReporte`, `siguientesEstadosSolicitud`) es la versión en TypeScript de `TransicionesEstado.java` de la app Java, adaptada a los nombres de estado del backend real. Para cambiar solo el estado, la app reenvía el registro completo con `PUT` (`reporteAPeticion`), porque el backend reemplaza todos los campos.

## 8. Cámara, galería y GPS

- **Cámara**: `react-native-image-picker` (`launchCamera`). Antes se pide el permiso `CAMERA` **solo al tocar "Tomar foto"** (`src/utilidades/permisos.ts`).
- **Galería**: `launchImageLibrary`, con el selector de fotos del sistema (no pide permiso). Solo JPEG o PNG.
- **Compresión**: máximo 1600 px y calidad 0,7, para no pasar del límite de 5 MB del backend.
- **Quitar foto**: descarta la foto elegida antes de enviar.
- **Subida**: primero `POST /Api` (crea el reporte), después `POST /Api/{id}/foto` con `multipart/form-data`. Si la foto falla, el reporte no se pierde y se avisa.
- **GPS**: `@react-native-community/geolocation`, pidiendo `ACCESS_FINE_LOCATION`/`COARSE` **solo al tocar el botón**. Errores claros si el GPS está apagado o tarda.
- **Rechazo del permiso**: se explica para qué sirve y qué alternativa hay (galería, escribir la dirección o elegir en el mapa). Si el usuario marcó "No volver a preguntar", se ofrece **Abrir ajustes**.

```typescript
const permiso = await pedirPermiso('camara');
if (permiso !== 'concedido') {
  explicarPermisoRechazado('camara', permiso, 'puedes elegir una foto de la galería o enviar el reporte sin foto.');
  return;
}
usarResultadoFoto(await tomarFoto());
```

## 9. Mapas (Google Maps)

- `react-native-maps` con `PROVIDER_GOOGLE` en Puntos de reciclaje, Elegir ubicación y Detalle de reporte.
- **La API key no está en el código.** Se escribe en `android/local.properties` (ignorado por git) y Gradle la pone en el manifiesto:

```groovy
// android/app/build.gradle
manifestPlaceholders = [MAPS_API_KEY: claveMapas]   // leída de local.properties
```

```xml
<!-- AndroidManifest.xml -->
<meta-data android:name="com.google.android.geo.API_KEY" android:value="${MAPS_API_KEY}" />
```

- La clave se restringe en Google Cloud a la app Android (`com.ecobogotamovil` + SHA-1) y solo a "Maps SDK for Android" (pasos en `README.md`).

## 10. Caché local con SQLite y modo sin conexión

- Librería `@op-engineering/op-sqlite`. Archivo `src/almacenamiento/cacheLocal.ts`, tabla `cache_listas(ambito, clave, datos, fecha)`.
- `ambito` es el correo del usuario: nadie ve la caché de otro (igual que `AmbitoCache` de la app Java). Al cerrar sesión se borra.
- El hook `useConsulta(consulta, 'reportes')`: si el servidor responde, muestra los datos y los guarda en SQLite; **si no hay conexión** (el servidor no responde), lee la copia guardada y muestra el aviso amarillo "Sin conexión: mostrando los datos guardados el …".
- Listas con caché: residuos, puntos, reportes, solicitudes y recompensas.
- Crear, editar o eliminar **requieren conexión**: sin red se muestra el error y no se guarda nada a medias.

## 11. Recomendaciones y clasificación sin IA

Todo el contenido está en `src/datos/guiaResiduos.ts`. `clasificarResiduo(texto)` quita tildes, pasa a minúsculas y busca palabras clave en orden: primero **especiales** (pilas, aceite, medicamentos), luego **negra** (papel higiénico, servilletas), luego **verde** (cáscaras, comida) y al final **blanca** (botella, cartón, vidrio). Ese orden evita errores como clasificar "papel higiénico" como papel reciclable. Funciona sin conexión y sin servicios externos.

## 12. Manejo de errores y validaciones

- `obtenerMensajeError`: sin respuesta = sin conexión; 400/404/409 con el `mensaje` del backend; 401 sesión expirada; 403 acceso denegado; 5xx servidor no disponible.
- Reporte: tipo de problema, título (≤ 255), descripción y ubicación (dirección o coordenadas) obligatorios, las mismas reglas que `ReporteService`.
- Solicitud: residuo, cantidad > 0 con máximo dos decimales y dirección, las mismas reglas que `SolicitudesRecoleccionService`.

## 13. Pruebas realizadas (resultados reales)

| Prueba | Resultado (11/12/2026) |
|---|---|
| `npx tsc --noEmit` | Sin errores |
| `npm run lint` | 0 errores, 0 advertencias |
| `npm test` | 30 de 30 aprobadas |
| Integración con el backend real (`integracion/`) | 4 de 4: login con rol, catálogos, ciclo completo de reporte con foto y de solicitud, 409 y 403 |
| `datos_ejemplo.sql` ejecutado dos veces | Sin errores ni duplicados |
| APK arm64-v8a | BUILD SUCCESSFUL, 75,8 MB, URL `http://192.168.80.82:8080` |
| Prueba en el celular | **Pendiente** (cámara, GPS, mapas y modo sin conexión se prueban en el dispositivo) |

Detalle, supuestos y pendientes en `ESTADO_FINAL.md`.

## 14. Notas de compilación en este equipo

- **Almacén de certificados**: copia de `lib\security\cacerts` del JBR de Android Studio con todos los certificados de `Cert:\LocalMachine\Root` y `Cert:\CurrentUser\Root` importados con `keytool -importcert`. Se pasa a Gradle con `-Djavax.net.ssl.trustStore=<archivo>` y `-Djavax.net.ssl.trustStorePassword=changeit`. No se desactiva ninguna validación.
- **Gradle 9.6.0** ya descargado en `%USERPROFILE%\.gradle\wrapper\dists`.
- **JDK 17**: `C:\Users\laupr\.jdks\jdk-17.0.21.1+2`.
- **Rutas largas**: compilar desde `subst R: <carpeta frontend-mobile>`.
- **Espacio**: el disco C tiene muy poco espacio libre (alrededor de 2 GB); la compilación nativa lo necesita.
- **Plataforma 35**: `react-native-image-picker` la pedía y la descarga falló; se compila con la 37 del proyecto mediante `finalizeDsl` en `android/build.gradle`.
- **react-native-maps y `-Werror`**: su C++ generado usa una función marcada como obsoleta en RN 0.89; se agregó `-Wno-error=deprecated-declarations` (el aviso se sigue viendo).
- **APK autónomo**: `debuggableVariants = []` en `android/app/build.gradle` para que el APK incluya el JavaScript.

## 15. Preguntas posibles

- **¿Por qué no se conecta la app directo a MySQL?** Por seguridad y orden: el backend valida, aplica permisos y protege la base. El teléfono solo habla con la API.
- **¿Para qué SQLite si ya está MySQL?** SQLite es una caché local: permite ver la última información sin conexión. La verdad siempre la tiene el servidor.
- **¿Dónde se guarda el token?** En el Keychain/Keystore de Android, cifrado. La caché SQLite no guarda contraseñas ni tokens.
- **¿Cuándo se piden los permisos?** Solo al tocar el botón que los necesita. Si se niegan, hay alternativa (galería, escribir la dirección, elegir en el mapa).
- **¿Dónde está la clave de Google Maps?** En `android/local.properties`, fuera de git; Gradle la inserta en el manifiesto. Además está restringida al paquete y la firma de la app.
- **¿Cómo se sube la foto?** Con `multipart/form-data` a `POST /Api/{id}/foto`, después de crear el reporte. El backend revisa que sea JPEG o PNG por sus primeros bytes y que pese ≤ 5 MB.
- **¿Cómo impiden que un ciudadano edite un reporte ya atendido?** La app oculta Editar/Eliminar si no está PENDIENTE y, además, el backend responde 409.
- **¿Por qué el orden de estados lo controla la app?** El backend solo valida que el estado exista; la app replica las transiciones de la app Java. Lo ideal es agregar esa validación también en el backend.
- **¿La clasificación usa inteligencia artificial?** No. Son reglas con palabras clave en un archivo local, fáciles de explicar y de ampliar.
- **¿Se perdió la app Java?** No. Sigue intacta; React Native es una interfaz adicional.

# Estado final – Frontend móvil EcoBogotá (11/12/2026)

Rama `mejoras-clasificacion-eca` (creada desde `master` 87b4640). **Todo queda sin commit y sin push.** Resultados reales de este equipo y del celular de pruebas (Infinix X6835B, Android 13, por USB).

## Usuarios de prueba nuevos en la base del backend (11/12/2026, 23:10)

Revisión en solo lectura del backend (`ProyectoEcobogota2026-master`):
- Base MySQL de XAMPP `ecobogota` (`application.properties`, `ddl-auto=update`). Tabla `usuarios` (id, activo, nombre, apellido, correo, contrasena, telefono, direccion, fecha_registro, fecha_actualizacion, rol_id) y tabla `roles` (1 = ADMIN, 2 = CIUDADANO).
- Contraseña: `BCryptPasswordEncoder` (hash `$2a$10$`, 60 caracteres). Mínimo 8 caracteres y máximo 72 bytes.
- Rol: `/auth/registro` siempre asigna CIUDADANO; el rol se lee de la base en cada petición (`CustomUserDetailsService`, prefijo `ROLE_`). El JWT solo lleva el correo (`sub`) y vence en 60 min.
- Ninguno de los tres correos existía.

Qué se hizo (sin tocar código del backend, `app/` ni `frontend-mobile`):
1. Respaldo de la tabla: `C:\proyectos\ProyectoEcobogota2026\respaldos\respaldo_usuarios_antes_usuarios_prueba_2026-12-11.sql` (solo hashes).
2. Los tres creados con el endpoint real `POST /auth/registro` (HTTP 201): el backend cifró las contraseñas con BCrypt. Apellido "Prueba" (es obligatorio en el backend).
3. `admin@ecobogota.com` pasado a ADMIN con `UPDATE usuarios SET rol_id = (id de ADMIN), fecha_actualizacion = NOW(6)`; la contraseña no se tocó.
4. Las contraseñas no quedaron en texto plano en ninguna tabla ni archivo del repositorio.

| id | Correo | Nombre | Rol | Login real | Ruta solo ADMIN (`/conuse/correo/...`) |
|---|---|---|---|---|---|
| 8 | admin@ecobogota.com | Administrador | ADMIN | 200 + JWT | 200 |
| 9 | usuario@ecobogota.com | Ciudadano | CIUDADANO | 200 + JWT | 403 |
| 10 | prueba.docker@example.com | Prueba | CIUDADANO | 200 + JWT | 403 |

Contraseña incorrecta: 401. Sin duplicados (1 fila por correo).

**Probado en el celular (12/12, 10:27, APK release)**: los tres entraron desde la app enviando con la tecla "Listo" del teclado. Inicio muestra "¡Hola, Administrador!", "¡Hola, Usuario!" y "¡Hola, Prueba!", y Perfil muestra Rol: Administrador / Ciudadano / Ciudadano. Se cerró sesión entre uno y otro.
- "Usuario" sale del correo porque la app no conoce el nombre de cuentas creadas fuera de ella (el backend no lo devuelve). Para que diga "Ciudadano", usar "Cambiar mi nombre" en Perfil una vez.
- "Administrador" y "Prueba" coinciden con el nombre de la base por casualidad: salen del correo.

## Rendimiento (11/12/2026, noche)

### Cómo se midió (antes de cambiar código)

- Arranque y pantallas: grabación de pantalla en el celular (`screenrecord`) analizada en el PC cuadro por cuadro. Tiempo = desde el primer cuadro que cambia tras el toque hasta el primer cuadro igual al estado final. Mediana de 3 o 4 repeticiones. `TotalTime` = `am start -W` (primer cuadro de la app). Los videos se borraron.
- Backend: `curl` desde el PC a `192.168.80.82:8080`, 10 llamadas por ruta (5 en el login), con la cuenta `laura.prueba2049` y luego `ciudadano@ecobogota.test`.
- Búsqueda: costo en JavaScript por tecla (algoritmo original guardado aparte frente al nuevo, en la misma ejecución) y tiempo en el celular desde la primera letra hasta el resultado final al escribir "botella de plastico".
- Cuenta usada en el celular: `ciudadano@ecobogota.test` (2 reportes activos).

### Backend por pantalla

| Pantalla | Llamada | Mediana | Rango | Tamaño |
|---|---|---|---|---|
| Login | `POST /auth/login` | **597 ms** | 415–2260 ms | — |
| Login (rol) | `GET /conuse/correo/...` (403 al ciudadano) | 28 ms | 18–88 ms | — |
| Puntos | `GET /conpre/puntosreciclaje` | 40 ms | 24–90 ms | 4,3 KB |
| Reportes | `GET /Api/Reporte` | 24 ms | 19–58 ms | — |
| Recompensas | `GET /conrec/recompensas` | 97 ms | 45–185 ms | 1,1 KB |
| Residuos | `GET /conres/residuo` | 36 ms | 27–56 ms | 5,0 KB |
| Solicitudes | `GET /api/solicitudesrecoleccion` | 38 ms | 22–289 ms | — |

La llamada más lenta es el **login**: BCrypt (costo 10) en el backend, a propósito para que adivinar contraseñas sea caro. No se tocó el backend. Las listas responden en menos de 0,1 s.

### Lo más lento y su causa

1. **Arranque en frío (~6,5 s hasta ver Inicio)**: versión debug (herramientas de desarrollo activas) y el primer cuadro de la app tarda ~3,5 s (`TotalTime`).
2. **Búsqueda de residuos**: en cada tecla se comparaban las 1.234 palabras clave de 166 residuos con distancia de edición, creando matrices nuevas, aunque casi todas las comparaciones se descartaban. 35 ms por tecla en Node (en Hermes del celular es varias veces más), y todo se recalculaba en cada letra junto con el catálogo de la pantalla.
3. **Primera visita a Puntos tras abrir la app (3,8 s)**: primera conexión al backend y primera vez que se dibuja la lista.

### Antes y después

"Antes" = versión debug instalada (sin estas mejoras), medida en el celular el 11/12 entre 22:10 y 22:45. "Después" = APK release con las mejoras, instalado con `adb install -r` y medido el 12/12 entre 10:30 y 10:40. Mismo método, misma cuenta (`ciudadano@ecobogota.test`), mismo Wi-Fi y backend. Mediana y rango.

| Medida | Antes | Después |
|---|---|---|
| Arranque en frío, primer cuadro (`TotalTime`) | 3.471 ms (3.444–3.606) | **570 ms** (527–635) |
| Arranque en frío hasta ver Inicio | 6.503 ms (6.358–7.393) | **1.083 ms** (1.022–1.103) |
| Volver a Inicio desde Perfil | 293 ms | 288 ms (sin cambio: ya era rápido) |
| Login hasta ver Inicio (incluye BCrypt del backend) | 2.232 ms (1.349–4.317) | **953 ms** (918–1.268) |
| Puntos (lista) | 700 ms (418–700; primera visita tras abrir 3.786 ms) | **283 ms** (259–316; primera visita 316 ms) |
| Reportes | 562 ms (412–1.086) | **216 ms** (214–231) |
| Recompensas | 678 ms (614–853) | **272 ms** (269–300) |
| Escribir "botella de plastico" hasta el resultado final (celular) | 963 ms (630–1.032) | **882 ms** (865–898) |
| Búsqueda en JavaScript, por tecla (promedio de 5 textos) | 35,4 ms | **9,1 ms** |
| Búsqueda "botella de plastico", cálculo total al escribirla | ~780 ms (19 búsquedas) | **~11 ms** (1 búsqueda tras la pausa) |
| Prueba automática `baseResiduos` | 85 s | **25 s** |
| Peticiones al volver a Puntos, Recompensas o Residuos antes de 60 s | 1 cada vez | **0** (caché corta) |
| Tamaño del APK | 75,8 MB (debug) | **42,3 MB** (release) |

Notas:
- La búsqueda en el celular casi no baja porque la medida incluye el tiempo de escribir 19 letras por `adb` (~0,6 s) y ahora suma la pausa de 250 ms a propósito. Lo que cambia es que el celular ya no calcula en cada letra: el resultado aparece una vez, sin saltos.
- El login incluye el BCrypt del backend (no se tocó). En el "antes" había picos de hasta 4,3 s.
- logcat durante todas las pruebas: 0 cierres y 0 errores de JavaScript. El release llega al backend por HTTP sin bloqueos.

Para repetir las medidas: conectar el celular, `adb install -r Downloads\EcoBogota-celular.apk` e iniciar sesión con `ciudadano@ecobogota.test`. Luego repetir con el script de medición, que está en el scratchpad de la sesión y no en el repositorio:
- `medir.py totaltime 5`, `frio 3`, `inicio 3`, `login 4`;
- `puntos 3`, `reportes 3`, `recompensas 3`;
- `busqueda 4`, este desde la pantalla Residuos.

### Mejoras aplicadas (riesgo bajo, sin cambiar funciones)

- **Release**: `assembleRelease` con Hermes y JavaScript minificado a bytecode, sin herramientas de desarrollo. Firmado con la misma clave de depuración (se instala encima sin perder datos; Maps sigue funcionando). APK de 75,8 MB a **42,3 MB**. `network_security_config.xml` permite HTTP hacia el backend local (la versión release lo bloquea por defecto). R8/ProGuard del Java sigue apagado por riesgo (ver README).
- **Búsqueda** (`busquedaDifusa.ts`, `reconocimientoResiduos.ts`):
  - no calcula la distancia de edición cuando el resultado no puede contar;
  - usa una matriz plana (`Int32Array`);
  - precalcula un índice de pares de letras por término y una caché de parecido entre palabras;
  - indexa los términos normalizados del filtro de la lista.
  - **Resultados idénticos**: 0 diferencias en 16.553 búsquedas y 20.000 pares de palabras comparados con el algoritmo original.
- **Espera de 250 ms al escribir** (`useValorDiferido`): la búsqueda corre una vez cuando el usuario hace una pausa. Tocar una sugerencia o "Buscar" en el teclado busca sin esperar, y borrar limpia de inmediato.
- **Residuos**: catálogo, lista filtrada y filas memorizadas (`useMemo`, `React.memo`). Escribir ya no vuelve a dibujar el catálogo ni las 166 filas.
- **Listas** (`ListaConEstado`): `FlatList` con `keyExtractor`, `initialNumToRender=8`, `maxToRenderPerBatch=8`, `windowSize=7` y `renderItem` estable. `TarjetaDato` con `React.memo`: compara las líneas una a una y la función de toque debe ser la misma, para no quedar con datos viejos. Las listas se ordenan y filtran con `useMemo`. **No se usó `getItemLayout`**: las tarjetas tienen alto variable y un alto fijo falso desplazaría mal la lista.
- **Esqueleto de carga** (`EsqueletoLista`): tarjetas grises que pulsan, en vez de una pantalla vacía con un círculo. Lleva la etiqueta "Cargando..." para lectores de pantalla.
- **Caché corta en memoria** (`cacheMemoria.ts` + `useConsulta`):
  - al volver a una pantalla se muestran al instante los datos ya cargados y se actualizan por detrás;
  - los catálogos que la app no modifica (puntos, recompensas, residuos) no se vuelven a pedir durante 60 s;
  - reportes y solicitudes siempre se vuelven a pedir, y "deslizar para actualizar" y "Reintentar" siempre consultan al servidor;
  - si dos pantallas piden la misma lista a la vez, se hace una sola petición;
  - se borra al cerrar sesión.
- **En paralelo (`Promise.all`)**: en el login, la consulta del rol y la lectura del nombre guardado; en Reportes, las direcciones ya guardadas se leen todas juntas y se muestran de una vez (el Geocoder nativo sigue de a uno).
- **Mapa**: solo se dibujan los marcadores de la zona visible (con margen), más siempre el más cercano. Hoy son 13 ECA, así que el efecto crece si se agregan más puntos.
- **Imágenes**: logo por densidad (200, 400 y 600 px; el original queda como `@3x`) e ícono propio de 40/80/120 px para el encabezado de Inicio, en vez de decodificar 600×600 para 40 dp. Banner optimizado sin pérdida (142 KB a 88 KB).
- **Login** (pedido aparte): la tecla "Listo" del teclado envía el formulario, "Siguiente" pasa a la contraseña, el teclado se cierra al enviar y no se envía dos veces mientras carga.

### Verificación

- `npx jest`: **183 de 183** (16 pruebas nuevas en `rendimiento.test.tsx` e `inicioSesion.test.tsx`). `npx tsc --noEmit` y `npx eslint src __tests__`: sin errores.
- La prueba `baseResiduos`, que hace miles de búsquedas, bajó de 85 s a 25 s.
- Probado en el celular (12/12): release instalado encima sin perder datos; login con "Siguiente" y "Listo"; los 3 usuarios nuevos; Inicio, Puntos, Reportes, Recompensas y búsqueda de residuos; 0 cierres.
- Compilación release: el primer intento se cortó porque Gradle se cerró por falta de memoria (681 MB libres) tras empaquetar el JS. El reintento, con 2 workers y 2 GB, terminó en **BUILD SUCCESSFUL en 12 min 51 s**. APK en `Downloads\EcoBogota-celular.apk` (sha256 `2ad363464a41ea97...`); respaldo del anterior: `EcoBogota-celular_anterior_2026-12-11_antes_rendimiento.apk`.

## Nombre obligatorio en el registro, sin "¿Cómo te llamas?" (11/12/2026, noche)

Reemplaza el diseño de la sección siguiente (tarjeta "¿Cómo te llamas?" + "Ahora no").

### Revisión del backend (solo lectura)

- `POST /auth/registro` (`AuthController.registrar`, `RegistroRequest`): **guarda** `nombre` y `apellido` (los dos `@NotBlank`), pero **devuelve solo** `LoginResponse {token, tipo}`.
- `POST /auth/login`: devuelve solo `{token, tipo}`. `/conuse/**` es solo para ADMIN (`SecurityConfig`). No hay ruta de "mi perfil" para el ciudadano.
- Conclusión: la app **envía** el nombre al backend (queda en `usuarios.nombre`) y lo **guarda también en el teléfono** ligado al correo (Keychain `ecobogota.nombres`), aparte de la sesión: sobrevive al cierre de sesión, al vencimiento del token y al cierre total de la app. No se tocó el backend ni `app/`.

### Cambios

- `PantallaRegistro.tsx`: campo **"Nombre"** primero (obligatorio, solo letras, máx. 40), luego Apellido (el backend lo exige), Correo y Contraseña. Error **debajo de cada campo** con borde rojo; el error se quita al escribir; "Siguiente" en el teclado pasa al campo siguiente; el teclado se cierra al enviar.
- `CampoTexto.tsx`: prop `error` (borde rojo + mensaje, también como pista de accesibilidad).
- `validaciones.ts`: `validarCamposRegistro` (error por campo); `validarRegistro` devuelve el primero.
- Inicio: **se quitó la tarjeta "¿Cómo te llamas?" y el botón "Ahora no"**; siempre "¡Hola, <primer nombre>!". Al iniciar sesión nunca se pregunta el nombre.
- Perfil: título "¡Hola, <primer nombre>!", fila "Nombre: …" si hay nombre guardado y botón **"Cambiar mi nombre"** (se conserva).
- `SesionContexto.tsx`: se quitaron `pedirNombre` y `omitirNombre`. `nombresLocales.ts`: se quitaron `marcarNombreOmitido`/`nombreFueOmitido`; lee el formato anterior `{nombres, omitidos}` y escribe `{correo: nombre}`.
- `saludo.ts`: respaldo **solo para usuarios viejos sin nombre**: primer bloque de letras antes de la @, primera letra en mayúscula, sin números ni puntos (`laura.prueba1512@…` -> "Laura"; `1234@…` -> "¡Hola!").
- Teclado detrás de los avisos de permiso: nuevo `src/utilidades/teclado.ts` (`cerrarTeclado`: `Keyboard.dismiss()` quita el foco del campo y espera a que el teclado se oculte, máx. 400 ms). Se llama antes del diálogo de permiso (`pedirPermiso`), antes de los avisos de permiso negado/bloqueado (`explicarPermisoRechazado`) y antes de abrir la cámara o la galería (`fotoServicio`). Sin campo enfocado, Android ya no reabre el teclado al volver del diálogo.
- Pruebas: `nombreUsuario.test.tsx` reescrita (registro -> login -> logout -> login -> reabrir sin preguntas; usuario viejo sin nombre; formato anterior; Perfil y "Cambiar mi nombre"; pantalla de Registro con errores y envío); `permisos.test.ts` + 4 pruebas del teclado.

### Verificación

- `npx jest`: **167 de 167**. `npx tsc --noEmit` y `npx eslint src __tests__`: sin errores.
- Compilación única: BUILD SUCCESSFUL en 5 min 5 s. APK en `Downloads\EcoBogota-celular.apk` (sha256 `cd8fea687a2b2848...`); respaldo del anterior: `EcoBogota-celular_anterior_2026-12-11_antes_nombre_registro.apk`.

### Probado en el celular (Infinix X6835B, 11/12/2026, 20:45 a 21:25)

| Paso | Resultado |
|---|---|
| `adb install -r` | Success (Wi-Fi encendido, backend respondiendo en 192.168.80.82:8080) |
| Abrir la app (sesión restaurada de `laura.prueba1512`) | Inicio: **"¡Hola, Laura!"**, sin tarjeta "¿Cómo te llamas?". Perfil: "¡Hola, Laura!", "Nombre: Laura", correo, rol y "Cambiar mi nombre" |
| Cerrar sesión -> Regístrate | Campos en orden: **Nombre**, Apellido, Correo, Contraseña, con el texto "Usaremos tu nombre para saludarte en la app." |
| "Registrarme" con todo vacío | Error en rojo debajo de cada campo ("Escribe tu nombre.", "Escribe tu apellido.", "Escribe tu correo.", "Escribe una contraseña.") y borde rojo |
| Escribir "Laura" en Nombre | Su error desaparece; "Siguiente" del teclado pasa a Apellido, Correo y Contraseña |
| Registro de "Laura Prueba", `laura.prueba2049@ecobogota.test` | **"Cuenta creada. Ya puedes iniciar sesión."** (backend 201) |
| Iniciar sesión con `laura.prueba2049` | **"¡Hola, Laura!"**, sin preguntas. Perfil: "¡Hola, Laura!", "Nombre: Laura", `laura.prueba2049@...`, Ciudadano |
| Cerrar sesión y volver a entrar | **"¡Hola, Laura!"**, sin preguntas |
| Cerrar la app por completo (`am force-stop`, proceso detenido) y abrirla en frío | Sesión restaurada: **"¡Hola, Laura!"**; Perfil igual que arriba |
| Errores | `logcat`: 0 fallos y 0 errores de JavaScript |
| Capturas | Tomadas con `adb exec-out` al computador y borradas; ninguna en el celular; volcado de `uiautomator` borrado del celular y del computador |

A mitad de la prueba otra app pasó a primer plano en el celular; se paró sin tocar nada y se retomó cuando Lau lo pidió.

### Hecho sin probar en el celular (cubierto por pruebas automáticas)

- Teclado detrás de los avisos de permiso: el permiso de cámara y ubicación ya estaba concedido, así que no salió el diálogo. Las pruebas verifican que el teclado se cierra antes del diálogo, del aviso y de la cámara/galería.
- Usuario viejo sin nombre guardado (saludo con el correo sin números ni puntos) y "Cambiar mi nombre".

### Pendiente

- Observación (no pedida): en la pantalla de inicio de sesión, al tocar "Ingresar" el teclado queda abierto mientras carga, y la tecla "Listo" no envía el formulario. No se cambió.
- Datos de prueba nuevos: usuario `laura.prueba2049@ecobogota.test` (contraseña no escrita aquí).
- Sin commit.

## Nombre del usuario en el saludo y en Perfil (11/12/2026) — reemplazada por la sección anterior

### Causa

- Backend: `/auth/registro` guarda `usuarios.nombre`, pero `/auth/login` solo devuelve `{token, tipo}` y la única ruta que devuelve el nombre (`/conuse/correo/{correo}`) es solo para ADMIN. El ciudadano nunca recibe su nombre del servidor.
- App: el nombre se guardaba solo en el teléfono (Keychain `ecobogota.nombres`, por correo) al registrarse. Si no estaba (app desinstalada o datos borrados, porque `allowBackup=false`; cuenta creada en otro teléfono o antes de esta función), el saludo usaba la parte del correo. Cerrar sesión no borraba el nombre.
- Pantallas que muestran al usuario: solo Inicio (saludo) y Perfil (nombre completo o nada). Reportes, Recompensas y las vistas de admin no muestran el nombre del usuario.

### Cambios

- `src/almacenamiento/nombresLocales.ts`: nuevo formato `{nombres, omitidos}` (lee el anterior); `marcarNombreOmitido` y `nombreFueOmitido`.
- `src/servicios/autenticacionServicio.ts`: el nombre que llega del backend (administrador) también se guarda en el teléfono.
- `src/contexto/SesionContexto.tsx`: `pedirNombre`, `guardarNombre` (teléfono y sesión) y `omitirNombre`.
- `src/componentes/TarjetaNombre.tsx` (nuevo): "¿Cómo te llamas?" con un campo; en Inicio se muestra una sola vez si no hay nombre. "Ahora no" no lo vuelve a pedir y entonces el correo queda como último recurso.
- Inicio: "¡Hola, <primer nombre>!", o "¡Hola!" mientras se pide el nombre. Perfil: solo el primer nombre y botón "Cambiar mi nombre".
- `__tests__/nombreUsuario.test.tsx`: 8 pruebas (registro, login posterior, cierre de sesión, sesión restaurada, reinstalación, "Ahora no", administrador, Perfil).

### Hecho y probado

- `npx jest`: **156 de 156**. `npx tsc --noEmit` y `npx eslint .`: sin errores.
- Compilación única: BUILD SUCCESSFUL en 2 min 29 s. APK en `Downloads\EcoBogota-celular.apk` (sha256 `87e8d0480d3d0734...`); respaldo del anterior: `EcoBogota-celular_anterior_2026-12-11_antes_nombre.apk`.

### Probado en el celular (Infinix X6835B, 11/12/2026, 18:17 a 18:30)

El celular se reconectó después de compilar; no se recompiló. Tenía el Wi-Fi apagado y Lau lo encendió (la app necesita la red local para llegar al backend).

| Paso | Resultado |
|---|---|
| `adb install -r` | Success |
| Sesión restaurada de `laura.prueba1512` (su nombre se había perdido al reinstalar) | Inicio muestra **"¡Hola!"** y la tarjeta **"¿Cómo te llamas?"** (ya no "Laura.prueba1512"). Se escribió "Laura" -> Guardar -> **"¡Hola, Laura!"** y la tarjeta desaparece. Perfil: "Laura" y "Cambiar mi nombre" |
| Registro de un usuario nuevo: "Laura Prueba", `laura.prueba1826@ecobogota.test` | "Cuenta creada" -> login -> **"¡Hola, Laura!"**, sin pedir el nombre |
| Cerrar sesión y volver a entrar | **"¡Hola, Laura!"** |
| Cerrar la app por completo (`am force-stop`, proceso detenido) y abrirla en frío | Sesión restaurada: **"¡Hola, Laura!"**; Perfil muestra "Laura" y el correo `laura.prueba1826@...` |
| Cerrar sesión y entrar con `laura.prueba1512` | No vuelve a pedir el nombre (no aparece la tarjeta). El saludo quedó tapado por una llamada entrante y la prueba se detuvo ahí sin tocar nada más |
| Errores | `logcat`: 0 fallos y 0 errores de JavaScript |
| Capturas | Tomadas con `adb exec-out` al computador y borradas; ninguna en el celular; archivo temporal de `uiautomator` borrado |

### Hecho sin probar

- "Ahora no" en el celular (cubierto por pruebas automáticas).
- Saludo del administrador con el nombre que devuelve el backend (cubierto por pruebas automáticas).
- Ver el texto exacto del saludo de `laura.prueba1512` en el último ingreso (lo tapó la llamada; la tarjeta no apareció, así que el nombre sí estaba guardado).

### Pendiente

- ~~Sigue pendiente `Keyboard.dismiss()` antes de los avisos de permiso.~~ Hecho en la sección de arriba.
- Datos de prueba nuevos: usuario `laura.prueba1826@ecobogota.test` (contraseña no escrita aquí).
- Sin commit.

## Auditoría de permisos (11/12/2026)

### Tabla de permisos

Revisados `android/app/src/main/AndroidManifest.xml`, el manifiesto final que arma Gradle (con los de las librerías), `ios/EcoBogotaMovil/Info.plist` y el código (`src/utilidades/permisos.ts` y las pantallas que lo usan).

| Permiso | Para qué se usa | Declarado | Pedido en ejecución |
|---|---|---|---|
| CAMERA | "Tomar foto" en Nuevo reporte y en Clasificar residuos | Android: sí (app). iOS: **faltaba**, agregado `NSCameraUsageDescription` | Sí, solo al tocar "Tomar foto" |
| ACCESS_FINE_LOCATION | "Usar mi GPS" (reporte), "Ver los más cercanos a mí" (Puntos), "Mi ubicación" (elegir en mapa) | Android: sí (app). iOS: `NSLocationWhenInUseUsageDescription` estaba **vacío**, ahora tiene texto | Sí, junto con la aproximada, solo al tocar esos botones |
| ACCESS_COARSE_LOCATION | Lo mismo; si el usuario elige "Aproximada" la app funciona igual | Android: sí (app) | Sí (con la precisa) |
| Galería / almacenamiento | "Galería" en reporte y clasificación | Android: no hace falta (selector de fotos del sistema). iOS: agregado `NSPhotoLibraryUsageDescription` por si el sistema lo pide | No |
| Dirección legible (Geocoder) | Convierte coordenadas en texto | No necesita permiso | — |
| BLUETOOTH* | Ninguna función | No declarado (no se agregó) | — |
| USE_BIOMETRIC, USE_FINGERPRINT | Ninguna: los agrega `react-native-keychain`; la app no usa huella | Sí (librería) | No (permisos normales, sin diálogo) |
| WAKE_LOCK, ACCESS_NETWORK_STATE, RECEIVE_BOOT_COMPLETED, FOREGROUND_SERVICE | Los agrega WorkManager, que llega con ML Kit | Sí (librería) | No (permisos normales) |
| SYSTEM_ALERT_WINDOW, ACCESS_LOCAL_NETWORK | Menú de desarrollo y servidor Metro | Solo en el APK de depuración (manifiesto `debug` de React Native) | No |
| INTERNET | Backend | Sí (app) | No (normal) |

### Cambios

- `ios/EcoBogotaMovil/Info.plist`: textos en español para cámara, ubicación y fotos (sin el de cámara, iOS cierra la app al abrirla).
- `src/utilidades/permisos.ts`: si el diálogo del sistema falla, se trata como negado (no hay excepción). El aviso de permiso negado ahora tiene **"Ahora no" / "Permitir"**; "Permitir" vuelve a mostrar el diálogo del sistema. Si está bloqueado, sigue ofreciendo "Abrir ajustes".
- Las cuatro pantallas que piden permisos (`PantallaFormularioReporte`, `PantallaPuntos`, `PantallaResiduos`, `PantallaSeleccionarUbicacion`) pasan la acción para reintentar.
- `src/servicios/fotoServicio.ts`: mensaje claro si la cámara no tiene permiso (código `permission`, el caso de iOS) y la cámara o la galería ya no pueden lanzar una excepción sin control.
- `src/servicios/ubicacionServicio.ts`: el error de permiso del GPS dice cómo activarlo.
- `__tests__/permisos.test.ts`: 9 pruebas nuevas.

### Hecho y probado

| Qué | Cómo | Resultado |
|---|---|---|
| Tipos, estilo y pruebas | `npx tsc --noEmit`, `npx eslint .`, `npx jest` | Sin errores. **148 de 148** pruebas |
| `Info.plist` válido | Lectura con `plistlib` | Las tres descripciones quedan bien formadas |
| Compilación | Una sola (`assembleDebug`, arm64) | BUILD SUCCESSFUL en 2 min 10 s |
| Desinstalar e instalar | `adb uninstall` + `adb install` en el Infinix (09859333B1001313) | Success. Recién instalada: cámara y ubicación en `granted=false` |
| Abrir | `am start` | Abre en ~8 s y **no pide ningún permiso al abrir** |
| Cámara: negar | Nuevo reporte -> Tomar foto -> "Don't allow" | Aviso "Permiso de cámara" con el motivo, la alternativa (galería o sin foto) y "Ahora no / Permitir". Cámara sigue en `false`, la app no se cae |
| Cámara: aceptar | "Permitir" -> "While using the app" | `CAMERA granted=true`, se abre la cámara del teléfono, la foto vuelve al formulario |
| Reporte con foto | Enviar reporte | Pantalla "¡Gracias por cuidar Bogotá!". En la base: reporte **#7** "Prueba de permisos", PENDIENTE, con `imagen_url`, del usuario `laura.prueba1512@ecobogota.test` |
| Puntos: negar ubicación | Puntos -> Mapa -> Ver los más cercanos a mí -> "Don't allow" | Aviso "Permiso de ubicación" con el motivo y la alternativa (mover el mapa o la lista). Ubicación en `false` |
| Puntos: "Ahora no" | Tocar "Ahora no" | El mapa sigue con sus 13 puntos; la app sigue viva |
| Puntos: aceptar | Ver los más cercanos a mí -> "While using the app" | Ubicación en `true`; el mapa se centra en el usuario y marca en azul "ECA Engativá, a 965 m en línea recta" |
| Errores | `logcat` (buffer de fallos, `AndroidRuntime`, `ReactNativeJS`) | Ningún fallo ni error de JavaScript durante la prueba |
| La foto del reporte no queda en el celular | Búsqueda de archivos nuevos en `DCIM` y `Pictures` | Ninguno (`saveToPhotos: false`) |
| Capturas de prueba | `adb exec-out screencap` directo al computador | Borradas del computador; el archivo temporal de `uiautomator` se borró del celular |
| APK en Descargas | Copia con respaldo | `EcoBogota-celular.apk` (sha256 `56b81033ee87efae...`); el anterior quedó en `EcoBogota-celular_anterior_2026-12-11_antes_permisos.apk` (sha256 `c8645345bce74f7d...`) |

Nota: una primera ronda de pruebas se descartó porque Lau también estaba tocando el celular a la vez; se desinstaló y se repitió todo desde cero. Lo de la tabla es de la segunda ronda.

### Hecho sin probar

- iOS (no hay Mac): textos de `Info.plist`, el diálogo del sistema y el mensaje cuando se niega la cámara o la ubicación.
- Permiso **bloqueado** en el celular ("Abrir ajustes"): cubierto por pruebas automáticas; en el celular solo se negó una vez cada permiso.
- "Usar mi GPS" con permiso concedido: en la primera ronda (en interiores) respondió dos veces "La ubicación tardó demasiado. Intenta de nuevo en un lugar abierto." sin cerrarse. Es el límite de 20 s del GPS de alta precisión, no un problema de permisos. Falta probarlo al aire libre.

### Pendiente

- **Teclado que reaparece**: al mostrarse un aviso (permiso, GPS), el teclado vuelve a abrirse porque el último campo de texto recupera el foco. No rompe nada, pero estorba. Se arregla con `Keyboard.dismiss()` antes de pedir el permiso; requiere otra compilación.
- **Saludo tras reinstalar**: al desinstalar se borra el nombre guardado en el teléfono, así que el saludo pasa a "¡Hola, Laura.prueba1512!" (parte del correo). Es el comportamiento documentado; se podría mejorar quitando números y puntos del correo.
- **Android 17**: la app usa el backend por la red local (192.168.80.82). En Android 17 con `targetSdk 37`, un APK de producción necesitaría `ACCESS_LOCAL_NETWORK` (hoy solo lo trae el APK de depuración). El Infinix (Android 13) no se ve afectado.
- Opcional: quitar `USE_BIOMETRIC`/`USE_FINGERPRINT` del manifiesto final con `tools:node="remove"`, ya que la app no usa huella.
- Datos de prueba que quedan: reporte #7 del usuario `laura.prueba1512@ecobogota.test` (con foto en `uploads/` del backend).
- Sin commit (Lau lo pedirá).

## Guía "¿Cómo gano puntos?" (11/12/2026)

### Lo que hace hoy el backend con los puntos (revisión en solo lectura)

**El backend no otorga puntos.** Revisé el código en `C:\proyectos\ProyectoEcobogota2026\ProyectoEcobogota2026-master`, la base `ecobogota` (solo consultas `SELECT`) y la app Java (`app/` en `HEAD`, `feature/P7-integracion-backend`, `feature/P8-requisitos-docente` y `stash@{0}`):

- Existen las entidades `MovimientosPunto` (tabla `movimientos_puntos`: puntos, tipo, descripción, usuario, recompensa y acción) y `TiposAccionAmbiental` (tabla `tipos_accion_ambiental`: nombre y puntos de cada acción), pero **no tienen repositorio, servicio ni controlador**. Nadie escribe en ellas.
- `ReporteService` y el controlador de solicitudes no suman puntos al crear, validar ni resolver.
- La tabla `usuarios` no tiene columna de saldo y no hay ruta que lo calcule.
- `RecompensaController` (`/conrec`) solo tiene el catálogo: listar, buscar y CRUD del administrador. **No hay ruta para canjear** ni descuento de stock por canje.
- En la base: `tipos_accion_ambiental` y `movimientos_puntos` están **vacías**; no hay triggers ni procedimientos almacenados.
- La app Java no tiene nada de puntos de recompensa (en ella "puntos" son los puntos de reciclaje).

Por eso la guía se muestra como **"Próximamente"**, sin cifras: cada acción dice "Por definir".

### Hecho y probado

| Qué | Cómo se probó | Resultado |
|---|---|---|
| Pantalla `PantallaGuiaPuntos` (ruta `GuiaPuntos`, título "¿Cómo gano puntos?") | `__tests__/guiaPuntos.test.tsx` | Aviso "Próximamente"; acciones previstas (reportar un problema ambiental, solicitar una recolección) con "Por definir"; cómo ver mi saldo; cómo canjear (hoy solo el catálogo con los puntos que pide cada recompensa); reglas: un reporte válido por ubicación y sin reportes falsos. La prueba verifica que no aparece ningún número ni carácter fuera del español básico |
| Íconos | Revisión del código | Dibujados con `View` (sin emojis ni fuentes): cámara, camión, moneda, regalo, pin de ubicación y prohibido, en `src/componentes/Iconos.tsx` |
| Botón "¿Cómo gano puntos?" en Recompensas y en Inicio | Pruebas (presionar el botón navega a `GuiaPuntos`) | OK en las dos pantallas |
| Tipos, estilo y pruebas | `npx tsc --noEmit`, `npx eslint .`, `npx jest` | Sin errores ni avisos. **139 de 139** pruebas (6 nuevas). Jest muestra al final el aviso "A worker process has failed to exit gracefully" en la corrida completa; la prueba nueva sola termina limpia |
| Compilación | Una sola (`assembleDebug`, arm64) | BUILD SUCCESSFUL en 4 min 7 s |
| APK en Descargas | Copia y sha256 | `C:\Users\laupr\Downloads\EcoBogota-celular.apk` (sha256 `c8645345bce74f7d...`); el anterior quedó en `EcoBogota-celular_anterior_2026-12-11_antes_guia_puntos.apk` (sha256 `5ce84b4d87d51055...`) |

### Probado en el celular (Infinix X6835B, 11/12/2026, 15:11 a 15:16)

El celular se desconectó al terminar la compilación; Lau lo volvió a conectar. **No se recompiló**: se instaló el mismo APK ya compilado.

| Qué | Resultado |
|---|---|
| `adb devices` | `09859333B1001313 device` (autorizado) |
| `adb install -r` | Success. Arranque en frío en 5 s, el proceso siguió vivo y el registro no muestra errores fatales (`AndroidRuntime`) ni errores de JavaScript (`ReactNativeJS`) |
| Registro de un usuario nuevo | Nombre "Laura", apellido "Prueba", correo `laura.prueba1512@ecobogota.test` -> "Cuenta creada. Ya puedes iniciar sesión." -> login -> Inicio muestra **"¡Hola, Laura!"** |
| Botón "¿Cómo gano puntos?" en Inicio | Visible bajo la cuadrícula de servicios |
| Recompensas -> "¿Cómo gano puntos?" | Abre la guía: "Próximamente", las dos acciones con "Por definir", saldo, canje y las dos reglas. Los íconos dibujados se ven bien (cámara, camión, moneda, regalo, pin con la punta hacia abajo y prohibido en rojo) y no hay caracteres raros |
| Mapa de Puntos | 13 marcadores verdes de Google Maps, todos con la punta hacia abajo. Nota: ese mapa usa el marcador estándar de Google (`Marker` con `pinColor`), no el pin dibujado de la guía |
| Clasificar "power bank" | "Residuo: Power bank (batería externa)", categoría Peligrosos y posconsumo, va en **Punto de recolección especial**, con cómo prepararlo, por qué no va a la basura común, dónde llevarlo y el aviso de que las ECA no lo reciben |
| Capturas de prueba | Se tomaron con `adb exec-out screencap` directo al computador (no se guardó ninguna en el celular; la carpeta de capturas no tiene archivos nuevos) y se borraron del computador al terminar |
| APK en Descargas | `EcoBogota-celular.apk` es idéntico al instalado (sha256 `c8645345bce74f7d...`). El respaldo del anterior ya estaba hecho antes de copiarlo: `EcoBogota-celular_anterior_2026-12-11_antes_guia_puntos.apk` |

### Hecho sin probar

- La guía abierta desde el botón de Inicio en el celular (en el celular se abrió desde Recompensas; desde Inicio lo cubre la prueba automática).
- Lectura de la guía con TalkBack.

### Pendiente

- El backend no otorga puntos ni tiene saldo ni canje (ver arriba). Mientras no exista, la guía sigue como "Próximamente".
- Usuario de prueba nuevo en la base: `laura.prueba1512@ecobogota.test` (la contraseña no se escribe aquí). Se puede borrar si se quiere la base limpia.

### Para activar los puntos más adelante

1. Backend: llenar `tipos_accion_ambiental`, registrar un movimiento en `movimientos_puntos` cuando corresponda (por ejemplo, al resolver un reporte) y exponer saldo y canje.
2. App: en `src/datos/guiaPuntos.ts` cambiar `PUNTOS_HABILITADOS` a `true` y poner en cada acción los puntos reales de `tipos_accion_ambiental` (la prueba que exige "sin cifras" se debe ajustar entonces).

### Supuestos y decisiones

- Las acciones previstas son las dos que la app ya permite hacer (reportes y solicitudes de recolección). No se agregó ninguna otra para no inventar reglas.
- Las reglas ("un reporte válido por ubicación", "sin reportes falsos") se muestran como normas de uso; hoy el backend no las valida.
- En Inicio el acceso es un botón bajo la cuadrícula de servicios (una séptima tarjeta descuadraría la cuadrícula de 3 columnas).
- No se tocó el backend ni la app Java, y no hay commits.

## Código nativo en Java, saludo con el nombre y sugerencias de "mascotas" (11/12/2026)

### Hecho y probado

| Qué | Cómo se probó | Resultado |
|---|---|---|
| Sin Kotlin en el código propio | Búsqueda de `*.kt` y `*.kts` fuera de `node_modules` y de las carpetas de compilación | `MainActivity`, `MainApplication`, `GeocodificadorModule` y `GeocodificadorPackage` pasaron a Java (`android/app/src/main/java/com/ecobogotamovil/*.java`) y se borraron los `.kt`. La búsqueda no encuentra ningún `.kt` ni `.kts` en el proyecto. `android/app/build.gradle` ya no aplica `org.jetbrains.kotlin.android` |
| Compilación con Java | Una sola compilación (`assembleDebug`, arm64, 4 min 56 s) | BUILD SUCCESSFUL. Único aviso: `GeocodificadorPackage` sobrescribe `createNativeModules`, que React Native marca como obsoleto (lo mismo pasaba en Kotlin) |
| Saludo "¡Hola, <nombre>!" en Inicio | `__tests__/saludoYSugerencias.test.ts` y celular | Solo el primer nombre, con mayúscula inicial. Sin nombre se usa la parte del correo antes de la @ ("ciudadano@ecobogota.test" -> "¡Hola, Ciudadano!", visto en el celular). Con esto ya no se parte el correo largo en el saludo |
| Nombre pedido en el registro y guardado | Pruebas + celular | El backend guarda el nombre (`POST /auth/registro`), pero no se lo devuelve al ciudadano: el login solo trae el token y `GET /conuse/correo/{correo}` es solo para el administrador. Por eso, al registrarse con éxito, el nombre se guarda también en el teléfono (`src/almacenamiento/nombresLocales.ts`, Keychain, servicio `ecobogota.nombres`, por correo) sin tocar el backend. No se borra al cerrar sesión. El administrador toma el nombre que devuelve `/conuse`. Las sesiones guardadas antes de este cambio completan el nombre al abrir la app |
| Registro y login de un usuario nuevo en el celular | Celular | Registro de "Laura Prueba" (`laura.prueba1341@ecobogota.test`) -> "Cuenta creada" -> login -> Inicio muestra **"¡Hola, Laura!"**. Se descartó con "Not now" el aviso de Google de guardar la contraseña |
| "mascotas" ya no sugiere "Matera" primero | Pruebas + celular | Causa: el sinónimo "maceta" de la matera se parece a "mascota" letra por letra (0,71) y superaba a los residuos que sí dicen "mascota" (0,65). Ahora las sugerencias que comparten una palabra con lo escrito van primero (`ordenarSugerencias` en `src/datos/reconocimientoResiduos.ts`). En el celular: Excrementos de mascotas, Pelo y pañales de mascotas, Comida de mascota sobrante. Los errores de escritura ("botela plastica") se siguen encontrando |
| Tipos, estilo y pruebas | `npx tsc --noEmit`, `npx eslint .`, `npx jest` | Sin errores. **133 de 133** pruebas (10 nuevas en `__tests__/saludoYSugerencias.test.ts`) |
| APK | `adb install -r` en el Infinix (09859333B1001313) | Instalado. Copiado a `C:\Users\laupr\Downloads\EcoBogota-celular.apk` (sha256 `5ce84b4d87d51055...`); el anterior quedó en `EcoBogota-celular_anterior_2026-12-11_antes_java_saludo.apk` (sha256 `dbb21e33fca27a49...`) |

### Hecho sin probar en el celular

- Nombre del administrador en el saludo (cubierto por una prueba automática; no se ingresó como admin en el celular).

### Kotlin que queda y por qué

- `android/build.gradle` mantiene `classpath("org.jetbrains.kotlin:kotlin-gradle-plugin")` y `kotlinVersion`. Es imprescindible: `react-native-screens`, `react-native-safe-area-context`, `react-native-maps`, `react-native-keychain` y `@op-engineering/op-sqlite` están escritas en Kotlin, aplican `kotlin-android` y leen `kotlinVersion` del proyecto raíz. Sin ese classpath no compilan.
- `android/gradle.properties` mantiene `android.builtInKotlin=false` (lo pide React Native 0.89 con Android Gradle Plugin 9).
- `MainApplication.java` usa `kotlin.Unit` en el manejador de errores, porque `DefaultReactHost.getDefaultReactHost` es una función de Kotlin y desde Java hay que pasarle todos los parámetros. Viene en `kotlin-stdlib`, que ya trae `react-android`.
- En `node_modules` hay `.kt` y `.kts` de las librerías y del plugin de Gradle de React Native. No son código del proyecto y no se modifican.

### Supuestos y decisiones

- El saludo conserva el signo de apertura "¡" que ya usaba la pantalla: "¡Hola, Laura!".
- El nombre local se guarda solo si el registro responde con éxito. Si el usuario se registró desde otro teléfono, ahí el saludo usará la parte del correo.
- `app/` (app Java) y el backend no se tocaron. Los cambios de la app Java en curso (rama `feature/P8-requisitos-docente`) quedaron guardados en `git stash` (`stash@{0}`).

## Caracteres, guía de 166 residuos y búsqueda difusa (11/12/2026)

### Hecho y probado (en el computador)

| Qué | Cómo se probó | Resultado |
|---|---|---|
| Revisión de símbolos en todo `src/` | Script que lista cada carácter no ASCII que no sea letra del español | Se encontraron "→" (Inicio y Agradecimiento), "✓", "•", "›", "«»", "…", "≈" y un BOM invisible al inicio de `modelos.ts`. No hay texto con codificación dañada (tampoco en los datos de MySQL) |
| Flecha de "Comenzar a reciclar" y demás símbolos | Código + prueba | Flecha, chulo y viñetas dibujados con vistas (`src/componentes/Iconos.tsx`); "…", "«»", "›", "≈" cambiados por texto simple; BOM quitado. Una prueba impide que vuelvan a aparecer. Los emojis se dejaron (en el celular se ven bien) |
| "Recomendaciones" partida en Inicio | Código + prueba de la función | La tarjeta mide sus líneas (`onTextLayout`) y, si una palabra quedó partida, baja la letra de a un punto (mínimo 9). Menos relleno lateral en las tarjetas |
| Base local de **166 residuos** | `__tests__/baseResiduos.test.ts` | `src/datos/baseResiduos.ts`: sinónimos en español e inglés, caneca (blanca, verde, negra, especial o recolección especial de voluminosos y escombros), preparación, por qué no a la basura común, dónde llevarlo y notas cuando no hay certeza. Incluye todos los residuos pedidos (power bank, litio, pilas, celulares, cargadores, bombillos, fluorescentes, medicamentos, aceite, aerosoles, pinturas, solventes, llantas, colchones, escombros, RAEE, cartuchos, termómetro de mercurio, icopor, vidrio roto, pañales, tapabocas, material sanitario, mascotas) |
| Nada peligroso a las ECA; sin datos inventados | Pruebas | Ningún residuo especial, voluminoso o escombro menciona las ECA ni muestra el botón del mapa; no hay teléfonos ni direcciones (solo la línea 110 que indica la UAESP, con aviso de confirmarla) |
| Búsqueda difusa | Pruebas | Plurales, tildes, inglés, palabras de relleno y errores ("botela", "celuar", "televicion", "baterya"). Cada sinónimo de los 166 residuos se encuentra a sí mismo. Empates: primero el residuo más delicado ("botella con aceite usado" -> aceite de cocina) |
| Texto no reconocido | Pruebas | Sugiere los 3 residuos más parecidos (por ejemplo, "mascotas" -> excrementos, pelo y pañales de mascotas...) y ofrece la lista completa |
| Tarjeta de resultado | Código | Muestra caneca, cómo prepararlo, por qué no va a la basura común, dónde llevarlo y "Ten en cuenta" (nota). El historial guarda también lo buscado por texto |
| Tipos, estilo y pruebas | `npx tsc --noEmit`, `npm run lint`, `npm test` | Sin errores. **123 de 123** pruebas (44 nuevas en `__tests__/baseResiduos.test.ts`; las de la lista se actualizaron). El aviso de Jest "A worker process has failed to exit gracefully" salió en algunas ejecuciones; con `--detectOpenHandles` no hay recursos abiertos: es lentitud del equipo, no un fallo |

### Probado en el celular (Infinix, Android 13, 11/12/2026)

La compilación (una sola, 8 min, con Gradle limitado a 2 GB de memoria) se instaló con `adb install -r`. APK copiado a `C:\Users\laupr\Downloads\EcoBogota-celular.apk` (sha256 `dbb21e33fca27a49...`); el anterior quedó en `EcoBogota-celular_anterior_2026-12-11_antes_base_residuos.apk`.

| Prueba | Resultado |
|---|---|
| Inicio: flecha de "Comenzar a reciclar" | Se ve una flecha ">" dibujada, sin caracteres raros |
| Inicio: tarjeta "Recomendaciones" | En una sola línea, con letra un poco más pequeña |
| Buscar "power bank" | Punto de recolección especial, cómo prepararlo con viñetas, por qué no a la basura común, dónde llevarlo, nota y aviso de no llevarlo a las ECA. **Sin** botón del mapa de ECA |
| Buscar "colchones" | Colchón, recolección especial de voluminosos y escombros |
| Buscar "mascotas" | "No reconocemos 'mascotas' con seguridad", 3 sugerencias y "Ver la lista completa" |

Detalles vistos que no se cambiaron (para no volver a compilar):
- Con "mascotas", la primera sugerencia era "Matera de barro o cerámica" (parecido de letras). **Corregido** en la sección de arriba.
- El saludo de Inicio partía el correo largo. **Corregido**: ahora muestra el primer nombre o la parte del correo antes de la @.

### Pendiente

1. Probar en el celular la pantalla de agradecimiento (chulo dibujado) al enviar un reporte o solicitud.
2. Revisar los datos externos antes de publicar: nombres de programas posconsumo (Pilas con el Ambiente, Ecocómputo, Lumina, Punto Azul, Rueda Verde) y la línea 110 de la UAESP.

### Supuestos y decisiones

- **Voluminosos y escombros** (colchones, muebles, escombros, troncos, vidrios grandes) tienen una categoría propia, "Recolección especial", porque no son posconsumo ni van en ninguna bolsa.
- El botón "Ver puntos de reciclaje cercanos" ya **no se muestra** para residuos especiales, voluminosos o escombros (las ECA no los reciben). Para las bolsas verde y negra se mantiene con el aviso de que las ECA no los reciben.
- **Vidrio roto**: el de botellas y frascos va en la bolsa blanca, envuelto y marcado. Los espejos, ventanas, vasos y vajilla van en la negra. Hay guías que lo mandan todo a la negra; se anotó en la nota del residuo.
- **Aerosoles**: se tratan como residuo especial aunque estén vacíos, porque no siempre se sabe si quedan vacíos (nota en el residuo).
- Los residuos del servidor que también están en la base se muestran una sola vez y mandan su categoría y descripción.

## Dirección legible en los reportes (11/12/2026)

En vez de coordenadas, los reportes muestran una dirección como "Calle 9b #5A-38, Santa Fé, Bogotá, D.C.".

### Hecho y probado

| Qué | Cómo se probó | Resultado |
|---|---|---|
| Módulo nativo propio con el `Geocoder` de Android (hoy `GeocodificadorModule.java` + `GeocodificadorPackage.java`, registrado en `MainApplication.java`; antes en Kotlin) | Compilación y celular | Funciona sin el servicio web de Google Geocoding y sin claves nuevas |
| Elegir en mapa | En el celular | Al tocar el mapa, el panel muestra "📍 Carrera 73a #47-63, Engativá, Bogotá, D.C." y debajo, en pequeño, las coordenadas |
| Formulario de crear reporte y resumen antes de enviar | En el celular | El campo "Dirección o referencia" se llena solo con la dirección (si estaba vacío o tenía el texto automático anterior; lo que escribe el usuario no se toca). Debajo: dirección y coordenadas pequeñas, con "Quitar". Nuevo cuadro "Resumen antes de enviar" con la ubicación que se enviará |
| Se envía al backend sin modificarlo | Reporte de prueba enviado desde el celular + consulta en MySQL | El backend ya tiene el campo `ubicacion` (obligatorio, máx. 255): quedó "Carrera 73a #47-63, Engativá, Bogotá, D.C." con sus coordenadas. El reporte de prueba (id 6) se borró después con `DELETE /Api/6` (queda `activo = 0`, como los otros borrados) |
| Lista de reportes y detalle | En el celular | El reporte 5, guardado como "Coordenadas 4.59187, -74.06750", ahora se ve como "Calle 9b #5A-38, Santa Fé, Bogotá, D.C." en la lista y en el detalle (sin cambiar el dato del servidor) |
| Mini mapa del detalle con la clave de Maps | En el celular | Carga el mapa con el marcador |
| Caché SQLite | Pruebas unitarias | Cada dirección se guarda en `cache_listas` (clave `direccion:lat, lng`, por usuario, se borra al cerrar sesión). Las respuestas vacías no se guardan, para reintentar después |
| Pruebas, tipos y estilo | `npm test`, `npx tsc --noEmit`, `npm run lint` | **79 de 79** (13 nuevas en `__tests__/geocodificacion.test.ts`), sin errores. En una de cuatro ejecuciones Jest mostró el aviso "A worker process has failed to exit gracefully"; no se repitió |
| APK | Una compilación (4 min 14 s), `adb install -r`, copia a Descargas | Success. `C:\Users\laupr\Downloads\EcoBogota-celular.apk` = `app-debug.apk` (`9d2c53b2a24e4a3e…`). Respaldo del anterior: `C:\Users\laupr\Downloads\EcoBogota-celular_anterior_2026-12-11_antes_direccion.apk` |

### Hecho sin probar

- **Usar mi GPS** con la dirección: en interiores el GPS de alta precisión se agotó (20 s), como antes. Con coordenadas del GPS se usa el mismo código que con el mapa, que sí se probó.
- **Sin internet**: debería mostrar "📍 Ubicación aproximada (no se encontró la dirección…)" y enviar "Ubicación aproximada (lat, lng)". Cubierto por pruebas unitarias, no probado en modo avión.
- **Editar** un reporte antiguo con "Coordenadas …": el campo se reemplaza con la dirección encontrada. No se probó en el celular para no cambiar el reporte 5.

### Supuestos y límites

- **Solicitudes de recolección**: no tienen coordenadas (el backend solo guarda `direccion`, que el usuario escribe), así que ahí no había coordenadas que cambiar.
- **Administrador**: usa las mismas pantallas de lista y detalle, así que también ve la dirección.
- El `Geocoder` de Android usa el proveedor del sistema (en este celular, el de Google) y normalmente necesita internet. La dirección es aproximada: puede no coincidir con la placa exacta.
- Los reportes antiguos guardados con coordenadas no se cambian en el servidor; la app solo muestra su dirección.

## Horario referencial de las ECA (11/12/2026)

### Hecho y probado

| Qué | Cómo se probó | Resultado |
|---|---|---|
| Respaldo de `puntos_reciclaje` antes del cambio | `mysqldump` | `C:\proyectos\ProyectoEcobogota2026\respaldos\respaldo_puntos_reciclaje_antes_horario_2026-12-11.sql` (24 filas: 13 ECA + 11 de ejemplo) |
| `horario = 'Horario referencial: 8:00 a. m. a 5:00 p. m.'` en los puntos activos | `UPDATE ... WHERE activo = 1` en una transacción | 13 filas cambiadas; los 11 puntos de ejemplo inactivos conservan su horario anterior |
| La API lo devuelve | `GET /conpre/puntosreciclaje` con token de ciudadano | 13 puntos, todos con el horario nuevo |
| La app lo muestra **sin recompilar** (el horario viene del servidor) | En el celular, con el APK ya instalado | *Puntos > Lista*: lo muestra en las 13 ECA. *Puntos > Mapa*, globo del marcador (detalle): "Horario referencial: 8:00 a. m. a 5:00 p. m." |
| Ajuste del texto en la lista | `tsc`, lint, **66 de 66** pruebas | La lista anteponía "Horario:" y salía "Horario: Horario referencial: …". Nueva función `textoHorario` (`src/utilidades/formato.ts`) que no repite la palabra; prueba nueva |
| Ajuste compilado e instalado | Compilación (3 min 10 s), `adb install -r`, en el celular | La lista muestra "Horario referencial: 8:00 a. m. a 5:00 p. m." sin repetir la palabra. Respaldo del APK anterior: `C:\Users\laupr\Downloads\EcoBogota-celular_anterior_2026-12-11_antes_horario.apk` |


### Supuestos

- Es un horario **referencial** puesto por el equipo, no oficial: se mantienen el aviso de Puntos ("no tienen horario oficial publicado: confirma antes de ir") y las notas del README y de *Acerca de*.
- Si se vuelve a ejecutar `puntos_oficiales_eca.sql`, no cambia el horario de las ECA que ya existen.

## Mejoras: ECA oficiales y clasificación por foto

### 1. Hecho y probado

| # | Qué | Cómo se probó | Resultado |
|---|---|---|---|
| 1 | Respaldo de `puntos_reciclaje` antes de cambiar datos | `mysqldump` | `C:\proyectos\ProyectoEcobogota2026\respaldos\respaldo_puntos_reciclaje_antes_eca_2026-12-11.sql` (11 puntos de ejemplo) |
| 2 | 13 ECA oficiales cargadas con `puntos_oficiales_eca.sql` | `mysql.exe -u root ecobogota` + consultas | 13 activas (`activo = 1`), 11 de ejemplo con `activo = 0` (no se borraron) |
| 3 | La API devuelve solo las ECA | `GET /conpre/puntosreciclaje` con token de ciudadano | **13 puntos, todos ECA**, coordenadas con 7 decimales, horario `null` |
| 4 | Fuente citada (Datos Abiertos Bogotá, CC BY 4.0) | README + pantalla *Perfil > Acerca de y créditos* + enlace en *Puntos* | Visible en el celular, con enlaces al conjunto de datos y a la licencia y los cambios hechos |
| 5 | Puntos: aviso "ECA = bodegas de recicladores, no puntos limpios, sin horario oficial", "Horario: no publicado" | En el celular | Lista con las 13 ECA, aviso visible |
| 6 | Clasificar por foto: botones **Tomar foto** y **Elegir de galería** (mismo `fotoServicio.ts` de los reportes) | En el celular | Cámara (tú la probaste con un termo) y selector de fotos del sistema (sin permiso) funcionan |
| 7 | Reconocimiento en el celular, sin conexión (ML Kit, modelo base dentro del APK) | En el celular + revisión del APK | Funciona; modelo `assets/mlkit_label_default_model/...tflite` y `libmlkitcommonpipeline.so` en el APK. Sin API keys |
| 8 | Relación etiquetas → residuo/categoría, consejos, botón **Ver puntos de reciclaje cercanos** → mapa de Puntos | En el celular | Banano: "Tableware 74 %, Fruit 61 %" → "Podría ser: Restos de comida", con botón para confirmar. Periódicos: "Metal 75 %" → sin resultado (no inventa). Termo con flor al fondo: ahora sin resultado (antes sugería "jardín"; corregido y probado en pruebas unitarias) |
| 9 | Confianza baja / sin coincidencia → mensaje claro + **Buscar por texto** + **Elegir de la lista** | En el celular | La lista se abre y la pantalla baja hasta ella; filtro sin tildes; al elegir muestra caneca, categoría del servidor, consejos y el aviso de que las ECA no reciben residuos que no son aprovechables |
| 10 | Caché SQLite: historial de clasificaciones (tabla `cache_listas`, clave `clasificaciones`) | En el celular: reiniciar la app | "Tus últimas clasificaciones" se mantiene tras cerrar y abrir la app; se borra al cerrar sesión (también al expirar la sesión) |
| 11 | "Ver los más cercanos a mí" (permiso solo al tocar, ubicación aproximada) | En el celular, en interiores | Muestra la ECA más cercana y su distancia en línea recta. Con alta precisión el GPS se agotaba (20 s) en interiores; por eso se cambió a la ubicación aproximada |
| 12 | Tipos | `npx tsc --noEmit` | Sin errores |
| 13 | Estilo | `npm run lint` | 0 errores, 0 advertencias |
| 14 | Pruebas | `npm test` | **65 de 65** (35 nuevas en `__tests__/clasificacionFoto.test.ts`: etiquetas reales del modelo, umbral, fondo, casos medidos en el celular, lista, historial con SQLite simulado, servicio de reconocimiento, distancias, texto de la bolsa especial) |
| 15 | APK debug arm64-v8a | Comando del README (`subst R:`) | **BUILD SUCCESSFUL** (compilación final, con la clave de Maps y el texto de la bolsa especial: 2 min 45 s). Revisado dentro del APK: la meta-data `com.google.android.geo.API_KEY` tiene la clave (ya no `CLAVE_PENDIENTE`) y el bytecode incluye el texto nuevo |
| 16 | APK copiado | SHA-256 | `C:\Users\laupr\Downloads\EcoBogota-celular.apk` = `app-debug.apk` (`03b6a878ce64e6dd…`). Respaldos: `EcoBogota-celular_anterior_2026-12-11_0310.apk` (antes de estas mejoras) y `EcoBogota-celular_anterior_2026-12-11_sin_clave_maps.apk` (versión anterior sin clave), ambos en `C:\Users\laupr\Downloads` |
| 17 | Instalado en el celular | `adb devices` (lo ve) + `adb install -r` | Success; se conservan los datos de la app |
| 19 | Mapa con la clave de Google Maps | En el celular: *Puntos > Mapa* y "Ver los más cercanos a mí" | El mapa carga calles y nombres; "13 puntos en el mapa"; al pedir los cercanos acerca el mapa, muestra tu posición, pinta de azul la ECA más cercana y escribe su nombre, dirección y distancia en línea recta |
| 20 | Texto de la bolsa especial | En el celular: *Residuos > Código de colores* | "Punto de recolección especial" dice: llevarlos a un punto posconsumo (droguerías, almacenes de cadena o jornadas de recolección); las ECA no los reciben |
| 18 | `app/` (Java) y backend sin tocar | `git status`, fechas de archivos | Solo `?? frontend-mobile/`; el código del backend no cambió (solo datos en MySQL) |

### 2. Hecho sin probar

- **Tomar foto** con permiso **rechazado** o bloqueado ("No volver a preguntar"): el permiso de cámara ya estaba concedido en el celular. Usa el mismo código de los reportes.
- Clasificación por foto **sin conexión** (modo avión): el reconocimiento no usa red y el catálogo sale de la caché, pero no se probó con el Wi-Fi apagado.
- Resultado "coincidencia" directa (≥ 70 %) en el celular: ninguna de las fotos probadas llegó a ese umbral en una etiqueta relacionada. Está cubierto por pruebas unitarias.
- Mapas de *Elegir ubicación* y mini mapa del detalle de reportes con la clave nueva (usan la misma clave y librería que el mapa de Puntos, que sí se probó).
- Ubicación **denegada** en "Ver los más cercanos a mí" (el permiso ya estaba concedido).

### 3. Pendiente

La clave de Google Maps y el texto de la bolsa especial ya quedaron hechos y probados (filas 19 y 20).

1. El modelo base de ML Kit reconoce poco los residuos (ver límites en el README). Si se quiere mejorar, la opción sería un modelo propio entrenado con fotos de residuos de Bogotá (ML Kit permite modelos personalizados), que es otro trabajo.
2. Si la app se publica, mencionar en la política de privacidad que ML Kit envía a Google métricas de uso de la librería (no la foto).
3. Observación fuera del alcance: en este celular el botón "Comenzar a reciclar  →" de la pantalla principal muestra la flecha como "’n" (problema de la fuente del teléfono con el carácter →). No se tocó.
4. `GUIA_SUSTENTACION.md` no se actualizó con estas mejoras; la explicación está en el README.

### 4. Supuestos y decisiones

- **Librería**: `@react-native-ml-kit/image-labeling` 2.0.0, modelo base empaquetado (funciona sin conexión, sin claves, sin costo). Su `build.gradle` no declara `namespace`; se le asigna `com.rnmlkit.imagelabeling` desde `android/build.gradle` con `finalizeDsl`, sin modificar `node_modules`.
- **Solo etiquetas sin ambigüedad**: se relacionan solo las que el modelo realmente tiene (verificado contra su lista oficial en una prueba) y que indican un residuo sin dudas. "Cup", "Tableware", "Bag", "Toy", etc. no se relacionan, porque pueden ser de varios materiales.
- **Umbral 70 %** para resultado directo; entre 50 % (mínimo de la librería) y 70 % se ofrece como posible y se pide confirmar. Si otra etiqueta sin relación es más de 15 puntos más fuerte, se asume que la relacionada es el fondo. Ambos valores salieron de las pruebas en el celular y se pueden ajustar en `src/datos/reconocimientoResiduos.ts`.
- **El servidor manda**: si el residuo existe en el catálogo (`GET /conres/residuo`), se usa su categoría; si no, la guía local.
- **Ropa y calzado → bolsa negra** (con el consejo de donar si sirve), porque los textiles no están en la bolsa blanca de Bogotá. **Recibos** de papel térmico → bolsa negra.
- **Botón "Ver puntos de reciclaje cercanos"** se muestra siempre, como pediste, pero si el residuo no es aprovechable aparece el aviso de que las ECA no lo reciben.
- **Caché**: se reutiliza la tabla `cache_listas` (sin tabla nueva) para el historial; no se guarda la foto.
- **Ubicación para "cercanos"**: aproximada (Wi-Fi/red); los reportes siguen usando alta precisión. El mensaje de tiempo agotado ahora es genérico.
- **Permisos**: se amplió el texto de las explicaciones de cámara y ubicación para cubrir los usos nuevos.
- **Emulador**: antes de tu indicación se abrió una vez el AVD `Medium_Phone_API_37.0`; se cerró solo, sin instalar nada útil. Después solo se usó el celular por USB.
- **Compilaciones**: hubo cuatro, todas incrementales. La primera validó ML Kit; la segunda (textos) se instaló para probar; la tercera llevó las correcciones de la prueba; la cuarta, única después de tu indicación de compilar una sola vez al final, agregó la clave de Maps y el texto de la bolsa especial.
- **Fotos de prueba**: se subieron temporalmente al celular tres fotos de Wikimedia Commons (banano, taza, periódicos) y se **borraron** al terminar (archivos y galería). Las capturas de pantalla usadas para revisar la app se borraron del computador.
- **Sesión**: durante la prueba la sesión del ciudadano expiró y se volvió a iniciar con el usuario de prueba (`USUARIOS_PRUEBA.txt`); por eso se borró el historial anterior de ese usuario. En la prueba final la sesión había vuelto a expirar (token vencido) y se inició de nuevo con el mismo usuario. Las capturas de esa prueba (una mostraba tu ubicación) se borraron.
- Sin marcas de agua, firmas, créditos de herramientas ni líneas de coautoría en código, documentos o metadatos. Sin commits ni push.

---

## Entrega anterior (pasos 1–7, misma fecha)

Notas de actualización: el ajuste de coordenadas (`DECIMAL(10,7)`) **ya se aplicó** con aprobación; los 11 puntos de ejemplo de la tabla de abajo ahora están desactivados y reemplazados por las 13 ECA.

### 1. Hecho y probado

| # | Qué | Cómo se probó | Resultado |
|---|---|---|---|
| 1 | Script `C:\proyectos\ProyectoEcobogota2026\datos_ejemplo.sql`: 6 tipos de problema, 4 categorías, 14 residuos, 11 puntos de reciclaje de Bogotá, 5 recompensas | Ejecutado **dos veces** con `mysql.exe -u root ecobogota` | Sin errores y sin duplicados (6/4/14/11/5). La API los devuelve con tildes correctas |
| 2 | Contrato real del backend (rutas, DTO, permisos, estados) | Lectura del código de Spring Boot + `curl` con los usuarios de prueba | Confirmado: `POST /Api`, `PUT/DELETE /Api/{id}`, `POST/GET /Api/{id}/foto`, `/api/...`, `/conrec/recompensas`; 409 del ciudadano fuera de PENDIENTE; 403 en rutas de admin |
| 3 | Servicios de la app (`src/servicios/ecoServicios.ts` y autenticación) contra el backend real | `integracion/backend.integracion.ts` (Jest en Node, URL `http://192.168.80.82:8080`) | **4 de 4 aprobadas**: login ciudadano y admin con rol, catálogos, reporte (crear → foto → editar → admin EN_PROCESO → 409 al ciudadano → eliminar), solicitud (crear → editar → admin EN_PROCESO → eliminar), 403 con mensaje |
| 4 | Backend accesible por la IP del Wi-Fi | `curl http://192.168.80.82:8080/actuator/health` desde el PC | 200 (desde el PC; el celular no se probó) |
| 5 | Tipos | `npx tsc --noEmit` | Sin errores |
| 6 | Estilo | `npm run lint` | 0 errores, 0 advertencias |
| 7 | Pruebas unitarias | `npm test` | **30 de 30** (validaciones, mensajes de error, transiciones, clasificación local, contrato de peticiones) |
| 8 | APK arm64-v8a con URL `http://192.168.80.82:8080` | Comando del README desde `subst R:` | **BUILD SUCCESSFUL** (17 min). `android/app/build/outputs/apk/debug/app-debug.apk`, 75,8 MB. Revisado: incluye el JavaScript nuevo, `libop-sqlite.so`, permisos CAMERA/ubicación y la meta-data de Maps con `CLAVE_PENDIENTE` |
| 9 | App Java y backend sin tocar | `git status` y fechas de archivos del backend | Solo aparece `?? frontend-mobile/`; el código del backend no cambió |

### 2. Hecho sin probar (falta probar en el celular)

El APK compila, pero **no se instaló ni se abrió en un teléfono** en esta sesión. Falta comprobar en el dispositivo:

- Crear reporte con **cámara** (pedir permiso, rechazarlo, "No volver a preguntar" → Abrir ajustes), **galería**, **Quitar foto** y subida real de la foto desde el teléfono (el multipart de React Native se probó solo por código; la ruta y el campo se probaron desde Node).
- **GPS** real (permiso, GPS apagado, tiempo agotado).
- **Mapas**: Puntos de reciclaje (lista/mapa), Elegir ubicación (tocar/arrastrar) y mini mapa del detalle. Sin clave se verán grises.
- Detalle, editar y eliminar reportes y solicitudes desde la interfaz; gestión de estados del administrador con los botones de transición.
- Foto del reporte en el detalle (descarga con el token).
- **Caché SQLite** y aviso "Sin conexión" (apagar el Wi-Fi o el backend y volver a abrir una lista). Cierre de sesión borra la caché del usuario.
- Recompensas, Recomendaciones y Clasificar residuos en pantalla.
- Que el celular llegue al backend por el Wi-Fi (firewall, misma red).

### 3. Pendiente

1. **Clave de Google Maps** (la pegas tú): crearla y restringirla como dice `README.md` (paquete `com.ecobogotamovil`, SHA-1 `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`, solo "Maps SDK for Android"), pegarla en `android/local.properties` (`MAPS_API_KEY=...`) y **volver a compilar** el APK.
2. **Precisión de coordenadas**: el backend guarda `latitud/longitud` como `DECIMAL(38,2)` (≈1 km). Los puntos del mapa y los reportes quedan redondeados. El ajuste está listo en `C:\proyectos\ProyectoEcobogota2026\ajuste_coordenadas.sql` pero **no se ejecutó** (cambia el esquema; requiere aprobación). Después de aplicarlo hay que corregir las coordenadas ya guardadas (por ejemplo, borrando los puntos de ejemplo y volviendo a ejecutar `datos_ejemplo.sql`, o con UPDATE).
3. Instalar el APK en el celular y hacer las pruebas de la sección 2.
4. Mejoras sugeridas para el backend (no se tocó): ruta para listar tipos de problema, validar transiciones de estado en el servidor, saldo de puntos y canje de recompensas, permitir que el admin cree reportes a nombre de un ciudadano, no devolver registros eliminados en las listas.
5. Datos de prueba que quedaron en la base, todos **eliminados lógicamente** (`activo = 0`, no se ven en la app): 4 reportes y 5 solicitudes, más 2 fotos de prueba en `uploads/` del backend. Se pueden borrar a mano si se quiere la base limpia.
6. Espacio en disco: quedan unos 2 GB libres en C:. Las próximas compilaciones son incrementales, pero conviene liberar espacio.

### 4. Supuestos y decisiones tomadas

- **Tipos de problema**: no hay ruta en el backend para listarlos. Se insertaron con id fijos 1–6 (`INSERT IGNORE`, no reemplaza filas existentes) y la app usa un catálogo local con esos mismos id (`src/datos/tiposProblema.ts`).
- **Transiciones**: el backend acepta cualquier estado válido. Se aplicó en la app el orden de `TransicionesEstado.java`, adaptado a los estados reales del backend: PENDIENTE → EN_PROCESO o CANCELADO; EN_PROCESO → RESUELTO (reporte) / COMPLETADA (solicitud) o CANCELADO.
- **Administrador**: no ve "Nuevo reporte/solicitud" porque el backend responde 400 si el admin crea (no tiene a qué ciudadano asignarlo). Sí puede cambiar estados y eliminar.
- **Dueño**: edita y elimina solo en PENDIENTE (igual que el backend, que responde 409 en otro caso). Al editar, la foto nueva reemplaza la anterior; el backend no tiene ruta para quitar una foto ya subida.
- **Título del reporte**: la app Java no lo pide, pero el backend lo exige; se agregó al formulario.
- **Ubicación**: si solo hay coordenadas (GPS o mapa) se envía "Coordenadas lat, lng" como texto, porque el backend exige `ubicacion`.
- **Puntos de reciclaje**: coordenadas aproximadas de lugares reales y conocidos de Bogotá (centros comerciales y parques); conviene verificarlas antes de una demostración pública.
- **Caché**: solo para listas (lectura). Crear, editar y eliminar requieren conexión; no hay cola de envíos pendientes.
- **Recompensas**: se muestra el catálogo; no hay saldo de puntos ni canje porque el backend no los expone.
- **Sin clave de Maps** el build usa `CLAVE_PENDIENTE` para que la app no se cierre; los mapas se ven grises.
- **Compilación**: `react-native-image-picker` se compila con la plataforma 37 (no se descargó la 35, cuya descarga falló por espacio); en `react-native-maps` el aviso de función obsoleta ya no detiene el build (`-Wno-error=deprecated-declarations`). No se modificó `node_modules`.
- Se borraron dos restos que dejó la descarga fallida del SDK 35 (`platforms/android-35` vacío y `.temp`, 104 MB), creados por esta misma sesión.
- `integracion/` se excluyó de `tsconfig.json` porque corre en Node (no en el teléfono); se ejecuta aparte con Jest.
- Se eliminaron `PantallaNuevaSolicitud.tsx` (reemplazada por `PantallaFormularioSolicitud.tsx`) y `PantallaInformativa.tsx` (ya no hay servicios "Próximamente").
- `android/local.properties` se creó con `sdk.dir` y `MAPS_API_KEY=` vacío; está en `.gitignore`.
- No se hicieron commits, push ni merge, no se desactivaron certificados ni antivirus y no hay credenciales en el código (la prueba de integración las lee de variables de entorno).

# EcoBogotá – Frontend móvil (React Native + TypeScript)

Nueva interfaz móvil de EcoBogotá. Convive con la app Android original en Java (carpeta `app/` del repositorio), que no se modificó, y consume el mismo backend Spring Boot por API REST.

Funciones: inicio de sesión y registro, clasificación de residuos por foto (reconocimiento en el celular, sin conexión), por texto o desde una lista, puntos de reciclaje oficiales (ECA) en lista y en mapa de Google con "cerca de mí", reportes ambientales con foto (cámara o galería), GPS y mapa, solicitudes de recolección, detalle/edición/eliminación (dueño, en estado PENDIENTE), gestión de estados para el administrador, recompensas, recomendaciones y caché local SQLite para ver las listas sin conexión.

El estado detallado (hecho y probado, hecho sin probar, pendiente) está en `ESTADO_FINAL.md`.

## Requisitos

- Node.js 22.11 o superior
- JDK 17 (instalado en `C:\Users\laupr\.jdks\jdk-17.0.21.1+2`; React Native 0.89 lo exige)
- Android SDK (Android Studio) con la plataforma 37 y el NDK 28.2, y unos **4 GB libres** en el disco C
- Backend Spring Boot encendido (puerto 8080) con MySQL de XAMPP (base `ecobogota`)
- Clave de Google Maps en `android/local.properties` (ver abajo). Sin clave la app funciona, pero los mapas se ven grises.

Librerías nativas agregadas: `react-native-image-picker` (cámara y galería), `@react-native-community/geolocation` (GPS), `react-native-maps` (Google Maps), `@op-engineering/op-sqlite` (caché SQLite) y `@react-native-ml-kit/image-labeling` 2.0.0 (etiquetado de imágenes de ML Kit con el modelo base incluido en el APK; sin conexión, sin claves y sin costo).

## Datos de ejemplo del backend

El script `C:\proyectos\ProyectoEcobogota2026\datos_ejemplo.sql` agrega tipos de problema, categorías, residuos, 11 puntos de reciclaje de ejemplo y recompensas. **No borra nada** y se puede ejecutar varias veces sin duplicar. Los 11 puntos de ejemplo ya están **desactivados** y reemplazados por las ECA oficiales (ver la sección siguiente); volver a ejecutar este script no los reactiva:

```powershell
cmd /c "C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 ecobogota < C:\proyectos\ProyectoEcobogota2026\datos_ejemplo.sql"
```

Los tipos de problema usan los id 1 a 6, los mismos del catálogo local `src/datos/tiposProblema.ts` (el backend no tiene ruta para listarlos).

Las columnas `latitud`/`longitud` de `puntos_reciclaje` y `reportes` ya están en `DECIMAL(10,7)` en la base local (ajuste aplicado el 11/12/2026; respaldo en `C:\proyectos\ProyectoEcobogota2026\respaldos`).

## Puntos de reciclaje oficiales (ECA)

Los puntos de la app son las **13 Estaciones de Clasificación y Aprovechamiento (ECA)** del POT de Bogotá.

- **Fuente:** Datos Abiertos Bogotá, conjunto de datos «Estación clasificación y aprovechamiento de residuos sólidos. POT Bogotá D.C.» (Decreto 555 de 2021): <https://datosabiertos.bogota.gov.co/dataset/estacion-clasificacion-y-aprovechamiento-de-residuos-solidos-bogota-d-c>
- **Licencia:** Creative Commons Atribución 4.0 Internacional (CC BY 4.0): <https://creativecommons.org/licenses/by/4.0/deed.es>
- **Cambios hechos:** coordenadas convertidas de MAGNA-SIRGAS (cartesianas Bogotá) a latitud/longitud WGS84 y texto de materiales agregado ("Material aprovechable: papel, cartón, plástico, vidrio y metales"). El conjunto de datos no trae horario. El 11/12/2026 el equipo puso a las 13 ECA activas un horario **referencial**, no oficial: "Horario referencial: 8:00 a. m. a 5:00 p. m.".
- La atribución también aparece en la app: *Perfil > Acerca de y créditos* y en el enlace "Fuente: Datos Abiertos Bogotá (CC BY 4.0)" de *Puntos de reciclaje*.

Se cargan con `C:\proyectos\ProyectoEcobogota2026\puntos_oficiales_eca.sql`, que desactiva (`activo = 0`, no borra) los 11 puntos de ejemplo e inserta las 13 ECA si no existen (se puede ejecutar varias veces). Antes de ejecutarlo, respalda la tabla:

```powershell
cmd /c "C:\xampp\mysql\bin\mysqldump.exe -u root --default-character-set=utf8mb4 ecobogota puntos_reciclaje > C:\proyectos\ProyectoEcobogota2026\respaldos\respaldo_puntos_reciclaje.sql"
cmd /c "C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 ecobogota < C:\proyectos\ProyectoEcobogota2026\puntos_oficiales_eca.sql"
```

Horario referencial (después de respaldar la tabla; solo cambia los puntos activos):

```powershell
cmd /c "C:\xampp\mysql\bin\mysql.exe -u root --default-character-set=utf8mb4 ecobogota -e \"UPDATE puntos_reciclaje SET horario = 'Horario referencial: 8:00 a. m. a 5:00 p. m.' WHERE activo = 1;\""
```

**Límites que hay que tener claros:**

- Las ECA son **bodegas de recicladores** definidas en el POT 2021, **no puntos limpios**. Reciben material aprovechable (bolsa blanca); **no** reciben pilas, medicamentos, aceite, aparatos eléctricos, orgánicos ni basura.
- **No tienen horario oficial publicado**: la app muestra el horario referencial que puso el equipo (o "Horario: no publicado" si un punto no tiene horario) y el aviso de Puntos sigue pidiendo confirmar antes de ir.
- La lista es la del POT; puede haber ECA nuevas o cerradas que el conjunto de datos no refleje.
- "Ver los más cercanos a mí" calcula la distancia **en línea recta** (no la ruta), pide la ubicación solo al tocarlo y usa la ubicación **aproximada** (Wi-Fi o red móvil), que responde rápido en interiores; con alta precisión el GPS se agotaba dentro de la casa. Con el mapa gris (sin clave) el resultado se ve en el texto de abajo y en la lista ordenada por distancia.

## Guía de residuos y búsqueda por texto

En *Clasificar residuos > ¿Dónde boto este residuo?* y en la lista *Elegir el residuo de una lista*.

- **Base local** (`src/datos/baseResiduos.ts`): 166 residuos comunes en Bogotá, sin conexión. Cada uno tiene sinónimos en español e inglés, la caneca según el código de colores de Bogotá (**blanca**, **verde**, **negra**), **especial** (peligroso o posconsumo) o **recolección especial** (voluminosos y escombros), cómo prepararlo, por qué no va a la basura común (si aplica), dónde llevarlo y, cuando el dato no es seguro, una nota que lo dice.
- Incluye, entre otros: power bank y baterías de litio, pilas (y de botón), baterías de carro, celulares, cargadores, cables, computadores, electrodomésticos (RAEE), bombillos ahorradores, LED y tubos fluorescentes, termómetros de mercurio, medicamentos, jarabes, jeringas y lancetas, aceite de cocina y de motor, aerosoles, insecticidas, pinturas, solventes, cartuchos de tinta, llantas, colchones, muebles, escombros, icopor, vidrio roto, pañales, tapabocas, material de curación y residuos de mascotas.
- **Búsqueda difusa** (`src/utilidades/busquedaDifusa.ts`, sin librerías): ignora tildes, mayúsculas, plurales ("colchones", "batteries") y palabras de relleno ("mi celular viejo"); tolera errores de escritura ("botela", "celuar", "televicion": una letra en palabras de 5 o 6 letras y dos en las más largas, con la primera letra igual). Si hay empate, muestra primero el residuo más delicado (por ejemplo, "botella con aceite usado" da aceite de cocina, no botella).
- Si encuentra el residuo, muestra la tarjeta completa y "¿Buscabas otro?" con residuos que comparten una palabra (por ejemplo, otras baterías). Si **no lo reconoce**, sugiere los **3 residuos más parecidos** y ofrece la lista completa.
- Los residuos del servidor (`GET /conres/residuo`) que también están en la base se muestran una sola vez y su categoría y descripción mandan; los que solo existen en el servidor se agregan a la lista y a la búsqueda.

**Reglas y límites:**

- Los residuos peligrosos, posconsumo, voluminosos y escombros **nunca se mandan a las ECA** y no muestran el botón del mapa de ECA. Para ellos la app indica puntos posconsumo, jornadas de recolección de la Secretaría Distrital de Ambiente o la empresa de aseo.
- No hay direcciones ni teléfonos inventados. Los programas posconsumo se nombran como ejemplo (Pilas con el Ambiente, Ecocómputo, Lumina, Punto Azul, Rueda Verde) y se pide confirmar el punto. Para voluminosos y escombros se cita la línea 110 que indica la UAESP, con el aviso de confirmarla en uaesp.gov.co. **Estos datos conviene revisarlos antes de publicar la app.**
- Donde no hay certeza se dice (por ejemplo: icopor, aerosoles vacíos, inhaladores, radiografías, cilindros pequeños de gas, extintores, llantas de bicicleta, jeringas).
- Las pruebas (`__tests__/baseResiduos.test.ts`) verifican que haya al menos 150 residuos, que cada sinónimo se encuentre, que los peligrosos tengan "por qué" y "dónde", que ninguno de ellos mencione las ECA y que no haya números de teléfono ni direcciones.

## Clasificar residuos por foto

En *Clasificar residuos*:

1. **Tomar foto** (pide el permiso de cámara en ese momento; si se niega, se explica y se ofrecen la galería, la búsqueda y la lista) o **Elegir de galería** (selector del sistema, sin permiso). Usa el mismo selector de imágenes de los reportes (`src/servicios/fotoServicio.ts`).
2. La foto se analiza **en el celular** con el etiquetado de imágenes de ML Kit (modelo base incluido en el APK). **No necesita internet, no usa claves ni servicios de pago y la foto no sale del teléfono.**
3. Las etiquetas se relacionan con los residuos y categorías de EcoBogotá (`src/datos/reconocimientoResiduos.ts`). Si el residuo existe en el catálogo del servidor, manda su categoría. Se muestra el **objeto probable**, la **confianza**, la **caneca/categoría**, los **consejos de preparación** y el botón **Ver puntos de reciclaje cercanos**, que abre el mapa de Puntos.
4. Si la confianza es menor a **70 %** la app dice que no está segura, muestra la opción posible para que el usuario la confirme y ofrece **buscar por texto** o **elegir de una lista**. Si ninguna etiqueta corresponde a un residuo, lo dice y muestra qué vio el celular. Si otra etiqueta sin relación supera a la relacionada por más de **15 puntos**, se asume que la relacionada es el fondo de la foto: con confianza baja no se sugiere nada y con confianza alta solo se ofrece como posible. **Nunca inventa un resultado.**
5. Las últimas 10 clasificaciones (por foto, por texto o de la lista) se guardan en la **caché SQLite** de la app (tabla `cache_listas`, clave `clasificaciones`, por usuario). No se guarda la foto. Se borran al cerrar sesión. El catálogo de residuos del servidor también queda en caché, así que la clasificación funciona sin conexión.

**Límites:**

- El modelo base reconoce unas 400 etiquetas **generales** en inglés. No distingue materiales (plástico, vidrio, aluminio) ni reconoce "botella", "lata", "pila", "bombillo" o "medicamento". Por eso solo se relacionan etiquetas sin ambigüedad: papel/periódico, recibo, envase de bebida (gaseosa, vino), comida, plantas, aparatos electrónicos (celular, computador, televisor), llanta y ropa/calzado. Lo demás (por ejemplo "Cup", que puede ser de plástico, cartón o cerámica) pide elegir el residuo.
- La librería solo entrega etiquetas con confianza de 50 % o más; la app exige 70 % para dar un resultado directo.
- Resultados reales en el celular (Infinix, 11/12/2026): un banano sobre fondo blanco dio "Tableware" 74 % y "Fruit" 61 % (la app ofrece "Restos de comida" como posible); un montón de periódicos dio "Metal" 75 % (sin resultado: se pide elegir); un termo con una flor al fondo dio "Tableware" 85 % y "Flower" 52 % (sin resultado). En la práctica el reconocimiento ayuda poco y la lista y la búsqueda por texto son la vía principal.
- Es una ayuda, no una certificación: un envase sucio va en la bolsa negra aunque sea de un material aprovechable, y eso no se ve en la foto.
- Privacidad: la imagen se procesa en el teléfono y la app no la sube a ningún servidor. ML Kit incluye el componente de Google para enviar métricas de uso y rendimiento de la librería (no la imagen), según los términos de ML Kit; conviene mencionarlo en una política de privacidad si la app se publica.
- La primera vez que se analiza una foto el modelo tarda un poco más en cargarse; el APK crece unos 14 MB por el modelo (3 MB) y la librería nativa (11 MB, arm64).
- Una prueba (`__tests__/clasificacionFoto.test.ts`) verifica que todas las etiquetas relacionadas existan en la lista oficial del modelo base.

## Caracteres especiales

En algunos celulares la fuente del sistema no tiene ciertos símbolos (en el de pruebas, "→" se veía como "ʼn"). Por eso:

- La flecha de "Comenzar a reciclar" y "Volver al inicio", la de "Ver detalle", el chulo de la pantalla de agradecimiento y las viñetas de los consejos se dibujan con vistas (`src/componentes/Iconos.tsx`), no con caracteres.
- Se reemplazaron "…", "«»", "›" y "≈" por texto simple, y se quitó un carácter invisible (BOM) al inicio de `src/modelos/modelos.ts`.
- Los emojis (📍, 📷, ♻️, 🗺️…) se dejaron: son de Unicode 6 o 7 y Android los muestra desde hace años con su fuente de emojis; en el celular de pruebas se ven bien.
- Los títulos de las tarjetas de Inicio reducen su letra si una palabra no cabe en el ancho (por ejemplo "Recomendaciones" con letra grande), en vez de partirla.
- Una prueba revisa que esos símbolos no vuelvan a aparecer en `src/`.

## Dirección legible en los reportes

Los reportes muestran una dirección ("Calle 68 #87-40, Engativá, Bogotá") en vez de coordenadas: en *Elegir ubicación*, en el formulario (con un resumen antes de enviar), en la lista de reportes y en el detalle.

- **Cómo funciona:** geocodificación inversa con el `Geocoder` del sistema Android, mediante un módulo nativo propio (`android/app/src/main/java/com/ecobogotamovil/GeocodificadorModule.java`). No usa el servicio web de Google Geocoding ni claves (la clave de Maps está restringida a la app Android y solo para Maps SDK).
- **Caché:** cada dirección se guarda en SQLite (`cache_listas`, clave `direccion:lat, lng`, por usuario; se borra al cerrar sesión), así no se repite la consulta.
- **Backend:** la dirección se envía en el campo `ubicacion` del reporte, que ya existía (no se modificó el backend). Las solicitudes de recolección no tienen coordenadas; su dirección la escribe el usuario.
- **Límites:** el Geocoder normalmente necesita internet y da una dirección aproximada. Sin resultado, la app muestra "Ubicación aproximada" con las coordenadas en pequeño y envía "Ubicación aproximada (lat, lng)". Los reportes antiguos guardados como "Coordenadas …" no cambian en el servidor: la app muestra su dirección al verlos.

## Configurar la URL del backend

Edita `src/configuracion/api.ts`:

- Celular físico (valor actual): `http://192.168.80.82:8080`, la IP del computador en el Wi-Fi (revísala con `ipconfig`). El celular y el computador deben estar en la misma red, con el puerto 8080 permitido en el firewall de Windows.
- Emulador de Android Studio: `http://10.0.2.2:8080`, que es el computador visto desde el emulador.
- Producción: la URL HTTPS publicada

La URL queda dentro del APK: si se cambia, hay que volver a compilarlo.

## Clave de Google Maps

La clave **no está en el código**. Gradle la lee de `android/local.properties` (archivo que está en `.gitignore`) y la inserta en el `AndroidManifest.xml` con `manifestPlaceholders`:

```properties
# android/local.properties
MAPS_API_KEY=pega_aqui_tu_clave
```

Si la línea está vacía, el build usa el texto `CLAVE_PENDIENTE`: la app abre normalmente y los mapas quedan grises.

**Estado actual (11/12/2026): configurada.** La clave está en `android\local.properties` (`MAPS_API_KEY`, archivo ignorado por git) y el APK compilado con ella muestra el mapa en el celular. Si cambias la clave, vuelve a compilar.

### Cómo crear la clave y restringirla

1. Entra a [console.cloud.google.com](https://console.cloud.google.com) con la cuenta del equipo y crea (o elige) un proyecto, por ejemplo `EcoBogota`.
2. Google Maps exige una cuenta de facturación vinculada al proyecto. Revisa la tabla de precios vigente de Google Maps Platform antes de activarla y, si quieres, crea una alerta de presupuesto en *Facturación > Presupuestos y alertas*.
3. *APIs y servicios > Biblioteca*: busca **Maps SDK for Android** y pulsa **Habilitar**.
4. *APIs y servicios > Credenciales > Crear credenciales > Clave de API*. Copia la clave.
5. Abre la clave y restríngela:
   - **Restricciones de aplicación**: *Apps para Android* > *Agregar*:
     - Nombre del paquete: `com.ecobogotamovil`
     - Huella SHA-1 del certificado de depuración (`android/app/debug.keystore`):
       `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`
   - **Restricciones de API**: *Restringir clave* > marca solo **Maps SDK for Android**.
   - Guarda.
6. Pega la clave en `android/local.properties` (`MAPS_API_KEY=...`) y vuelve a compilar el APK.

Para obtener la SHA-1 de otro certificado (por ejemplo, el de una versión de producción):

```powershell
& "C:\Users\laupr\.jdks\jdk-17.0.21.1+2\bin\keytool.exe" -list -v -keystore android\app\debug.keystore -alias androiddebugkey -storepass android -keypass android
```

El `debug.keystore` es el certificado de ejemplo de la plantilla de React Native: sirve para pruebas, pero una versión publicada debe firmarse con un certificado propio y agregar su SHA-1 a la clave.

## Verificar el código

```powershell
npm install
npx tsc --noEmit
npm run lint
npm test
```

### Prueba de integración con el backend real (opcional)

`integracion/backend.integracion.ts` usa el mismo código de `src/servicios` contra el backend encendido: login de ciudadano y administrador, catálogos, crear/editar/eliminar reporte con foto, cambio de estado, 409 del ciudadano fuera de PENDIENTE, solicitudes y 403. Crea datos de prueba y los elimina al final. Las credenciales se pasan por variables de entorno (están en `C:\proyectos\ProyectoEcobogota2026\USUARIOS_PRUEBA.txt`):

```powershell
$env:ECO_CORREO_CIUDADANO = "..."; $env:ECO_CLAVE_CIUDADANO = "..."
$env:ECO_CORREO_ADMIN = "...";     $env:ECO_CLAVE_ADMIN = "..."
$env:ECO_URL = "http://localhost:8080"   # opcional; por defecto usa la URL de src/configuracion/api.ts
npx jest --testMatch "**/integracion/*.integracion.ts" --runInBand
```

## Compilar el APK (Windows)

Hay dos obstáculos propios de este equipo:

1. **Rutas largas.** El proyecto está dentro de OneDrive y el código nativo genera rutas de más de 260 caracteres. Se compila desde una unidad virtual corta (no mueve archivos y desaparece al reiniciar):

   ```powershell
   subst R: "C:\Users\laupr\OneDrive\Escritorio\Computacion_Movil_EcoBogota\frontend-mobile"
   ```

2. **Certificados del antivirus.** Gradle no confía en el certificado que pone el antivirus. Se usa un almacén con los certificados del JDK más las raíces de confianza de Windows (no se desactiva ninguna validación). Para crearlo, ver la sección 13 de `GUIA_SUSTENTACION.md`. Ya está creado en `C:\Users\laupr\.jdks\cacerts-windows.jks`.

Compilación para el celular (arm64-v8a):

```powershell
cd R:\android
$env:JAVA_HOME = "C:\Users\laupr\.jdks\jdk-17.0.21.1+2"
$env:GRADLE_OPTS = "-Djavax.net.ssl.trustStore=C:/Users/laupr/.jdks/cacerts-windows.jks -Djavax.net.ssl.trustStorePassword=changeit"
& "$env:USERPROFILE\.gradle\wrapper\dists\gradle-9.6.0-bin\42k10rwplmzkhuboz9kdazi7s\gradle-9.6.0\bin\gradle.bat" assembleDebug -PreactNativeArchitectures=arm64-v8a "-Porg.gradle.java.installations.paths=$env:JAVA_HOME" "-Dorg.gradle.jvmargs=-Xmx3072m $env:GRADLE_OPTS"
```

Para el emulador se cambia `arm64-v8a` por `x86_64` (y la URL, ver arriba).

**Versión optimizada (release)**, la que se instala en el celular para probar el rendimiento: mismo comando cambiando `assembleDebug` por `assembleRelease`. El APK queda en `android/app/build/outputs/apk/release/app-release.apk`.

- Hermes activo (`hermesEnabled=true`) y JavaScript minificado y precompilado a bytecode; sin las herramientas de desarrollo de la versión debug.
- Se firma con la misma clave de depuración (`android/app/debug.keystore`), así que se instala encima de la versión debug con `adb install -r` sin perder datos, y la clave de Maps sigue valiendo.
- `android/app/src/main/res/xml/network_security_config.xml` permite HTTP hacia el backend local (la versión release lo bloquea por defecto). En un despliegue real el backend debería usar HTTPS.
- R8/ProGuard (minificar el Java) sigue apagado (`enableProguardInReleaseBuilds = false`): ML Kit, Maps, Keychain, op-sqlite y el módulo propio del Geocoder usan reflexión y necesitarían reglas de ProGuard probadas una por una.

Se usa el Gradle 9.6.0 ya descargado porque la descarga del Gradle del wrapper (`gradlew.bat`) se corta en este equipo. La primera compilación con las librerías nativas nuevas tarda (en este equipo, más de 30 minutos); las siguientes son mucho más rápidas.

Ajustes de compilación hechos para las librerías nuevas (sin tocar `node_modules`):

- `android/build.gradle`: `react-native-image-picker` pide la plataforma 35 del SDK; se compila con la 37 del proyecto (`finalizeDsl`), así no hay que descargar otra plataforma.
- `android/app/build.gradle`: `react-native-maps` trae C++ generado que usa una función marcada como obsoleta en React Native 0.89; con `-Wno-error=deprecated-declarations` el aviso sigue apareciendo pero ya no detiene la compilación.
- `android/app/build.gradle`: lectura de `MAPS_API_KEY` desde `local.properties`.
- Código nativo propio solo en Java (`MainActivity`, `MainApplication`, `GeocodificadorModule`, `GeocodificadorPackage`); el módulo `app` ya no aplica el plugin de Kotlin. El `classpath` de Kotlin de `android/build.gradle` se mantiene porque las librerías de React Native que usa la app están escritas en Kotlin (ver `ESTADO_FINAL.md`).
- `android/build.gradle`: `@react-native-ml-kit/image-labeling` no declara `namespace` (Android Gradle Plugin 8+ lo exige); se le asigna `com.rnmlkit.imagelabeling` con `finalizeDsl` y se compila con la plataforma 37.

El APK queda en `android/app/build/outputs/apk/debug/app-debug.apk`. Incluye el JavaScript, así que funciona sin Metro.

## Instalar en el celular

Opción A, por cable USB:

1. En el celular activa Opciones de desarrollador > Depuración USB y conéctalo al computador (acepta el aviso de confianza).
2. Ejecuta:

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r R:\android\app\build\outputs\apk\debug\app-debug.apk
```

Opción B, sin cable: copia `app-debug.apk` al celular (USB, Drive o WhatsApp), ábrelo y permite "instalar apps desconocidas".

Antes de abrir la app:

- Enciende el backend Spring Boot en el puerto 8080 (`C:\proyectos\ProyectoEcobogota2026\INICIAR_BACKEND.ps1`).
- Celular y computador en la misma red Wi-Fi.
- Permite el puerto 8080 en el firewall de Windows (como administrador): `netsh advfirewall firewall add rule name="EcoBogota 8080" dir=in action=allow protocol=TCP localport=8080`
- Prueba desde el navegador del celular `http://192.168.80.82:8080/actuator/health`; si responde, la app también llegará.

## Permisos

La app pide permisos **solo al usarlos**:

- Cámara: al tocar "Tomar foto" (en un reporte o en Clasificar residuos). Si se niega, se explica y se puede elegir de la galería, enviar el reporte sin foto o, al clasificar, buscar el residuo por texto o en la lista; si se bloqueó ("No volver a preguntar"), se ofrece abrir los ajustes.
- Ubicación: al tocar "Usar mi GPS", "Ir a mi ubicación" o "Ver los más cercanos a mí". Si se niega, se escribe la dirección, se elige el punto en el mapa o se revisa la lista de puntos por localidad.
- Galería: usa el selector de fotos del sistema, que no necesita permiso.

Consulta `GUIA_SUSTENTACION.md` para la explicación completa.

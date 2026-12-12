// Configuración de los mapas (react-native-maps con Google Maps).
// La clave de Google Maps NO está en el código: se lee de android/local.properties (MAPS_API_KEY)
// y Gradle la pone en el AndroidManifest con manifestPlaceholders.

// Vista inicial: Bogotá completa.
export const REGION_BOGOTA = {
  latitude: 4.65,
  longitude: -74.1,
  latitudeDelta: 0.3,
  longitudeDelta: 0.3,
};

// Acercamiento al mostrar un solo punto (detalle de reporte o ubicación elegida).
export const DELTA_CERCANO = 0.01;

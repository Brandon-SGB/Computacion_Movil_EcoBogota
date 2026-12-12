import Geolocation, { GeolocationError } from '@react-native-community/geolocation';
import { Coordenadas } from '../modelos/modelos';

// Lee la posición actual una sola vez.
// El permiso se pide antes con pedirPermiso('ubicacion'); aquí solo se consulta la ubicación.
// - Alta precisión (GPS), para marcar un reporte: puede tardar en interiores.
// - Aproximada (Wi-Fi o red móvil), para buscar puntos cercanos: responde rápido y basta para
//   comparar distancias de kilómetros.
export const obtenerUbicacionActual = (precision: 'alta' | 'aproximada' = 'alta'): Promise<Coordenadas> =>
  new Promise((resolver, rechazar) => {
    Geolocation.getCurrentPosition(
      posicion =>
        resolver({
          latitud: posicion.coords.latitude,
          longitud: posicion.coords.longitude,
        }),
      (error: GeolocationError) => rechazar(new Error(mensajeErrorUbicacion(error))),
      precision === 'alta'
        ? { enableHighAccuracy: true, timeout: 20000, maximumAge: 10000 }
        : { enableHighAccuracy: false, timeout: 15000, maximumAge: 120000 },
    );
  });

// Traduce los códigos de error del GPS a mensajes claros.
const mensajeErrorUbicacion = (error: GeolocationError): string => {
  switch (error.code) {
    case 1:
      return 'No hay permiso para usar la ubicación. Actívalo en los ajustes de la app.';
    case 2:
      return 'No se pudo obtener la ubicación. Revisa que el GPS esté encendido.';
    case 3:
      return 'La ubicación tardó demasiado. Intenta de nuevo en un lugar abierto.';
    default:
      return 'No se pudo obtener la ubicación.';
  }
};

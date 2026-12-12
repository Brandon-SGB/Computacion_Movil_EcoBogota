import type { Region } from 'react-native-maps';
import { PuntoReciclaje } from '../modelos/modelos';

// ¿El punto está en la zona visible del mapa? Con medio ancho de margen a cada lado, para que los
// marcadores ya estén dibujados al mover un poco el mapa.
export const estaEnZona = (punto: PuntoReciclaje, zona: Region): boolean =>
  Math.abs(Number(punto.latitud) - zona.latitude) <= zona.latitudeDelta &&
  Math.abs(Number(punto.longitud) - zona.longitude) <= zona.longitudeDelta;

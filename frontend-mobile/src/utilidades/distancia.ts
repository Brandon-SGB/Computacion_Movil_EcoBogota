import { Coordenadas, PuntoReciclaje } from '../modelos/modelos';

const RADIO_TIERRA_KM = 6371;

const aRadianes = (grados: number): number => (grados * Math.PI) / 180;

// Distancia en línea recta entre dos coordenadas (fórmula de haversine), en kilómetros.
export const distanciaKm = (a: Coordenadas, b: Coordenadas): number => {
  const dLat = aRadianes(b.latitud - a.latitud);
  const dLng = aRadianes(b.longitud - a.longitud);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(aRadianes(a.latitud)) * Math.cos(aRadianes(b.latitud)) * Math.sin(dLng / 2) ** 2;
  return 2 * RADIO_TIERRA_KM * Math.asin(Math.sqrt(h));
};

export interface PuntoConDistancia {
  punto: PuntoReciclaje;
  distanciaKm: number;
}

// Ordena los puntos con coordenadas del más cercano al más lejano.
export const puntosMasCercanos = (origen: Coordenadas, puntos: PuntoReciclaje[]): PuntoConDistancia[] =>
  puntos
    .filter(punto => punto.latitud != null && punto.longitud != null)
    .map(punto => ({
      punto,
      distanciaKm: distanciaKm(origen, { latitud: Number(punto.latitud), longitud: Number(punto.longitud) }),
    }))
    .sort((a, b) => a.distanciaKm - b.distanciaKm);

// Texto corto de una distancia: "850 m" o "3,2 km".
export const textoDistancia = (km: number): string =>
  km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1).replace('.', ',')} km`;

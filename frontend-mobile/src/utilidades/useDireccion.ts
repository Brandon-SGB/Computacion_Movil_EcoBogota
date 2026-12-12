import { useEffect, useState } from 'react';
import { useSesion } from '../contexto/SesionContexto';
import { Coordenadas } from '../modelos/modelos';
import { direccionDeCoordenadas, textoCoordenadasCortas } from '../servicios/geocodificacionServicio';

export type EstadoDireccion =
  | { tipo: 'sin_coordenadas' }
  | { tipo: 'buscando' }
  | { tipo: 'encontrada'; direccion: string }
  | { tipo: 'sin_resultado' };

// Busca la dirección legible de unas coordenadas (caché SQLite y Geocoder de Android).
// "espera" retrasa la consulta (ms) para no consultar mientras se arrastra el marcador.
export const useDireccion = (coordenadas: Coordenadas | null, espera = 0): EstadoDireccion => {
  const { sesion } = useSesion();
  const ambito = sesion?.correo ?? 'publico';
  const [estado, setEstado] = useState<EstadoDireccion>({ tipo: 'sin_coordenadas' });
  // Se compara por el texto de las coordenadas, no por el objeto, para no repetir consultas.
  const clave = coordenadas ? textoCoordenadasCortas(coordenadas) : null;

  useEffect(() => {
    if (!coordenadas || !clave) {
      setEstado({ tipo: 'sin_coordenadas' });
      return;
    }
    let vigente = true;
    setEstado({ tipo: 'buscando' });
    const temporizador = setTimeout(() => {
      direccionDeCoordenadas(ambito, coordenadas).then(direccion => {
        if (vigente) {
          setEstado(direccion ? { tipo: 'encontrada', direccion } : { tipo: 'sin_resultado' });
        }
      });
    }, espera);
    return () => {
      vigente = false;
      clearTimeout(temporizador);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- "clave" representa las coordenadas
  }, [clave, ambito, espera]);

  return estado;
};

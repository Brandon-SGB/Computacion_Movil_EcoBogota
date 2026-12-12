import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { esErrorDeConexion, obtenerMensajeError } from '../servicios/clienteApi';
import { guardarEnCache, leerDeCache } from '../almacenamiento/cacheLocal';
import { estaVigente, guardarEnMemoria, leerDeMemoria, pedirUnaVez } from '../almacenamiento/cacheMemoria';
import { useSesion } from '../contexto/SesionContexto';

// Hook reutilizable para cualquier lista del servidor:
// - controla los estados de carga, error y datos, y permite reintentar;
// - vuelve a consultar cada vez que la pantalla se muestra (por ejemplo, al volver de editar);
// - si se indica una clave de caché:
//   · muestra de inmediato la última copia en memoria (sin pantalla de carga) y la actualiza por
//     detrás; los catálogos recientes no se vuelven a pedir (ver cacheMemoria.ts);
//   · guarda la respuesta en SQLite y, si no hay conexión, muestra la última copia guardada con el
//     aviso "sin conexión".
export const useConsulta = <T,>(consultar: () => Promise<T[]>, claveCache?: string) => {
  const { sesion } = useSesion();
  const ambito = sesion?.correo ?? 'publico';
  const enMemoria = claveCache ? leerDeMemoria<T>(ambito, claveCache) : null;
  const [datos, setDatos] = useState<T[]>(enMemoria?.datos ?? []);
  const [estaCargando, setEstaCargando] = useState(!enMemoria);
  const [mensajeError, setMensajeError] = useState('');
  // Fecha de la copia guardada cuando se muestran datos sin conexión; null si son datos del servidor.
  const [fechaCache, setFechaCache] = useState<number | null>(null);
  // Evita mostrar el indicador de carga completo cuando ya hay datos en pantalla.
  const yaCargo = useRef(!!enMemoria);

  const cargar = useCallback(async (forzar = false): Promise<void> => {
    if (!forzar && claveCache && estaVigente(ambito, claveCache)) {
      return;
    }
    try {
      if (!yaCargo.current) {
        setEstaCargando(true);
      }
      setMensajeError('');
      const respuesta = claveCache ? await pedirUnaVez(ambito, claveCache, consultar) : await consultar();
      setDatos(respuesta);
      setFechaCache(null);
      if (claveCache) {
        guardarEnMemoria(ambito, claveCache, respuesta);
        await guardarEnCache(ambito, claveCache, respuesta);
      }
    } catch (error) {
      const guardado =
        claveCache && esErrorDeConexion(error) ? await leerDeCache<T>(ambito, claveCache) : null;
      if (guardado) {
        setDatos(guardado.datos);
        setFechaCache(guardado.fecha);
      } else {
        setMensajeError(obtenerMensajeError(error));
      }
    } finally {
      yaCargo.current = true;
      setEstaCargando(false);
    }
  }, [consultar, claveCache, ambito]);

  // Se ejecuta al abrir la pantalla y cada vez que se vuelve a ella.
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  // "Reintentar" y "deslizar para actualizar" siempre consultan al servidor.
  const recargar = useCallback(() => {
    cargar(true);
  }, [cargar]);

  return { datos, estaCargando, mensajeError, fechaCache, recargar };
};

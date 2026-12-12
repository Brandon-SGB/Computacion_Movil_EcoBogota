import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Sesion } from '../modelos/modelos';
import {
  borrarSesion,
  guardarSesion,
  leerSesion,
} from '../almacenamiento/almacenamientoSeguro';
import { borrarCacheUsuario } from '../almacenamiento/cacheLocal';
import { borrarMemoriaUsuario } from '../almacenamiento/cacheMemoria';
import { guardarNombreLocal, leerNombreLocal } from '../almacenamiento/nombresLocales';
import {
  establecerToken,
  registrarAlExpirarSesion,
} from '../servicios/clienteApi';
import { iniciarSesion as iniciarSesionApi } from '../servicios/autenticacionServicio';

interface ValorSesion {
  sesion: Sesion | null;
  estaRestaurando: boolean;
  sesionExpirada: boolean;
  iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
  cerrarSesion: () => Promise<void>;
  // "Cambiar mi nombre" en Perfil.
  guardarNombre: (nombre: string) => Promise<void>;
}

const SesionContexto = createContext<ValorSesion | undefined>(undefined);

// Mantiene la sesión de toda la app y decide qué pantallas se pueden ver.
export const ProveedorSesion = ({ children }: { children: ReactNode }) => {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [estaRestaurando, setEstaRestaurando] = useState(true);
  const [sesionExpirada, setSesionExpirada] = useState(false);
  // Correo de la sesión actual, para borrar su caché local al salir.
  const correoActual = useRef<string | null>(null);

  // Cierra la sesión: borra el token en memoria, en el almacenamiento seguro y la caché del usuario.
  const cerrarSesion = useCallback(async (): Promise<void> => {
    const correo = correoActual.current;
    correoActual.current = null;
    establecerToken(null);
    setSesion(null);
    await borrarSesion();
    if (correo) {
      borrarMemoriaUsuario(correo);
      await borrarCacheUsuario(correo);
    }
  }, []);

  // Al abrir la app se recupera la sesión guardada, si existe.
  useEffect(() => {
    const restaurar = async (): Promise<void> => {
      const leida = await leerSesion();
      // Sesiones guardadas sin nombre: se completa con el guardado en el registro (por correo).
      const guardada =
        leida && !leida.nombre
          ? { ...leida, nombre: await leerNombreLocal(leida.correo) }
          : leida;
      if (guardada) {
        establecerToken(guardada.token);
        correoActual.current = guardada.correo;
        setSesion(guardada);
      }
      setEstaRestaurando(false);
    };
    restaurar();
  }, []);

  // Ante un 401 el cliente API pide cerrar la sesión y se avisa en el login.
  useEffect(() => {
    registrarAlExpirarSesion(() => {
      setSesionExpirada(true);
      cerrarSesion();
    });
  }, [cerrarSesion]);

  const iniciarSesion = useCallback(
    async (correo: string, contrasena: string): Promise<void> => {
      const nuevaSesion = await iniciarSesionApi(correo, contrasena);
      await guardarSesion(nuevaSesion);
      establecerToken(nuevaSesion.token);
      correoActual.current = nuevaSesion.correo;
      setSesionExpirada(false);
      setSesion(nuevaSesion);
    },
    [],
  );

  // Guarda el nombre en el teléfono (por correo, sobrevive al cierre de sesión) y en la sesión actual.
  const guardarNombre = useCallback(
    async (nombre: string): Promise<void> => {
      const limpio = nombre.trim();
      if (!sesion || !limpio) {
        return;
      }
      const conNombre = { ...sesion, nombre: limpio };
      await guardarNombreLocal(sesion.correo, limpio);
      await guardarSesion(conNombre);
      setSesion(conNombre);
    },
    [sesion],
  );

  const valor = useMemo(
    () => ({
      sesion, estaRestaurando, sesionExpirada,
      iniciarSesion, cerrarSesion, guardarNombre,
    }),
    [sesion, estaRestaurando, sesionExpirada, iniciarSesion, cerrarSesion, guardarNombre],
  );

  return (
    <SesionContexto.Provider value={valor}>{children}</SesionContexto.Provider>
  );
};

// Acceso sencillo a la sesión desde cualquier pantalla.
export const useSesion = (): ValorSesion => {
  const contexto = useContext(SesionContexto);
  if (!contexto) {
    throw new Error('useSesion debe usarse dentro de ProveedorSesion');
  }
  return contexto;
};

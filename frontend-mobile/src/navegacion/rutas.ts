import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Coordenadas, Reporte, Solicitud } from '../modelos/modelos';

// Pantallas de la app y los parámetros que recibe cada una.
export type RutasApp = {
  InicioSesion: undefined;
  Registro: undefined;
  Principal: undefined;
  Residuos: undefined;
  // vista 'mapa' abre directamente el mapa (por ejemplo, desde Clasificar residuos).
  Puntos: { vista?: 'lista' | 'mapa' } | undefined;
  Reportes: undefined;
  // Sin reporte = crear; con reporte = editar. ubicacionElegida llega desde el mapa.
  FormularioReporte: { reporte?: Reporte; ubicacionElegida?: Coordenadas } | undefined;
  DetalleReporte: { reporte: Reporte };
  SeleccionarUbicacion: { inicial?: Coordenadas } | undefined;
  Solicitudes: undefined;
  // Sin solicitud = crear; con solicitud = editar.
  FormularioSolicitud: { solicitud?: Solicitud } | undefined;
  DetalleSolicitud: { solicitud: Solicitud };
  Recompensas: undefined;
  GuiaPuntos: undefined;
  Recomendaciones: undefined;
  Agradecimiento: { mensaje: string };
  Perfil: undefined;
  AcercaDe: undefined;
};

export type PropiedadesPantalla<Nombre extends keyof RutasApp> =
  NativeStackScreenProps<RutasApp, Nombre>;

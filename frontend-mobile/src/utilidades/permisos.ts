import { Alert, Keyboard, Linking, PermissionsAndroid, Platform, Permission } from 'react-native';
import { cerrarTeclado } from './teclado';

export type ResultadoPermiso = 'concedido' | 'denegado' | 'bloqueado';
export type TipoPermiso = 'camara' | 'ubicacion';

export const PERMISOS: Record<TipoPermiso, { lista: Permission[]; titulo: string; mensaje: string }> = {
  camara: {
    lista: [PermissionsAndroid.PERMISSIONS.CAMERA],
    titulo: 'Permiso de cámara',
    mensaje: 'EcoBogotá usa la cámara solo para tomar la foto de un reporte o del residuo que quieres clasificar.',
  },
  ubicacion: {
    lista: [
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
    ],
    titulo: 'Permiso de ubicación',
    mensaje: 'EcoBogotá usa tu ubicación solo para marcar dónde está el problema que reportas o para mostrarte los puntos de reciclaje cercanos.',
  },
};

// Pide un permiso en el momento en que se necesita (al tocar el botón), nunca al abrir la app.
// - concedido: se puede usar la función.
// - denegado: el usuario dijo que no; se le explica y puede volver a intentarlo.
// - bloqueado: marcó "No volver a preguntar" (o lo negó dos veces); solo se activa desde los ajustes.
// En iOS el sistema pide el permiso por su cuenta al abrir la cámara o leer la ubicación, con los
// textos de Info.plist; si se niega, la cámara o el GPS devuelven un error con mensaje claro.
// Antes se cierra el teclado para que no se reabra detrás del diálogo.
export const pedirPermiso = async (tipo: TipoPermiso): Promise<ResultadoPermiso> => {
  await cerrarTeclado();
  if (Platform.OS !== 'android') {
    return 'concedido';
  }
  const { lista } = PERMISOS[tipo];
  try {
    const resultados = await PermissionsAndroid.requestMultiple(lista);
    const valores = lista.map(permiso => resultados[permiso]);
    // Para la ubicación basta con la aproximada si el usuario no concede la precisa.
    if (valores.includes(PermissionsAndroid.RESULTS.GRANTED)) {
      return 'concedido';
    }
    if (valores.includes(PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN)) {
      return 'bloqueado';
    }
    return 'denegado';
  } catch {
    // Si el sistema no pudo mostrar el diálogo (por ejemplo, la app pasó a segundo plano),
    // se trata como negado: la pantalla explica la alternativa y la app sigue funcionando.
    return 'denegado';
  }
};

// Muestra el mensaje adecuado cuando el permiso no se concede.
// Si se pasa "reintentar", el aviso ofrece "Permitir" para volver a mostrar el diálogo del sistema.
export const explicarPermisoRechazado = (
  tipo: TipoPermiso,
  resultado: ResultadoPermiso,
  alternativa: string,
  reintentar?: () => void,
): void => {
  const { titulo, mensaje } = PERMISOS[tipo];
  // El teclado no debe quedar abierto (ni reabrirse) detrás del aviso.
  Keyboard.dismiss();
  if (resultado === 'bloqueado') {
    Alert.alert(titulo, `${mensaje} Está bloqueado: actívalo en los ajustes de la app. ${alternativa}`, [
      { text: 'Ahora no', style: 'cancel' },
      { text: 'Abrir ajustes', onPress: () => Linking.openSettings() },
    ]);
    return;
  }
  const texto = `${mensaje} Sin este permiso: ${alternativa}`;
  if (reintentar) {
    Alert.alert(titulo, texto, [
      { text: 'Ahora no', style: 'cancel' },
      { text: 'Permitir', onPress: reintentar },
    ]);
    return;
  }
  Alert.alert(titulo, texto);
};

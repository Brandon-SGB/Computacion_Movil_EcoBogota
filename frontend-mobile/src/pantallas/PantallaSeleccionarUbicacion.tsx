import React, { useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import MapView, { MapPressEvent, Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Boton } from '../componentes/Boton';
import { DELTA_CERCANO, REGION_BOGOTA } from '../configuracion/mapa';
import { colores } from '../estilos/colores';
import { Coordenadas } from '../modelos/modelos';
import { PropiedadesPantalla } from '../navegacion/rutas';
import { textoCoordenadasCortas } from '../servicios/geocodificacionServicio';
import { obtenerUbicacionActual } from '../servicios/ubicacionServicio';
import { explicarPermisoRechazado, pedirPermiso } from '../utilidades/permisos';
import { useDireccion } from '../utilidades/useDireccion';

// Mapa para elegir dónde está el problema del reporte: se toca el mapa o se arrastra el marcador.
// Al confirmar, vuelve al formulario con las coordenadas elegidas.
export const PantallaSeleccionarUbicacion = ({ navigation, route }: PropiedadesPantalla<'SeleccionarUbicacion'>) => {
  const inicial = route.params?.inicial;
  const mapa = useRef<MapView>(null);
  const [punto, setPunto] = useState<Coordenadas | null>(inicial ?? null);
  const [buscandoGps, setBuscandoGps] = useState(false);
  // Espera 600 ms tras tocar o arrastrar antes de buscar la dirección.
  const estadoDireccion = useDireccion(punto, 600);

  const alTocarMapa = (evento: MapPressEvent): void => {
    const { latitude, longitude } = evento.nativeEvent.coordinate;
    setPunto({ latitud: latitude, longitud: longitude });
  };

  // Centra el mapa en la posición actual (pide el permiso en este momento).
  const irAMiUbicacion = async (): Promise<void> => {
    const permiso = await pedirPermiso('ubicacion');
    if (permiso !== 'concedido') {
      explicarPermisoRechazado('ubicacion', permiso, 'toca el mapa para marcar el lugar.', irAMiUbicacion);
      return;
    }
    try {
      setBuscandoGps(true);
      const actual = await obtenerUbicacionActual();
      setPunto(actual);
      mapa.current?.animateToRegion({
        latitude: actual.latitud,
        longitude: actual.longitud,
        latitudeDelta: DELTA_CERCANO,
        longitudeDelta: DELTA_CERCANO,
      });
    } catch (error) {
      Alert.alert('Ubicación', error instanceof Error ? error.message : 'No se pudo obtener la ubicación.');
    } finally {
      setBuscandoGps(false);
    }
  };

  const confirmar = (): void => {
    if (!punto) {
      Alert.alert('Ubicación', 'Toca el mapa para marcar dónde está el problema.');
      return;
    }
    // merge: conserva los demás parámetros del formulario (por ejemplo, el reporte que se edita).
    navigation.popTo('FormularioReporte', { ubicacionElegida: punto }, { merge: true });
  };

  return (
    <View style={estilos.pantalla}>
      <MapView
        ref={mapa}
        provider={PROVIDER_GOOGLE}
        style={estilos.mapa}
        initialRegion={
          inicial
            ? { latitude: inicial.latitud, longitude: inicial.longitud, latitudeDelta: DELTA_CERCANO, longitudeDelta: DELTA_CERCANO }
            : REGION_BOGOTA
        }
        onPress={alTocarMapa}>
        {punto && (
          <Marker
            coordinate={{ latitude: punto.latitud, longitude: punto.longitud }}
            draggable
            onDragEnd={evento => {
              const { latitude, longitude } = evento.nativeEvent.coordinate;
              setPunto({ latitud: latitude, longitud: longitude });
            }}
            title="Ubicación del reporte"
          />
        )}
      </MapView>
      <View style={estilos.panel}>
        <Text style={estilos.texto} accessibilityLiveRegion="polite">
          {!punto
            ? 'Toca el mapa para marcar el lugar del problema.'
            : estadoDireccion.tipo === 'encontrada'
              ? `📍 ${estadoDireccion.direccion}`
              : estadoDireccion.tipo === 'sin_resultado'
                ? '📍 Ubicación aproximada (no se encontró la dirección)'
                : 'Buscando la dirección...'}
        </Text>
        {punto ? <Text style={estilos.coordenadas}>{textoCoordenadasCortas(punto)}</Text> : null}
        <Boton texto="📍 Ir a mi ubicación" variante="contorno" alPresionar={irAMiUbicacion} estaCargando={buscandoGps} />
        <Boton texto="Confirmar ubicación" alPresionar={confirmar} deshabilitado={!punto} />
      </View>
    </View>
  );
};

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.grisClaro },
  mapa: { flex: 1 },
  panel: { padding: 16, backgroundColor: colores.blanco },
  texto: { color: colores.grisOscuro, textAlign: 'center', fontSize: 16, fontWeight: '600' },
  coordenadas: { color: colores.grisTexto, textAlign: 'center', fontSize: 11, marginBottom: 4 },
});

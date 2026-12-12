import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Callout, Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { AvisoSinConexion } from '../componentes/AvisoSinConexion';
import { Boton } from '../componentes/Boton';
import { ListaConEstado } from '../componentes/ListaConEstado';
import { SelectorOpciones } from '../componentes/SelectorOpciones';
import { TarjetaDato } from '../componentes/TarjetaDato';
import { REGION_BOGOTA } from '../configuracion/mapa';
import { colores } from '../estilos/colores';
import { Coordenadas, PuntoReciclaje } from '../modelos/modelos';
import { PropiedadesPantalla } from '../navegacion/rutas';
import { obtenerPuntosReciclaje } from '../servicios/ecoServicios';
import { obtenerUbicacionActual } from '../servicios/ubicacionServicio';
import { distanciaKm, puntosMasCercanos, textoDistancia } from '../utilidades/distancia';
import { textoHorario } from '../utilidades/formato';
import { explicarPermisoRechazado, pedirPermiso } from '../utilidades/permisos';
import { useConsulta } from '../utilidades/useConsulta';
import { estaEnZona } from '../utilidades/zonaMapa';

type Vista = 'lista' | 'mapa';

const VISTAS = [
  { valor: 'lista' as const, texto: '📋 Lista' },
  { valor: 'mapa' as const, texto: '🗺️ Mapa' },
];

// Acercamiento al centrar el mapa en el usuario: se ven unos kilómetros a la redonda.
const DELTA_ALREDEDOR = 0.06;

// Puntos de reciclaje reales: GET /conpre/puntosreciclaje, en lista o en el mapa de Google.
// Son las Estaciones de Clasificación y Aprovechamiento (ECA) del POT de Bogotá (Datos Abiertos
// Bogotá, CC BY 4.0). "Cerca de mí" pide la ubicación solo al tocarlo y ordena por distancia.
export const PantallaPuntos = ({ navigation, route }: PropiedadesPantalla<'Puntos'>) => {
  const consulta = useConsulta<PuntoReciclaje>(obtenerPuntosReciclaje, 'puntos');
  const [vista, setVista] = useState<Vista>(route.params?.vista ?? 'lista');
  const [miUbicacion, setMiUbicacion] = useState<Coordenadas | null>(null);
  const [buscandoGps, setBuscandoGps] = useState(false);
  const mapa = useRef<MapView>(null);
  // Zona que se ve en el mapa: solo se dibujan los marcadores de esa zona.
  const [zona, setZona] = useState<Region>(REGION_BOGOTA);

  const cercanos = useMemo(
    () => (miUbicacion ? puntosMasCercanos(miUbicacion, consulta.datos) : []),
    [miUbicacion, consulta.datos],
  );
  const masCercano = cercanos[0];

  const renderizarPunto = useCallback(
    (punto: PuntoReciclaje) => (
      <TarjetaDato
        titulo={punto.nombre}
        etiqueta={punto.localidad ?? undefined}
        lineas={[
          punto.direccion,
          miUbicacion && punto.latitud != null && punto.longitud != null
            ? `A ${textoDistancia(distanciaKm(miUbicacion, { latitud: Number(punto.latitud), longitud: Number(punto.longitud) }))} en línea recta`
            : null,
          textoHorario(punto.horario),
          punto.materiales && `Recibe: ${punto.materiales}`,
        ]}
      />
    ),
    [miUbicacion],
  );

  // Con ubicación, la lista se ordena por distancia; sin ella, en el orden del servidor.
  const lista = useMemo(
    () =>
      miUbicacion
        ? [...cercanos.map(c => c.punto), ...consulta.datos.filter(p => p.latitud == null || p.longitud == null)]
        : consulta.datos,
    [miUbicacion, cercanos, consulta.datos],
  );

  // Solo se dibujan los puntos que tienen coordenadas.
  const conCoordenadas = useMemo(
    () => consulta.datos.filter(punto => punto.latitud != null && punto.longitud != null),
    [consulta.datos],
  );
  const visibles = useMemo(
    () => conCoordenadas.filter(punto => estaEnZona(punto, zona) || punto.id === masCercano?.punto.id),
    [conCoordenadas, zona, masCercano],
  );

  const centrarEn = (centro: Coordenadas): void => {
    mapa.current?.animateToRegion({
      latitude: centro.latitud,
      longitude: centro.longitud,
      latitudeDelta: DELTA_ALREDEDOR,
      longitudeDelta: DELTA_ALREDEDOR,
    });
  };

  // Pide el permiso de ubicación en este momento; si se niega, el mapa sigue funcionando.
  const buscarCercanos = async (): Promise<void> => {
    const permiso = await pedirPermiso('ubicacion');
    if (permiso !== 'concedido') {
      explicarPermisoRechazado('ubicacion', permiso, 'puedes mover el mapa o revisar la lista por localidad.', buscarCercanos);
      return;
    }
    try {
      setBuscandoGps(true);
      const actual = await obtenerUbicacionActual('aproximada');
      setMiUbicacion(actual);
      centrarEn(actual);
    } catch (error) {
      Alert.alert('Ubicación', error instanceof Error ? error.message : 'No se pudo obtener la ubicación.');
    } finally {
      setBuscandoGps(false);
    }
  };

  const encabezado = (
    <View style={estilos.selector}>
      <SelectorOpciones opciones={VISTAS} seleccionada={vista} alSeleccionar={setVista} />
      <Text style={estilos.aviso}>
        ECA: bodegas de recicladores que reciben solo material aprovechable. No son puntos limpios (no
        reciben pilas, medicamentos ni aparatos) y no tienen horario oficial publicado: confirma antes de ir.
      </Text>
      <Boton texto="📍 Ver los más cercanos a mí" variante="contorno" alPresionar={buscarCercanos} estaCargando={buscandoGps} />
      <Pressable accessibilityRole="link" onPress={() => navigation.navigate('AcercaDe')}>
        <Text style={estilos.fuente}>Fuente: Datos Abiertos Bogotá (CC BY 4.0). Ver créditos</Text>
      </Pressable>
    </View>
  );

  if (vista === 'lista') {
    return (
      <ListaConEstado
        {...consulta}
        datos={lista}
        encabezado={encabezado}
        textoVacio="Aún no hay puntos de reciclaje registrados."
        claveElemento={clavePunto}
        renderizarElemento={renderizarPunto}
      />
    );
  }

  return (
    <View style={estilos.pantalla}>
      {encabezado}
      <AvisoSinConexion fecha={consulta.fechaCache} />
      <MapView
        ref={mapa}
        provider={PROVIDER_GOOGLE}
        style={estilos.mapa}
        initialRegion={REGION_BOGOTA}
        onRegionChangeComplete={setZona}
        showsUserLocation={miUbicacion !== null}>
        {visibles.map(punto => (
          <Marker
            key={punto.id}
            coordinate={{ latitude: Number(punto.latitud), longitude: Number(punto.longitud) }}
            pinColor={masCercano?.punto.id === punto.id ? colores.azul : colores.verdePrincipal}>
            <Callout>
              <View style={estilos.globo}>
                <Text style={estilos.nombre}>{punto.nombre}</Text>
                {punto.direccion ? <Text style={estilos.detalle}>{punto.direccion}</Text> : null}
                <Text style={estilos.detalle}>{punto.horario ?? 'Horario no publicado'}</Text>
                {punto.materiales ? <Text style={estilos.detalle}>Recibe: {punto.materiales}</Text> : null}
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>
      <Text style={estilos.pie} accessibilityLiveRegion="polite">
        {masCercano
          ? `La más cercana: ${masCercano.punto.nombre}, a ${textoDistancia(masCercano.distanciaKm)} en línea recta (marcador azul).`
          : `${conCoordenadas.length} puntos en el mapa. Toca un marcador para ver su información.`}
      </Text>
    </View>
  );
};

const clavePunto = (punto: PuntoReciclaje): string => String(punto.id);

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.grisClaro },
  selector: { paddingHorizontal: 16, paddingTop: 12 },
  aviso: {
    color: '#6D4C41', backgroundColor: '#FFF8E1', borderRadius: 10, padding: 8,
    marginTop: 8, fontSize: 12, borderWidth: 1, borderColor: '#FFE082',
  },
  fuente: { color: colores.azul, fontSize: 12, textAlign: 'right', marginBottom: 4, paddingVertical: 6 },
  mapa: { flex: 1 },
  globo: { width: 220 },
  nombre: { fontWeight: '800', color: colores.verdePrincipal },
  detalle: { color: colores.grisOscuro, fontSize: 12, marginTop: 2 },
  pie: { color: colores.grisTexto, textAlign: 'center', padding: 8 },
});

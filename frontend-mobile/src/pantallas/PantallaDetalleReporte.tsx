import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Boton } from '../componentes/Boton';
import { FilaDato } from '../componentes/FilaDato';
import { FotoProtegida } from '../componentes/FotoProtegida';
import { useSesion } from '../contexto/SesionContexto';
import { DELTA_CERCANO } from '../configuracion/mapa';
import { colorEstado, esEditable, etiquetaEstado, siguientesEstadosReporte } from '../datos/estados';
import { nombreTipoProblema } from '../datos/tiposProblema';
import { colores, medidas, sombraSuave } from '../estilos/colores';
import { PropiedadesPantalla } from '../navegacion/rutas';
import { esErrorDeConexion, obtenerMensajeError } from '../servicios/clienteApi';
import {
  actualizarReporte,
  eliminarReporte,
  obtenerReporte,
  reporteAPeticion,
  urlFotoReporte,
} from '../servicios/ecoServicios';
import {
  coordenadasDe,
  esUbicacionSoloCoordenadas,
  textoUbicacionReporte,
} from '../servicios/geocodificacionServicio';
import { formatearFecha } from '../utilidades/formato';
import { useDireccion } from '../utilidades/useDireccion';

// Detalle de un reporte.
// - Ciudadano dueño: puede editar o eliminar solo mientras está PENDIENTE (el backend responde 409 si no).
// - Administrador: cambia el estado según las transiciones permitidas (src/datos/estados.ts) o lo elimina.
export const PantallaDetalleReporte = ({ navigation, route }: PropiedadesPantalla<'DetalleReporte'>) => {
  const { sesion } = useSesion();
  const esAdministrador = sesion?.rol === 'ADMIN';
  const [reporte, setReporte] = useState(route.params.reporte);
  const [aviso, setAviso] = useState('');
  const [estaTrabajando, setEstaTrabajando] = useState(false);

  // Si la ubicación guardada son solo coordenadas, se muestra la dirección legible.
  const coordenadas = coordenadasDe(reporte);
  const soloCoordenadas = esUbicacionSoloCoordenadas(reporte.ubicacion);
  const estadoDireccion = useDireccion(soloCoordenadas ? coordenadas : null);
  const textoUbicacion = textoUbicacionReporte(
    reporte.ubicacion,
    coordenadas,
    estadoDireccion.tipo === 'encontrada' ? estadoDireccion.direccion : null,
  );

  // Al abrir (o volver a) la pantalla se piden los datos más recientes con GET /Api/{id}.
  // Sin conexión se siguen mostrando los datos de la lista.
  useFocusEffect(
    useCallback(() => {
      let activa = true;
      obtenerReporte(route.params.reporte.id)
        .then(actual => {
          if (activa) {
            setReporte(actual);
            setAviso('');
          }
        })
        .catch(error => {
          if (activa) {
            setAviso(esErrorDeConexion(error) ? 'Sin conexión: se muestran los últimos datos guardados.' : obtenerMensajeError(error));
          }
        });
      return () => {
        activa = false;
      };
    }, [route.params.reporte.id]),
  );

  const cambiarEstado = (nuevoEstado: string): void => {
    Alert.alert('Cambiar estado', `¿Pasar el reporte a "${etiquetaEstado(nuevoEstado)}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Confirmar',
        onPress: async () => {
          try {
            setEstaTrabajando(true);
            setReporte(await actualizarReporte(reporte.id, reporteAPeticion(reporte, nuevoEstado)));
            setAviso('');
          } catch (error) {
            Alert.alert('No se pudo cambiar el estado', obtenerMensajeError(error));
          } finally {
            setEstaTrabajando(false);
          }
        },
      },
    ]);
  };

  const eliminar = (): void => {
    Alert.alert('Eliminar reporte', '¿Seguro que quieres eliminar este reporte?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            setEstaTrabajando(true);
            await eliminarReporte(reporte.id);
            navigation.goBack();
          } catch (error) {
            setEstaTrabajando(false);
            Alert.alert('No se pudo eliminar', obtenerMensajeError(error));
          }
        },
      },
    ]);
  };

  const urlFoto = urlFotoReporte(reporte);
  const siguientes = esAdministrador ? siguientesEstadosReporte(reporte.estado) : [];
  const puedeModificar = !esAdministrador && esEditable(reporte.estado);

  return (
    <ScrollView contentContainerStyle={estilos.contenido}>
      {aviso !== '' && <Text style={estilos.aviso}>{aviso}</Text>}

      <View style={estilos.tarjeta}>
        <View style={estilos.fila}>
          <Text style={estilos.titulo} accessibilityRole="header">{reporte.titulo}</Text>
          <Text style={[estilos.estado, { backgroundColor: colorEstado(reporte.estado) }]}>
            {etiquetaEstado(reporte.estado)}
          </Text>
        </View>
        <FilaDato etiqueta="Tipo de problema" valor={nombreTipoProblema(reporte.tipoProblemaId)} />
        <FilaDato etiqueta="Descripción" valor={reporte.descripcion} />
        <FilaDato etiqueta="Ubicación" valor={textoUbicacion} />
        <FilaDato etiqueta="Creado" valor={formatearFecha(reporte.fechaReporte)} />
        <FilaDato etiqueta="Última actualización" valor={formatearFecha(reporte.fechaActualizacion)} />
      </View>

      {urlFoto ? <FotoProtegida url={urlFoto} /> : <Text style={estilos.sinDato}>Este reporte no tiene foto.</Text>}

      {reporte.latitud != null && reporte.longitud != null && (
        <MapView
          provider={PROVIDER_GOOGLE}
          style={estilos.mapa}
          liteMode
          initialRegion={{
            latitude: reporte.latitud,
            longitude: reporte.longitud,
            latitudeDelta: DELTA_CERCANO,
            longitudeDelta: DELTA_CERCANO,
          }}>
          <Marker coordinate={{ latitude: reporte.latitud, longitude: reporte.longitud }} title={reporte.titulo} />
        </MapView>
      )}

      {puedeModificar && (
        <>
          <Boton texto="Editar reporte" alPresionar={() => navigation.navigate('FormularioReporte', { reporte })} deshabilitado={estaTrabajando} />
          <Boton texto="Eliminar reporte" variante="contorno" alPresionar={eliminar} estaCargando={estaTrabajando} />
        </>
      )}
      {!esAdministrador && !esEditable(reporte.estado) && (
        <Text style={estilos.sinDato}>Solo se puede editar o eliminar un reporte mientras está pendiente.</Text>
      )}

      {esAdministrador && (
        <View style={estilos.panelAdmin}>
          <Text style={estilos.seccion}>Gestión (administrador)</Text>
          {siguientes.length === 0 ? (
            <Text style={estilos.sinDato}>Este reporte está en un estado final.</Text>
          ) : (
            siguientes.map(estado => (
              <Boton
                key={estado}
                texto={`Pasar a "${etiquetaEstado(estado)}"`}
                alPresionar={() => cambiarEstado(estado)}
                estaCargando={estaTrabajando}
              />
            ))
          )}
          <Boton texto="Eliminar reporte" variante="contorno" alPresionar={eliminar} deshabilitado={estaTrabajando} />
        </View>
      )}
    </ScrollView>
  );
};


const estilos = StyleSheet.create({
  contenido: { padding: 16, backgroundColor: colores.grisClaro, flexGrow: 1 },
  aviso: { backgroundColor: '#FFF8E1', color: '#6D4C41', padding: 10, borderRadius: 10, marginBottom: 10 },
  tarjeta: { backgroundColor: colores.blanco, borderRadius: medidas.radio, padding: 16, ...sombraSuave },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  titulo: { flex: 1, color: colores.verdePrincipal, fontSize: 20, fontWeight: '800', marginRight: 8 },
  estado: {
    color: colores.blanco, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3,
    fontSize: 12, fontWeight: '700', overflow: 'hidden',
  },
  sinDato: { color: colores.grisTexto, textAlign: 'center', marginVertical: 10 },
  mapa: { width: '100%', height: 180, borderRadius: medidas.radio, marginVertical: 8 },
  panelAdmin: { marginTop: 8 },
  seccion: { color: colores.verdePrincipal, fontSize: 18, fontWeight: '800', marginBottom: 6 },
});

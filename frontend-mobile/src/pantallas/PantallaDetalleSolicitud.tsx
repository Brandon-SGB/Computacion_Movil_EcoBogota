import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Boton } from '../componentes/Boton';
import { FilaDato } from '../componentes/FilaDato';
import { useSesion } from '../contexto/SesionContexto';
import { colorEstado, esEditable, etiquetaEstado, siguientesEstadosSolicitud } from '../datos/estados';
import { colores, medidas, sombraSuave } from '../estilos/colores';
import { Residuo } from '../modelos/modelos';
import { PropiedadesPantalla } from '../navegacion/rutas';
import { esErrorDeConexion, obtenerMensajeError } from '../servicios/clienteApi';
import {
  actualizarSolicitud,
  eliminarSolicitud,
  obtenerResiduos,
  obtenerSolicitud,
  solicitudAPeticion,
} from '../servicios/ecoServicios';
import { formatearFecha } from '../utilidades/formato';
import { useConsulta } from '../utilidades/useConsulta';

// Detalle de una solicitud de recolección.
// - Ciudadano dueño: edita o elimina solo mientras está PENDIENTE.
// - Administrador: cambia el estado según las transiciones permitidas o la elimina.
export const PantallaDetalleSolicitud = ({ navigation, route }: PropiedadesPantalla<'DetalleSolicitud'>) => {
  const { sesion } = useSesion();
  const esAdministrador = sesion?.rol === 'ADMIN';
  const [solicitud, setSolicitud] = useState(route.params.solicitud);
  const [aviso, setAviso] = useState('');
  const [estaTrabajando, setEstaTrabajando] = useState(false);
  // El backend solo envía residuoId; el nombre se busca en el catálogo (también guardado en caché).
  const residuos = useConsulta<Residuo>(obtenerResiduos, 'residuos');
  const nombreResiduo = residuos.datos.find(residuo => residuo.id === solicitud.residuoId)?.nombre;

  useFocusEffect(
    useCallback(() => {
      let activa = true;
      obtenerSolicitud(route.params.solicitud.id)
        .then(actual => {
          if (activa) {
            setSolicitud(actual);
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
    }, [route.params.solicitud.id]),
  );

  const cambiarEstado = (nuevoEstado: string): void => {
    Alert.alert('Cambiar estado', `¿Pasar la solicitud a "${etiquetaEstado(nuevoEstado)}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Confirmar',
        onPress: async () => {
          try {
            setEstaTrabajando(true);
            setSolicitud(await actualizarSolicitud(solicitud.id, solicitudAPeticion(solicitud, nuevoEstado)));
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
    Alert.alert('Eliminar solicitud', '¿Seguro que quieres eliminar esta solicitud?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            setEstaTrabajando(true);
            await eliminarSolicitud(solicitud.id);
            navigation.goBack();
          } catch (error) {
            setEstaTrabajando(false);
            Alert.alert('No se pudo eliminar', obtenerMensajeError(error));
          }
        },
      },
    ]);
  };

  const siguientes = esAdministrador ? siguientesEstadosSolicitud(solicitud.estado) : [];
  const puedeModificar = !esAdministrador && esEditable(solicitud.estado);

  return (
    <ScrollView contentContainerStyle={estilos.contenido}>
      {aviso !== '' && <Text style={estilos.aviso}>{aviso}</Text>}

      <View style={estilos.tarjeta}>
        <View style={estilos.fila}>
          <Text style={estilos.titulo} accessibilityRole="header">Solicitud de recolección</Text>
          <Text style={[estilos.estado, { backgroundColor: colorEstado(solicitud.estado) }]}>
            {etiquetaEstado(solicitud.estado)}
          </Text>
        </View>
        <FilaDato etiqueta="Residuo" valor={nombreResiduo ?? (solicitud.residuoId ? `Residuo #${solicitud.residuoId}` : null)} />
        <FilaDato etiqueta="Cantidad" valor={`${solicitud.cantidad} ${solicitud.unidad}`} />
        <FilaDato etiqueta="Dirección" valor={solicitud.direccion} />
        <FilaDato etiqueta="Observaciones" valor={solicitud.observaciones} />
        <FilaDato etiqueta="Creada" valor={formatearFecha(solicitud.fechaSolicitud)} />
        <FilaDato etiqueta="Última actualización" valor={formatearFecha(solicitud.fechaActualizacion)} />
      </View>

      {puedeModificar && (
        <>
          <Boton
            texto="Editar solicitud"
            alPresionar={() => navigation.navigate('FormularioSolicitud', { solicitud })}
            deshabilitado={estaTrabajando}
          />
          <Boton texto="Eliminar solicitud" variante="contorno" alPresionar={eliminar} estaCargando={estaTrabajando} />
        </>
      )}
      {!esAdministrador && !esEditable(solicitud.estado) && (
        <Text style={estilos.sinDato}>Solo se puede editar o eliminar una solicitud mientras está pendiente.</Text>
      )}

      {esAdministrador && (
        <View style={estilos.panelAdmin}>
          <Text style={estilos.seccion}>Gestión (administrador)</Text>
          {siguientes.length === 0 ? (
            <Text style={estilos.sinDato}>Esta solicitud está en un estado final.</Text>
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
          <Boton texto="Eliminar solicitud" variante="contorno" alPresionar={eliminar} deshabilitado={estaTrabajando} />
        </View>
      )}
    </ScrollView>
  );
};


const estilos = StyleSheet.create({
  contenido: { padding: 16, backgroundColor: colores.grisClaro, flexGrow: 1 },
  aviso: { backgroundColor: '#FFF8E1', color: '#6D4C41', padding: 10, borderRadius: 10, marginBottom: 10 },
  tarjeta: { backgroundColor: colores.blanco, borderRadius: medidas.radio, padding: 16, marginBottom: 8, ...sombraSuave },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  titulo: { flex: 1, color: colores.verdePrincipal, fontSize: 20, fontWeight: '800', marginRight: 8 },
  estado: {
    color: colores.blanco, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3,
    fontSize: 12, fontWeight: '700', overflow: 'hidden',
  },
  sinDato: { color: colores.grisTexto, textAlign: 'center', marginVertical: 10 },
  panelAdmin: { marginTop: 8 },
  seccion: { color: colores.verdePrincipal, fontSize: 18, fontWeight: '800', marginBottom: 6 },
});

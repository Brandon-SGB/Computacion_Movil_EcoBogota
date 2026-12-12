import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import { AvisoSinConexion } from '../componentes/AvisoSinConexion';
import { Boton } from '../componentes/Boton';
import { CampoTexto } from '../componentes/CampoTexto';
import { EstadoVista } from '../componentes/EstadoVista';
import { SelectorOpciones } from '../componentes/SelectorOpciones';
import { colores } from '../estilos/colores';
import { PeticionSolicitud, Residuo } from '../modelos/modelos';
import { PropiedadesPantalla } from '../navegacion/rutas';
import { obtenerMensajeError } from '../servicios/clienteApi';
import { actualizarSolicitud, enviarSolicitud, obtenerResiduos } from '../servicios/ecoServicios';
import { textoANumero } from '../utilidades/formato';
import { useConsulta } from '../utilidades/useConsulta';
import { validarSolicitud } from '../utilidades/validaciones';

const UNIDADES = ['kg', 'bolsas', 'unidades'];

// Formulario para crear (POST /api) o editar (PUT /api/{id}) una solicitud de recolección.
export const PantallaFormularioSolicitud = ({ navigation, route }: PropiedadesPantalla<'FormularioSolicitud'>) => {
  const existente = route.params?.solicitud;
  const esEdicion = existente !== undefined;
  const residuos = useConsulta<Residuo>(obtenerResiduos, 'residuos');
  const [residuoId, setResiduoId] = useState<number | null>(existente?.residuoId ?? null);
  const [cantidad, setCantidad] = useState(existente ? String(existente.cantidad) : '');
  const [unidad, setUnidad] = useState(existente?.unidad ?? UNIDADES[0]);
  const [direccion, setDireccion] = useState(existente?.direccion ?? '');
  const [observaciones, setObservaciones] = useState(existente?.observaciones ?? '');
  const [estaEnviando, setEstaEnviando] = useState(false);
  const [mensajeError, setMensajeError] = useState('');

  // Solo se muestra el agradecimiento si el servidor confirma la operación.
  const enviar = async (): Promise<void> => {
    const numero = textoANumero(cantidad);
    const errorValidacion = validarSolicitud(residuoId, numero, direccion);
    if (errorValidacion || residuoId === null) {
      setMensajeError(errorValidacion);
      return;
    }
    const peticion: PeticionSolicitud = {
      cantidad: numero,
      unidad,
      direccion: direccion.trim(),
      observaciones: observaciones.trim(),
      residuo: { id: residuoId },
      fechaPreferida: existente?.fechaPreferida ?? null,
    };
    try {
      setEstaEnviando(true);
      setMensajeError('');
      if (existente) {
        await actualizarSolicitud(existente.id, peticion);
        Alert.alert('Solicitud actualizada', 'Los cambios se guardaron.');
        navigation.popTo('Solicitudes');
      } else {
        await enviarSolicitud(peticion);
        navigation.replace('Agradecimiento', { mensaje: 'Tu solicitud de recolección fue registrada.' });
      }
    } catch (error) {
      setMensajeError(obtenerMensajeError(error));
    } finally {
      setEstaEnviando(false);
    }
  };

  if (residuos.estaCargando || residuos.mensajeError) {
    return (
      <EstadoVista
        estaCargando={residuos.estaCargando}
        mensajeError={residuos.mensajeError}
        estaVacio={false}
        alReintentar={residuos.recargar}
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
      <AvisoSinConexion fecha={residuos.fechaCache} />
      <SelectorOpciones
        etiqueta="Tipo de residuo"
        opciones={residuos.datos.map(residuo => ({ valor: residuo.id, texto: residuo.nombre }))}
        seleccionada={residuoId}
        alSeleccionar={setResiduoId}
      />

      <CampoTexto etiqueta="Cantidad" value={cantidad} onChangeText={setCantidad} keyboardType="decimal-pad" />
      <SelectorOpciones
        opciones={UNIDADES.map(opcion => ({ valor: opcion, texto: opcion }))}
        seleccionada={unidad}
        alSeleccionar={setUnidad}
      />
      <CampoTexto etiqueta="Dirección de recolección" value={direccion} onChangeText={setDireccion} maxLength={255} />
      <CampoTexto etiqueta="Observaciones (opcional)" value={observaciones} onChangeText={setObservaciones} multiline />

      {mensajeError !== '' && (
        <Text style={estilos.error} accessibilityLiveRegion="assertive">{mensajeError}</Text>
      )}
      <Boton texto={esEdicion ? 'Guardar cambios' : 'Enviar solicitud'} alPresionar={enviar} estaCargando={estaEnviando} />
    </ScrollView>
  );
};

const estilos = StyleSheet.create({
  contenido: { padding: 16, backgroundColor: colores.grisClaro, flexGrow: 1 },
  error: { color: colores.rojoError, textAlign: 'center', marginVertical: 6 },
});

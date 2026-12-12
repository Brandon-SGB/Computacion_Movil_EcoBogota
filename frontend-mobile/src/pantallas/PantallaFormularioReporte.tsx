import React, { useEffect, useRef, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../componentes/Boton';
import { CampoTexto } from '../componentes/CampoTexto';
import { FotoProtegida } from '../componentes/FotoProtegida';
import { SelectorOpciones } from '../componentes/SelectorOpciones';
import { TIPOS_PROBLEMA } from '../datos/tiposProblema';
import { colores, medidas } from '../estilos/colores';
import { Coordenadas, PeticionReporte } from '../modelos/modelos';
import { PropiedadesPantalla } from '../navegacion/rutas';
import { obtenerMensajeError } from '../servicios/clienteApi';
import {
  actualizarReporte,
  crearReporte,
  FotoLocal,
  subirFotoReporte,
  urlFotoReporte,
} from '../servicios/ecoServicios';
import { elegirDeGaleria, ResultadoFoto, tomarFoto } from '../servicios/fotoServicio';
import {
  esUbicacionSoloCoordenadas,
  textoCoordenadasCortas,
  textoUbicacionAproximada,
} from '../servicios/geocodificacionServicio';
import { obtenerUbicacionActual } from '../servicios/ubicacionServicio';
import { explicarPermisoRechazado, pedirPermiso } from '../utilidades/permisos';
import { useDireccion } from '../utilidades/useDireccion';
import { validarReporte } from '../utilidades/validaciones';

// Formulario para crear (POST /Api) o editar (PUT /Api/{id}) un reporte ambiental.
// La foto se sube después con POST /Api/{id}/foto, porque el backend la recibe en una ruta aparte.
export const PantallaFormularioReporte = ({ navigation, route }: PropiedadesPantalla<'FormularioReporte'>) => {
  const reporteExistente = route.params?.reporte;
  const esEdicion = reporteExistente !== undefined;

  const [tipoProblemaId, setTipoProblemaId] = useState<number | null>(reporteExistente?.tipoProblemaId ?? null);
  const [titulo, setTitulo] = useState(reporteExistente?.titulo ?? '');
  const [descripcion, setDescripcion] = useState(reporteExistente?.descripcion ?? '');
  const [ubicacion, setUbicacion] = useState(reporteExistente?.ubicacion ?? '');
  const [coordenadas, setCoordenadas] = useState<Coordenadas | null>(
    reporteExistente?.latitud != null && reporteExistente?.longitud != null
      ? { latitud: reporteExistente.latitud, longitud: reporteExistente.longitud }
      : null,
  );
  const [foto, setFoto] = useState<FotoLocal | null>(null);
  const [buscandoGps, setBuscandoGps] = useState(false);
  const [estaEnviando, setEstaEnviando] = useState(false);
  const [mensajeError, setMensajeError] = useState('');

  // Cuando el usuario vuelve del mapa con un punto elegido, se toma esa ubicación.
  const ubicacionElegida = route.params?.ubicacionElegida;
  useEffect(() => {
    if (ubicacionElegida) {
      setCoordenadas(ubicacionElegida);
    }
  }, [ubicacionElegida]);

  // Dirección legible de las coordenadas (Geocoder de Android, con caché SQLite).
  const estadoDireccion = useDireccion(coordenadas);
  const direccionEncontrada = estadoDireccion.tipo === 'encontrada' ? estadoDireccion.direccion : null;

  // Último texto que la app escribió sola en "Dirección o referencia". Si el usuario no lo ha
  // cambiado, se reemplaza al elegir otro punto; lo que escriba el usuario no se toca.
  const textoAutomatico = useRef(esUbicacionSoloCoordenadas(reporteExistente?.ubicacion) ? reporteExistente?.ubicacion ?? '' : '');
  useEffect(() => {
    if (direccionEncontrada) {
      setUbicacion(actual => {
        const puedeReemplazar = actual.trim() === '' || actual === textoAutomatico.current;
        if (puedeReemplazar) {
          textoAutomatico.current = direccionEncontrada;
        }
        return puedeReemplazar ? direccionEncontrada : actual;
      });
    }
  }, [direccionEncontrada]);

  const alQuitarCoordenadas = (): void => {
    setCoordenadas(null);
    setUbicacion(actual => (actual === textoAutomatico.current ? '' : actual));
    textoAutomatico.current = '';
  };

  // Texto de ubicación que se enviará al backend (campo "ubicacion", obligatorio).
  const textoUbicacionFinal =
    ubicacion.trim() || direccionEncontrada || (coordenadas ? textoUbicacionAproximada(coordenadas) : '');

  // ---------------------------------------------------------------- Foto

  const usarResultadoFoto = (resultado: ResultadoFoto): void => {
    if (resultado.tipo === 'foto') {
      setFoto(resultado.foto);
    } else if (resultado.tipo === 'error') {
      Alert.alert('Foto', resultado.mensaje);
    }
  };

  // El permiso de cámara se pide solo al tocar el botón; si se niega, se puede usar la galería.
  const alTomarFoto = async (): Promise<void> => {
    const permiso = await pedirPermiso('camara');
    if (permiso !== 'concedido') {
      explicarPermisoRechazado('camara', permiso, 'puedes elegir una foto de la galería o enviar el reporte sin foto.', alTomarFoto);
      return;
    }
    usarResultadoFoto(await tomarFoto());
  };

  const alElegirGaleria = async (): Promise<void> => {
    usarResultadoFoto(await elegirDeGaleria());
  };

  // Quita la foto elegida en este formulario (no se ha enviado todavía).
  const alQuitarFoto = (): void => setFoto(null);

  // ---------------------------------------------------------------- Ubicación

  // El permiso de ubicación se pide solo al tocar el botón; si se niega, se escribe la dirección.
  const alUsarGps = async (): Promise<void> => {
    const permiso = await pedirPermiso('ubicacion');
    if (permiso !== 'concedido') {
      explicarPermisoRechazado('ubicacion', permiso, 'escribe la dirección o elige el punto en el mapa.', alUsarGps);
      return;
    }
    try {
      setBuscandoGps(true);
      setCoordenadas(await obtenerUbicacionActual());
    } catch (error) {
      Alert.alert('Ubicación', error instanceof Error ? error.message : 'No se pudo obtener la ubicación.');
    } finally {
      setBuscandoGps(false);
    }
  };

  const alElegirEnMapa = (): void =>
    navigation.navigate('SeleccionarUbicacion', coordenadas ? { inicial: coordenadas } : undefined);

  // ---------------------------------------------------------------- Envío

  const enviar = async (): Promise<void> => {
    const errorValidacion = validarReporte(tipoProblemaId, titulo, descripcion, ubicacion, coordenadas !== null);
    if (errorValidacion || tipoProblemaId === null) {
      setMensajeError(errorValidacion);
      return;
    }
    // El backend exige un texto de ubicación: dirección escrita, la encontrada o, como respaldo,
    // "Ubicación aproximada (lat, lng)".
    const textoUbicacion = textoUbicacionFinal;
    const peticion: PeticionReporte = {
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      ubicacion: textoUbicacion,
      latitud: coordenadas?.latitud ?? null,
      longitud: coordenadas?.longitud ?? null,
      tiposProblema: { id: tipoProblemaId },
      residuo: reporteExistente?.residuoId ? { id: reporteExistente.residuoId } : null,
      puntosReciclaje: reporteExistente?.puntoReciclajeId ? { id: reporteExistente.puntoReciclajeId } : null,
    };

    try {
      setEstaEnviando(true);
      setMensajeError('');
      const guardado = reporteExistente
        ? await actualizarReporte(reporteExistente.id, peticion)
        : await crearReporte(peticion);

      // El reporte ya quedó guardado; si la foto falla se avisa, pero no se pierde el reporte.
      let avisoFoto = '';
      if (foto) {
        try {
          await subirFotoReporte(guardado.id, foto);
        } catch (error) {
          avisoFoto = ` Sin embargo, la foto no se pudo subir (${obtenerMensajeError(error)}). Puedes agregarla editando el reporte.`;
        }
      }

      if (esEdicion) {
        Alert.alert('Reporte actualizado', `Los cambios se guardaron.${avisoFoto}`);
        navigation.popTo('Reportes');
      } else {
        navigation.replace('Agradecimiento', {
          mensaje: `Tu reporte "${guardado.titulo}" fue registrado y quedó PENDIENTE de revisión.${avisoFoto}`,
        });
      }
    } catch (error) {
      setMensajeError(obtenerMensajeError(error));
    } finally {
      setEstaEnviando(false);
    }
  };

  const urlFotoActual = reporteExistente ? urlFotoReporte(reporteExistente) : null;

  return (
    <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
      <SelectorOpciones
        etiqueta="Tipo de problema"
        opciones={TIPOS_PROBLEMA.map(tipo => ({ valor: tipo.id, texto: tipo.nombre }))}
        seleccionada={tipoProblemaId}
        alSeleccionar={setTipoProblemaId}
      />

      <CampoTexto etiqueta="Título (ej.: Basura en el parque)" value={titulo} onChangeText={setTitulo} maxLength={255} />
      <CampoTexto etiqueta="Describe el problema" value={descripcion} onChangeText={setDescripcion} multiline />

      <Text style={estilos.seccion}>Ubicación</Text>
      <CampoTexto etiqueta="Dirección o referencia" value={ubicacion} onChangeText={setUbicacion} maxLength={255} />
      <View style={estilos.fila}>
        <View style={estilos.mitad}>
          <Boton texto="📍 Usar mi GPS" variante="contorno" alPresionar={alUsarGps} estaCargando={buscandoGps} />
        </View>
        <View style={estilos.mitad}>
          <Boton texto="🗺️ Elegir en mapa" variante="contorno" alPresionar={alElegirEnMapa} />
        </View>
      </View>
      {coordenadas ? (
        <View style={estilos.filaDato}>
          <View style={estilos.dato}>
            <Text style={estilos.textoDireccion} accessibilityLiveRegion="polite">
              {estadoDireccion.tipo === 'encontrada'
                ? `📍 ${estadoDireccion.direccion}`
                : estadoDireccion.tipo === 'buscando'
                  ? 'Buscando la dirección...'
                  : '📍 Ubicación aproximada (no se encontró la dirección; revisa tu conexión o escribe una referencia)'}
            </Text>
            <Text style={estilos.coordenadas}>{textoCoordenadasCortas(coordenadas)}</Text>
          </View>
          <Text style={estilos.enlace} accessibilityRole="button" onPress={alQuitarCoordenadas}>
            Quitar
          </Text>
        </View>
      ) : (
        <Text style={estilos.ayuda}>Sin coordenadas: se enviará solo la dirección escrita.</Text>
      )}

      <Text style={estilos.seccion}>Foto (opcional)</Text>
      {foto ? (
        <Image source={{ uri: foto.uri }} style={estilos.foto} accessibilityLabel="Foto elegida para el reporte" />
      ) : urlFotoActual ? (
        <>
          <FotoProtegida url={urlFotoActual} />
          <Text style={estilos.ayuda}>Foto actual. Si eliges otra, reemplazará a esta.</Text>
        </>
      ) : null}
      <View style={estilos.fila}>
        <View style={estilos.mitad}>
          <Boton texto="📷 Tomar foto" variante="contorno" alPresionar={alTomarFoto} />
        </View>
        <View style={estilos.mitad}>
          <Boton texto="🖼️ Galería" variante="contorno" alPresionar={alElegirGaleria} />
        </View>
      </View>
      {foto ? <Boton texto="Quitar foto" variante="contorno" alPresionar={alQuitarFoto} /> : null}

      {textoUbicacionFinal !== '' && (
        <View style={estilos.resumen}>
          <Text style={estilos.resumenTitulo}>Resumen antes de enviar</Text>
          <Text style={estilos.resumenTexto}>Ubicación: {textoUbicacionFinal}</Text>
        </View>
      )}

      {mensajeError !== '' && (
        <Text style={estilos.error} accessibilityLiveRegion="assertive">{mensajeError}</Text>
      )}
      <Boton
        texto={esEdicion ? 'Guardar cambios' : 'Enviar reporte'}
        alPresionar={enviar}
        estaCargando={estaEnviando}
      />
    </ScrollView>
  );
};

const estilos = StyleSheet.create({
  contenido: { padding: 16, backgroundColor: colores.grisClaro, flexGrow: 1 },
  seccion: { color: colores.verdePrincipal, fontSize: 16, fontWeight: '800', marginTop: 14 },
  fila: { flexDirection: 'row', justifyContent: 'space-between' },
  mitad: { width: '48.5%' },
  filaDato: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  dato: { flex: 1 },
  textoDireccion: { color: colores.grisOscuro },
  coordenadas: { color: colores.grisTexto, fontSize: 11, marginTop: 2 },
  resumen: { backgroundColor: colores.blanco, borderRadius: medidas.radio, padding: 12, marginTop: 14 },
  resumenTitulo: { color: colores.verdePrincipal, fontWeight: '800', marginBottom: 4 },
  resumenTexto: { color: colores.grisOscuro },
  enlace: { color: colores.rojoError, fontWeight: '700', padding: 8 },
  ayuda: { color: colores.grisTexto, marginTop: 4 },
  foto: { width: '100%', aspectRatio: 4 / 3, borderRadius: medidas.radio, marginVertical: 8 },
  error: { color: colores.rojoError, textAlign: 'center', marginVertical: 8 },
});

import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  ScrollViewInstance,
  TextInputInstance,
  View,
} from 'react-native';
import { AvisoSinConexion } from '../componentes/AvisoSinConexion';
import { Boton } from '../componentes/Boton';
import { CampoTexto } from '../componentes/CampoTexto';
import { TarjetaCaneca } from '../componentes/TarjetaCaneca';
import { TarjetaDato } from '../componentes/TarjetaDato';
import { TarjetaResultadoClasificacion } from '../componentes/TarjetaResultadoClasificacion';
import {
  agregarAlHistorial,
  ClasificacionGuardada,
  guardarHistorial,
  leerHistorial,
} from '../almacenamiento/historialClasificacion';
import { useSesion } from '../contexto/SesionContexto';
import { CANECAS } from '../datos/guiaResiduos';
import {
  buscarResiduo,
  filtrarOpciones,
  Interpretacion,
  interpretarEtiquetas,
  OpcionResiduo,
  opcionesDeResiduos,
  ResultadoClasificacion,
  textoConfianza,
  traducirEtiqueta,
} from '../datos/reconocimientoResiduos';
import { colores, medidas, sombraSuave } from '../estilos/colores';
import { Residuo } from '../modelos/modelos';
import { PropiedadesPantalla } from '../navegacion/rutas';
import { obtenerResiduos } from '../servicios/ecoServicios';
import { elegirDeGaleria, ResultadoFoto, tomarFoto } from '../servicios/fotoServicio';
import { reconocerObjetos } from '../servicios/reconocimientoServicio';
import { formatearFecha } from '../utilidades/formato';
import { explicarPermisoRechazado, pedirPermiso } from '../utilidades/permisos';
import { useConsulta } from '../utilidades/useConsulta';
import { useValorDiferido } from '../utilidades/useValorDiferido';

// Espera tras la última tecla antes de buscar (debounce).
export const ESPERA_BUSQUEDA_MS = 250;

// Clasificar residuos:
// 1. Por foto: el celular reconoce el objeto sin conexión y la app lo relaciona con los residuos
//    y categorías de EcoBogotá. Si no está segura, lo dice y pide elegir el residuo.
// 2. Por texto: base local de residuos (src/datos/baseResiduos.ts) y catálogo del servidor
//    (GET /conres/residuo), con búsqueda difusa (plurales, sinónimos y errores de escritura).
// 3. Desde una lista con los residuos conocidos.
// Las últimas clasificaciones y el catálogo se guardan en la caché SQLite.
export const PantallaResiduos = ({ navigation }: PropiedadesPantalla<'Residuos'>) => {
  const { sesion } = useSesion();
  const ambito = sesion?.correo ?? 'publico';
  const { datos, estaCargando, mensajeError, fechaCache } = useConsulta<Residuo>(obtenerResiduos, 'residuos');

  const [busqueda, setBusqueda] = useState('');
  // Texto con el que se busca: se actualiza 250 ms después de la última tecla.
  const [textoBuscado, buscarYa] = useValorDiferido(busqueda, ESPERA_BUSQUEDA_MS);
  const [foto, setFoto] = useState<string | null>(null);
  const [analizando, setAnalizando] = useState(false);
  const [interpretacion, setInterpretacion] = useState<Interpretacion | null>(null);
  const [errorAnalisis, setErrorAnalisis] = useState('');
  // Resultado elegido por el usuario (de la lista o confirmando una sugerencia poco segura).
  const [elegido, setElegido] = useState<ResultadoClasificacion | null>(null);
  const [mostrarLista, setMostrarLista] = useState(false);
  const [filtroLista, setFiltroLista] = useState('');
  const [historial, setHistorial] = useState<ClasificacionGuardada[]>([]);

  const desplazamiento = useRef<ScrollViewInstance>(null);
  // Posición vertical de la lista de residuos, para bajar hasta ella desde el aviso de la foto.
  const posicionLista = useRef(0);
  const [irALista, setIrALista] = useState(false);
  const campoBusqueda = useRef<TextInputInstance>(null);

  useEffect(() => {
    leerHistorial(ambito).then(setHistorial);
  }, [ambito]);

  // Al abrir la lista desde el aviso de la foto, la pantalla baja hasta ella.
  useEffect(() => {
    if (irALista && mostrarLista) {
      desplazamiento.current?.scrollTo({ y: posicionLista.current, animated: true });
      setIrALista(false);
    }
  }, [irALista, mostrarLista]);

  const recordar = (resultado: ResultadoClasificacion, origen: 'foto' | 'lista' | 'texto', confianza?: number): void => {
    setHistorial(anterior => {
      const nuevo = agregarAlHistorial(anterior, {
        nombre: resultado.nombre,
        caneca: resultado.caneca.id,
        origen,
        confianza,
        fecha: Date.now(),
      });
      guardarHistorial(ambito, nuevo);
      return nuevo;
    });
  };

  const verPuntos = (): void => navigation.navigate('Puntos', { vista: 'mapa' });

  // ---------------------------------------------------------------- Búsqueda por texto

  // Residuos conocidos: base local más los del servidor que no están en ella.
  const opciones = useMemo(() => opcionesDeResiduos(datos), [datos]);
  const resultadoBusqueda = useMemo(() => buscarResiduo(textoBuscado, opciones), [textoBuscado, opciones]);

  // Al tocar una sugerencia o alternativa se busca ese residuo (sin esperar) y queda en el historial.
  const elegirSugerencia = (opcion: OpcionResiduo): void => {
    setBusqueda(opcion.nombre);
    buscarYa(opcion.nombre);
    recordar(opcion.resultado, 'texto');
  };

  // Al confirmar con el teclado se busca sin esperar y el residuo encontrado queda en el historial.
  const alConfirmarBusqueda = (): void => {
    buscarYa(busqueda);
    const resultado = busqueda === textoBuscado ? resultadoBusqueda : buscarResiduo(busqueda, opciones);
    if (resultado.tipo === 'encontrado') {
      recordar(resultado.opcion.resultado, 'texto');
    }
  };

  const abrirLista = (): void => {
    setMostrarLista(true);
    setIrALista(true);
  };

  const irABusqueda = (): void => {
    setMostrarLista(false);
    campoBusqueda.current?.focus();
  };

  // ---------------------------------------------------------------- Foto

  const analizar = async (resultadoFoto: ResultadoFoto): Promise<void> => {
    if (resultadoFoto.tipo === 'error') {
      Alert.alert('Foto', resultadoFoto.mensaje);
      return;
    }
    if (resultadoFoto.tipo === 'cancelado') {
      return;
    }
    setFoto(resultadoFoto.foto.uri);
    setInterpretacion(null);
    setElegido(null);
    setErrorAnalisis('');
    setAnalizando(true);
    try {
      const etiquetas = await reconocerObjetos(resultadoFoto.foto.uri);
      const nueva = interpretarEtiquetas(etiquetas, datos);
      setInterpretacion(nueva);
      if (nueva.tipo === 'coincidencia') {
        recordar(nueva.resultado, 'foto', nueva.confianza);
      }
    } catch (error) {
      setErrorAnalisis(error instanceof Error ? error.message : 'No se pudo analizar la foto.');
    } finally {
      setAnalizando(false);
    }
  };

  // El permiso de cámara se pide solo al tocar el botón.
  const alTomarFoto = async (): Promise<void> => {
    const permiso = await pedirPermiso('camara');
    if (permiso !== 'concedido') {
      explicarPermisoRechazado('camara', permiso, 'puedes elegir una foto de la galería, buscar el residuo por texto o elegirlo de la lista.', alTomarFoto);
      return;
    }
    await analizar(await tomarFoto());
  };

  // La galería usa el selector de fotos del sistema, que no necesita permiso.
  const alElegirGaleria = async (): Promise<void> => {
    await analizar(await elegirDeGaleria());
  };

  const confirmarPosible = (posible: ResultadoClasificacion, confianza: number): void => {
    setElegido(posible);
    recordar(posible, 'foto', confianza);
  };

  // ---------------------------------------------------------------- Lista

  const opcionesFiltradas = useMemo(() => filtrarOpciones(opciones, filtroLista), [opciones, filtroLista]);

  const elegirDeLista = (resultado: ResultadoClasificacion): void => {
    setElegido(resultado);
    setMostrarLista(false);
    setFiltroLista('');
    recordar(resultado, 'lista');
    desplazamiento.current?.scrollTo({ y: 0, animated: true });
  };
  // Referencia estable para que las filas memorizadas no se vuelvan a dibujar en cada tecla.
  const elegirDeListaRef = useRef(elegirDeLista);
  elegirDeListaRef.current = elegirDeLista;
  const alElegirDeLista = useCallback((opcion: OpcionResiduo) => elegirDeListaRef.current(opcion.resultado), []);

  // Catálogo del servidor: solo cambia cuando llegan datos nuevos, no al escribir.
  const catalogo = useMemo(
    () =>
      datos.map(residuo => (
        <TarjetaDato
          key={residuo.id}
          titulo={residuo.nombre}
          etiqueta={residuo.categoriasResiduo?.tipo ?? undefined}
          colorEtiqueta={colores.verdePrincipal}
          lineas={[residuo.categoriasResiduo?.nombre, residuo.descripcion]}
        />
      )),
    [datos],
  );

  const opcionesSinResultado = (
    <View style={estilos.filaBotones}>
      <Boton texto="🔎 Buscar por texto" variante="contorno" alPresionar={irABusqueda} />
      <Boton
        texto="📋 Elegir de la lista"
        variante="contorno"
        alPresionar={abrirLista}
      />
    </View>
  );

  const etiquetasVistas = (lista: { texto: string; confianza: number }[]) =>
    lista.length > 0 ? (
      <Text style={estilos.detalle}>
        El celular vio: {lista.slice(0, 3).map(e => `${traducirEtiqueta(e.texto)} ${textoConfianza(e.confianza)}`).join(', ')}.
      </Text>
    ) : null;

  const renderizarAnalisis = () => {
    if (analizando) {
      return (
        <View style={estilos.analizando}>
          <ActivityIndicator color={colores.verdePrincipal} />
          <Text style={estilos.detalle}>Analizando la foto en el celular...</Text>
        </View>
      );
    }
    if (elegido) {
      return <TarjetaResultadoClasificacion resultado={elegido} alVerPuntos={verPuntos} />;
    }
    if (errorAnalisis) {
      return (
        <View style={estilos.aviso}>
          <Text style={estilos.textoAviso}>{errorAnalisis}</Text>
          {opcionesSinResultado}
        </View>
      );
    }
    if (!interpretacion) {
      return null;
    }
    if (interpretacion.tipo === 'coincidencia') {
      return (
        <TarjetaResultadoClasificacion
          resultado={interpretacion.resultado}
          confianza={interpretacion.confianza}
          alVerPuntos={verPuntos}
        />
      );
    }
    if (interpretacion.tipo === 'baja_confianza') {
      const { posible, confianza } = interpretacion;
      return (
        <View style={estilos.aviso} accessibilityLiveRegion="polite">
          <Text style={estilos.textoAviso}>
            No estamos seguros de qué residuo es. Podría ser: {posible.nombre} ({textoConfianza(confianza)} de
            confianza). Confírmalo o búscalo tú.
          </Text>
          {etiquetasVistas(interpretacion.etiquetas)}
          <Boton texto={`Sí, es: ${posible.nombre}`} alPresionar={() => confirmarPosible(posible, confianza)} />
          {opcionesSinResultado}
        </View>
      );
    }
    return (
      <View style={estilos.aviso} accessibilityLiveRegion="polite">
        <Text style={estilos.textoAviso}>
          {interpretacion.etiquetas.length > 0
            ? 'No pudimos relacionar la foto con un residuo conocido. Búscalo por texto o elígelo de la lista.'
            : 'No se reconoció ningún objeto con claridad. Prueba con otra foto (buena luz, el objeto solo y de cerca) o elige el residuo.'}
        </Text>
        {etiquetasVistas(interpretacion.etiquetas)}
        {opcionesSinResultado}
      </View>
    );
  };

  return (
    <ScrollView ref={desplazamiento} contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
      <Text style={estilos.titulo} accessibilityRole="header">Clasificar con una foto</Text>
      <Text style={estilos.detalle}>
        La foto se analiza en el celular, sin internet, y no se envía a ningún servidor.
      </Text>
      <View style={estilos.filaBotones}>
        <Boton texto="📷 Tomar foto" alPresionar={alTomarFoto} deshabilitado={analizando} />
        <Boton texto="🖼️ Elegir de galería" variante="contorno" alPresionar={alElegirGaleria} deshabilitado={analizando} />
      </View>
      {foto ? (
        <Image source={{ uri: foto }} style={estilos.foto} resizeMode="cover" accessibilityLabel="Foto del residuo" />
      ) : null}
      {renderizarAnalisis()}

      <Text style={estilos.seccion} accessibilityRole="header">¿Dónde boto este residuo?</Text>
      <CampoTexto
        refEntrada={campoBusqueda}
        etiqueta="Escribe un residuo (ej.: botella, pila, cáscara)"
        value={busqueda}
        onChangeText={setBusqueda}
        onSubmitEditing={alConfirmarBusqueda}
        autoCapitalize="none"
        returnKeyType="search"
      />
      {resultadoBusqueda.tipo === 'encontrado' && (
        <>
          {resultadoBusqueda.puntaje < 0.97 ? (
            <Text style={estilos.detalle}>
              Mostramos el residuo más parecido a "{textoBuscado.trim()}". Si no es, mira las otras opciones.
            </Text>
          ) : null}
          <TarjetaResultadoClasificacion resultado={resultadoBusqueda.opcion.resultado} alVerPuntos={verPuntos} />
          {resultadoBusqueda.alternativas.length > 0 && (
            <>
              <Text style={estilos.detalle}>¿Buscabas otro?</Text>
              {resultadoBusqueda.alternativas.map(opcion => (
                <FilaOpcion key={opcion.clave} opcion={opcion} alElegir={elegirSugerencia} />
              ))}
            </>
          )}
        </>
      )}
      {resultadoBusqueda.tipo === 'sugerencias' && (
        <View style={estilos.aviso} accessibilityLiveRegion="polite">
          <Text style={estilos.textoAviso}>
            No reconocemos "{textoBuscado.trim()}" con seguridad. Estos son los residuos más parecidos:
          </Text>
          {resultadoBusqueda.sugerencias.map(opcion => (
            <FilaOpcion key={opcion.clave} opcion={opcion} alElegir={elegirSugerencia} />
          ))}
          <Text style={estilos.detalle}>
            Si no es ninguno, búscalo en la lista. Mientras tanto: si está sucio o mezclado, va en la bolsa negra; si
            puede ser peligroso, no lo botes a la basura común.
          </Text>
          <Boton texto="📋 Ver la lista completa" variante="contorno" alPresionar={abrirLista} />
        </View>
      )}

      <View
        onLayout={evento => {
          posicionLista.current = evento.nativeEvent.layout.y;
        }}
      />
      <Boton
        texto={mostrarLista ? 'Ocultar la lista de residuos' : '📋 Elegir el residuo de una lista'}
        variante="contorno"
        alPresionar={() => setMostrarLista(!mostrarLista)}
      />
      {mostrarLista && (
        <View style={estilos.lista}>
          <CampoTexto etiqueta="Filtrar la lista" value={filtroLista} onChangeText={setFiltroLista} autoCapitalize="none" />
          {opcionesFiltradas.length === 0 ? (
            <Text style={estilos.sinResultado}>Ningún residuo de la lista coincide con "{filtroLista.trim()}".</Text>
          ) : (
            opcionesFiltradas.map(opcion => (
              <FilaOpcion key={opcion.clave} opcion={opcion} alElegir={alElegirDeLista} />
            ))
          )}
        </View>
      )}

      {historial.length > 0 && (
        <>
          <Text style={estilos.seccion} accessibilityRole="header">Tus últimas clasificaciones</Text>
          {historial.slice(0, 5).map(item => (
            <TarjetaDato
              key={`${item.nombre}-${item.fecha}`}
              titulo={item.nombre}
              etiqueta={CANECAS[item.caneca]?.nombre.split(':')[0]}
              colorEtiqueta={colores.verdePrincipal}
              lineas={[
                `${item.origen === 'foto' ? 'Por foto' : item.origen === 'texto' ? 'Buscado por texto' : 'Elegido de la lista'}${item.confianza !== undefined ? ` (${textoConfianza(item.confianza)})` : ''}`,
                formatearFecha(new Date(item.fecha).toISOString()),
              ]}
            />
          ))}
        </>
      )}

      <Text style={estilos.seccion} accessibilityRole="header">Código de colores de Bogotá</Text>
      {Object.values(CANECAS).map(caneca => (
        <TarjetaCaneca key={caneca.id} caneca={caneca} />
      ))}

      <Text style={estilos.seccion} accessibilityRole="header">Catálogo de residuos</Text>
      <AvisoSinConexion fecha={fechaCache} />
      {estaCargando && <ActivityIndicator color={colores.verdePrincipal} />}
      {mensajeError !== '' && <Text style={estilos.sinResultado}>{mensajeError}</Text>}
      <View>{catalogo}</View>
    </ScrollView>
  );
};

// Fila de un residuo con el color de su caneca (lista, sugerencias y alternativas).
// Memorizada: con 166 residuos en la lista, solo se dibujan de nuevo las filas que cambian.
const FilaOpcion = memo(({ opcion, alElegir }: { opcion: OpcionResiduo; alElegir: (opcion: OpcionResiduo) => void }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={`${opcion.nombre}, ${opcion.resultado.caneca.nombre}`}
    onPress={() => alElegir(opcion)}
    style={({ pressed }) => [estilos.opcion, pressed && estilos.opcionPresionada]}>
    <View style={[estilos.punto, { backgroundColor: opcion.resultado.caneca.color }]} />
    <Text style={estilos.textoOpcion}>{opcion.nombre}</Text>
  </Pressable>
));

const estilos = StyleSheet.create({
  contenido: { padding: 16, backgroundColor: colores.grisClaro, flexGrow: 1 },
  titulo: { color: colores.verdePrincipal, fontSize: 20, fontWeight: '800' },
  seccion: { color: colores.verdePrincipal, fontSize: 18, fontWeight: '800', marginTop: 16, marginBottom: 8 },
  sinResultado: { color: colores.grisOscuro, marginVertical: 8 },
  detalle: { color: colores.grisTexto, marginVertical: 4 },
  filaBotones: { marginTop: 4 },
  foto: { width: '100%', height: 220, borderRadius: medidas.radio, marginVertical: 8, backgroundColor: '#E0E0E0' },
  analizando: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 8 },
  aviso: {
    backgroundColor: '#FFF8E1', borderRadius: medidas.radio, padding: 12, marginVertical: 8,
    borderWidth: 1, borderColor: '#FFE082',
  },
  textoAviso: { color: '#6D4C41', fontWeight: '600' },
  lista: { backgroundColor: colores.blanco, borderRadius: medidas.radio, padding: 10, marginVertical: 6, ...sombraSuave },
  opcion: {
    flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingHorizontal: 8,
    borderBottomWidth: 1, borderBottomColor: '#ECEFF1',
  },
  opcionPresionada: { backgroundColor: '#E8F5E9' },
  punto: { width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: '#B0BEC5', marginRight: 10 },
  textoOpcion: { color: colores.grisOscuro, fontSize: 16, flex: 1 },
});

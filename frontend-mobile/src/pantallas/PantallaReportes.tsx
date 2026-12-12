import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Boton } from '../componentes/Boton';
import { ListaConEstado } from '../componentes/ListaConEstado';
import { SelectorOpciones } from '../componentes/SelectorOpciones';
import { TarjetaDato } from '../componentes/TarjetaDato';
import { useSesion } from '../contexto/SesionContexto';
import { colorEstado, ESTADOS_REPORTE, etiquetaEstado } from '../datos/estados';
import { nombreTipoProblema } from '../datos/tiposProblema';
import { colores } from '../estilos/colores';
import { Reporte } from '../modelos/modelos';
import { PropiedadesPantalla } from '../navegacion/rutas';
import { obtenerReportes } from '../servicios/ecoServicios';
import {
  coordenadasDe,
  direccionDeCoordenadas,
  direccionGuardada,
  esUbicacionSoloCoordenadas,
  textoUbicacionReporte,
} from '../servicios/geocodificacionServicio';
import { formatearFecha } from '../utilidades/formato';
import { useConsulta } from '../utilidades/useConsulta';

const FILTROS = [
  { valor: 'TODOS', texto: 'Todos' },
  ...ESTADOS_REPORTE.map(estado => ({ valor: estado, texto: etiquetaEstado(estado) })),
];

// Reportes: GET /Api/Reporte (el ciudadano ve los suyos; el administrador, todos).
// Tocar un reporte abre su detalle, donde se edita, elimina o cambia de estado.
export const PantallaReportes = ({ navigation }: PropiedadesPantalla<'Reportes'>) => {
  const { sesion } = useSesion();
  const esAdministrador = sesion?.rol === 'ADMIN';
  const consulta = useConsulta<Reporte>(obtenerReportes, 'reportes');
  const [filtro, setFiltro] = useState('TODOS');
  const ambito = sesion?.correo ?? 'publico';

  // Reportes cuya ubicación guardada son solo coordenadas: se busca su dirección legible.
  // 1) Las ya conocidas (memoria o SQLite) se leen todas en paralelo y se muestran de una vez.
  // 2) Las que faltan se piden al Geocoder de Android, una a la vez.
  const [direcciones, setDirecciones] = useState<Record<number, string>>({});
  useEffect(() => {
    let vigente = true;
    const conCoordenadas = consulta.datos.filter(
      reporte => esUbicacionSoloCoordenadas(reporte.ubicacion) && coordenadasDe(reporte) !== null,
    );
    (async () => {
      const conocidas = await Promise.all(
        conCoordenadas.map(reporte => {
          const coordenadas = coordenadasDe(reporte);
          return coordenadas ? direccionGuardada(ambito, coordenadas) : Promise.resolve(null);
        }),
      );
      if (!vigente) {
        return;
      }
      const encontradas: Record<number, string> = {};
      conCoordenadas.forEach((reporte, indice) => {
        const direccion = conocidas[indice];
        if (direccion) {
          encontradas[reporte.id] = direccion;
        }
      });
      if (Object.keys(encontradas).length > 0) {
        setDirecciones(actuales => ({ ...actuales, ...encontradas }));
      }
      const pendientes = conCoordenadas.filter(reporte => !encontradas[reporte.id]);
      for (const reporte of pendientes) {
        const coordenadas = coordenadasDe(reporte);
        const direccion = coordenadas ? await direccionDeCoordenadas(ambito, coordenadas) : null;
        if (!vigente) {
          return;
        }
        if (direccion) {
          setDirecciones(actuales => ({ ...actuales, [reporte.id]: direccion }));
        }
      }
    })();
    return () => {
      vigente = false;
    };
  }, [consulta.datos, ambito]);

  // Los más recientes primero y, si hay filtro, solo los de ese estado.
  const reportes = useMemo(
    () =>
      consulta.datos
        .filter(reporte => filtro === 'TODOS' || reporte.estado === filtro)
        .sort((a, b) => b.id - a.id),
    [consulta.datos, filtro],
  );

  const renderizarReporte = useCallback(
    (reporte: Reporte) => (
      <TarjetaDato
        titulo={reporte.titulo}
        etiqueta={etiquetaEstado(reporte.estado)}
        colorEtiqueta={colorEstado(reporte.estado)}
        lineas={[
          nombreTipoProblema(reporte.tipoProblemaId),
          textoUbicacionReporte(reporte.ubicacion, coordenadasDe(reporte), direcciones[reporte.id]),
          formatearFecha(reporte.fechaReporte),
          reporte.imagenUrl ? '📷 Con foto' : null,
        ]}
        alPresionar={() => navigation.navigate('DetalleReporte', { reporte })}
      />
    ),
    [direcciones, navigation],
  );

  const encabezado = (
    <View style={estilos.encabezado}>
      {esAdministrador ? (
        <Text style={estilos.nota}>
          Gestión de reportes: toca uno para cambiar su estado. Los reportes los crean los ciudadanos.
        </Text>
      ) : (
        <Boton texto="Nuevo reporte" alPresionar={() => navigation.navigate('FormularioReporte')} />
      )}
      <SelectorOpciones opciones={FILTROS} seleccionada={filtro} alSeleccionar={setFiltro} />
    </View>
  );

  return (
    <ListaConEstado
      {...consulta}
      datos={reportes}
      encabezado={encabezado}
      textoVacio={filtro === 'TODOS' ? 'No hay reportes registrados.' : 'No hay reportes en este estado.'}
      claveElemento={claveReporte}
      renderizarElemento={renderizarReporte}
    />
  );
};

const claveReporte = (reporte: Reporte): string => String(reporte.id);

const estilos = StyleSheet.create({
  encabezado: { paddingHorizontal: 16, paddingTop: 12 },
  nota: { color: colores.marron, marginBottom: 6 },
});

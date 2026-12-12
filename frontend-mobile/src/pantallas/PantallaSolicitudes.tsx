import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Boton } from '../componentes/Boton';
import { ListaConEstado } from '../componentes/ListaConEstado';
import { SelectorOpciones } from '../componentes/SelectorOpciones';
import { TarjetaDato } from '../componentes/TarjetaDato';
import { useSesion } from '../contexto/SesionContexto';
import { colorEstado, ESTADOS_SOLICITUD, etiquetaEstado } from '../datos/estados';
import { colores } from '../estilos/colores';
import { Solicitud } from '../modelos/modelos';
import { PropiedadesPantalla } from '../navegacion/rutas';
import { obtenerSolicitudes } from '../servicios/ecoServicios';
import { formatearFecha } from '../utilidades/formato';
import { useConsulta } from '../utilidades/useConsulta';

const FILTROS = [
  { valor: 'TODOS', texto: 'Todas' },
  ...ESTADOS_SOLICITUD.map(estado => ({ valor: estado, texto: etiquetaEstado(estado) })),
];

// Solicitudes de recolección: GET /api/solicitudesrecoleccion
// (el ciudadano ve las suyas; el administrador, todas).
export const PantallaSolicitudes = ({ navigation }: PropiedadesPantalla<'Solicitudes'>) => {
  const { sesion } = useSesion();
  const esAdministrador = sesion?.rol === 'ADMIN';
  const consulta = useConsulta<Solicitud>(obtenerSolicitudes, 'solicitudes');
  const [filtro, setFiltro] = useState('TODOS');

  const solicitudes = consulta.datos
    .filter(solicitud => filtro === 'TODOS' || solicitud.estado === filtro)
    .sort((a, b) => b.id - a.id);

  const encabezado = (
    <View style={estilos.encabezado}>
      {esAdministrador ? (
        <Text style={estilos.nota}>
          Gestión de solicitudes: toca una para cambiar su estado. Las solicitudes las crean los ciudadanos.
        </Text>
      ) : (
        <Boton texto="Nueva solicitud" alPresionar={() => navigation.navigate('FormularioSolicitud')} />
      )}
      <SelectorOpciones opciones={FILTROS} seleccionada={filtro} alSeleccionar={setFiltro} />
    </View>
  );

  return (
    <ListaConEstado
      {...consulta}
      datos={solicitudes}
      encabezado={encabezado}
      textoVacio={filtro === 'TODOS' ? 'No hay solicitudes de recolección.' : 'No hay solicitudes en este estado.'}
      claveElemento={solicitud => String(solicitud.id)}
      renderizarElemento={solicitud => (
        <TarjetaDato
          titulo={solicitud.direccion}
          etiqueta={etiquetaEstado(solicitud.estado)}
          colorEtiqueta={colorEstado(solicitud.estado)}
          lineas={[
            `${solicitud.cantidad} ${solicitud.unidad}`,
            solicitud.observaciones,
            formatearFecha(solicitud.fechaSolicitud),
          ]}
          alPresionar={() => navigation.navigate('DetalleSolicitud', { solicitud })}
        />
      )}
    />
  );
};

const estilos = StyleSheet.create({
  encabezado: { paddingHorizontal: 16, paddingTop: 12 },
  nota: { color: colores.marron, marginBottom: 6 },
});

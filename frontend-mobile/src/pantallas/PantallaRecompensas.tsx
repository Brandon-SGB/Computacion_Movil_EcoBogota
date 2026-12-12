import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Boton } from '../componentes/Boton';
import { ListaConEstado } from '../componentes/ListaConEstado';
import { TarjetaDato } from '../componentes/TarjetaDato';
import { colores } from '../estilos/colores';
import { Recompensa } from '../modelos/modelos';
import { PropiedadesPantalla } from '../navegacion/rutas';
import { obtenerRecompensas } from '../servicios/ecoServicios';
import { useConsulta } from '../utilidades/useConsulta';

// Catálogo de recompensas: GET /conrec/recompensas (el ciudadano solo recibe las activas).
// El backend todavía no expone el saldo de puntos del usuario ni una ruta para canjear,
// así que aquí se muestra el catálogo con los puntos que pide cada recompensa.
export const PantallaRecompensas = ({ navigation }: PropiedadesPantalla<'Recompensas'>) => {
  const consulta = useConsulta<Recompensa>(obtenerRecompensas, 'recompensas');
  const recompensas = useMemo(
    () => [...consulta.datos].sort((a, b) => a.puntosRequeridos - b.puntosRequeridos),
    [consulta.datos],
  );

  return (
    <ListaConEstado
      {...consulta}
      datos={recompensas}
      encabezado={
        <View style={estilos.encabezado}>
          <Text style={estilos.nota}>
            Catálogo de recompensas de EcoBogotá. Tu saldo de puntos y el canje estarán disponibles cuando el servidor los habilite.
          </Text>
          <Boton texto="¿Cómo gano puntos?" variante="contorno" conFlecha alPresionar={() => navigation.navigate('GuiaPuntos')} />
        </View>
      }
      textoVacio="Aún no hay recompensas disponibles."
      claveElemento={claveRecompensa}
      renderizarElemento={renderizarRecompensa}
    />
  );
};

const claveRecompensa = (recompensa: Recompensa): string => String(recompensa.id);

const renderizarRecompensa = (recompensa: Recompensa) => (
  <TarjetaDato
    titulo={`🎁 ${recompensa.nombre}`}
    etiqueta={`${recompensa.puntosRequeridos} pts`}
    colorEtiqueta={colores.verdePrincipal}
    lineas={[
      recompensa.descripcion,
      recompensa.stock > 0 ? `Disponibles: ${recompensa.stock}` : 'Agotada por ahora',
    ]}
  />
);

const estilos = StyleSheet.create({
  encabezado: { paddingHorizontal: 16, paddingTop: 12 },
  nota: { color: colores.marron, marginBottom: 4 },
});

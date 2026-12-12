import React, { ReactElement, useCallback } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { colores } from '../estilos/colores';
import { AvisoSinConexion } from './AvisoSinConexion';
import { EsqueletoLista } from './EsqueletoLista';
import { EstadoVista } from './EstadoVista';

interface PropiedadesLista<T> {
  datos: T[];
  estaCargando: boolean;
  mensajeError: string;
  fechaCache: number | null;
  recargar: () => void;
  textoVacio: string;
  claveElemento: (elemento: T) => string;
  renderizarElemento: (elemento: T) => ReactElement;
  // Contenido fijo arriba de la lista (botones o filtros).
  encabezado?: ReactElement | null;
}

// Lista estándar de la app: esqueleto mientras carga, error con Reintentar, lista vacía,
// aviso sin conexión (caché SQLite) y "deslizar hacia abajo para actualizar".
// FlatList solo dibuja lo que está cerca de la pantalla (initialNumToRender, windowSize).
// No usa getItemLayout porque las tarjetas tienen alto variable (más o menos líneas) y un alto
// fijo falso desplazaría mal la lista.
export const ListaConEstado = <T,>({
  datos,
  estaCargando,
  mensajeError,
  fechaCache,
  recargar,
  textoVacio,
  claveElemento,
  renderizarElemento,
  encabezado,
}: PropiedadesLista<T>) => {
  const renderItem = useCallback(({ item }: { item: T }) => renderizarElemento(item), [renderizarElemento]);
  return (
    <View style={estilos.pantalla}>
      {encabezado}
      <AvisoSinConexion fecha={fechaCache} />
      {estaCargando ? (
        <EsqueletoLista />
      ) : (
        <EstadoVista
          estaCargando={false}
          mensajeError={mensajeError}
          estaVacio={datos.length === 0}
          textoVacio={textoVacio}
          alReintentar={recargar}
        />
      )}
      {!estaCargando && !mensajeError && datos.length > 0 && (
        <FlatList
          data={datos}
          keyExtractor={claveElemento}
          contentContainerStyle={estilos.lista}
          renderItem={renderItem}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={7}
          refreshControl={
            <RefreshControl refreshing={false} onRefresh={recargar} colors={[colores.verdePrincipal]} />
          }
        />
      )}
    </View>
  );
};

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.grisClaro },
  lista: { padding: 16 },
});

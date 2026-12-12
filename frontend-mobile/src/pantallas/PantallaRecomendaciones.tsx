import React, { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SelectorOpciones } from '../componentes/SelectorOpciones';
import { TarjetaDato } from '../componentes/TarjetaDato';
import { RECOMENDACIONES } from '../datos/guiaResiduos';
import { colores } from '../estilos/colores';

// Temas disponibles, sin repetir, más la opción "Todas".
const TEMAS = ['Todas', ...new Set(RECOMENDACIONES.map(recomendacion => recomendacion.tema))];

// Recomendaciones ambientales con contenido local: funcionan sin conexión y no usan IA.
export const PantallaRecomendaciones = () => {
  const [tema, setTema] = useState('Todas');
  const lista = RECOMENDACIONES.filter(recomendacion => tema === 'Todas' || recomendacion.tema === tema);

  return (
    <View style={estilos.pantalla}>
      <View style={estilos.filtros}>
        <SelectorOpciones
          opciones={TEMAS.map(opcion => ({ valor: opcion, texto: opcion }))}
          seleccionada={tema}
          alSeleccionar={setTema}
        />
      </View>
      <FlatList
        data={lista}
        keyExtractor={recomendacion => String(recomendacion.id)}
        contentContainerStyle={estilos.lista}
        renderItem={({ item }) => (
          <TarjetaDato
            titulo={`🍃 ${item.titulo}`}
            etiqueta={item.tema}
            colorEtiqueta={colores.verdePrincipal}
            lineas={[item.texto]}
          />
        )}
      />
    </View>
  );
};

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.grisClaro },
  filtros: { paddingHorizontal: 16, paddingTop: 12 },
  lista: { padding: 16 },
});

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { lasEcaLoReciben, ResultadoClasificacion, textoConfianza } from '../datos/reconocimientoResiduos';
import { colores, medidas, sombraSuave } from '../estilos/colores';
import { Boton } from './Boton';
import { Vineta } from './Iconos';
import { TarjetaCaneca } from './TarjetaCaneca';

interface Propiedades {
  resultado: ResultadoClasificacion;
  // Confianza del reconocimiento por foto; no se indica si el usuario eligió el residuo.
  confianza?: number;
  alVerPuntos: () => void;
}

// Texto de la nota sobre las ECA según la caneca.
const notaEca = (resultado: ResultadoClasificacion): string => {
  if (lasEcaLoReciben(resultado.caneca)) {
    return 'Puedes entregarlo a un reciclador o llevarlo a una ECA (estación de clasificación y aprovechamiento). Las ECA son bodegas de recicladores y no publican horario oficial.';
  }
  if (resultado.caneca.id === 'especial' || resultado.caneca.id === 'voluminoso') {
    return 'No lo lleves a las ECA del mapa de Puntos de reciclaje: solo reciben material aprovechable (bolsa blanca).';
  }
  return 'Ojo: las ECA del mapa solo reciben material aprovechable (bolsa blanca). Este residuo no va allí.';
};

// Resultado de clasificar un residuo: nombre, caneca o categoría, cómo prepararlo, por qué no
// va a la basura común, dónde llevarlo y el acceso al mapa (solo si tiene sentido ir a una ECA).
export const TarjetaResultadoClasificacion = ({ resultado, confianza, alVerPuntos }: Propiedades) => {
  // A los residuos peligrosos, posconsumo o voluminosos no se les ofrece el mapa de ECA.
  const mostrarMapa = resultado.caneca.id !== 'especial' && resultado.caneca.id !== 'voluminoso';
  return (
    <View style={estilos.contenedor} accessibilityLiveRegion="polite">
      <Text style={estilos.objeto} accessibilityRole="header">
        {confianza !== undefined ? 'Objeto probable: ' : 'Residuo: '}
        {resultado.nombre}
      </Text>
      {confianza !== undefined ? (
        <Text style={estilos.detalle}>Confianza del reconocimiento: {textoConfianza(confianza)}</Text>
      ) : null}
      {resultado.categoria ? (
        <Text style={estilos.detalle}>
          Categoría: {resultado.categoria.nombre}
          {resultado.categoria.tipo ? ` (${resultado.categoria.tipo})` : ''}
        </Text>
      ) : null}

      <Text style={estilos.subtitulo}>Va en:</Text>
      <TarjetaCaneca caneca={resultado.caneca} />

      <View style={estilos.bloque}>
        <Text style={estilos.subtitulo}>Cómo prepararlo</Text>
        {resultado.consejos.map(consejo => (
          <View key={consejo} style={estilos.filaConsejo}>
            <Vineta color={colores.verdePrincipal} />
            <Text style={estilos.consejo}>{consejo}</Text>
          </View>
        ))}
      </View>

      {resultado.porQueNo ? (
        <View style={estilos.bloque}>
          <Text style={estilos.subtitulo}>Por qué no va a la basura común</Text>
          <Text style={estilos.consejo}>{resultado.porQueNo}</Text>
        </View>
      ) : null}

      {resultado.dondeLlevar ? (
        <View style={estilos.bloque}>
          <Text style={estilos.subtitulo}>Dónde llevarlo</Text>
          <Text style={estilos.consejo}>{resultado.dondeLlevar}</Text>
        </View>
      ) : null}

      {resultado.nota ? <Text style={estilos.aclaracion}>Ten en cuenta: {resultado.nota}</Text> : null}

      <Text style={estilos.nota}>{notaEca(resultado)}</Text>
      {mostrarMapa ? (
        <Boton texto="📍 Ver puntos de reciclaje cercanos" variante="contorno" alPresionar={alVerPuntos} />
      ) : null}
    </View>
  );
};

const estilos = StyleSheet.create({
  contenedor: {
    backgroundColor: colores.blanco, borderRadius: medidas.radio, padding: 14,
    marginVertical: 8, ...sombraSuave,
  },
  objeto: { color: colores.verdePrincipal, fontSize: 18, fontWeight: '800' },
  detalle: { color: colores.grisTexto, marginTop: 2, marginBottom: 4 },
  subtitulo: { color: colores.grisOscuro, fontWeight: '800', marginBottom: 4 },
  bloque: { marginTop: 4, marginBottom: 8 },
  filaConsejo: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 2 },
  consejo: { color: colores.grisOscuro, flex: 1 },
  aclaracion: { color: colores.grisOscuro, backgroundColor: '#E3F2FD', borderRadius: 10, padding: 10, marginBottom: 8 },
  nota: { color: '#6D4C41', backgroundColor: '#FFF8E1', borderRadius: 10, padding: 10, marginBottom: 4 },
});

import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  IconoCamara,
  IconoCamion,
  IconoMoneda,
  IconoProhibido,
  IconoRegalo,
  IconoUbicacion,
} from '../componentes/Iconos';
import {
  ACCIONES_PUNTOS,
  IdIconoGuia,
  PASO_CANJE,
  PASO_SALDO,
  PasoGuia,
  PUNTOS_HABILITADOS,
  REGLAS_PUNTOS,
  textoPuntosAccion,
} from '../datos/guiaPuntos';
import { colores, medidas, sombraSuave } from '../estilos/colores';

const ICONOS: Record<IdIconoGuia, typeof IconoCamara> = {
  reporte: IconoCamara,
  recoleccion: IconoCamion,
  saldo: IconoMoneda,
  canje: IconoRegalo,
  ubicacion: IconoUbicacion,
  prohibido: IconoProhibido,
};

const Icono = ({ id, color = colores.verdePrincipal }: { id: IdIconoGuia; color?: string }) => {
  const Componente = ICONOS[id];
  return (
    <View style={estilos.cajaIcono}>
      <Componente color={color} tamano={26} />
    </View>
  );
};

const Fila = ({ paso, color }: { paso: PasoGuia; color?: string }) => (
  <View style={estilos.fila} accessible accessibilityLabel={`${paso.titulo}. ${paso.texto}`}>
    <Icono id={paso.icono} color={color} />
    <View style={estilos.textos}>
      <Text style={estilos.tituloFila}>{paso.titulo}</Text>
      <Text style={estilos.texto}>{paso.texto}</Text>
    </View>
  </View>
);

// Guía "¿Cómo gano puntos?". Se abre desde Recompensas y desde Inicio.
// Mientras el servidor no otorgue puntos se muestra como "Próximamente" y sin cifras.
export const PantallaGuiaPuntos = () => (
  <ScrollView contentContainerStyle={estilos.contenido}>
    {!PUNTOS_HABILITADOS && (
      <View style={estilos.aviso} accessible accessibilityLabel="Próximamente. Aún no se entregan puntos.">
        <Text style={estilos.etiquetaAviso}>Próximamente</Text>
        <Text style={estilos.textoAviso}>
          Aún no se entregan puntos. Así funcionará cuando el sistema esté listo.
        </Text>
      </View>
    )}

    <View style={estilos.tarjeta}>
      <Text style={estilos.subtitulo} accessibilityRole="header">Acciones que suman puntos</Text>
      {ACCIONES_PUNTOS.map(accion => {
        const puntos = textoPuntosAccion(accion.puntos);
        return (
          <View
            key={accion.id}
            style={estilos.fila}
            accessible
            accessibilityLabel={`${accion.titulo}. ${accion.descripcion} Puntos: ${puntos}.`}>
            <Icono id={accion.icono} />
            <View style={estilos.textos}>
              <Text style={estilos.tituloFila}>{accion.titulo}</Text>
              <Text style={estilos.texto}>{accion.descripcion}</Text>
            </View>
            <Text style={[estilos.puntos, accion.puntos === null && estilos.puntosPendientes]}>{puntos}</Text>
          </View>
        );
      })}
    </View>

    <View style={estilos.tarjeta}>
      <Fila paso={PASO_SALDO} color={colores.azul} />
      <Fila paso={PASO_CANJE} color={colores.marron} />
    </View>

    <View style={estilos.tarjeta}>
      <Text style={estilos.subtitulo} accessibilityRole="header">Reglas</Text>
      {REGLAS_PUNTOS.map(regla => (
        <Fila key={regla.titulo} paso={regla} color={regla.icono === 'prohibido' ? colores.rojoError : colores.verdePrincipal} />
      ))}
    </View>
  </ScrollView>
);

const estilos = StyleSheet.create({
  contenido: { padding: 16, backgroundColor: colores.grisClaro, flexGrow: 1 },
  aviso: {
    backgroundColor: '#FFF8E1', borderRadius: medidas.radio, padding: 14, marginBottom: 12,
    borderWidth: 1, borderColor: '#FFE082',
  },
  etiquetaAviso: {
    alignSelf: 'flex-start', backgroundColor: colores.marron, color: colores.blanco, fontWeight: '800',
    fontSize: 13, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, overflow: 'hidden', marginBottom: 6,
  },
  textoAviso: { color: colores.grisOscuro, fontSize: 15 },
  tarjeta: {
    backgroundColor: colores.blanco, borderRadius: medidas.radio, padding: 16, marginBottom: 12, ...sombraSuave,
  },
  subtitulo: { color: colores.verdePrincipal, fontSize: 18, fontWeight: '800', marginBottom: 4 },
  fila: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  cajaIcono: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: colores.grisClaro,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  textos: { flex: 1 },
  tituloFila: { color: colores.grisOscuro, fontSize: 16, fontWeight: '700' },
  texto: { color: colores.grisTexto, fontSize: 14, marginTop: 2 },
  puntos: { color: colores.verdePrincipal, fontWeight: '800', fontSize: 14, marginLeft: 8, textAlign: 'right' },
  puntosPendientes: { color: colores.grisTexto, fontWeight: '700', fontSize: 13 },
});

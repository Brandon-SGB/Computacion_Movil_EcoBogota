import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colores, medidas, sombraSuave } from '../estilos/colores';

const URL_DATASET =
  'https://datosabiertos.bogota.gov.co/dataset/estacion-clasificacion-y-aprovechamiento-de-residuos-solidos-bogota-d-c';
const URL_LICENCIA = 'https://creativecommons.org/licenses/by/4.0/deed.es';

const Enlace = ({ texto, url }: { texto: string; url: string }) => (
  <Pressable accessibilityRole="link" accessibilityLabel={texto} onPress={() => Linking.openURL(url)}>
    <Text style={estilos.enlace}>{texto}</Text>
  </Pressable>
);

// Acerca de EcoBogotá y créditos de los datos abiertos que usa la app.
export const PantallaAcercaDe = () => (
  <ScrollView contentContainerStyle={estilos.contenido}>
    <View style={estilos.tarjeta}>
      <Text style={estilos.titulo} accessibilityRole="header">EcoBogotá</Text>
      <Text style={estilos.texto}>
        Aplicación para separar mejor los residuos en Bogotá, encontrar dónde entregar el material
        aprovechable, reportar problemas ambientales y solicitar recolección.
      </Text>
    </View>

    <View style={estilos.tarjeta}>
      <Text style={estilos.subtitulo} accessibilityRole="header">Puntos de reciclaje (ECA)</Text>
      <Text style={estilos.texto}>
        Fuente: Datos Abiertos Bogotá, conjunto de datos "Estación clasificación y aprovechamiento de residuos
        sólidos. POT Bogotá D.C." (Decreto 555 de 2021).
      </Text>
      <Text style={estilos.texto}>Licencia: Creative Commons Atribución 4.0 Internacional (CC BY 4.0).</Text>
      <Text style={estilos.texto}>
        Cambios hechos por EcoBogotá: las coordenadas se convirtieron de MAGNA-SIRGAS (cartesianas Bogotá) a
        latitud y longitud (WGS84) y se agregó el texto de materiales que recibe una ECA.
      </Text>
      <Text style={estilos.texto}>
        Las ECA son bodegas de recicladores definidas en el POT 2021, no puntos limpios. El conjunto de datos no
        incluye horarios: confirma antes de ir.
      </Text>
      <Enlace texto="Ver el conjunto de datos" url={URL_DATASET} />
      <Enlace texto="Ver la licencia CC BY 4.0" url={URL_LICENCIA} />
    </View>

    <View style={estilos.tarjeta}>
      <Text style={estilos.subtitulo} accessibilityRole="header">Clasificación por foto</Text>
      <Text style={estilos.texto}>
        El reconocimiento de la foto se hace en el celular, sin conexión, y la foto no se envía a ningún
        servidor de EcoBogotá. La librería de reconocimiento de Google puede enviar a Google métricas de uso y
        rendimiento (no la foto). Es una ayuda: si el resultado no es seguro, la app lo dice y te pide elegir
        el residuo.
      </Text>
    </View>
  </ScrollView>
);

const estilos = StyleSheet.create({
  contenido: { padding: 16, backgroundColor: colores.grisClaro, flexGrow: 1 },
  tarjeta: {
    backgroundColor: colores.blanco, borderRadius: medidas.radio, padding: 16, marginBottom: 12, ...sombraSuave,
  },
  titulo: { color: colores.verdePrincipal, fontSize: 22, fontWeight: '800', marginBottom: 6 },
  subtitulo: { color: colores.verdePrincipal, fontSize: 18, fontWeight: '800', marginBottom: 6 },
  texto: { color: colores.grisOscuro, fontSize: 15, marginTop: 4 },
  enlace: { color: colores.azul, fontWeight: '700', marginTop: 10, paddingVertical: 4 },
});

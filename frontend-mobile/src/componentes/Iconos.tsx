import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colores } from '../estilos/colores';

// Íconos dibujados con bordes de View, sin caracteres especiales: se ven igual en cualquier
// celular, aunque su fuente no tenga flechas, chulos o viñetas (por ejemplo "→" o "✓").

interface PropiedadesIcono {
  color: string;
  tamano?: number;
}

// Flecha tipo chevron que apunta a la derecha.
export const IconoFlecha = ({ color, tamano = 10 }: PropiedadesIcono) => (
  <View
    importantForAccessibility="no"
    accessibilityElementsHidden
    style={{
      width: tamano,
      height: tamano,
      borderTopWidth: Math.max(2, tamano / 4.5),
      borderRightWidth: Math.max(2, tamano / 4.5),
      borderColor: color,
      transform: [{ rotate: '45deg' }],
      marginLeft: tamano * 0.5,
    }}
  />
);

// Chulo (marca de verificación).
export const IconoChulo = ({ color, tamano = 48 }: PropiedadesIcono) => (
  <View
    importantForAccessibility="no"
    accessibilityElementsHidden
    style={{
      width: tamano * 0.45,
      height: tamano * 0.9,
      borderRightWidth: tamano * 0.16,
      borderBottomWidth: tamano * 0.16,
      borderColor: color,
      transform: [{ rotate: '45deg' }],
      marginTop: -tamano * 0.18,
    }}
  />
);

// Viñeta redonda para listas.
export const Vineta = ({ color, tamano = 6 }: PropiedadesIcono) => (
  <View
    importantForAccessibility="no"
    accessibilityElementsHidden
    style={[estilos.vineta, { width: tamano, height: tamano, borderRadius: tamano / 2, backgroundColor: color }]}
  />
);

// Íconos de la guía de puntos: figuras geométricas con View, escaladas a "tamano".
// Se dibujan dentro de un cuadro de tamano x tamano para que todos queden alineados.
const Cuadro = ({ tamano, children }: { tamano: number; children: React.ReactNode }) => (
  <View
    importantForAccessibility="no-hide-descendants"
    accessibilityElementsHidden
    style={[estilos.centrado, { width: tamano, height: tamano }]}>
    {children}
  </View>
);

// Cámara: cuerpo redondeado, visor arriba y lente.
export const IconoCamara = ({ color, tamano = 28 }: PropiedadesIcono) => {
  const t = tamano;
  return (
    <Cuadro tamano={t}>
      <View style={[estilos.absoluto, { top: t * 0.14, left: t * 0.32, width: t * 0.3, height: t * 0.14, backgroundColor: color, borderTopLeftRadius: t * 0.05, borderTopRightRadius: t * 0.05 }]} />
      <View style={[estilos.absoluto, { top: t * 0.26, width: t * 0.9, height: t * 0.6, borderRadius: t * 0.12, backgroundColor: color }]} />
      <View style={[estilos.absoluto, { top: t * 0.36, width: t * 0.4, height: t * 0.4, borderRadius: t * 0.2, borderWidth: t * 0.07, borderColor: colores.blanco }]} />
    </Cuadro>
  );
};

// Camión: caja de carga, cabina y dos ruedas.
export const IconoCamion = ({ color, tamano = 28 }: PropiedadesIcono) => {
  const t = tamano;
  const rueda = { position: 'absolute' as const, top: t * 0.64, width: t * 0.22, height: t * 0.22, borderRadius: t * 0.11, backgroundColor: color, borderWidth: t * 0.04, borderColor: colores.blanco };
  return (
    <Cuadro tamano={t}>
      <View style={[estilos.absoluto, { left: t * 0.02, top: t * 0.2, width: t * 0.6, height: t * 0.5, borderRadius: t * 0.05, backgroundColor: color }]} />
      <View style={[estilos.absoluto, { left: t * 0.66, top: t * 0.36, width: t * 0.32, height: t * 0.34, borderTopRightRadius: t * 0.12, borderRadius: t * 0.04, backgroundColor: color }]} />
      <View style={[rueda, { left: t * 0.12 }]} />
      <View style={[rueda, { left: t * 0.68 }]} />
    </Cuadro>
  );
};

// Moneda: círculo con un anillo interior.
export const IconoMoneda = ({ color, tamano = 28 }: PropiedadesIcono) => {
  const t = tamano;
  return (
    <Cuadro tamano={t}>
      <View style={[estilos.centrado, { width: t * 0.86, height: t * 0.86, borderRadius: t * 0.43, backgroundColor: color }]}>
        <View style={{ width: t * 0.54, height: t * 0.54, borderRadius: t * 0.27, borderWidth: t * 0.07, borderColor: colores.blanco }} />
      </View>
    </Cuadro>
  );
};

// Regalo: tapa, caja y cinta.
export const IconoRegalo = ({ color, tamano = 28 }: PropiedadesIcono) => {
  const t = tamano;
  return (
    <Cuadro tamano={t}>
      <View style={[estilos.absoluto, { top: t * 0.18, width: t * 0.9, height: t * 0.22, borderRadius: t * 0.04, backgroundColor: color }]} />
      <View style={[estilos.absoluto, { top: t * 0.44, width: t * 0.76, height: t * 0.46, borderRadius: t * 0.04, backgroundColor: color }]} />
      <View style={[estilos.absoluto, { top: t * 0.18, width: t * 0.12, height: t * 0.72, backgroundColor: colores.blanco }]} />
      <View style={[estilos.absoluto, { top: t * 0.06, left: t * 0.24, width: t * 0.22, height: t * 0.16, borderRadius: t * 0.08, borderWidth: t * 0.06, borderColor: color }]} />
      <View style={[estilos.absoluto, { top: t * 0.06, right: t * 0.24, width: t * 0.22, height: t * 0.16, borderRadius: t * 0.08, borderWidth: t * 0.06, borderColor: color }]} />
    </Cuadro>
  );
};

// Pin de ubicación: gota (cuadro girado con tres esquinas redondas) con un punto blanco.
export const IconoUbicacion = ({ color, tamano = 28 }: PropiedadesIcono) => {
  const t = tamano;
  const lado = t * 0.62;
  return (
    <Cuadro tamano={t}>
      <View style={[estilos.centrado, { width: lado, height: lado, marginTop: -t * 0.12, backgroundColor: color, borderTopLeftRadius: lado / 2, borderTopRightRadius: lado / 2, borderBottomLeftRadius: lado / 2, transform: [{ rotate: '45deg' }] }]}>
        <View style={{ width: lado * 0.38, height: lado * 0.38, borderRadius: lado * 0.19, backgroundColor: colores.blanco }} />
      </View>
    </Cuadro>
  );
};

// Prohibido: círculo con una barra diagonal.
export const IconoProhibido = ({ color, tamano = 28 }: PropiedadesIcono) => {
  const t = tamano;
  return (
    <Cuadro tamano={t}>
      <View style={{ width: t * 0.86, height: t * 0.86, borderRadius: t * 0.43, borderWidth: t * 0.11, borderColor: color }} />
      <View style={[estilos.absoluto, { width: t * 0.11, height: t * 0.8, backgroundColor: color, transform: [{ rotate: '45deg' }] }]} />
    </Cuadro>
  );
};

const estilos = StyleSheet.create({
  vineta: { marginTop: 8, marginRight: 8 },
  absoluto: { position: 'absolute' },
  centrado: { alignItems: 'center', justifyContent: 'center' },
});

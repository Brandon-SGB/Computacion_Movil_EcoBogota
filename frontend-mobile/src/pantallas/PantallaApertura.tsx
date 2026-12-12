import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Image, StyleSheet, Text } from 'react-native';
import { FondoAmbiental } from '../componentes/FondoAmbiental';
import { colores } from '../estilos/colores';

const logo = require('../assets/logo/logo.png');

// Pantalla de apertura: se ve solo mientras se lee la sesión guardada,
// sin esperas artificiales. Luego la navegación lleva al login o al inicio.
export const PantallaApertura = () => {
  const opacidad = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacidad, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, [opacidad]);

  return (
    <FondoAmbiental>
      <Animated.View style={[estilos.centro, { opacity: opacidad }]}>
        <Image source={logo} style={estilos.logo} accessibilityLabel="Logo de EcoBogotá" />
        <Text style={estilos.nombre} accessibilityRole="header">EcoBogotá</Text>
        <Text style={estilos.lema}>Pequeñas acciones, grandes cambios.</Text>
        <ActivityIndicator size="large" color={colores.verdePrincipal} style={estilos.carga} />
        <Text style={estilos.cargando}>Cargando...</Text>
      </Animated.View>
    </FondoAmbiental>
  );
};

const estilos = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  logo: { width: 200, height: 196, resizeMode: 'contain' },
  nombre: { color: colores.verdePrincipal, fontSize: 34, fontWeight: '800', marginTop: 16 },
  lema: { color: colores.marron, fontSize: 18, textAlign: 'center', marginTop: 6 },
  carga: { marginTop: 32 },
  cargando: { color: colores.grisOscuro, marginTop: 8 },
});

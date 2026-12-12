import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { colores, medidas } from '../estilos/colores';

const imagenBanner = require('../assets/imagenes/banner.png');

// Banner de la pantalla principal: la imagen se mueve levemente y el texto aparece poco a poco.
// Usa Animated de React Native con el controlador nativo, sin dependencias extra.
export const BannerAmbiental = () => {
  const desplazamiento = useRef(new Animated.Value(0)).current;
  const opacidadTexto = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacidadTexto, {
      toValue: 1,
      duration: 700,
      useNativeDriver: true,
    }).start();

    // Movimiento suave de ida y vuelta, como hojas con el viento.
    const vaiven = Animated.loop(
      Animated.sequence([
        Animated.timing(desplazamiento, {
          toValue: 1, duration: 2500, easing: Easing.inOut(Easing.sin), useNativeDriver: true,
        }),
        Animated.timing(desplazamiento, {
          toValue: 0, duration: 2500, easing: Easing.inOut(Easing.sin), useNativeDriver: true,
        }),
      ]),
    );
    vaiven.start();
    return () => vaiven.stop();
  }, [desplazamiento, opacidadTexto]);

  const moverX = desplazamiento.interpolate({ inputRange: [0, 1], outputRange: [-4, 4] });

  return (
    <View>
      <View style={estilos.marco}>
        <Animated.View
          style={[estilos.capa, { transform: [{ translateX: moverX }, { scale: 1.04 }] }]}>
          <Image
            source={imagenBanner}
            style={estilos.imagen}
            resizeMode="cover"
            accessibilityLabel="Parque con árboles y una caneca de reciclaje frente a Bogotá"
          />
        </Animated.View>
      </View>
      <Animated.View style={{ opacity: opacidadTexto }}>
        <Text style={estilos.titulo} accessibilityRole="header">
          Recicla y transforma Bogotá
        </Text>
        <Text style={estilos.subtitulo}>Cada residuo tiene una nueva oportunidad.</Text>
      </Animated.View>
    </View>
  );
};

const estilos = StyleSheet.create({
  // La proporción fija (392 x 148 px) evita que la ilustración 3D se deforme en pantallas de distinto ancho.
  marco: { borderRadius: medidas.radio, overflow: 'hidden', width: '100%', aspectRatio: 392 / 148 },
  capa: { width: '100%', height: '100%' },
  imagen: { width: '100%', height: '100%' },
  titulo: {
    color: colores.verdePrincipal, fontSize: 20, fontWeight: '800',
    textAlign: 'center', marginTop: 10,
  },
  subtitulo: { color: colores.grisOscuro, fontSize: 14, textAlign: 'center' },
});

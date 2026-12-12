import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../componentes/Boton';
import { FondoAmbiental } from '../componentes/FondoAmbiental';
import { IconoChulo } from '../componentes/Iconos';
import { colores } from '../estilos/colores';
import { PropiedadesPantalla } from '../navegacion/rutas';

const logo = require('../assets/logo/logo.png');

// Se abre solo después de una respuesta exitosa del servidor (formularios de reporte y solicitud).
// No muestra puntos ganados porque el backend no expone el saldo de puntos del usuario.
export const PantallaAgradecimiento = ({ navigation, route }: PropiedadesPantalla<'Agradecimiento'>) => {
  const escala = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    Animated.spring(escala, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  }, [escala]);

  return (
    <FondoAmbiental>
      <View style={estilos.centro}>
        <Image source={logo} style={estilos.logo} accessibilityLabel="Logo de EcoBogotá" />
        <Animated.View style={[estilos.sello, { transform: [{ scale: escala }] }]}>
          <View accessible accessibilityLabel="Operación exitosa">
            <IconoChulo color={colores.blanco} tamano={56} />
          </View>
        </Animated.View>
        <Text style={estilos.titulo} accessibilityRole="header">¡Gracias por cuidar Bogotá!</Text>
        <Text style={estilos.mensaje}>{route.params.mensaje}</Text>
        <Text style={estilos.mensaje}>
          Tu participación contribuye a construir una ciudad más limpia, sostenible y responsable con el medio ambiente.
        </Text>
        <View style={estilos.boton}>
          <Boton texto="Volver al inicio" conFlecha alPresionar={() => navigation.popToTop()} />
        </View>
      </View>
    </FondoAmbiental>
  );
};

const estilos = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  logo: { width: 90, height: 88, resizeMode: 'contain', marginBottom: 16 },
  sello: {
    width: 110, height: 110, borderRadius: 55, backgroundColor: colores.verdePrincipal,
    alignItems: 'center', justifyContent: 'center',
  },
  titulo: { color: colores.verdePrincipal, fontSize: 26, fontWeight: '800', textAlign: 'center', marginTop: 20 },
  mensaje: { color: colores.grisOscuro, fontSize: 16, textAlign: 'center', marginTop: 10 },
  boton: { alignSelf: 'stretch', marginTop: 24 },
});

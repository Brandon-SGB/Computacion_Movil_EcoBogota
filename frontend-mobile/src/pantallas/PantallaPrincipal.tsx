import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BannerAmbiental } from '../componentes/BannerAmbiental';
import { Boton } from '../componentes/Boton';
import { TarjetaServicio } from '../componentes/TarjetaServicio';
import { useSesion } from '../contexto/SesionContexto';
import { colores } from '../estilos/colores';
import { PropiedadesPantalla, RutasApp } from '../navegacion/rutas';
import { textoSaludo } from '../utilidades/saludo';

// Ícono de 40 dp con su propio archivo pequeño (40, 80 y 120 px según la densidad de la pantalla).
const logo = require('../assets/logo/logo-icono.png');

export const PantallaPrincipal = ({ navigation }: PropiedadesPantalla<'Principal'>) => {
  const { sesion } = useSesion();
  const esAdministrador = sesion?.rol === 'ADMIN';
  // Nombre escrito al registrarse (solo el primero); nunca se pregunta al iniciar sesión.
  const saludo = textoSaludo(sesion?.nombre, sesion?.correo);

  return (
    <View style={estilos.pantalla}>
      <View style={estilos.encabezado}>
        <Image source={logo} style={estilos.logoPequeno} accessibilityLabel="Logo de EcoBogotá" />
        <Text style={estilos.nombreApp}>EcoBogotá</Text>
      </View>

      <ScrollView contentContainerStyle={estilos.contenido}>
        <Text style={estilos.bienvenida} accessibilityRole="header">{saludo}</Text>
        <Text style={estilos.lema}>Una ciudad sostenible comienza contigo.</Text>

        <BannerAmbiental />
        <Boton texto="Comenzar a reciclar" conFlecha alPresionar={() => navigation.navigate('Residuos')} />

        <Text style={estilos.seccion} accessibilityRole="header">Explora nuestros servicios</Text>
        <View style={estilos.cuadricula}>
          <TarjetaServicio icono="♻️" titulo="Clasificar residuos" colorFondo="#E8F5E9" alPresionar={() => navigation.navigate('Residuos')} />
          <TarjetaServicio icono="📍" titulo="Puntos de reciclaje" colorFondo="#E3F2FD" alPresionar={() => navigation.navigate('Puntos')} />
          <TarjetaServicio icono="📷" titulo="Reportes ambientales" colorFondo="#EFEBE9" alPresionar={() => navigation.navigate('Reportes')} />
          <TarjetaServicio icono="🚚" titulo="Solicitar recolección" colorFondo="#E3F2FD" alPresionar={() => navigation.navigate('Solicitudes')} />
          <TarjetaServicio icono="🎁" titulo="Recompensas" colorFondo="#EFEBE9" alPresionar={() => navigation.navigate('Recompensas')} />
          <TarjetaServicio icono="🍃" titulo="Recomendaciones" colorFondo="#E8F5E9" alPresionar={() => navigation.navigate('Recomendaciones')} />
        </View>
        <Boton texto="¿Cómo gano puntos?" variante="contorno" conFlecha alPresionar={() => navigation.navigate('GuiaPuntos')} />

        {esAdministrador && (
          <View style={estilos.panelAdmin}>
            <Text style={estilos.seccion} accessibilityRole="header">Gestión (administrador)</Text>
            <Text style={estilos.textoAdmin}>
              Como administrador ves todos los reportes y solicitudes y puedes cambiar su estado.
            </Text>
            <Boton texto="Gestionar reportes" variante="contorno" alPresionar={() => navigation.navigate('Reportes')} />
            <Boton texto="Gestionar solicitudes" variante="contorno" alPresionar={() => navigation.navigate('Solicitudes')} />
          </View>
        )}
      </ScrollView>

      <BarraInferior alNavegar={ruta => navigation.navigate(ruta)} />
    </View>
  );
};

type RutaBarra = 'Residuos' | 'Puntos' | 'Perfil';

// Navegación inferior: Inicio, Residuos, Puntos y Perfil.
const BarraInferior = ({ alNavegar }: { alNavegar: (ruta: RutaBarra & keyof RutasApp) => void }) => {
  const opciones: { icono: string; texto: string; ruta?: RutaBarra }[] = [
    { icono: '🏠', texto: 'Inicio' },
    { icono: '♻️', texto: 'Residuos', ruta: 'Residuos' },
    { icono: '📍', texto: 'Puntos', ruta: 'Puntos' },
    { icono: '👤', texto: 'Perfil', ruta: 'Perfil' },
  ];
  return (
    <View style={estilos.barra} accessibilityRole="tablist">
      {opciones.map(opcion => (
        <Pressable
          key={opcion.texto}
          accessibilityRole="tab"
          accessibilityLabel={opcion.texto}
          accessibilityState={{ selected: !opcion.ruta }}
          onPress={() => opcion.ruta && alNavegar(opcion.ruta)}
          style={estilos.opcionBarra}>
          <Text style={estilos.iconoBarra} importantForAccessibility="no">{opcion.icono}</Text>
          <Text style={[estilos.textoBarra, !opcion.ruta && estilos.textoActivo]}>{opcion.texto}</Text>
        </Pressable>
      ))}
    </View>
  );
};

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.blanco },
  encabezado: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colores.verdePrincipal, paddingHorizontal: 16, paddingVertical: 12,
  },
  logoPequeno: { width: 40, height: 40, resizeMode: 'contain', backgroundColor: colores.blanco, borderRadius: 20 },
  nombreApp: { color: colores.blanco, fontSize: 22, fontWeight: '800', marginLeft: 10 },
  contenido: { padding: 16, paddingBottom: 24 },
  bienvenida: { color: colores.verdePrincipal, fontSize: 22, fontWeight: '800', textAlign: 'center' },
  lema: { color: colores.grisOscuro, textAlign: 'center', marginBottom: 12 },
  seccion: { color: colores.verdePrincipal, fontSize: 18, fontWeight: '800', marginTop: 16, marginBottom: 10 },
  cuadricula: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  panelAdmin: { marginTop: 8 },
  textoAdmin: { color: colores.grisOscuro },
  barra: {
    flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#E0E0E0',
    backgroundColor: colores.blanco, paddingVertical: 6,
  },
  opcionBarra: { flex: 1, alignItems: 'center', minHeight: 48, justifyContent: 'center' },
  iconoBarra: { fontSize: 20 },
  textoBarra: { color: colores.grisTexto, fontSize: 12 },
  textoActivo: { color: colores.verdePrincipal, fontWeight: '800' },
});

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSesion } from '../contexto/SesionContexto';
import { colores } from '../estilos/colores';
import { RutasApp } from './rutas';
import { PantallaApertura } from '../pantallas/PantallaApertura';
import { PantallaInicioSesion } from '../pantallas/PantallaInicioSesion';
import { PantallaRegistro } from '../pantallas/PantallaRegistro';
import { PantallaPrincipal } from '../pantallas/PantallaPrincipal';
import { PantallaResiduos } from '../pantallas/PantallaResiduos';
import { PantallaPuntos } from '../pantallas/PantallaPuntos';
import { PantallaReportes } from '../pantallas/PantallaReportes';
import { PantallaFormularioReporte } from '../pantallas/PantallaFormularioReporte';
import { PantallaDetalleReporte } from '../pantallas/PantallaDetalleReporte';
import { PantallaSeleccionarUbicacion } from '../pantallas/PantallaSeleccionarUbicacion';
import { PantallaSolicitudes } from '../pantallas/PantallaSolicitudes';
import { PantallaFormularioSolicitud } from '../pantallas/PantallaFormularioSolicitud';
import { PantallaDetalleSolicitud } from '../pantallas/PantallaDetalleSolicitud';
import { PantallaRecompensas } from '../pantallas/PantallaRecompensas';
import { PantallaGuiaPuntos } from '../pantallas/PantallaGuiaPuntos';
import { PantallaRecomendaciones } from '../pantallas/PantallaRecomendaciones';
import { PantallaAgradecimiento } from '../pantallas/PantallaAgradecimiento';
import { PantallaPerfil } from '../pantallas/PantallaPerfil';
import { PantallaAcercaDe } from '../pantallas/PantallaAcercaDe';

const Pila = createNativeStackNavigator<RutasApp>();

const opcionesEncabezado = {
  headerStyle: { backgroundColor: colores.verdePrincipal },
  headerTintColor: colores.blanco,
  headerTitleStyle: { fontWeight: '700' as const },
};

// Bloqueo de acceso: sin sesión solo existen las pantallas públicas.
// Al cerrar sesión las pantallas protegidas se desmontan, así que "atrás" no puede volver a ellas.
export const Navegacion = () => {
  const { sesion, estaRestaurando } = useSesion();

  if (estaRestaurando) {
    return <PantallaApertura />;
  }

  return (
    <NavigationContainer>
      <Pila.Navigator screenOptions={opcionesEncabezado}>
        {sesion ? (
          <>
            <Pila.Screen name="Principal" component={PantallaPrincipal} options={{ headerShown: false }} />
            <Pila.Screen name="Residuos" component={PantallaResiduos} options={{ title: 'Clasificar residuos' }} />
            <Pila.Screen name="Puntos" component={PantallaPuntos} options={{ title: 'Puntos de reciclaje' }} />
            <Pila.Screen name="Reportes" component={PantallaReportes} options={{ title: 'Reportes ambientales' }} />
            <Pila.Screen
              name="FormularioReporte"
              component={PantallaFormularioReporte}
              options={({ route }) => ({ title: route.params?.reporte ? 'Editar reporte' : 'Nuevo reporte' })}
            />
            <Pila.Screen name="DetalleReporte" component={PantallaDetalleReporte} options={{ title: 'Detalle del reporte' }} />
            <Pila.Screen name="SeleccionarUbicacion" component={PantallaSeleccionarUbicacion} options={{ title: 'Elegir ubicación' }} />
            <Pila.Screen name="Solicitudes" component={PantallaSolicitudes} options={{ title: 'Solicitudes de recolección' }} />
            <Pila.Screen
              name="FormularioSolicitud"
              component={PantallaFormularioSolicitud}
              options={({ route }) => ({ title: route.params?.solicitud ? 'Editar solicitud' : 'Solicitar recolección' })}
            />
            <Pila.Screen name="DetalleSolicitud" component={PantallaDetalleSolicitud} options={{ title: 'Detalle de la solicitud' }} />
            <Pila.Screen name="Recompensas" component={PantallaRecompensas} options={{ title: 'Recompensas' }} />
            <Pila.Screen name="GuiaPuntos" component={PantallaGuiaPuntos} options={{ title: '¿Cómo gano puntos?' }} />
            <Pila.Screen name="Recomendaciones" component={PantallaRecomendaciones} options={{ title: 'Recomendaciones' }} />
            <Pila.Screen name="Perfil" component={PantallaPerfil} options={{ title: 'Perfil' }} />
            <Pila.Screen name="AcercaDe" component={PantallaAcercaDe} options={{ title: 'Acerca de y créditos' }} />
            <Pila.Screen
              name="Agradecimiento"
              component={PantallaAgradecimiento}
              options={{ headerShown: false, gestureEnabled: false }}
            />
          </>
        ) : (
          <>
            <Pila.Screen name="InicioSesion" component={PantallaInicioSesion} options={{ headerShown: false }} />
            <Pila.Screen name="Registro" component={PantallaRegistro} options={{ title: 'Crear cuenta' }} />
          </>
        )}
      </Pila.Navigator>
    </NavigationContainer>
  );
};

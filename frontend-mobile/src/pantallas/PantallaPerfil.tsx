import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../componentes/Boton';
import { TarjetaNombre } from '../componentes/TarjetaNombre';
import { useSesion } from '../contexto/SesionContexto';
import { colores, medidas, sombraSuave } from '../estilos/colores';
import { PropiedadesPantalla } from '../navegacion/rutas';
import { textoSaludo } from '../utilidades/saludo';

// Perfil con el saludo, los datos de la sesión, "Cambiar mi nombre" y el cierre de sesión.
export const PantallaPerfil = ({ navigation }: PropiedadesPantalla<'Perfil'>) => {
  const { sesion, cerrarSesion, guardarNombre } = useSesion();
  const [editandoNombre, setEditandoNombre] = useState(false);
  const saludo = textoSaludo(sesion?.nombre, sesion?.correo);

  return (
    <ScrollView contentContainerStyle={estilos.pantalla} keyboardShouldPersistTaps="handled">
      <View style={estilos.tarjeta}>
        <Text style={estilos.nombre} accessibilityRole="header">{saludo}</Text>
        {sesion?.nombre ? <Text style={estilos.dato}>Nombre: {sesion.nombre}</Text> : null}
        <Text style={estilos.dato}>Correo: {sesion?.correo}</Text>
        <Text style={estilos.dato}>
          Rol: {sesion?.rol === 'ADMIN' ? 'Administrador' : 'Ciudadano'}
        </Text>
      </View>
      {editandoNombre ? (
        <TarjetaNombre
          titulo="Tu nombre"
          texto="Se usa en el saludo de Inicio y se guarda en este celular."
          valorInicial={sesion?.nombre ?? ''}
          textoCancelar="Cancelar"
          alGuardar={async valor => {
            await guardarNombre(valor);
            setEditandoNombre(false);
          }}
          alCancelar={() => setEditandoNombre(false)}
        />
      ) : (
        <Boton
          texto="Cambiar mi nombre"
          variante="contorno"
          alPresionar={() => setEditandoNombre(true)}
        />
      )}
      <Boton texto="Acerca de y créditos" variante="contorno" alPresionar={() => navigation.navigate('AcercaDe')} />
      <Boton texto="Cerrar sesión" variante="contorno" alPresionar={cerrarSesion} />
    </ScrollView>
  );
};

const estilos = StyleSheet.create({
  pantalla: { flexGrow: 1, padding: 16, backgroundColor: colores.grisClaro },
  tarjeta: {
    backgroundColor: colores.blanco, borderRadius: medidas.radio, padding: 16,
    marginBottom: 16, ...sombraSuave,
  },
  nombre: { color: colores.verdePrincipal, fontSize: 20, fontWeight: '800', marginBottom: 6 },
  dato: { color: colores.grisOscuro, fontSize: 16, marginTop: 4 },
});

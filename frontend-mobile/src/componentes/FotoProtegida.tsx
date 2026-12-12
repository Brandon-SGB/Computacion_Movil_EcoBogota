import React, { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { colores, medidas } from '../estilos/colores';
import { obtenerToken } from '../servicios/clienteApi';

// Muestra la foto de un reporte. GET /Api/{id}/foto exige el token,
// así que se envía el encabezado Authorization junto con la dirección de la imagen.
export const FotoProtegida = ({ url }: { url: string }) => {
  const [estado, setEstado] = useState<'cargando' | 'lista' | 'error'>('cargando');
  const token = obtenerToken();

  return (
    <View style={estilos.marco}>
      <Image
        source={{ uri: url, headers: token ? { Authorization: `Bearer ${token}` } : undefined }}
        style={estilos.imagen}
        resizeMode="cover"
        accessibilityLabel="Foto del reporte"
        onLoad={() => setEstado('lista')}
        onError={() => setEstado('error')}
      />
      {estado === 'cargando' && (
        <ActivityIndicator style={estilos.centro} color={colores.verdePrincipal} />
      )}
      {estado === 'error' && (
        <Text style={[estilos.centro, estilos.error]}>No se pudo cargar la foto.</Text>
      )}
    </View>
  );
};

const estilos = StyleSheet.create({
  marco: {
    width: '100%', aspectRatio: 4 / 3, borderRadius: medidas.radio, overflow: 'hidden',
    backgroundColor: '#ECEFF1', marginVertical: 8, justifyContent: 'center', alignItems: 'center',
  },
  imagen: { ...StyleSheet.absoluteFill },
  centro: { position: 'absolute' },
  error: { color: colores.grisTexto },
});

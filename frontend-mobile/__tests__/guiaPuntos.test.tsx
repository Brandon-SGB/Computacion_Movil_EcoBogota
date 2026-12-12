import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { ACCIONES_PUNTOS, PUNTOS_HABILITADOS, REGLAS_PUNTOS, textoPuntosAccion } from '../src/datos/guiaPuntos';
import { PantallaGuiaPuntos } from '../src/pantallas/PantallaGuiaPuntos';
import { PantallaPrincipal } from '../src/pantallas/PantallaPrincipal';
import { PantallaRecompensas } from '../src/pantallas/PantallaRecompensas';

jest.mock('../src/contexto/SesionContexto', () => ({
  useSesion: () => ({ sesion: { correo: 'ana@correo.com', nombre: 'Ana', rol: 'CIUDADANO' } }),
}));

jest.mock('../src/utilidades/useConsulta', () => ({
  useConsulta: () => ({ datos: [], estaCargando: false, mensajeError: '', fechaCache: null, recargar: jest.fn() }),
}));

jest.mock('../src/servicios/ecoServicios', () => ({ obtenerRecompensas: jest.fn() }));

const renderizar = (elemento: React.ReactElement): ReactTestRenderer.ReactTestRenderer => {
  let arbol: ReactTestRenderer.ReactTestRenderer | undefined;
  ReactTestRenderer.act(() => {
    arbol = ReactTestRenderer.create(elemento);
  });
  return arbol as ReactTestRenderer.ReactTestRenderer;
};

// Todo el texto visible de la pantalla, en orden.
const textos = (arbol: ReactTestRenderer.ReactTestRenderer): string[] =>
  arbol.root.findAllByType(Text).map(nodo => [nodo.props.children].flat().join(''));

const navegacionFalsa = () => ({ navigate: jest.fn() });

describe('guía ¿Cómo gano puntos?', () => {
  test('el backend no otorga puntos: la guía va como Próximamente y sin cifras', () => {
    expect(PUNTOS_HABILITADOS).toBe(false);
    expect(ACCIONES_PUNTOS.every(accion => accion.puntos === null)).toBe(true);

    const contenido = textos(renderizar(<PantallaGuiaPuntos />));
    expect(contenido).toContain('Próximamente');
    contenido.forEach(texto => expect(texto).not.toMatch(/\d/));
  });

  test('muestra acciones, saldo, canje y reglas', () => {
    const contenido = textos(renderizar(<PantallaGuiaPuntos />));
    ['Acciones que suman puntos', 'Reportar un problema ambiental', 'Solicitar una recolección',
      'Cómo ver mi saldo', 'Cómo canjear', 'Reglas', 'Un reporte válido por ubicación', 'Sin reportes falsos',
    ].forEach(titulo => expect(contenido).toContain(titulo));
    expect(contenido.filter(texto => texto === 'Por definir')).toHaveLength(ACCIONES_PUNTOS.length);
    expect(REGLAS_PUNTOS).toHaveLength(2);
  });

  test('el texto solo usa letras del español, sin emojis ni símbolos raros', () => {
    const contenido = textos(renderizar(<PantallaGuiaPuntos />)).join(' ');
    expect(contenido).toMatch(/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ¿?¡!.,: ]+$/);
  });

  test('texto de puntos por acción', () => {
    expect(textoPuntosAccion(null)).toBe('Por definir');
    expect(textoPuntosAccion(1)).toBe('1 punto');
    expect(textoPuntosAccion(10)).toBe('10 puntos');
  });

  test('se abre desde Recompensas', () => {
    const navigation = navegacionFalsa();
    const arbol = renderizar(<PantallaRecompensas {...({ navigation, route: {} } as any)} />);
    ReactTestRenderer.act(() => {
      arbol.root.findByProps({ accessibilityLabel: '¿Cómo gano puntos?', accessibilityRole: 'button' }).props.onPress();
    });
    expect(navigation.navigate).toHaveBeenCalledWith('GuiaPuntos');
  });

  test('se abre desde Inicio', () => {
    const navigation = navegacionFalsa();
    const arbol = renderizar(<PantallaPrincipal {...({ navigation, route: {} } as any)} />);
    ReactTestRenderer.act(() => {
      arbol.root.findByProps({ accessibilityLabel: '¿Cómo gano puntos?', accessibilityRole: 'button' }).props.onPress();
    });
    expect(navigation.navigate).toHaveBeenCalledWith('GuiaPuntos');
    ReactTestRenderer.act(() => arbol.unmount());
  });
});

import React, { useEffect } from 'react';
import { Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import {
  borrarMemoriaUsuario,
  estaVigente,
  guardarEnMemoria,
  leerDeMemoria,
  limpiarMemoria,
  pedirUnaVez,
  VIGENCIA_CATALOGO_MS,
} from '../src/almacenamiento/cacheMemoria';
import { ListaConEstado } from '../src/componentes/ListaConEstado';
import { TarjetaResultadoClasificacion } from '../src/componentes/TarjetaResultadoClasificacion';
import { estaEnZona } from '../src/utilidades/zonaMapa';
import { ESPERA_BUSQUEDA_MS, PantallaResiduos } from '../src/pantallas/PantallaResiduos';
import { distanciaEdicion, parecidoLetras, parecidoPalabras } from '../src/utilidades/busquedaDifusa';
import { useConsulta } from '../src/utilidades/useConsulta';
import { useValorDiferido } from '../src/utilidades/useValorDiferido';

jest.mock('../src/contexto/SesionContexto', () => ({
  useSesion: () => ({ sesion: { correo: 'ana@correo.com', nombre: 'Ana', rol: 'CIUDADANO' } }),
}));
// useFocusEffect sin navegación: se ejecuta al montar, como al abrir la pantalla.
jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (efecto: () => void) => {
    const { useEffect: alMontar } = jest.requireActual('react');
    alMontar(efecto, [efecto]);
  },
}));
jest.mock('../src/almacenamiento/cacheLocal', () => ({
  guardarEnCache: jest.fn(async () => {}),
  leerDeCache: jest.fn(async () => null),
}));
jest.mock('../src/almacenamiento/historialClasificacion', () => ({
  agregarAlHistorial: (lista: unknown[], item: unknown) => [item, ...lista],
  guardarHistorial: jest.fn(),
  leerHistorial: jest.fn(async () => []),
}));
jest.mock('../src/servicios/ecoServicios', () => ({ obtenerResiduos: jest.fn(async () => []) }));
jest.mock('../src/servicios/fotoServicio', () => ({ elegirDeGaleria: jest.fn(), tomarFoto: jest.fn() }));
jest.mock('../src/servicios/reconocimientoServicio', () => ({ reconocerObjetos: jest.fn() }));
jest.mock('../src/servicios/clienteApi', () => ({
  esErrorDeConexion: () => false,
  obtenerMensajeError: () => 'Error',
}));

const textos = (arbol: ReactTestRenderer.ReactTestRenderer): string[] =>
  arbol.root.findAllByType(Text).map(nodo => [nodo.props.children].flat().join(''));

beforeEach(() => {
  limpiarMemoria();
});

describe('espera de 250 ms al escribir (debounce)', () => {
  let valor: [string, (nuevo: string) => void];
  const Prueba = ({ texto }: { texto: string }) => {
    valor = useValorDiferido(texto, 250);
    return null;
  };

  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('solo entrega el texto 250 ms después de la última tecla', () => {
    let arbol!: ReactTestRenderer.ReactTestRenderer;
    ReactTestRenderer.act(() => {
      arbol = ReactTestRenderer.create(<Prueba texto="" />);
    });
    ReactTestRenderer.act(() => arbol.update(<Prueba texto="b" />));
    ReactTestRenderer.act(() => jest.advanceTimersByTime(100));
    ReactTestRenderer.act(() => arbol.update(<Prueba texto="bo" />));
    ReactTestRenderer.act(() => jest.advanceTimersByTime(200));
    expect(valor[0]).toBe('');
    ReactTestRenderer.act(() => jest.advanceTimersByTime(50));
    expect(valor[0]).toBe('bo');
    ReactTestRenderer.act(() => arbol.unmount());
  });

  test('borrar el texto limpia de inmediato y "aplicarYa" no espera', () => {
    let arbol!: ReactTestRenderer.ReactTestRenderer;
    ReactTestRenderer.act(() => {
      arbol = ReactTestRenderer.create(<Prueba texto="pila" />);
    });
    ReactTestRenderer.act(() => arbol.update(<Prueba texto="" />));
    expect(valor[0]).toBe('');
    ReactTestRenderer.act(() => valor[1]('vidrio'));
    expect(valor[0]).toBe('vidrio');
    ReactTestRenderer.act(() => arbol.unmount());
  });
});

describe('búsqueda de Residuos con espera', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('el resultado aparece tras la pausa, no en cada tecla', async () => {
    const navegacion = { navigate: jest.fn() } as any;
    let arbol!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      arbol = ReactTestRenderer.create(<PantallaResiduos navigation={navegacion} route={{} as any} />);
    });
    const campo = arbol.root
      .findAllByType(TextInput)
      .find(nodo => String(nodo.props.accessibilityLabel).startsWith('Escribe un residuo'))!;
    const resultados = () => arbol.root.findAllByType(TarjetaResultadoClasificacion);
    await ReactTestRenderer.act(async () => campo.props.onChangeText('pila'));
    await ReactTestRenderer.act(async () => campo.props.onChangeText('pilas'));
    expect(resultados()).toHaveLength(0);
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(ESPERA_BUSQUEDA_MS - 50);
    });
    expect(resultados()).toHaveLength(0);
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(50);
    });
    expect(resultados()).toHaveLength(1);
    expect(resultados()[0].props.resultado.nombre).toMatch(/Pila/);
    await ReactTestRenderer.act(async () => arbol.unmount());
  }, 60000);
});

describe('caché corta en memoria', () => {
  test('los catálogos recientes no se vuelven a pedir; los datos del usuario sí', () => {
    const ahora = Date.now();
    guardarEnMemoria('ana@correo.com', 'puntos', [1]);
    guardarEnMemoria('ana@correo.com', 'reportes', [1]);
    expect(estaVigente('ana@correo.com', 'puntos', ahora)).toBe(true);
    expect(estaVigente('ana@correo.com', 'puntos', ahora + VIGENCIA_CATALOGO_MS + 1)).toBe(false);
    expect(estaVigente('ana@correo.com', 'reportes', ahora)).toBe(false);
    expect(estaVigente('otra@correo.com', 'puntos', ahora)).toBe(false);
  });

  test('dos pantallas que piden la misma lista a la vez comparten una sola petición', async () => {
    const consultar = jest.fn(async () => [1, 2]);
    const [a, b] = await Promise.all([
      pedirUnaVez('ana@correo.com', 'residuos', consultar),
      pedirUnaVez('ana@correo.com', 'residuos', consultar),
    ]);
    expect(consultar).toHaveBeenCalledTimes(1);
    expect(a).toEqual([1, 2]);
    expect(b).toBe(a);
    await pedirUnaVez('ana@correo.com', 'residuos', consultar);
    expect(consultar).toHaveBeenCalledTimes(2);
  });

  test('al cerrar sesión se borra solo la memoria de ese usuario', () => {
    guardarEnMemoria('ana@correo.com', 'reportes', [1]);
    guardarEnMemoria('luis@correo.com', 'reportes', [2]);
    borrarMemoriaUsuario('ana@correo.com');
    expect(leerDeMemoria('ana@correo.com', 'reportes')).toBeNull();
    expect(leerDeMemoria('luis@correo.com', 'reportes')?.datos).toEqual([2]);
  });

  test('useConsulta: al volver a la pantalla muestra lo guardado sin pantalla de carga', async () => {
    let estado!: ReturnType<typeof useConsulta<number>>;
    const consultar = jest.fn(async () => [7, 8]);
    const Pantalla = () => {
      estado = useConsulta<number>(consultar, 'reportes');
      useEffect(() => {}, []);
      return null;
    };
    let arbol!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      arbol = ReactTestRenderer.create(<Pantalla />);
    });
    expect(estado.datos).toEqual([7, 8]);
    await ReactTestRenderer.act(async () => arbol.unmount());

    // Segunda visita: los datos están desde el primer render y se actualizan por detrás.
    let primerRender: { cargando: boolean; datos: number[] } | null = null;
    const Segunda = () => {
      const actual = useConsulta<number>(consultar, 'reportes');
      if (!primerRender) {
        primerRender = { cargando: actual.estaCargando, datos: actual.datos };
      }
      return null;
    };
    await ReactTestRenderer.act(async () => {
      arbol = ReactTestRenderer.create(<Segunda />);
    });
    expect(primerRender).toEqual({ cargando: false, datos: [7, 8] });
    expect(consultar).toHaveBeenCalledTimes(2);
    await ReactTestRenderer.act(async () => arbol.unmount());
  });

  test('useConsulta: un catálogo reciente no se vuelve a pedir, pero "recargar" sí', async () => {
    let estado!: ReturnType<typeof useConsulta<number>>;
    const consultar = jest.fn(async () => [1]);
    const Pantalla = () => {
      estado = useConsulta<number>(consultar, 'recompensas');
      return null;
    };
    let arbol!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      arbol = ReactTestRenderer.create(<Pantalla />);
    });
    await ReactTestRenderer.act(async () => arbol.unmount());
    await ReactTestRenderer.act(async () => {
      arbol = ReactTestRenderer.create(<Pantalla />);
    });
    expect(consultar).toHaveBeenCalledTimes(1);
    await ReactTestRenderer.act(async () => estado.recargar());
    expect(consultar).toHaveBeenCalledTimes(2);
    await ReactTestRenderer.act(async () => arbol.unmount());
  });
});

describe('esqueleto de carga', () => {
  test('mientras carga muestra el esqueleto con "Cargando..." para lectores de pantalla', () => {
    let arbol!: ReactTestRenderer.ReactTestRenderer;
    ReactTestRenderer.act(() => {
      arbol = ReactTestRenderer.create(
        <ListaConEstado<number>
          datos={[]}
          estaCargando
          mensajeError=""
          fechaCache={null}
          recargar={jest.fn()}
          textoVacio="Vacío"
          claveElemento={String}
          renderizarElemento={n => <Text>{n}</Text>}
        />,
      );
    });
    const esqueleto = arbol.root.findAll(nodo => nodo.props.accessibilityRole === 'progressbar');
    expect(esqueleto.length).toBeGreaterThan(0);
    expect(esqueleto[0].props.accessibilityLabel).toBe('Cargando...');
    expect(textos(arbol)).not.toContain('Vacío');
    ReactTestRenderer.act(() => arbol.unmount());
  });

  test('con datos muestra la lista', () => {
    let arbol!: ReactTestRenderer.ReactTestRenderer;
    ReactTestRenderer.act(() => {
      arbol = ReactTestRenderer.create(
        <ListaConEstado<number>
          datos={[1, 2]}
          estaCargando={false}
          mensajeError=""
          fechaCache={null}
          recargar={jest.fn()}
          textoVacio="Vacío"
          claveElemento={String}
          renderizarElemento={n => <Text>{`elemento ${n}`}</Text>}
        />,
      );
    });
    expect(textos(arbol)).toEqual(expect.arrayContaining(['elemento 1', 'elemento 2']));
    ReactTestRenderer.act(() => arbol.unmount());
  });
});

describe('marcadores solo de la zona visible', () => {
  const punto = (latitud: number, longitud: number) => ({ id: 1, latitud, longitud }) as any;
  const zona = { latitude: 4.65, longitude: -74.1, latitudeDelta: 0.1, longitudeDelta: 0.1 };

  test('incluye los de la zona y un margen alrededor; excluye los lejanos', () => {
    expect(estaEnZona(punto(4.65, -74.1), zona)).toBe(true);
    expect(estaEnZona(punto(4.74, -74.1), zona)).toBe(true);
    expect(estaEnZona(punto(4.9, -74.1), zona)).toBe(false);
    expect(estaEnZona(punto(4.65, -73.8), zona)).toBe(false);
  });
});

describe('búsqueda difusa optimizada: mismos valores', () => {
  test('distancia de edición y parecidos conocidos', () => {
    expect(distanciaEdicion('botela', 'botella')).toBe(1);
    expect(distanciaEdicion('baterya', 'bateria')).toBe(1);
    expect(distanciaEdicion('ab', 'ba')).toBe(1);
    expect(distanciaEdicion('', 'pila')).toBe(4);
    expect(parecidoPalabras('botela', 'botella')).toBeCloseTo(1 - 1 / 7);
    expect(parecidoPalabras('computador', 'compu')).toBe(0.85);
    expect(parecidoPalabras('latas', 'matas')).toBe(0);
    expect(parecidoPalabras('pila', 'pilas')).toBeCloseTo(0.8);
    expect(parecidoLetras('baterya', 'bateria')).toBeCloseTo(2 * 4 / 12);
    expect(parecidoLetras('xyz', 'pila')).toBe(0);
    expect(parecidoLetras('aaaa', 'aa')).toBeCloseTo(2 * 1 / 4);
  });
});

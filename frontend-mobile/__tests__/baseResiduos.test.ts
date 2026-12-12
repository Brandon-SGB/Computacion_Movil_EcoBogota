import { BASE_RESIDUOS } from '../src/datos/baseResiduos';
import { IdCaneca } from '../src/datos/guiaResiduos';
import { buscarResiduo, lasEcaLoReciben, opcionesDeResiduos } from '../src/datos/reconocimientoResiduos';
import {
  distanciaEdicion,
  palabrasDe,
  parecidoPalabras,
  singular,
} from '../src/utilidades/busquedaDifusa';
import { palabraPartida } from '../src/utilidades/formato';

// Jest corre en Node, pero el proyecto no incluye los tipos de Node: se declara solo lo que se usa.
interface EntradaCarpeta {
  name: string;
  isDirectory: () => boolean;
}
interface ModuloFs {
  readdirSync: (ruta: string, opciones: { withFileTypes: true }) => EntradaCarpeta[];
  readFileSync: (ruta: string, codificacion: 'utf8') => string;
}
interface ModuloPath {
  join: (...partes: string[]) => string;
}
declare const require: (modulo: string) => unknown;
declare const __dirname: string;
const fs = require('fs') as ModuloFs;
const path = require('path') as ModuloPath;

jest.mock('@react-native-ml-kit/image-labeling', () => ({ __esModule: true, default: { label: jest.fn() } }));

const opciones = opcionesDeResiduos([]);

// Busca y devuelve [nombre, caneca] del residuo encontrado, o null si no lo da por encontrado.
const encontrar = (texto: string): [string, IdCaneca] | null => {
  const resultado = buscarResiduo(texto, opciones);
  return resultado.tipo === 'encontrado' ? [resultado.opcion.nombre, resultado.opcion.resultado.caneca.id] : null;
};
const canecaDe = (texto: string): IdCaneca | undefined => encontrar(texto)?.[1];

describe('base local de residuos', () => {
  test('tiene al menos 150 residuos, con id único y datos completos', () => {
    expect(BASE_RESIDUOS.length).toBeGreaterThanOrEqual(150);
    const ids = BASE_RESIDUOS.map(residuo => residuo.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const residuo of BASE_RESIDUOS) {
      expect(residuo.nombre.trim()).not.toBe('');
      expect(residuo.sinonimos.length).toBeGreaterThan(0);
      expect(residuo.preparacion.length).toBeGreaterThan(0);
      expect(residuo.dondeLlevar.trim()).not.toBe('');
    }
  });

  test('cada residuo peligroso, posconsumo o voluminoso explica por qué no va a la basura común', () => {
    const sinExplicacion = BASE_RESIDUOS.filter(
      residuo => (residuo.caneca === 'especial' || residuo.caneca === 'voluminoso') && !residuo.porQueNo,
    );
    expect(sinExplicacion.map(residuo => residuo.id)).toEqual([]);
  });

  test('ningún residuo peligroso, posconsumo o voluminoso se manda a las ECA', () => {
    for (const opcion of opciones) {
      const { caneca, dondeLlevar } = opcion.resultado;
      if (caneca.id === 'especial' || caneca.id === 'voluminoso') {
        expect(lasEcaLoReciben(caneca)).toBe(false);
        expect(dondeLlevar ?? '').not.toMatch(/\bECA\b/);
      }
    }
  });

  test('no inventa direcciones ni teléfonos (solo la línea 110 que indica la UAESP, con aviso de confirmarla)', () => {
    const textos = BASE_RESIDUOS.flatMap(residuo => [residuo.dondeLlevar, residuo.nota ?? '', ...residuo.preparacion]);
    for (const texto of textos) {
      expect(texto).not.toMatch(/\d{3}[\s-]?\d{3,}/); // números de teléfono
      expect(texto).not.toMatch(/\b(calle|carrera|cra\.?|cl\.?|kr\.?|avenida|av\.)\s*\d/i); // direcciones
      if (texto.includes('110')) {
        expect(texto).toMatch(/UAESP/);
        expect(texto).toMatch(/conf[ií]rmala/);
      }
    }
  });

  test('todos los sinónimos se encuentran a sí mismos', () => {
    const fallas: string[] = [];
    for (const residuo of BASE_RESIDUOS) {
      for (const termino of [residuo.nombre, ...residuo.sinonimos]) {
        const resultado = buscarResiduo(termino, opciones);
        if (normalizado(termino).replace(/\s/g, '').length >= 3 && resultado.tipo !== 'encontrado') {
          fallas.push(termino);
        }
      }
    }
    expect(fallas).toEqual([]);
  });
});

const normalizado = (texto: string): string => palabrasDe(texto).join(' ');

describe('residuos peligrosos y especiales pedidos explícitamente', () => {
  test.each<[string, IdCaneca]>([
    ['power bank', 'especial'],
    ['batería de litio', 'especial'],
    ['pilas', 'especial'],
    ['celular', 'especial'],
    ['cargador', 'especial'],
    ['bombillo ahorrador', 'especial'],
    ['tubo fluorescente', 'especial'],
    ['medicamentos vencidos', 'especial'],
    ['aceite de cocina usado', 'especial'],
    ['aerosol', 'especial'],
    ['pintura', 'especial'],
    ['thinner', 'especial'],
    ['llanta', 'especial'],
    ['colchón', 'voluminoso'],
    ['escombros', 'voluminoso'],
    ['computador', 'especial'],
    ['nevera', 'especial'],
    ['licuadora', 'especial'],
    ['cartucho de tinta', 'especial'],
    ['termómetro de mercurio', 'especial'],
    ['jeringas', 'especial'],
    ['icopor', 'blanca'],
    ['vidrio roto', 'blanca'],
    ['pañales', 'negra'],
    ['tapabocas', 'negra'],
    ['popo de perro', 'negra'],
    ['arena de gato', 'negra'],
  ])('"%s" va en %s', (texto, caneca) => {
    expect(canecaDe(texto)).toBe(caneca);
  });

  test('los residuos especiales traen dónde llevarlos', () => {
    const resultado = buscarResiduo('power bank', opciones);
    expect(resultado.tipo === 'encontrado' && resultado.opcion.resultado.dondeLlevar).toMatch(/pilas posconsumo/);
    expect(resultado.tipo === 'encontrado' && resultado.opcion.resultado.porQueNo).toMatch(/incendiarse/);
  });
});

describe('búsqueda difusa', () => {
  test('tolera plurales, tildes y mayúsculas', () => {
    expect(encontrar('BOTELLAS PLÁSTICAS')?.[0]).toBe('Botella plástica');
    expect(encontrar('colchones')?.[0]).toBe('Colchón');
    expect(encontrar('Periódicos')?.[0]).toBe('Periódico');
    expect(encontrar('cáscaras de banano')?.[1]).toBe('verde');
  });

  test('entiende sinónimos en inglés', () => {
    expect(encontrar('mattress')?.[0]).toBe('Colchón');
    expect(encontrar('light bulb')?.[1]).toBe('especial');
    expect(encontrar('batteries')?.[1]).toBe('especial');
    expect(encontrar('cardboard box')?.[0]).toBe('Caja de cartón');
  });

  test('tolera errores de escritura', () => {
    expect(encontrar('botela')?.[0]).toBe('Botella plástica');
    expect(encontrar('celuar')?.[0]).toBe('Celular');
    expect(encontrar('televicion')?.[0]).toBe('Televisor');
    expect(encontrar('baterya')?.[1]).toBe('especial');
  });

  test('ignora palabras de relleno ("viejo", "usado", "de")', () => {
    expect(encontrar('mi celular viejo')?.[0]).toBe('Celular');
  });

  test('ante un empate prefiere el residuo más delicado', () => {
    expect(canecaDe('botella con aceite usado')).toBe('especial');
  });

  test('ofrece alternativas que comparten una palabra', () => {
    const resultado = buscarResiduo('baterias', opciones);
    expect(resultado.tipo).toBe('encontrado');
    if (resultado.tipo === 'encontrado') {
      expect(resultado.alternativas.length).toBeGreaterThan(0);
      expect(resultado.alternativas.every(opcion => /bater|pila/i.test(opcion.nombre))).toBe(true);
    }
  });

  test('si no lo reconoce, sugiere los 3 más parecidos', () => {
    const resultado = buscarResiduo('mascotas', opciones);
    expect(resultado.tipo).toBe('sugerencias');
    if (resultado.tipo === 'sugerencias') {
      expect(resultado.sugerencias).toHaveLength(3);
      expect(resultado.sugerencias.map(opcion => opcion.nombre)).toContain('Excrementos de mascotas');
    }
    const raro = buscarResiduo('xyz123', opciones);
    expect(raro.tipo === 'sugerencias' && raro.sugerencias).toHaveLength(3);
  });

  test('con menos de 3 letras no busca', () => {
    expect(buscarResiduo('pa', opciones).tipo).toBe('vacio');
    expect(buscarResiduo('   ', opciones).tipo).toBe('vacio');
  });

  test('funciones auxiliares', () => {
    expect(singular('colchones')).toBe('colchon');
    expect(singular('lapices')).toBe('lapiz');
    expect(singular('batteries')).toBe('battery');
    expect(singular('pilas')).toBe('pila');
    expect(distanciaEdicion('botela', 'botella')).toBe(1);
    expect(distanciaEdicion('ab', 'ba')).toBe(1);
    // Las palabras cortas o con otra primera letra no se confunden.
    expect(parecidoPalabras('latas', 'matas')).toBe(0);
    expect(parecidoPalabras('tv', 'tb')).toBe(0);
    expect(parecidoPalabras('celuar', 'celular')).toBeGreaterThan(0.8);
  });
});

describe('textos seguros en la pantalla', () => {
  test('detecta una palabra partida entre dos líneas', () => {
    expect(palabraPartida(['Recomendaci', 'ones'])).toBe(true);
    expect(palabraPartida(['Clasificar ', 'residuos'])).toBe(false);
    expect(palabraPartida(['Recompensas'])).toBe(false);
  });

  test('el código no usa símbolos que algunas fuentes de Android no tienen', () => {
    // Flechas, chulos, viñetas, comillas angulares, puntos suspensivos, "≈" y el BOM.
    const prohibidos = /[→←➔✓✔•«»…›≈﻿]/;
    const revisar = (carpeta: string): string[] =>
      fs.readdirSync(carpeta, { withFileTypes: true }).flatMap(entrada => {
        const ruta = path.join(carpeta, entrada.name);
        if (entrada.isDirectory()) {
          return revisar(ruta);
        }
        if (!/\.(ts|tsx)$/.test(entrada.name)) {
          return [];
        }
        // Los comentarios de Iconos.tsx nombran los caracteres que reemplaza.
        const contenido = fs.readFileSync(ruta, 'utf8').replace(/\/\/.*$/gm, '');
        return prohibidos.test(contenido) ? [ruta] : [];
      });
    expect(revisar(path.join(__dirname, '..', 'src'))).toEqual([]);
  });
});

import ImageLabeling from '@react-native-ml-kit/image-labeling';
import { borrarCacheUsuario } from '../src/almacenamiento/cacheLocal';
import {
  agregarAlHistorial,
  ClasificacionGuardada,
  guardarHistorial,
  leerHistorial,
  MAXIMO_HISTORIAL,
} from '../src/almacenamiento/historialClasificacion';
import { CANECAS } from '../src/datos/guiaResiduos';
import {
  CONCEPTOS_RESIDUO,
  conceptoDeEtiqueta,
  filtrarOpciones,
  interpretarEtiquetas,
  lasEcaLoReciben,
  opcionesDeResiduos,
  textoConfianza,
  traducirEtiqueta,
  UMBRAL_CONFIANZA,
  MARGEN_FONDO,
} from '../src/datos/reconocimientoResiduos';
import { Categoria, PuntoReciclaje, Residuo } from '../src/modelos/modelos';
import { reconocerObjetos } from '../src/servicios/reconocimientoServicio';
import { distanciaKm, puntosMasCercanos, textoDistancia } from '../src/utilidades/distancia';
import { textoHorario } from '../src/utilidades/formato';

jest.mock('@react-native-ml-kit/image-labeling', () => ({
  __esModule: true,
  default: { label: jest.fn() },
}));

// SQLite simulado en memoria: responde a las mismas sentencias que usa cacheLocal.ts.
jest.mock('@op-engineering/op-sqlite', () => {
  const filas = new Map<string, { ambito: string; datos: string; fecha: number }>();
  return {
    open: () => ({
      execute: async (sql: string, parametros: unknown[] = []) => {
        if (sql.startsWith('INSERT OR REPLACE')) {
          const [ambito, clave, datos, fecha] = parametros as [string, string, string, number];
          filas.set(`${ambito}|${clave}`, { ambito, datos, fecha });
        } else if (sql.startsWith('SELECT')) {
          const fila = filas.get(`${parametros[0]}|${parametros[1]}`);
          return { rows: fila ? [fila] : [] };
        } else if (sql.startsWith('DELETE')) {
          [...filas.entries()].filter(([, f]) => f.ambito === parametros[0]).forEach(([k]) => filas.delete(k));
        }
        return { rows: [] };
      },
    }),
  };
});

// Etiquetas del modelo base de ML Kit (tabla "Labels for default model" de
// developers.google.com/ml-kit/vision/image-labeling/label-map). Sirve para comprobar que
// la app no relaciona etiquetas que el modelo nunca devuelve.
const ETIQUETAS_MODELO = `Team,Bonfire,Comics,Himalayan,Iceberg,Bento,Sink,Toy,Statue,Cheeseburger,Tractor,Sled,Aquarium,Circus,Sitting,Beard,Bridge,Tights,Bird,Rafting,Park,Factory,Graduation,Porcelain,Twig,Petal,Cushion,Sunglasses,Infrastructure,Ferris wheel,Pomacentridae,Wetsuit,Shetland sheepdog,Brig,Watercolor paint,Competition,Cliff,Badminton,Safari,Bicycle,Stadium,Boat,Smile,Surfboard,Fast food,Sunset,Hot dog,Shorts,Bus,Bullfighting,Sky,Gerbil,Rock,Interaction,Dress,Toe,Bear,Eating,Tower,Brick,Junk,Person,Windsurfing,Swimwear,Roller,Camping,Playground,Bathroom,Laugh,Balloon,Concert,Prom,Construction,Product,Reef,Picnic,Wreath,Wheelbarrow,Boxer,Necklace,Bracelet,Casino,Windshield,Stairs,Computer,Cookware and bakeware,Monochrome,Chair,Poster,Bar,Shipwreck,Pier,Community,Caving,Cave,Tie,Cabinetry,Underwater,Clown,Nightclub,Cycling,Comet,Mortarboard,Track,Christmas,Church,Clock,Dude,Cattle,Jungle,Desk,Curling,Cuisine,Cat,Juice,Couscous,Screenshot,Crew,Skyline,Stuffed toy,Cookie,Tile,Hanukkah,Crochet,Skateboarder,Clipper,Nail,Cola,Cutlery,Menu,Sari,Plush,Pocket,Neon,Icicle,Pasteles,Chain,Dance,Dune,Santa claus,Thanksgiving,Tuxedo,Mouth,Desert,Dinosaur,Mufti,Fire,Bedroom,Goggles,Dragon,Couch,Sledding,Cap,Whiteboard,Hat,Gelato,Cavalier,Beanie,Jersey,Scarf,Vacation,Pitch,Blackboard,Deejay,Monument,Bumper,Longboard,Waterfowl,Flesh,Net,Icing,Dalmatian,Speedboat,Trunk,Coffee,Soccer,Ragdoll,Food,Standing,Fiction,Fruit,Pho,Sparkler,Presentation,Swing,Cairn terrier,Forest,Flag,Frigate,Foot,Jacket,Pillow,Bathing,Glacier,Gymnastics,Ear,Flora,Shell,Grandparent,Ruins,Eyelash,Bunk bed,Balance,Backpacking,Horse,Glitter,Saucer,Hair,Miniature,Crowd,Curtain,Icon,Pixie-bob,Herd,Insect,Ice,Bangle,Flap,Jewellery,Knitting,Centrepiece,Outerwear,Love,Muscle,Motorcycle,Money,Mosque,Tableware,Ballroom,Kayak,Leisure,Receipt,Lake,Lighthouse,Bridle,Leather,Horn,Strap,Lego,Scuba diving,Leggings,Pool,Musical instrument,Musical,Metal,Moon,Blazer,Marriage,Mobile phone,Militia,Tablecloth,Party,Nebula,News,Newspaper,Piano,Plant,Passport,Penguin,Shikoku,Palace,Doily,Polo,Paper,Pop music,Skiff,Pizza,Pet,Quilting,Cage,Skateboard,Surfing,Rugby,Lipstick,River,Race,Rowing,Road,Running,Room,Roof,Star,Sports,Shoe,Tubing,Space,Sleep,Skin,Swimming,School,Sushi,Loveseat,Superman,Cool,Skiing,Submarine,Song,Class,Skyscraper,Volcano,Television,Rein,Tattoo,Train,Handrail,Cup,Vehicle,Handbag,Lampshade,Event,Wine,Wing,Wheel,Wakeboarding,Web page,Ranch,Fishing,Heart,Cotton,Cappuccino,Bread,Sand,Museum,Helicopter,Mountain,Duck,Soil,Turtle,Crocodile,Musician,Sneakers,Wool,Ring,Singer,Carnival,Snowboarding,Waterskiing,Wall,Rocket,Countertop,Beach,Rainbow,Branch,Moustache,Garden,Gown,Field,Dog,Superhero,Flower,Placemat,Subwoofer,Cathedral,Building,Airplane,Fur,Bull,Bench,Temple,Butterfly,Model,Marathon,Needlework,Kitchen,Castle,Aurora,Larva,Racing,Airliner,Dam,Textile,Groom,Fun,Steaming,Vegetable,Unicycle,Jeans,Flowerpot,Drawer,Cake,Armrest,Aviation,Fog,Fireworks,Farm,Seal,Shelf,Bangs,Lightning,Van,Sphynx,Tire,Denim,Prairie,Snorkeling,Umbrella,Asphalt,Sailboat,Basset hound,Pattern,Supper,Veil,Waterfall,Lunch,Odometer,Baby,Glasses,Car,Aircraft,Hand,Rodeo,Canyon,Meal,Softball,Alcohol,Bride,Swamp,Pie,Bag,Joker,Supervillain,Army,Canoe,Selfie,Rickshaw,Barn,Archery,Aerospace engineering,Storm,Helmet`
  .split(',')
  .map(etiqueta => etiqueta.toLowerCase());

const categoria = (id: number, nombre: string, tipo: string): Categoria => ({ id, nombre, tipo });
const APROVECHABLES = categoria(1, 'Aprovechables', 'Bolsa blanca');
const ORGANICOS = categoria(2, 'Orgánicos aprovechables', 'Bolsa verde');
const NO_APROVECHABLES = categoria(3, 'No aprovechables', 'Bolsa negra');
const PELIGROSOS = categoria(4, 'Peligrosos y posconsumo', 'Punto de recolección especial');

// Igual que el catálogo de datos_ejemplo.sql (parte).
const RESIDUOS: Residuo[] = [
  { id: 4, nombre: 'Papel', descripcion: 'Hojas limpias y secas.', categoriasResiduo: APROVECHABLES },
  { id: 6, nombre: 'Botellas plásticas', descripcion: 'Vacías y aplastadas.', categoriasResiduo: APROVECHABLES },
  { id: 7, nombre: 'Residuos de jardín', descripcion: 'Hojas y pasto.', categoriasResiduo: ORGANICOS },
  { id: 8, nombre: 'Restos de comida', descripcion: 'Cáscaras.', categoriasResiduo: ORGANICOS },
  { id: 10, nombre: 'Papel higiénico y servilletas', descripcion: 'Usados.', categoriasResiduo: NO_APROVECHABLES },
  { id: 11, nombre: 'Aparatos eléctricos', descripcion: 'Celulares y cables.', categoriasResiduo: PELIGROSOS },
];

describe('etiquetas del reconocimiento', () => {
  test('todas las etiquetas relacionadas existen en el modelo base (no se inventan)', () => {
    const relacionadas = CONCEPTOS_RESIDUO.flatMap(concepto => concepto.etiquetas);
    expect(relacionadas.filter(etiqueta => !ETIQUETAS_MODELO.includes(etiqueta))).toEqual([]);
  });

  test('ninguna etiqueta queda en dos residuos', () => {
    const relacionadas = CONCEPTOS_RESIDUO.flatMap(concepto => concepto.etiquetas);
    expect(new Set(relacionadas).size).toBe(relacionadas.length);
  });

  test('las etiquetas ambiguas no se relacionan con ningún residuo', () => {
    ['Cup', 'Tableware', 'Bag', 'Toy', 'Glasses', 'Product', 'Junk', 'Person'].forEach(etiqueta =>
      expect(conceptoDeEtiqueta(etiqueta)).toBeNull(),
    );
  });

  test('traduce las etiquetas conocidas y deja igual las demás', () => {
    expect(traducirEtiqueta('Cup')).toBe('taza o vaso (Cup)');
    expect(traducirEtiqueta('Iceberg')).toBe('Iceberg');
  });
});

describe('interpretar las etiquetas de una foto', () => {
  test('papel con confianza alta: coincidencia con el residuo y la categoría del servidor', () => {
    const resultado = interpretarEtiquetas([{ texto: 'Paper', confianza: 0.91 }], RESIDUOS);
    expect(resultado.tipo).toBe('coincidencia');
    if (resultado.tipo === 'coincidencia') {
      expect(resultado.resultado.nombre).toBe('Papel');
      expect(resultado.resultado.caneca.id).toBe('blanca');
      expect(resultado.resultado.residuo?.id).toBe(4);
      expect(resultado.resultado.categoria?.nombre).toBe('Aprovechables');
      expect(resultado.resultado.consejos.length).toBeGreaterThan(0);
      expect(resultado.confianza).toBeCloseTo(0.91);
    }
  });

  test('una etiqueta sin relación con más confianza no tapa a la que sí corresponde', () => {
    const resultado = interpretarEtiquetas(
      [{ texto: 'Hand', confianza: 0.9 }, { texto: 'Mobile phone', confianza: 0.8 }],
      RESIDUOS,
    );
    expect(resultado.tipo).toBe('coincidencia');
    if (resultado.tipo === 'coincidencia') {
      expect(resultado.resultado.caneca.id).toBe('especial');
      expect(resultado.resultado.residuo?.nombre).toBe('Aparatos eléctricos');
    }
  });

  test('se usa la etiqueta relacionada de mayor confianza aunque lleguen desordenadas', () => {
    const resultado = interpretarEtiquetas(
      [{ texto: 'Plant', confianza: 0.72 }, { texto: 'Fruit', confianza: 0.88 }],
      RESIDUOS,
    );
    expect(resultado.tipo === 'coincidencia' && resultado.resultado.nombre).toBe('Restos de comida');
  });

  test('confianza baja: se ofrece como posible y no como resultado', () => {
    const resultado = interpretarEtiquetas([{ texto: 'Fruit', confianza: UMBRAL_CONFIANZA - 0.01 }], RESIDUOS);
    expect(resultado.tipo).toBe('baja_confianza');
    if (resultado.tipo === 'baja_confianza') {
      expect(resultado.posible.caneca.id).toBe('verde');
    }
  });

  test('justo en el umbral cuenta como coincidencia', () => {
    expect(interpretarEtiquetas([{ texto: 'Paper', confianza: UMBRAL_CONFIANZA }], RESIDUOS).tipo).toBe('coincidencia');
  });

  // Casos medidos en el celular (11/12/2026) con el modelo base.
  test('caso real: termo sobre un escritorio con una flor al fondo no sugiere residuos de jardín', () => {
    const resultado = interpretarEtiquetas(
      [{ texto: 'Tableware', confianza: 0.85 }, { texto: 'Flower', confianza: 0.52 }, { texto: 'Flowerpot', confianza: 0.5 }],
      RESIDUOS,
    );
    expect(resultado.tipo).toBe('sin_coincidencia');
  });

  test('caso real: banano sobre fondo blanco se ofrece como posible restos de comida', () => {
    const resultado = interpretarEtiquetas(
      [{ texto: 'Tableware', confianza: 0.74 }, { texto: 'Fruit', confianza: 0.61 }, { texto: 'Vegetable', confianza: 0.5 }],
      RESIDUOS,
    );
    expect(resultado.tipo).toBe('baja_confianza');
    expect(resultado.tipo === 'baja_confianza' && resultado.posible.nombre).toBe('Restos de comida');
  });

  test('caso real: periódico reconocido como "Metal" no da resultado', () => {
    const resultado = interpretarEtiquetas([{ texto: 'Metal', confianza: 0.75 }, { texto: 'Bumper', confianza: 0.54 }], RESIDUOS);
    expect(resultado.tipo).toBe('sin_coincidencia');
  });

  test('con confianza alta pero opacada por otra etiqueta, solo se ofrece como posible', () => {
    const resultado = interpretarEtiquetas(
      [{ texto: 'Tableware', confianza: 0.75 + MARGEN_FONDO + 0.05 }, { texto: 'Paper', confianza: 0.75 }],
      RESIDUOS,
    );
    expect(resultado.tipo).toBe('baja_confianza');
  });

  test('sin etiquetas relacionadas no hay resultado', () => {
    const resultado = interpretarEtiquetas([{ texto: 'Cup', confianza: 0.97 }], RESIDUOS);
    expect(resultado.tipo).toBe('sin_coincidencia');
    if (resultado.tipo === 'sin_coincidencia') {
      expect(resultado.etiquetas[0].texto).toBe('Cup');
    }
  });

  test('sin ninguna etiqueta no hay resultado', () => {
    expect(interpretarEtiquetas([], RESIDUOS)).toEqual({ tipo: 'sin_coincidencia', etiquetas: [] });
  });

  test('confianzas inválidas se descartan', () => {
    expect(interpretarEtiquetas([{ texto: 'Paper', confianza: Number.NaN }], RESIDUOS).tipo).toBe('sin_coincidencia');
  });

  test('sin catálogo del servidor (sin conexión ni caché) usa la guía local', () => {
    const resultado = interpretarEtiquetas([{ texto: 'Newspaper', confianza: 0.9 }], []);
    expect(resultado.tipo).toBe('coincidencia');
    if (resultado.tipo === 'coincidencia') {
      expect(resultado.resultado.caneca).toBe(CANECAS.blanca);
      expect(resultado.resultado.residuo).toBeUndefined();
      expect(resultado.resultado.categoria).toBeNull();
    }
  });

  test('la categoría del servidor manda sobre la guía local', () => {
    const papelEnNegra: Residuo[] = [{ id: 4, nombre: 'Papel', categoriasResiduo: NO_APROVECHABLES }];
    const resultado = interpretarEtiquetas([{ texto: 'Paper', confianza: 0.9 }], papelEnNegra);
    expect(resultado.tipo === 'coincidencia' && resultado.resultado.caneca.id).toBe('negra');
  });

  test('un residuo sin equivalente en el servidor toma la categoría de su caneca', () => {
    const resultado = interpretarEtiquetas([{ texto: 'Receipt', confianza: 0.9 }], RESIDUOS);
    expect(resultado.tipo === 'coincidencia' && resultado.resultado.caneca.id).toBe('negra');
    expect(resultado.tipo === 'coincidencia' && resultado.resultado.categoria?.nombre).toBe('No aprovechables');
  });
});

describe('lista para elegir el residuo', () => {
  // Un residuo que solo existe en el servidor (por ejemplo, agregado por un administrador).
  const SOLO_SERVIDOR: Residuo = { id: 99, nombre: 'Cápsulas de café de aluminio', descripcion: 'Vacías.', categoriasResiduo: APROVECHABLES };
  const opciones = opcionesDeResiduos([...RESIDUOS, SOLO_SERVIDOR]);

  test('incluye la base local y los residuos del servidor que no están en ella, sin repetir', () => {
    const nombres = opciones.map(opcion => opcion.nombre);
    expect(nombres.length).toBeGreaterThanOrEqual(150);
    expect(nombres).toContain('Botella plástica');
    expect(nombres).toContain('Llanta usada');
    expect(nombres).toContain('Cápsulas de café de aluminio');
    // "Botellas plásticas" del servidor ya está en la base como "Botella plástica".
    expect(nombres).not.toContain('Botellas plásticas');
    expect(new Set(nombres).size).toBe(nombres.length);
  });

  test('está en orden alfabético', () => {
    const nombres = opciones.map(opcion => opcion.nombre);
    expect(nombres).toEqual([...nombres].sort((a, b) => a.localeCompare(b, 'es')));
  });

  test('filtra por nombre o sinónimo, sin importar tildes ni mayúsculas', () => {
    expect(filtrarOpciones(opciones, 'JARDIN').map(o => o.nombre)).toContain('Hojas secas y pasto');
    expect(filtrarOpciones(opciones, 'powerbank').map(o => o.nombre)).toEqual(['Power bank (batería externa)']);
    expect(filtrarOpciones(opciones, '   ')).toHaveLength(opciones.length);
    expect(filtrarOpciones(opciones, 'zzz')).toEqual([]);
  });

  test('si el residuo existe en el servidor, su descripción va primero y manda su categoría', () => {
    const botella = opciones.find(opcion => opcion.nombre === 'Botella plástica');
    expect(botella?.resultado.caneca.id).toBe('blanca');
    expect(botella?.resultado.consejos[0]).toBe('Vacías y aplastadas.');
    expect(botella?.resultado.categoria?.nombre).toBe('Aprovechables');
  });

  test('suma la preparación local sin repetir la guía de la caneca', () => {
    const papel = opciones.find(opcion => opcion.nombre === 'Papel (hojas, fotocopias)');
    expect(papel?.resultado.consejos[0]).toBe('Hojas limpias y secas.');
    expect(papel?.resultado.consejos.length).toBeGreaterThan(1);
    expect(papel?.resultado.consejos).not.toContain(CANECAS.blanca.comoEntregar);
  });
});

describe('textos del resultado', () => {
  test('las ECA solo reciben material aprovechable', () => {
    expect(lasEcaLoReciben(CANECAS.blanca)).toBe(true);
    expect(lasEcaLoReciben(CANECAS.especial)).toBe(false);
    expect(lasEcaLoReciben(CANECAS.verde)).toBe(false);
  });

  test('la bolsa especial no remite a las ECA, que no reciben residuos peligrosos', () => {
    expect(CANECAS.especial.comoEntregar).not.toContain('revisa la sección Puntos');
    expect(CANECAS.especial.comoEntregar).toContain('no los reciben');
  });

  test('confianza en porcentaje entero', () => {
    expect(textoConfianza(0.834)).toBe('83 %');
  });
});

describe('historial de clasificaciones (caché SQLite)', () => {
  const item = (nombre: string, fecha: number): ClasificacionGuardada => ({ nombre, caneca: 'blanca', origen: 'lista', fecha });

  test('la más reciente va primero y no se repite el mismo residuo', () => {
    const historial = agregarAlHistorial([item('Papel', 1), item('Cartón', 2)], item('Papel', 3));
    expect(historial.map(h => h.nombre)).toEqual(['Papel', 'Cartón']);
    expect(historial[0].fecha).toBe(3);
  });

  test(`guarda como máximo ${MAXIMO_HISTORIAL}`, () => {
    let historial: ClasificacionGuardada[] = [];
    for (let i = 0; i < MAXIMO_HISTORIAL + 5; i++) {
      historial = agregarAlHistorial(historial, item(`Residuo ${i}`, i));
    }
    expect(historial).toHaveLength(MAXIMO_HISTORIAL);
    expect(historial[0].nombre).toBe(`Residuo ${MAXIMO_HISTORIAL + 4}`);
  });

  test('se guarda por usuario en SQLite y se borra al cerrar sesión', async () => {
    await guardarHistorial('ana@correo.com', [item('Papel', 1)]);
    await guardarHistorial('luis@correo.com', [item('Cartón', 2)]);
    expect((await leerHistorial('ana@correo.com')).map(h => h.nombre)).toEqual(['Papel']);
    await borrarCacheUsuario('ana@correo.com');
    expect(await leerHistorial('ana@correo.com')).toEqual([]);
    expect((await leerHistorial('luis@correo.com')).map(h => h.nombre)).toEqual(['Cartón']);
  });
});

describe('servicio de reconocimiento en el celular', () => {
  const etiquetar = ImageLabeling.label as jest.Mock;

  test('convierte la respuesta de la librería', async () => {
    etiquetar.mockResolvedValueOnce([{ text: 'Paper', confidence: 0.8, index: 273 }]);
    await expect(reconocerObjetos('file:///foto.jpg')).resolves.toEqual([{ texto: 'Paper', confianza: 0.8 }]);
    expect(etiquetar).toHaveBeenCalledWith('file:///foto.jpg');
  });

  test('si falla, da un mensaje claro', async () => {
    etiquetar.mockRejectedValueOnce(new Error('Image labeling failed'));
    await expect(reconocerObjetos('file:///foto.jpg')).rejects.toThrow('No se pudo analizar la foto');
  });
});

describe('puntos de reciclaje cercanos', () => {
  const punto = (id: number, latitud: number | null, longitud: number | null): PuntoReciclaje => ({
    id, nombre: `ECA ${id}`, latitud, longitud,
  });

  test('distancia entre dos ECA de Usaquén (unos 400 m)', () => {
    const km = distanciaKm({ latitud: 4.7462139, longitud: -74.0443873 }, { latitud: 4.7445953, longitud: -74.0408375 });
    expect(km).toBeGreaterThan(0.38);
    expect(km).toBeLessThan(0.48);
  });

  test('ordena de la más cercana a la más lejana y omite las que no tienen coordenadas', () => {
    const origen = { latitud: 4.6, longitud: -74.09 };
    const lista = puntosMasCercanos(origen, [punto(1, 4.75, -74.04), punto(2, null, null), punto(3, 4.6065, -74.0933)]);
    expect(lista.map(c => c.punto.id)).toEqual([3, 1]);
  });

  test('texto de la distancia en metros o kilómetros', () => {
    expect(textoDistancia(0.4256)).toBe('426 m');
    expect(textoDistancia(3.24)).toBe('3,2 km');
  });

  test('horario en la lista: sin dato, con dato y sin repetir "Horario"', () => {
    expect(textoHorario(null)).toBe('Horario: no publicado');
    expect(textoHorario('  ')).toBe('Horario: no publicado');
    expect(textoHorario('Lunes a viernes, 8:00 a. m. - 5:00 p. m.')).toBe('Horario: Lunes a viernes, 8:00 a. m. - 5:00 p. m.');
    expect(textoHorario('Horario referencial: 8:00 a. m. a 5:00 p. m.')).toBe('Horario referencial: 8:00 a. m. a 5:00 p. m.');
  });
});

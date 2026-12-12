import { Categoria, Residuo } from '../modelos/modelos';
import { Coincidencia, ordenarPorParecido, UMBRAL_ENCONTRADO } from '../utilidades/busquedaDifusa';
import { BASE_RESIDUOS, ResiduoGuia } from './baseResiduos';
import { Caneca, CANECAS, canecaDeCategoria, IdCaneca, normalizarTexto } from './guiaResiduos';

// Relaciona las etiquetas que da el reconocimiento de imágenes del celular con los residuos
// y categorías de EcoBogotá. Es lógica pura (sin librerías nativas) para poder probarla.
//
// El modelo base de etiquetado reconoce unas 400 etiquetas generales en inglés ("Paper", "Fruit",
// "Mobile phone"...). No reconoce materiales ("plástico", "vidrio") ni objetos como "botella",
// "lata" o "pila". Por eso solo se relacionan las etiquetas que indican un residuo sin ambigüedad;
// el resto (por ejemplo "Cup", que puede ser de plástico, cartón o cerámica) se trata como
// "sin coincidencia" y se pide al usuario que elija el residuo. Nunca se inventa un resultado.

// Etiqueta devuelta por el reconocimiento: texto en inglés y confianza entre 0 y 1.
export interface Etiqueta {
  texto: string;
  confianza: number;
}

// Por debajo de esta confianza el resultado se muestra como "poco seguro".
export const UMBRAL_CONFIANZA = 0.7;

// Si otra etiqueta sin relación supera a la relacionada por más de este margen, lo más
// probable es que la relacionada sea el fondo (por ejemplo, una flor detrás de un termo
// reconocido como "Tableware"); en ese caso no se sugiere nada si la confianza es baja.
export const MARGEN_FONDO = 0.15;

// Residuo que la app sabe explicar: nombre, caneca, consejos y las etiquetas que lo indican.
export interface ConceptoResiduo {
  id: string;
  nombre: string;
  caneca: IdCaneca;
  // Etiquetas del modelo (en minúsculas) que indican este residuo.
  etiquetas: string[];
  // Texto que se busca en el nombre de los residuos del servidor para relacionarlos.
  residuoServidor?: string;
  // Residuo de la base local (baseResiduos.ts) con la información completa.
  idGuia?: string;
  consejos: string[];
}

export const CONCEPTOS_RESIDUO: ConceptoResiduo[] = [
  {
    id: 'papel',
    idGuia: 'papel',
    nombre: 'Papel',
    caneca: 'blanca',
    etiquetas: ['paper', 'newspaper', 'news', 'comics', 'poster'],
    residuoServidor: 'papel',
    consejos: [
      'Debe estar limpio y seco; si tiene grasa o comida va en la bolsa negra.',
      'No lo arrugues: dóblalo o apílalo para que ocupe menos.',
      'Retira ganchos y espirales grandes si puedes.',
    ],
  },
  {
    id: 'recibo',
    idGuia: 'recibo',
    nombre: 'Recibo o tiquete de papel térmico',
    caneca: 'negra',
    etiquetas: ['receipt'],
    consejos: [
      'El papel térmico (brillante, se oscurece con el calor) no se recicla.',
      'Si es un papel normal (no térmico), va con el papel en la bolsa blanca.',
    ],
  },
  {
    id: 'envase_bebida',
    nombre: 'Envase de bebida (botella, lata o caja)',
    caneca: 'blanca',
    etiquetas: ['cola', 'wine', 'alcohol'],
    consejos: [
      'Vacíalo por completo y enjuágalo.',
      'Aplasta botellas plásticas, latas y cajas de Tetra Pak.',
      'Los envases de vidrio van sin tapa y sin restos; no los rompas.',
    ],
  },
  {
    id: 'comida',
    idGuia: 'restos_comida',
    nombre: 'Restos de comida',
    caneca: 'verde',
    etiquetas: [
      'fruit', 'vegetable', 'food', 'bread', 'cake', 'cookie', 'pizza', 'fast food', 'hot dog',
      'cheeseburger', 'meal', 'lunch', 'supper', 'bento', 'sushi', 'pie', 'couscous', 'pho', 'cuisine',
      'coffee', 'cappuccino',
    ],
    residuoServidor: 'restos de comida',
    consejos: [
      'Separa la comida de su empaque: el empaque limpio va en la bolsa blanca y el sucio en la negra.',
      'Escurre los líquidos antes de botarla.',
      'Cáscaras y cunchos de café sirven para hacer compost.',
    ],
  },
  {
    id: 'jardin',
    idGuia: 'hojas_pasto',
    nombre: 'Residuos de jardín',
    caneca: 'verde',
    etiquetas: ['plant', 'flower', 'petal', 'twig', 'branch', 'flora'],
    residuoServidor: 'jardin',
    consejos: [
      'Hojas, pasto y ramas pequeñas van en la bolsa verde.',
      'Corta las ramas largas y no las mezcles con tierra o materas.',
    ],
  },
  {
    id: 'aparato_electrico',
    idGuia: 'raee',
    nombre: 'Aparato eléctrico o electrónico',
    caneca: 'especial',
    etiquetas: ['mobile phone', 'computer', 'television', 'subwoofer'],
    residuoServidor: 'aparatos electricos',
    consejos: [
      'Nunca a la basura común: llévalo a un punto posconsumo de aparatos eléctricos.',
      'Borra tus datos y, si se puede, retira la batería y entrégala aparte.',
      'Si todavía funciona, considera repararlo o donarlo.',
    ],
  },
  {
    id: 'llanta',
    idGuia: 'llanta',
    nombre: 'Llanta usada',
    caneca: 'especial',
    etiquetas: ['tire'],
    consejos: [
      'Las llantas tienen programa posconsumo: entrégala donde compres la nueva o en un punto autorizado.',
      'No la dejes en la calle ni en un separador.',
    ],
  },
  {
    id: 'ropa',
    idGuia: 'ropa',
    nombre: 'Ropa o calzado',
    caneca: 'negra',
    etiquetas: ['jeans', 'denim', 'jacket', 'textile', 'shoe', 'sneakers', 'dress', 'shorts', 'blazer'],
    consejos: [
      'Si está en buen estado, dónala o véndela: es la mejor opción.',
      'Los textiles no van en la bolsa blanca de Bogotá; si ya no sirven, van en la bolsa negra.',
    ],
  },
];

// Traducción de algunas etiquetas para mostrar al usuario lo que vio el celular.
const TRADUCCIONES: Record<string, string> = {
  cup: 'taza o vaso', tableware: 'vajilla', porcelain: 'porcelana', cutlery: 'cubiertos',
  'cookware and bakeware': 'utensilios de cocina', bag: 'bolsa', handbag: 'bolso', toy: 'juguete',
  'stuffed toy': 'peluche', plush: 'peluche', glasses: 'gafas', product: 'producto', junk: 'chatarra',
  metal: 'metal', brick: 'ladrillo', flowerpot: 'matera', bumper: 'parachoques', construction: 'construcción', juice: 'jugo', drink: 'bebida',
  paper: 'papel', newspaper: 'periódico', news: 'periódico', comics: 'cómic', poster: 'afiche',
  receipt: 'recibo', cola: 'gaseosa', wine: 'vino', alcohol: 'bebida alcohólica', fruit: 'fruta',
  vegetable: 'verdura', food: 'comida', bread: 'pan', cake: 'torta', cookie: 'galleta', pizza: 'pizza',
  'fast food': 'comida rápida', 'hot dog': 'perro caliente', cheeseburger: 'hamburguesa', meal: 'comida',
  lunch: 'almuerzo', supper: 'cena', coffee: 'café', cappuccino: 'capuchino', plant: 'planta',
  flower: 'flor', petal: 'pétalo', twig: 'ramita', branch: 'rama', flora: 'plantas',
  'mobile phone': 'celular', computer: 'computador', television: 'televisor', subwoofer: 'parlante',
  tire: 'llanta', jeans: 'jean', denim: 'tela de jean', jacket: 'chaqueta', textile: 'tela',
  shoe: 'zapato', sneakers: 'tenis', dress: 'vestido', shorts: 'pantaloneta', blazer: 'saco',
  hand: 'mano', person: 'persona', table: 'mesa', room: 'habitación', wall: 'pared',
};

// Texto de una etiqueta para el usuario: "taza o vaso (Cup)" o el original si no hay traducción.
export const traducirEtiqueta = (texto: string): string => {
  const traduccion = TRADUCCIONES[texto.trim().toLowerCase()];
  return traduccion ? `${traduccion} (${texto})` : texto;
};

// Busca el concepto al que corresponde una etiqueta del modelo.
export const conceptoDeEtiqueta = (texto: string): ConceptoResiduo | null => {
  const buscado = texto.trim().toLowerCase();
  return CONCEPTOS_RESIDUO.find(concepto => concepto.etiquetas.includes(buscado)) ?? null;
};

// Resultado que se muestra al usuario, venga de la foto o de la lista.
export interface ResultadoClasificacion {
  nombre: string;
  caneca: Caneca;
  consejos: string[];
  // Por qué no va a la basura común, dónde llevarlo y aclaraciones (de la base local).
  porQueNo?: string;
  dondeLlevar?: string;
  nota?: string;
  // Residuo y categoría del servidor relacionados, si existen.
  residuo?: Residuo;
  categoria?: Categoria | null;
}

// Interpretación de las etiquetas de una foto.
export type Interpretacion =
  | { tipo: 'coincidencia'; resultado: ResultadoClasificacion; confianza: number; etiqueta: string }
  | { tipo: 'baja_confianza'; posible: ResultadoClasificacion; confianza: number; etiqueta: string; etiquetas: Etiqueta[] }
  | { tipo: 'sin_coincidencia'; etiquetas: Etiqueta[] };

// Busca en el catálogo del servidor un residuo cuyo nombre contenga el texto indicado.
const buscarResiduoServidor = (texto: string | undefined, residuos: Residuo[]): Residuo | undefined => {
  if (!texto) {
    return undefined;
  }
  const buscado = normalizarTexto(texto);
  return residuos.find(residuo => normalizarTexto(residuo.nombre).includes(buscado));
};

// Busca entre las categorías del servidor la que corresponde a una caneca.
const buscarCategoriaDeCaneca = (caneca: IdCaneca, residuos: Residuo[]): Categoria | null => {
  for (const residuo of residuos) {
    const categoria = residuo.categoriasResiduo;
    if (categoria && canecaDeCategoria(categoria.nombre ?? categoria.tipo)?.id === caneca) {
      return categoria;
    }
  }
  return null;
};

// Convierte un concepto local en el resultado para el usuario, relacionándolo con el servidor.
// Si el residuo existe en el servidor, manda su categoría (el servidor es la fuente oficial).
export const resultadoDeConcepto = (concepto: ConceptoResiduo, residuos: Residuo[]): ResultadoClasificacion => {
  const residuo = buscarResiduoServidor(concepto.residuoServidor, residuos);
  const canecaServidor = residuo?.categoriasResiduo
    ? canecaDeCategoria(residuo.categoriasResiduo.nombre ?? residuo.categoriasResiduo.tipo)
    : null;
  const caneca = canecaServidor ?? CANECAS[concepto.caneca];
  const guia = concepto.idGuia ? BASE_RESIDUOS.find(item => item.id === concepto.idGuia) : undefined;
  return {
    nombre: concepto.nombre,
    caneca,
    consejos: concepto.consejos,
    porQueNo: guia?.porQueNo,
    dondeLlevar: guia?.dondeLlevar,
    nota: guia?.nota,
    residuo,
    categoria: residuo?.categoriasResiduo ?? buscarCategoriaDeCaneca(caneca.id, residuos),
  };
};

// Convierte un residuo del servidor en el resultado para el usuario: su descripción más los
// consejos de la guía local si el residuo tiene un concepto relacionado (sin repetir).
// Devuelve null si su categoría no corresponde a ninguna caneca conocida.
export const resultadoDeResiduoServidor = (residuo: Residuo): ResultadoClasificacion | null => {
  const caneca = canecaDeCategoria(residuo.categoriasResiduo?.nombre ?? residuo.categoriasResiduo?.tipo);
  if (!caneca) {
    return null;
  }
  const nombre = normalizarTexto(residuo.nombre);
  const concepto = CONCEPTOS_RESIDUO.find(
    c => c.residuoServidor !== undefined && nombre.includes(normalizarTexto(c.residuoServidor)),
  );
  const consejos = [residuo.descripcion, ...(concepto?.consejos ?? [])].filter(
    (texto): texto is string => !!texto,
  );
  return {
    nombre: residuo.nombre,
    caneca,
    consejos: consejos.length > 0 ? [...new Set(consejos)] : [caneca.comoEntregar],
    residuo,
    categoria: residuo.categoriasResiduo ?? null,
  };
};

// Interpreta las etiquetas de una foto:
// - se ordenan de mayor a menor confianza y se toma la primera que corresponda a un residuo;
// - si su confianza llega al umbral y ninguna otra etiqueta la supera por más de MARGEN_FONDO,
//   es una coincidencia;
// - si la supera otra etiqueta por más de MARGEN_FONDO y su confianza es baja, se asume que
//   es el fondo de la foto y no hay coincidencia;
// - en los demás casos se muestra como posible, pero se pide confirmar;
// - si ninguna etiqueta corresponde a un residuo, no hay coincidencia.
export const interpretarEtiquetas = (etiquetas: Etiqueta[], residuos: Residuo[]): Interpretacion => {
  const ordenadas = [...etiquetas]
    .filter(etiqueta => Number.isFinite(etiqueta.confianza))
    .sort((a, b) => b.confianza - a.confianza);
  for (const etiqueta of ordenadas) {
    const concepto = conceptoDeEtiqueta(etiqueta.texto);
    if (concepto) {
      const resultado = resultadoDeConcepto(concepto, residuos);
      const opacada = ordenadas[0].confianza - etiqueta.confianza > MARGEN_FONDO;
      if (etiqueta.confianza >= UMBRAL_CONFIANZA && !opacada) {
        return { tipo: 'coincidencia', resultado, confianza: etiqueta.confianza, etiqueta: etiqueta.texto };
      }
      if (opacada && etiqueta.confianza < UMBRAL_CONFIANZA) {
        return { tipo: 'sin_coincidencia', etiquetas: ordenadas };
      }
      return {
        tipo: 'baja_confianza',
        posible: resultado,
        confianza: etiqueta.confianza,
        etiqueta: etiqueta.texto,
        etiquetas: ordenadas,
      };
    }
  }
  return { tipo: 'sin_coincidencia', etiquetas: ordenadas };
};

// Residuo del servidor equivalente a uno de la base local (mismo nombre, sin tildes).
const residuoServidorDeGuia = (guia: ResiduoGuia, residuos: Residuo[]): Residuo | undefined =>
  guia.servidor ? residuos.find(residuo => normalizarTexto(residuo.nombre) === guia.servidor) : undefined;

// Convierte un residuo de la base local en el resultado para el usuario. Si el residuo existe en
// el servidor, manda su categoría y su descripción va primero en los consejos.
export const resultadoDeGuia = (guia: ResiduoGuia, residuos: Residuo[]): ResultadoClasificacion => {
  const residuo = residuoServidorDeGuia(guia, residuos);
  const canecaServidor = residuo?.categoriasResiduo
    ? canecaDeCategoria(residuo.categoriasResiduo.nombre ?? residuo.categoriasResiduo.tipo)
    : null;
  const caneca = canecaServidor ?? CANECAS[guia.caneca];
  const consejos = [residuo?.descripcion, ...guia.preparacion].filter((texto): texto is string => !!texto);
  return {
    nombre: guia.nombre,
    caneca,
    consejos: [...new Set(consejos)],
    porQueNo: guia.porQueNo,
    dondeLlevar: guia.dondeLlevar,
    nota: guia.nota,
    residuo,
    categoria: residuo?.categoriasResiduo ?? buscarCategoriaDeCaneca(caneca.id, residuos),
  };
};

// Opción de la lista "Elegir el residuo" y de la búsqueda por texto: los residuos de la base
// local más los del servidor que no están en ella (por ejemplo, los que agregue un administrador).
export interface OpcionResiduo {
  clave: string;
  nombre: string;
  // Nombre y sinónimos con los que se puede buscar.
  terminos: string[];
  resultado: ResultadoClasificacion;
}

export const opcionesDeResiduos = (residuos: Residuo[]): OpcionResiduo[] => {
  const opciones: OpcionResiduo[] = BASE_RESIDUOS.map(guia => ({
    clave: `guia-${guia.id}`,
    nombre: guia.nombre,
    terminos: [guia.nombre, ...guia.sinonimos],
    resultado: resultadoDeGuia(guia, residuos),
  }));
  const enlazados = new Set(BASE_RESIDUOS.map(guia => guia.servidor).filter(Boolean));
  for (const residuo of residuos) {
    if (enlazados.has(normalizarTexto(residuo.nombre))) {
      continue;
    }
    const resultado = resultadoDeResiduoServidor(residuo);
    if (resultado) {
      opciones.push({ clave: `servidor-${residuo.id}`, nombre: residuo.nombre, terminos: [residuo.nombre], resultado });
    }
  }
  return opciones.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
};

// Términos normalizados de cada opción, calculados una sola vez (índice de la guía).
const terminosNormalizados = new WeakMap<OpcionResiduo, string[]>();
const normalizadosDe = (opcion: OpcionResiduo): string[] => {
  let terminos = terminosNormalizados.get(opcion);
  if (!terminos) {
    terminos = opcion.terminos.map(normalizarTexto);
    terminosNormalizados.set(opcion, terminos);
  }
  return terminos;
};

// Filtra las opciones por texto (nombre o sinónimo), sin importar tildes ni mayúsculas.
export const filtrarOpciones = (opciones: OpcionResiduo[], texto: string): OpcionResiduo[] => {
  const buscado = normalizarTexto(texto);
  if (!buscado) {
    return opciones;
  }
  return opciones.filter(opcion => normalizadosDe(opcion).some(termino => termino.includes(buscado)));
};

// Resultado de buscar un residuo por texto.
export type ResultadoBusqueda =
  | { tipo: 'vacio' }
  // Lo encontró; "alternativas" son otros residuos parecidos por si el usuario buscaba otro.
  | { tipo: 'encontrado'; opcion: OpcionResiduo; puntaje: number; alternativas: OpcionResiduo[] }
  // No lo reconoce con seguridad: los 3 residuos más parecidos.
  | { tipo: 'sugerencias'; sugerencias: OpcionResiduo[] };

export const MINIMO_LETRAS_BUSQUEDA = 3;

// Orden para desempatar: primero lo peligroso.
const PRIORIDAD_CANECA: Record<IdCaneca, number> = { especial: 0, voluminoso: 1, negra: 2, verde: 3, blanca: 4 };

export const buscarResiduo = (texto: string, opciones: OpcionResiduo[]): ResultadoBusqueda => {
  if (normalizarTexto(texto).replace(/\s/g, '').length < MINIMO_LETRAS_BUSQUEDA) {
    return { tipo: 'vacio' };
  }
  const ordenadas: Coincidencia<OpcionResiduo>[] = ordenarPorParecido(texto, opciones);
  // Empate entre residuos (por ejemplo "botella con aceite usado"): lo más seguro es mostrar
  // primero el más delicado, para no mandar un residuo peligroso a la bolsa blanca.
  const empatados = ordenadas.filter(c => ordenadas[0] && ordenadas[0].puntaje - c.puntaje < 0.01);
  empatados.sort((a, b) => PRIORIDAD_CANECA[a.elemento.resultado.caneca.id] - PRIORIDAD_CANECA[b.elemento.resultado.caneca.id]);
  const [mejor, ...resto] = [...empatados, ...ordenadas.slice(empatados.length)];
  if (!mejor) {
    return { tipo: 'sugerencias', sugerencias: opciones.slice(0, 3) };
  }
  if (mejor.puntaje >= UMBRAL_ENCONTRADO) {
    return {
      tipo: 'encontrado',
      opcion: mejor.elemento,
      puntaje: mejor.puntaje,
      // Solo residuos que comparten una palabra exacta con lo escrito ("bateria" -> otras baterías).
      alternativas: resto.filter(c => c.puntaje >= 0.55 && c.compartePalabra).slice(0, 3).map(c => c.elemento),
    };
  }
  return { tipo: 'sugerencias', sugerencias: ordenarSugerencias(ordenadas).slice(0, 3).map(c => c.elemento) };
};

// Sugerencias: primero las que comparten una palabra con lo escrito y después las que solo se
// parecen por letras ("mascotas" muestra los residuos de mascotas antes que "Matera", que solo
// se parece por su sinónimo "maceta"). Dentro de cada grupo se conserva el orden por parecido.
export const ordenarSugerencias = <T,>(coincidencias: Coincidencia<T>[]): Coincidencia<T>[] => [
  ...coincidencias.filter(c => c.compartePalabra),
  ...coincidencias.filter(c => !c.compartePalabra),
];

// Caneca sugerida para un texto, o null si no lo reconoce (atajo para pruebas y otros usos).
export const clasificarResiduo = (texto: string, residuos: Residuo[] = []): Caneca | null => {
  const resultado = buscarResiduo(texto, opcionesDeResiduos(residuos));
  return resultado.tipo === 'encontrado' ? resultado.opcion.resultado.caneca : null;
};

// Las ECA del mapa reciben solo material aprovechable (bolsa blanca).
export const lasEcaLoReciben = (caneca: Caneca): boolean => caneca.id === 'blanca';

// Porcentaje entero para mostrar la confianza, por ejemplo 0.834 -> "83 %".
export const textoConfianza = (confianza: number): string => `${Math.round(confianza * 100)} %`;

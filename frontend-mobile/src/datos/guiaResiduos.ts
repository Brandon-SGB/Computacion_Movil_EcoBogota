// Contenido local (sin IA y sin conexión) para clasificar residuos y dar recomendaciones.
// Se basa en el código de colores de Bogotá: bolsa blanca, verde y negra,
// más los residuos peligrosos que van a puntos de recolección especiales.

// 'especial': residuos peligrosos o con programa posconsumo (pilas, medicamentos, aparatos...).
// 'voluminoso': no va en bolsa; se pide una recolección especial (colchones, muebles, escombros).
export type IdCaneca = 'blanca' | 'verde' | 'negra' | 'especial' | 'voluminoso';

export interface Caneca {
  id: IdCaneca;
  nombre: string;
  color: string;
  colorTexto: string;
  queVa: string;
  comoEntregar: string;
}

export const CANECAS: Record<IdCaneca, Caneca> = {
  blanca: {
    id: 'blanca',
    nombre: 'Bolsa blanca: aprovechables',
    color: '#FFFFFF',
    colorTexto: '#263238',
    queVa: 'Plástico, vidrio, metales, papel y cartón.',
    comoEntregar: 'Limpios y secos. Enjuaga los envases, aplástalos y entrégalos al reciclador o en un punto de reciclaje.',
  },
  verde: {
    id: 'verde',
    nombre: 'Bolsa verde: orgánicos',
    color: '#2E7D32',
    colorTexto: '#FFFFFF',
    queVa: 'Restos de comida, cáscaras, cunchos de café y residuos de jardín.',
    comoEntregar: 'Sepáralos de los plásticos. Si puedes, conviértelos en compost para tus plantas.',
  },
  negra: {
    id: 'negra',
    nombre: 'Bolsa negra: no aprovechables',
    color: '#263238',
    colorTexto: '#FFFFFF',
    queVa: 'Papel higiénico, servilletas, pañales y empaques sucios o con grasa.',
    comoEntregar: 'Ciérrala bien y sácala solo en el horario de recolección de tu barrio.',
  },
  especial: {
    id: 'especial',
    nombre: 'Punto de recolección especial',
    color: '#F9A825',
    colorTexto: '#263238',
    queVa: 'Pilas, bombillos, medicamentos, aceite usado y aparatos eléctricos.',
    comoEntregar:
      'Nunca a la basura común. Llévalos a un punto posconsumo (en droguerías, almacenes de cadena o jornadas de recolección). Las ECA de Puntos de reciclaje no los reciben.',
  },
  voluminoso: {
    id: 'voluminoso',
    nombre: 'Recolección especial: voluminosos y escombros',
    color: '#6D4C41',
    colorTexto: '#FFFFFF',
    queVa: 'Colchones, muebles, escombros, troncos y objetos grandes que no caben en una bolsa.',
    comoEntregar:
      'No van en la bolsa ni en la calle. Pide la recolección a la empresa de aseo de tu zona (puede tener costo). Las ECA no los reciben.',
  },
};

// Quita tildes y pasa a minúsculas para comparar sin importar cómo se escriba.
export const normalizarTexto = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

// Relaciona una categoría del servidor (por su nombre o tipo) con una caneca de la guía.
export const canecaDeCategoria = (nombreOTipo?: string | null): Caneca | null => {
  const texto = normalizarTexto(nombreOTipo ?? '');
  if (texto.includes('peligros') || texto.includes('posconsumo') || texto.includes('especial')) {
    return CANECAS.especial;
  }
  if (texto.includes('no aprovechable') || texto.includes('negra')) {
    return CANECAS.negra;
  }
  if (texto.includes('organico') || texto.includes('verde')) {
    return CANECAS.verde;
  }
  if (texto.includes('aprovechable') || texto.includes('blanca')) {
    return CANECAS.blanca;
  }
  return null;
};

export interface Recomendacion {
  id: number;
  tema: string;
  titulo: string;
  texto: string;
}

// Recomendaciones ambientales para la vida diaria en Bogotá.
export const RECOMENDACIONES: Recomendacion[] = [
  { id: 1, tema: 'Separación', titulo: 'Separa desde la fuente', texto: 'Ten en casa tres recipientes: blanco para aprovechables, verde para orgánicos y negro para lo demás.' },
  { id: 2, tema: 'Separación', titulo: 'Limpio y seco', texto: 'Un envase con restos de comida contamina todo el reciclaje. Enjuágalo y déjalo secar antes de botarlo.' },
  { id: 3, tema: 'Separación', titulo: 'Aplasta y dobla', texto: 'Aplasta botellas y latas y dobla las cajas: ocupan menos espacio y el reciclador las transporta mejor.' },
  { id: 4, tema: 'Reducción', titulo: 'Lleva tu bolsa', texto: 'Usa bolsas de tela y termos reutilizables para evitar plásticos de un solo uso.' },
  { id: 5, tema: 'Reducción', titulo: 'Compra a granel', texto: 'Comprar a granel o en empaques grandes reduce la cantidad de envases que llegan a tu casa.' },
  { id: 6, tema: 'Orgánicos', titulo: 'Haz compost', texto: 'Cáscaras, cunchos de café y hojas secas se convierten en abono en unas semanas con una compostera casera.' },
  { id: 7, tema: 'Peligrosos', titulo: 'Pilas fuera de la basura', texto: 'Una pila puede contaminar miles de litros de agua. Guárdalas en un frasco y llévalas a un punto posconsumo.' },
  { id: 8, tema: 'Peligrosos', titulo: 'Aceite de cocina', texto: 'No lo botes por el lavaplatos: déjalo enfriar, guárdalo en una botella cerrada y entrégalo en un punto de recolección.' },
  { id: 9, tema: 'Ciudad', titulo: 'Respeta los horarios', texto: 'Saca la basura solo en el horario de recolección de tu barrio para evitar puntos críticos en la calle.' },
  { id: 10, tema: 'Ciudad', titulo: 'Reporta los puntos críticos', texto: 'Si ves basura acumulada, escombros o quemas, crea un reporte con foto y ubicación desde EcoBogotá.' },
  { id: 11, tema: 'Agua', titulo: 'Cuida los humedales', texto: 'Nunca arrojes residuos a ríos, canales o humedales: allí viven aves y especies nativas de la sabana.' },
  { id: 12, tema: 'Reducción', titulo: 'Repara antes de cambiar', texto: 'Arreglar un aparato o donar la ropa que ya no usas alarga su vida útil y evita residuos.' },
];

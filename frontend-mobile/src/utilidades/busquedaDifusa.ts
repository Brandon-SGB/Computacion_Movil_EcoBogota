// Búsqueda difusa en español e inglés, sin librerías: tolera tildes, mayúsculas, plurales,
// palabras de relleno ("de", "la", "the") y errores de escritura ("botela", "baterya").
//
// Cada elemento tiene varios términos (nombre y sinónimos). El puntaje de un término mezcla:
// - cuántas palabras del término aparecen en lo escrito (pesa más), y
// - cuántas palabras de lo escrito aparecen en el término,
// comparando palabra por palabra con la distancia de edición (Damerau-Levenshtein).

const PALABRAS_VACIAS = new Set([
  'de', 'del', 'la', 'el', 'los', 'las', 'un', 'una', 'unos', 'unas', 'y', 'o', 'con', 'sin', 'para', 'por',
  'en', 'a', 'al', 'mi', 'mis', 'su', 'sus', 'que', 'se', 'lo', 'viejo', 'vieja', 'viejos', 'viejas', 'usado',
  'usada', 'usados', 'usadas', 'vacio', 'vacia', 'the', 'of', 'an', 'and', 'old', 'used', 'empty',
]);

// Puntaje mínimo para dar un residuo como encontrado.
export const UMBRAL_ENCONTRADO = 0.78;

// Minúsculas, sin tildes y sin signos: "¡Pilas AA!" -> "pilas aa".
export const normalizarBusqueda = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

// Singular aproximado en español e inglés: "colchones" -> "colchon", "lapices" -> "lapiz",
// "pilas" -> "pila", "batteries" -> "battery". Se aplica igual a lo escrito y a los términos,
// así que basta con que sea consistente.
export const singular = (palabra: string): string => {
  if (palabra.length <= 3) {
    return palabra;
  }
  if (palabra.endsWith('ces')) {
    return `${palabra.slice(0, -3)}z`;
  }
  if (palabra.endsWith('ies') && palabra.length > 4) {
    return `${palabra.slice(0, -3)}y`;
  }
  if (palabra.endsWith('es') && palabra.length > 4 && /[rlndj]/.test(palabra[palabra.length - 3])) {
    return palabra.slice(0, -2);
  }
  if (palabra.endsWith('s') && !palabra.endsWith('ss')) {
    return palabra.slice(0, -1);
  }
  return palabra;
};

// Palabras útiles de un texto, normalizadas y en singular.
export const palabrasDe = (texto: string): string[] =>
  normalizarBusqueda(texto)
    .split(' ')
    .filter(palabra => palabra.length > 0 && !PALABRAS_VACIAS.has(palabra))
    .map(singular);

// Distancia de edición con transposiciones (Damerau-Levenshtein restringida).
// Usa una sola matriz plana (Int32Array) en vez de un arreglo por fila: mismo resultado, menos memoria.
export const distanciaEdicion = (a: string, b: string): number => {
  const filas = a.length + 1;
  const columnas = b.length + 1;
  const d = new Int32Array(filas * columnas);
  for (let i = 0; i < filas; i++) {
    d[i * columnas] = i;
  }
  for (let j = 0; j < columnas; j++) {
    d[j] = j;
  }
  for (let i = 1; i < filas; i++) {
    for (let j = 1; j < columnas; j++) {
      const costo = a[i - 1] === b[j - 1] ? 0 : 1;
      let valor = Math.min(d[(i - 1) * columnas + j] + 1, d[i * columnas + j - 1] + 1, d[(i - 1) * columnas + j - 1] + costo);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        valor = Math.min(valor, d[(i - 2) * columnas + j - 2] + 1);
      }
      d[i * columnas + j] = valor;
    }
  }
  return d[a.length * columnas + b.length];
};

// Parecido entre dos palabras, de 0 a 1.
export const parecidoPalabras = (a: string, b: string): number => {
  if (a === b) {
    return 1;
  }
  // Palabras muy cortas ("aa", "tv", "cd") solo valen si son iguales.
  if (a.length <= 2 || b.length <= 2) {
    return 0;
  }
  // Los errores de escritura casi nunca están en la primera letra; exigirla evita parecidos
  // falsos entre palabras cortas ("latas" / "matas").
  if (a[0] !== b[0]) {
    return 0;
  }
  // Una palabra que empieza como la otra ("compu" / "computador") cuenta bastante.
  const corta = a.length < b.length ? a : b;
  const larga = a.length < b.length ? b : a;
  const prefijo = corta.length >= 5 && larga.startsWith(corta) ? 0.85 : 0;
  // Errores permitidos: ninguno en palabras de hasta 4 letras, 1 hasta 6 letras y 2 en las demás.
  const maximo = Math.max(a.length, b.length);
  const permitidos = maximo <= 4 ? 0 : maximo <= 6 ? 1 : 2;
  // La distancia nunca es menor que la diferencia de largo: si esa diferencia ya supera los errores
  // permitidos (o no se permite ninguno y las palabras son distintas), la edición no cuenta y no hace
  // falta calcularla. Es el caso de la gran mayoría de comparaciones en cada tecla.
  if (permitidos === 0 || larga.length - corta.length > permitidos) {
    return prefijo;
  }
  const distancia = distanciaEdicion(a, b);
  const edicion = distancia <= permitidos ? 1 - distancia / maximo : 0;
  return Math.max(prefijo, edicion);
};

// Caché del parecido entre pares de palabras: al escribir solo cambia la última palabra, así que
// las demás comparaciones se reutilizan entre teclas. Se vacía si crece demasiado.
const cacheParecido = new Map<string, number>();
const parecidoGuardado = (a: string, b: string): number => {
  const clave = `${a}\u0000${b}`;
  let valor = cacheParecido.get(clave);
  if (valor === undefined) {
    valor = parecidoPalabras(a, b);
    if (cacheParecido.size > 50000) {
      cacheParecido.clear();
    }
    cacheParecido.set(clave, valor);
  }
  return valor;
};

const mejorParecido = (palabra: string, otras: string[]): number => {
  let mejor = 0;
  for (const otra of otras) {
    const valor = parecidoGuardado(palabra, otra);
    if (valor > mejor) {
      mejor = valor;
      if (mejor === 1) {
        break;
      }
    }
  }
  return mejor;
};

const promedio = (valores: number[]): number =>
  valores.length === 0 ? 0 : valores.reduce((suma, valor) => suma + valor, 0) / valores.length;

// Puntaje (0 a 1) de lo escrito frente a un término. Las palabras con parecido bajo no suman.
export const puntajeTermino = (palabrasBuscadas: string[], palabrasTermino: string[]): number => {
  if (palabrasBuscadas.length === 0 || palabrasTermino.length === 0) {
    return 0;
  }
  if (palabrasBuscadas.join(' ') === palabrasTermino.join(' ')) {
    return 1;
  }
  const util = (valor: number): number => (valor >= 0.7 ? valor : 0);
  const cubreTermino = promedio(palabrasTermino.map(palabra => util(mejorParecido(palabra, palabrasBuscadas))));
  const cubreBusqueda = promedio(palabrasBuscadas.map(palabra => util(mejorParecido(palabra, palabrasTermino))));
  return 0.7 * cubreTermino + 0.3 * cubreBusqueda;
};

export interface ElementoBuscable {
  terminos: string[];
}

export interface Coincidencia<T> {
  elemento: T;
  puntaje: number;
  // ¿Comparte al menos una palabra exacta con lo escrito?
  compartePalabra: boolean;
  // Parecido por pares de letras con el término más cercano (para ordenar cuando nada se parece).
  parecidoLetras: number;
}

// Pares de letras de un texto (sin espacios) contados: "pila" -> { pi: 1, il: 1, la: 1 }.
interface ParesContados {
  conteo: Map<string, number>;
  total: number;
}

const contarPares = (texto: string): ParesContados => {
  const limpio = texto.replace(/ /g, '');
  const conteo = new Map<string, number>();
  for (let i = 0; i < limpio.length - 1; i++) {
    const par = limpio.slice(i, i + 2);
    conteo.set(par, (conteo.get(par) ?? 0) + 1);
  }
  return { conteo, total: Math.max(0, limpio.length - 1) };
};

// Índice de pares de letras de los términos (los términos de la guía no cambian).
const cachePares = new Map<string, ParesContados>();
const paresDe = (texto: string): ParesContados => {
  let pares = cachePares.get(texto);
  if (!pares) {
    pares = contarPares(texto);
    if (cachePares.size > 5000) {
      cachePares.clear();
    }
    cachePares.set(texto, pares);
  }
  return pares;
};

// Pares en común contando repeticiones (intersección de los dos conjuntos con repetición).
const paresComunes = (a: ParesContados, b: ParesContados): number => {
  let comunes = 0;
  a.conteo.forEach((veces, par) => {
    comunes += Math.min(veces, b.conteo.get(par) ?? 0);
  });
  return comunes;
};

const dice = (a: ParesContados, b: ParesContados): number =>
  a.total === 0 || b.total === 0 ? 0 : (2 * paresComunes(a, b)) / (a.total + b.total);

// Coeficiente de Dice con pares de letras: "xyz" frente a "pila" da 0; "baterya" frente a
// "bateria" da un valor alto. Solo sirve para desempatar.
export const parecidoLetras = (a: string, b: string): number => dice(contarPares(a), contarPares(b));

// Índice precalculado de cada elemento (la lista de residuos casi nunca cambia): las palabras de
// cada término y los pares de letras del término unido, para no recalcularlos en cada tecla.
interface TerminoIndexado {
  palabras: string[];
  pares: ParesContados;
}
const cacheTerminos = new WeakMap<ElementoBuscable, TerminoIndexado[]>();
const terminosDeElemento = (elemento: ElementoBuscable): TerminoIndexado[] => {
  let terminos = cacheTerminos.get(elemento);
  if (!terminos) {
    terminos = elemento.terminos
      .map(palabrasDe)
      .filter(lista => lista.length > 0)
      .map(palabras => ({ palabras, pares: paresDe(palabras.join(' ')) }));
    cacheTerminos.set(elemento, terminos);
  }
  return terminos;
};

// Ordena los elementos de más a menos parecido a lo escrito.
export const ordenarPorParecido = <T extends ElementoBuscable>(texto: string, elementos: T[]): Coincidencia<T>[] => {
  const buscadas = palabrasDe(texto);
  if (buscadas.length === 0) {
    return [];
  }
  const paresBuscados = contarPares(buscadas.join(' '));
  return elementos
    .map(elemento => {
      const terminos = terminosDeElemento(elemento);
      return {
        elemento,
        puntaje: terminos.reduce((mejor, termino) => Math.max(mejor, puntajeTermino(buscadas, termino.palabras)), 0),
        compartePalabra: terminos.some(termino => termino.palabras.some(palabra => buscadas.includes(palabra))),
        parecidoLetras: terminos.reduce((mejor, termino) => Math.max(mejor, dice(paresBuscados, termino.pares)), 0),
      };
    })
    .sort((a, b) => b.puntaje - a.puntaje || b.parecidoLetras - a.parecidoLetras);
};

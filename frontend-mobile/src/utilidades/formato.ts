// Funciones para mostrar fechas y números de forma legible.

// "2026-12-11T07:00:22.924Z" -> "11/12/2026 02:00" (hora del teléfono).
export const formatearFecha = (fechaIso?: string | null): string => {
  if (!fechaIso) {
    return '';
  }
  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) {
    return fechaIso;
  }
  const dosCifras = (numero: number): string => String(numero).padStart(2, '0');
  return `${dosCifras(fecha.getDate())}/${dosCifras(fecha.getMonth() + 1)}/${fecha.getFullYear()} ${dosCifras(fecha.getHours())}:${dosCifras(fecha.getMinutes())}`;
};

// Convierte el texto de un campo numérico ("2,5" o "2.5") en número; NaN si no es válido.
export const textoANumero = (texto: string): number => {
  const limpio = texto.trim().replace(',', '.');
  return limpio === '' ? Number.NaN : Number(limpio);
};

// Horario de un punto de reciclaje para la lista. Si el texto del servidor ya empieza
// por "Horario" (p. ej. "Horario referencial: ..."), no se repite la palabra.
export const textoHorario = (horario?: string | null): string => {
  const limpio = horario?.trim();
  if (!limpio) {
    return 'Horario: no publicado';
  }
  return /^horario\b/i.test(limpio) ? limpio : `Horario: ${limpio}`;
};

// ¿Alguna palabra quedó partida entre dos líneas? Recibe el texto de cada línea tal como lo
// reporta onTextLayout: si una línea (que no es la última) no termina en espacio o guion,
// la palabra siguió en la línea de abajo (por ejemplo "Recomendaci" / "ones").
export const palabraPartida = (lineas: string[]): boolean =>
  lineas.slice(0, -1).some((linea, indice) => {
    const siguiente = lineas[indice + 1] ?? '';
    return /[\p{L}\p{N}]$/u.test(linea) && /^[\p{L}\p{N}]/u.test(siguiente);
  });

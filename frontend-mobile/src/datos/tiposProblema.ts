import { TipoProblema } from '../modelos/modelos';

// El backend valida el tipo de problema de cada reporte, pero no tiene una ruta para listarlos.
// Por eso la app usa este catálogo local con los mismos id que inserta datos_ejemplo.sql.
// Si se agrega un tipo en la base de datos, hay que agregarlo también aquí.
export const TIPOS_PROBLEMA: TipoProblema[] = [
  { id: 1, nombre: 'Basura en vía pública' },
  { id: 2, nombre: 'Punto crítico de residuos' },
  { id: 3, nombre: 'Escombros' },
  { id: 4, nombre: 'Contenedor lleno o dañado' },
  { id: 5, nombre: 'Quema de residuos' },
  { id: 6, nombre: 'Residuos en cuerpos de agua' },
];

// Devuelve el nombre del tipo de problema o un texto genérico si no está en el catálogo.
export const nombreTipoProblema = (id?: number | null): string =>
  TIPOS_PROBLEMA.find(tipo => tipo.id === id)?.nombre ?? 'Tipo de problema no especificado';

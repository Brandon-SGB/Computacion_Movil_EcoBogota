// Guía "¿Cómo gano puntos?".
// Revisión del backend (diciembre de 2026): existen las tablas tipos_accion_ambiental y
// movimientos_puntos, pero no hay servicio ni ruta que otorgue puntos, muestre el saldo o
// registre un canje; las dos tablas están vacías. Por eso la guía se muestra como "Próximamente"
// y ninguna acción tiene cifra. Cuando el servidor asigne puntos, se cambia PUNTOS_HABILITADOS
// y se escriben aquí los puntos reales de cada acción (los mismos de tipos_accion_ambiental).

export const PUNTOS_HABILITADOS = false;

export type IdIconoGuia = 'reporte' | 'recoleccion' | 'saldo' | 'canje' | 'ubicacion' | 'prohibido';

export interface AccionPuntos {
  id: string;
  icono: IdIconoGuia;
  titulo: string;
  descripcion: string;
  // null mientras el servidor no defina cuántos puntos da la acción.
  puntos: number | null;
}

export interface PasoGuia {
  icono: IdIconoGuia;
  titulo: string;
  texto: string;
}

export const ACCIONES_PUNTOS: AccionPuntos[] = [
  {
    id: 'reporte',
    icono: 'reporte',
    titulo: 'Reportar un problema ambiental',
    descripcion: 'Con foto y ubicación.',
    puntos: null,
  },
  {
    id: 'recoleccion',
    icono: 'recoleccion',
    titulo: 'Solicitar una recolección',
    descripcion: 'Residuos que no van en la caneca.',
    puntos: null,
  },
];

export const PASO_SALDO: PasoGuia = {
  icono: 'saldo',
  titulo: 'Cómo ver mi saldo',
  texto: 'Próximamente verás tus puntos en Recompensas.',
};

export const PASO_CANJE: PasoGuia = {
  icono: 'canje',
  titulo: 'Cómo canjear',
  texto: 'Hoy puedes ver el catálogo y los puntos que pide cada recompensa. El canje llegará pronto.',
};

export const REGLAS_PUNTOS: PasoGuia[] = [
  { icono: 'ubicacion', titulo: 'Un reporte válido por ubicación', texto: 'Si el problema ya está reportado, no se repite.' },
  { icono: 'prohibido', titulo: 'Sin reportes falsos', texto: 'Reporta solo lo que de verdad ves.' },
];

export const textoPuntosAccion = (puntos: number | null): string =>
  puntos === null ? 'Por definir' : `${puntos} ${puntos === 1 ? 'punto' : 'puntos'}`;

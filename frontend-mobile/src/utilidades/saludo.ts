// Nombre para el saludo de Inicio y Perfil ("¡Hola, Laura!").
// - El nombre se escribe al registrarse (campo obligatorio) y se usa solo el primer nombre.
// - Solo para cuentas viejas sin nombre guardado se usa la parte del correo antes de la @,
//   sin números ni puntos ("laura.prueba1512@..." -> "Laura").
// En los dos casos la primera letra va en mayúscula.

const LETRAS = /[A-Za-zÀ-ÖØ-öø-ÿ]+/;

const mayusculaInicial = (texto: string): string =>
  texto ? texto.charAt(0).toLocaleUpperCase('es-CO') + texto.slice(1) : '';

export const primerNombre = (nombre?: string | null): string => {
  const primero = (nombre ?? '').trim().split(/\s+/)[0] ?? '';
  return mayusculaInicial(primero);
};

// Primer bloque de letras del usuario del correo: se quitan números, puntos, guiones, etc.
export const nombreDesdeCorreo = (correo?: string | null): string => {
  const usuario = (correo ?? '').trim().split('@')[0] ?? '';
  const letras = usuario.match(LETRAS)?.[0] ?? '';
  return mayusculaInicial(letras.toLocaleLowerCase('es-CO'));
};

export const nombreSaludo = (nombre?: string | null, correo?: string | null): string =>
  primerNombre(nombre) || nombreDesdeCorreo(correo);

// Texto del saludo. Nunca se le pide el nombre al iniciar sesión.
export const textoSaludo = (nombre?: string | null, correo?: string | null): string => {
  const quien = nombreSaludo(nombre, correo);
  return quien ? `¡Hola, ${quien}!` : '¡Hola!';
};

// Valida el nombre escrito en el registro o en Perfil ("Cambiar mi nombre").
export const validarNombre = (nombre: string): string => {
  const limpio = nombre.trim();
  if (!limpio) {
    return 'Escribe tu nombre.';
  }
  // Letras del español (con tildes, ü y ñ), espacios, apóstrofo, punto y guion.
  if (!/^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ' .-]*$/.test(limpio)) {
    return 'Usa solo letras.';
  }
  return '';
};

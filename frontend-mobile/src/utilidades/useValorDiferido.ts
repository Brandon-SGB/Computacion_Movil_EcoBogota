import { useCallback, useEffect, useState } from 'react';

// Devuelve el valor después de que deja de cambiar durante "esperaMs" (debounce).
// Sirve para no repetir un cálculo en cada tecla: se hace una sola vez cuando el usuario hace una pausa.
// "aplicarYa" actualiza el valor diferido de inmediato (por ejemplo, al tocar una sugerencia o al
// confirmar con el teclado). Un texto vacío se aplica de inmediato para limpiar los resultados.
export const useValorDiferido = (valor: string, esperaMs: number): [string, (nuevo: string) => void] => {
  const [diferido, setDiferido] = useState(valor);

  useEffect(() => {
    if (!valor.trim()) {
      setDiferido(valor);
      return;
    }
    const temporizador = setTimeout(() => setDiferido(valor), esperaMs);
    return () => clearTimeout(temporizador);
  }, [valor, esperaMs]);

  const aplicarYa = useCallback((nuevo: string) => setDiferido(nuevo), []);
  return [diferido, aplicarYa];
};

import { Keyboard } from 'react-native';

// Cierra el teclado y quita el foco del campo de texto activo antes de abrir un diálogo del sistema
// (permiso, cámara, galería) o un aviso. Si el campo siguiera enfocado, Android volvería a abrir
// el teclado detrás del aviso al recuperar la ventana.
// Espera a que el teclado termine de ocultarse (máximo 400 ms) para que no quede detrás del diálogo.
export const cerrarTeclado = async (): Promise<void> => {
  let visible = false;
  try {
    visible = Keyboard.isVisible();
  } catch {
    visible = false;
  }
  Keyboard.dismiss();
  if (!visible) {
    return;
  }
  await new Promise<void>(resolver => {
    const terminar = (): void => {
      clearTimeout(limite);
      suscripcion.remove();
      resolver();
    };
    const suscripcion = Keyboard.addListener('keyboardDidHide', terminar);
    const limite = setTimeout(terminar, 400);
  });
};

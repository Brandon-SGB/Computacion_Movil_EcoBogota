import ImageLabeling from '@react-native-ml-kit/image-labeling';
import { Etiqueta } from '../datos/reconocimientoResiduos';

// Reconoce objetos en una foto directamente en el celular (etiquetado de imágenes de ML Kit
// con el modelo base incluido en la app). No usa internet, ni claves, ni servicios de pago:
// la foto nunca sale del teléfono.
// La librería solo devuelve etiquetas con confianza de 0,5 o más.
export const reconocerObjetos = async (uriFoto: string): Promise<Etiqueta[]> => {
  try {
    const etiquetas = await ImageLabeling.label(uriFoto);
    return etiquetas.map(etiqueta => ({ texto: etiqueta.text, confianza: etiqueta.confidence }));
  } catch {
    throw new Error('No se pudo analizar la foto en el celular. Intenta con otra foto o elige el residuo de la lista.');
  }
};

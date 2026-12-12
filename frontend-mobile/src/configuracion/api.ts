// Configuración única de la conexión con el backend Spring Boot.
// - Emulador Android estándar: http://10.0.2.2:8080
// - Teléfono físico: http://<IP local del equipo con Spring Boot>:8080
// - Producción: la URL HTTPS publicada
// Solo se cambia este valor; ningún otro archivo conoce la dirección del servidor.
// Valor actual: celular físico, con la IP del computador en el Wi-Fi (revísala con "ipconfig").
// Para el emulador de Android Studio usar 'http://10.0.2.2:8080'.
export const URL_BASE_API = 'http://192.168.80.82:8080';

// Tiempo máximo de espera de cada petición, en milisegundos.
export const TIEMPO_ESPERA_MS = 15000;

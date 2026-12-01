import { Platform } from 'react-native';

/**
 * Registra o service worker gerado pelo Workbox no build web (dist/sw.js).
 * Só no build de produção: o servidor de desenvolvimento não tem sw.js.
 */
export function registrarServiceWorker() {
  if (Platform.OS !== 'web' || __DEV__) return;
  if (!('serviceWorker' in navigator)) return;

  navigator.serviceWorker.register('/sw.js').catch((erro: unknown) => {
    console.error('Falha ao registrar o service worker:', erro);
  });
}

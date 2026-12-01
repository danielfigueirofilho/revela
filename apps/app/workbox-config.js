// Gera dist/sw.js depois do `expo export`. Tudo o que o app precisa para jogar
// uma rodada fica em precache, para abrir sem internet depois da primeira visita.
module.exports = {
  globDirectory: 'dist',
  globPatterns: ['**/*.{html,js,css,json,png,ico,ttf,woff,woff2}'],
  swDest: 'dist/sw.js',
  // SPA: qualquer navegação (ex: /dica) cai no index.html em cache.
  navigateFallback: '/index.html',
  // O bundle do Expo passa dos 2 MiB padrão; sem isto ele ficaria fora do cache.
  maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
  // Na primeira visita o app já fica sob o service worker, sem recarregar.
  clientsClaim: true,
  // Sem skipWaiting: uma versão nova só assume quando o app é fechado e aberto
  // de novo, para um deploy não trocar os arquivos no meio de uma rodada.
  // Ao assumir, apaga o precache da versão anterior.
  cleanupOutdatedCaches: true,
};

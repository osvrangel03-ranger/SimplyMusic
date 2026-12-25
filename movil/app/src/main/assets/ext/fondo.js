// Las mismas listas que SimplyMusic.cs: anuncios y todo lo que cambiaría la cuenta.
const anuncios = ['*://*.doubleclick.net/*', '*://*.googlesyndication.com/*', '*://*.googleadservices.com/*', '*://*.google-analytics.com/*', '*://*.googletagmanager.com/*',
  '*://*.youtube.com/pagead/*', '*://*.youtube.com/api/stats/ads*'];
const cambios = ['*://*.youtube.com/youtubei/v1/like/*', '*://*.youtube.com/youtubei/v1/browse/edit_playlist*', '*://*.youtube.com/youtubei/v1/playlist/*',
  '*://*.youtube.com/youtubei/v1/subscription/*', '*://*.youtube.com/youtubei/v1/feedback*', '*://*.youtube.com/youtubei/v1/music/delete*', '*://upload.youtube.com/*'];
browser.webRequest.onBeforeRequest.addListener(() => ({ cancel: true }), { urls: [...anuncios, ...cambios] }, ['blocking']);

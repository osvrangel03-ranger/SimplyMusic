// Las mismas listas que SimplyMusic.cs: anuncios y todo lo que cambiaría la cuenta.
const anuncios = ['*://*.doubleclick.net/*', '*://*.googlesyndication.com/*', '*://*.googleadservices.com/*', '*://*.google-analytics.com/*', '*://*.googletagmanager.com/*',
  '*://*.youtube.com/pagead/*', '*://*.youtube.com/api/stats/ads*'];
const cambios = ['*://*.youtube.com/youtubei/v1/like/*', '*://*.youtube.com/youtubei/v1/browse/edit_playlist*', '*://*.youtube.com/youtubei/v1/playlist/*',
  '*://*.youtube.com/youtubei/v1/subscription/*', '*://*.youtube.com/youtubei/v1/feedback*', '*://*.youtube.com/youtubei/v1/music/delete*', '*://upload.youtube.com/*'];
// Lo único que se deja pasar, y solo en Modo YT. Mientras la app no diga el modo, todo queda bloqueado.
const enModoYT = ['/youtubei/v1/like/', '/youtubei/v1/browse/edit_playlist', '/youtubei/v1/playlist/', '/youtubei/v1/feedback'];
let modo = ''; browser.runtime.onMessage.addListener(m => { modo = m.modo || ''; });
browser.webRequest.onBeforeRequest.addListener(() => ({ cancel: true }), { urls: anuncios }, ['blocking']);
browser.webRequest.onBeforeRequest.addListener(d => { const u = new URL(d.url); return { cancel: !(modo === 'yt' && u.hostname === 'music.youtube.com' && enModoYT.some(p => u.pathname.startsWith(p))) }; }, { urls: cambios }, ['blocking']);

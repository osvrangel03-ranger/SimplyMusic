// Antes que lo demás: puente con la app de Android.
(() => {
  if (window.top !== window) return;
  const oyentes = [], app = window.__android; window.__ligera = true;
  window.__puente = { postMessage: t => app?.postMessage(t), addEventListener: (_, f) => oyentes.push(f) };
  if (app) app.onmessage = e => { const data = JSON.parse(e.data); oyentes.forEach(f => f({ data })); };
  // El navegador de Android no trae esto. Los controles del sistema los pone la app; aquí solo se guarda qué suena.
  if (!navigator.mediaSession) {
    window.MediaMetadata = class { constructor(d) { Object.assign(this, { title: '', artist: '', album: '', artwork: [] }, d); } };
    Object.defineProperty(navigator, 'mediaSession', { value: { metadata: null, playbackState: 'none', setActionHandler() { }, setPositionState() { } }, configurable: true });
  }
  // La app manda el modo y el tema en la dirección; al volver de Google ya no vienen y se usa lo recordado. Cada modo tiene su propio almacén.
  const dice = new URLSearchParams(location.hash.startsWith('#sm') ? location.hash.slice(1) : location.search), de = k => dice.get('sm' + k) ?? dice.get(k);
  if (de('modo') !== null) localStorage.setItem('nuestro-modo', de('modo'));
  window.__modo = localStorage.getItem('nuestro-modo') || '';
  window.__tema = de('tema') || localStorage.getItem('nuestro-tema') || 'sistema';
  if (de('color')) localStorage.setItem('nuestro-color', de('color'));
  window.__color = localStorage.getItem('nuestro-color') || 'neutro';
  // La música sigue con la pantalla apagada: la página nunca se entera de que quedó en segundo plano.
  Object.defineProperty(Document.prototype, 'hidden', { get: () => false, configurable: true });
  Object.defineProperty(Document.prototype, 'visibilityState', { get: () => 'visible', configurable: true });
  window.addEventListener('visibilitychange', e => e.stopImmediatePropagation(), true);
})();

// Antes que la página: puente con la app y modo celular.
(() => {
  if (window.top !== window) return;
  const oyentes = [];
  window.__puente = { postMessage: t => document.dispatchEvent(new CustomEvent('sm-envia', { detail: t })), addEventListener: (_, f) => oyentes.push(f) };
  document.addEventListener('sm-recibe', e => { const data = JSON.parse(e.detail); oyentes.forEach(f => f({ data })); });
  window.__movil = true;
  // La app manda el modo y el tema en la dirección; al volver de Google ya no vienen y se usa lo recordado. Cada modo tiene su propio almacén.
  const dice = new URLSearchParams(location.hash.startsWith('#sm') ? location.hash.slice(1) : location.search), de = k => dice.get('sm' + k) ?? dice.get(k);
  if (de('modo') !== null) localStorage.setItem('nuestro-modo', de('modo'));
  window.__modo = localStorage.getItem('nuestro-modo') || '';
  window.__tema = de('tema') || localStorage.getItem('nuestro-tema') || 'sistema';
  // La música sigue con la pantalla apagada: la página nunca se entera de que quedó en segundo plano.
  Object.defineProperty(Document.prototype, 'hidden', { get: () => false, configurable: true });
  Object.defineProperty(Document.prototype, 'visibilityState', { get: () => 'visible', configurable: true });
  window.addEventListener('visibilitychange', e => e.stopImmediatePropagation(), true);
})();
